import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

/**
 * Marque DEVLAB : un réticule de microscope (cercle + repères) au vermillon.
 * Le cercle se trace à l'encre au premier affichage.
 */
export function BrandMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("text-signal", className)} aria-hidden>
      <motion.circle
        cx="16"
        cy="16"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        initial={animated ? { pathLength: 0, rotate: -90 } : false}
        animate={{ pathLength: 1, rotate: -90 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "50% 50%" }}
      />
      <path d="M16 2v6M16 24v6M2 16h6M24 16h6" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark className="size-7 shrink-0" />
      {!compact && (
        <span className="leading-none">
          <span className="serif block text-[21px] tracking-tight">Devlab</span>
          <span className="mt-1 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">by Raphaël</span>
        </span>
      )}
    </span>
  );
}
