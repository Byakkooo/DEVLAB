import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { usePreferences } from "../../context/Preferences";
import { useApi } from "../../lib/useApi";
import { Kbd, StatusDot } from "../ui";
import { CommandPalette } from "./CommandPalette";
import { navItemsFor } from "./nav";
import { Sidebar } from "./Sidebar";
import { WelcomeDialog } from "./WelcomeDialog";

type Health = { status: string; database: string };

export function AppLayout() {
  const location = useLocation();
  const outlet = useOutlet(); // capturé : la page sortante garde son contenu pendant l'animation
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { sidebarCollapsed, setSidebarCollapsed, guided } = usePreferences();
  const navItems = navItemsFor(guided);
  const health = useApi<Health>("/health");

  // Raccourcis clavier globaux
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (mod && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (mod && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setSidebarCollapsed(!sidebarCollapsed);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarCollapsed, setSidebarCollapsed]);

  // Vérifie le backend toutes les 30 s
  useEffect(() => {
    const timer = window.setInterval(() => void health.reload(), 30_000);
    return () => window.clearInterval(timer);
  }, [health.reload]);

  const current =
    navItems.find((item) => item.to !== "/" && location.pathname.startsWith(item.to)) ??
    (location.pathname === "/" ? navItems[0] : undefined);

  const backendOk = health.data?.status === "ok";

  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line-soft bg-base/80 px-6 backdrop-blur">
          <p className="truncate text-sm text-muted">
            DEVLAB <span className="mx-1.5 text-faint">/</span>
            <span className="text-fg">{current?.label ?? "Page"}</span>
          </p>
          <button
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-8 w-64 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[13px] text-faint transition-colors hover:border-faint/50 hover:text-muted"
          >
            <Search className="size-3.5" />
            Rechercher…
            <span className="ml-auto flex gap-0.5">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
          <div
            className="flex items-center gap-2 rounded-lg border border-line-soft px-2.5 py-1.5 font-mono text-[11px] text-muted"
            title="État du backend Flask (/health)"
          >
            <StatusDot tone={health.loading && !health.data ? "neutral" : backendOk ? "ok" : "error"} pulse={backendOk} />
            {health.loading && !health.data ? "backend…" : backendOk ? "backend ok" : "backend hors ligne"}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname.split("/").slice(0, 3).join("/")}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-[1400px] px-6 py-7 lg:px-8"
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <WelcomeDialog />
    </div>
  );
}
