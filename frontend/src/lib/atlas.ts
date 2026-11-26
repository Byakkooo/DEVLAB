/**
 * Atlas des notions : chaque notion est enseignée par un ou plusieurs exercices.
 * Son état est DÉDUIT de la progression réelle (aucune donnée inventée) :
 * - "acquired" : tous les exercices qui l'enseignent sont terminés ;
 * - "progress" : au moins un de ces exercices est commencé ;
 * - "todo"     : pas encore abordée.
 * Les coordonnées (viewBox 1000 × 560) suivent l'ordre du module, de gauche à droite.
 */
import type { ExerciseStatus } from "./types";

export type Concept = {
  id: string;
  label: string;
  x: number;
  y: number;
  exercises: string[];
  definition: string;
};

export type ConceptState = "acquired" | "progress" | "todo";

/** Numéro d'exercice (affiché « Ex. 1 ») pour chaque slug. */
export const EXERCISE_NUMBERS: Record<string, number> = {
  catfacts: 1,
  pokeapi: 2,
  "flask-routes": 3,
  readme: 4,
  "pokemon-tcg": 5,
  tmdb: 6,
  bank: 7,
  "secure-todo": 8,
  "free-api": 9,
};

export const CONCEPTS: Concept[] = [
  { id: "api", label: "API", x: 70, y: 280, exercises: ["catfacts"], definition: "Un programme qui répond aux questions d'autres programmes." },
  { id: "http", label: "HTTP", x: 165, y: 175, exercises: ["catfacts"], definition: "Le protocole des échanges requête → réponse sur le web." },
  { id: "get", label: "GET", x: 175, y: 380, exercises: ["catfacts"], definition: "La méthode pour lire une ressource sans la modifier." },
  { id: "json", label: "JSON", x: 290, y: 265, exercises: ["catfacts", "pokeapi"], definition: "Le format texte des données échangées ; un dict en Python." },
  { id: "status", label: "Codes HTTP", x: 280, y: 110, exercises: ["catfacts", "pokeapi"], definition: "200 OK, 404 introuvable, 500 erreur serveur…" },
  { id: "requests", label: "requests", x: 300, y: 450, exercises: ["catfacts", "pokeapi"], definition: "La bibliothèque Python qui envoie les requêtes." },
  { id: "timeout", label: "Timeout", x: 410, y: 500, exercises: ["catfacts"], definition: "Ne jamais attendre une API indéfiniment." },
  { id: "url", label: "URL dynamique", x: 420, y: 345, exercises: ["pokeapi"], definition: "Construire l'adresse à partir d'une saisie validée." },
  { id: "flask", label: "Flask", x: 470, y: 185, exercises: ["flask-routes"], definition: "Le framework Python qui fait tourner votre serveur." },
  { id: "route", label: "Routes", x: 575, y: 285, exercises: ["flask-routes"], definition: "Un chemin + une méthode → une fonction Python." },
  { id: "proxy", label: "Appel côté serveur", x: 600, y: 120, exercises: ["flask-routes"], definition: "Navigateur → Flask → API : secrets et erreurs gérés au même endroit." },
  { id: "markdown", label: "Markdown", x: 560, y: 450, exercises: ["readme"], definition: "Écrire du texte mis en forme avec des symboles simples." },
  { id: "readme", label: "README", x: 675, y: 400, exercises: ["readme"], definition: "La porte d'entrée de votre dépôt GitHub." },
  { id: "pagination", label: "Pagination", x: 700, y: 205, exercises: ["pokemon-tcg", "tmdb"], definition: "Découper un grand résultat en pages." },
  { id: "secrets", label: "Clés & secrets", x: 800, y: 120, exercises: ["tmdb"], definition: "Une clé d'API vit dans .env, jamais dans le code." },
  { id: "tests", label: "Tests", x: 790, y: 300, exercises: ["tmdb", "secure-todo"], definition: "Vérifier automatiquement que le code fait ce qu'il doit." },
  { id: "rest", label: "REST / CRUD", x: 795, y: 470, exercises: ["bank"], definition: "Créer, lire, modifier, supprimer des ressources." },
  { id: "jwt", label: "JWT", x: 905, y: 215, exercises: ["secure-todo"], definition: "Un jeton signé qui prouve qui vous êtes." },
  { id: "hash", label: "Hachage", x: 920, y: 365, exercises: ["secure-todo"], definition: "Stocker un mot de passe sans pouvoir le relire." },
  { id: "design", label: "Concevoir une API", x: 930, y: 500, exercises: ["free-api"], definition: "Du problème aux ressources, routes et règles." },
];

/** Liens « cette notion s'appuie sur… » (ordre pédagogique). */
export const LINKS: [string, string][] = [
  ["api", "http"],
  ["api", "get"],
  ["http", "status"],
  ["http", "json"],
  ["get", "json"],
  ["get", "requests"],
  ["requests", "timeout"],
  ["json", "url"],
  ["requests", "url"],
  ["status", "flask"],
  ["json", "flask"],
  ["flask", "route"],
  ["flask", "proxy"],
  ["route", "markdown"],
  ["markdown", "readme"],
  ["route", "readme"],
  ["proxy", "pagination"],
  ["route", "pagination"],
  ["proxy", "secrets"],
  ["pagination", "tests"],
  ["secrets", "jwt"],
  ["tests", "jwt"],
  ["tests", "rest"],
  ["readme", "rest"],
  ["jwt", "hash"],
  ["rest", "design"],
  ["hash", "design"],
];

export function conceptState(concept: Concept, statuses: Record<string, ExerciseStatus | undefined>): ConceptState {
  const values = concept.exercises.map((slug) => statuses[slug] ?? "todo");
  if (values.every((v) => v === "done")) return "acquired";
  if (values.some((v) => v !== "todo")) return "progress";
  return "todo";
}

export function atlasSummary(statuses: Record<string, ExerciseStatus | undefined>) {
  const states = CONCEPTS.map((c) => conceptState(c, statuses));
  const next = CONCEPTS.find((_concept, i) => states[i] !== "acquired");
  return {
    states,
    acquired: states.filter((s) => s === "acquired").length,
    inProgress: states.filter((s) => s === "progress").length,
    total: CONCEPTS.length,
    nextId: next?.id ?? null,
  };
}
