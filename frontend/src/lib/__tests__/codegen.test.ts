import { describe, expect, it } from "vitest";
import { fullUrl, toCurl, toPython, type RequestDraft } from "../../features/playground/codegen";

const draft: RequestDraft = {
  method: "POST",
  url: "https://jsonplaceholder.typicode.com/posts",
  params: [{ key: "q", value: "a b", enabled: true }, { key: "off", value: "x", enabled: false }],
  headers: [],
  body: '{"ok": true, "n": null}',
  bearer: "vrai-secret",
};

describe("Génération de code du Playground", () => {
  it("encode les paramètres actifs uniquement", () => {
    expect(fullUrl(draft)).toBe("https://jsonplaceholder.typicode.com/posts?q=a%20b");
  });

  it("ne recopie jamais le vrai jeton", () => {
    expect(toCurl(draft)).not.toContain("vrai-secret");
    expect(toPython(draft)).not.toContain("vrai-secret");
    expect(toCurl(draft)).toContain("<VOTRE_TOKEN>");
  });

  it("traduit le JSON en littéraux Python", () => {
    const code = toPython(draft);
    expect(code).toContain('"ok": True');
    expect(code).toContain('"n": None');
    expect(code).toContain("timeout=10");
  });
});
