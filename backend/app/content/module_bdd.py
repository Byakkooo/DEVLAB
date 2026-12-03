"""Module 4 — « Backend et Base de Données (SQL) » (support de Yamine BAGHDADI).

Partie Backend : 2 exercices. Partie Base de données : 11 exercices autour de GameShelf,
une bibliothèque de jeux vidéo que chaque étudiant construit puis échange avec un camarade.
Les champs `statement` reprennent les diapositives ; le reste est un complément DEVLAB.

`sqlLab` décrit le laboratoire SQL (exécuté dans le navigateur) : les requêtes de référence
restent côté serveur, dans services/sql_lab.py, pour ne pas dévoiler les solutions.
"""

GIT = "Versionner votre code sur GitHub !"
GIT_ITEM = {"key": "git", "label": "Code versionné sur GitHub", "stage": "release"}

_TABLE_HELP = (
    "| Notion | Image | Exemple GameShelf |\n|---|---|---|\n"
    "| Base de données | un classeur Excel | `gameshelf` |\n"
    "| Table | une feuille du classeur | `jeux`, `utilisateurs` |\n"
    "| Colonne | une caractéristique | `titre`, `annee`, `note` |\n"
    "| Ligne (enregistrement) | un élément | *Hades, 2020, 95* |\n"
    "| Clé primaire | un numéro unique et définitif | `id` |"
)

