import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardList,
  CodeXml,
  FlaskConical,
  Lightbulb,
  ListChecks,
  NotebookPen,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Badge, Button, ErrorBox, ProgressBar, Skeleton, Tabs } from "../../components/ui";
import { usePreferences } from "../../context/Preferences";
import type { ExerciseDetail } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { Difficulty } from "./ExercisesPage";
import { DocumentationTab } from "./tabs/DocumentationTab";
import { HintsTab } from "./tabs/HintsTab";
import { InstructionsTab } from "./tabs/InstructionsTab";
import { TestsTab } from "./tabs/TestsTab";
import { UnderstandTab } from "./tabs/UnderstandTab";
import { ValidationTab } from "./tabs/ValidationTab";
import { WorkspaceTab } from "./tabs/WorkspaceTab";

const TABS = [
  { key: "consignes", label: "Consignes", icon: ClipboardList },
  { key: "comprendre", label: "Comprendre", icon: BookOpen },
  { key: "workspace", label: "Workspace", icon: CodeXml },
  { key: "tests", label: "Tests", icon: FlaskConical },
  { key: "indices", label: "Indices", icon: Lightbulb },
  { key: "documentation", label: "Documentation", icon: NotebookPen },
  { key: "validation", label: "Validation", icon: ListChecks },
] as const;

type TabKey = (typeof TABS)[number]["key"];

/**
 * Mode guidé : les onglets deviennent un parcours numéroté, dans l'ordre où on les utilise,
 * avec une phrase d'explication et un bouton « Étape suivante ». Indices et notes restent à côté.
 */
const GUIDED_STEPS: { key: TabKey; label: string; help: string }[] = [
  { key: "consignes", label: "1. Consigne", help: "Lisez ce que le professeur demande. Pas besoin de tout comprendre tout de suite : l'étape suivante explique les mots nouveaux." },
  { key: "comprendre", label: "2. Comprendre", help: "Les notions nécessaires, expliquées simplement avec des exemples. Prenez le temps de les lire avant d'écrire du code." },
  { key: "workspace", label: "3. Essayer", help: "Manipulez l'exemple qui fonctionne (bouton, résultat, JSON), puis écrivez votre propre code dans l'éditeur en suivant les TODO." },
  { key: "tests", label: "4. Tester", help: "Lancez votre portfolio, puis cliquez sur « Tester mon API » : DEVLAB vérifie automatiquement que votre code marche." },
  { key: "validation", label: "5. Valider", help: "Cochez ce que vous avez réellement fait. Quand tout est coché, l'exercice est terminé." },
];
const GUIDED_EXTRA: { key: TabKey; label: string; help: string }[] = [
  { key: "indices", label: "Besoin d'aide ?", help: "Bloqué ? Débloquez les indices un par un. C'est normal d'en avoir besoin." },
  { key: "documentation", label: "Mes notes", help: "Notez ce que vous avez compris et les erreurs rencontrées : ça servira pour le README et l'oral." },
];

export default function ExerciseDetailPage() {
  const { slug = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.some((t) => t.key === params.get("tab")) ? params.get("tab") : "consignes") as TabKey;
  const { data, error, loading, reload, setData } = useApi<ExerciseDetail>(`/api/exercises/${slug}`);
  const [, setTick] = useState(0);
  const { guided } = usePreferences();

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (loading && !data)
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-96" />
      </div>
    );
  if (!data) return null;

  const status = data.progress.status;
  const guidedAll = [...GUIDED_STEPS, ...GUIDED_EXTRA];
  const guidedCurrent = guidedAll.find((s) => s.key === tab);
  const stepIndex = GUIDED_STEPS.findIndex((s) => s.key === tab);
  const nextStep = stepIndex >= 0 ? GUIDED_STEPS[stepIndex + 1] : undefined;
  const goTo = (key: TabKey) => {
    setParams({ tab: key }, { replace: true });
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const guidedTabs = guidedAll.map((s) => {
    const icon = TABS.find((t) => t.key === s.key)!.icon;
    return { key: s.key, label: s.label, icon };
  });
  const expertTabs = TABS.map((t) =>
    t.key === "validation" ? { ...t, count: data.progress.checked } : t.key === "indices" ? { ...t, count: data.hints.length } : t,
  );

  return (
    <div>
      <Link to="/exercises" className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Tous les exercices
      </Link>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-faint">EXERCICE {String(data.number).padStart(2, "0")}</span>
            <Difficulty level={data.difficulty} />
            {!data.labAvailable && <Badge tone="warn">Lab prévu en phase {data.phase}</Badge>}
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">{data.title}</h1>
          <p className="mt-1 text-sm text-muted">{data.subtitle}</p>
        </div>
        <div className="w-64">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-muted">
              {status === "done" ? "Terminé" : status === "in_progress" ? "En cours" : "À faire"}
            </span>
            <span className="num font-mono">
              {data.progress.checked}/{data.progress.total}
              {data.progress.auto > 0 && <span className="text-accent"> · {data.progress.auto} auto</span>}
            </span>
          </div>
          <ProgressBar value={data.progress.percent} tone={status === "done" ? "accent" : "info"} height="h-2" />
        </div>
      </div>

      <div className="sticky top-0 z-30 -mx-1 mb-5 border-b border-line-soft bg-base/90 px-1 pb-2 pt-1 backdrop-blur">
        <Tabs
          tabs={guided ? guidedTabs : expertTabs}
          value={tab}
          onChange={(key) => setParams({ tab: key }, { replace: true })}
          layoutId="exercise-tab"
        />
      </div>

      {guided && guidedCurrent && (
        <p className="-mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-muted">{guidedCurrent.help}</p>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
        >
          {tab === "consignes" && <InstructionsTab exercise={data} />}
          {tab === "comprendre" && <UnderstandTab exercise={data} />}
          {tab === "workspace" && <WorkspaceTab exercise={data} />}
          {tab === "tests" && <TestsTab exercise={data} onValidated={reload} />}
          {tab === "indices" && (
            <HintsTab
              exercise={data}
              onChange={(patch) => {
                setData({ ...data, ...patch });
                setTick((t) => t + 1);
              }}
            />
          )}
          {tab === "documentation" && <DocumentationTab exercise={data} />}
          {tab === "validation" && <ValidationTab exercise={data} onChange={reload} />}
        </motion.div>
      </AnimatePresence>

      {guided && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
          {tab !== "indices" ? (
            <button onClick={() => goTo("indices")} className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
              Je suis bloqué → voir les indices
            </button>
          ) : (
            <span />
          )}
          {nextStep ? (
            <Button variant="primary" icon={ArrowRight} onClick={() => goTo(nextStep.key)}>
              Étape suivante : {nextStep.label.replace(/^\d\. /, "")}
            </Button>
          ) : stepIndex === GUIDED_STEPS.length - 1 ? (
            <Link to="/exercises">
              <Button icon={ArrowRight}>Retour aux exercices</Button>
            </Link>
          ) : (
            <Button icon={ArrowRight} onClick={() => goTo("workspace")}>
              Reprendre : 3. Essayer
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
