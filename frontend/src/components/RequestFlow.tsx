import { motion } from "framer-motion";
import { Cloud, Globe, Server, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn, formatMs } from "../lib/utils";

export type FlowState = "idle" | "loading" | "success" | "error";

type FlowNode = { label: string; sub: string; icon: LucideIcon };

const DEFAULT_NODES: FlowNode[] = [
  { label: "Navigateur", sub: "React (DEVLAB)", icon: Globe },
  { label: "Flask", sub: "backend :5050", icon: Server },
  { label: "API externe", sub: "Internet", icon: Cloud },
];

/**
 * Visualisation pédagogique du trajet d'une requête :
 * Navigateur → Flask → API externe → Flask → Navigateur.
 * Les étapes 0-1 (aller) s'animent pendant le chargement, 2-3 (retour) à la réception.
 */
export function RequestFlow({
  state,
  runId,
  nodes = DEFAULT_NODES,
  method = "GET",
  status,
  upstreamMs,
  totalMs,
  compact,
}: {
  state: FlowState;
  runId: number;
  nodes?: FlowNode[];
  method?: string;
  status?: number | null;
  upstreamMs?: number | null;
  totalMs?: number | null;
  compact?: boolean;
}) {
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (state === "idle") return setStep(-1);
    if (state === "loading") {
      setStep(0);
      const t = window.setTimeout(() => setStep(1), 380);
      return () => window.clearTimeout(t);
    }
    setStep(2);
    const t = window.setTimeout(() => setStep(3), 380);
    const t2 = window.setTimeout(() => setStep(4), 760);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, [state, runId]);

  const error = state === "error";
  const hops = [
    { from: 0, to: 1, label: `${method} /api/…` },
    { from: 1, to: 2, label: `${method} upstream` },
    { from: 2, to: 1, label: status ? `${status}` : "réponse" },
    { from: 1, to: 0, label: "JSON" },
  ];

  return (
    <div className={cn("grid-bg relative rounded-xl border border-line bg-base/60", compact ? "p-3" : "p-5")}>
      <div className="relative flex items-center justify-between">
        {nodes.map((node, index) => {
          const active =
            (step >= 0 && step < 4 && (hops[step].from === index || hops[step].to === index)) ||
            (step === 4 && index === 0);
          const Icon = node.icon;
          return (
            <div key={node.label} className="relative z-10 flex w-28 flex-col items-center text-center">
              <motion.div
                animate={{
                  borderColor: active ? (error && index === 0 ? "#EF4444" : "#00E5A0") : "#253247",
                  scale: active ? 1.06 : 1,
                }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "grid place-items-center rounded-xl border-2 bg-card",
                  compact ? "size-10" : "size-12",
                )}
              >
                <Icon className={cn("size-5", active ? "text-fg" : "text-muted")} />
              </motion.div>
              <p className="mt-2 text-xs font-medium">{node.label}</p>
              <p className="font-mono text-[10px] text-faint">{node.sub}</p>
            </div>
          );
        })}

        {/* Liens + paquets animés */}
        <div className={cn("pointer-events-none absolute inset-x-14", compact ? "top-5" : "top-6")}>
          <div className="relative h-px bg-line">
            {step >= 0 && step < 4 && (
              <motion.div
                key={`${runId}-${step}`}
                className={cn(
                  "absolute -top-[5px] size-[11px] rounded-full",
                  step < 2 ? "bg-info" : error ? "bg-danger" : "bg-accent",
                )}
                style={{ boxShadow: "0 0 12px currentColor" }}
                initial={{ left: `${(hops[step].from / 2) * 100}%` }}
                animate={{ left: `${(hops[step].to / 2) * 100}%` }}
                transition={{ duration: 0.36, ease: "easeInOut" }}
              />
            )}
          </div>
          {step >= 0 && step < 4 && (
            <motion.p
              key={`label-${runId}-${step}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-6 w-full text-center font-mono text-[10px] text-muted"
            >
              {hops[step].label}
            </motion.p>
          )}
        </div>
      </div>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[11px] text-faint">
          <span>
            Flask → API : <span className="text-muted">{formatMs(upstreamMs)}</span>
          </span>
          <span>
            Total navigateur : <span className="text-muted">{formatMs(totalMs)}</span>
          </span>
          {state === "loading" && <span className="text-info">requête en cours…</span>}
          {error && <span className="text-danger">échec</span>}
        </div>
      )}
    </div>
  );
}
