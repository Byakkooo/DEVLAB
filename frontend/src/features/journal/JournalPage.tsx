import { ScrollText } from "lucide-react";
import { ActivityList } from "../../components/ActivityList";
import { Card, EmptyState, ErrorBox, PageHeader, Skeleton } from "../../components/ui";
import type { Activity } from "../../lib/types";
import { useApi } from "../../lib/useApi";

export default function JournalPage() {
  const { data, error, loading, reload } = useApi<Activity[]>("/api/activity?limit=200");
  const byDay = (data ?? []).reduce<Record<string, Activity[]>>((acc, a) => {
    const day = new Date(a.createdAt).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    (acc[day] ??= []).push(a);
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        eyebrow="Personnel"
        title="Journal de développement"
        description="Historique automatique de vos actions dans DEVLAB (200 dernières). Pour vos notes rédigées, utilisez l'onglet Documentation des exercices."
      />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Skeleton className="h-96" />}
      {data && data.length === 0 && (
        <Card>
          <EmptyState icon={ScrollText} title="Journal vide" description="Vos actions apparaîtront ici dès votre premier exercice." />
        </Card>
      )}
      <div className="space-y-5">
        {Object.entries(byDay).map(([day, items]) => (
          <Card key={day} className="p-5">
            <p className="label-xs mb-4 capitalize">{day}</p>
            <ActivityList items={items} />
          </Card>
        ))}
      </div>
    </>
  );
}
