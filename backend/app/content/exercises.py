"""Contenu pédagogique des exercices du module « API (+ Git) ».

Source : support PDF « 3 - API » (Yamine BAGHDADI). Les champs `statement` reprennent
l'énoncé du professeur ; tout le reste (explications, indices...) est un complément DEVLAB.

Structure d'une checklist : chaque élément a une `stage` de la boucle DevSecOps
(plan, code, build, test, release, deploy, operate, monitor). Un élément avec `auto`
peut être validé automatiquement par le contrôle portant cette clé (voir services/checks.py).
"""

GIT_PUSH_REMINDER = "Push sur votre GitHub lorsque vous avez fini une feature."

EXERCISES: list[dict] = [
    # ------------------------------------------------------------------ 1
    {
        "slug": "catfacts",
        "number": 1,
        "title": "CatFacts API",
        "subtitle": "Votre première requête GET vers une API publique",
        "difficulty": 1,
        "phase": 2,
        "lab": "catfacts",
        "skills": ["api", "python", "backend"],
        "statement": [
            "Reprendre votre Portfolio (Cyberfolio ?).",
            "Créer un bouton « Cat Facts ».",
            "Ce bouton doit faire une requête à « https://catfact.ninja/fact ».",
            "Le retour de l'API s'affiche sous le bouton !",
            "S'aider de la doc de requests : https://requests.readthedocs.io/en/latest/",
            GIT_PUSH_REMINDER,
        ],
        "objectives": [
            "Comprendre le cycle requête → réponse HTTP.",
            "Utiliser la bibliothèque requests pour faire un GET.",
            "Lire une réponse JSON et en extraire un champ.",
            "Gérer le cas où l'API ne répond pas.",
        ],
        "prerequisites": [
            "Python : variables, fonctions, dictionnaires.",
            "Un environnement virtuel (venv) avec requests installé.",
            "Votre portfolio Flask qui démarre localement.",
        ],
        "features": [
            "Un bouton « Cat Facts » visible sur une page du portfolio.",
            "Un clic déclenche un appel à https://catfact.ninja/fact.",
            "L'anecdote reçue s'affiche sous le bouton.",
            "Un message clair s'affiche si l'API est injoignable.",
        ],
        "criteria": [
            "La requête part bien vers catfact.ninja (vérifiable dans les logs ou le réseau).",
            "Le texte affiché correspond au champ « fact » du JSON.",
            "Aucun plantage (erreur 500) si le réseau est coupé.",
            "Le code est poussé sur GitHub.",
        ],
        "understand": [
            {
                "title": "Une API, c'est un serveur qui répond à des questions",
                "body": (
                    "Le PDF compare `random.randint()` à une « petite API locale » : vous "
                    "appelez une fonction, Python vous répond. Une **API web** fonctionne pareil, "
                    "sauf que la fonction tourne sur un autre ordinateur et que l'appel passe "
                    "par Internet, via le protocole **HTTP**.\n\n"
                    "Analogie du restaurant (slide 5) : vous (*client*) passez commande au "
                    "*serveur* (l'API), qui transmet en cuisine (*le back-end*) et vous rapporte "
                    "le plat (*la réponse*). Vous n'entrez jamais en cuisine."
                ),
            },
            {
                "title": "La requête GET",
                "body": (
                    "Une requête HTTP contient au minimum une **méthode** et une **URL**.\n\n"
                    "- `GET` = « donne-moi une ressource », sans rien modifier côté serveur.\n"
                    "- L'URL `https://catfact.ninja/fact` désigne la ressource : *une anecdote*.\n\n"
                    '```python\nimport requests\n\nreponse = requests.get("https://exemple.org/ressource", '
                    "timeout=5)\n```\n\n"
                    "Le paramètre `timeout` évite que votre site reste bloqué si l'API ne répond "
                    "jamais : c'est une bonne pratique de sécurité et de robustesse."
                ),
            },
            {
                "title": "La réponse HTTP : code de statut + corps",
                "body": (
                    "Le serveur renvoie un **code de statut** et un **corps** (body).\n\n"
                    "| Code | Signification |\n|---|---|\n"
                    "| 200 | OK, tout s'est bien passé |\n"
                    "| 404 | Ressource introuvable |\n"
                    "| 429 | Trop de requêtes (limite atteinte) |\n"
                    "| 500 | Erreur interne du serveur |\n\n"
                    "Avec requests : `reponse.status_code` donne le code, `reponse.ok` vaut "
                    "`True` si le code est < 400."
                ),
            },
            {
                "title": "JSON : le format des données",
                "body": (
                    "JSON (*JavaScript Object Notation*) est un format texte qui ressemble "
                    "beaucoup aux dictionnaires Python :\n\n"
                    '```json\n{ "cle": "valeur", "nombre": 42 }\n```\n\n'
                    "`reponse.json()` transforme ce texte en **dictionnaire Python**. Ensuite, "
                    'on lit une valeur comme d\'habitude : `donnees["cle"]`.\n\n'
                    "Astuce : ouvrez l'URL de l'API dans votre navigateur ou dans le Lab "
                    "ci-contre pour voir la structure exacte avant d'écrire votre code."
                ),
            },
        ],
        "hints": [
            "Commencez par observer la réponse : utilisez le Lab (onglet Workspace) ou "
            "ouvrez https://catfact.ninja/fact dans votre navigateur. Quelles clés contient le JSON ?",
            "Côté Flask, créez une route qui appelle l'API avec `requests.get(...)`, convertit la "
            "réponse avec `.json()`, puis transmet l'anecdote à votre template avec "
            "`render_template(...)`. Le bouton peut être un simple formulaire qui pointe vers cette route.",
            "Syntaxe utile :\n\n```python\nreponse = requests.get(URL, timeout=5)\n"
            "reponse.raise_for_status()   # lève une exception si code >= 400\n"
            'donnees = reponse.json()\n```\n\n```html\n<form action="/catfact" method="get">\n'
            '  <button type="submit">Cat Facts</button>\n</form>\n```',
            "Pseudocode :\n\n```text\nROUTE /catfact :\n    ESSAYER :\n        réponse ← GET https://catfact.ninja/fact (timeout 5 s)\n"
            '        vérifier que le code est 2xx\n        anecdote ← réponse.json()["fact"]\n'
            "    SI erreur réseau ou timeout :\n        anecdote ← vide ; erreur ← message lisible\n"
            "    AFFICHER la page avec le bouton, puis l'anecdote (ou l'erreur) dessous\n```",
        ],
        "solution": (
            "```python\n# app.py\nimport requests\nfrom flask import Flask, render_template\n\n"
            'app = Flask(__name__)\nCATFACT_URL = "https://catfact.ninja/fact"\n\n\n'
            '@app.route("/")\ndef index():\n    return render_template("index.html")\n\n\n'
            '@app.route("/catfact")\ndef catfact():\n    fact, error = None, None\n    try:\n'
            "        response = requests.get(CATFACT_URL, timeout=5)\n        response.raise_for_status()\n"
            '        fact = response.json()["fact"]\n    except requests.RequestException:\n'
            '        error = "L\'API CatFacts est indisponible, réessayez plus tard."\n'
            '    return render_template("index.html", fact=fact, error=error)\n```\n\n'
            '```html\n<!-- templates/index.html -->\n<form action="/catfact" method="get">\n'
            '  <button type="submit">Cat Facts</button>\n</form>\n{% if fact %}<p>{{ fact }}</p>{% endif %}\n'
            '{% if error %}<p class="error">{{ error }}</p>{% endif %}\n```\n\n'
            "Jinja échappe automatiquement `{{ fact }}` : si l'API renvoyait du HTML malveillant, "
            "il serait affiché comme du texte (protection XSS)."
        ),
        "checklist": [
            {
                "key": "venv",
                "label": "Environnement virtuel créé et requests installé",
                "stage": "build",
            },
            {
                "key": "button",
                "label": "Bouton « Cat Facts » présent dans le portfolio",
                "stage": "code",
            },
            {
                "key": "request",
                "label": "Le clic appelle https://catfact.ninja/fact",
                "stage": "code",
            },
            {
                "key": "display",
                "label": "Votre route renvoie une anecdote (contrôle automatique)",
                "stage": "test",
                "auto": "catfacts_fact",
            },
            {"key": "errors", "label": "Erreur réseau gérée sans plantage", "stage": "code"},
            {"key": "push", "label": "Feature poussée sur GitHub", "stage": "release"},
        ],
        "checks": {
            "defaultTarget": "http://127.0.0.1:5000/catfact",
            "referenceTarget": "http://127.0.0.1:5050/api/catfacts/fact",
            "targetHelp": "URL de la route de votre portfolio qui appelle CatFacts.",
        },
        "starterFiles": [
            {
                "filename": "app.py",
                "language": "python",
                "content": (
                    "import requests\nfrom flask import Flask, render_template\n\n"
                    'app = Flask(__name__)\nCATFACT_URL = "https://catfact.ninja/fact"\n\n\n'
                    '@app.route("/")\ndef index():\n    return render_template("index.html")\n\n\n'
                    "# TODO : créer la route qui appelle l'API CatFacts\n"
                    "# et renvoie l'anecdote au template.\n\n\n"
                    'if __name__ == "__main__":\n    app.run(debug=True)\n'
                ),
            },
            {
                "filename": "templates/index.html",
                "language": "html",
                "content": (
                    '<!doctype html>\n<html lang="fr">\n<head>\n  <meta charset="utf-8">\n'
                    "  <title>Mon portfolio</title>\n</head>\n<body>\n  <h1>Mon portfolio</h1>\n\n"
                    "  <!-- TODO : bouton « Cat Facts » -->\n\n"
                    "  <!-- TODO : afficher l'anecdote sous le bouton -->\n</body>\n</html>\n"
                ),
            },
        ],
    },
    # ------------------------------------------------------------------ 2
    {
        "slug": "pokeapi",
        "number": 2,
        "title": "PokéAPI",
        "subtitle": "Paramètres d'URL, données imbriquées et images",
        "difficulty": 2,
        "phase": 2,
        "lab": "pokemon",
        "skills": ["api", "python", "backend"],
        "statement": [
            "Dans le même esprit que CatFacts :",
            "Créez un bouton sur lequel vous appelez https://pokeapi.co/",
            "Choisir votre pokémon.",
            "Afficher ses statistiques sur votre portfolio.",
            "Afficher son sprite (sa « photo ») sur votre portfolio, depuis l'API.",
            GIT_PUSH_REMINDER,
        ],
        "objectives": [
            "Construire une URL dynamique à partir d'une saisie utilisateur.",
            "Parcourir un JSON imbriqué (listes de dictionnaires).",
            "Afficher une image dont l'URL est fournie par l'API.",
            "Distinguer « ressource introuvable » (404) et « erreur réseau ».",
        ],
        "prerequisites": ["Exercice 1 terminé.", "Boucles for et listes en Python."],
        "features": [
            "Un champ pour choisir un Pokémon et un bouton qui lance la recherche.",
            "Affichage du nom, du sprite et des statistiques.",
            "Message clair si le Pokémon n'existe pas.",
        ],
        "criteria": [
            "Le sprite provient bien de l'URL renvoyée par l'API (pas d'image locale).",
            "Toutes les statistiques de base sont affichées.",
            "Un nom inexistant affiche un message, pas une erreur 500.",
            "Le code est poussé sur GitHub.",
        ],
        "understand": [
            {
                "title": "URL dynamique",
                "body": (
                    "L'endpoint est `https://pokeapi.co/api/v2/pokemon/{nom ou numéro}`. Le nom "
                    "fait partie du **chemin** de l'URL. En Python : "
                    '`f"https://pokeapi.co/api/v2/pokemon/{nom}"`.\n\n'
                    "Pensez à **nettoyer la saisie** : minuscules, sans espaces. Ne jamais "
                    "insérer une saisie brute dans une URL sans la valider (risque d'appeler "
                    "un autre chemin que prévu)."
                ),
            },
            {
                "title": "Un JSON imbriqué",
                "body": (
                    "La réponse est volumineuse. Les statistiques sont une **liste** de "
                    'dictionnaires :\n\n```json\n"stats": [\n  { "base_stat": 35, '
                    '"stat": { "name": "hp" } },\n  ...\n]\n```\n\n'
                    'On la parcourt avec une boucle :\n\n```python\nfor s in donnees["stats"]:\n'
                    '    print(s["stat"]["name"], s["base_stat"])\n```'
                ),
            },
            {
                "title": "404 n'est pas une panne",
                "body": (
                    "Si le Pokémon n'existe pas, l'API répond **404 Not Found**. C'est une "
                    "réponse normale, à transformer en message pour l'utilisateur. Une **erreur "
                    "réseau** (timeout, DNS) est différente : l'API n'a pas répondu du tout."
                ),
            },
        ],
        "hints": [
            "Testez d'abord dans le Lab : cherchez « pikachu », puis un nom inventé. Comparez les "
            "codes de statut. Repérez où se trouvent `sprites`, `types` et `stats` dans le JSON brut.",
            "Récupérez le nom saisi (paramètre de requête `request.args.get(...)`), nettoyez-le, "
            "appelez l'API, puis préparez une petite structure (nom, sprite, liste de stats) pour "
            "votre template. Testez `response.status_code == 404` avant de lire le JSON.",
            'Syntaxe utile :\n\n```python\nnom = request.args.get("name", "").strip().lower()\n'
            'url = f"https://pokeapi.co/api/v2/pokemon/{nom}"\n'
            'sprite = donnees["sprites"]["front_default"]\n```\n\n```html\n'
            '<img src="{{ sprite }}" alt="{{ name }}">\n{% for s in stats %}<li>{{ s.name }} : '
            "{{ s.value }}</li>{% endfor %}\n```",
            "Pseudocode :\n\n```text\nROUTE /pokemon ?name=... :\n    nom ← saisie nettoyée\n"
            "    SI nom vide ou caractères interdits : erreur 400\n    réponse ← GET pokeapi/pokemon/nom\n"
            "    SI code 404 : message « Pokémon introuvable »\n"
            "    SINON : extraire nom, sprite, types, stats → template\n```",
        ],
        "solution": (
            "```python\nimport re\nimport requests\nfrom flask import Flask, render_template, request\n\n"
            'app = Flask(__name__)\nVALID = re.compile(r"^[a-z0-9-]{1,40}$")\n\n\n'
            '@app.route("/pokemon")\ndef pokemon():\n'
            '    name = request.args.get("name", "").strip().lower()\n'
            "    if not VALID.match(name):\n"
            '        return render_template("pokemon.html", error="Nom invalide."), 400\n'
            '    try:\n        r = requests.get(f"https://pokeapi.co/api/v2/pokemon/{name}", timeout=5)\n'
            "    except requests.RequestException:\n"
            '        return render_template("pokemon.html", error="PokéAPI injoignable."), 502\n'
            "    if r.status_code == 404:\n"
            '        return render_template("pokemon.html", error=f"{name} introuvable."), 404\n'
            '    data = r.json()\n    stats = [{"name": s["stat"]["name"], "value": s["base_stat"]}\n'
            '             for s in data["stats"]]\n'
            '    return render_template("pokemon.html", name=data["name"],\n'
            '                           sprite=data["sprites"]["front_default"], stats=stats)\n```'
        ),
        "checklist": [
            {"key": "input", "label": "Champ de saisie + bouton de recherche", "stage": "code"},
            {"key": "request", "label": "Appel à pokeapi.co avec le nom choisi", "stage": "code"},
            {"key": "sprite", "label": "Sprite affiché depuis l'URL de l'API", "stage": "code"},
            {"key": "stats", "label": "Statistiques affichées", "stage": "code"},
            {
                "key": "found",
                "label": "Votre route trouve « pikachu » (contrôle automatique)",
                "stage": "test",
                "auto": "pokemon_found",
            },
            {
                "key": "notfound",
                "label": "Pokémon inexistant géré sans erreur 500 (contrôle automatique)",
                "stage": "test",
                "auto": "pokemon_not_found",
            },
            {"key": "push", "label": "Feature poussée sur GitHub", "stage": "release"},
        ],
        "checks": {
            "defaultTarget": "http://127.0.0.1:5000/pokemon?name={name}",
            "referenceTarget": "http://127.0.0.1:5050/api/pokemon/{name}",
            "targetHelp": "URL de votre route ; {name} sera remplacé par le nom testé.",
        },
        "starterFiles": [
            {
                "filename": "app.py",
                "language": "python",
                "content": (
                    "import requests\nfrom flask import Flask, render_template, request\n\n"
                    'app = Flask(__name__)\nPOKEAPI_URL = "https://pokeapi.co/api/v2/pokemon/{}"\n\n\n'
                    '@app.route("/pokemon")\ndef pokemon():\n'
                    '    name = request.args.get("name", "")\n'
                    "    # TODO 1 : nettoyer et valider le nom\n"
                    "    # TODO 2 : appeler la PokéAPI (avec un timeout)\n"
                    "    # TODO 3 : gérer le cas 404\n"
                    "    # TODO 4 : extraire sprite, types et stats pour le template\n"
                    '    return render_template("pokemon.html")\n'
                ),
            }
        ],
    },
    # ------------------------------------------------------------------ 3
    {
        "slug": "flask-routes",
        "number": 3,
        "title": "Architecture Flask",
        "subtitle": "Exposer 2 à 3 routes depuis votre backend",
        "difficulty": 2,
        "phase": 2,
        "lab": "flask",
        "skills": ["backend", "api", "python"],
        "statement": [
            "Depuis votre backend Python/Flask :",
            "Exposer 2 à 3 routes max. Route : chemin / « page » sur votre site.",
            "1 route dédiée à l'appel API CatFacts.",
            "1 route dédiée à l'appel PokéAPI.",
            "Bonus : rendre la page plus agréable à consulter (CSS, images, ...).",
            GIT_PUSH_REMINDER,
        ],
        "objectives": [
            "Comprendre le rôle de Flask comme intermédiaire entre navigateur et API externe.",
            "Déclarer des routes avec @app.route (ou un Blueprint).",
            "Distinguer route qui renvoie une page HTML et route qui renvoie du JSON.",
        ],
        "prerequisites": ["Exercices 1 et 2."],
        "features": [
            "Une route CatFacts.",
            "Une route PokéAPI.",
            "Au maximum 3 routes au total pour cet exercice.",
        ],
        "criteria": [
            "Les appels aux API externes sont faits par Flask (côté serveur), pas par le navigateur.",
            "Chaque route a une responsabilité unique.",
            "Les deux routes répondent correctement (contrôles automatiques).",
        ],
        "understand": [
            {
                "title": "Pourquoi passer par Flask ?",
                "body": (
                    "Navigateur → **Flask** → API externe → **Flask** → Navigateur.\n\n"
                    "Faire l'appel côté serveur permet de : garder une **clé API secrète** "
                    "(indispensable pour TMDB à l'exercice 6), **transformer** la réponse (ne "
                    "renvoyer que l'utile), **gérer les erreurs** à un seul endroit et éviter "
                    "les problèmes de **CORS** (le navigateur bloque certains appels directs)."
                ),
            },
            {
                "title": "Qu'est-ce qu'une route ?",
                "body": (
                    "Une route associe un **chemin** (`/catfact`) et une **méthode HTTP** (`GET`) "
                    "à une **fonction Python**. Flask appelle la fonction quand une requête "
                    'correspond.\n\n```python\n@app.route("/catfact", methods=["GET"])\n'
                    'def catfact():\n    return {"fact": "..."}   # un dict devient du JSON\n```'
                ),
            },
            {
                "title": "Blueprints : ranger ses routes",
                "body": (
                    "Quand le projet grandit, on regroupe les routes par thème dans des "
                    "**Blueprints** (DEVLAB en utilise un par ressource). Pour cet exercice, "
                    "`@app.route` suffit largement : restez simple."
                ),
            },
        ],
        "hints": [
            "Regardez le visualiseur d'architecture dans le Workspace : chaque flèche est une "
            "requête ou une réponse. Votre route Flask est la boîte du milieu.",
            "Réutilisez le code des exercices 1 et 2 : une fonction par route. Décidez si vos routes "
            "renvoient une page HTML (`render_template`) ou du JSON (`return dict`).",
            'Syntaxe : `@app.route("/api/pokemon/<name>")` capture une partie de l\'URL dans le '
            "paramètre `name` de votre fonction.",
            "Pseudocode :\n\n```text\nROUTE GET /catfact       → appelle CatFacts, renvoie l'anecdote\n"
            "ROUTE GET /pokemon/<nom> → appelle PokéAPI, renvoie les stats\n"
            "(optionnel) ROUTE GET /  → page d'accueil avec les deux boutons\n```",
        ],
        "solution": (
            "DEVLAB contient lui-même une implémentation de référence : voir "
            "`backend/app/routes/module_api.py` (Blueprint de 2 routes) et "
            "`backend/app/services/catfacts.py` / `pokeapi.py`. Elle est volontairement plus "
            "complète que nécessaire (mesure du temps, erreurs détaillées). Votre version de "
            "portfolio peut être bien plus courte."
        ),
        "checklist": [
            {"key": "route_cat", "label": "Route CatFacts déclarée", "stage": "code"},
            {"key": "route_poke", "label": "Route PokéAPI déclarée", "stage": "code"},
            {"key": "max_routes", "label": "3 routes maximum pour l'exercice", "stage": "plan"},
            {
                "key": "both_ok",
                "label": "Les deux routes répondent (contrôle automatique)",
                "stage": "test",
                "auto": "flask_both_routes",
            },
            {
                "key": "bonus_css",
                "label": "Bonus : page mise en forme (CSS, images)",
                "stage": "code",
            },
            {"key": "push", "label": "Feature poussée sur GitHub", "stage": "release"},
        ],
        "checks": {
            "defaultTarget": "http://127.0.0.1:5000",
            "referenceTarget": "http://127.0.0.1:5050/api",
            "targetHelp": (
                "Adresse de base de votre Flask. DEVLAB testera <base>/catfact et "
                "<base>/pokemon/pikachu — adaptez vos chemins ou testez-les dans le Playground."
            ),
        },
        "starterFiles": [
            {
                "filename": "app.py",
                "language": "python",
                "content": (
                    "from flask import Flask\n\napp = Flask(__name__)\n\n\n"
                    "# Route 1 : CatFacts\n# TODO\n\n\n# Route 2 : PokéAPI\n# TODO\n\n\n"
                    'if __name__ == "__main__":\n    app.run(debug=True)\n'
                ),
            }
        ],
    },
    # ------------------------------------------------------------------ 4
    {
        "slug": "readme",
        "number": 4,
        "title": "Documentation README",
        "subtitle": "Documenter votre projet sur GitHub",
        "difficulty": 1,
        "phase": 2,
        "lab": "readme",
        "skills": ["git", "devops"],
        "statement": ["Documenter votre projet depuis votre README.md (GitHub)."],
        "objectives": [
            "Savoir écrire en Markdown.",
            "Permettre à quelqu'un d'autre d'installer et lancer votre projet.",
            "Documenter honnêtement : difficultés réelles, limites, pistes d'amélioration.",
        ],
        "prerequisites": ["Exercices 1 à 3 (pour avoir quelque chose à documenter)."],
        "features": [
            "Sections : présentation, installation, lancement, fonctionnement, endpoints, "
            "dépendances, difficultés, solutions, améliorations.",
            "Export du fichier README.md.",
        ],
        "criteria": [
            "Un lecteur peut lancer le projet en suivant uniquement le README.",
            "Les endpoints documentés existent réellement.",
            "Aucun secret (clé API, mot de passe) dans le README.",
        ],
        "understand": [
            {
                "title": "Le README est la porte d'entrée du dépôt",
                "body": (
                    "GitHub affiche `README.md` sur la page d'accueil du dépôt. C'est ce que le "
                    "jury et vos coéquipiers lisent en premier. Le PDF le rappelle : *une bonne "
                    "API est une API bien documentée*."
                ),
            },
            {
                "title": "Markdown en 30 secondes",
                "body": (
                    "```markdown\n# Titre\n## Sous-titre\n**gras**, *italique*, `code`\n\n"
                    "- liste\n- à puces\n\n```bash\npip install -r requirements.txt\n```\n\n"
                    "| Méthode | Route | Rôle |\n|---|---|---|\n| GET | /catfact | Anecdote |\n```"
                ),
            },
            {
                "title": "Écrire honnêtement",
                "body": (
                    "Les sections « Difficultés » et « Solutions » valent par leur sincérité : "
                    "notez les vrais problèmes rencontrés (le Journal des erreurs et l'onglet "
                    "Documentation vous y aident). N'inventez ni difficultés ni résultats de tests."
                ),
            },
        ],
        "hints": [
            "Partez du plan proposé dans l'éditeur : une section à la fois.",
            "Pour l'installation, rejouez vos propres commandes depuis un dossier vide : "
            "copiez exactement celles qui fonctionnent.",
            "Utilisez un tableau Markdown pour les endpoints (méthode, chemin, description, exemple).",
            "Relisez en vous mettant à la place d'un camarade qui n'a jamais vu le projet.",
        ],
        "solution": (
            "Il n'existe pas de solution unique : un README décrit **votre** projet. "
            "Utilisez le bouton « Insérer les routes détectées » pour obtenir la liste factuelle "
            "des endpoints de l'exercice 3 côté DEVLAB."
        ),
        "checklist": [
            {
                "key": "sections",
                "label": "Toutes les sections du README sont rédigées (contrôle automatique)",
                "stage": "plan",
                "auto": "readme_sections",
            },
            {
                "key": "install_tested",
                "label": "Installation rejouée depuis un dossier vide",
                "stage": "test",
            },
            {"key": "no_secret", "label": "Aucun secret dans le README", "stage": "plan"},
            {"key": "push", "label": "README.md poussé sur GitHub", "stage": "release"},
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ 5
    {
        "slug": "pokemon-tcg",
        "number": 5,
        "title": "Pokémon Trading Card Game",
        "subtitle": "Pagination, filtres et images HD",
        "difficulty": 3,
        "phase": 3,
        "lab": None,
        "skills": ["api", "backend"],
        "statement": [
            "Manipuler une API plus riche que PokeAPI : pagination, filtres, images HD, types, "
            "rareté, etc.",
            "Faire un appel GET pour récupérer des cartes.",
            "Filtrer les cartes par : type (fire, water, psychic, etc.), rareté, HP minimum.",
            "Afficher dans une page dédiée de votre portfolio (ou site web vide, si trop compliqué) : "
            "l'image de la carte, nom, HP, type.",
            "Ajouter un système de recherche textuel.",
            "Bonus : pagination de 20 cartes par page.",
        ],
        "objectives": [
            "Utiliser des paramètres de requête (query string).",
            "Comprendre la pagination côté API.",
        ],
        "prerequisites": ["Exercices 1 à 3."],
        "features": ["Recherche", "Filtres type / rareté / HP min", "Pagination 20/page"],
        "criteria": [
            "Les filtres sont transmis à l'API, pas appliqués à la main sur une seule page."
        ],
        "understand": [],
        "hints": [],
        "solution": "",
        "checklist": [
            {"key": "get", "label": "Appel GET de récupération des cartes", "stage": "code"},
            {"key": "filters", "label": "Filtres type, rareté, HP minimum", "stage": "code"},
            {"key": "search", "label": "Recherche textuelle", "stage": "code"},
            {"key": "display", "label": "Image, nom, HP, type affichés", "stage": "code"},
            {"key": "pagination", "label": "Bonus : pagination de 20 cartes", "stage": "code"},
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ 6
    {
        "slug": "tmdb",
        "number": 6,
        "title": "Movie Explorer (TMDB)",
        "subtitle": "API avec clé, secrets et tests",
        "difficulty": 3,
        "phase": 3,
        "lab": None,
        "skills": ["api", "backend", "security", "testing"],
        "statement": [
            "Utiliser l'API TMDB (https://developers.themoviedb.org) pour enrichir le portfolio : "
            "recherche de films ; affichage des détails (titre, synopsis, date, image) ; "
            "pagination (10, 20 ou 100 films par page, l'utilisateur peut choisir) ; "
            "sauvegarde locale des films favoris.",
            "Livrables — routes Flask pour : retourner des résultats paginés "
            "(ex : GET /movies/search?q=...&page=...) ; afficher les détails d'un film "
            "(ex : GET /movies/<id>) ; ajouter un film aux favoris, stockage local JSON "
            "(ex : POST /favorites) ; lister les favoris (ex : GET /favorites).",
            "Autres choses à faire : client TMDB dans services/tmdb.py qui lit la clé via "
            'os.getenv("TMDB_API_KEY") ; gestion d\'erreurs et retries ; tests pytest, formatage, '
            "linting ; README expliquant obtention de la clé + config .env + ajout du secret GitHub.",
        ],
        "objectives": ["Protéger une clé API.", "Écrire des tests sans appeler le vrai service."],
        "prerequisites": ["Exercices 1 à 4."],
        "features": ["Recherche", "Détails", "Pagination configurable", "Favoris JSON"],
        "criteria": ["La clé n'apparaît ni dans le frontend ni sur GitHub."],
        "understand": [],
        "hints": [],
        "solution": "",
        "checklist": [
            {
                "key": "client",
                "label": 'services/tmdb.py avec os.getenv("TMDB_API_KEY")',
                "stage": "code",
            },
            {"key": "routes", "label": "Routes search, détails, favoris", "stage": "code"},
            {"key": "retries", "label": "Gestion d'erreurs et retries", "stage": "code"},
            {"key": "tests", "label": "Tests pytest", "stage": "test"},
            {"key": "lint", "label": "Formatage et linting", "stage": "build"},
            {"key": "readme", "label": "README : clé, .env, secret GitHub", "stage": "plan"},
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ 7
    {
        "slug": "bank",
        "number": 7,
        "title": "Bank Simulator",
        "subtitle": "Votre propre API REST (données fictives)",
        "difficulty": 3,
        "phase": 3,
        "lab": None,
        "skills": ["api", "backend", "testing"],
        "statement": [
            "Créer une API bancaire minimaliste permettant de gérer : des comptes, des dépôts, des "
            "retraits, des transferts, un historique des opérations, un fichier JSON comme base de "
            "données, une validation basique (interdiction d'être en négatif, etc.).",
            "Endpoints à implémenter — Comptes : créer un compte, afficher un compte, supprimer un "
            "compte. Opérations : déposer de l'argent, retirer de l'argent, transfert entre comptes.",
            "Implémenter un historique.",
            "Le solde ne peut pas être négatif.",
            "Les opérations doivent être enregistrées dans un JSON.",
            "Validation des montants (> 0).",
        ],
        "objectives": ["Concevoir des endpoints REST.", "Écrire des règles métier testées."],
        "prerequisites": ["Exercice 3."],
        "features": ["Comptes CRUD", "Dépôt / retrait / transfert", "Historique JSON"],
        "criteria": ["Aucun solde négatif possible, montants > 0, pas d'erreur d'arrondi."],
        "understand": [],
        "hints": [],
        "solution": "",
        "checklist": [
            {"key": "accounts", "label": "Créer / afficher / supprimer un compte", "stage": "code"},
            {"key": "ops", "label": "Dépôt, retrait, transfert", "stage": "code"},
            {"key": "history", "label": "Historique des opérations", "stage": "code"},
            {"key": "rules", "label": "Solde jamais négatif, montants > 0", "stage": "test"},
            {"key": "json", "label": "Persistance dans un fichier JSON", "stage": "code"},
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ 8
    {
        "slug": "secure-todo",
        "number": 8,
        "title": "Secure TodoList",
        "subtitle": "Authentification, JWT et routes protégées",
        "difficulty": 4,
        "phase": 3,
        "lab": None,
        "skills": ["security", "backend", "api", "testing"],
        "statement": [
            "Vous êtes développeur dans une petite équipe DevOps d'une startup qui prépare sa "
            "première application web (Todolist).",
            "L'équipe a besoin d'un service d'authentification minimal, capable de : gérer la "
            "création de comptes utilisateurs ; permettre la connexion ; générer et vérifier un JWT "
            "(JSON Web Token) pour les sessions ; protéger certaines routes en vérifiant ce token ; "
            "permettre la gestion (CRUD) du profil utilisateur.",
            "Faites vos tests, formatage, linting, etc.",
        ],
        "objectives": ["Hacher des mots de passe.", "Comprendre et vérifier un JWT."],
        "prerequisites": ["Exercice 7."],
        "features": ["Inscription", "Connexion", "JWT", "Routes protégées", "CRUD profil"],
        "criteria": [
            "Mots de passe hachés, tokens expirants, accès limité aux données de l'utilisateur."
        ],
        "understand": [],
        "hints": [],
        "solution": "",
        "checklist": [
            {"key": "register", "label": "Inscription avec mot de passe haché", "stage": "code"},
            {"key": "login", "label": "Connexion + génération du JWT", "stage": "code"},
            {
                "key": "protect",
                "label": "Routes protégées par vérification du token",
                "stage": "code",
            },
            {"key": "profile", "label": "CRUD du profil", "stage": "code"},
            {"key": "tests", "label": "Tests de sécurité, formatage, linting", "stage": "test"},
        ],
        "checks": None,
        "starterFiles": [],
    },
    # ------------------------------------------------------------------ 9
    {
        "slug": "free-api",
        "number": 9,
        "title": "API libre",
        "subtitle": "Concevoir votre propre API (exercice 8 bis du PDF)",
        "difficulty": 4,
        "phase": 3,
        "lab": None,
        "skills": ["api", "backend", "devops"],
        "statement": [
            "Exercice libre.",
            "Pensez à une idée d'API qui résout un problème, même fictif.",
            "Coder votre API.",
            "(Numéroté 8 dans le PDF, identifié comme exercice 9 dans DEVLAB pour éviter la confusion.)",
        ],
        "objectives": ["Passer d'un problème à une API : ressources, routes, règles."],
        "prerequisites": ["Exercices 7 et 8 recommandés."],
        "features": ["Sujet choisi par vous"],
        "criteria": ["Problème clairement défini, API documentée et testée."],
        "understand": [],
        "hints": [],
        "solution": "",
        "checklist": [
            {"key": "problem", "label": "Problème défini", "stage": "plan"},
            {"key": "resources", "label": "Ressources et modèle de données", "stage": "plan"},
            {"key": "routes", "label": "Routes et méthodes HTTP", "stage": "code"},
            {"key": "tests", "label": "Tests", "stage": "test"},
            {"key": "docs", "label": "Documentation", "stage": "plan"},
        ],
        "checks": None,
        "starterFiles": [],
    },
]

# Les exercices du module API (ci-dessus) ; ceux du module 4 sont dans module_bdd.py.
for _exercise in EXERCISES:
    _exercise.setdefault("module", "api")
    _exercise.setdefault("code", f"{_exercise['number']:02d}")

from .module_bdd import BDD_EXERCISES  # noqa: E402

for _exercise in BDD_EXERCISES:
    _exercise.setdefault("module", "bdd")
EXERCISES.extend(BDD_EXERCISES)

EXERCISES_BY_SLUG = {exercise["slug"]: exercise for exercise in EXERCISES}
if len(EXERCISES_BY_SLUG) != len(EXERCISES):
    raise RuntimeError("Deux exercices ont le même slug.")

README_SECTIONS = [
    ("presentation", "Présentation du projet"),
    ("installation", "Installation"),
    ("lancement", "Lancement"),
    ("fonctionnement", "Fonctionnement"),
    ("endpoints", "Endpoints"),
    ("dependances", "Dépendances"),
    ("difficultes", "Difficultés rencontrées"),
    ("solutions", "Solutions apportées"),
    ("ameliorations", "Améliorations possibles"),
]

DOC_SECTIONS = [
    ("fonctionnement", "Explication du fonctionnement"),
    ("choix", "Choix techniques"),
    ("commandes", "Commandes utilisées"),
    ("problemes", "Problèmes rencontrés"),
    ("solutions", "Solutions apportées"),
    ("notes", "Notes personnelles"),
    ("ia", "Utilisation éventuelle de l'IA"),
]
