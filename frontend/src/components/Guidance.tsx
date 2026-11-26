import { AnimatePresence, motion } from "framer-motion";
import { Lightbulb, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { usePreferences } from "../context/Preferences";
import { definition } from "../lib/glossary";

/**
 * Mot technique avec sa définition au survol ou au focus clavier.
 * En mode expert, le mot s'affiche normalement (pas de soulignement).
 */
export function Term({ children, term }: { children: string; term?: string }) {
  const { guided } = usePreferences();
  const text = definition(term ?? children);
  const [open, setOpen] = useState(false);
  if (!guided || !text) return <>{children}</>;
  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="cursor-help underline decoration-info/60 decoration-dotted underline-offset-4"
      >
        {children}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute bottom-full left-1/2 z-50 mb-2 block w-64 -translate-x-1/2 whitespace-normal rounded-lg border border-line bg-surface px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-fg shadow-xl shadow-black/40"
          >
            <span className="font-semibold text-info">{children} : </span>
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/**
 * Encadré « C'est quoi cette page ? » affiché en mode guidé.
 * Il peut être masqué ; le choix est mémorisé dans le navigateur.
 */
export function PageHelp({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const { guided } = usePreferences();
  const key = `devlab.help.${id}`;
  const [hidden, setHidden] = useState(() => localStorage.getItem(key) === "hidden");
  if (!guided) return null;
  return (
    <AnimatePresence initial={false}>
      {!hidden && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="relative z-20"
        >
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-info/30 bg-info/5 p-4">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-info/15">
              <Lightbulb className="size-4 text-info" />
            </div>
            <div className="min-w-0 flex-1 text-sm leading-relaxed">
              <p className="font-medium text-fg">{title}</p>
              <div className="mt-1 text-fg/80">{children}</div>
            </div>
            <button
              onClick={() => {
                localStorage.setItem(key, "hidden");
                setHidden(true);
              }}
              className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted hover:bg-card hover:text-fg"
              aria-label="Masquer cette aide"
            >
              J'ai compris <X className="size-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
