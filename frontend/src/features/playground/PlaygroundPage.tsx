import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  History,
  Info,
  Send,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { JsonView } from "../../components/JsonView";
import { RequestFlow, type FlowState } from "../../components/RequestFlow";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBox,
  MethodBadge,
  PageHeader,
  StatusCode,
  Tabs,
} from "../../components/ui";
import { PageHelp, Term } from "../../components/Guidance";
import { usePreferences } from "../../context/Preferences";
import { useToast } from "../../context/Toast";
import { api, ApiError, downloadUrl } from "../../lib/api";
import type { HistoryEntry, KeyValue, PlaygroundResponse } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn, formatBytes, formatMs, timeAgo } from "../../lib/utils";
import { fullUrl, toCurl, toPython, type RequestDraft } from "./codegen";
import { KeyValueEditor } from "./KeyValueEditor";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];

const PRESETS: { label: string; draft: Partial<RequestDraft> }[] = [
  { label: "CatFacts", draft: { method: "GET", url: "https://catfact.ninja/fact" } },
  { label: "PokéAPI", draft: { method: "GET", url: "https://pokeapi.co/api/v2/pokemon/pikachu" } },
  { label: "DEVLAB /health", draft: { method: "GET", url: "http://127.0.0.1:5050/health" } },
  { label: "Route Ex3 (DEVLAB)", draft: { method: "GET", url: "http://127.0.0.1:5050/api/catfacts/fact" } },
  { label: "Mon Flask :5000", draft: { method: "GET", url: "http://127.0.0.1:5000/" } },
  {
    label: "POST démo",
    draft: {
      method: "POST",
      url: "https://jsonplaceholder.typicode.com/posts",
      body: '{\n  "title": "Bonjour DEVLAB",\n  "body": "Test POST",\n  "userId": 1\n}',
    },
  },
];

const EMPTY: RequestDraft = {
  method: "GET",
  url: "https://catfact.ninja/fact",
  params: [],
  headers: [],
  body: "",
  bearer: "",
};

type ReqTab = "params" | "headers" | "body" | "auth" | "code";
type ResTab = "pretty" | "raw" | "headers";

