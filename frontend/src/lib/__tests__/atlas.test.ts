import { describe, expect, it } from "vitest";
import { atlasSummary, CONCEPTS, conceptState, EXERCISE_NUMBERS, LINKS } from "../atlas";

describe("Atlas des notions", () => {
  it("chaque lien relie deux notions existantes", () => {
    const ids = new Set(CONCEPTS.map((c) => c.id));
    for (const [a, b] of LINKS) {
      expect(ids.has(a), a).toBe(true);
      expect(ids.has(b), b).toBe(true);
    }
  });

  it("chaque notion pointe vers un vrai exercice", () => {
    for (const concept of CONCEPTS) {
      for (const slug of concept.exercises) expect(EXERCISE_NUMBERS[slug], slug).toBeTypeOf("number");
    }
  });

  it("déduit l'état d'une notion de la progression réelle", () => {
    const json = CONCEPTS.find((c) => c.id === "json")!; // enseignée par catfacts ET pokeapi
    expect(conceptState(json, {})).toBe("todo");
    expect(conceptState(json, { catfacts: "done" })).toBe("progress");
    expect(conceptState(json, { catfacts: "done", pokeapi: "in_progress" })).toBe("progress");
    expect(conceptState(json, { catfacts: "done", pokeapi: "done" })).toBe("acquired");
  });

  it("sans progression, rien n'est acquis et la prochaine notion est la première", () => {
    const summary = atlasSummary({});
    expect(summary.acquired).toBe(0);
    expect(summary.nextId).toBe(CONCEPTS[0].id);
  });
});
