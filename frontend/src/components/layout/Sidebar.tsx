import { AnimatePresence, motion } from "framer-motion";
import { ChevronsLeft, Rocket, Sprout } from "lucide-react";
import { NavLink } from "react-router-dom";
import { usePreferences } from "../../context/Preferences";
import { cn } from "../../lib/utils";
import { Kbd } from "../ui";
import { navFor } from "./nav";

export function Sidebar() {
  const { sidebarCollapsed: collapsed, setSidebarCollapsed, guided, setLevel } = usePreferences();

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 248 }}
      transition={{ type: "spring", stiffness: 380, damping: 36 }}
      className="relative z-20 flex h-full shrink-0 flex-col border-r border-line-soft bg-surface/60"
    >
      {/* Logo */}
      <div className="flex h-14 items-center gap-2.5 border-b border-line-soft px-4">
        <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-base">
          <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
            <path d="M9 11l5 5-5 5" fill="none" stroke="#00E5A0" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 21h7" stroke="#60A5FA" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} className="min-w-0">
              <p className="font-mono text-sm font-semibold tracking-wide">DEVLAB</p>
              <p className="truncate text-[10px] text-faint">by Raphaël</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3" aria-label="Navigation principale">
        {navFor(guided).map((section) => (
          <div key={section.title} className="mb-4">
            {collapsed ? (
              <div className="mx-2 mb-2 h-px bg-line-soft" />
            ) : (
              <p className="label-xs mb-1.5 px-2.5">{section.title}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          "group relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors",
                          isActive ? "text-fg" : "text-muted hover:bg-card/70 hover:text-fg",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="nav-active"
                              className="absolute inset-0 rounded-md border border-line bg-card"
                              transition={{ type: "spring", stiffness: 500, damping: 40 }}
                            />
                          )}
                          {isActive && <span className="absolute -left-2.5 top-1.5 bottom-1.5 w-0.5 rounded-r bg-accent" />}
                          <Icon className={cn("relative size-4 shrink-0", isActive && "text-accent")} />
                          {!collapsed && (
                            <>
                              <span className="relative truncate">{item.label}</span>
                              {item.plannedPhase && (
                                <span className="relative ml-auto rounded border border-line px-1 font-mono text-[9px] text-faint">
                                  P{item.plannedPhase}
                                </span>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pied : choix du mode + repli */}
      <div className="space-y-1.5 border-t border-line-soft p-2.5">
        {collapsed ? (
          <button
            onClick={() => setLevel(guided ? "expert" : "guided")}
            title={guided ? "Mode guidé (cliquer pour le mode expert)" : "Mode expert (cliquer pour le mode guidé)"}
            className="grid h-8 w-full place-items-center rounded-md text-muted hover:bg-card hover:text-fg"
          >
            {guided ? <Sprout className="size-4 text-accent" /> : <Rocket className="size-4 text-violet" />}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-line-soft bg-base/60 p-1" role="radiogroup" aria-label="Mode d'affichage">
            {([
              ["guided", "Guidé", Sprout, "Interface simple, aides et mots expliqués"],
              ["expert", "Expert", Rocket, "Toutes les rubriques et options"],
            ] as const).map(([value, label, Icon, hint]) => {
              const active = guided === (value === "guided");
              return (
                <button
                  key={value}
                  role="radio"
                  aria-checked={active}
                  title={hint}
                  onClick={() => setLevel(value)}
                  className={cn(
                    "flex h-7 items-center justify-center gap-1.5 rounded-md text-xs transition-colors",
                    active ? "bg-card text-fg shadow-sm" : "text-muted hover:text-fg",
                  )}
                >
                  <Icon className={cn("size-3.5", active && (value === "guided" ? "text-accent" : "text-violet"))} />
                  {label}
                </button>
              );
            })}
          </div>
        )}
        <button
          onClick={() => setSidebarCollapsed(!collapsed)}
          className="flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted transition-colors hover:bg-card hover:text-fg"
          aria-label={collapsed ? "Déplier la barre latérale" : "Replier la barre latérale"}
        >
          <ChevronsLeft className={cn("size-4 shrink-0 transition-transform", collapsed && "rotate-180")} />
          {!collapsed && (
            <>
              <span>Replier</span>
              <span className="ml-auto flex gap-0.5">
                <Kbd>Ctrl</Kbd>
                <Kbd>B</Kbd>
              </span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