export default function PlaygroundPage() {
  const notify = useToast();
  const [draft, setDraft] = useState<RequestDraft>(EMPTY);
  const [collection, setCollection] = useState("");
  const [reqTab, setReqTab] = useState<ReqTab>("params");
  const [resTab, setResTab] = useState<ResTab>("pretty");
  const [codeLang, setCodeLang] = useState<"curl" | "python">("curl");
  const [flow, setFlow] = useState<FlowState>("idle");
  const [runId, setRunId] = useState(0);
  const [response, setResponse] = useState<PlaygroundResponse | null>(null);
  const [clientMs, setClientMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sideTab, setSideTab] = useState<"history" | "favorites" | "collections">("history");
  const [copied, setCopied] = useState(false);
  const { guided } = usePreferences();
  const [advanced, setAdvanced] = useState(false);
  const simple = guided && !advanced;
  const history = useApi<HistoryEntry[]>("/api/playground/history");
  const config = useApi<{ allowedHosts: string[]; allowedLocalPorts: number[]; timeoutSeconds: number; studentHost: string }>(
    "/api/playground/config",
  );

  const set = (patch: Partial<RequestDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    setRunId((r) => r + 1);
    setFlow("loading");
    setError(null);
    try {
      const result = await api.timed<PlaygroundResponse>("POST", "/api/playground/send", {
        ...draft,
        collection,
      });
      setResponse(result.data);
      setClientMs(result.durationMs);
      setFlow(result.data.status < 400 ? "success" : "error");
      void history.reload();
    } catch (err) {
      setResponse(null);
      setError((err as ApiError).message);
      setClientMs((err as ApiError).durationMs);
      setFlow("error");
    }
  };

  const load = (entry: HistoryEntry) => {
    setDraft({
      method: entry.method,
      url: entry.url,
      params: entry.params,
      headers: entry.headers,
      body: entry.body,
      bearer: "",
    });
    setCollection(entry.collection);
    notify("info", "Requête chargée", "Les valeurs secrètes masquées (••••••) doivent être ressaisies.");
  };

  const patchEntry = async (entry: HistoryEntry, patch: Partial<HistoryEntry>) => {
    await api.patch(`/api/playground/history/${entry.id}`, patch);
    void history.reload();
  };

  const removeEntry = async (entry: HistoryEntry) => {
    await api.del(`/api/playground/history/${entry.id}`);
    void history.reload();
  };

  const code = codeLang === "curl" ? toCurl(draft) : toPython(draft);
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const visibleHistory = useMemo(() => {
    const all = history.data ?? [];
    if (sideTab === "favorites") return all.filter((e) => e.favorite);
    if (sideTab === "collections") return all.filter((e) => e.collection);
    return all;
  }, [history.data, sideTab]);

  const grouped = useMemo(() => {
    if (sideTab !== "collections") return null;
    const groups: Record<string, HistoryEntry[]> = {};
    for (const entry of visibleHistory) (groups[entry.collection] ??= []).push(entry);
    return groups;
  }, [visibleHistory, sideTab]);

  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)/.test(draft.url);
  let host = "";
  try {
    host = new URL(draft.url).host;
  } catch {
    host = "";
  }

  return (
    <>
      <PageHeader
        eyebrow={simple ? "Pratiquer" : "Développement"}
        title={simple ? "Tester une API" : "API Playground"}
        description={
          simple
            ? "Envoyez une vraie requête à une API et regardez ce qu'elle répond."
            : "Client HTTP intégré, façon Postman. Les requêtes partent du backend Flask, limitées à une liste blanche d'API pour éviter tout proxy ouvert (SSRF)."
        }
        actions={
          !simple && 
          <Button icon={Download} onClick={() => downloadUrl("/api/playground/export")}>
            Exporter les collections
          </Button>
        }
      />

      <PageHelp id="playground" title="Envoyer une requête à une API, en 3 gestes">
        <ol className="list-decimal space-y-0.5 pl-5">
          <li>
            Cliquez sur un exemple, comme <strong>CatFacts</strong> : la méthode et l'<Term>URL</Term> se remplissent.
          </li>
          <li>
            Cliquez sur <strong>Envoyer</strong>. <Term>GET</Term> veut dire « lire une information ».
          </li>
          <li>
            Lisez la <Term>réponse</Term> en bas : un <Term>code de statut</Term> (200 = OK) et des données en{" "}
            <Term>JSON</Term>. L'onglet « Code Python » montre comment faire la même chose avec <Term>requests</Term>.
          </li>
        </ol>
      </PageHelp>

      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-4">
          {/* Barre de requête */}
          <Card className="p-3">
            <form onSubmit={send} className="flex flex-wrap gap-2">
              <select
                value={draft.method}
                onChange={(e) => set({ method: e.target.value })}
                className="input h-10 w-28 font-mono font-semibold"
                aria-label="Méthode HTTP"
              >
                {METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <input
                value={draft.url}
                onChange={(e) => set({ url: e.target.value })}
                className="input h-10 min-w-60 flex-1 font-mono"
                placeholder="https://…"
                aria-label="URL"
                spellCheck={false}
              />
              <Button variant="primary" icon={Send} loading={flow === "loading"} type="submit" className="h-10 px-5">
                Envoyer
              </Button>
            </form>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="label-xs mr-1">Exemples</span>
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => {
                    // « Mon Flask » vise la machine de l'étudiant (127.0.0.1, ou l'hôte quand DEVLAB tourne dans Docker).
                    const url = preset.draft.url?.replace("127.0.0.1:5000", `${config.data?.studentHost ?? "127.0.0.1"}:5000`);
                    setDraft({ ...EMPTY, ...preset.draft, url: url ?? EMPTY.url, params: [], headers: [] });
                  }}
                  className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] text-muted transition-colors hover:border-faint hover:text-fg"
                >
                  {preset.label}
                </button>
              ))}
              {!simple && (
              <input
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                placeholder="Collection (optionnel)"
                className="input ml-auto h-7 w-44 py-0.5 text-xs"
                aria-label="Collection"
              />
              )}
              {guided && (
                <button
                  onClick={() => setAdvanced(!advanced)}
                  className="ml-auto text-[11px] text-muted underline-offset-2 hover:text-fg hover:underline"
                >
                  {advanced ? "Masquer les options avancées" : "Options avancées (headers, jeton, collections)"}
                </button>
              )}
            </div>
          </Card>

          {/* Onglets de la requête */}
          <Card>
            <div className="border-b border-line-soft px-3 py-2">
              <Tabs
                layoutId="req-tab"
                value={reqTab}
                onChange={setReqTab}
                tabs={
                  simple
                    ? [
                        { key: "params", label: "Paramètres", count: draft.params.filter((p) => p.key).length },
                        { key: "body", label: "Données envoyées" },
                        { key: "code", label: "Code Python / curl" },
                      ]
                    : [
                        { key: "params", label: "Params", count: draft.params.filter((p) => p.key).length },
                        { key: "headers", label: "Headers", count: draft.headers.filter((p) => p.key).length },
                        { key: "body", label: "Body" },
                        { key: "auth", label: "Auth" },
                        { key: "code", label: "Code" },
                      ]
                }
              />
            </div>
            <div className="p-4">
              {simple && (reqTab === "headers" || reqTab === "auth") && (
                <p className="text-sm text-faint">Option avancée masquée en mode guidé.</p>
              )}
              {reqTab === "params" && (
                <>
                  <KeyValueEditor items={draft.params} onChange={(params) => set({ params })} keyPlaceholder="paramètre" />
                  <p className="mt-3 truncate font-mono text-[11px] text-faint">→ {fullUrl(draft)}</p>
                </>
              )}
              {reqTab === "headers" && (
                <KeyValueEditor
                  items={draft.headers}
                  onChange={(headers: KeyValue[]) => set({ headers })}
                  keyPlaceholder="Accept"
                  valuePlaceholder="application/json"
                />
              )}
              {reqTab === "body" &&
                (draft.method === "GET" ? (
                  <p className="text-sm text-faint">Une requête GET n'a pas de corps : elle ne fait que lire une ressource.</p>
                ) : (
                  <textarea
                    value={draft.body}
                    onChange={(e) => set({ body: e.target.value })}
                    placeholder='{ "cle": "valeur" }'
                    spellCheck={false}
                    className="input h-40 resize-y font-mono text-xs"
                    aria-label="Corps JSON"
                  />
                ))}
              {reqTab === "auth" && (
                <div className="space-y-2">
                  <label className="block">
                    <span className="label-xs">Bearer token</span>
                    <input
                      type="password"
                      value={draft.bearer}
                      onChange={(e) => set({ bearer: e.target.value })}
                      className="input mt-1 font-mono"
                      autoComplete="off"
                      placeholder="Uniquement pour vos API de test"
                    />
                  </label>
                  <p className="flex items-start gap-1.5 text-xs text-faint">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
                    Le token est envoyé dans l'en-tête Authorization, jamais enregistré dans l'historique, et remplacé
                    par un marqueur dans le code généré.
                  </p>
                </div>
              )}
              {reqTab === "code" && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <Tabs
                      layoutId="code-lang"
                      value={codeLang}
                      onChange={setCodeLang}
                      tabs={[
                        { key: "curl", label: "curl" },
                        { key: "python", label: "Python (requests)" },
                      ]}
                    />
                    <Button size="sm" variant="ghost" icon={copied ? Check : Copy} onClick={() => copy(code)}>
                      Copier
                    </Button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-line bg-base p-3 font-mono text-[12.5px] leading-relaxed text-fg/90">
                    {code}
                  </pre>
                </div>
              )}
            </div>
          </Card>

          <RequestFlow
            state={flow}
            runId={runId}
            method={draft.method}
            status={response?.status}
            upstreamMs={response?.durationMs}
            totalMs={clientMs}
            nodes={[
              { label: "Navigateur", sub: "Playground", icon: Send },
              { label: "Flask", sub: "/api/playground/send", icon: ShieldCheck },
              { label: isLocal ? "Votre API" : "API externe", sub: host || "—", icon: Info },
            ]}
          />

          {/* Réponse */}
          {error && <ErrorBox message={error} />}
          <AnimatePresence>
            {response && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card>
                  <div className="flex flex-wrap items-center gap-3 border-b border-line-soft px-4 py-2.5">
                    <p className="text-sm font-medium">Réponse</p>
                    <StatusCode status={response.status} />
                    <span className="text-xs text-muted">{response.reason}</span>
                    <span className="num font-mono text-xs text-muted">{formatMs(response.durationMs)}</span>
                    <span className="num font-mono text-xs text-muted">{formatBytes(response.sizeBytes)}</span>
                    {response.truncated && <Badge tone="warn">tronquée à 2 Mo</Badge>}
                    {response.redirectLocation && <Badge tone="warn">redirection non suivie → {response.redirectLocation}</Badge>}
                    <div className="ml-auto">
                      <Tabs
                        layoutId="res-tab"
                        value={resTab}
                        onChange={setResTab}
                        tabs={[
                          { key: "pretty", label: response.isJson ? "JSON" : "Texte" },
                          { key: "raw", label: "Brut" },
                          { key: "headers", label: "Headers", count: Object.keys(response.headers).length },
                        ]}
                      />
                    </div>
                  </div>
                  <div className="p-4">
                    {resTab === "pretty" &&
                      (response.isJson ? (
                        <JsonView value={response.json} maxHeight="max-h-[520px]" />
                      ) : (
                        <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-base p-3 font-mono text-xs">
                          {response.body || "(corps vide)"}
                        </pre>
                      ))}
                    {resTab === "raw" && (
                      <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap break-all rounded-lg border border-line bg-base p-3 font-mono text-xs text-muted">
                        {response.body || "(corps vide)"}
                      </pre>
                    )}
                    {resTab === "headers" && (
                      <table className="w-full text-xs">
                        <tbody>
                          {Object.entries(response.headers).map(([key, value]) => (
                            <tr key={key} className="border-b border-line-soft last:border-0">
                              <td className="py-1.5 pr-4 align-top font-mono text-info">{key}</td>
                              <td className="break-all py-1.5 font-mono text-muted">{value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Historique */}
        <div className="space-y-4">
          <Card className="flex max-h-[720px] flex-col">
            <div className="border-b border-line-soft p-2">
              <Tabs
                layoutId="side-tab"
                value={sideTab}
                onChange={setSideTab}
                tabs={[
                  { key: "history", label: "Historique" },
                  { key: "favorites", label: "Favoris" },
                  ...(simple ? [] : [{ key: "collections" as const, label: "Collections" }]),
                ]}
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              {visibleHistory.length === 0 ? (
                <EmptyState
                  icon={History}
                  title="Rien ici pour l'instant"
                  description={
                    sideTab === "favorites"
                      ? "Cliquez sur l'étoile d'une requête."
                      : sideTab === "collections"
                        ? "Renseignez un nom de collection avant d'envoyer."
                        : "Vos requêtes envoyées apparaîtront ici."
                  }
                />
              ) : grouped ? (
                Object.entries(grouped).map(([name, entries]) => (
                  <div key={name}>
                    <p className="label-xs bg-surface/60 px-3 py-1.5">{name}</p>
                    {entries.map((entry) => (
                      <HistoryRow key={entry.id} entry={entry} onLoad={load} onPatch={patchEntry} onRemove={removeEntry} />
                    ))}
                  </div>
                ))
              ) : (
                visibleHistory.map((entry) => (
                  <HistoryRow key={entry.id} entry={entry} onLoad={load} onPatch={patchEntry} onRemove={removeEntry} />
                ))
              )}
            </div>
          </Card>

          {!simple && config.data && (
            <Card className="p-4">
              <p className="label-xs mb-2 flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-accent" /> Cibles autorisées
              </p>
              <div className="flex flex-wrap gap-1">
                {config.data.allowedHosts.map((h) => (
                  <Badge key={h} className="font-mono">
                    {h}
                  </Badge>
                ))}
                {config.data.allowedLocalPorts.map((p) => (
                  <Badge key={p} tone="info" className="font-mono">
                    localhost:{p}
                  </Badge>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-faint">
                Timeout {config.data.timeoutSeconds} s · redirections non suivies · modifiable via
                <code className="mx-1">PLAYGROUND_ALLOWED_HOSTS</code> dans .env
              </p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

function HistoryRow({
  entry,
  onLoad,
  onPatch,
  onRemove,
}: {
  entry: HistoryEntry;
  onLoad: (e: HistoryEntry) => void;
  onPatch: (e: HistoryEntry, patch: Partial<HistoryEntry>) => void;
  onRemove: (e: HistoryEntry) => void;
}) {
  let path = entry.url;
  try {
    const u = new URL(entry.url);
    path = u.host + u.pathname;
  } catch {
    /* URL invalide : on affiche telle quelle */
  }
  return (
    <div className="group flex items-center gap-2 border-b border-line-soft px-3 py-2 transition-colors hover:bg-surface/60">
      <button onClick={() => onLoad(entry)} className="flex min-w-0 flex-1 flex-col items-start text-left">
        <span className="flex w-full items-center gap-1.5">
          <MethodBadge method={entry.method} />
          <span className="truncate font-mono text-[11px]">{path}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[10px] text-faint">
          <span className={cn("font-mono", entry.statusCode && entry.statusCode >= 400 ? "text-danger" : "text-accent")}>
            {entry.statusCode ?? "—"}
          </span>
          {formatMs(entry.durationMs)} · {timeAgo(entry.createdAt)}
        </span>
      </button>
      <button
        onClick={() => onPatch(entry, { favorite: !entry.favorite })}
        className={cn("shrink-0", entry.favorite ? "text-warn" : "text-faint opacity-0 group-hover:opacity-100 hover:text-warn")}
        aria-label={entry.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
      >
        <Star className="size-3.5" fill={entry.favorite ? "currentColor" : "none"} />
      </button>
      <button
        onClick={() => onRemove(entry)}
        className="shrink-0 text-faint opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
        aria-label="Supprimer de l'historique"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}
