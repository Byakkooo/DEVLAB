import { AnimatePresence, motion } from "framer-motion";
import { Cat, Clock, Quote } from "lucide-react";
import { useState } from "react";
import { Term } from "../../../components/Guidance";
import { JsonView } from "../../../components/JsonView";
import { RequestFlow, type FlowState } from "../../../components/RequestFlow";
import { Badge, Button, Card, CardHeader, ErrorBox, MethodBadge, StatusCode, Tabs } from "../../../components/ui";
import { api, ApiError } from "../../../lib/api";
import { formatMs } from "../../../lib/utils";

type CatFact = {
  fact: string;
  length: number;
  upstream: { method: string; url: string; status: number; elapsedMs: number; raw: unknown };
};

type Shot = { data?: CatFact; error?: string; status: number; durationMs: number };

/** Lab exercice 1 : un vrai appel à catfact.ninja via la route Flask de référence. */
export function CatFactsLab() {
  const [state, setState] = useState<FlowState>("idle");
  const [runId, setRunId] = useState(0);
  const [shot, setShot] = useState<Shot | null>(null);
  const [view, setView] = useState<"flask" | "upstream">("upstream");
  const [history, setHistory] = useState<string[]>([]);

  const fetchFact = async () => {
    setRunId((r) => r + 1);
    setState("loading");
    try {
      const result = await api.timed<CatFact>("GET", "/api/catfacts/fact");
      setShot({ data: result.data, status: result.status, durationMs: result.durationMs });
      setHistory((h) => [result.data.fact, ...h].slice(0, 5));
      setState("success");
    } catch (err) {
      const e = err as ApiError;
      setShot({ error: e.message, status: e.status, durationMs: e.durationMs });
      setState("error");
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
      <Card>
        <CardHeader title="Lab · CatFacts" icon={Cat} subtitle="Requête réelle : navigateur → Flask (/api/catfacts/fact) → catfact.ninja" />
        <div className="space-y-5 p-5">
          <RequestFlow
            state={state}
            runId={runId}
            status={shot?.data?.upstream.status ?? (shot?.status || null)}
            upstreamMs={shot?.data?.upstream.elapsedMs}
            totalMs={shot?.durationMs}
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" icon={Cat} loading={state === "loading"} onClick={fetchFact}>
              Cat Facts
            </Button>
            {shot && (
              <div className="flex items-center gap-2 font-mono text-xs text-muted">
                <MethodBadge method="GET" />
                <StatusCode status={shot.status || null} />
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" /> {formatMs(shot.durationMs)}
                </span>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {shot?.data && (
              <motion.blockquote
                key={shot.data.fact}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="relative rounded-xl border border-line bg-surface p-5 pl-12"
              >
                <Quote className="absolute left-4 top-5 size-5 text-accent/60" />
                <p className="text-[15px] leading-relaxed">{shot.data.fact}</p>
                <p className="mt-2 text-xs text-faint">
                  {shot.data.length} caractères · champ <code className="text-accent">fact</code> du JSON
                </p>
              </motion.blockquote>
            )}
          </AnimatePresence>
          {shot?.error && <ErrorBox message={shot.error} onRetry={fetchFact} />}

          {history.length > 1 && (
            <div>
              <p className="label-xs mb-2">Anecdotes précédentes</p>
              <ul className="space-y-1">
                {history.slice(1).map((fact) => (
                  <li key={fact} className="truncate text-xs text-muted">
                    · {fact}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      <Card className="flex flex-col">
        <div className="flex items-center justify-between border-b border-line-soft px-4 py-2">
          <p className="text-sm font-medium">Réponse JSON brute</p>
          <Tabs
            layoutId="cat-json"
            className="shrink-0"
            value={view}
            onChange={setView}
            tabs={[
              { key: "upstream", label: "catfact.ninja" },
              { key: "flask", label: "Route Flask" },
            ]}
          />
        </div>
        <div className="flex-1 p-4">
          {shot?.data ? (
            <>
              <p className="mb-2 truncate font-mono text-[11px] text-faint">
                {view === "upstream" ? `GET ${shot.data.upstream.url}` : "GET /api/catfacts/fact"}
              </p>
              <JsonView value={view === "upstream" ? shot.data.upstream.raw : shot.data} />
              {view === "flask" && (
                <p className="mt-2 text-xs text-faint">
                  La route Flask enrichit la réponse (méthode, statut, temps) pour l'affichage pédagogique.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-faint">Cliquez sur « Cat Facts » pour voir la réponse.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge>
              <Term>GET</Term> = lire une ressource
            </Badge>
            <Badge>
              200 = OK (<Term>code de statut</Term>)
            </Badge>
            <Badge>
              <Term>JSON</Term> → dict Python
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
