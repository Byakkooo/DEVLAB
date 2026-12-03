import { describe, expect, it } from "vitest";
import { ATLASES, atlasSummary, conceptState, EXERCISE_CODES } from "../atlas";
import type { ModuleKey } from "../types";

const modules = Object.keys(ATLASES) as ModuleKey[];

describe.each(modules)("Atlas du module %s", (module) => {
  const { concepts, links } = ATLASES[module];

  it("chaque lien relie deux notions existantes", () => {
    const ids = new Set(concepts.map((c) => c.id));
    for (const [a, b] of links) {
      expect(ids.has(a), a).toBe(true);
      expect(ids.has(b), b).toBe(true);
    }
  });

  it("chaque notion pointe vers un vrai exercice", () => {
    for (const concept of concepts) {
      for (const slug of concept.exercises) expect(EXERCISE_CODES[slug], slug).toBeTypeOf("string");
    }
  });

  it("les notions ne se chevauchent pas", () => {
    for (const a of concepts)
      for (const b of concepts)
        if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id}/${b.id}`).toBeGreaterThan(60);
  });

  it("sans progression, rien n'est acquis et la prochaine notion est la première", () => {
    const summary = atlasSummary({}, module);
    expect(summary.acquired).toBe(0);
    expect(summary.nextId).toBe(concepts[0].id);
  });
});

it("déduit l'état d'une notion de la progression réelle", () => {
  const json = ATLASES.api.concepts.find((c) => c.id === "json")!; // enseignée par catfacts ET pokeapi
  expect(conceptState(json, {})).toBe("todo");
  expect(conceptState(json, { catfacts: "done" })).toBe("progress");
  expect(conceptState(json, { catfacts: "done", pokeapi: "done" })).toBe("acquired");
});
