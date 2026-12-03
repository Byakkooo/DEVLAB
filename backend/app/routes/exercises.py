"""Routes du système pédagogique des exercices."""

import re

from flask import Blueprint, Response, abort, current_app, jsonify, request

from ..content.exercises import DOC_SECTIONS, EXERCISES, README_SECTIONS
from ..extensions import db
from ..models import ChecklistState, CodeSnippet, ExerciseDoc, ExerciseState, TestRun
from ..services import sql_lab
from ..services.checks import CheckError, record_results, run_checks
from ..services.progress import (
    checklist_states,
    exercise_progress,
    get_exercise_or_none,
    log_activity,
)

bp = Blueprint("exercises", __name__, url_prefix="/api/exercises")

SAFE_FILENAME = re.compile(r"^[A-Za-z0-9_\-][A-Za-z0-9_\-./]{0,99}$")
MAX_TEXT = 200_000


def _exercise_or_404(slug: str) -> dict:
    exercise = get_exercise_or_none(slug)
    if exercise is None:
        abort(404, description=f"Exercice « {slug} » inconnu.")
    return exercise


def _state(slug: str) -> ExerciseState:
    state = db.session.get(ExerciseState, slug)
    if state is None:
        state = ExerciseState(exercise_slug=slug)
        db.session.add(state)
        db.session.flush()
    return state


def _checks_for_host(checks: dict | None) -> dict | None:
    """Pointe la cible par défaut vers la machine de l'étudiant (127.0.0.1 ou, en Docker, l'hôte)."""
    if not checks:
        return checks
    host = current_app.config["STUDENT_HOST"]
    return {
        **checks,
        "defaultTarget": checks["defaultTarget"].replace("127.0.0.1:5000", f"{host}:5000"),
    }


def _summary(exercise: dict) -> dict:
    return {
        "slug": exercise["slug"],
        "number": exercise["number"],
        "code": exercise["code"],
        "module": exercise["module"],
        "title": exercise["title"],
        "subtitle": exercise["subtitle"],
        "difficulty": exercise["difficulty"],
        "phase": exercise["phase"],
        "labAvailable": exercise["lab"] is not None,
        "skills": exercise["skills"],
        "progress": exercise_progress(exercise),
    }


@bp.get("")
def list_exercises():
    module = request.args.get("module")
    return jsonify([_summary(e) for e in EXERCISES if not module or e["module"] == module])


@bp.get("/sql-seed")
def sql_seed():
    """Script SQL de la bibliothèque d'exemple GameShelf, exécuté dans le navigateur."""
    return jsonify({"sql": sql_lab.SEED_SQL})


@bp.get("/<slug>")
def get_exercise(slug: str):
    exercise = _exercise_or_404(slug)
    state = _state(slug)
    db.session.commit()
    states = checklist_states(slug)
    hints_total = len(exercise["hints"])
    return jsonify(
        {
            **_summary(exercise),
            "lab": exercise["lab"],
            "statement": exercise["statement"],
            "objectives": exercise["objectives"],
            "prerequisites": exercise["prerequisites"],
            "features": exercise["features"],
            "criteria": exercise["criteria"],
            "understand": exercise["understand"],
            # Seuls les indices déjà dévoilés sont envoyés au navigateur.
            "hints": exercise["hints"][: state.hints_revealed],
            "hintsTotal": hints_total,
            "hasSolution": bool(exercise["solution"]),
            "solution": exercise["solution"] if state.solution_revealed else None,
            "checklist": [
                {
                    **item,
                    "checked": bool(states.get(item["key"]) and states[item["key"]].checked),
                    "source": states[item["key"]].source if item["key"] in states else None,
                }
                for item in exercise["checklist"]
            ],
            "checks": _checks_for_host(exercise["checks"]),
            "starterFiles": [f["filename"] for f in exercise["starterFiles"]],
            "docSections": [{"key": k, "label": label} for k, label in DOC_SECTIONS],
            # Questions sans les réponses ; tâches SQL sans les requêtes de référence.
            "quiz": sql_lab.quiz_questions(exercise),
            "sqlLab": (
                {**exercise["sqlLab"], "tasks": sql_lab.tasks_for(slug)}
                if exercise.get("sqlLab")
                else None
            ),
        }
    )