BDD_EXERCISES: list[dict] = [
    # ------------------------------------------------------------------ Backend 1
    {
        "slug": "bdd-crud-http",
        "number": 1,
        "code": "B1",
        "title": "Méthodes HTTP et CRUD",
        "subtitle": "Associer chaque action à la bonne méthode et au bon code",
        "difficulty": 1,
        "phase": 2,
        "lab": "quiz",
        "skills": ["api", "backend"],
        "statement": [
            "Afficher la liste des Pokémon favoris : quelle méthode HTTP ?",
            "Ajouter un nouveau favori : quelle méthode ?",
            "Modifier seulement le surnom d'un favori : PUT ou PATCH ?",
            "Supprimer un favori : quelle méthode ?",
            "Demander un Pokémon qui n'existe pas : quel code de statut ?",
        ],
        "objectives": [
            "Relier les quatre opérations CRUD aux méthodes HTTP.",
            "Distinguer PUT (remplacer) et PATCH (modifier une partie).",
            "Connaître les codes de statut les plus courants.",
        ],
        "prerequisites": ["Module API : savoir ce qu'est une requête GET."],
        "features": ["Répondre aux cinq questions du professeur et comprendre chaque réponse."],
        "criteria": ["Les cinq réponses sont justes et vous savez expliquer pourquoi."],
        "understand": [
            {
                "title": "CRUD : les quatre opérations de toute application",
                "body": (
                    "Presque toutes les applications font quatre choses avec leurs données :\n\n"
                    "| Opération | Méthode HTTP | Route Flask | Fonction |\n|---|---|---|---|\n"
                    "| **C**reate | `POST` | `/api/pokemon` | Ajouter un favori |\n"
                    "| **R**ead | `GET` | `/api/pokemon` | Afficher les favoris |\n"
                    "| **U**pdate | `PUT` / `PATCH` | `/api/pokemon/25` | Modifier un favori |\n"
                    "| **D**elete | `DELETE` | `/api/pokemon/25` | Supprimer un favori |\n\n"
                    "Remarquez : la **même adresse** `/api/pokemon` sert à lire et à créer. C'est la "
                    "**méthode** qui exprime l'intention."
                ),
            },
            {
                "title": "PUT ou PATCH ?",
                "body": (
                    "- `PUT` **remplace** la ressource entière : on renvoie toutes les informations.\n"
                    "- `PATCH` **modifie une partie** : on n'envoie que ce qui change.\n\n"
                    "Changer seulement le surnom d'un favori, c'est modifier une partie : `PATCH`."
                ),
            },
            {
                "title": "Les codes de statut",
                "body": (
                    "| Code | Sens |\n|---|---|\n| 200 OK | la demande a réussi |\n"
                    "| 201 Created | une ressource a été créée |\n"
                    "| 400 Bad Request | la demande est mal formée |\n"
                    "| 404 Not Found | la ressource demandée n'existe pas |\n"
                    "| 500 Internal Server Error | erreur côté serveur |\n\n"
                    "Les codes en **4xx** disent « c'est la demande qui pose problème », "
                    "les **5xx** « c'est le serveur qui a échoué »."
                ),
            },
        ],
        "hints": [
            "Pour chaque question, demandez-vous : est-ce que je lis, je crée, je modifie ou je supprime ?",
            "Lire = GET, créer = POST, supprimer = DELETE. Pour modifier, regardez si on remplace tout ou une partie.",
            "Un Pokémon qui n'existe pas : ce n'est pas le serveur qui a planté, c'est la ressource qui est introuvable.",
            "Pseudocode mental : action → opération CRUD → méthode HTTP ; problème → 4xx (demande) ou 5xx (serveur).",
        ],
        "solution": (
            "1. **GET** (lire) · 2. **POST** (créer) · 3. **PATCH** (on ne change qu'une partie) · "
            "4. **DELETE** · 5. **404 Not Found** (la ressource n'existe pas ; ce n'est pas une panne, donc pas 500)."
        ),
        "checklist": [
            {
                "key": "quiz",
                "label": "Les cinq réponses sont justes (quiz corrigé)",
                "stage": "plan",
                "auto": "quiz",
            },
            {
                "key": "explain",
                "label": "Je sais expliquer la différence entre PUT et PATCH",
                "stage": "plan",
            },
        ],
        "checks": None,
        "quiz": [
            {
                "key": "q1",
                "question": "Afficher la liste des Pokémon favoris : quelle méthode HTTP ?",
                "options": ["GET", "POST", "PUT", "PATCH", "DELETE"],
                "answer": "GET",
                "explanation": "On lit des données sans rien modifier : c'est le R de CRUD, donc GET.",
            },
            {
                "key": "q2",
                "question": "Ajouter un nouveau favori : quelle méthode ?",
                "options": ["GET", "POST", "PUT", "PATCH", "DELETE"],
                "answer": "POST",
                "explanation": "On crée une nouvelle ressource : c'est le C de CRUD, donc POST (réponse 201 Created).",
            },
            {
                "key": "q3",
                "question": "Modifier seulement le surnom d'un favori : PUT ou PATCH ?",
                "options": ["PUT", "PATCH"],
                "answer": "PATCH",
                "explanation": "Seul le surnom change : on modifie une partie, donc PATCH. PUT remplacerait le favori entier.",
            },
            {
                "key": "q4",
                "question": "Supprimer un favori : quelle méthode ?",
                "options": ["GET", "POST", "PUT", "PATCH", "DELETE"],
                "answer": "DELETE",
                "explanation": "C'est le D de CRUD : DELETE, sur l'adresse du favori (/api/pokemon/25).",
            },
            {
                "key": "q5",
                "question": "Demander un Pokémon qui n'existe pas : quel code de statut ?",
                "options": ["200", "201", "400", "404", "500"],
                "answer": "404",
                "explanation": (
                    "La demande est correcte mais la ressource est introuvable : 404 Not Found. "
                    "500 voudrait dire que le serveur a planté, ce qui ne doit pas arriver."
                ),
            },
        ],
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ Backend 2
    {
        "slug": "bdd-premiere-route",
        "number": 2,
        "code": "B2",
        "title": "Votre première route",
        "subtitle": "Renvoyer du JSON depuis Flask",
        "difficulty": 1,
        "phase": 2,
        "lab": "code",
        "skills": ["backend", "api", "python"],
        "statement": [
            "Créer un fichier app.py et installer Flask.",
            "Créer une route /api/pokemon (exemple).",
            "Renvoyer un objet JSON avec votre prénom et votre Pokémon préféré "
            "(reprendre ce que faisait le front et le transposer au back).",
            "Lancer le serveur et tester l'URL dans le navigateur.",
            "Bonus : créer /api/pokemon qui renvoie une liste de deux Pokémon.",
        ],
        "objectives": [
            "Créer une application Flask minimale.",
            "Renvoyer du JSON avec jsonify.",
            "Comprendre le trajet navigateur → route → réponse JSON.",
        ],
        "prerequisites": ["Exercice B1.", "Python installé, environnement virtuel."],
        "features": [
            "GET /api/pokemon renvoie un objet JSON (prénom + Pokémon préféré).",
            "Bonus : la route renvoie une liste de deux Pokémon.",
        ],
        "criteria": [
            "L'URL http://127.0.0.1:5000/api/pokemon affiche du JSON dans le navigateur.",
            "Le serveur ne plante pas (pas d'erreur 500).",
        ],
        "understand": [
            {
                "title": "Flask sert à quoi ?",
                "body": (
                    "- Le **navigateur** est un client ; **Flask** peut être notre serveur.\n"
                    "- On définit des **routes** : des URL associées à du code Python.\n"
                    "- Flask reçoit les requêtes HTTP, exécute la fonction de la route, puis renvoie une réponse.\n\n"
                    "```python\nfrom flask import Flask, jsonify\n\nmonSite = Flask(__name__)\n\n"
                    '@monSite.route("/")\ndef homePage():\n    return "Bonjour"\n\n'
                    "monSite.run(debug=True)\n```"
                ),
            },
            {
                "title": "Page HTML ou JSON ?",
                "body": (
                    "Une route peut renvoyer :\n\n"
                    '- une **page** : `return render_template("index.html")` (le fichier est dans `templates/`) ;\n'
                    "- des **données** : `return jsonify({...})`, que le JavaScript récupère avec `fetch()`.\n\n"
                    "Les fichiers CSS, JS et images vont dans `static/`. Convention : les routes qui renvoient "
                    "du JSON commencent par `/api/`."
                ),
            },
            {
                "title": "Le front consomme le back",
                "body": (
                    '```javascript\nconst response = await fetch("/api/pokemon");\n'
                    "const pokemon = await response.json();\n```\n\n"
                    "Ce que faisait le JavaScript dans le module API (appeler la PokéAPI), c'est maintenant "
                    "Flask qui le fait. Le front ne parle plus qu'à **votre** serveur."
                ),
            },
        ],
        "hints": [
            "Partez de l'« application back minimale » du cours : import, création de l'app, une route, run().",
            "Une route qui renvoie du JSON : `return jsonify(un_dictionnaire)`.",
            '```python\n@app.route("/api/pokemon")\ndef pokemon():\n    return jsonify({"prenom": "...", "pokemon": "..."})\n```',
            "Bonus : `jsonify([ {...}, {...} ])` renvoie une liste. Lancez avec `python app.py` puis ouvrez "
            "http://127.0.0.1:5000/api/pokemon.",
        ],
        "solution": (
            "```python\nfrom flask import Flask, jsonify\n\napp = Flask(__name__)\n\n\n"
            '@app.route("/api/pokemon")\ndef pokemon():\n    return jsonify([\n'
            '        {"prenom": "Raphaël", "pokemon": "Lucario"},\n'
            '        {"prenom": "Raphaël", "pokemon": "Ptiravi"},\n    ])\n\n\n'
            'if __name__ == "__main__":\n    app.run(debug=True)\n```'
        ),
        "checklist": [
            {"key": "install", "label": "Flask installé, app.py créé", "stage": "build"},
            {"key": "route", "label": "Route /api/pokemon déclarée", "stage": "code"},
            {
                "key": "json",
                "label": "La route renvoie du JSON (contrôle automatique)",
                "stage": "test",
                "auto": "route_json",
            },
            {
                "key": "bonus",
                "label": "Bonus : liste de deux Pokémon (contrôle automatique)",
                "stage": "test",
                "auto": "route_list",
            },
            GIT_ITEM,
        ],
        "checks": {
            "defaultTarget": "http://127.0.0.1:5000/api/pokemon",
            "referenceTarget": "",
            "targetHelp": "URL de votre route Flask. Lancez d'abord votre app.py.",
        },
        "starterFiles": [
            {
                "filename": "app.py",
                "language": "python",
                "content": (
                    "from flask import Flask, jsonify\n\napp = Flask(__name__)\n\n\n"
                    "# TODO : route /api/pokemon qui renvoie votre prénom et votre Pokémon préféré\n\n\n"
                    'if __name__ == "__main__":\n    app.run(debug=True)\n'
                ),
            }
        ],
    },
    # ------------------------------------------------------------------ SQL 1
    {
        "slug": "sql-creer-base",
        "number": 3,
        "code": "S1",
        "title": "Créer votre base",
        "subtitle": "GameShelf : deux tables reliées par une clé étrangère",
        "difficulty": 2,
        "phase": 2,
        "lab": "sql",
        "skills": ["database", "backend"],
        "statement": [
            "À l'aide de SQLite et de l'extension SQLite Viewer : créez une base appelée « gameshelf ».",
            "Créez ensuite une table « utilisateurs » contenant : un identifiant unique ; un pseudo.",
            "Créez une table « jeux » contenant : un identifiant unique ; un titre ; une année de sortie ; "
            "un genre ; une plateforme (facultatif, utiliser une API pour cela) ; un développeur / équipe "
            "ayant développé le jeu (facultatif) ; une note personnelle (/100) et une note communautaire "
            "(facultatif) ; un statut (à faire, en cours, fini…) ; une URL de jaquette ; l'identifiant de son "
            "propriétaire (FOREIGN KEY).",
            "La table jeux doit être reliée à la table utilisateurs.",
            "À rendre : une capture de vos deux tables dans SQLite Viewer.",
            GIT,
        ],
        "objectives": [
            "Comprendre table, colonne, ligne et clé primaire.",
            "Choisir les types SQL adaptés.",
            "Relier deux tables avec une clé étrangère (FOREIGN KEY).",
        ],
        "prerequisites": ["Exercices B1 et B2."],
        "features": [
            "Table utilisateurs (id, pseudo).",
            "Table jeux avec toutes les colonnes demandées et utilisateur_id relié à utilisateurs(id).",
        ],
        "criteria": [
            "Chaque table a une clé primaire.",
            "jeux.utilisateur_id est une FOREIGN KEY vers utilisateurs(id).",
            "Les types sont cohérents (texte, entier, URL en texte).",
        ],
        "understand": [
            {
                "title": "Pourquoi une base de données ?",
                "body": (
                    "Une variable Python vit en mémoire vive : quand le programme s'arrête, elle disparaît et "
                    "toutes les modifications sont perdues.\n\n"
                    '```python\njeux = ["Elden Ring", "Minecraft", "GTA VI"]  # perdu à l\'arrêt\n```\n\n'
                    "Une donnée **persistante** est enregistrée sur le disque : elle reste disponible après "
                    "l'arrêt du programme. C'est le rôle de la base de données."
                ),
            },
            {"title": "Table, colonne, ligne, clé primaire", "body": _TABLE_HELP},
            {
                "title": "Types SQL et CREATE TABLE",
                "body": (
                    "| Type | Utilité | Exemple |\n|---|---|---|\n| `INT` / `INTEGER` | nombre entier | `90` |\n"
                    "| `VARCHAR(100)` | texte limité | `'Portal 2'` |\n| `TEXT` | texte long | une description |\n"
                    "| `DECIMAL(4,1)` | décimal précis | `18.5` |\n| `DATE` | date | `'2026-12-02'` |\n\n"
                    "```sql\nCREATE TABLE jeux_video (\n    id INTEGER PRIMARY KEY,\n    titre VARCHAR(100),\n"
                    "    annee INT\n);\n```\n\n"
                    "Deux jeux peuvent avoir le même nom, jamais le même `id` : c'est plus fiable."
                ),
            },
            {
                "title": "Relier deux tables : FOREIGN KEY",
                "body": (
                    "À quel utilisateur appartient chaque jeu ? On stocke l'`id` du propriétaire dans la table "
                    "`jeux`, et on déclare le lien :\n\n"
                    "```sql\nFOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)\n```\n\n"
                    "C'est ce qui fait d'une base une base **relationnelle**. Dans SQLite, activez la "
                    "vérification avec `PRAGMA foreign_keys = ON;`."
                ),
            },
            {
                "title": "SQLite ou MySQL ?",
                "body": (
                    "| | SQLite | MySQL |\n|---|---|---|\n| Où | un fichier (`instance/database.sqlite`) | un serveur |\n"
                    "| Installation | aucune | utilisateurs, mots de passe, permissions |\n"
                    "| Écritures simultanées | limitées | gérées |\n| Idéal pour | apprendre, petits projets | "
                    "applications multi-utilisateurs |\n\nLe SQL est presque identique : ce que vous apprenez ici sert partout."
                ),
            },
        ],
        "hints": [
            "Commencez par la table utilisateurs : elle doit exister avant que jeux puisse la référencer.",
            "Chaque table : `id INTEGER PRIMARY KEY`. Choisissez VARCHAR pour les textes courts, INT pour l'année et la note.",
            "```sql\nCREATE TABLE utilisateurs (\n    id INTEGER PRIMARY KEY,\n    pseudo VARCHAR(50)\n);\n```",
            "Pour jeux : listez les colonnes demandées, ajoutez `utilisateur_id INTEGER`, puis la ligne "
            "`FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)` en dernier.",
        ],
        "solution": (
            "```sql\nCREATE TABLE utilisateurs (\n    id INTEGER PRIMARY KEY,\n    pseudo VARCHAR(50) NOT NULL\n);\n\n"
            "CREATE TABLE jeux (\n    id INTEGER PRIMARY KEY,\n    titre VARCHAR(100) NOT NULL,\n    annee INT,\n"
            "    genre VARCHAR(50),\n    plateforme VARCHAR(50),\n    developpeur VARCHAR(100),\n"
            "    note INT,                 -- note personnelle /100\n    note_communautaire INT,\n"
            "    statut VARCHAR(30),\n    jaquette_url TEXT,\n    utilisateur_id INTEGER,\n"
            "    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)\n);\n```"
        ),
        "checklist": [
            {
                "key": "schema",
                "label": "Tables et clé étrangère correctes (contrôle automatique)",
                "stage": "test",
                "auto": "sql_schema",
            },
            {
                "key": "file",
                "label": "Base gameshelf créée en fichier SQLite dans votre projet",
                "stage": "build",
            },
            {
                "key": "capture",
                "label": "Capture des deux tables dans SQLite Viewer",
                "stage": "plan",
            },
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "schema", "start": "empty"},
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 2
    {
        "slug": "sql-inserer",
        "number": 4,
        "code": "S2",
        "title": "Ajouter des données",
        "subtitle": "INSERT INTO et requêtes paramétrées",
        "difficulty": 2,
        "phase": 2,
        "lab": "sql",
        "skills": ["database", "security"],
        "statement": [
            "Apprendre à enregistrer des données dans une base avec INSERT INTO.",
            "Ajoutez votre pseudo dans la table utilisateurs, et vos titres de jeux dans la table jeux.",
            "Vous pouvez commencer à le faire en dur comme durant la démo. L'exercice 6 vous amènera à "
            "lier votre BDD avec votre backend et frontend.",
            GIT,
        ],
        "objectives": [
            "Écrire un INSERT INTO.",
            "Comprendre les requêtes paramétrées (les ?) et pourquoi elles protègent de l'injection SQL.",
        ],
        "prerequisites": ["Exercice S1."],
        "features": [
            "Au moins un utilisateur et trois jeux, chaque jeu relié à un utilisateur existant."
        ],
        "criteria": ["Aucun jeu n'a un utilisateur_id qui ne correspond à personne."],
        "understand": [
            {
                "title": "INSERT INTO",
                "body": (
                    "```sql\nINSERT INTO utilisateurs (pseudo) VALUES ('Raphaël');\n"
                    "INSERT INTO jeux (titre, annee, genre, statut, note, utilisateur_id)\n"
                    "VALUES ('Portal 2', 2011, 'Réflexion', 'Terminé', 100, 1);\n```\n\n"
                    "On liste les colonnes, puis les valeurs **dans le même ordre**. L'`id` n'est pas donné : "
                    "SQLite le choisit automatiquement."
                ),
            },
            {
                "title": "Depuis Python : les ?",
                "body": (
                    '```python\ncursor.execute(\n    "INSERT INTO jeux (titre, annee, genre, statut, note) VALUES (?, ?, ?, ?, ?)",\n'
                    '    ("Portal 2", 2011, "Réflexion", "Terminé", 100),\n)\ndb.commit()\n```\n\n'
                    "Chaque `?` est remplacé, dans l'ordre, par une valeur du tuple. **Ne collez jamais une saisie "
                    "dans le texte SQL** (`f\"... '{titre}'\"`) : un titre comme `x'); DROP TABLE jeux; --` "
                    "deviendrait du code. C'est l'**injection SQL**, l'une des failles les plus connues de l'OWASP Top 10."
                ),
            },
        ],
        "hints": [
            "Ajoutez d'abord l'utilisateur : son id servira dans utilisateur_id.",
            "Vérifiez son id avec `SELECT * FROM utilisateurs;` avant d'insérer les jeux.",
            "```sql\nINSERT INTO jeux (titre, annee, genre, statut, note, utilisateur_id)\nVALUES ('Hades', 2020, 'Roguelike', 'Terminé', 95, 1);\n```",
            "Plusieurs lignes d'un coup : `VALUES (...), (...), (...);`.",
        ],
        "solution": (
            "```sql\nINSERT INTO utilisateurs (pseudo) VALUES ('Raphaël');\n\n"
            "INSERT INTO jeux (titre, annee, genre, statut, note, utilisateur_id) VALUES\n"
            "  ('Portal 2', 2011, 'Réflexion', 'Terminé', 100, 1),\n  ('Hades', 2020, 'Roguelike', 'Terminé', 95, 1),\n"
            "  ('Elden Ring', 2022, 'RPG', 'En cours', 96, 1);\n```"
        ),
        "checklist": [
            {
                "key": "data",
                "label": "Utilisateur et jeux enregistrés et reliés (contrôle automatique)",
                "stage": "test",
                "auto": "sql_data",
            },
            {
                "key": "python",
                "label": "Insertion depuis Python avec des ? (requête paramétrée)",
                "stage": "code",
            },
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "data", "start": "sandbox"},
        "starterFiles": [
            {
                "filename": "app.py",
                "language": "python",
                "content": (
                    "import sqlite3\n\nfrom flask import Flask\n\nfrom config import Config\n\n"
                    "monSite = Flask(__name__)\nmonSite.config.from_object(Config)\n\n\n"
                    'def get_db():\n    return sqlite3.connect(monSite.config["DATABASE"])\n\n\n'
                    '# TODO : une fonction qui insère un jeu avec cursor.execute("INSERT ... VALUES (?, ...)", (...))\n'
                ),
            },
            {
                "filename": "config.py",
                "language": "python",
                "content": (
                    "import os\n\n\nclass Config:\n    DATABASE = os.path.join(\n"
                    '        os.path.abspath(os.path.dirname(__file__)),\n        "instance",\n        "database.sqlite",\n    )\n'
                ),
            },
        ],
    },
    # ------------------------------------------------------------------ SQL 3
    {
        "slug": "sql-lire-trier",
        "number": 5,
        "code": "S3",
        "title": "Lire, rechercher et trier",
        "subtitle": "SELECT, WHERE, ORDER BY, LIMIT",
        "difficulty": 2,
        "phase": 2,
        "lab": "sql",
        "skills": ["database"],
        "statement": [
            "Savoir interroger une base de données avec SELECT, filtrer les résultats avec WHERE et les trier avec ORDER BY.",
            "Écrivez les requêtes SQL (et liez-les à votre backend puis frontend) permettant de :",
            "1. Afficher tous les jeux · 2. Afficher uniquement les titres · 3. Afficher les titres et les années de sortie",
            "4. Afficher les jeux sortis après 2020 · 5. Afficher uniquement les jeux de genre RPG",
            "6. Afficher les jeux ayant une note supérieure ou égale à 90 · 7. Afficher les jeux du mieux noté au "
            "moins bien noté · 8. Afficher uniquement les trois jeux les mieux notés",
            GIT,
        ],
        "objectives": [
            "Lire avec SELECT.",
            "Filtrer avec WHERE.",
            "Trier avec ORDER BY et limiter avec LIMIT.",
        ],
        "prerequisites": ["Exercice S2."],
        "features": ["Huit requêtes, vérifiées sur la bibliothèque d'exemple."],
        "criteria": [
            "Chaque requête renvoie exactement les bonnes lignes (et dans le bon ordre quand on trie)."
        ],
        "understand": [
            {
                "title": "SELECT",
                "body": (
                    "```sql\nSELECT * FROM jeux;              -- toutes les colonnes\nSELECT titre, note FROM jeux;    -- seulement certaines\n```\n\n"
                    "`*` veut dire « toutes les colonnes ». Après `SELECT` on dit **quoi**, après `FROM` on dit **où**."
                ),
            },
            {
                "title": "WHERE : filtrer",
                "body": (
                    "```sql\nSELECT * FROM jeux WHERE statut = 'En cours';\nSELECT * FROM jeux WHERE note >= 95;\n```\n\n"
                    "Les textes vont entre **apostrophes**. Opérateurs : `=`, `<>`, `>`, `>=`, `<`, `<=`, "
                    "`AND`, `OR`, `BETWEEN 2010 AND 2020`, `LIKE '%zelda%'`."
                ),
            },
            {
                "title": "ORDER BY et LIMIT",
                "body": (
                    "```sql\nSELECT * FROM jeux ORDER BY note DESC;          -- du mieux au moins bien noté\n"
                    "SELECT * FROM jeux ORDER BY note DESC LIMIT 3;  -- les trois premiers\n```\n\n"
                    "`DESC` = décroissant, `ASC` = croissant (par défaut). `LIMIT` se place toujours à la fin."
                ),
            },
        ],
        "hints": [
            "Chargez la bibliothèque d'exemple dans le laboratoire et regardez les colonnes de la table jeux.",
            "Questions 4 à 6 : `SELECT * FROM jeux WHERE …`. Question 7 : `ORDER BY`. Question 8 : `ORDER BY` + `LIMIT`.",
            "« Après 2020 » se traduit par `annee > 2020`. Un texte se compare entre apostrophes : `genre = 'RPG'`.",
            "Ordre des mots-clés : SELECT … FROM … WHERE … ORDER BY … LIMIT …;",
        ],
        "solution": (
            "```sql\nSELECT * FROM jeux;\nSELECT titre FROM jeux;\nSELECT titre, annee FROM jeux;\n"
            "SELECT * FROM jeux WHERE annee > 2020;\nSELECT * FROM jeux WHERE genre = 'RPG';\n"
            "SELECT * FROM jeux WHERE note >= 90;\nSELECT * FROM jeux ORDER BY note DESC;\n"
            "SELECT * FROM jeux ORDER BY note DESC LIMIT 3;\n```"
        ),
        "checklist": [
            {"key": "t1", "label": "1. Tous les jeux", "stage": "test", "auto": "s3_t1"},
            {"key": "t2", "label": "2. Uniquement les titres", "stage": "test", "auto": "s3_t2"},
            {"key": "t3", "label": "3. Titres et années", "stage": "test", "auto": "s3_t3"},
            {"key": "t4", "label": "4. Sortis après 2020", "stage": "test", "auto": "s3_t4"},
            {"key": "t5", "label": "5. Genre RPG", "stage": "test", "auto": "s3_t5"},
            {"key": "t6", "label": "6. Note ≥ 90", "stage": "test", "auto": "s3_t6"},
            {
                "key": "t7",
                "label": "7. Du mieux au moins bien noté",
                "stage": "test",
                "auto": "s3_t7",
            },
            {"key": "t8", "label": "8. Les trois mieux notés", "stage": "test", "auto": "s3_t8"},
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "tasks", "start": "seed"},
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 4
    {
        "slug": "sql-lire-trier-bonus",
        "number": 6,
        "code": "S4",
        "title": "Lire, rechercher et trier (bonus)",
        "subtitle": "Conditions combinées et BETWEEN",
        "difficulty": 3,
        "phase": 2,
        "lab": "sql",
        "skills": ["database"],
        "statement": [
            "Savoir interroger une base de données avec SELECT, filtrer les résultats avec WHERE et les trier avec ORDER BY.",
            "1. Trouver les RPG sortis après 2015 · 2. Trouver les jeux notés au moins 8 et ayant le statut « Terminé »",
            "3. Afficher les jeux sortis entre 2010 et 2020 · 4. Trier les jeux par année de sortie, de la plus "
            "récente à la plus ancienne",
            GIT,
        ],
        "objectives": [
            "Combiner des conditions avec AND.",
            "Utiliser BETWEEN.",
            "Trier sur une autre colonne.",
        ],
        "prerequisites": ["Exercice S3."],
        "features": ["Quatre requêtes, vérifiées sur la bibliothèque d'exemple."],
        "criteria": ["Chaque requête renvoie exactement les bonnes lignes."],
        "understand": [
            {
                "title": "Combiner des conditions",
                "body": (
                    "```sql\nSELECT * FROM jeux WHERE genre = 'RPG' AND annee > 2015;\n"
                    "SELECT * FROM jeux WHERE annee BETWEEN 2010 AND 2020;   -- bornes incluses\n```\n\n"
                    "Attention à l'échelle : dans GameShelf la note est **sur 100**. « Au moins 8 » (sur 10) "
                    "devient donc `note >= 80`."
                ),
            }
        ],
        "hints": [
            "Deux conditions qui doivent être vraies en même temps : AND.",
            "« Entre 2010 et 2020 » inclut 2010 et 2020 : BETWEEN fait exactement ça.",
            "Les textes accentués s'écrivent tels quels : `statut = 'Terminé'`.",
            "Du plus récent au plus ancien : `ORDER BY annee DESC`.",
        ],
        "solution": (
            "```sql\nSELECT * FROM jeux WHERE genre = 'RPG' AND annee > 2015;\n"
            "SELECT * FROM jeux WHERE note >= 80 AND statut = 'Terminé';\n"
            "SELECT * FROM jeux WHERE annee BETWEEN 2010 AND 2020;\nSELECT * FROM jeux ORDER BY annee DESC;\n```"
        ),
        "checklist": [
            {"key": "t1", "label": "1. RPG sortis après 2015", "stage": "test", "auto": "s4_t1"},
            {
                "key": "t2",
                "label": "2. Note ≥ 80 et statut « Terminé »",
                "stage": "test",
                "auto": "s4_t2",
            },
            {
                "key": "t3",
                "label": "3. Sortis entre 2010 et 2020",
                "stage": "test",
                "auto": "s4_t3",
            },
            {
                "key": "t4",
                "label": "4. Du plus récent au plus ancien",
                "stage": "test",
                "auto": "s4_t4",
            },
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "tasks", "start": "seed"},
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 5
    {
        "slug": "sql-modifier-supprimer",
        "number": 7,
        "code": "S5",
        "title": "Modifier et supprimer",
        "subtitle": "UPDATE, DELETE… et le WHERE qui sauve",
        "difficulty": 2,
        "phase": 2,
        "lab": "sql",
        "skills": ["database", "security"],
        "statement": [
            "Savoir manipuler UPDATE, DELETE et WHERE.",
            "1. Utilisez UPDATE pour modifier la note d'un jeu.",
            "2. Utilisez ensuite DELETE pour supprimer un jeu de votre bibliothèque.",
            "3. Attention : vérifiez toujours votre condition WHERE avant de lancer une modification ou une suppression.",
            "4. À rendre : un fichier contenant vos requêtes SQL et une capture de votre bibliothèque après les modifications.",
            GIT,
        ],
        "objectives": [
            "Modifier avec UPDATE … SET … WHERE.",
            "Supprimer avec DELETE FROM … WHERE.",
            "Prendre le réflexe du WHERE.",
        ],
        "prerequisites": ["Exercice S3."],
        "features": ["Une modification et une suppression ciblées sur une seule ligne."],
        "criteria": ["Une seule ligne est touchée à chaque fois."],
        "understand": [
            {
                "title": "UPDATE et DELETE",
                "body": (
                    "```sql\nUPDATE jeux SET note = 100 WHERE id = 1;\nDELETE FROM jeux WHERE id = 3;\n```\n\n"
                    "**Le WHERE est vital.** `UPDATE jeux SET note = 100;` modifie *toutes* les lignes. "
                    "`DELETE FROM jeux;` vide toute la table, sans corbeille.\n\n"
                    "Bon réflexe : lancez d'abord `SELECT * FROM jeux WHERE id = 3;` pour voir exactement ce "
                    "que votre WHERE va toucher, puis remplacez SELECT par DELETE."
                ),
            }
        ],
        "hints": [
            "Repérez l'id du jeu visé avec un SELECT avant de modifier.",
            "UPDATE nom_table SET colonne = valeur WHERE condition;",
            "DELETE FROM nom_table WHERE condition;",
            "Ciblez l'id ou le titre exact : une condition trop large touche plusieurs lignes.",
        ],
        "solution": "```sql\nUPDATE jeux SET note = 90 WHERE id = 5;\nDELETE FROM jeux WHERE titre = 'Tetris';\n```",
        "checklist": [
            {
                "key": "m1",
                "label": "UPDATE ciblé sur une seule ligne (contrôle automatique)",
                "stage": "test",
                "auto": "s5_m1",
            },
            {
                "key": "m2",
                "label": "DELETE ciblé sur une seule ligne (contrôle automatique)",
                "stage": "test",
                "auto": "s5_m2",
            },
            {
                "key": "rendu",
                "label": "Fichier .sql et capture de la bibliothèque",
                "stage": "plan",
            },
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "mutations", "start": "seed"},
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 6
    {
        "slug": "sql-flask",
        "number": 8,
        "code": "S6",
        "title": "Relier Flask à la base",
        "subtitle": "GET /api/jeux : de la base au navigateur",
        "difficulty": 3,
        "phase": 2,
        "lab": "code",
        "skills": ["database", "backend", "api"],
        "statement": [
            "Comprendre le rôle du serveur backend et faire communiquer votre application web avec votre BDD.",
            "À partir de votre code Flask, réalisez une route : GET /api/jeux.",
            "Cette route doit : interroger la base ; récupérer les jeux ; renvoyer les résultats au format JSON.",
            "Votre JavaScript doit ensuite récupérer ces données avec fetch() et les afficher sur la page.",
            "Les cartes affichées ne doivent plus être écrites en dur dans le HTML : elles doivent être générées "
            "à partir des données reçues.",
            GIT,
        ],
        "objectives": [
            "Interroger SQLite depuis Flask.",
            "Transformer des lignes SQL en JSON.",
            "Générer l'affichage en JavaScript.",
        ],
        "prerequisites": ["Exercices B2 et S3."],
        "features": [
            "GET /api/jeux renvoie la liste des jeux en JSON.",
            "La page affiche une carte par jeu reçu.",
        ],
        "criteria": ["Aucune carte de jeu n'est écrite en dur dans le HTML."],
        "understand": [
            {
                "title": "Le trajet complet",
                "body": (
                    "Navigateur —`fetch('/api/jeux')`→ Flask —`SELECT`→ SQLite\n\n"
                    "SQLite → lignes → Flask → `jsonify` → navigateur → cartes générées en JavaScript."
                ),
            },
            {
                "title": "Des lignes SQL vers du JSON",
                "body": (
                    "Par défaut, `fetchall()` renvoie des **tuples** sans noms de colonnes. Avec "
                    "`sqlite3.Row`, chaque ligne devient convertible en dictionnaire :\n\n"
                    "```python\ndb = sqlite3.connect(DATABASE)\ndb.row_factory = sqlite3.Row\n"
                    'jeux = [dict(ligne) for ligne in db.execute("SELECT * FROM jeux").fetchall()]\n'
                    "return jsonify(jeux)\n```"
                ),
            },
        ],
        "hints": [
            "Réutilisez get_db() et la configuration du template de l'exercice S1.",
            "La route : connexion → SELECT → fetchall → conversion → jsonify → fermeture de la connexion.",
            "`db.row_factory = sqlite3.Row` puis `[dict(r) for r in rows]` donne une liste de dictionnaires.",
            "Côté JS : `const jeux = await (await fetch('/api/jeux')).json(); jeux.forEach(j => …createElement…)`.",
        ],
        "solution": (
            '```python\n@monSite.route("/api/jeux")\ndef liste_jeux():\n    db = get_db()\n    db.row_factory = sqlite3.Row\n'
            '    rows = db.execute("SELECT * FROM jeux").fetchall()\n    db.close()\n'
            "    return jsonify([dict(r) for r in rows])\n```\n\n"
            '```javascript\nconst jeux = await (await fetch("/api/jeux")).json();\nfor (const jeu of jeux) {\n'
            '  const carte = document.createElement("article");\n  carte.textContent = `${jeu.titre} (${jeu.annee})`;\n'
            '  document.querySelector("#bibliotheque").append(carte);\n}\n```'
        ),
        "checklist": [
            {
                "key": "route",
                "label": "GET /api/jeux renvoie une liste JSON (contrôle automatique)",
                "stage": "test",
                "auto": "api_jeux",
            },
            {
                "key": "fetch",
                "label": "Les cartes sont générées en JavaScript avec fetch()",
                "stage": "code",
            },
            GIT_ITEM,
        ],
        "checks": {
            "defaultTarget": "http://127.0.0.1:5000/api/jeux",
            "referenceTarget": "",
            "targetHelp": "URL de votre route GET /api/jeux.",
        },
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 7
    {
        "slug": "sql-formulaire",
        "number": 9,
        "code": "S7",
        "title": "Ajouter un jeu depuis le site",
        "subtitle": "Formulaire → POST → INSERT",
        "difficulty": 3,
        "phase": 2,
        "lab": "code",
        "skills": ["database", "backend", "security"],
        "statement": [
            "Créez un formulaire HTML contenant les champs nécessaires à l'ajout d'un jeu.",
            "Ajoutez un bouton « Ajouter à ma bibliothèque ». Au clic : JavaScript récupère les valeurs du "
            "formulaire ; JavaScript envoie une requête POST à Flask ; Flask récupère les données JSON ; Flask les "
            "enregistre dans la base ; Flask renvoie une réponse indiquant si l'ajout a réussi ; la bibliothèque est actualisée.",
            GIT,
        ],
        "objectives": [
            "Envoyer du JSON en POST avec fetch.",
            "Valider les données côté serveur.",
            "Insérer avec une requête paramétrée.",
        ],
        "prerequisites": ["Exercice S6."],
        "features": [
            "POST /api/jeux crée un jeu et répond 201, ou 400 si les données sont invalides."
        ],
        "criteria": ["La saisie n'est jamais concaténée dans le SQL (requête avec ?)."],
        "understand": [
            {
                "title": "Envoyer un POST en JavaScript",
                "body": (
                    '```javascript\nconst reponse = await fetch("/api/jeux", {\n  method: "POST",\n'
                    '  headers: { "Content-Type": "application/json" },\n'
                    "  body: JSON.stringify({ titre, annee, genre, statut, note }),\n});\n```"
                ),
            },
            {
                "title": "Recevoir et valider dans Flask",
                "body": (
                    '```python\ndonnees = request.get_json(silent=True) or {}\ntitre = str(donnees.get("titre", "")).strip()\n'
                    'if not titre:\n    return jsonify({"erreur": "Le titre est obligatoire"}), 400\n```\n\n'
                    "Ne faites jamais confiance au navigateur : vérifiez chaque champ côté serveur, puis insérez "
                    "avec des `?`. Répondez **201 Created** si l'ajout réussit."
                ),
            },
        ],
        "hints": [
            "Gardez la même adresse /api/jeux : GET lit, POST crée.",
            '`@app.route("/api/jeux", methods=["POST"])` et `request.get_json()`.',
            '`db.execute("INSERT INTO jeux (titre, annee) VALUES (?, ?)", (titre, annee)); db.commit()`.',
            "Après la réponse, rappelez la fonction JS qui affiche la bibliothèque pour l'actualiser.",
        ],
        "solution": (
            '```python\n@monSite.route("/api/jeux", methods=["POST"])\ndef ajouter_jeu():\n'
            '    d = request.get_json(silent=True) or {}\n    titre = str(d.get("titre", "")).strip()\n'
            '    if not titre:\n        return jsonify({"erreur": "titre obligatoire"}), 400\n    db = get_db()\n'
            '    db.execute(\n        "INSERT INTO jeux (titre, annee, genre, statut, note, utilisateur_id) VALUES (?, ?, ?, ?, ?, ?)",\n'
            '        (titre, d.get("annee"), d.get("genre"), d.get("statut"), d.get("note"), 1),\n    )\n'
            '    db.commit()\n    db.close()\n    return jsonify({"message": "Jeu ajouté"}), 201\n```'
        ),
        "checklist": [
            {
                "key": "form",
                "label": "Formulaire et bouton « Ajouter à ma bibliothèque »",
                "stage": "code",
            },
            {
                "key": "post",
                "label": "POST /api/jeux enregistre le jeu (requête avec ?)",
                "stage": "code",
            },
            {"key": "validation", "label": "Données invalides → réponse 400", "stage": "test"},
            {
                "key": "refresh",
                "label": "La bibliothèque s'actualise après l'ajout",
                "stage": "test",
            },
            GIT_ITEM,
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 8
    {
        "slug": "sql-modifier-supprimer-site",
        "number": 10,
        "code": "S8",
        "title": "Modifier et supprimer depuis le site",
        "subtitle": "PUT / PATCH et DELETE : le CRUD complet",
        "difficulty": 3,
        "phase": 2,
        "lab": "code",
        "skills": ["database", "backend", "api"],
        "statement": [
            "Ajoutez : un bouton « Modifier » sur chaque carte ; un bouton « Supprimer » sur chaque carte.",
            "La modification doit envoyer une requête PUT ou PATCH. La suppression doit envoyer une requête DELETE.",
            "À ce stade, votre application propose les quatre opérations CRUD : Create, Read, Update et Delete !",
            GIT,
        ],
        "objectives": [
            "Routes avec paramètre (/api/jeux/<id>).",
            "UPDATE et DELETE depuis Flask.",
            "Gérer le cas « jeu introuvable » (404).",
        ],
        "prerequisites": ["Exercices S5 et S7."],
        "features": ["PATCH /api/jeux/<id> et DELETE /api/jeux/<id>."],
        "criteria": ["Un id inexistant renvoie 404, jamais 500."],
        "understand": [
            {
                "title": "Une route par ressource",
                "body": (
                    '```python\n@app.route("/api/jeux/<int:jeu_id>", methods=["PATCH"])\n'
                    'def modifier(jeu_id): ...\n\n@app.route("/api/jeux/<int:jeu_id>", methods=["DELETE"])\n'
                    "def supprimer(jeu_id): ...\n```\n\n"
                    "`cursor.rowcount` indique combien de lignes la requête a touchées : 0 → le jeu n'existe pas → 404."
                ),
            }
        ],
        "hints": [
            "L'id du jeu voyage dans l'URL : `/api/jeux/3`.",
            '`db.execute("DELETE FROM jeux WHERE id = ?", (jeu_id,))` — la virgule crée un tuple.',
            "Testez `cursor.rowcount == 0` pour répondre 404.",
            'Côté JS : `fetch(`/api/jeux/${id}`, { method: "DELETE" })` puis actualisez la liste.',
        ],
        "solution": (
            '```python\n@monSite.route("/api/jeux/<int:jeu_id>", methods=["DELETE"])\ndef supprimer_jeu(jeu_id):\n'
            '    db = get_db()\n    cur = db.execute("DELETE FROM jeux WHERE id = ?", (jeu_id,))\n    db.commit()\n    db.close()\n'
            '    if cur.rowcount == 0:\n        return jsonify({"erreur": "Jeu introuvable"}), 404\n'
            '    return jsonify({"message": "Jeu supprimé"})\n```'
        ),
        "checklist": [
            {"key": "edit", "label": "Bouton « Modifier » → PUT ou PATCH", "stage": "code"},
            {"key": "delete", "label": "Bouton « Supprimer » → DELETE", "stage": "code"},
            {"key": "404", "label": "Id inexistant → 404", "stage": "test"},
            {"key": "crud", "label": "Les quatre opérations CRUD fonctionnent", "stage": "test"},
            GIT_ITEM,
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 9
    {
        "slug": "sql-recherche",
        "number": 11,
        "code": "S9",
        "title": "Rechercher et filtrer",
        "subtitle": "Paramètres d'URL → requête SQL adaptée",
        "difficulty": 4,
        "phase": 2,
        "lab": "code",
        "skills": ["database", "backend", "security"],
        "statement": [
            "Construire des fonctionnalités de recherche et comprendre les relations entre plusieurs tables.",
            "Ajoutez à votre interface : une recherche par titre ; un filtre par genre ; un filtre par année ; "
            "un filtre par note minimale.",
            "Les filtres doivent interroger Flask, qui doit construire une requête SQL adaptée.",
            "Exemple : GET /api/jeux?genre=RPG&note_min=90 → le serveur renvoie uniquement les jeux correspondant aux critères.",
            GIT,
        ],
        "objectives": [
            "Lire des paramètres d'URL.",
            "Construire un WHERE dynamique sans injection SQL.",
        ],
        "prerequisites": ["Exercice S6."],
        "features": ["GET /api/jeux accepte titre, genre, annee et note_min."],
        "criteria": [
            "Les valeurs passent toujours par des ? : seule la structure de la requête change."
        ],
        "understand": [
            {
                "title": "Un WHERE construit morceau par morceau",
                "body": (
                    '```python\nconditions, valeurs = [], []\nif genre := request.args.get("genre"):\n'
                    '    conditions.append("genre = ?")\n    valeurs.append(genre)\n'
                    'if note_min := request.args.get("note_min", type=int):\n    conditions.append("note >= ?")\n'
                    '    valeurs.append(note_min)\nsql = "SELECT * FROM jeux"\nif conditions:\n'
                    '    sql += " WHERE " + " AND ".join(conditions)\nrows = db.execute(sql, valeurs).fetchall()\n```\n\n'
                    "Les **noms de colonnes** viennent de votre code, les **valeurs** passent par des `?` : "
                    'aucune saisie ne devient du SQL. Pour le titre : `titre LIKE ?` avec `f"%{titre}%"`.'
                ),
            }
        ],
        "hints": [
            '`request.args.get("genre")` lit ?genre=… dans l\'URL ; `type=int` convertit et ignore les valeurs invalides.',
            "Accumulez les conditions dans une liste, les valeurs dans une autre.",
            "Recherche partielle : `titre LIKE ?` avec la valeur `%mot%`.",
            "Côté JS : `new URLSearchParams({ genre, note_min })` construit la query string.",
        ],
        "solution": "Voir l'exemple de l'onglet Comprendre : c'est la solution complète de la route.",
        "checklist": [
            {
                "key": "genre",
                "label": "Filtre ?genre= respecté (contrôle automatique)",
                "stage": "test",
                "auto": "filter_genre",
            },
            {
                "key": "note",
                "label": "Filtre ?note_min= respecté (contrôle automatique)",
                "stage": "test",
                "auto": "filter_note",
            },
            {"key": "titre", "label": "Recherche par titre et filtre par année", "stage": "code"},
            {"key": "ui", "label": "Les filtres de l'interface interrogent Flask", "stage": "code"},
            GIT_ITEM,
        ],
        "checks": {
            "defaultTarget": "http://127.0.0.1:5000/api/jeux",
            "referenceTarget": "",
            "targetHelp": "URL de votre route GET /api/jeux (sans paramètres) : DEVLAB ajoutera ?genre=RPG puis ?note_min=90.",
        },
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 10
    {
        "slug": "sql-top5",
        "number": 12,
        "code": "S10",
        "title": "Le Top 5",
        "subtitle": "ORDER BY + LIMIT au service d'une page",
        "difficulty": 2,
        "phase": 2,
        "lab": "sql",
        "skills": ["database", "backend"],
        "statement": [
            "Ajoutez une page « Mon Top 5 ».",
            "Elle doit afficher les cinq jeux les mieux notés de votre bibliothèque.",
            "Aide : utilisez les notions SQL ORDER BY et LIMIT.",
            GIT,
        ],
        "objectives": ["Écrire une requête de classement.", "L'exposer dans une page."],
        "prerequisites": ["Exercices S3 et S6."],
        "features": ["Une page « Mon Top 5 » alimentée par une requête SQL."],
        "criteria": ["Les cinq jeux sont dans l'ordre, du mieux noté au moins bien noté."],
        "understand": [
            {
                "title": "Classer puis couper",
                "body": "```sql\nSELECT titre, note FROM jeux ORDER BY note DESC LIMIT 5;\n```\n\nPour **sa** bibliothèque : ajoutez `WHERE utilisateur_id = ?`.",
            }
        ],
        "hints": [
            "Même principe que la question 8 de l'exercice S3.",
            "Trier du plus grand au plus petit : DESC.",
            "LIMIT se place après ORDER BY.",
            "Exposez-la via une route Flask, par exemple GET /api/jeux/top5.",
        ],
        "solution": "```sql\nSELECT * FROM jeux ORDER BY note DESC LIMIT 5;\n```",
        "checklist": [
            {
                "key": "sql",
                "label": "Requête du Top 5 (contrôle automatique)",
                "stage": "test",
                "auto": "s10_t1",
            },
            {"key": "page", "label": "Page « Mon Top 5 » dans GameShelf", "stage": "code"},
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "tasks", "start": "seed"},
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ SQL 11
    {
        "slug": "sql-jointures",
        "number": 13,
        "code": "S11",
        "title": "Comprendre les jointures",
        "subtitle": "JOIN … ON : qui possède quel jeu ?",
        "difficulty": 3,
        "phase": 2,
        "lab": "sql",
        "skills": ["database", "backend"],
        "statement": [
            "Votre base contient les deux tables : utilisateurs ; jeux. Chaque jeu possède un utilisateur_id qui "
            "indique à qui il appartient.",
            "Écrivez une requête permettant d'afficher : le titre du jeu ; son année de sortie ; le pseudo de son "
            "propriétaire. Utilisez JOIN et ON pour relier les deux tables.",
            "Ajoutez ensuite une fonctionnalité permettant de consulter les bibliothèques des autres utilisateurs.",
            GIT,
        ],
        "objectives": [
            "Relier deux tables avec JOIN … ON.",
            "Filtrer sur une colonne de la table jointe.",
        ],
        "prerequisites": ["Exercices S1 et S3."],
        "features": [
            "Liste titre / année / pseudo.",
            "Consultation de la bibliothèque d'un autre utilisateur.",
        ],
        "criteria": ["Chaque jeu est associé au bon propriétaire."],
        "understand": [
            {
                "title": "JOIN … ON",
                "body": (
                    "```sql\nSELECT jeux.titre, jeux.annee, utilisateurs.pseudo\nFROM jeux\nJOIN utilisateurs\n"
                    "ON jeux.utilisateur_id = utilisateurs.id;\n```\n\n"
                    "`JOIN` rassemble les informations de plusieurs tables ; `ON` indique comment les lignes "
                    "correspondent. On préfixe les colonnes (`jeux.titre`) pour lever toute ambiguïté : les deux "
                    "tables ont une colonne `id`."
                ),
            }
        ],
        "hints": [
            "La colonne qui fait le lien : jeux.utilisateur_id correspond à utilisateurs.id.",
            "SELECT … FROM jeux JOIN utilisateurs ON … ;",
            "Pour la bibliothèque de Sam : ajoutez `WHERE utilisateurs.pseudo = 'Sam'` après le ON.",
            "Dans Flask : GET /api/utilisateurs/<pseudo>/jeux avec `WHERE utilisateurs.pseudo = ?`.",
        ],
        "solution": (
            "```sql\nSELECT jeux.titre, jeux.annee, utilisateurs.pseudo\nFROM jeux\nJOIN utilisateurs ON jeux.utilisateur_id = utilisateurs.id;\n\n"
            "SELECT jeux.titre\nFROM jeux\nJOIN utilisateurs ON jeux.utilisateur_id = utilisateurs.id\nWHERE utilisateurs.pseudo = 'Sam';\n```"
        ),
        "checklist": [
            {
                "key": "t1",
                "label": "Titre, année et pseudo avec JOIN (contrôle automatique)",
                "stage": "test",
                "auto": "s11_t1",
            },
            {
                "key": "t2",
                "label": "Bibliothèque de Sam uniquement (contrôle automatique)",
                "stage": "test",
                "auto": "s11_t2",
            },
            {
                "key": "feature",
                "label": "Consulter la bibliothèque d'un autre utilisateur dans GameShelf",
                "stage": "code",
            },
            GIT_ITEM,
        ],
        "checks": None,
        "sqlLab": {"mode": "tasks", "start": "seed"},
        "starterFiles": [],
    },
]
