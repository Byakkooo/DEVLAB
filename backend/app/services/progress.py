"""Progression : statut des exercices, XP, niveaux, badges et compétences.

Tout est CALCULÉ à partir des données réelles de la base (cases cochées, tests passés,
journal IA...). Rien n'est stocké « en dur » : impossible d'obtenir de l'XP sans action.
Les badges DEVLAB sont une motivation personnelle, pas une validation officielle de l'école.
"""

from ..content.exercises import EXERCISES, EXERCISES_BY_SLUG
from ..content.modules import MODULES
from ..extensions import db
from ..models import Activity, AiLog, ChecklistState, PlaygroundRequest, TestRun

REFERENCE_PREFIX = "[référence] "

XP_MANUAL_ITEM = 5
XP_AUTO_ITEM = 10
XP_EXERCISE_DONE = 50
XP_AI_LOG = 10
XP_PLAYGROUND_REQUEST = 1
XP_PLAYGROUND_CAP = 50

SKILL_BRANCHES = [
    ("python", "Python"),
    ("backend", "Backend"),
    ("api", "API"),
    ("git", "Git"),
    ("linux", "Linux"),
    ("docker", "Docker"),
    ("devops", "DevOps"),
    ("devsecops", "DevSecOps"),
    ("security", "Security"),
    ("testing", "Testing"),
    ("database", "Bases de données"),
]


def log_activity(kind: str, label: str, exercise_slug: str | None = None) -> None:
    db.session.add(Activity(kind=kind, label=label, exercise_slug=exercise_slug))


def checklist_states(slug: str) -> dict[str, ChecklistState]:
    rows = ChecklistState.query.filter_by(exercise_slug=slug).all()
    return {row.item_key: row for row in rows}


def exercise_progress(exercise: dict, states: dict[str, ChecklistState] | None = None) -> dict:
    if states is None:
        states = checklist_states(exercise["slug"])
    total = len(exercise["checklist"])
    checked = [s for key, s in states.items() if s.checked and key in _keys(exercise)]
    done = len(checked)
    if done == 0:
        status = "todo"
    elif done < total:
        status = "in_progress"
    else:
        status = "done"
    return {
        "checked": done,
        "total": total,
        "auto": sum(1 for s in checked if s.source == "auto"),
        "percent": round(100 * done / total) if total else 0,
        "status": status,
    }


def _keys(exercise: dict) -> set[str]:
    return {item["key"] for item in exercise["checklist"]}


def level_for_xp(xp: int) -> dict:
    # Seuils : niveau n atteint à 50 * n * (n - 1) XP → 0, 100, 300, 600, 1000...
    level = 1
    while 50 * (level + 1) * level <= xp:
        level += 1
    current = 50 * level * (level - 1)
    nxt = 50 * (level + 1) * level
    return {
        "level": level,
        "xp": xp,
        "levelStart": current,
        "nextLevel": nxt,
        "percent": round(100 * (xp - current) / (nxt - current)),
    }


def compute_summary() -> dict:
    all_states = ChecklistState.query.all()
    by_slug: dict[str, dict[str, ChecklistState]] = {}
    for state in all_states:
        by_slug.setdefault(state.exercise_slug, {})[state.item_key] = state

    exercises = []
    xp = 0
    for exercise in EXERCISES:
        progress = exercise_progress(exercise, by_slug.get(exercise["slug"], {}))
        exercises.append(
            {
                "slug": exercise["slug"],
                "number": exercise["number"],
                "code": exercise["code"],
                "module": exercise["module"],
                "title": exercise["title"],
                **progress,
            }
        )
        xp += progress["auto"] * XP_AUTO_ITEM
        xp += (progress["checked"] - progress["auto"]) * XP_MANUAL_ITEM
        if progress["status"] == "done":
            xp += XP_EXERCISE_DONE

    ai_logs = AiLog.query.count()
    playground_count = PlaygroundRequest.query.count()
    # Les contrôles lancés sur la référence DEVLAB ne mesurent pas le travail de l'étudiant.
    own_runs = TestRun.query.filter(TestRun.target.notlike(f"{REFERENCE_PREFIX}%"))
    passed_runs = own_runs.filter_by(passed=True).count()
    failed_runs = own_runs.filter_by(passed=False).count()
    xp += ai_logs * XP_AI_LOG
    xp += min(playground_count * XP_PLAYGROUND_REQUEST, XP_PLAYGROUND_CAP)

    done_slugs = {e["slug"] for e in exercises if e["status"] == "done"}
    return {
        "level": level_for_xp(xp),
        "exercises": exercises,
        "done": len(done_slugs),
        "inProgress": sum(1 for e in exercises if e["status"] == "in_progress"),
        "total": len(exercises),
        "tests": {"passed": passed_runs, "failed": failed_runs},
        "aiLogs": ai_logs,
        "playgroundRequests": playground_count,
        "badges": _badges(done_slugs, ai_logs, playground_count, passed_runs),
        "skills": _skills(by_slug),
        "modules": _modules(exercises),
        "currentModule": current_module(exercises),
    }


