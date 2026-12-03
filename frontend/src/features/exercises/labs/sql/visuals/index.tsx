import { lazy, Suspense } from "react";

const QueryPipeline = lazy(() => import("./QueryPipeline").then((m) => ({ default: m.QueryPipeline })));
const JoinView = lazy(() => import("./JoinView").then((m) => ({ default: m.JoinView })));
const InjectionView = lazy(() => import("./InjectionView").then((m) => ({ default: m.InjectionView })));

/** Schéma interactif associé à un exercice du module 4 (chargé seulement sur sa page). */
const VISUALS: Record<string, React.LazyExoticComponent<() => React.JSX.Element>> = {
  "sql-lire-trier": QueryPipeline,
  "sql-lire-trier-bonus": QueryPipeline,
  "sql-top5": QueryPipeline,
  "sql-jointures": JoinView,
  "sql-formulaire": InjectionView,
  "sql-recherche": InjectionView,
};

export function ExerciseVisual({ slug }: { slug: string }) {
  const Visual = VISUALS[slug];
  if (!Visual) return null;
  return (
    <Suspense fallback={<p className="font-mono text-[12px] text-faint">Chargement du schéma…</p>}>
      <Visual />
    </Suspense>
  );
}
