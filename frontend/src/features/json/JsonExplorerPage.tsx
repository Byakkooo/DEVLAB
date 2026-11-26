import { Braces, CircleCheck, CircleX, Search, WandSparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHelp, Term } from "../../components/Guidance";
import { JsonView } from "../../components/JsonView";
import { Badge, Button, Card, CardHeader, PageHeader } from "../../components/ui";

const SAMPLE = `{
  "fact": "Cats sleep 70% of their lives.",
  "length": 30,
  "types": [{ "slot": 1, "type": { "name": "electric" } }],
  "ok": true,
  "owner": null
}`;

type Stats = { keys: number; depth: number; arrays: number; objects: number };

function analyse(value: unknown, depth = 1): Stats {
  if (value === null || typeof value !== "object") return { keys: 0, depth: depth - 1, arrays: 0, objects: 0 };
  const children = Array.isArray(value) ? value : Object.values(value);
  const self: Stats = {
    keys: Array.isArray(value) ? 0 : Object.keys(value).length,
    depth,
    arrays: Array.isArray(value) ? 1 : 0,
    objects: Array.isArray(value) ? 0 : 1,
  };
  return children.reduce<Stats>((acc, child) => {
    const s = analyse(child, depth + 1);
    return { keys: acc.keys + s.keys, depth: Math.max(acc.depth, s.depth), arrays: acc.arrays + s.arrays, objects: acc.objects + s.objects };
  }, self);
}

/** Accès par chemin façon Python : types[0].type.name */
function resolvePath(value: unknown, path: string): { ok: boolean; result?: unknown; python: string } {
  const tokens = path.match(/[^.[\]]+/g) ?? [];
  let current: unknown = value;
  let python = "donnees";
  for (const token of tokens) {
    const index = /^\d+$/.test(token) ? Number(token) : null;
    python += index !== null ? `[${index}]` : `["${token}"]`;
    if (current === null || typeof current !== "object") return { ok: false, python };
    current = index !== null && Array.isArray(current) ? current[index] : (current as Record<string, unknown>)[token];
    if (current === undefined) return { ok: false, python };
  }
  return { ok: true, result: current, python };
}

export default function JsonExplorerPage() {
  const [text, setText] = useState(SAMPLE);
  const [path, setPath] = useState("types[0].type.name");

  const parsed = useMemo(() => {
    try {
      return { ok: true as const, value: JSON.parse(text) as unknown };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : String(err) };
    }
  }, [text]);

  const stats = parsed.ok ? analyse(parsed.value) : null;
  const lookup = parsed.ok && path.trim() ? resolvePath(parsed.value, path) : null;

  return (
    <>
      <PageHeader
        eyebrow="Développement"
        title="JSON Explorer"
        description="Collez une réponse d'API : validation, arborescence repliable et traduction d'un chemin en code Python. Tout se passe dans votre navigateur."
      />
      <PageHelp id="json" title="Apprendre à lire une réponse d'API">
        Les API répondent en <Term>JSON</Term>. Collez une réponse à gauche (ou gardez l'exemple). À droite, tapez un
        chemin comme <code>types[0].type.name</code> : DEVLAB affiche la valeur trouvée et le code Python qui permet de
        la récupérer.
      </PageHelp>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader
            title="Source"
            icon={Braces}
            action={
              <div className="flex items-center gap-2">
                {parsed.ok ? (
                  <Badge tone="accent">
                    <CircleCheck className="size-3" /> JSON valide
                  </Badge>
                ) : (
                  <Badge tone="danger">
                    <CircleX className="size-3" /> invalide
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  icon={WandSparkles}
                  disabled={!parsed.ok}
                  onClick={() => parsed.ok && setText(JSON.stringify(parsed.value, null, 2))}
                >
                  Formater
                </Button>
              </div>
            }
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="min-h-[460px] flex-1 resize-y bg-base p-4 font-mono text-[12.5px] leading-relaxed outline-none"
            aria-label="JSON à analyser"
          />
          {!parsed.ok && <p className="border-t border-line-soft px-4 py-2 font-mono text-xs text-danger">{parsed.error}</p>}
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Accès par chemin" icon={Search} subtitle="Exemple : types[0].type.name" />
            <div className="space-y-3 p-4">
              <input value={path} onChange={(e) => setPath(e.target.value)} className="input font-mono" aria-label="Chemin" />
              {lookup && (
                <>
                  <pre className="rounded-lg border border-line bg-base p-3 font-mono text-xs">
                    <span className="text-faint"># Python</span>
                    {"\n"}
                    <span className="text-fg">valeur = {lookup.python}</span>
                  </pre>
                  {lookup.ok ? (
                    <JsonView value={lookup.result} maxHeight="max-h-40" />
                  ) : (
                    <p className="text-xs text-danger">KeyError / IndexError : ce chemin n'existe pas dans le JSON.</p>
                  )}
                </>
              )}
            </div>
          </Card>
          {parsed.ok && (
            <Card>
              <div className="grid grid-cols-4 divide-x divide-line-soft border-b border-line-soft text-center">
                {[
                  ["Clés", stats!.keys],
                  ["Profondeur", stats!.depth],
                  ["Objets", stats!.objects],
                  ["Tableaux", stats!.arrays],
                ].map(([label, value]) => (
                  <div key={label} className="py-3">
                    <p className="num font-mono text-lg">{value}</p>
                    <p className="text-[11px] text-faint">{label}</p>
                  </div>
                ))}
              </div>
              <div className="p-4">
                <JsonView value={parsed.value} maxHeight="max-h-[300px]" />
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
