"""API Playground : envoi sécurisé de requêtes, historique, favoris, collections, export."""

import json

from flask import Blueprint, Response, abort, current_app, jsonify, request

from ..extensions import db
from ..models import PlaygroundRequest
from ..services import playground as engine

bp = Blueprint("playground", __name__, url_prefix="/api/playground")


@bp.get("/config")
def config():
    return jsonify(
        {
            "allowedHosts": current_app.config["PLAYGROUND_ALLOWED_HOSTS"],
            "allowedLocalPorts": current_app.config["PLAYGROUND_ALLOWED_LOCAL_PORTS"],
            "methods": sorted(engine.ALLOWED_METHODS),
            "timeoutSeconds": current_app.config["HTTP_TIMEOUT"],
            "studentHost": current_app.config["STUDENT_HOST"],
        }
    )


@bp.post("/send")
def send():
    payload = request.get_json(silent=True) or {}
    result = engine.send(payload)
    entry = PlaygroundRequest(
        name=str(payload.get("name") or "")[:120],
        method=str(payload.get("method", "GET")).upper(),
        url=engine.redact_url(str(payload.get("url", "")))[:500],
        params=engine.redact_pairs(payload.get("params")),
        # L'en-tête Authorization / Bearer n'est JAMAIS conservé.
        headers=[
            h
            for h in engine.redact_pairs(payload.get("headers"))
            if h["key"].lower() != "authorization"
        ],
        body=str(payload.get("body") or "")[:50_000],
        status_code=result["status"],
        duration_ms=result["durationMs"],
        size_bytes=result["sizeBytes"],
        collection=str(payload.get("collection") or "")[:80],
    )
    db.session.add(entry)
    db.session.commit()
    result["historyId"] = entry.id
    return jsonify(result)


@bp.get("/history")
def history():
    query = PlaygroundRequest.query
    if request.args.get("favorites") == "1":
        query = query.filter_by(favorite=True)
    rows = query.order_by(PlaygroundRequest.created_at.desc()).limit(200).all()
    return jsonify([row.to_dict() for row in rows])


@bp.patch("/history/<int:entry_id>")
def update_entry(entry_id: int):
    entry = db.session.get(PlaygroundRequest, entry_id) or abort(404)
    payload = request.get_json(silent=True) or {}
    if "favorite" in payload:
        entry.favorite = bool(payload["favorite"])
    if "name" in payload:
        entry.name = str(payload["name"] or "")[:120]
    if "collection" in payload:
        entry.collection = str(payload["collection"] or "")[:80]
    db.session.commit()
    return jsonify(entry.to_dict())


@bp.delete("/history/<int:entry_id>")
def delete_entry(entry_id: int):
    entry = db.session.get(PlaygroundRequest, entry_id) or abort(404)
    db.session.delete(entry)
    db.session.commit()
    return "", 204


@bp.get("/export")
def export():
    """Exporte favoris et collections (sans secrets) au format JSON."""
    rows = PlaygroundRequest.query.filter(
        (PlaygroundRequest.favorite.is_(True)) | (PlaygroundRequest.collection != "")
    ).all()
    collections: dict[str, list] = {}
    for row in rows:
        data = row.to_dict()
        for key in ("statusCode", "durationMs", "sizeBytes", "id"):
            data.pop(key)
        collections.setdefault(row.collection or "Favoris", []).append(data)
    document = {"format": "devlab-collections/1", "collections": collections}
    return Response(
        json.dumps(document, ensure_ascii=False, indent=2),
        mimetype="application/json",
        headers={"Content-Disposition": "attachment; filename=devlab_collections.json"},
    )
