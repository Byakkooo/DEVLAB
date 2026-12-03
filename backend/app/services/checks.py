"""Contrôles automatiques des exercices.

Chaque contrôle envoie une VRAIE requête HTTP vers l'API indiquée par l'étudiant
(son portfolio Flask en local) en passant par le moteur sécurisé du Playground
(liste blanche, timeout). Les résultats sont enregistrés tels quels dans `TestRun`.

Si la cible est l'implémentation de référence de DEVLAB, les résultats sont enregistrés
mais ne cochent PAS la checklist : ce n'est pas le travail de l'étudiant qui est testé.
"""

from time import perf_counter
from urllib.parse import urlsplit

from flask import current_app

from ..content.exercises import README_SECTIONS
from ..extensions import db
from ..models import ChecklistState, ExerciseDoc, TestRun
from .playground import PlaygroundError, send
from .progress import REFERENCE_PREFIX, log_activity

UNKNOWN_POKEMON = "pokemon-inexistant-devlab"
SPRITE_HOST = "raw.githubusercontent.com/PokeAPI/sprites"
NOT_FOUND_WORDS = ("introuvable", "not found", "n'existe pas", "inexistant")


class CheckError(Exception):
    pass


def is_reference_target(url: str) -> bool:
    parts = urlsplit(url)
    return (parts.hostname or "") in {
        "127.0.0.1",
        "localhost",
    } and parts.port == current_app.config["DEVLAB_PORT"]


def _get(url: str) -> tuple[dict | None, str | None, float]:
    start = perf_counter()
    try:
        response = send({"method": "GET", "url": url})
    except PlaygroundError as exc:
        return None, exc.message, (perf_counter() - start) * 1000
    return response, None, response["durationMs"]


def _find_fact(value) -> str | None:
    if isinstance(value, dict):
        fact = value.get("fact")
        if isinstance(fact, str) and fact.strip():
            return fact
        for child in value.values():
            found = _find_fact(child)
            if found:
                return found
    return None


def _result(key: str, label: str, passed: bool, detail: str, url: str, ms: float) -> dict:
    return {"key": key, "label": label, "passed": passed, "detail": detail, "target": url, "ms": ms}


def _check_catfacts(target: str) -> list[dict]:
    response, error, ms = _get(target)
    if error:
        return [_result("catfacts_status", "La route répond", False, error, target, ms)]
    results = [
        _result(
            "catfacts_status",
            "La route répond avec le code 200",
            response["status"] == 200,
            f"Code reçu : {response['status']}",
            target,
            ms,
        )
    ]
    fact = _find_fact(response["json"]) if response["isJson"] else None
    if fact:
        detail = f"Anecdote trouvée : « {fact[:90]}{'…' if len(fact) > 90 else ''} »"
    elif not response["isJson"]:
        detail = (
            "La route renvoie du HTML, pas du JSON : DEVLAB ne peut pas isoler l'anecdote. "
            "Vérifiez visuellement puis cochez la case manuellement, ou exposez une route JSON."
        )
    else:
        detail = "JSON reçu, mais aucune clé « fact » non vide trouvée."
    results.append(
        _result("catfacts_fact", "La réponse contient une anecdote", bool(fact), detail, target, ms)
    )
    results.append(
        _result(
            "catfacts_fast",
            "Temps de réponse < 3 s",
            ms < 3000,
            f"{ms:.0f} ms",
            target,
            ms,
        )
    )
    return results


