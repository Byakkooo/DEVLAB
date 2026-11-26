"""Mode éditeur / lecteur et limitation de débit.

En mode "online" :
- toute requête qui MODIFIE (POST, PUT, PATCH, DELETE) exige d'être connecté comme éditeur ;
- les lecteurs anonymes peuvent tout consulter, avec une limite de requêtes par minute ;
- les tentatives de connexion sont limitées (anti force brute).
En mode "local" (votre PC), rien ne change : vous êtes toujours éditeur.
"""

import hmac
import threading
from collections import defaultdict, deque
from time import monotonic

from flask import Flask, current_app, jsonify, request, session

WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}
PUBLIC_WRITE_PATHS = {"/api/auth/login", "/api/auth/logout"}


class RateLimiter:
    """Fenêtre glissante en mémoire : suffisant pour un seul processus."""

    def __init__(self, limit: int, window_seconds: float):
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque] = defaultdict(deque)
        self._lock = threading.Lock()

    def _purge(self, key: str, now: float) -> deque:
        hits = self._hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        return hits

    def blocked(self, key: str) -> bool:
        with self._lock:
            return len(self._purge(key, monotonic())) >= self.limit

    def hit(self, key: str) -> None:
        with self._lock:
            now = monotonic()
            self._purge(key, now).append(now)

    def reset(self, key: str) -> None:
        with self._lock:
            self._hits.pop(key, None)


def is_online() -> bool:
    return current_app.config["DEVLAB_MODE"] == "online"


def is_editor() -> bool:
    return not is_online() or session.get("role") == "editor"


def check_password(candidate: str) -> bool:
    expected = current_app.config["EDITOR_PASSWORD"] or ""
    # compare_digest : comparaison en temps constant (pas d'attaque par mesure du temps)
    return bool(expected) and hmac.compare_digest(candidate.encode(), expected.encode())


def client_ip() -> str:
    return request.remote_addr or "inconnu"


def init_security(app: Flask) -> None:
    app.extensions["login_limiter"] = RateLimiter(limit=5, window_seconds=15 * 60)
    app.extensions["reader_limiter"] = RateLimiter(
        limit=app.config["READER_RATE_LIMIT"], window_seconds=60
    )

    @app.before_request
    def guard():
        if not request.path.startswith("/api/") or not is_online() or is_editor():
            return None
        if request.method in WRITE_METHODS and request.path not in PUBLIC_WRITE_PATHS:
            return (
                jsonify({"error": "Mode lecture : connectez-vous comme éditeur pour modifier."}),
                403,
            )
        limiter: RateLimiter = app.extensions["reader_limiter"]
        if limiter.blocked(client_ip()):
            return jsonify({"error": "Trop de requêtes, réessayez dans une minute."}), 429
        limiter.hit(client_ip())
        return None


def validate_online_config(app: Flask) -> None:
    """Refuse de démarrer en ligne avec une configuration dangereuse."""
    if app.config["DEVLAB_MODE"] != "online":
        return
    from .config import DEV_SECRET_PLACEHOLDER

    problems = []
    if app.config["SECRET_KEY"] == DEV_SECRET_PLACEHOLDER or len(app.config["SECRET_KEY"]) < 32:
        problems.append("DEVLAB_SECRET_KEY absente ou trop courte (32 caractères minimum)")
    password = app.config["EDITOR_PASSWORD"] or ""
    if len(password) < 12:
        problems.append("DEVLAB_EDITOR_PASSWORD absent ou trop court (12 caractères minimum)")
    if problems:
        raise RuntimeError("Mode online refusé : " + " ; ".join(problems))
