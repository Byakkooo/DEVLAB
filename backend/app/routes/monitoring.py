"""Monitoring élémentaire : vérification réelle de la disponibilité des API utilisées."""

from time import perf_counter

import requests
from flask import Blueprint, current_app, jsonify, request

from ..extensions import db
from ..models import ApiCheck

bp = Blueprint("monitoring", __name__, url_prefix="/api/monitoring")

# Cibles fixes (pas d'URL fournie par l'utilisateur → aucun risque SSRF).
TARGETS = {
    "catfacts": "https://catfact.ninja/fact",
    "pokeapi": "https://pokeapi.co/api/v2/pokemon/1",
}


def _probe(name: str, url: str) -> ApiCheck:
    start = perf_counter()
    try:
        timeout = current_app.config["HTTP_TIMEOUT"]
        response = requests.get(url, timeout=timeout)  # nosec B113 - timeout bien fourni
        latency = (perf_counter() - start) * 1000
        return ApiCheck(
            target=name,
            url=url,
            ok=response.status_code < 400,
            status_code=response.status_code,
            latency_ms=latency,
        )
    except requests.RequestException as exc:
        return ApiCheck(
            target=name,
            url=url,
            ok=False,
            latency_ms=(perf_counter() - start) * 1000,
            error=type(exc).__name__,
        )


@bp.post("/run")
def run():
    checks = [_probe(name, url) for name, url in TARGETS.items()]
    db.session.add_all(checks)
    db.session.commit()
    return jsonify([check.to_dict() for check in checks])


@bp.get("/checks")
def history():
    limit = min(request.args.get("limit", 100, type=int), 500)
    rows = ApiCheck.query.order_by(ApiCheck.created_at.desc()).limit(limit).all()
    return jsonify([row.to_dict() for row in rows])


@bp.get("/targets")
def targets():
    return jsonify(TARGETS)
