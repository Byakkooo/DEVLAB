import { AnimatePresence, motion } from "framer-motion";
import { Eye, KeyRound, Lightbulb, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Markdown } from "../../../components/Markdown";
import { Button, Card, EmptyState } from "../../../components/ui";
import { useToast } from "../../../context/Toast";
import { api } from "../../../lib/api";
import type { ExerciseDetail } from "../../../lib/types";

const LEVELS = ["Orientation générale", "Méthode à utiliser", "Exemple de syntaxe", "Pseudocode"];

export function HintsTab({
  exercise,
  onChange,
}: {
  exercise: ExerciseDetail;
  onChange: (patch: Partial<ExerciseDetail>) => void;
}) {
  const notify = useToast();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (exercise.hintsTotal === 0 && !exercise.hasSolution) {
    return (
      <Card>
        <EmptyState icon={Lightbulb} title="Indices prévus avec le lab" description={`Phase ${exercise.phase} de la roadmap.`} />
      </Card>
    );
  }

  const revealHint = async () => {
    setLoading(true);
    try {
      const { hints } = await api.post<{ hints: string[] }>(`/api/exercises/${exercise.slug}/hints/reveal`);
      onChange({ hints });
    } catch (err) {
      notify("error", "Indice indisponible", err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  const revealSolution = async () => {
    const { solution } = await api.post<{ solution: string }>(`/api/exercises/${exercise.slug}/solution/reveal`, {
      confirm: true,
    });
    setConfirming(false);
    onChange({ solution });
  };

  const next = exercise.hints.length;

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <p className="text-sm text-muted">
        Débloquez les indices un par un, seulement quand vous êtes bloqué. Chaque consultation est notée dans votre
        journal — ce n'est pas une pénalité, c'est un repère honnête pour vous-même.
      </p>

      {Array.from({ length: exercise.hintsTotal }, (_, index) => {
        const hint = exercise.hints[index];
        return (
          <Card key={index} className={hint ? "" : "opacity-70"}>
            <div className="flex items-center gap-3 px-5 py-3">
              <span className="grid size-7 place-items-center rounded-lg border border-line bg-surface font-mono text-xs">
                {index + 1}
              </span>
              <p className="text-sm font-medium">
                Indice {index + 1} <span className="font-normal text-muted">· {LEVELS[index] ?? "Indice"}</span>
              </p>
              {!hint && <Lock className="ml-auto size-4 text-faint" />}
            </div>
            <AnimatePresence>
              {hint && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="overflow-hidden border-t border-line-soft"
                >
                  <div className="px-5 py-4">
                    <Markdown>{hint}</Markdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!hint && index === next && (
              <div className="border-t border-line-soft px-5 py-3">
                <Button size="sm" icon={Eye} loading={loading} onClick={revealHint}>
                  Afficher l'indice {index + 1}
                </Button>
              </div>
            )}
          </Card>
        );
      })}

      {exercise.hasSolution && (
        <Card className="border-warn/30">
          <div className="flex items-center gap-3 px-5 py-3">
            <KeyRound className="size-4 text-warn" />
            <p className="text-sm font-medium">Solution complète</p>
          </div>
          <div className="border-t border-line-soft px-5 py-4">
            {exercise.solution ? (
              <Markdown>{exercise.solution}</Markdown>
            ) : confirming ? (
              <div className="space-y-3">
                <p className="flex items-start gap-2 text-sm text-warn">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  Lire la solution avant d'avoir essayé réduit fortement ce que vous retenez. Avez-vous consulté les{" "}
                  {exercise.hintsTotal} indices et tenté une version par vous-même ?
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="danger" onClick={revealSolution}>
                    Oui, afficher la solution
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                    Je réessaie d'abord
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="sm" variant="ghost" icon={Lock} onClick={() => setConfirming(true)}>
                Demander la solution…
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
