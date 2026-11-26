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
    else:
        raise CheckError("Aucun contrôle automatique n'est encore disponible pour cet exercice.")

    reference = bool(target) and is_reference_target(target)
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
                target=(REFERENCE_PREFIX if reference else "") + result["target"],
                duration_ms=result["ms"],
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
            {k: v for k, v in r.items() if k != "ms"} | {"durationMs": round(r["ms"], 1)}
            for r in results
        ],
    }
