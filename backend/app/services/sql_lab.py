"""Correction des exercices SQL du module 4.

Principe de sécurité : le SQL écrit par l'étudiant n'est JAMAIS exécuté par le serveur.
Il s'exécute dans le navigateur (SQLite compilé en WebAssembly, sur une copie de la base d'exemple).
Le navigateur envoie seulement le résultat (colonnes + lignes). Le serveur exécute ses propres
requêtes de référence — fixes, écrites ici — sur la même base d'exemple, puis compare.
"""

import sqlite3
import unicodedata
from collections import Counter

# Base d'exemple GameShelf (notes toutes différentes : les tris n'ont pas d'ex æquo ambigus).
SEED_SQL = """
CREATE TABLE utilisateurs (
    id INTEGER PRIMARY KEY,
    pseudo VARCHAR(50) NOT NULL
);
CREATE TABLE jeux (
    id INTEGER PRIMARY KEY,
    titre VARCHAR(100) NOT NULL,
    annee INT,
    genre VARCHAR(50),
    plateforme VARCHAR(50),
    statut VARCHAR(30),
    note INT,
    utilisateur_id INTEGER,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);
INSERT INTO utilisateurs (id, pseudo) VALUES (1, 'Alex'), (2, 'Sam'), (3, 'Lina');
INSERT INTO jeux (id, titre, annee, genre, plateforme, statut, note, utilisateur_id) VALUES
    (1, 'Baldur''s Gate 3', 2023, 'RPG', 'PC', 'En cours', 90, 1),
    (2, 'The Alters', 2025, 'Aventure', 'PC', 'En cours', 98, 2),
    (3, 'Portal 2', 2011, 'Réflexion', 'PC', 'Terminé', 100, 1),
    (4, 'Hades', 2020, 'Roguelike', 'Switch', 'Terminé', 95, 2),
    (5, 'Minecraft', 2011, 'Sandbox', 'PC', 'En cours', 85, 3),
    (6, 'Elden Ring', 2022, 'RPG', 'PS5', 'Terminé', 96, 1),
    (7, 'Stardew Valley', 2016, 'Simulation', 'Switch', 'En cours', 88, 3),
    (8, 'Hollow Knight', 2017, 'Metroidvania', 'Switch', 'Terminé', 94, 2),
    (9, 'The Legend of Zelda: Breath of the Wild', 2017, 'Aventure', 'Switch', 'Terminé', 97, 3),
    (10, 'The Witcher 3', 2015, 'RPG', 'PC', 'Terminé', 93, 2),
    (11, 'Celeste', 2018, 'Plateforme', 'PC', 'Terminé', 91, 1),
    (12, 'Tetris', 1984, 'Puzzle', 'Game Boy', 'Terminé', 80, 3),
    (13, 'Uncharted 4', 2016, 'Aventure', 'PS4', 'En cours', 86, 1),
    (14, 'Mass Effect 2', 2010, 'RPG', 'PC', 'Terminé', 92, 2),
    (15, 'It Takes Two', 2021, 'Coopération', 'PS5', 'Terminé', 89, 3);
"""

