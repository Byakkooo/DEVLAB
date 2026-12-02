<#
  DEVLAB by Raphaël — lancement en une commande.

  .\start.ps1          Installe ce qui manque, compile l'interface, lance DEVLAB et ouvre le navigateur.
  .\start.ps1 -Dev     Mode développement : Flask + Vite avec rechargement à chaud (deux fenêtres).
  .\start.ps1 -Local   Force le lancement sans Docker.
  .\start.ps1 -Stop    Arrête le conteneur Docker.

  Si Docker Desktop est installé et démarré, DEVLAB est lancé dans un conteneur (rien d'autre à installer).

  Le script est idempotent : la première fois il installe tout, les fois suivantes il démarre directement.
#>
param([switch]$Dev, [switch]$Local, [switch]$Stop)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"
$Python = Join-Path $Backend ".venv\Scripts\python.exe"
$Port = 5050
$AppUrl = "http://127.0.0.1:$Port"

function Write-Step($text) { Write-Host "  > $text" -ForegroundColor Cyan }
function Write-Ok($text) { Write-Host "  OK $text" -ForegroundColor Green }
function Stop-WithError($text) {
    Write-Host ""
    Write-Host "  ERREUR : $text" -ForegroundColor Red
    exit 1
}

function Test-Command($name) { return [bool](Get-Command $name -ErrorAction SilentlyContinue) }

function Test-DevlabRunning {
    try {
        $response = Invoke-WebRequest "$AppUrl/health" -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200
    } catch { return $false }
}

function Get-FileHashText($path) { return (Get-FileHash $path -Algorithm SHA256).Hash }

Write-Host ""
Write-Host "  DEVLAB" -ForegroundColor Green -NoNewline
Write-Host "  by Raphaël" -ForegroundColor DarkGray
Write-Host ""

# 1. Déjà lancé ? -------------------------------------------------------------
if (-not $Dev -and (Test-DevlabRunning)) {
    Write-Ok "DEVLAB tourne déjà : ouverture du navigateur."
    Start-Process $AppUrl
    exit 0
}

# 2. Docker (si disponible) -------------------------------------------------
$dockerReady = $false
if (Test-Command "docker") {
    docker info *> $null
    $dockerReady = ($LASTEXITCODE -eq 0)
}
if ($Stop) {
    if (-not $dockerReady) { Stop-WithError "Docker n'est pas démarré." }
    Set-Location $Root
    docker compose down
    Write-Ok "DEVLAB est arrêté (vos données sont conservées)."
    exit 0
}
if (-not $Dev -and -not $Local -and $dockerReady) {
    Write-Step "Docker détecté : construction et démarrage du conteneur (quelques minutes la première fois)"
    Set-Location $Root
    docker compose up -d --build
    if ($LASTEXITCODE -ne 0) { Stop-WithError "docker compose a échoué (voir les messages ci-dessus)." }
    for ($i = 0; $i -lt 60 -and -not (Test-DevlabRunning); $i++) { Start-Sleep -Seconds 1 }
    if (-not (Test-DevlabRunning)) { Stop-WithError "DEVLAB ne répond pas. Consultez : docker compose logs" }
    Write-Ok "DEVLAB tourne dans Docker sur $AppUrl"
    Write-Host "     Arrêter : .\start.ps1 -Stop    ·    Journaux : docker compose logs -f"
    Start-Process $AppUrl
    exit 0
}

# 3. Prérequis (lancement sans Docker) ----------------------------------------
if (-not (Test-Command "python")) { Stop-WithError "Python est introuvable. Installez Python 3.12+ depuis https://www.python.org (cochez 'Add to PATH')." }
if (-not (Test-Command "npm")) { Stop-WithError "Node.js est introuvable. Installez la version LTS depuis https://nodejs.org" }

# 3. Fichier .env (secrets locaux, jamais versionné) --------------------------
$EnvFile = Join-Path $Root ".env"
if (-not (Test-Path $EnvFile)) {
    Write-Step "Création du fichier .env avec une clé secrète aléatoire"
    $secret = python -c "import secrets; print(secrets.token_hex(32))"
    $content = (Get-Content (Join-Path $Root ".env.example") -Encoding UTF8) -replace '^DEVLAB_SECRET_KEY=.*$', "DEVLAB_SECRET_KEY=$secret"
    [System.IO.File]::WriteAllLines($EnvFile, $content, (New-Object System.Text.UTF8Encoding($false)))
    Write-Ok ".env créé"
}

# 4. Environnement Python ------------------------------------------------------
if (-not (Test-Path $Python)) {
    Write-Step "Création de l'environnement virtuel Python (une seule fois)"
    python -m venv (Join-Path $Backend ".venv")
}
$Requirements = Join-Path $Backend "requirements-dev.txt"
$Marker = Join-Path $Backend ".venv\.devlab-requirements"
$wanted = (Get-FileHashText $Requirements) + (Get-FileHashText (Join-Path $Backend "requirements.txt"))
if (-not (Test-Path $Marker) -or (Get-Content $Marker) -ne $wanted) {
    Write-Step "Installation des dépendances Python"
    & $Python -m pip install --quiet --upgrade pip
    & $Python -m pip install --quiet -r $Requirements
    if ($LASTEXITCODE -ne 0) { Stop-WithError "pip install a échoué." }
    Set-Content $Marker $wanted
    Write-Ok "Dépendances Python installées"
}

# 5. Dépendances Node ----------------------------------------------------------
$NodeModules = Join-Path $Frontend "node_modules"
$Lock = Join-Path $Frontend "package-lock.json"
$InstalledLock = Join-Path $NodeModules ".package-lock.json"
if (-not (Test-Path $InstalledLock) -or ((Get-Item $Lock).LastWriteTime -gt (Get-Item $InstalledLock).LastWriteTime)) {
    Write-Step "Installation des dépendances du frontend (quelques minutes la première fois)"
    Push-Location $Frontend
    npm install --no-audit --no-fund --loglevel=error
    $code = $LASTEXITCODE
    Pop-Location
    if ($code -ne 0) { Stop-WithError "npm install a échoué." }
    Write-Ok "Dépendances du frontend installées"
}

# 6a. Mode développement -------------------------------------------------------
if ($Dev) {
    Write-Step "Backend Flask dans une nouvelle fenêtre ($AppUrl)"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$Backend'; & '$Python' run.py"
    Write-Step "Frontend Vite avec rechargement à chaud : http://localhost:5173  (Ctrl+C pour arrêter)"
    Start-Job -ScriptBlock { Start-Sleep -Seconds 4; Start-Process "http://localhost:5173" } | Out-Null
    Set-Location $Frontend
    npm run dev
    exit $LASTEXITCODE
}

# 6b. Mode normal : Flask sert l'interface compilée ------------------------------
$Dist = Join-Path $Frontend "dist\index.html"
$sources = Get-ChildItem (Join-Path $Frontend "src"), (Join-Path $Frontend "index.html"), (Join-Path $Frontend "package.json") -Recurse -File
$needBuild = -not (Test-Path $Dist)
if (-not $needBuild) {
    $builtAt = (Get-Item $Dist).LastWriteTime
    $needBuild = [bool]($sources | Where-Object { $_.LastWriteTime -gt $builtAt } | Select-Object -First 1)
}
if ($needBuild) {
    Write-Step "Compilation de l'interface"
    Push-Location $Frontend
    npm run build --silent | Out-Null
    $code = $LASTEXITCODE
    Pop-Location
    if ($code -ne 0) { Stop-WithError "La compilation du frontend a échoué (lancez 'npm run build' dans frontend pour voir l'erreur)." }
    Write-Ok "Interface compilée"
}

# Ouvre le navigateur dès que /health répond.
Start-Job -ArgumentList $AppUrl -ScriptBlock {
    param($url)
    for ($i = 0; $i -lt 40; $i++) {
        try { Invoke-WebRequest "$url/health" -UseBasicParsing -TimeoutSec 1 | Out-Null; Start-Process $url; break }
        catch { Start-Sleep -Milliseconds 500 }
    }
} | Out-Null

Write-Host ""
Write-Ok "DEVLAB démarre sur $AppUrl  (Ctrl+C pour arrêter)"
Write-Host ""
Set-Location $Backend
& $Python run.py
