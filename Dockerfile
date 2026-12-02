# syntax=docker/dockerfile:1
#
# DEVLAB — image unique : Flask sert l'API ET l'interface compilée sur le port 5050.
#   docker compose up -d --build      puis      http://localhost:5050
#
# Étape 1 : compiler l'interface React (Node n'est pas gardé dans l'image finale).
FROM node:22-slim AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# Étape 2 : image d'exécution Python, minimale et sans droits root.
FROM python:3.12-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DEVLAB_DATA_DIR=/data \
    DEVLAB_FRONTEND_DIST=/app/frontend/dist

WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install -r requirements.txt

COPY backend/app ./app
COPY backend/wsgi.py ./
COPY --from=frontend /build/dist /app/frontend/dist

# Utilisateur dédié : le processus ne tourne jamais en root.
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin devlab \
    && mkdir -p /data && chown devlab:devlab /data
USER devlab

# Base SQLite + clé secrète générée au premier lancement : à garder dans un volume.
VOLUME ["/data"]
EXPOSE 5050

HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
    CMD ["python", "-c", "import sys, urllib.request; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:5050/health', timeout=2).status == 200 else 1)"]

# Gunicorn : serveur de production. 1 processus + threads, adapté à SQLite (un seul écrivain).
CMD ["gunicorn", "--bind", "0.0.0.0:5050", "--workers", "1", "--threads", "8", "--access-logfile", "-", "wsgi:app"]