# Tâches à requête : `ordered_by` = colonne dont l'ordre est vérifié (sinon l'ordre est libre).
QUERY_TASKS: dict[str, list[dict]] = {
    "sql-lire-trier": [
        {"key": "s3_t1", "label": "1. Afficher tous les jeux", "sql": "SELECT * FROM jeux"},
        {
            "key": "s3_t2",
            "label": "2. Afficher uniquement les titres",
            "sql": "SELECT titre FROM jeux",
        },
        {
            "key": "s3_t3",
            "label": "3. Afficher les titres et les années de sortie",
            "sql": "SELECT titre, annee FROM jeux",
        },
        {
            "key": "s3_t4",
            "flexible": True,
            "label": "4. Afficher les jeux sortis après 2020",
            "sql": "SELECT * FROM jeux WHERE annee > 2020",
        },
        {
            "key": "s3_t5",
            "flexible": True,
            "label": "5. Afficher uniquement les jeux de genre RPG",
            "sql": "SELECT * FROM jeux WHERE genre = 'RPG'",
        },
        {
            "key": "s3_t6",
            "flexible": True,
            "label": "6. Afficher les jeux ayant une note ≥ 90",
            "sql": "SELECT * FROM jeux WHERE note >= 90",
        },
        {
            "key": "s3_t7",
            "flexible": True,
            "label": "7. Afficher les jeux du mieux noté au moins bien noté",
            "sql": "SELECT * FROM jeux ORDER BY note DESC",
            "ordered_by": "note",
        },
        {
            "key": "s3_t8",
            "flexible": True,
            "label": "8. Afficher uniquement les trois jeux les mieux notés",
            "sql": "SELECT * FROM jeux ORDER BY note DESC LIMIT 3",
            "ordered_by": "note",
        },
    ],
    "sql-lire-trier-bonus": [
        {
            "key": "s4_t1",
            "flexible": True,
            "label": "1. Trouver les RPG sortis après 2015",
            "sql": "SELECT * FROM jeux WHERE genre = 'RPG' AND annee > 2015",
        },
        {
            "key": "s4_t2",
            "flexible": True,
            "label": "2. Jeux notés au moins 80/100 (8/10) avec le statut « Terminé »",
            "sql": "SELECT * FROM jeux WHERE note >= 80 AND statut = 'Terminé'",
        },
        {
            "key": "s4_t3",
            "flexible": True,
            "label": "3. Jeux sortis entre 2010 et 2020",
            "sql": "SELECT * FROM jeux WHERE annee BETWEEN 2010 AND 2020",
        },
        {
            "key": "s4_t4",
            "flexible": True,
            "label": "4. Trier les jeux par année, du plus récent au plus ancien",
            "sql": "SELECT * FROM jeux ORDER BY annee DESC",
            "ordered_by": "annee",
        },
    ],
    "sql-top5": [
        {
            "key": "s10_t1",
            "flexible": True,
            "label": "Les cinq jeux les mieux notés, du meilleur au moins bon",
            "sql": "SELECT * FROM jeux ORDER BY note DESC LIMIT 5",
            "ordered_by": "note",
        }
    ],
    "sql-jointures": [
        {
            "key": "s11_t1",
            "label": "Titre, année et pseudo du propriétaire de chaque jeu (JOIN … ON)",
            "sql": (
                "SELECT jeux.titre, jeux.annee, utilisateurs.pseudo FROM jeux "
                "JOIN utilisateurs ON jeux.utilisateur_id = utilisateurs.id"
            ),
            "requires": "join",
        },
        {
            "key": "s11_t2",
            "label": "Les titres de la bibliothèque de Sam uniquement",
            "sql": (
                "SELECT jeux.titre FROM jeux JOIN utilisateurs ON jeux.utilisateur_id = utilisateurs.id "
                "WHERE utilisateurs.pseudo = 'Sam'"
            ),
        },
    ],
}

# Tâches de modification : on compare la table `jeux` complète après l'instruction.
MUTATION_TASKS: dict[str, list[dict]] = {
    "sql-modifier-supprimer": [
        {
            "key": "s5_m1",
            "label": "Passez la note de Minecraft à 90 (UPDATE)",
            "sql": "UPDATE jeux SET note = 90 WHERE id = 5",
            "verb": "UPDATE",
        },
        {
            "key": "s5_m2",
            "label": "Supprimez Tetris de la bibliothèque (DELETE)",
            "sql": "DELETE FROM jeux WHERE id = 12",
            "verb": "DELETE",
        },
    ]
}

MAX_ROWS = 500
MAX_COLUMNS = 40


class LabError(Exception):
    pass


def tasks_for(slug: str) -> list[dict]:
    """Énoncés des tâches, SANS les requêtes de référence (ce qui part vers le navigateur)."""
    tasks = QUERY_TASKS.get(slug) or MUTATION_TASKS.get(slug) or []
    return [{"key": t["key"], "label": t["label"]} for t in tasks]


def _seed_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(":memory:")
    connection.executescript(SEED_SQL)
    return connection


def _norm(value):
    if isinstance(value, bool):
        return float(value)
    if isinstance(value, (int, float)):
        return float(value)
    if value is None:
        return None
    return str(value).strip()


def _row_key(row) -> tuple:
    # L'ordre des colonnes n'a pas d'importance : on compare les valeurs triées de chaque ligne.
    return tuple(sorted(repr(_norm(v)) for v in row))


def _validate_payload(columns, rows) -> tuple[list[str], list[list]]:
    if not isinstance(columns, list) or not isinstance(rows, list):
        raise LabError("Résultat invalide.")
    if len(columns) > MAX_COLUMNS or len(rows) > MAX_ROWS:
        raise LabError("Résultat trop volumineux.")
    for row in rows:
        if not isinstance(row, list) or len(row) != len(columns):
            raise LabError("Résultat invalide : lignes et colonnes ne correspondent pas.")
        if any(not isinstance(v, (str, int, float, type(None))) for v in row):
            raise LabError("Résultat invalide : valeur non scalaire.")
    return [str(c) for c in columns], rows


