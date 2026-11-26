<#
  Lance DEVLAB accessible depuis votre téléphone via Tailscale (réseau privé chiffré).

  - Le backend Flask reste sur 127.0.0.1 (jamais exposé) ; seul Vite écoute sur l'IP Tailscale.
  - Les appareils du même Wi-Fi (école, bar...) ne peuvent PAS y accéder : uniquement vos appareils Tailscale.

  Usage (depuis la racine du projet) :
      powershell -ExecutionPolicy Bypass -File scripts\start-phone.ps1
#>
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

$tailscale = Get-Command tailscale -ErrorAction SilentlyContinue
if (-not $tailscale) {
    Write-Host "Tailscale n'est pas installé : https://tailscale.com/download (puis connectez-vous)." -ForegroundColor Yellow
    exit 1
}
$ip = (& tailscale ip -4 2>$null | Select-Object -First 1)
if (-not $ip) {
    Write-Host "Tailscale n'est pas connecté. Ouvrez l'application Tailscale et connectez-vous." -ForegroundColor Yellow
    exit 1
}
$ip = $ip.Trim()

# Backend dans une nouvelle fenêtre (reste sur 127.0.0.1:5050)
$python = Join-Path $root "backend\.venv\Scripts\python.exe"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; & '$python' run.py"

Write-Host ""
Write-Host "Sur votre téléphone (Tailscale activé), ouvrez :" -ForegroundColor Green
Write-Host "    http://${ip}:5173" -ForegroundColor Cyan
Write-Host "Astuce : menu du navigateur > « Ajouter à l'écran d'accueil »."
Write-Host ""

$env:DEVLAB_HOST = $ip
Set-Location (Join-Path $root "frontend")
npm run dev
