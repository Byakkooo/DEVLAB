# Notions pédagogiques abordées

Ce fichier liste les notions que DEVLAB met en pratique, et **où** les observer dans le code.
Objectif : pouvoir tout expliquer à l'oral.

## HTTP et API (exercices 1 à 3)

| Notion | À retenir | Où le voir |
|---|---|---|
| API | Interface entre deux applications ; analogie du serveur au restaurant (PDF slide 5) | Onglet Comprendre, ex. 1 |
| Requête GET | Lire une ressource sans la modifier | `services/catfacts.py` |
| Code de statut | 2xx succès, 4xx erreur du client (404 introuvable), 5xx erreur serveur | `services/http_client.py` |
| JSON | Format texte ↔ dictionnaire Python (`response.json()`) | Lab CatFacts, JSON Explorer |
| Timeout | Ne jamais attendre une API indéfiniment | `requests.get(..., timeout=...)` |
| URL dynamique et validation | Nettoyer puis valider une saisie avant de l'insérer dans une URL | `services/pokeapi.py` (`VALID_NAME`) |
| Route Flask | Chemin + méthode → fonction Python | `routes/module_api.py` |
| Blueprint | Regrouper des routes par thème | `routes/*.py` |
| Proxy côté serveur | Navigateur → Flask → API → Flask → Navigateur (secrets, CORS, erreurs) | Lab Flask |

## Méthodes HTTP (Playground)

| Méthode | Usage | Idempotente ? |
|---|---|---|
| GET | Lire | oui |
| POST | Créer | non |
| PUT | Remplacer entièrement | oui |
| PATCH | Modifier partiellement | pas forcément |
| DELETE | Supprimer | oui |

Exemples dans DEVLAB : `PUT /api/exercises/<slug>/checklist/<item>` (on fixe l'état), `PATCH /api/tasks/<id>`
(on ne modifie qu'un champ), `DELETE /api/ai-logs/<id>`.

## Qualité logicielle

- **Tests sans réseau** : `monkeypatch` remplace `requests.get` → tests rapides et reproductibles (`tests/conftest.py`).
- **Black** formate, **Ruff** détecte les erreurs et mauvaises pratiques (dont des règles de sécurité `S`).
- **TypeScript** : les types (`lib/types.ts`) documentent le contrat JSON entre front et back.

## Sécurité applicative

- **SSRF** : pourquoi un « proxy » doit avoir une liste blanche (`services/playground.py`).
- **Secrets** : `.env`, `os.getenv`, `.gitignore`, ne jamais logger un token.
- **Injection SQL** évitée par l'ORM ; **XSS** évité par l'échappement (React, Jinja).
- **Moindre privilège** : backend sur `127.0.0.1`, pas d'exécution de code.
- **SAST** (Bandit : analyse le code) vs **SCA** (pip-audit : analyse les dépendances).

## DevSecOps

- Boucle PLAN → CODE → BUILD → TEST → RELEASE → DEPLOY → OPERATE → MONITOR (dashboard).
- **Monitoring** : logs ≠ métriques ≠ alertes ; disponibilité ≠ performance (page Monitoring).
- `/health` : endpoint standard de supervision (utilisé aussi par Docker en phase 5).

## Git (PDF slide 2)

`git branch -M main` renomme la branche courante en `main` ; `git remote add origin <url>` déclare le dépôt
distant ; `git push -u origin main` pousse et mémorise la branche suivie. `origin` = nom du dépôt distant.
