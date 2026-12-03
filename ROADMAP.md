# Roadmap DEVLAB

> Source de vérité affichée dans l'application : `backend/app/content/platform.py` (`ROADMAP`).
> Garder les deux synchronisés.

## Phase 1 — Fondations ✅
- [x] Architecture frontend / backend
- [x] Design system et navigation (sidebar rétractable, Ctrl+K, réduction des animations)
- [x] Dashboard dynamique
- [x] Base SQLite et modèles
- [x] XP, niveaux, badges (actions réelles)
- [x] Journal d'utilisation de l'IA
- [x] Documentation initiale

## Phase 2 — Module API ✅
- [x] Système pédagogique des exercices (7 onglets)
- [x] Exercice 1 — CatFacts
- [x] Exercice 2 — PokéAPI
- [x] Exercice 3 — Routes Flask + visualiseur
- [x] Exercice 4 — Éditeur README
- [x] API Playground (historique, favoris, collections, curl/Python, export)
- [x] Monitoring élémentaire + `/health`
- [x] JSON Explorer (bonus)

## Phase 2 bis — Module 4 : Backend et BDD (SQL) ✅
- [x] Modules M3 / M4 : navigation, progression et Atlas par module
- [x] Partie Backend : quiz CRUD / HTTP, première route Flask testée
- [x] Laboratoire SQL dans le navigateur (SQLite WebAssembly), correction côté serveur
- [x] Partie SQL : CREATE TABLE, INSERT, SELECT / WHERE / ORDER BY / LIMIT, UPDATE / DELETE, jointures
- [x] Partie GameShelf : Flask + SQLite, formulaire, modification, recherche, top 5, jointures

## Phase 3 — Exercices avancés
- [ ] Pokémon TCG (recherche, filtres type/rareté/HP, pagination 20)
- [ ] TMDB Movie Explorer (`services/tmdb.py`, favoris JSON, retries, tests)
- [ ] Bank Simulator (API REST, JSON, montants en `Decimal`)
- [ ] Secure TodoList + JWT Explorer
- [ ] Concepteur d'API libre (exercice 9)

## Phase 4 — Outils pédagogiques
- [ ] Code Workspace autonome
- [ ] Terminal Academy (terminal simulé)
- [ ] Git Academy (graphe de branches, scénarios)
- [ ] Knowledge Center, glossaire, Mes notes, Journal des erreurs
- [ ] Quiz + simulation de jury
- [ ] Skill Tree

## Phase 5 — DevSecOps
- [ ] Quality Center (import de rapports Pytest/Ruff/Black)
- [ ] Security Center (Bandit, pip-audit, Gitleaks)
- [x] Dockerfile + Docker Compose (validés par la CI : construction, santé, interface, API, non-root, persistance)
- [x] Workflow GitHub Actions : tests, qualité, sécurité, essai du conteneur
- [ ] Publication Docker Hub conditionnelle (secrets GitHub)
- [ ] Visualisation du pipeline

## Phase 6 — Projet fil rouge
- [ ] Choix du sujet (Tamagotchi / Tavernier RPG / libre — ex. SOC Manager, à valider)
- [ ] Kanban, backlog, répartition à 4
- [ ] Checklist des attendus + grille d'évaluation + autoévaluation indicative
- [ ] Préparation de la soutenance

## Phase 7 — Finalisation
- [ ] Audit du code, accessibilité, responsive, documentation finale
