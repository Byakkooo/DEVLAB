import { AnimatePresence, motion } from "framer-motion";
import { Dices, Search, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Bar, BarChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { JsonView } from "../../../components/JsonView";
import { RequestFlow, type FlowState } from "../../../components/RequestFlow";
import { Badge, Button, Card, CardHeader, ErrorBox, MethodBadge, StatusCode, Tabs } from "../../../components/ui";
import { api, ApiError } from "../../../lib/api";
import { tooltipStyle, useThemeColors } from "../../../lib/theme";
import { formatMs } from "../../../lib/utils";

type Pokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  baseExperience: number | null;
  sprite: string | null;
  artwork: string | null;
  types: string[];
  abilities: string[];
  stats: { key: string; label: string; value: number }[];
  upstream: { method: string; url: string; status: number; elapsedMs: number };
};

const TYPE_COLORS: Record<string, string> = {
  fire: "#F97316", water: "#3B82F6", grass: "#22C55E", electric: "#EAB308", psychic: "#EC4899",
  ice: "#67E8F9", dragon: "#8B5CF6", dark: "#57534E", fairy: "#F9A8D4", normal: "#A8A29E",
  fighting: "#DC2626", flying: "#93C5FD", poison: "#A855F7", ground: "#D97706", rock: "#A16207",
  bug: "#84CC16", ghost: "#7C3AED", steel: "#94A3B8",
};

const SUGGESTIONS = ["pikachu", "bulbasaur", "charizard", "gengar", "lucario", "eevee", "snorlax", "mewtwo"];

