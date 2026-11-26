"""Endpoint de supervision : indique si le backend et sa base répondent."""

from datetime import UTC, datetime

from flask import Blueprint, jsonify
from sqlalchemy import text

from ..extensions import db

bp = Blueprint("health", __name__)

STARTED_AT = datetime.now(UTC)


@bp.get("/health")
def health():
    try:
        db.session.execute(text("SELECT 1"))
        database = "ok"
    except Exception:  # noqa: BLE001 - on veut signaler toute panne de la base
        database = "error"
    status = "ok" if database == "ok" else "degraded"
    uptime = (datetime.now(UTC) - STARTED_AT).total_seconds()
    return (
        jsonify(
            {
                "status": status,
                "service": "devlab-backend",
                "database": database,
                "uptimeSeconds": round(uptime),
                "time": datetime.now(UTC).isoformat(),
            }
        ),
        200 if status == "ok" else 503,
    )
