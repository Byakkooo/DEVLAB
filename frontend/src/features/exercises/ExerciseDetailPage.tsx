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
import { Badge, Button, ErrorBox, ProgressBar, RevealText, Skeleton, Tabs } from "../../components/ui";
import { usePreferences } from "../../context/Preferences";
import type { ExerciseDetail } from "../../lib/types";
import { MODULE_CODES } from "../../lib/modules";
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

/** Aides propres à certains laboratoires (quiz, SQL, travail dans son propre projet). */
function labHelp(tab: TabKey, lab: ExerciseDetail["lab"]): string | null {
  if (tab === "workspace" && lab === "sql")
    return "Écrivez vos requêtes dans le laboratoire : SQLite tourne dans votre navigateur, et chaque réponse est corrigée automatiquement.";
  if (tab === "workspace" && lab === "quiz") return "Répondez aux questions du professeur, puis validez : chaque réponse est expliquée.";
  if (tab === "workspace" && lab === "code") return "Cet exercice se fait dans votre propre projet Flask. Lisez les indications, puis codez sur votre machine.";
  if (tab === "tests" && (lab === "sql" || lab === "quiz"))
    return "Ici, tout se vérifie directement à l'étape « Essayer ». Vous retrouverez l'historique de vos vérifications ci-dessous.";
  return null;
}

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
      <Link to={`/exercises?module=${data.module}`} className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-faint hover:text-fg">
        <ArrowLeft className="size-3.5" aria-hidden /> Exercices
      </Link>

      <header className="mb-8 grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="min-w-0 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-[12px] text-signal">
              {MODULE_CODES[data.module]} · EX—{data.code}
            </span>
            <Difficulty level={data.difficulty} />
            {!data.labAvailable && <Badge tone="warn">Laboratoire prévu en phase {data.phase}</Badge>}
          </div>
          <RevealText as="h1" text={data.title} className="display mt-3 block text-[44px] sm:text-[60px]" />
          <p className="mt-3 text-[17px] text-muted">{data.subtitle}</p>
        </div>
        <div className="lg:col-span-4">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
              {status === "done" ? "Terminé" : status === "in_progress" ? "En cours" : "À faire"}
            </span>
            <span className="num font-mono text-[12px]">
              {data.progress.checked}/{data.progress.total} étapes
              {data.progress.auto > 0 && <span className="text-accent"> · {data.progress.auto} par test</span>}
            </span>
          </div>
          <ProgressBar value={data.progress.percent} tone={status === "done" ? "accent" : "signal"} label="Progression de l'exercice" />
        </div>
      </header>

      <div className="sticky top-0 z-30 mb-8 border-b border-line bg-base/95 backdrop-blur-sm">
        <Tabs
          tabs={guided ? guidedTabs : expertTabs}
          value={tab}
          onChange={(key) => setParams({ tab: key }, { replace: true })}
          layoutId="exercise-tab"
        />
      </div>

      {guided && guidedCurrent && (
        <p className="-mt-4 mb-8 max-w-3xl border-l-2 border-line pl-4 text-[14.5px] leading-relaxed text-muted">{labHelp(tab, data.lab) ?? guidedCurrent.help}</p>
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
          {tab === "workspace" && <WorkspaceTab exercise={data} onValidated={reload} />}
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
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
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
            <Link to={`/exercises?module=${data.module}`}>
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