def _badges(done: set[str], ai_logs: int, playground: int, passed: int) -> list[dict]:
    definitions = [
        (
            "first-call",
            "Premier appel",
            "Envoyer une requête depuis le Playground",
            playground >= 1,
        ),
        (
            "http-explorer",
            "Explorateur HTTP",
            "10 requêtes envoyées dans le Playground",
            playground >= 10,
        ),
        ("tester", "Testeur", "5 contrôles automatiques réussis", passed >= 5),
        ("cat", "Cat Facts", "Terminer l'exercice 1", "catfacts" in done),
        ("trainer", "Dresseur", "Terminer l'exercice 2", "pokeapi" in done),
        ("architect", "Architecte Flask", "Terminer l'exercice 3", "flask-routes" in done),
        ("writer", "Documentaliste", "Terminer l'exercice 4", "readme" in done),
        (
            "module-api-1",
            "Module API — partie 1",
            "Terminer les exercices 1 à 4",
            {"catfacts", "pokeapi", "flask-routes", "readme"} <= done,
        ),
        ("ai-transparency", "Transparence IA", "Déclarer une utilisation de l'IA", ai_logs >= 1),
        (
            "crud",
            "Quatre verbes",
            "Terminer le quiz CRUD et la première route (B1, B2)",
            {"bdd-crud-http", "bdd-premiere-route"} <= done,
        ),
        (
            "sql",
            "Premières requêtes",
            "Terminer les exercices SQL S1 à S5",
            {
                "sql-creer-base",
                "sql-inserer",
                "sql-lire-trier",
                "sql-lire-trier-bonus",
                "sql-modifier-supprimer",
            }
            <= done,
        ),
        (
            "gameshelf",
            "GameShelf",
            "Terminer tout le module 4 (Backend et BDD)",
            {e["slug"] for e in EXERCISES if e["module"] == "bdd"} <= done,
        ),
    ]
    return [
        {"key": key, "label": label, "description": desc, "earned": bool(earned)}
        for key, label, desc, earned in definitions
    ]


def _skills(by_slug: dict[str, dict[str, ChecklistState]]) -> list[dict]:
    skills = []
    for key, label in SKILL_BRANCHES:
        total = checked = 0
        for exercise in EXERCISES:
            if key not in exercise["skills"]:
                continue
            states = by_slug.get(exercise["slug"], {})
            total += len(exercise["checklist"])
            checked += sum(1 for k, s in states.items() if s.checked and k in _keys(exercise))
        skills.append(
            {
                "key": key,
                "label": label,
                "checked": checked,
                "total": total,
                "percent": round(100 * checked / total) if total else 0,
            }
        )
    return skills


def _modules(exercises: list[dict]) -> list[dict]:
    stats = []
    for module in MODULES:
        items = [e for e in exercises if e["module"] == module["key"]]
        stats.append(
            {
                "key": module["key"],
                "code": module["code"],
                "title": module["title"],
                "done": sum(1 for e in items if e["status"] == "done"),
                "total": len(items),
                "percent": round(sum(e["percent"] for e in items) / len(items)) if items else 0,
            }
        )
    return stats


def current_module(exercises: list[dict]) -> str:
    """Module de la dernière activité liée à un exercice ; sinon le premier module non terminé."""
    last = (
        Activity.query.filter(Activity.exercise_slug.isnot(None))
        .order_by(Activity.created_at.desc(), Activity.id.desc())
        .first()
    )
    if last and last.exercise_slug in EXERCISES_BY_SLUG:
        return EXERCISES_BY_SLUG[last.exercise_slug]["module"]
    for module in MODULES:
        if any(e["module"] == module["key"] and e["status"] != "done" for e in exercises):
            return module["key"]
    return MODULES[0]["key"]


def get_exercise_or_none(slug: str) -> dict | None:
    return EXERCISES_BY_SLUG.get(slug)
