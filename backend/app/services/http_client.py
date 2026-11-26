"""Client HTTP commun à tous les appels sortants.

Pourquoi un module dédié ?
- un timeout est TOUJOURS appliqué (sinon une API lente bloque Flask indéfiniment) ;
- le temps de réponse est mesuré au même endroit pour toutes les API ;
- les erreurs réseau sont converties en une exception unique, facile à gérer dans les routes.
"""

from dataclasses import dataclass
from time import perf_counter

import requests
from flask import current_app

USER_AGENT = "DEVLAB-student-lab/0.1 (+educational project)"


class UpstreamError(Exception):
    """Erreur lors de l'appel à une API externe."""

    def __init__(self, message: str, status_code: int = 502, upstream_status: int | None = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.upstream_status = upstream_status


@dataclass
class UpstreamResponse:
    url: str
    status_code: int
    elapsed_ms: float
    data: object


def get_json(url: str, params: dict | None = None) -> UpstreamResponse:
    """Effectue un GET et retourne le JSON décodé, ou lève UpstreamError."""
    timeout = current_app.config["HTTP_TIMEOUT"]
    start = perf_counter()
    try:
        response = requests.get(
            url, params=params, timeout=timeout, headers={"User-Agent": USER_AGENT}
        )
    except requests.Timeout as exc:
        raise UpstreamError(
            f"L'API n'a pas répondu en moins de {timeout:g} s (timeout).", 504
        ) from exc
    except requests.ConnectionError as exc:
        raise UpstreamError(
            "Impossible de joindre l'API (pas de connexion réseau ou DNS indisponible).", 502
        ) from exc
    elapsed_ms = (perf_counter() - start) * 1000

    if response.status_code == 404:
        raise UpstreamError("Ressource introuvable sur l'API externe.", 404, 404)
    if response.status_code >= 400:
        raise UpstreamError(
            f"L'API externe a répondu avec le code {response.status_code}.",
            502,
            response.status_code,
        )
    try:
        data = response.json()
    except ValueError as exc:
        raise UpstreamError("La réponse de l'API n'est pas du JSON valide.", 502) from exc

    return UpstreamResponse(
        url=response.url, status_code=response.status_code, elapsed_ms=elapsed_ms, data=data
    )
