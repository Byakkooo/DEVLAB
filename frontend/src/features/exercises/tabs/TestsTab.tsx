import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, CircleX, FlaskConical, History, Info, Play, Server } from "lucide-react";
import { useState } from "react";
import { InkMark } from "../../../components/InkMark";
import { Badge, Button, Card, CardHeader, EmptyState, ErrorBox } from "../../../components/ui";
import { Link } from "react-router-dom";
import { useToast } from "../../../context/Toast";
import { api } from "../../../lib/api";
import type { CheckResult, ExerciseDetail, TestRun } from "../../../lib/types";
import { useApi } from "../../../lib/useApi";
import { formatMs, timeAgo } from "../../../lib/utils";

/** Plan de test lisible : ce que vérifie chaque contrôle, cas valides et invalides. */
const TEST_PLANS: Record<string, { valid: string[]; invalid: string[] }> = {
  catfacts: {
    valid: ["GET sur votre route → code 200", "JSON contenant une clé « fact » non vide", "Réponse en moins de 3 s"],
    invalid: [
      "API externe injoignable → votre route doit répondre proprement (testez en coupant le Wi-Fi)",
      "Réponse HTML : l'anecdote ne peut pas être isolée automatiquement → vérification manuelle",
    ],
  },
  pokeapi: {
    valid: ["« pikachu » → code 200 et nom présent", "URL de sprite PokéAPI présente dans la réponse"],
    invalid: ["« pokemon-inexistant-devlab » → code 4xx (idéalement 404) ou message d'erreur, jamais 500"],
  },
  "flask-routes": {
    valid: ["<base>/catfact → 200", "<base>/pokemon/pikachu → 200"],
    invalid: ["Chemin absent ou serveur arrêté → contrôle en échec avec le message de connexion"],
  },
  readme: {
    valid: ["Les 9 sections du brouillon README de DEVLAB sont remplies"],
    invalid: ["Section vide → listée dans le détail du contrôle"],
  },
  "bdd-premiere-route": {
    valid: ["GET /api/pokemon → 200 et un objet ou une liste JSON non vide", "Bonus : une liste d'au moins deux Pokémon"],
    invalid: ["Texte ou HTML au lieu de JSON → utilisez jsonify()", "Serveur arrêté → message de connexion"],
  },
  "sql-flask": {
    valid: ["GET /api/jeux → 200 et une liste JSON", "Chaque jeu est un objet avec un titre"],
    invalid: ["Liste de tuples sans noms de colonnes → utilisez sqlite3.Row puis dict()", "Liste vide → ajoutez des jeux (S2)"],
  },
  "sql-recherche": {
    valid: ["?genre=RPG → uniquement des RPG", "?note_min=90 → uniquement des notes ≥ 90"],
    invalid: ["Filtre ignoré → des jeux non conformes apparaissent", "Aucun jeu correspondant → ajoutez-en un pour pouvoir vérifier"],
  },
};

