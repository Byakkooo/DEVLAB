# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [0.2.0] — 2026-11-27

### Ajouté
- Deux modes d'affichage, au choix dès le premier lancement et modifiables à tout moment :
  **Guidé** (menu réduit, aides par page, mots techniques expliqués au survol, exercices en 5 étapes
  numérotées avec bouton « Étape suivante », options avancées masquées) et **Expert** (interface complète).
- Lancement en une action : `start.bat` / `start.ps1` (installation automatique, `.env` avec clé aléatoire,
  compilation, ouverture du navigateur) et mode `-Dev` avec rechargement à chaud.
- Flask sert le frontend compilé : une seule adresse (`http://127.0.0.1:5050`).
- Signature « by Raphaël » (barre latérale, README, métadonnées).

## [0.1.0] — 2026-11-25

### Ajouté
- Backend Flask : factory, 8 Blueprints, 10 tables SQLite, gestion d'erreurs JSON, en-têtes de sécurité, `/health`.
- Routes de l'exercice 3 : `GET /api/catfacts/fact`, `GET /api/pokemon/<name>`.
- Système d'exercices : 9 exercices du PDF, onglets Consignes / Comprendre / Workspace / Tests / Indices /
  Documentation / Validation ; contenu complet pour les exercices 1 à 4.
- Contrôles automatiques réels des exercices 1 à 4, distinction « déclaré » / « validé par test ».
- Labs : CatFacts, PokéAPI (radar + barres), visualiseur d'architecture Flask, éditeur README avec export.
- API Playground sécurisé (liste blanche anti-SSRF), historique, favoris, collections, export, curl / Python.
- Monitoring, JSON Explorer, progression (XP / niveaux / badges calculés), journal de développement,
  journal IA avec export, roadmap, paramètres (réduction des animations), palette Ctrl+K.
- 32 tests Pytest, configuration Ruff / Black / Bandit.
- Fichiers de suivi : README, ROADMAP, PROGRESS, ARCHITECTURE, LEARNING, CHANGELOG, SECURITY.
