import { motion } from "framer-motion";
import { ChevronsLeft } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { usePreferences } from "../../context/Preferences";
import { cn } from "../../lib/utils";
import { Kbd } from "../ui";
import { Wordmark } from "./Brand";
import { navFor } from "./nav";

/** Contenu de la barre latérale, partagé entre la version bureau et le tiroir mobile. */
export function SidebarContent({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const { guided, setLevel, setSidebarCollapsed } = usePreferences();
  let index = 0;

  return (
    <div className="flex h-full flex-col">
      <Link
        to="/"
        onClick={onNavigate}
        className="flex h-16 shrink-0 items-center border-b border-line px-5"
        aria-label="DEVLAB — page d'accueil"
      >
        <Wordmark compact={collapsed} />
      </Link>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5" aria-label="Navigation principale">
        {navFor(guided).map((section) => (
          <div key={section.title} className="mb-6">
            {collapsed ? (
              <div className="mx-2 mb-3 h-px bg-line" />
            ) : (
              <p className="label-xs mb-2 px-2">{section.title}</p>
            )}
            <ul>
              {section.items.map((item) => {
                index += 1;
                const number = String(index).padStart(2, "0");
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/espace"}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          "group relative flex h-9 items-center gap-3 rounded-[3px] px-2 text-[14px] transition-colors",
                          isActive ? "text-fg" : "text-muted hover:text-fg",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="nav-active"
                              className="absolute inset-y-1.5 -left-3 w-[3px] bg-signal"
                              transition={{ type: "spring", stiffness: 520, damping: 42 }}
                            />
                          )}
                          {collapsed ? (
                            <Icon className={cn("mx-auto size-4", isActive && "text-signal")} aria-hidden />
                          ) : (
                            <>
                              <span
                                className={cn(
                                  "num w-5 font-mono text-[10.5px] transition-colors",
                                  isActive ? "text-signal" : "text-faint group-hover:text-muted",
                                )}
                              >
                                {number}
                              </span>
                              <span className="truncate">{item.label}</span>
                              {item.plannedPhase && (
                                <span className="ml-auto font-mono text-[9.5px] text-faint" title={`Prévu en phase ${item.plannedPhase}`}>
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

      <div className="space-y-2 border-t border-line p-3">
        {collapsed ? (
          <button
            onClick={() => setLevel(guided ? "expert" : "guided")}
            title={guided ? "Mode guidé — passer en mode expert" : "Mode expert — passer en mode guidé"}
            className="grid h-8 w-full place-items-center font-mono text-[10px] uppercase text-muted hover:text-fg"
          >
            {guided ? "Gui" : "Exp"}
          </button>
        ) : (
          <div className="grid grid-cols-2 border border-line p-0.5" role="radiogroup" aria-label="Mode d'affichage">
            {([
              ["guided", "Guidé", "Interface simple, aides et mots expliqués"],
              ["expert", "Expert", "Toutes les rubriques et options"],
            ] as const).map(([value, label, hint]) => {
              const active = guided === (value === "guided");
              return (
                <button
                  key={value}
                  role="radio"
                  aria-checked={active}
                  title={hint}
                  onClick={() => setLevel(value)}
                  className={cn("h-7 text-[12.5px] transition-colors", active ? "bg-fg text-card" : "text-muted hover:text-fg")}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
        <button
          onClick={() => setSidebarCollapsed(!collapsed)}
          className="hidden h-8 w-full items-center gap-2.5 px-2 text-[13px] text-muted transition-colors hover:text-fg md:flex"
          aria-label={collapsed ? "Déplier la barre latérale" : "Replier la barre latérale"}
        >
          <ChevronsLeft className={cn("size-4 shrink-0 transition-transform", collapsed && "mx-auto rotate-180")} aria-hidden />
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
    </div>
  );
}

/** Barre latérale « marge de carnet » (écrans ≥ 768 px). */
export function Sidebar() {
  const { sidebarCollapsed: collapsed } = usePreferences();
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 252 }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
      className="relative z-20 hidden h-full shrink-0 border-r border-line bg-base md:block"
    >
      <SidebarContent collapsed={collapsed} />
    </motion.aside>
  );
}