def _check_pokemon(template: str) -> list[dict]:
    if "{name}" not in template:
        raise CheckError("L'URL doit contenir {name} à l'emplacement du nom du Pokémon.")
    results = []
    url = template.replace("{name}", "pikachu")
    response, error, ms = _get(url)
    if error:
        results.append(_result("pokemon_found", "« pikachu » est trouvé", False, error, url, ms))
    else:
        body = response["body"].lower()
        found = response["status"] == 200 and "pikachu" in body
        results.append(
            _result(
                "pokemon_found",
                "« pikachu » est trouvé",
                found,
                f"Code {response['status']}, nom {'présent' if 'pikachu' in body else 'absent'} "
                "dans la réponse.",
                url,
                ms,
            )
        )
        has_sprite = SPRITE_HOST.lower() in body
        results.append(
            _result(
                "pokemon_sprite",
                "Le sprite provient de l'API",
                has_sprite,
                (
                    "URL de sprite PokéAPI détectée."
                    if has_sprite
                    else "Aucune URL de sprite PokéAPI dans la réponse."
                ),
                url,
                ms,
            )
        )

    url = template.replace("{name}", UNKNOWN_POKEMON)
    response, error, ms = _get(url)
    if error:
        results.append(
            _result("pokemon_not_found", "Pokémon inexistant géré", False, error, url, ms)
        )
    else:
        status = response["status"]
        body = response["body"].lower()
        if 400 <= status < 500:
            passed, detail = True, f"Code {status} : l'erreur est bien signalée au client."
        elif status == 200 and any(word in body for word in NOT_FOUND_WORDS):
            passed, detail = True, (
                "Message d'erreur affiché (code 200). Conseil : renvoyez plutôt 404."
            )
        elif status >= 500:
            passed, detail = False, (
                f"Code {status} : votre serveur a planté. Testez le code de statut de la "
                "PokéAPI avant de lire le JSON."
            )
        else:
            passed, detail = False, f"Code {status} sans message d'erreur détecté."
        results.append(
            _result("pokemon_not_found", "Pokémon inexistant géré", passed, detail, url, ms)
        )
    return results


def _check_flask(base: str, cat_path: str, poke_path: str) -> list[dict]:
    base = base.rstrip("/")
    results = []
    statuses = []
    for key, label, path in (
        ("flask_cat_route", "Route CatFacts", cat_path),
        ("flask_poke_route", "Route PokéAPI", poke_path),
    ):
        url = base + "/" + path.lstrip("/")
        response, error, ms = _get(url)
        ok = bool(response) and response["status"] == 200
        statuses.append(ok)
        detail = error or f"Code {response['status']}"
        results.append(_result(key, f"{label} répond (200)", ok, detail, url, ms))
    results.append(
        _result(
            "flask_both_routes",
            "Les deux routes répondent",
            all(statuses),
            "OK" if all(statuses) else "Au moins une route ne répond pas correctement.",
            base,
            0,
        )
    )
    return results


def _check_readme() -> list[dict]:
    docs = {d.section: d.content for d in ExerciseDoc.query.filter_by(exercise_slug="readme").all()}
    missing = [label for key, label in README_SECTIONS if not docs.get(f"readme:{key}", "").strip()]
    return [
        _result(
            "readme_sections",
            "Toutes les sections du README sont rédigées",
            not missing,
            (
                "Sections manquantes : " + ", ".join(missing)
                if missing
                else "Les 9 sections sont remplies."
            ),
            "Brouillon README (DEVLAB)",
            0,
        )
    ]


def _json_items(response: dict | None) -> list | None:
    if not response or not response["isJson"] or not isinstance(response["json"], list):
        return None
    return response["json"]


def _check_first_route(target: str) -> list[dict]:
    response, error, ms = _get(target)
    if error:
        return [_result("route_json", "La route répond en JSON", False, error, target, ms)]
    data = response["json"] if response["isJson"] else None
    ok = response["status"] == 200 and isinstance(data, (dict, list)) and bool(data)
    detail = (
        f"Code {response['status']}, JSON reçu ({type(data).__name__})."
        if ok
        else f"Code {response['status']} : la réponse n'est pas un objet ou une liste JSON non vide. Utilisez jsonify()."
    )
    results = [_result("route_json", "La route répond en JSON", ok, detail, target, ms)]
    is_list = isinstance(data, list) and len(data) >= 2
    results.append(
        _result(
            "route_list",
            "Bonus : une liste d'au moins deux Pokémon",
            is_list,
            (
                "Liste de deux éléments ou plus reçue."
                if is_list
                else "La réponse n'est pas (encore) une liste de deux éléments."
            ),
            target,
            ms,
        )
    )
    return results


def _title_of(item) -> str | None:
    if not isinstance(item, dict):
        return None
    for key, value in item.items():
        if key.lower() in {"titre", "title", "nom", "name"} and isinstance(value, str):
            return value
    return None


def _check_api_jeux(target: str) -> list[dict]:
    response, error, ms = _get(target)
    if error:
        return [
            _result("api_jeux", "GET /api/jeux renvoie la liste des jeux", False, error, target, ms)
        ]
    items = _json_items(response)
    if response["status"] != 200 or items is None:
        detail = f"Code {response['status']} : il faut une liste JSON (jsonify([...]))."
        passed = False
    elif not items:
        detail, passed = "Liste vide : ajoutez des jeux dans votre base (exercice S2).", False
    elif not all(_title_of(item) for item in items):
        detail, passed = (
            "Liste reçue, mais chaque jeu doit être un objet avec un titre (sqlite3.Row → dict).",
            False,
        )
    else:
        detail, passed = (
            f"{len(items)} jeu(x) reçu(s), par exemple « {_title_of(items[0])} ».",
            True,
        )
    return [
        _result("api_jeux", "GET /api/jeux renvoie la liste des jeux", passed, detail, target, ms)
    ]


