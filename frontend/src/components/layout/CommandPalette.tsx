import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, FileCode, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../../lib/useApi";
import type { ExerciseSummary } from "../../lib/types";
import { cn } from "../../lib/utils";
import { Kbd } from "../ui";
import { usePreferences } from "../../context/Preferences";
import { navItemsFor } from "./nav";

type Command = { id: string; label: string; hint: string; to: string; icon: typeof FileCode; group: string };

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { guided } = usePreferences();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: exercises } = useApi<ExerciseSummary[]>(open ? "/api/exercises" : null);

  const commands = useMemo<Command[]>(() => {
    const pages = navItemsFor(guided).map((item) => ({
      id: item.key,
      label: item.label,
      hint: item.plannedPhase ? `Prévu — phase ${item.plannedPhase}` : "Page",
      to: item.to,
      icon: item.icon,
      group: "Navigation",
    }));
    const exerciseCommands = (exercises ?? []).map((e) => ({
      id: `ex-${e.slug}`,
      label: `Exercice ${e.number} — ${e.title}`,
      hint: e.subtitle,
      to: `/exercises/${e.slug}`,
      icon: FileCode,
      group: "Exercices",
    }));
    return [...pages, ...exerciseCommands];
  }, [exercises, guided]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  const go = (command: Command | undefined) => {
    if (!command) return;
    navigate(command.to);
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      go(results[index]);
    } else if (event.key === "Escape") {
      onClose();
    }
  };

  let lastGroup = "";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-base/70 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onClose}
        >
          <motion.div
            role="dialog"
            aria-label="Palette de commandes"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 500, damping: 36 }}
            className="card w-full max-w-xl overflow-hidden bg-surface shadow-2xl shadow-black/60"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="size-4 text-faint" />
              <input
                ref={inputRef}
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Aller à une page, un exercice…"
                className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
              />
              <Kbd>Échap</Kbd>
            </div>
            <ul className="max-h-[360px] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-faint">Aucun résultat</li>}
              {results.map((command, i) => {
                const Icon = command.icon;
                const header = command.group !== lastGroup;
                lastGroup = command.group;
                return (
                  <li key={command.id}>
                    {header && <p className="label-xs px-3 pb-1 pt-2">{command.group}</p>}
                    <button
                      onMouseEnter={() => setIndex(i)}
                      onClick={() => go(command)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm",
                        i === index ? "bg-card text-fg" : "text-muted",
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", i === index && "text-accent")} />
                      <span className="truncate">{command.label}</span>
                      <span className="ml-auto truncate pl-3 text-xs text-faint">{command.hint}</span>
                      {i === index && <CornerDownLeft className="size-3.5 shrink-0 text-faint" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
