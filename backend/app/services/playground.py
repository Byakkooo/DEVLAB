"""Moteur de l'API Playground : envoie une requête HTTP vers une cible AUTORISÉE.

Sécurité (SSRF — Server-Side Request Forgery) :
un serveur qui accepte « appelle cette URL pour moi » devient un proxy ouvert permettant
d'atteindre le réseau interne (box, métadonnées cloud 169.254.169.254, autres services...).
On applique donc plusieurs barrières :
1. schéma http/https uniquement ;
2. hôte externe présent dans une liste blanche explicite ;
3. ces hôtes externes ne doivent pas résoudre vers une IP privée/locale ;
4. localhost seulement sur des ports listés (vos propres API Flask) ;
5. pas de suivi automatique des redirections (une redirection pourrait viser une cible interne) ;
6. timeout et taille de réponse maximale.
"""

import ipaddress
import json
import socket
from dataclasses import dataclass
from time import perf_counter
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

import requests
from flask import current_app

ALLOWED_METHODS = {"GET", "POST", "PUT", "PATCH", "DELETE"}
LOCAL_HOSTS = {"localhost", "127.0.0.1"}
FORBIDDEN_HEADERS = {"host", "content-length", "transfer-encoding", "connection"}
SENSITIVE_WORDS = ("authorization", "token", "api_key", "api-key", "apikey", "secret", "cookie")
REDACTED = "••••••"


class PlaygroundError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@dataclass
class Target:
    url: str
    host: str
    is_local: bool


def _is_sensitive(name: str) -> bool:
    lowered = name.lower()
    return any(word in lowered for word in SENSITIVE_WORDS)


def _resolves_to_public_ips(host: str) -> bool:
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror:
        return True  # l'échec DNS sera signalé lors de l'appel lui-même
    for info in infos:
        address = ipaddress.ip_address(info[4][0])
        if not address.is_global:
            return False
    return True


def validate_target(url: str) -> Target:
    if not url or len(url) > 2000:
        raise PlaygroundError("URL manquante ou trop longue.")
    parts = urlsplit(url)
    if parts.scheme not in {"http", "https"}:
        raise PlaygroundError("Seuls les schémas http:// et https:// sont acceptés.")
    host = (parts.hostname or "").lower()
    if not host:
        raise PlaygroundError("URL invalide : hôte absent.")
    if parts.username or parts.password:
        raise PlaygroundError("Les identifiants dans l'URL (user:pass@) sont refusés.")

    config = current_app.config
    if host in LOCAL_HOSTS or host == config["STUDENT_HOST"]:
        port = parts.port or (443 if parts.scheme == "https" else 80)
        if port not in config["PLAYGROUND_ALLOWED_LOCAL_PORTS"]:
            allowed = ", ".join(str(p) for p in config["PLAYGROUND_ALLOWED_LOCAL_PORTS"])
            raise PlaygroundError(
                f"Port local {port} non autorisé. Ports autorisés : {allowed}.", 403
            )
        if parts.path.startswith("/api/playground"):
            raise PlaygroundError("Le Playground ne peut pas s'appeler lui-même.", 403)
        return Target(url=url, host=host, is_local=True)

    if host not in config["PLAYGROUND_ALLOWED_HOSTS"]:
        raise PlaygroundError(
            f"Hôte « {host} » hors liste blanche. Ajoutez-le volontairement à "
            "PLAYGROUND_ALLOWED_HOSTS dans .env si c'est une API de confiance.",
            403,
        )
    if not _resolves_to_public_ips(host):
        raise PlaygroundError(f"« {host} » résout vers une adresse privée : refusé.", 403)
    return Target(url=url, host=host, is_local=False)


def _pairs(items: list | None) -> list[tuple[str, str]]:
    pairs = []
    for item in items or []:
        if not isinstance(item, dict) or item.get("enabled") is False:
            continue
        key = str(item.get("key", "")).strip()
        if key:
            pairs.append((key, str(item.get("value", ""))))
    return pairs


def send(payload: dict) -> dict:
    method = str(payload.get("method", "GET")).upper()
    if method not in ALLOWED_METHODS:
        raise PlaygroundError(f"Méthode {method} non supportée.")

    target = validate_target(str(payload.get("url", "")).strip())
    headers = {}
    for key, value in _pairs(payload.get("headers")):
        if key.lower() in FORBIDDEN_HEADERS:
            raise PlaygroundError(f"L'en-tête « {key} » est géré automatiquement.")
        headers[key] = value
    bearer = str(payload.get("bearer") or "").strip()
    if bearer:
        headers["Authorization"] = f"Bearer {bearer}"

    body = payload.get("body") or ""
    data = None
    if method in {"POST", "PUT", "PATCH", "DELETE"} and body.strip():
        try:
            json.loads(body)
        except ValueError as exc:
            raise PlaygroundError(f"Body JSON invalide : {exc}") from exc
        data = body.encode("utf-8")
        headers.setdefault("Content-Type", "application/json")

    timeout = current_app.config["HTTP_TIMEOUT"]
    max_bytes = current_app.config["PLAYGROUND_MAX_RESPONSE_BYTES"]
    start = perf_counter()
    try:
        response = requests.request(  # nosec B113 - timeout fourni juste en dessous
            method,
            target.url,
            params=_pairs(payload.get("params")),
            headers=headers,
            data=data,
            timeout=timeout,
            allow_redirects=False,
            stream=True,
        )
        raw = response.raw.read(max_bytes + 1, decode_content=True)
    except requests.Timeout as exc:
        raise PlaygroundError(f"Timeout : pas de réponse en {timeout:g} s.", 504) from exc
    except requests.ConnectionError as exc:
        raise PlaygroundError(
            "Connexion impossible (serveur arrêté, mauvais port ou pas de réseau).", 502
        ) from exc
    duration_ms = (perf_counter() - start) * 1000

    truncated = len(raw) > max_bytes
    raw = raw[:max_bytes]
    text = raw.decode(response.encoding or "utf-8", errors="replace")
    parsed = None
    try:
        parsed = json.loads(text)
    except ValueError:
        parsed = None

    return {
        "status": response.status_code,
        "reason": response.reason,
        "durationMs": round(duration_ms, 1),
        "sizeBytes": len(raw),
        "truncated": truncated,
        "headers": dict(response.headers),
        "body": text,
        "json": parsed,
        "isJson": parsed is not None,
        "finalUrl": response.url,
        "redirectLocation": response.headers.get("Location") if response.is_redirect else None,
    }


def redact_url(url: str) -> str:
    """Masque les paramètres de requête sensibles (ex. api_key=...) avant stockage."""
    parts = urlsplit(url)
    query = [(k, REDACTED if _is_sensitive(k) else v) for k, v in parse_qsl(parts.query)]
    return urlunsplit(parts._replace(query=urlencode(query)))


def redact_pairs(items: list | None) -> list[dict]:
    cleaned = []
    for item in items or []:
        if not isinstance(item, dict):
            continue
        key = str(item.get("key", ""))
        value = str(item.get("value", ""))
        cleaned.append(
            {
                "key": key,
                "value": REDACTED if _is_sensitive(key) else value,
                "enabled": item.get("enabled", True) is not False,
            }
        )
    return cleaned