def check_query(slug: str, key: str, columns, rows, sql_text: str = "") -> dict:
    task = next((t for t in QUERY_TASKS.get(slug, []) if t["key"] == key), None)
    if task is None:
        raise LabError("Tâche inconnue.")
    columns, rows = _validate_payload(columns, rows)

    with _seed_connection() as connection:
        cursor = connection.execute(task["sql"])
        expected_columns = [d[0] for d in cursor.description]
        expected = cursor.fetchall()

    result = {"key": key, "label": task["label"]}
    names = [c.lower().split(".")[-1] for c in columns]
    expected_names = [c.lower() for c in expected_columns]
    if (
        task.get("flexible")
        and set(names) <= set(expected_names)
        and len(columns) < len(expected_columns)
    ):
        # « Afficher les jeux » sans préciser les colonnes : on accepte une sélection qui contient le titre.
        if "titre" not in names:
            return result | {
                "passed": False,
                "detail": "Gardez au moins la colonne titre pour qu'on sache de quels jeux il s'agit.",
            }
        indexes = [expected_names.index(n) for n in names]
        expected = [tuple(row[i] for i in indexes) for row in expected]
        expected_columns = [expected_columns[i] for i in indexes]
    if len(columns) != len(expected_columns):
        return result | {
            "passed": False,
            "detail": (
                f"Votre requête renvoie {len(columns)} colonne(s), il en faut {len(expected_columns)} "
                f"({', '.join(expected_columns)})."
            ),
        }
    if len(rows) != len(expected):
        return result | {
            "passed": False,
            "detail": f"Votre requête renvoie {len(rows)} ligne(s), il en faut {len(expected)}. Vérifiez la condition WHERE ou le LIMIT.",
        }
    if Counter(_row_key(r) for r in rows) != Counter(_row_key(r) for r in expected):
        return result | {
            "passed": False,
            "detail": "Le bon nombre de lignes, mais pas les bonnes. Comparez votre condition à l'énoncé.",
        }
    if task.get("requires") == "join" and "join" not in sql_text.lower():
        return result | {
            "passed": False,
            "detail": "Le résultat est juste, mais l'exercice demande d'utiliser JOIN … ON.",
        }
    order_column = task.get("ordered_by")
    if order_column:
        lowered = [c.lower().split(".")[-1] for c in columns]
        if order_column not in lowered:
            return result | {
                "passed": False,
                "detail": f"Gardez la colonne « {order_column} » pour vérifier le tri.",
            }
        index = lowered.index(order_column)
        expected_index = [c.lower() for c in expected_columns].index(order_column)
        if [_norm(r[index]) for r in rows] != [_norm(r[expected_index]) for r in expected]:
            return result | {
                "passed": False,
                "detail": "Les bonnes lignes, mais pas dans le bon ordre : ASC (croissant) ou DESC (décroissant) ?",
            }
    return result | {"passed": True, "detail": "Résultat identique à celui attendu."}


def check_mutation(slug: str, key: str, columns, rows) -> dict:
    """`rows` = contenu de la table jeux (SELECT * FROM jeux ORDER BY id) après l'instruction de l'étudiant."""
    task = next((t for t in MUTATION_TASKS.get(slug, []) if t["key"] == key), None)
    if task is None:
        raise LabError("Tâche inconnue.")
    columns, rows = _validate_payload(columns, rows)

    with _seed_connection() as connection:
        before = connection.execute("SELECT * FROM jeux ORDER BY id").fetchall()
        connection.execute(task["sql"])
        expected = connection.execute("SELECT * FROM jeux ORDER BY id").fetchall()

    result = {"key": key, "label": task["label"]}
    got = {_norm(r[0]): r for r in rows}
    before_by_id = {_norm(r[0]): r for r in before}
    touched = [
        i for i, r in before_by_id.items() if i not in got or _row_key(got[i]) != _row_key(r)
    ]
    if Counter(_row_key(r) for r in rows) == Counter(_row_key(r) for r in expected):
        return result | {
            "passed": True,
            "detail": "Une seule ligne touchée, et la bonne. Bon réflexe pour le WHERE.",
        }
    if not touched:
        return result | {
            "passed": False,
            "detail": "La table n'a pas changé : l'instruction n'a touché aucune ligne.",
        }
    if len(touched) > 1:
        return result | {
            "passed": False,
            "detail": (
                f"{len(touched)} lignes touchées au lieu d'une : il manque un WHERE, ou il est trop large. "
                "Dans une vraie base, ces données seraient perdues."
            ),
        }
    return result | {
        "passed": False,
        "detail": "Une ligne touchée, mais pas comme attendu : vérifiez la ligne visée et la valeur.",
    }


