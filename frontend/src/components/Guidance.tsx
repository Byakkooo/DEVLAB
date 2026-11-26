import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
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
        className="cursor-help underline decoration-signal/70 decoration-dotted underline-offset-4"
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
            className="absolute bottom-full left-1/2 z-50 mb-2 block w-64 -translate-x-1/2 whitespace-normal rounded-[3px] border border-line bg-card px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-fg shadow-[0_12px_32px_-16px_rgb(0_0_0/0.35)]"
          >
            <span className="serif text-[14px] text-signal">{children} — </span>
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
          <aside className="mb-8 grid gap-3 border-l-2 border-signal bg-card/70 py-4 pl-5 pr-4 sm:grid-cols-[7rem_1fr_auto]">
            <p className="label-xs pt-0.5 text-signal">Note</p>
            <div className="min-w-0 text-[14px] leading-relaxed">
              <p className="font-medium text-fg">{title}</p>
              <div className="mt-1 text-muted">{children}</div>
            </div>
            <button
              onClick={() => {
                localStorage.setItem(key, "hidden");
                setHidden(true);
              }}
              className="flex h-7 items-center gap-1 self-start px-1.5 text-[12px] text-muted hover:text-fg"
              aria-label="Masquer cette aide"
            >
              J'ai compris <X className="size-3.5" />
            </button>
          </aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
