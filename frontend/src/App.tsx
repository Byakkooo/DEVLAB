import { lazy, Suspense, type ReactNode } from "react";
import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { Skeleton } from "./components/ui";

// Chargement paresseux : chaque page n'est téléchargée qu'à sa première visite.
const DashboardPage = lazy(() => import("./features/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const HomePage = lazy(() => import("./features/home/HomePage"));
const ExercisesPage = lazy(() => import("./features/exercises/ExercisesPage"));
const ExerciseDetailPage = lazy(() => import("./features/exercises/ExerciseDetailPage"));
const ModulesPage = lazy(() => import("./features/modules/ModulesPage"));
const RoadmapPage = lazy(() => import("./features/roadmap/RoadmapPage"));
const PlaygroundPage = lazy(() => import("./features/playground/PlaygroundPage"));
const JsonExplorerPage = lazy(() => import("./features/json/JsonExplorerPage"));
const MonitoringPage = lazy(() => import("./features/monitoring/MonitoringPage"));
const ProgressPage = lazy(() => import("./features/progress/ProgressPage"));
const JournalPage = lazy(() => import("./features/journal/JournalPage"));
const AiUsagePage = lazy(() => import("./features/ai-usage/AiUsagePage"));
const SettingsPage = lazy(() => import("./features/settings/SettingsPage"));
const PlannedPage = lazy(() => import("./features/planned/PlannedPage"));
const NotFoundPage = lazy(() => import("./features/planned/NotFoundPage"));

function PageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    </div>
  );
}

const page = (node: ReactNode) => <Suspense fallback={<PageFallback />}>{node}</Suspense>;

export function App() {
  return (
    <Routes>
      <Route index element={page(<HomePage />)} />
      <Route element={<AppLayout />}>
        <Route path="espace" element={page(<DashboardPage />)} />
        <Route path="modules" element={page(<ModulesPage />)} />
        <Route path="exercises" element={page(<ExercisesPage />)} />
        <Route path="exercises/:slug" element={page(<ExerciseDetailPage />)} />
        <Route path="roadmap" element={page(<RoadmapPage />)} />
        <Route path="playground" element={page(<PlaygroundPage />)} />
        <Route path="json" element={page(<JsonExplorerPage />)} />
        <Route path="monitoring" element={page(<MonitoringPage />)} />
        <Route path="progress" element={page(<ProgressPage />)} />
        <Route path="journal" element={page(<JournalPage />)} />
        <Route path="ai-usage" element={page(<AiUsagePage />)} />
        <Route path="settings" element={page(<SettingsPage />)} />
        <Route path="planned/:key" element={page(<PlannedPage />)} />
        <Route path="*" element={page(<NotFoundPage />)} />
      </Route>
    </Routes>
  );
}
