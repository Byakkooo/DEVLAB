import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { usePreferences } from "../../context/Preferences";
import { useApi } from "../../lib/useApi";
import { Kbd, StatusDot } from "../ui";
import { CommandPalette } from "./CommandPalette";
import { navItemsFor } from "./nav";
import { Sidebar, SidebarContent } from "./Sidebar";
import { WelcomeDialog } from "./WelcomeDialog";

type Health = { status: string; database: string };

export function AppLayout() {
  const location = useLocation();
  const outlet = useOutlet(); // capturé : la page sortante garde son contenu pendant l'animation
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { sidebarCollapsed, setSidebarCollapsed, guided } = usePreferences();
  const health = useApi<Health>("/health");
  const navItems = navItemsFor(guided);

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
      } else if (event.key === "Escape") {
        setDrawerOpen(false);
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

  // Ferme le tiroir mobile à chaque changement de page
  useEffect(() => setDrawerOpen(false), [location.pathname]);

  const current = navItems.find((item) => location.pathname.startsWith(item.to));
  const backendOk = health.data?.status === "ok";
  const pageKey = location.pathname.split("/").slice(0, 3).join("/");

  return (
    <div className="flex h-full overflow-hidden">
      <a
        href="#contenu"
        className="sr-only z-[100] bg-fg px-3 py-2 text-card focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Aller au contenu
      </a>
      <Sidebar />

      {/* Tiroir mobile */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-fg/30 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-line bg-base md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
              aria-label="Menu"
            >
              <button
                onClick={() => setDrawerOpen(false)}
                className="absolute right-3 top-5 p-1 text-muted hover:text-fg"
                aria-label="Fermer le menu"
              >
                <X className="size-5" />
              </button>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative flex h-16 shrink-0 items-center gap-3 border-b border-line bg-base px-4 sm:px-8">
          <button
            onClick={() => setDrawerOpen(true)}
            className="-ml-1 p-1.5 text-muted hover:text-fg md:hidden"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-5" />
          </button>
          <p className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
            Devlab <span className="mx-1.5">/</span>
            <span className="text-fg">{current?.label ?? "Page"}</span>
          </p>
          <button
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-9 items-center gap-2 border-b border-line px-1 text-[13px] text-faint transition-colors hover:border-fg/40 hover:text-muted sm:w-64"
            aria-label="Rechercher une page ou un exercice"
          >
            <Search className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">Rechercher…</span>
            <span className="ml-auto hidden gap-0.5 sm:flex">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
          <div
            className="hidden items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-muted sm:flex"
            title="État du backend Flask (/health)"
            role="status"
          >
            <StatusDot tone={health.loading && !health.data ? "neutral" : backendOk ? "ok" : "error"} />
            {health.loading && !health.data ? "…" : backendOk ? "En ligne" : "Hors ligne"}
          </div>
          {/* Fil d'encre : progression de la navigation */}
          <motion.span
            key={pageKey}
            className="absolute -bottom-px left-0 h-px bg-signal"
            initial={{ width: "0%", opacity: 1 }}
            animate={{ width: "100%", opacity: [1, 1, 0] }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], times: [0, 0.7, 1] }}
            aria-hidden
          />
        </header>

        <main id="contenu" className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={pageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-8 lg:px-12 lg:py-12"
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
