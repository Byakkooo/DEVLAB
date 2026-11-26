import { describe, expect, it } from "vitest";
import { definition, GLOSSARY } from "../glossary";

describe("Glossaire", () => {
  it("ignore la casse", () => {
    expect(definition("JSON")).toBe(GLOSSARY.json);
  });
  it("chaque définition est une phrase courte", () => {
    for (const [term, text] of Object.entries(GLOSSARY)) {
      expect(text.length, term).toBeLessThan(200);
      expect(text.endsWith("."), term).toBe(true);
    }
  });
});
