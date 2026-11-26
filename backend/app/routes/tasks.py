"""Tâches et échéances personnelles (CRUD)."""

from datetime import date

from flask import Blueprint, abort, jsonify, request

from ..extensions import db
from ..models import Task
from ..services.progress import get_exercise_or_none, log_activity

bp = Blueprint("tasks", __name__, url_prefix="/api/tasks")


def _parse_payload(payload: dict, task: Task) -> None:
    if "title" in payload:
        title = str(payload.get("title") or "").strip()
        if not title or len(title) > 200:
            abort(400, description="Le titre est obligatoire (200 caractères max).")
        task.title = title
    if "dueDate" in payload:
        raw = payload.get("dueDate")
        try:
            task.due_date = date.fromisoformat(raw) if raw else None
        except (TypeError, ValueError):
            abort(400, description="Date invalide (format attendu : AAAA-MM-JJ).")
    if "done" in payload:
        task.done = bool(payload.get("done"))
    if "exercise" in payload:
        slug = payload.get("exercise") or None
        if slug and get_exercise_or_none(slug) is None:
            abort(400, description="Exercice inconnu.")
        task.exercise_slug = slug


@bp.get("")
def list_tasks():
    tasks = Task.query.order_by(Task.done, Task.due_date.is_(None), Task.due_date).all()
    return jsonify([t.to_dict() for t in tasks])


@bp.post("")
def create_task():
    payload = request.get_json(silent=True) or {}
    if "title" not in payload:
        abort(400, description="Le titre est obligatoire.")
    task = Task()
    _parse_payload(payload, task)
    db.session.add(task)
    log_activity("task", f"Tâche ajoutée : {task.title}", task.exercise_slug)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@bp.patch("/<int:task_id>")
def update_task(task_id: int):
    task = db.session.get(Task, task_id) or abort(404, description="Tâche introuvable.")
    was_done = task.done
    _parse_payload(request.get_json(silent=True) or {}, task)
    if task.done and not was_done:
        log_activity("task_done", f"Tâche terminée : {task.title}", task.exercise_slug)
    db.session.commit()
    return jsonify(task.to_dict())


@bp.delete("/<int:task_id>")
def delete_task(task_id: int):
    task = db.session.get(Task, task_id) or abort(404, description="Tâche introuvable.")
    db.session.delete(task)
    db.session.commit()
    return "", 204