# ------------------------------------------------------------------ Exercices S1 et S2


def _simplify(name: str) -> str:
    text = unicodedata.normalize("NFKD", str(name)).encode("ascii", "ignore").decode().lower()
    return "".join(ch for ch in text if ch.isalnum())


def _find(columns: list[dict], *keywords: str) -> dict | None:
    for column in columns:
        simple = _simplify(column.get("name", ""))
        if any(k in simple for k in keywords):
            return column
    return None


def check_schema(schema) -> dict:
    """Vérifie la structure envoyée par le navigateur (PRAGMA table_info / foreign_key_list)."""
    if not isinstance(schema, dict):
        raise LabError("Structure invalide.")
    tables = {_simplify(name): value for name, value in schema.items() if isinstance(value, dict)}
    problems, warnings = [], []

    users = tables.get("utilisateurs")
    games = tables.get("jeux")
    if users is None:
        problems.append("table « utilisateurs » introuvable")
    if games is None:
        problems.append("table « jeux » introuvable")

    if users is not None:
        columns = users.get("columns") or []
        if not any(c.get("pk") for c in columns):
            problems.append("utilisateurs : pas de clé primaire")
        if not _find(columns, "pseudo"):
            problems.append("utilisateurs : colonne pseudo manquante")

    if games is not None:
        columns = games.get("columns") or []
        if not any(c.get("pk") for c in columns):
            problems.append("jeux : pas de clé primaire")
        for label, keys in (
            ("titre", ("titre", "title", "nom")),
            ("année de sortie", ("annee", "year", "sortie")),
            ("genre", ("genre",)),
            ("note personnelle", ("note",)),
            ("statut", ("statut", "status")),
        ):
            if not _find(columns, *keys):
                problems.append(f"jeux : colonne {label} manquante")
        if not _find(columns, "jaquette", "cover", "image", "url"):
            warnings.append("jeux : pas de colonne pour l'URL de jaquette")
        foreign_keys = games.get("foreignKeys") or []
        if not any(_simplify(fk.get("table", "")) == "utilisateurs" for fk in foreign_keys):
            problems.append("jeux : aucune FOREIGN KEY vers utilisateurs(id)")

    passed = not problems
    detail = (
        "Les deux tables et la clé étrangère sont en place."
        if passed
        else "À corriger : " + " ; ".join(problems) + "."
    )
    if warnings:
        detail += " Remarque : " + " ; ".join(warnings) + "."
    return {
        "key": "sql_schema",
        "label": "Structure de la base GameShelf",
        "passed": passed,
        "detail": detail,
    }


def check_data(stats) -> dict:
    """Vérifie le contenu (compté dans le navigateur) : au moins un utilisateur, des jeux, aucun jeu orphelin."""
    try:
        users = int(stats.get("utilisateurs", 0))
        games = int(stats.get("jeux", 0))
        orphans = int(stats.get("orphelins", 0))
    except (AttributeError, TypeError, ValueError) as exc:
        raise LabError("Statistiques invalides.") from exc
    problems = []
    if users < 1:
        problems.append("aucun utilisateur")
    if games < 1:
        problems.append("aucun jeu")
    if orphans:
        problems.append(f"{orphans} jeu(x) relié(s) à un utilisateur qui n'existe pas")
    passed = not problems
    detail = (
        f"{users} utilisateur(s), {games} jeu(x), tous reliés à un propriétaire."
        if passed
        else "À corriger : " + " ; ".join(problems) + "."
    )
    return {
        "key": "sql_data",
        "label": "Données enregistrées dans GameShelf",
        "passed": passed,
        "detail": detail,
    }


# ------------------------------------------------------------------ Quiz


def quiz_questions(exercise: dict) -> list[dict]:
    return [{k: q[k] for k in ("key", "question", "options")} for q in exercise.get("quiz", [])]


def grade_quiz(exercise: dict, answers) -> list[dict]:
    if not isinstance(answers, dict):
        raise LabError("Réponses invalides.")
    results = []
    for question in exercise.get("quiz", []):
        given = str(answers.get(question["key"], ""))
        passed = given == question["answer"]
        results.append(
            {
                "key": question["key"],
                "label": question["question"],
                "passed": passed,
                "given": given,
                "detail": (
                    question["explanation"] if passed else f"Pas encore. {question['explanation']}"
                ),
            }
        )
    return results
