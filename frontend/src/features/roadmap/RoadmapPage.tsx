import { motion } from "framer-motion";
import { CircleCheck, CircleDashed, LoaderCircle } from "lucide-react";
import { Badge, Card, ErrorBox, PageHeader, ProgressBar, Skeleton, stagger } from "../../components/ui";
import type { RoadmapPhase } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn } from "../../lib/utils";

export default function RoadmapPage() {
  const { data, error, loading, reload } = useApi<RoadmapPhase[]>("/api/roadmap");
  const all = data?.flatMap((p) => p.items) ?? [];
  const done = all.filter((i) => i.status === "done").length;

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Roadmap de DEVLAB"
        description="État réel du développement de la plateforme, phase par phase (synchronisé avec ROADMAP.md)."
        actions={
          data && (
            <div className="w-56">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-muted">Avancement global</span>
                <span className="num font-mono">
                  {done}/{all.length}
                </span>
              </div>
              <ProgressBar value={(100 * done) / Math.max(all.length, 1)} />
            </div>
          )
        }
      />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Skeleton className="h-96" />}
      {data && (
        <motion.ol variants={stagger.container} initial="hidden" animate="show" className="relative space-y-4 pl-8">
          <span className="absolute bottom-4 left-[11px] top-4 w-px bg-line" aria-hidden />
          {data.map((phase) => {
            const phaseDone = phase.items.filter((i) => i.status === "done").length;
            const complete = phaseDone === phase.items.length;
            const started = phaseDone > 0;
            return (
              <motion.li key={phase.phase} variants={stagger.item} className="relative">
                <span
                  className={cn(
                    "absolute -left-8 top-5 grid size-6 place-items-center rounded-full border-2 bg-base",
                    complete ? "border-accent" : started ? "border-info" : "border-line",
                  )}
                >
                  {complete ? (
                    <CircleCheck className="size-3.5 text-accent" />
                  ) : started ? (
                    <LoaderCircle className="size-3.5 text-info" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-line" />
                  )}
                </span>
                <Card className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-faint">PHASE {phase.phase}</span>
                      <h2 className="font-semibold">{phase.title}</h2>
                    </div>
                    <Badge tone={complete ? "accent" : started ? "info" : "neutral"}>
                      {complete ? "Terminée" : started ? "En cours" : "Prévue"} · {phaseDone}/{phase.items.length}
                    </Badge>
                  </div>
                  <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {phase.items.map((item) => (
                      <li key={item.label} className="flex items-center gap-2 text-sm">
                        {item.status === "done" ? (
                          <CircleCheck className="size-4 shrink-0 text-accent" />
                        ) : (
                          <CircleDashed className="size-4 shrink-0 text-faint" />
                        )}
                        <span className={item.status === "done" ? "text-fg/90" : "text-muted"}>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.li>
            );
          })}
        </motion.ol>
      )}
    </>
  );
}
