import { Activity, BellRing, Gauge, HeartPulse, RefreshCw, ScrollText, Server, Timer } from "lucide-react";
import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader, StatusDot } from "../../components/ui";
import { useToast } from "../../context/Toast";
import { api } from "../../lib/api";
import type { ApiCheck } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { formatMs, timeAgo } from "../../lib/utils";

const CONCEPTS = [
  { icon: ScrollText, title: "Logs", text: "Journal d'événements horodatés (« requête GET /catfact → 200 »). On les lit pour comprendre ce qui s'est passé." },
  { icon: Gauge, title: "Métriques", text: "Valeurs chiffrées mesurées dans le temps : temps de réponse, nombre de requêtes, taux d'erreur." },
  { icon: BellRing, title: "Alertes", text: "Règle qui prévient quelqu'un quand une métrique dépasse un seuil (ex. API down depuis 5 min)." },
  { icon: HeartPulse, title: "Disponibilité", text: "Le service répond-il ? Souvent exprimée en % du temps (ex. 99,9 %)." },
  { icon: Timer, title: "Performance", text: "Le service répond-il assez vite ? On regarde la latence (ms) et sa variation." },
  { icon: Activity, title: "Supervision", text: "L'ensemble : collecter logs + métriques, visualiser, alerter, réagir." },
];

export default function MonitoringPage() {
  const notify = useToast();
  const checks = useApi<ApiCheck[]>("/api/monitoring/checks?limit=200");
  const health = useApi<{ status: string; database: string; uptimeSeconds: number; time: string }>("/health");
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    try {
      await api.post("/api/monitoring/run");
      await Promise.all([checks.reload(), health.reload()]);
      notify("success", "Vérification terminée");
    } catch (err) {
      notify("error", "Vérification impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setRunning(false);
    }
  };

  const data = checks.data ?? [];
  const targets = useMemo(() => [...new Set(data.map((c) => c.target))], [data]);

  const series = useMemo(() => {
    const ordered = [...data].reverse();
    const rows: Record<string, Record<string, number | string>> = {};
    for (const check of ordered) {
      const key = new Date(check.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      rows[key] ??= { time: key };
      if (check.ok && check.latencyMs != null) rows[key][check.target] = check.latencyMs;
    }
    return Object.values(rows).slice(-40);
  }, [data]);

  const stats = targets.map((target) => {
    const list = data.filter((c) => c.target === target);
    const ok = list.filter((c) => c.ok);
    const avg = ok.length ? ok.reduce((s, c) => s + (c.latencyMs ?? 0), 0) / ok.length : null;
    const codes = list.reduce<Record<string, number>>((acc, c) => {
      const code = c.statusCode ? String(c.statusCode) : c.error ?? "erreur";
      acc[code] = (acc[code] ?? 0) + 1;
      return acc;
    }, {});
    return { target, total: list.length, availability: (100 * ok.length) / list.length, avg, last: list[0], codes };
  });

  const COLORS = ["#00E5A0", "#60A5FA", "#A78BFA", "#F59E0B"];

  return (
    <>
      <PageHeader
        eyebrow="DevSecOps"
        title="Monitoring"
        description="Supervision simple : chaque vérification est une vraie requête vers l'API et son résultat est enregistré. Pas de valeur inventée."
        actions={
          <Button variant="primary" icon={RefreshCw} loading={running} onClick={run}>
            Vérifier maintenant
          </Button>
        }
      />

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">Backend DEVLAB · /health</p>
            <Server className="size-4 text-faint" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <StatusDot tone={health.data?.status === "ok" ? "ok" : "error"} pulse={health.data?.status === "ok"} />
            <span className="font-medium">{health.data?.status === "ok" ? "Opérationnel" : health.error ? "Injoignable" : "…"}</span>
          </div>
          {health.data && (
            <p className="mt-1 text-xs text-faint">
              base {health.data.database} · uptime {Math.round(health.data.uptimeSeconds / 60)} min
            </p>
          )}
        </Card>
        {stats.map((s) => (
          <Card key={s.target} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">{s.target}</p>
              <StatusDot tone={s.last?.ok ? "ok" : "error"} pulse={s.last?.ok} />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold num">{s.availability.toFixed(0)}%</p>
            <p className="text-xs text-faint">
              dispo. sur {s.total} vérif. · moy. {formatMs(s.avg)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {Object.entries(s.codes).map(([code, n]) => (
                <Badge key={code} tone={code.startsWith("2") ? "accent" : "danger"} className="font-mono">
                  {code} × {n}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader title="Temps de réponse (ms)" icon={Timer} subtitle="Vérifications réussies uniquement" />
          {series.length === 0 ? (
            <EmptyState icon={Activity} title="Aucune mesure" description="Cliquez sur « Vérifier maintenant »." />
          ) : (
            <div className="h-72 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series}>
                  <CartesianGrid stroke="#1B2638" vertical={false} />
                  <XAxis dataKey="time" tick={{ fill: "#64748B", fontSize: 10 }} stroke="#253247" />
                  <YAxis tick={{ fill: "#64748B", fontSize: 10 }} stroke="#253247" width={40} />
                  <Tooltip contentStyle={{ background: "#0F1623", border: "1px solid #253247", borderRadius: 8, fontSize: 12 }} />
                  {targets.map((t, i) => (
                    <Line key={t} type="monotone" dataKey={t} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 2 }} connectNulls />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="flex max-h-[360px] flex-col">
          <CardHeader title="Historique des vérifications" icon={ScrollText} />
          <ul className="flex-1 divide-y divide-line-soft overflow-y-auto">
            {data.slice(0, 60).map((c) => (
              <li key={c.id} className="flex items-center gap-2.5 px-4 py-2 text-xs">
                <StatusDot tone={c.ok ? "ok" : "error"} />
                <span className="w-16">{c.target}</span>
                <span className="font-mono text-muted">{c.statusCode ?? c.error}</span>
                <span className="num ml-auto font-mono text-faint">{formatMs(c.latencyMs)}</span>
                <span className="w-20 text-right text-faint">{timeAgo(c.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-medium">Comprendre la supervision</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {CONCEPTS.map(({ icon: Icon, title, text }) => (
          <Card key={title} interactive className="p-4">
            <div className="flex items-center gap-2">
              <Icon className="size-4 text-info" />
              <p className="text-sm font-medium">{title}</p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