@bp.put("/<slug>/checklist/<item_key>")
def set_checklist_item(slug: str, item_key: str):
    exercise = _exercise_or_404(slug)
    item = next((i for i in exercise["checklist"] if i["key"] == item_key), None)
    if item is None:
        abort(404, description="Élément de checklist inconnu.")
    checked = bool((request.get_json(silent=True) or {}).get("checked"))
    before = exercise_progress(exercise)["status"]

    state = ChecklistState.query.filter_by(exercise_slug=slug, item_key=item_key).first()
    if state is None:
        state = ChecklistState(exercise_slug=slug, item_key=item_key)
        db.session.add(state)
    state.checked = checked
    state.source = "manual"
    db.session.flush()

    verb = "coché" if checked else "décoché"
    log_activity("checklist", f"{exercise['title']} — « {item['label']} » {verb}", slug)
    after = exercise_progress(exercise)
    if after["status"] == "done" and before != "done":
        log_activity(
            "exercise_done", f"Exercice {exercise['code']} terminé : {exercise['title']}", slug
        )
    db.session.commit()
    return jsonify({"key": item_key, "checked": checked, "source": "manual", "progress": after})


@bp.post("/<slug>/hints/reveal")
def reveal_hint(slug: str):
    exercise = _exercise_or_404(slug)
    state = _state(slug)
    if state.hints_revealed < len(exercise["hints"]):
        state.hints_revealed += 1
        log_activity("hint", f"Indice {state.hints_revealed} consulté — {exercise['title']}", slug)
    db.session.commit()
    return jsonify({"hints": exercise["hints"][: state.hints_revealed]})


@bp.post("/<slug>/solution/reveal")
def reveal_solution(slug: str):
    exercise = _exercise_or_404(slug)
    if not (request.get_json(silent=True) or {}).get("confirm"):
        abort(400, description="Confirmation explicite requise pour afficher la solution.")
    state = _state(slug)
    if not state.solution_revealed:
        state.solution_revealed = True
        log_activity("solution", f"Solution consultée — {exercise['title']}", slug)
    db.session.commit()
    return jsonify({"solution": exercise["solution"]})


@bp.get("/<slug>/docs")
def get_docs(slug: str):
    _exercise_or_404(slug)
    docs = ExerciseDoc.query.filter_by(exercise_slug=slug).all()
    return jsonify(
        {d.section: {"content": d.content, "updatedAt": d.updated_at.isoformat()} for d in docs}
    )


@bp.put("/<slug>/docs/<section>")
def save_doc(slug: str, section: str):
    exercise = _exercise_or_404(slug)
    allowed = {k for k, _ in DOC_SECTIONS} | {f"readme:{k}" for k, _ in README_SECTIONS}
    if section not in allowed:
        abort(400, description="Section de documentation inconnue.")
    content = str((request.get_json(silent=True) or {}).get("content", ""))
    if len(content) > MAX_TEXT:
        abort(413, description="Texte trop long.")
    doc = ExerciseDoc.query.filter_by(exercise_slug=slug, section=section).first()
    if doc is None:
        doc = ExerciseDoc(exercise_slug=slug, section=section)
        db.session.add(doc)
        log_activity("doc", f"Documentation rédigée — {exercise['title']}", slug)
    doc.content = content
    db.session.commit()
    return jsonify({"section": section, "updatedAt": doc.updated_at.isoformat()})


@bp.get("/readme/export")
def export_readme():
    docs = {d.section: d.content for d in ExerciseDoc.query.filter_by(exercise_slug="readme").all()}
    title = (request.args.get("title") or "Mon portfolio").strip()[:120]
    parts = [f"# {title}\n"]
    for key, label in README_SECTIONS:
        content = docs.get(f"readme:{key}", "").strip()
        if content:
            parts.append(f"## {label}\n\n{content}\n")
    markdown = "\n".join(parts)
    return Response(
        markdown,
        mimetype="text/markdown; charset=utf-8",
        headers={"Content-Disposition": "attachment; filename=README.md"},
    )


@bp.get("/<slug>/files")
def list_files(slug: str):
    exercise = _exercise_or_404(slug)
    saved = {s.filename: s for s in CodeSnippet.query.filter_by(exercise_slug=slug).all()}
    files = []
    for starter in exercise["starterFiles"]:
        snippet = saved.pop(starter["filename"], None)
        files.append(
            {
                "filename": starter["filename"],
                "language": starter["language"],
                "content": snippet.content if snippet else starter["content"],
                "modified": snippet is not None,
                "starter": starter["content"],
            }
        )
    for snippet in saved.values():
        files.append(
            {
                "filename": snippet.filename,
                "language": snippet.language,
                "content": snippet.content,
                "modified": True,
                "starter": "",
            }
        )
    return jsonify(files)