/** Lab exercice 2 : recherche réelle dans la PokéAPI via la route Flask de référence. */
export function PokemonLab() {
  const [query, setQuery] = useState("pikachu");
  const [state, setState] = useState<FlowState>("idle");
  const [runId, setRunId] = useState(0);
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [meta, setMeta] = useState<{ status: number; durationMs: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chart, setChart] = useState<"radar" | "bars">("radar");
  const theme = useThemeColors();

  const search = async (name: string) => {
    const clean = name.trim().toLowerCase();
    if (!clean) return;
    setQuery(clean);
    setRunId((r) => r + 1);
    setState("loading");
    setError(null);
    try {
      const result = await api.timed<Pokemon>("GET", `/api/pokemon/${encodeURIComponent(clean)}`);
      setPokemon(result.data);
      setMeta({ status: result.status, durationMs: result.durationMs });
      setState("success");
    } catch (err) {
      const e = err as ApiError;
      setError(e.message);
      setMeta({ status: e.status, durationMs: e.durationMs });
      setState("error");
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void search(query);
  };

  const total = pokemon?.stats.reduce((sum, s) => sum + s.value, 0) ?? 0;
  const accent = pokemon ? (TYPE_COLORS[pokemon.types[0]] ?? "#00E5A0") : "#00E5A0";

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Lab · PokéAPI" icon={Sparkles} subtitle="Requête réelle : navigateur → Flask (/api/pokemon/<nom>) → pokeapi.co" />
        <div className="space-y-4 p-5">
          <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
            <div className="relative min-w-60 flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nom ou numéro (ex. pikachu, 25)"
                className="input pl-9 font-mono"
                aria-label="Nom du Pokémon"
              />
            </div>
            <Button variant="primary" icon={Search} loading={state === "loading"} type="submit">
              Rechercher
            </Button>
            <Button
              type="button"
              icon={Dices}
              onClick={() => void search(String(1 + Math.floor(Math.random() * 1025)))}
              title="Pokémon aléatoire (numéro 1 à 1025)"
            >
              Aléatoire
            </Button>
          </form>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((name) => (
              <button
                key={name}
                onClick={() => void search(name)}
                className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-muted transition-colors hover:border-faint hover:text-fg"
              >
                {name}
              </button>
            ))}
            <button
              onClick={() => void search("pokemon-inexistant")}
              className="rounded-md border border-danger/30 px-2 py-0.5 font-mono text-[11px] text-danger/80 transition-colors hover:bg-danger/10"
              title="Tester le cas d'erreur 404"
            >
              pokemon-inexistant (404)
            </button>
          </div>
          <RequestFlow
            state={state}
            runId={runId}
            compact
            status={pokemon?.upstream.status ?? meta?.status}
            upstreamMs={pokemon?.upstream.elapsedMs}
            totalMs={meta?.durationMs}
          />
          {meta && (
            <div className="flex items-center gap-2 font-mono text-xs text-muted">
              <MethodBadge method="GET" />
              <span className="truncate">/api/pokemon/{query}</span>
              <StatusCode status={meta.status || null} />
              <span>{formatMs(meta.durationMs)}</span>
            </div>
          )}
          {error && <ErrorBox message={error} />}
        </div>
      </Card>

      <AnimatePresence mode="wait">
        {pokemon && state !== "error" && (
          <motion.div
            key={pokemon.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid gap-5 lg:grid-cols-[320px_1fr_1fr]"
          >
            <Card className="relative overflow-hidden p-5 text-center">
              <div
                className="absolute inset-x-0 top-0 h-40 opacity-25"
                style={{ background: `radial-gradient(circle at 50% 30%, ${accent}, transparent 70%)` }}
                aria-hidden
              />
              <p className="relative font-mono text-xs text-faint">#{String(pokemon.id).padStart(4, "0")}</p>
              {(pokemon.artwork ?? pokemon.sprite) && (
                <motion.img
                  src={pokemon.artwork ?? pokemon.sprite ?? undefined}
                  alt={`Illustration de ${pokemon.name}`}
                  className="relative mx-auto h-44 w-44 object-contain drop-shadow-2xl"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                />
              )}
              <h3 className="relative mt-2 text-xl font-semibold capitalize">{pokemon.name}</h3>
              <div className="relative mt-2 flex justify-center gap-1.5">
                {pokemon.types.map((type) => (
                  <span
                    key={type}
                    className="rounded-md px-2 py-0.5 text-xs font-medium capitalize"
                    style={{ background: `${TYPE_COLORS[type] ?? "#64748B"}26`, color: TYPE_COLORS[type] ?? "#94A3B8" }}
                  >
                    {type}
                  </span>
                ))}
              </div>
              <dl className="relative mt-4 grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-lg bg-surface py-2">
                  <dt className="text-faint">Taille</dt>
                  <dd className="num font-mono">{pokemon.height / 10} m</dd>
                </div>
                <div className="rounded-lg bg-surface py-2">
                  <dt className="text-faint">Poids</dt>
                  <dd className="num font-mono">{pokemon.weight / 10} kg</dd>
                </div>
                <div className="rounded-lg bg-surface py-2">
                  <dt className="text-faint">XP base</dt>
                  <dd className="num font-mono">{pokemon.baseExperience ?? "—"}</dd>
                </div>
              </dl>
              <div className="relative mt-3 flex flex-wrap justify-center gap-1">
                {pokemon.abilities.map((a) => (
                  <Badge key={a}>{a}</Badge>
                ))}
              </div>
              {pokemon.sprite && (
                <p className="relative mt-3 flex items-center justify-center gap-2 text-[11px] text-faint">
                  <img src={pokemon.sprite} alt="" className="size-8 [image-rendering:pixelated]" />
                  sprite <code>front_default</code>
                </p>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between border-b border-line-soft px-4 py-2">
                <p className="text-sm font-medium">
                  Statistiques <span className="num font-mono text-xs text-faint">· total {total}</span>
                </p>
                <Tabs
                  layoutId="poke-chart"
                  className="shrink-0"
                  value={chart}
                  onChange={setChart}
                  tabs={[
                    { key: "radar", label: "Radar" },
                    { key: "bars", label: "Barres" },
                  ]}
                />
              </div>
              <div className="h-72 p-3">
                <ResponsiveContainer width="100%" height="100%">
                  {chart === "radar" ? (
                    <RadarChart data={pokemon.stats} outerRadius="72%">
                      <PolarGrid stroke={theme.line} />
                      <PolarAngleAxis dataKey="label" tick={{ fill: theme.muted, fontSize: 11 }} />
                      <Radar dataKey="value" stroke={accent} fill={accent} fillOpacity={0.3} isAnimationActive />
                      <Tooltip contentStyle={tooltipStyle(theme)} />
                    </RadarChart>
                  ) : (
                    <BarChart data={pokemon.stats} layout="vertical" margin={{ left: 20, right: 16 }}>
                      <XAxis type="number" domain={[0, 255]} tick={{ fill: theme.faint, fontSize: 11 }} stroke={theme.line} />
                      <YAxis type="category" dataKey="label" tick={{ fill: theme.muted, fontSize: 11 }} width={90} stroke={theme.line} />
                      <Tooltip cursor={{ fill: theme.surface }} contentStyle={tooltipStyle(theme)} />
                      <Bar dataKey="value" fill={accent} radius={[0, 4, 4, 0]} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1 border-t border-line-soft px-4 py-3 text-xs">
                {pokemon.stats.map((s) => (
                  <li key={s.key} className="flex justify-between">
                    <span className="text-muted">{s.label}</span>
                    <span className="num font-mono">{s.value}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="flex flex-col">
              <div className="border-b border-line-soft px-4 py-2.5">
                <p className="text-sm font-medium">JSON renvoyé par Flask</p>
                <p className="truncate font-mono text-[11px] text-faint">source : GET {pokemon.upstream.url}</p>
              </div>
              <div className="flex-1 p-3">
                <JsonView value={pokemon} maxHeight="max-h-[380px]" />
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
