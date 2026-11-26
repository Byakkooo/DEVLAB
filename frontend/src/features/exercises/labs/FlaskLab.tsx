import { motion } from "framer-motion";
import { Cloud, Globe, Network, Play, Route, Server, Terminal } from "lucide-react";
import { useState } from "react";
import { JsonView } from "../../../components/JsonView";
import { RequestFlow, type FlowState } from "../../../components/RequestFlow";
import { Typewriter, type TerminalLine } from "../../../components/Typewriter";
import { Badge, Button, Card, CardHeader, ErrorBox, MethodBadge, Skeleton, StatusCode } from "../../../components/ui";
import { api, ApiError } from "../../../lib/api";
import { useApi } from "../../../lib/useApi";
import { cn, formatMs } from "../../../lib/utils";

type Introspection = {
  blueprint: string;
  max: number;
  routes: { path: string; methods: string[]; endpoint: string; doc: string }[];
};

const BOOT: TerminalLine[] = [
  { prompt: true, text: "flask --app app run --debug" },
  { text: " * Serving Flask app 'app'" },
  { text: " * Debug mode: on" },
  { text: " * Running on http://127.0.0.1:5000", tone: "accent" },
  { text: "127.0.0.1 - - \"GET /catfact HTTP/1.1\" 200 -", tone: "info" },
  { text: "127.0.0.1 - - \"GET /pokemon/pikachu HTTP/1.1\" 200 -", tone: "info" },
];

const NODES = [
  { label: "Navigateur", sub: "votre page", icon: Globe },
  { label: "Flask", sub: "@app.route", icon: Server },
  { label: "API externe", sub: "catfact / pokeapi", icon: Cloud },
];

/** Lab exercice 3 : visualiseur d'architecture + explorateur des routes réellement exposées. */
export function FlaskLab() {
  const { data, error, loading } = useApi<Introspection>("/api/exercises/flask-routes/introspection");
  const [selected, setSelected] = useState(0);
  const [state, setState] = useState<FlowState>("idle");
  const [runId, setRunId] = useState(0);
  const [response, setResponse] = useState<{ status: number; durationMs: number; body: unknown } | null>(null);
  const [param, setParam] = useState("pikachu");

  const route = data?.routes[selected];
  const concretePath = route ? "/api" + route.path.replace(/^\/api/, "").replace("<name>", encodeURIComponent(param || "pikachu")) : "";

  const tryRoute = async () => {
    if (!route) return;
    setRunId((r) => r + 1);
    setState("loading");
    try {
      const result = await api.timed<unknown>("GET", concretePath);
      setResponse({ status: result.status, durationMs: result.durationMs, body: result.data });
      setState("success");
    } catch (err) {
      const e = err as ApiError;
      setResponse({ status: e.status, durationMs: e.durationMs, body: { error: e.message } });
      setState("error");
    }
  };

  const count = data?.routes.length ?? 0;

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Architecture : qui parle à qui ?" icon={Network} subtitle="Navigateur → Flask → API externe → Flask → Navigateur" />
        <div className="grid gap-5 p-5 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <RequestFlow
              state={state}
              runId={runId}
              nodes={NODES}
              status={response?.status}
              totalMs={response?.durationMs}
              upstreamMs={
                response?.body && typeof response.body === "object" && "upstream" in response.body
                  ? (response.body as { upstream: { elapsedMs: number } }).upstream.elapsedMs
                  : null
              }
            />
            <ol className="grid gap-2 text-xs text-muted sm:grid-cols-2">
              {[
                "Le navigateur envoie GET vers une route de VOTRE serveur Flask.",
                "Flask exécute la fonction Python associée à la route.",
                "La fonction appelle l'API externe avec requests (timeout !).",
                "Flask renvoie au navigateur une réponse (HTML ou JSON) préparée.",
              ].map((step, i) => (
                <li key={step} className="flex gap-2 rounded-lg border border-line-soft bg-surface/60 p-2.5">
                  <span className="font-mono text-info">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="label-xs mb-2 flex items-center gap-1.5">
              <Terminal className="size-3.5" /> À quoi ressemble le lancement
            </p>
            <Typewriter lines={BOOT} />
            <p className="mt-2 text-[11px] text-faint">Exemple illustratif de sortie Flask (pas un log réel).</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Routes exposées par le Blueprint module_api"
          icon={Route}
          subtitle="Lues en direct dans l'application Flask (url_map)"
          action={
            data && (
              <Badge tone={count <= data.max ? "accent" : "danger"}>
                {count}/{data.max} routes max
              </Badge>
            )
          }
        />
        {error && (
          <div className="p-5">
            <ErrorBox message={error} />
          </div>
        )}
        {loading && <Skeleton className="m-5 h-24" />}
        {data && (
          <div className="grid gap-0 lg:grid-cols-[1fr_1fr]">
            <ul className="divide-y divide-line-soft border-r border-line-soft">
              {data.routes.map((r, i) => (
                <li key={r.endpoint}>
                  <button
                    onClick={() => setSelected(i)}
                    className={cn(
                      "flex w-full flex-col items-start gap-1 px-5 py-3 text-left transition-colors",
                      i === selected ? "bg-surface" : "hover:bg-surface/50",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {r.methods.map((m) => (
                        <MethodBadge key={m} method={m} />
                      ))}
                      <code className="font-mono text-sm">{r.path}</code>
                    </span>
                    <span className="text-xs text-muted">{r.doc}</span>
                    <span className="font-mono text-[10px] text-faint">endpoint : {r.endpoint}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="space-y-3 p-5">
              {route && (
                <>
                  {route.path.includes("<name>") && (
                    <label className="block">
                      <span className="label-xs">Paramètre &lt;name&gt;</span>
                      <input value={param} onChange={(e) => setParam(e.target.value)} className="input mt-1 font-mono" />
                    </label>
                  )}
                  <div className="flex items-center gap-2">
                    <Button variant="primary" size="sm" icon={Play} loading={state === "loading"} onClick={tryRoute}>
                      Tester
                    </Button>
                    <code className="truncate font-mono text-xs text-muted">GET {concretePath}</code>
                  </div>
                  {response && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <StatusCode status={response.status || null} />
                        <span className="num font-mono text-faint">{formatMs(response.durationMs)}</span>
                      </div>
                      <JsonView value={response.body} maxHeight="max-h-64" />
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
