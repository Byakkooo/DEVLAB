#!/usr/bin/env bash
# DEVLAB by Raphaël — lancement en une commande sous Linux et macOS.
#
#   ./start.sh            Docker s'il est installé, sinon Python + Node directement.
#   ./start.sh --local    Force le mode sans Docker.
#   ./start.sh --stop     Arrête le conteneur Docker.
#
# Sous Windows : double-cliquez sur start.bat.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
URL="http://localhost:5050"
MODE="${1:-auto}"

step() { printf '  \033[36m>\033[0m %s\n' "$1"; }
ok()   { printf '  \033[32mOK\033[0m %s\n' "$1"; }
fail() { printf '\n  \033[31mERREUR :\033[0m %s\n' "$1"; exit 1; }

open_browser() {
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1 || true
  elif command -v open >/dev/null 2>&1; then open "$URL" || true
  fi
}

wait_and_open() {
  for _ in $(seq 1 60); do
    if curl -fs "$URL/health" >/dev/null 2>&1; then open_browser; return 0; fi
    sleep 1
  done
  return 1
}

printf '\n  \033[32mDEVLAB\033[0m  by Raphaël\n\n'
cd "$ROOT"

# ------------------------------------------------------------------ Docker
if [ "$MODE" = "--stop" ]; then
  docker compose down && ok "DEVLAB est arrêté (vos données sont conservées)."
  exit 0
fi

if [ "$MODE" != "--local" ] && command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  step "Docker détecté : construction et démarrage du conteneur (quelques minutes la première fois)"
  docker compose up -d --build
  step "Attente du démarrage…"
  wait_and_open || fail "DEVLAB ne répond pas. Consultez : docker compose logs"
  ok "DEVLAB tourne sur $URL"
  echo "     Arrêter : ./start.sh --stop    ·    Journaux : docker compose logs -f"
  exit 0
fi

# ------------------------------------------------------------------ Sans Docker
[ "$MODE" = "--local" ] || step "Docker absent : lancement direct avec Python et Node"
command -v python3 >/dev/null 2>&1 || fail "Python 3.12+ est introuvable (sudo apt install python3 python3-venv)."
command -v npm >/dev/null 2>&1 || fail "Node.js 20+ est introuvable (https://nodejs.org)."

PY="$ROOT/backend/.venv/bin/python"
if [ ! -x "$PY" ]; then
  step "Création de l'environnement virtuel Python"
  python3 -m venv "$ROOT/backend/.venv" || fail "venv indisponible (sudo apt install python3-venv)."
fi

MARKER="$ROOT/backend/.venv/.devlab-requirements"
WANTED="$(cat "$ROOT/backend/requirements.txt" "$ROOT/backend/requirements-dev.txt" | cksum)"
if [ ! -f "$MARKER" ] || [ "$(cat "$MARKER")" != "$WANTED" ]; then
  step "Installation des dépendances Python"
  "$PY" -m pip install --quiet --upgrade pip
  "$PY" -m pip install --quiet -r "$ROOT/backend/requirements-dev.txt"
  echo "$WANTED" > "$MARKER"
fi

if [ ! -f "$ROOT/frontend/node_modules/.package-lock.json" ] \
  || [ "$ROOT/frontend/package-lock.json" -nt "$ROOT/frontend/node_modules/.package-lock.json" ]; then
  step "Installation des dépendances du frontend"
  (cd "$ROOT/frontend" && npm install --no-audit --no-fund --loglevel=error)
fi

DIST="$ROOT/frontend/dist/index.html"
if [ ! -f "$DIST" ] || [ -n "$(find "$ROOT/frontend/src" "$ROOT/frontend/index.html" -newer "$DIST" -print -quit)" ]; then
  step "Compilation de l'interface"
  (cd "$ROOT/frontend" && npm run build --silent >/dev/null) || fail "La compilation a échoué (cd frontend && npm run build)."
fi

wait_and_open &
ok "DEVLAB démarre sur $URL  (Ctrl+C pour arrêter)"
cd "$ROOT/backend"
exec "$PY" run.py
