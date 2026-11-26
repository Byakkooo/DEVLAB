import { ArrowRight, BookOpen, Boxes, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge, Button, Card, PageHeader, ProgressBar, Skeleton } from "../../components/ui";
import type { ProgressSummary } from "../../lib/types";
import { useApi } from "../../lib/useApi";

export default function ModulesPage() {
  const { data } = useApi<ProgressSummary>("/api/progress");
  const percent = data ? Math.round(data.exercises.reduce((s, e) => s + e.percent, 0) / data.exercises.length) : 0;

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Mes modules"
        description="Modules de l'UE DevSecOps. DEVLAB est conçu pour accueillir les prochains modules au fil de l'année."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="relative overflow-hidden p-6">
          <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
          <div className="relative">
            <div className="flex items-start justify-between">
              <div className="grid size-11 place-items-center rounded-xl border border-accent/30 bg-accent/10">
                <Boxes className="size-5 text-accent" />
              </div>
              <Badge tone="accent">Module en cours</Badge>
            </div>
            <h2 className="mt-4 text-lg font-semibold">API (+ Git)</h2>
            <p className="mt-1 text-sm text-muted">
              Support « 3 - API » — Yamine BAGHDADI. Définition d'une API, types d'API, requests, venv, Git, puis 9
              exercices : de CatFacts à votre propre API sécurisée.
            </p>
            <div className="mt-5">
              {data ? (
                <>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-muted">
                      {data.done} / {data.total} exercices terminés
                    </span>
                    <span className="num font-mono">{percent}%</span>
                  </div>
                  <ProgressBar value={percent} height="h-2" />
                </>
              ) : (
                <Skeleton className="h-6" />
              )}
            </div>
            <div className="mt-5 flex gap-2">
              <Link to="/exercises">
                <Button variant="primary" icon={ArrowRight}>
                  Voir les exercices
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-center border-dashed p-6">
          <div className="flex items-center gap-3 text-muted">
            <Lock className="size-5" />
            <div>
              <p className="text-sm font-medium text-fg">Modules suivants</p>
              <p className="mt-0.5 text-sm">
                Ils seront ajoutés quand les supports de cours seront disponibles (contenu dans
                <code className="mx-1 rounded bg-surface px-1 font-mono text-xs">backend/app/content/</code>).
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-faint">
            <BookOpen className="size-3.5" /> Projet fil rouge : rubrique dédiée prévue en phase 6.
          </div>
        </Card>
      </div>
    </>
  );
}
