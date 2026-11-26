import type { KeyValue } from "../../lib/types";

export type RequestDraft = {
  method: string;
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  body: string;
  bearer: string;
};

const active = (items: KeyValue[]) => items.filter((i) => i.enabled && i.key.trim());
const TOKEN_PLACEHOLDER = "<VOTRE_TOKEN>";

export function fullUrl(draft: RequestDraft): string {
  const params = active(draft.params);
  if (!params.length) return draft.url;
  const query = params.map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join("&");
  return draft.url + (draft.url.includes("?") ? "&" : "?") + query;
}

const hasBody = (d: RequestDraft) => d.method !== "GET" && d.body.trim() !== "";
const shellQuote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;

/** Génère la commande curl équivalente (le vrai token n'est jamais recopié). */
export function toCurl(draft: RequestDraft): string {
  const lines = [`curl -X ${draft.method} ${shellQuote(fullUrl(draft))}`];
  for (const h of active(draft.headers)) lines.push(`  -H ${shellQuote(`${h.key}: ${h.value}`)}`);
  if (draft.bearer) lines.push(`  -H ${shellQuote(`Authorization: Bearer ${TOKEN_PLACEHOLDER}`)}`);
  if (hasBody(draft)) {
    if (!active(draft.headers).some((h) => h.key.toLowerCase() === "content-type"))
      lines.push(`  -H 'Content-Type: application/json'`);
    lines.push(`  -d ${shellQuote(draft.body)}`);
  }
  return lines.join(" \\\n");
}

/** Génère un exemple Python équivalent avec la bibliothèque requests. */
export function toPython(draft: RequestDraft): string {
  const out = ["import requests", ""];
  const params = active(draft.params);
  const headers = active(draft.headers);
  out.push(`url = ${JSON.stringify(draft.url)}`);
  if (params.length) {
    out.push("params = {");
    params.forEach((p) => out.push(`    ${JSON.stringify(p.key)}: ${JSON.stringify(p.value)},`));
    out.push("}");
  }
  if (headers.length || draft.bearer) {
    out.push("headers = {");
    headers.forEach((h) => out.push(`    ${JSON.stringify(h.key)}: ${JSON.stringify(h.value)},`));
    if (draft.bearer) out.push(`    "Authorization": f"Bearer {os.getenv('API_TOKEN')}",`);
    out.push("}");
    if (draft.bearer) out.splice(1, 0, "import os");
  }
  let payload = "";
  if (hasBody(draft)) {
    try {
      payload = JSON.stringify(JSON.parse(draft.body), null, 4)
        .replace(/\btrue\b/g, "True")
        .replace(/\bfalse\b/g, "False")
        .replace(/\bnull\b/g, "None");
      out.push(`payload = ${payload}`);
    } catch {
      out.push(`payload = ${JSON.stringify(draft.body)}  # JSON invalide`);
    }
  }
  const args = ["url"];
  if (params.length) args.push("params=params");
  if (headers.length || draft.bearer) args.push("headers=headers");
  if (payload) args.push("json=payload");
  args.push("timeout=10");
  out.push("", `response = requests.${draft.method.toLowerCase()}(${args.join(", ")})`);
  out.push("print(response.status_code)", "print(response.json())");
  return out.join("\n");
}
