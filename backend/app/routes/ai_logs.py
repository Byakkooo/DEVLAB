"""Journal d'utilisation de l'IA générative (CRUD + export Markdown / JSON)."""

import json
from datetime import date

from flask import Blueprint, Response, abort, jsonify, request

from ..extensions import db
from ..models import AiLog
from ..services.progress import log_activity

bp = Blueprint("ai_logs", __name__, url_prefix="/api/ai-logs")

MAX_FIELD = 20_000
LABELS = {
    "tool": "IA utilisée",
    "exercise": "Exercice concerné",
    "request": "Demande effectuée",
    "proposal": "Proposition de l'IA",
    "artifact": "Code ou document concerné",
    "modifications": "Modifications personnelles",
    "verifications": "Vérifications réalisées",
    "tests": "Tests effectués",
    "understanding": "Ce que j'ai compris",
    "limits": "Limites identifiées",
}


def _apply(payload: dict, log: AiLog) -> None:
    raw_date = payload.get("date") or date.today().isoformat()
    try:
        log.date = date.fromisoformat(raw_date)
    except (TypeError, ValueError):
        abort(400, description="Date invalide (format attendu : AAAA-MM-JJ).")
    for field in AiLog.FIELDS:
        value = str(payload.get(field) or "").strip()
        if len(value) > MAX_FIELD:
            abort(400, description=f"Champ « {LABELS[field]} » trop long.")
        setattr(log, field, value)
    if not log.tool or not log.request:
        abort(400, description="« IA utilisée » et « Demande effectuée » sont obligatoires.")


@bp.get("")
def list_logs():
    logs = AiLog.query.order_by(AiLog.date.desc(), AiLog.id.desc()).all()
    return jsonify([log.to_dict() for log in logs])


@bp.post("")
def create_log():
    log = AiLog()
    _apply(request.get_json(silent=True) or {}, log)
    db.session.add(log)
    log_activity("ai_log", f"Utilisation de l'IA déclarée ({log.tool})")
    db.session.commit()
    return jsonify(log.to_dict()), 201


@bp.put("/<int:log_id>")
def update_log(log_id: int):
    log = db.session.get(AiLog, log_id) or abort(404, description="Entrée introuvable.")
    _apply(request.get_json(silent=True) or {}, log)
    db.session.commit()
    return jsonify(log.to_dict())


@bp.delete("/<int:log_id>")
def delete_log(log_id: int):
    log = db.session.get(AiLog, log_id) or abort(404, description="Entrée introuvable.")
    db.session.delete(log)
    db.session.commit()
    return "", 204


@bp.get("/export")
def export_logs():
    fmt = request.args.get("format", "md")
    logs = [log.to_dict() for log in AiLog.query.order_by(AiLog.date, AiLog.id).all()]
    if fmt == "json":
        return Response(
            json.dumps(logs, ensure_ascii=False, indent=2),
            mimetype="application/json",
            headers={"Content-Disposition": "attachment; filename=ai_usage.json"},
        )
    lines = ["# Journal d'utilisation de l'IA\n"]
    for entry in logs:
        lines.append(f"## {entry['date']} — {entry['tool']}\n")
        for field in AiLog.FIELDS:
            if field != "tool" and entry[field]:
                lines.append(f"**{LABELS[field]}**\n\n{entry[field]}\n")
    return Response(
        "\n".join(lines),
        mimetype="text/markdown; charset=utf-8",
        headers={"Content-Disposition": "attachment; filename=AI_USAGE_journal.md"},
    )
