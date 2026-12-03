"""Dashboard, progression, activité, roadmap et boucle DevSecOps."""

from flask import Blueprint, jsonify, request

from ..content.exercises import EXERCISES
from ..content.modules import MODULES
from ..content.platform import DEVSECOPS_LOOP, ROADMAP
from ..models import Activity, ApiCheck, ChecklistState, Task, TestRun
from ..services.progress import compute_summary

bp = Blueprint("dashboard", __name__, url_prefix="/api")


@bp.get("/progress")
def progress():
    return jsonify(compute_summary())


@bp.get("/activity")
def activity():
    limit = min(request.args.get("limit", 30, type=int), 200)
    rows = Activity.query.order_by(Activity.created_at.desc(), Activity.id.desc()).limit(limit)
    return jsonify([row.to_dict() for row in rows])


@bp.get("/roadmap")
def roadmap():
    return jsonify(
        [
            {
                "phase": phase["phase"],
                "title": phase["title"],
                "items": [{"label": label, "status": status} for label, status in phase["items"]],
            }
            for phase in ROADMAP
        ]
    )


def _latest_api_status() -> list[dict]:
    latest = {}
    for check in ApiCheck.query.order_by(ApiCheck.created_at.desc()).limit(100):
        latest.setdefault(check.target, check)
    return [check.to_dict() for check in latest.values()]


def _loop_with_tasks() -> list[dict]:
    states = {(s.exercise_slug, s.item_key): s.checked for s in ChecklistState.query.all()}
    stages = []
    for stage in DEVSECOPS_LOOP:
        done, remaining = [], []
        for exercise in EXERCISES:
            for item in exercise["checklist"]:
                if item["stage"] != stage["key"]:
                    continue
                entry = {
                    "exercise": exercise["slug"],
                    "number": exercise["number"],
                    "code": exercise["code"],
                    "label": item["label"],
                }
                (done if states.get((exercise["slug"], item["key"])) else remaining).append(entry)
        stages.append({**stage, "done": done, "remaining": remaining})
    return stages


@bp.get("/dashboard")
def dashboard():
    summary = compute_summary()
    recent_runs = TestRun.query.order_by(TestRun.created_at.desc()).limit(8).all()
    tasks = (
        Task.query.filter_by(done=False)
        .order_by(Task.due_date.is_(None), Task.due_date, Task.created_at)
        .limit(6)
        .all()
    )
    activity = Activity.query.order_by(Activity.created_at.desc(), Activity.id.desc()).limit(8)
    roadmap_done = sum(1 for p in ROADMAP for _, s in p["items"] if s == "done")
    roadmap_total = sum(len(p["items"]) for p in ROADMAP)
    current = next(m for m in summary["modules"] if m["key"] == summary["currentModule"])
    return jsonify(
        {
            "summary": summary,
            "module": current,
            "recentRuns": [r.to_dict() for r in recent_runs],
            "tasks": [t.to_dict() for t in tasks],
            "activity": [a.to_dict() for a in activity],
            "apis": _latest_api_status(),
            "loop": _loop_with_tasks(),
            "devlab": {"roadmapDone": roadmap_done, "roadmapTotal": roadmap_total},
            # Données non encore disponibles : statut explicite plutôt que valeurs inventées.
            "capstone": {"status": "not_started", "phase": 6},
            "pipeline": {"status": "not_connected", "phase": 5},
            "workTime": {"status": "not_tracked"},
        }
    )


@bp.get("/modules")
def modules():
    summary = {e["slug"]: e for e in compute_summary()["exercises"]}
    return jsonify(
        [
            {
                **{k: module[k] for k in ("key", "code", "title", "support", "summary")},
                "parts": [
                    {"title": part["title"], "exercises": [summary[slug] for slug in part["slugs"]]}
                    for part in module["parts"]
                ],
            }
            for module in MODULES
        ]
    )