@bp.put("/<slug>/files/<path:filename>")
def save_file(slug: str, filename: str):
    exercise = _exercise_or_404(slug)
    if ".." in filename or not SAFE_FILENAME.match(filename):
        abort(400, description="Nom de fichier invalide.")
    payload = request.get_json(silent=True) or {}
    content = str(payload.get("content", ""))
    if len(content) > MAX_TEXT:
        abort(413, description="Fichier trop volumineux.")
    snippet = CodeSnippet.query.filter_by(exercise_slug=slug, filename=filename).first()
    if snippet is None:
        snippet = CodeSnippet(exercise_slug=slug, filename=filename)
        db.session.add(snippet)
        log_activity("code", f"Code enregistré : {filename} — {exercise['title']}", slug)
    snippet.language = str(payload.get("language") or snippet.language or "python")[:32]
    snippet.content = content
    db.session.commit()
    return jsonify({"filename": filename, "updatedAt": snippet.updated_at.isoformat()})


@bp.delete("/<slug>/files/<path:filename>")
def reset_file(slug: str, filename: str):
    _exercise_or_404(slug)
    snippet = CodeSnippet.query.filter_by(exercise_slug=slug, filename=filename).first()
    if snippet is not None:
        db.session.delete(snippet)
        db.session.commit()
    return jsonify({"filename": filename, "reset": True})


@bp.post("/<slug>/checks")
def post_checks(slug: str):
    exercise = _exercise_or_404(slug)
    try:
        result = run_checks(exercise, request.get_json(silent=True) or {})
    except CheckError as exc:
        abort(400, description=str(exc))
    return jsonify(result)


@bp.get("/<slug>/runs")
def list_runs(slug: str):
    _exercise_or_404(slug)
    runs = (
        TestRun.query.filter_by(exercise_slug=slug)
        .order_by(TestRun.created_at.desc())
        .limit(50)
        .all()
    )
    return jsonify([r.to_dict() for r in runs])


@bp.get("/flask-routes/introspection")
def introspection():
    """Liste les routes réellement enregistrées dans le Blueprint `module_api` (exercice 3)."""
    routes = []
    for rule in current_app.url_map.iter_rules():
        if rule.endpoint.startswith("module_api."):
            view = current_app.view_functions[rule.endpoint]
            routes.append(
                {
                    "path": rule.rule,
                    "methods": sorted(m for m in rule.methods if m not in {"HEAD", "OPTIONS"}),
                    "endpoint": rule.endpoint,
                    "doc": (view.__doc__ or "").strip(),
                }
            )
    return jsonify({"blueprint": "module_api", "max": 3, "routes": routes})


@bp.post("/<slug>/quiz")
def post_quiz(slug: str):
    exercise = _exercise_or_404(slug)
    if not exercise.get("quiz"):
        abort(404, description="Cet exercice n'a pas de quiz.")
    try:
        results = sql_lab.grade_quiz(exercise, (request.get_json(silent=True) or {}).get("answers"))
    except sql_lab.LabError as exc:
        abort(400, description=str(exc))
    for result in results:
        result["target"] = "Quiz DEVLAB"
    summary = {
        "key": "quiz",
        "label": "Toutes les réponses du quiz sont justes",
        "passed": all(r["passed"] for r in results),
        "detail": f"{sum(r['passed'] for r in results)}/{len(results)} bonnes réponses.",
        "target": "Quiz DEVLAB",
    }
    return jsonify(record_results(exercise, [*results, summary]))


@bp.post("/<slug>/lab")
def post_lab(slug: str):
    """Résultat d'une requête exécutée DANS LE NAVIGATEUR : le serveur ne fait que comparer."""
    exercise = _exercise_or_404(slug)
    if not exercise.get("sqlLab"):
        abort(404, description="Cet exercice n'a pas de laboratoire SQL.")
    payload = request.get_json(silent=True) or {}
    kind = payload.get("kind")
    try:
        if kind == "query":
            result = sql_lab.check_query(
                slug,
                str(payload.get("key")),
                payload.get("columns"),
                payload.get("rows"),
                str(payload.get("sql") or "")[:5000],
            )
        elif kind == "mutation":
            result = sql_lab.check_mutation(
                slug, str(payload.get("key")), payload.get("columns"), payload.get("rows")
            )
        elif kind == "schema" and exercise["sqlLab"]["mode"] == "schema":
            result = sql_lab.check_schema(payload.get("schema"))
        elif kind == "data" and exercise["sqlLab"]["mode"] == "data":
            result = sql_lab.check_data(payload.get("stats") or {})
        else:
            abort(400, description="Type de vérification inconnu pour cet exercice.")
    except sql_lab.LabError as exc:
        abort(400, description=str(exc))
    result["target"] = "Laboratoire SQL (navigateur)"
    return jsonify(record_results(exercise, [result]))
