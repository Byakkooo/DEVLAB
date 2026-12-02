"""Configuration de l'application, lue depuis les variables d'environnement.

Aucun secret n'est écrit en dur : les valeurs sensibles viennent du fichier `.env`
(jamais versionné) ou de l'environnement du conteneur / de la CI.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.getenv("DEVLAB_DATA_DIR", BASE_DIR / "data"))
# Frontend compilé (npm run build) servi directement par Flask s'il existe.
FRONTEND_DIST = Path(os.getenv("DEVLAB_FRONTEND_DIST", BASE_DIR.parent / "frontend" / "dist"))


def _csv_env(name: str, default: str) -> list[str]:
    raw = os.getenv(name, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


# Valeur de repli pour le développement local uniquement (un avertissement est affiché).
DEV_SECRET_PLACEHOLDER = "dev-only-change-me"  # noqa: S105  # nosec B105


class Config:
    SECRET_KEY = os.getenv("DEVLAB_SECRET_KEY") or DEV_SECRET_PLACEHOLDER
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL", f"sqlite:///{(DATA_DIR / 'devlab.db').as_posix()}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Délai maximal (secondes) pour tout appel HTTP sortant.
    HTTP_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "8"))

    # API Playground : liste blanche stricte des hôtes externes autorisés.
    PLAYGROUND_ALLOWED_HOSTS = _csv_env(
        "PLAYGROUND_ALLOWED_HOSTS",
        "catfact.ninja,pokeapi.co,api.pokemontcg.io,api.themoviedb.org,"
        "jsonplaceholder.typicode.com,httpbin.org",
    )
    # Port du backend DEVLAB (5050 pour laisser 5000, le port Flask par défaut,
    # libre pour le portfolio de l'étudiant).
    DEVLAB_PORT = int(os.getenv("DEVLAB_PORT", "5050"))
    # Ports autorisés sur localhost (vos propres API Flask en développement).
    PLAYGROUND_ALLOWED_LOCAL_PORTS = [
        int(p) for p in _csv_env("PLAYGROUND_ALLOWED_LOCAL_PORTS", "5000,5001,5050,8000")
    ]
    PLAYGROUND_MAX_RESPONSE_BYTES = 2_000_000
    # Adresse de la machine de l'étudiant, où tourne son portfolio Flask (port 5000).
    # Hors Docker : 127.0.0.1. Dans Docker : host.docker.internal (voir compose.yaml).
    STUDENT_HOST = os.getenv("DEVLAB_STUDENT_HOST", "127.0.0.1").strip().lower()

    TMDB_API_KEY = os.getenv("TMDB_API_KEY") or None  # utilisé en phase 3


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
