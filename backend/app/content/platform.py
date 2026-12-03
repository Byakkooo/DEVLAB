"""Contenu statique de la plateforme : roadmap, boucle DevSecOps, navigation planifiée.

`ROADMAP` reflète l'état RÉEL du développement de DEVLAB (à tenir à jour avec ROADMAP.md).
"""

ROADMAP = [
    {
        "phase": 1,
        "title": "Fondations",
        "items": [
            ("Architecture frontend / backend", "done"),
            ("Design system et navigation", "done"),
            ("Dashboard dynamique", "done"),
            ("Base SQLite et modèles", "done"),
            ("XP, niveaux, badges (actions réelles)", "done"),
            ("Journal d'utilisation de l'IA", "done"),
            ("Documentation initiale", "done"),
        ],
    },
    {
        "phase": 2,
        "title": "Modules API et Backend / BDD",
        "items": [
            ("Système pédagogique des exercices (7 onglets)", "done"),
            ("Exercice 1 — CatFacts", "done"),
            ("Exercice 2 — PokéAPI", "done"),
            ("Exercice 3 — Routes Flask + visualiseur", "done"),
            ("Exercice 4 — Éditeur README", "done"),
            ("API Playground (historique, favoris, curl/Python, export)", "done"),
            ("Monitoring élémentaire + /health", "done"),
            ("JSON Explorer", "done"),
            ("Module 4 — navigation et progression par module", "done"),
            ("Module 4 — quiz CRUD et première route Flask", "done"),
            ("Module 4 — laboratoire SQL (SQLite dans le navigateur)", "done"),
            ("Module 4 — GameShelf : Flask + SQLite", "done"),
        ],
    },
    {
        "phase": 3,
        "title": "Exercices avancés",
        "items": [
            ("Pokémon TCG", "planned"),
            ("TMDB Movie Explorer", "planned"),
            ("Bank Simulator", "planned"),
            ("Secure TodoList + JWT Explorer", "planned"),
            ("Concepteur d'API libre", "planned"),
        ],
    },
    {
        "phase": 4,
        "title": "Outils pédagogiques",
        "items": [
            ("Code Workspace (multi-fichiers, diff)", "planned"),
            ("Terminal Academy", "planned"),
            ("Git Academy", "planned"),
            ("Knowledge Center + glossaire", "planned"),
            ("Quiz et simulation de jury", "planned"),
            ("Skill Tree", "planned"),
        ],
    },
    {
        "phase": 5,
        "title": "DevSecOps",
        "items": [
            ("Quality Center (import rapports Pytest/Ruff/Black)", "planned"),
            ("Security Center (Bandit, pip-audit, Gitleaks)", "planned"),
            ("Dockerfile + Docker Compose", "done"),
            ("Workflow GitHub Actions (tests, sécurité, conteneur)", "done"),
            ("Publication Docker Hub", "planned"),
            ("Visualisation du pipeline CI/CD", "planned"),
        ],
    },
    {
        "phase": 6,
        "title": "Projet fil rouge",
        "items": [
            ("Choix du sujet, cahier des charges", "planned"),
            ("Kanban, backlog, répartition à 4", "planned"),
            ("Grille d'évaluation et autoévaluation", "planned"),
            ("Préparation de la soutenance", "planned"),
        ],
    },
    {
        "phase": 7,
        "title": "Finalisation",
        "items": [
            ("Audit du code", "planned"),
            ("Accessibilité et responsive", "planned"),
            ("Documentation finale", "planned"),
        ],
    },
]

DEVSECOPS_LOOP = [
    {
        "key": "plan",
        "label": "PLAN",
        "definition": "Définir ce qu'on construit, pourquoi, et comment on saura que c'est fini.",
        "goal": "Transformer un besoin en tâches claires et en critères de validation.",
        "tools": ["README / cahier des charges", "GitHub Issues & Projects", "Roadmap"],
        "project": "Consignes des exercices, roadmap DEVLAB, README de votre portfolio.",
    },
    {
        "key": "code",
        "label": "CODE",
        "definition": "Écrire le code et le versionner.",
        "goal": "Produire un code lisible, relu, suivi dans Git sur des branches.",
        "tools": ["VS Code", "Git", "Branches feature/*", "Pull Requests"],
        "project": "Vos routes Flask CatFacts / PokéAPI, poussées sur GitHub.",
    },
    {
        "key": "build",
        "label": "BUILD",
        "definition": "Assembler l'application : dépendances, formatage, image.",
        "goal": "Obtenir un livrable reproductible, identique chez tout le monde.",
        "tools": ["venv + requirements.txt", "Black", "Ruff", "Docker"],
        "project": "Environnement virtuel, requirements.txt, Dockerfile en deux étapes.",
    },
    {
        "key": "test",
        "label": "TEST",
        "definition": "Vérifier automatiquement que le code fait ce qu'il doit.",
        "goal": "Détecter les régressions et failles avant la mise en production.",
        "tools": ["Pytest", "Bandit (SAST)", "pip-audit (SCA)", "Gitleaks"],
        "project": "Contrôles automatiques DEVLAB, tests Pytest du backend.",
    },
    {
        "key": "release",
        "label": "RELEASE",
        "definition": "Valider et publier une version identifiée.",
        "goal": "Fusionner dans main une version testée et taguée.",
        "tools": ["Pull Request", "Merge develop → main", "Tags Git", "Docker Hub"],
        "project": "Push sur GitHub après chaque feature (consigne du PDF).",
    },
    {
        "key": "deploy",
        "label": "DEPLOY",
        "definition": "Installer la version publiée dans son environnement d'exécution.",
        "goal": "Déployer de façon automatisée et réversible.",
        "tools": ["Docker Compose", "GitHub Actions"],
        "project": "Phase 5 : lancement de DEVLAB et du projet fil rouge avec Docker.",
    },
    {
        "key": "operate",
        "label": "OPERATE",
        "definition": "Faire fonctionner l'application au quotidien.",
        "goal": "Gérer configuration, secrets, sauvegardes et incidents.",
        "tools": ["Variables d'environnement", ".env", "Secrets GitHub"],
        "project": "Fichier .env (jamais versionné), clé TMDB à l'exercice 6.",
    },
    {
        "key": "monitor",
        "label": "MONITOR",
        "definition": "Observer l'application en fonctionnement.",
        "goal": "Savoir si le service est disponible et rapide, être alerté sinon.",
        "tools": ["Endpoint /health", "Logs", "Métriques de temps de réponse"],
        "project": "Page Monitoring de DEVLAB : disponibilité des API externes.",
    },
]
