"""Modules de cours suivis dans DEVLAB, dans l'ordre de l'année.

`code` reprend la numérotation des supports de cours (« 3 - API », « 4 - Backend et BDD »).
"""

MODULES: list[dict] = [
    {
        "key": "api",
        "code": "M3",
        "title": "API (+ Git)",
        "support": "Support « 3 - API » — Yamine BAGHDADI",
        "summary": (
            "Définition d'une API, types d'API, requests, venv et Git, puis neuf exercices : "
            "de CatFacts à votre propre API sécurisée."
        ),
        "parts": [
            {
                "title": "Partie I — avec laboratoire interactif",
                "slugs": ["catfacts", "pokeapi", "flask-routes", "readme"],
            },
            {
                "title": "Partie II — consignes disponibles, laboratoire en phase 3",
                "slugs": ["pokemon-tcg", "tmdb", "bank", "secure-todo", "free-api"],
            },
        ],
    },
    {
        "key": "bdd",
        "code": "M4",
        "title": "Backend et base de données (SQL)",
        "support": "Support « 4 - Backend et BDD (SQL) » — Yamine BAGHDADI",
        "summary": (
            "Le rôle du backend Flask, le CRUD et les codes HTTP, puis SQL avec SQLite : "
            "construire GameShelf, une bibliothèque de jeux vidéo partagée entre camarades."
        ),
        "parts": [
            {"title": "Partie I — Backend", "slugs": ["bdd-crud-http", "bdd-premiere-route"]},
            {
                "title": "Partie II — SQL dans le laboratoire",
                "slugs": [
                    "sql-creer-base",
                    "sql-inserer",
                    "sql-lire-trier",
                    "sql-lire-trier-bonus",
                    "sql-modifier-supprimer",
                ],
            },
            {
                "title": "Partie III — GameShelf : Flask relié à la base",
                "slugs": [
                    "sql-flask",
                    "sql-formulaire",
                    "sql-modifier-supprimer-site",
                    "sql-recherche",
                    "sql-top5",
                    "sql-jointures",
                ],
            },
        ],
    },
]

MODULES_BY_KEY = {module["key"]: module for module in MODULES}