export function TestsTab({ exercise, onValidated }: { exercise: ExerciseDetail; onValidated: () => void }) {
  const notify = useToast();
  const config = exercise.checks;
  const plan = TEST_PLANS[exercise.slug];
  const [target, setTarget] = useState(config?.defaultTarget ?? "");
  const [catPath, setCatPath] = useState("/catfact");
  const [pokePath, setPokePath] = useState("/pokemon/pikachu");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<{ reference: boolean; results: CheckResult[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const runs = useApi<TestRun[]>(`/api/exercises/${exercise.slug}/runs`);

  if (!plan) {
    const inLab = exercise.lab === "sql" || exercise.lab === "quiz";
    return (
      <div className="space-y-8">
        <EmptyState
          title={
            inLab
              ? "Ici, les vérifications se font dans le laboratoire."
              : exercise.lab === "code"
                ? "Cet exercice se vérifie à la main."
                : "Contrôles automatiques prévus avec le laboratoire."
          }
          description={
            inLab
              ? "Ouvrez l'étape « Essayer » : chaque réponse est corrigée automatiquement et coche l'étape correspondante."
              : exercise.lab === "code"
                ? "Testez vos routes avec le testeur d'API, puis cochez vos étapes dans « Valider »."
                : `Phase ${exercise.phase}. En attendant, testez votre API avec le testeur d'API.`
          }
        />
        {runs.data && runs.data.length > 0 && (
          <section>
            <p className="label-xs mb-3">Historique des vérifications</p>
            <ul className="border-t border-line">
              {runs.data.map((run) => (
                <li key={run.id} className="flex items-start gap-2.5 border-b border-line-soft py-2.5" title={run.detail}>
                  {run.passed ? <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-accent" /> : <CircleX className="mt-0.5 size-3.5 shrink-0 text-warn" />}
                  <span className="min-w-0 flex-1 text-[13px]">{run.label}</span>
                  <span className="shrink-0 text-[11px] text-faint">{timeAgo(run.createdAt)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  const run = async (reference: boolean) => {
    setRunning(true);
    setError(null);
    setResults(null);
    const isFlask = exercise.slug === "flask-routes";
    try {
      const result = await api.post<{ reference: boolean; validatedItems: string[]; results: CheckResult[] }>(
        `/api/exercises/${exercise.slug}/checks`,
        {
          target: reference ? config?.referenceTarget : target,
          catPath: isFlask ? (reference ? "/catfacts/fact" : catPath) : undefined,
          pokePath: isFlask ? (reference ? "/pokemon/pikachu" : pokePath) : undefined,
        },
      );
      setResults(result);
      const passed = result.results.filter((r) => r.passed).length;
      notify(
        passed === result.results.length ? "success" : "info",
        `${passed}/${result.results.length} contrôles réussis`,
        result.validatedItems.length > 0
          ? `${result.validatedItems.length} étape(s) validée(s) automatiquement dans la checklist.`
          : reference
            ? "Cible de référence : la checklist n'est pas modifiée."
            : undefined,
      );
      if (result.validatedItems.length > 0) onValidated();
      void runs.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <Card>
          <CardHeader title="Lancer les contrôles" icon={Play} subtitle="Requêtes HTTP réelles vers votre API locale" />
          <div className="space-y-3 p-5">
            {config && (
              <>
                <label className="block">
                  <span className="label-xs">Cible</span>
                  <input value={target} onChange={(e) => setTarget(e.target.value)} className="input mt-1 font-mono" />
                  <span className="mt-1 block text-xs text-faint">{config.targetHelp}</span>
                </label>
                {exercise.slug === "flask-routes" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label>
                      <span className="label-xs">Chemin CatFacts</span>
                      <input value={catPath} onChange={(e) => setCatPath(e.target.value)} className="input mt-1 font-mono" />
                    </label>
                    <label>
                      <span className="label-xs">Chemin PokéAPI</span>
                      <input value={pokePath} onChange={(e) => setPokePath(e.target.value)} className="input mt-1 font-mono" />
                    </label>
                  </div>
                )}
              </>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="primary" icon={FlaskConical} loading={running} onClick={() => run(false)}>
                {config ? "Tester mon API" : "Lancer le contrôle"}
              </Button>
              {config?.referenceTarget && (
                <Button icon={Server} disabled={running} onClick={() => run(true)}>
                  Tester la référence DEVLAB
                </Button>
              )}
            </div>
            {config && (
              <p className="flex items-start gap-2 text-xs text-faint">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Lancez d'abord votre portfolio Flask (port 5000 par défaut). Les contrôles sur la référence DEVLAB servent
                à comparer : ils sont enregistrés mais ne valident jamais votre checklist.
              </p>
            )}
          </div>
        </Card>

        {error && <ErrorBox message={error} />}

        <AnimatePresence>
          {results && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <section className="border-t border-fg pt-5" aria-live="polite">
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h3 className="serif text-[24px]">
                    {results.results.every((r) => r.passed)
                      ? "Tout fonctionne."
                      : results.results.some((r) => r.passed)
                        ? "Presque — il reste à corriger."
                        : "Pas encore. Lisons ce qui bloque."}
                  </h3>
                  {results.reference ? <Badge tone="warn">Référence DEVLAB</Badge> : <Badge tone="info">Votre API</Badge>}
                </div>
                <ul>
                  {results.results.map((result, i) => (
                    <motion.li
                      key={result.key}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.12, duration: 0.35 }}
                      className="grid grid-cols-[1.75rem_1fr_auto] gap-3 border-b border-line-soft py-4"
                    >
                      <InkMark kind={result.passed ? "check" : "retry"} delay={i * 0.12 + 0.1} className="mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium">{result.label}</p>
                        <p className="mt-1 text-[14px] leading-relaxed text-muted">{result.detail}</p>
                        {!result.passed && (
                          <p className="mt-2 text-[13px] text-fg/80">
                            Ce n'est pas une faute : c'est l'information qui vous manquait.{" "}
                            <Link to={`?tab=indices`} replace className="text-info underline underline-offset-2">
                              Voir les indices
                            </Link>
                          </p>
                        )}
                        <p className="mt-1.5 truncate font-mono text-[11px] text-faint">{result.target}</p>
                      </div>
                      {result.durationMs > 0 && (
                        <span className="num font-mono text-[11px] text-faint">{formatMs(result.durationMs)}</span>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-5">
        <Card>
          <CardHeader title="Plan de test" icon={Info} />
          <div className="space-y-4 p-5 text-sm">
            <div>
              <p className="label-xs mb-2 text-accent">Cas valides</p>
              <ul className="space-y-1.5">
                {plan.valid.map((c) => (
                  <li key={c} className="flex gap-2 text-fg/90">
                    <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label-xs mb-2 text-danger">Cas invalides</p>
              <ul className="space-y-1.5">
                {plan.invalid.map((c) => (
                  <li key={c} className="flex gap-2 text-fg/90">
                    <CircleX className="mt-0.5 size-3.5 shrink-0 text-danger" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Historique" icon={History} subtitle="50 derniers contrôles" />
          {!runs.data || runs.data.length === 0 ? (
            <EmptyState icon={History} title="Aucun contrôle exécuté" />
          ) : (
            <ul className="max-h-96 divide-y divide-line-soft overflow-y-auto">
              {runs.data.map((run) => (
                <li key={run.id} className="flex items-start gap-2.5 px-4 py-2.5" title={run.detail}>
                  {run.passed ? <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-accent" /> : <CircleX className="mt-0.5 size-3.5 shrink-0 text-danger" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs">{run.label}</p>
                    <p className="truncate font-mono text-[10px] text-faint">{run.target}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-faint">{timeAgo(run.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