def _field(item: dict, *names: str):
    for key, value in item.items():
        if key.lower() in names:
            return value
    return None


def _check_filters(base: str) -> list[dict]:
    base = base.split("?")[0]
    results = []
    for key, label, query, test in (
        (
            "filter_genre",
            "?genre=RPG ne renvoie que des RPG",
            "genre=RPG",
            lambda item: str(_field(item, "genre") or "").lower() == "rpg",
        ),
        (
            "filter_note",
            "?note_min=90 ne renvoie que des notes ≥ 90",
            "note_min=90",
            lambda item: isinstance(
                _field(item, "note", "note_perso", "note_personnelle"), (int, float)
            )
            and _field(item, "note", "note_perso", "note_personnelle") >= 90,
        ),
    ):
        url = f"{base}?{query}"
        response, error, ms = _get(url)
        items = _json_items(response) if not error else None
        if error:
            passed, detail = False, error
        elif items is None:
            passed, detail = False, "Il faut une liste JSON."
        elif not items:
            passed, detail = (
                False,
                "Liste vide : ajoutez au moins un jeu qui correspond pour pouvoir vérifier.",
            )
        else:
            wrong = [item for item in items if not isinstance(item, dict) or not test(item)]
            passed = not wrong
            detail = (
                f"{len(items)} jeu(x), tous conformes."
                if passed
                else f"{len(wrong)} jeu(x) sur {len(items)} ne respectent pas le filtre "
                f"(exemple : « {_title_of(wrong[0]) or wrong[0]} »)."
            )
        results.append(_result(key, label, passed, detail, url, ms))
    return results


def record_results(
    exercise: dict, results: list[dict], *, reference: bool = False, source: str = ""
) -> dict:
    """Enregistre des résultats réels et coche automatiquement les étapes correspondantes."""
    slug = exercise["slug"]
    auto_keys = {item["auto"]: item["key"] for item in exercise["checklist"] if item.get("auto")}
    validated = []
    for result in results:
        db.session.add(
            TestRun(
                exercise_slug=slug,
                check_key=result["key"],
                label=result["label"],
                passed=result["passed"],
                detail=result["detail"],
                target=(REFERENCE_PREFIX if reference else "") + (result.get("target") or source),
                duration_ms=result.get("ms", 0),
            )
        )
        item_key = auto_keys.get(result["key"])
        if item_key and result["passed"] and not reference:
            state = ChecklistState.query.filter_by(exercise_slug=slug, item_key=item_key).first()
            if state is None:
                state = ChecklistState(exercise_slug=slug, item_key=item_key)
                db.session.add(state)
            state.checked = True
            state.source = "auto"
            validated.append(item_key)

    passed = sum(1 for r in results if r["passed"])
    log_activity(
        "test",
        f"Contrôles {exercise['title']} : {passed}/{len(results)} réussis"
        + (" (référence DEVLAB)" if reference else ""),
        slug,
    )
    db.session.commit()
    return {
        "reference": reference,
        "validatedItems": validated,
        "results": [
            {k: v for k, v in r.items() if k != "ms"} | {"durationMs": round(r.get("ms", 0), 1)}
            for r in results
        ],
    }


def run_checks(exercise: dict, payload: dict) -> dict:
    slug = exercise["slug"]
    target = str(payload.get("target") or "").strip()

    if slug == "catfacts":
        results = _check_catfacts(target)
    elif slug == "pokeapi":
        results = _check_pokemon(target)
    elif slug == "flask-routes":
        results = _check_flask(
            target,
            str(payload.get("catPath") or "/catfact"),
            str(payload.get("pokePath") or "/pokemon/pikachu"),
        )
    elif slug == "readme":
        results = _check_readme()
    elif slug == "bdd-premiere-route":
        results = _check_first_route(target)
    elif slug == "sql-flask":
        results = _check_api_jeux(target)
    elif slug == "sql-recherche":
        results = _check_filters(target)
    else:
        raise CheckError("Aucun contrôle automatique n'est encore disponible pour cet exercice.")

    reference = bool(target) and is_reference_target(target)
    return record_results(exercise, results, reference=reference)
