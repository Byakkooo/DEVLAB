import { motion } from "framer-motion";
import { cn } from "../lib/utils";

/**
 * Marque tracée à l'encre : coche (réussite) ou trait d'attente (pas encore).
 * Satisfaction discrète : le trait se dessine en ~0,4 s, sans effet sonore ni confettis.
 */
export function InkMark({
  kind,
  delay = 0,
  className,
}: {
  kind: "check" | "retry";
  delay?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-5 shrink-0", kind === "check" ? "text-accent" : "text-warn", className)}
      aria-hidden
    >
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      <motion.path
        d={kind === "check" ? "M6.5 12.5 L10.4 16.2 L17.8 7.8" : "M7 12 C 9 10.5, 11 13.5, 13 12 S 16 10.8, 17 12"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
