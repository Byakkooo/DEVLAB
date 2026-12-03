import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Atlas, AtlasLegend } from "../../components/Atlas";
import { Wordmark } from "../../components/layout/Brand";
import { RequestFlow, type FlowState } from "../../components/RequestFlow";
import { ThemeToggle } from "../../components/ThemeToggle";
import { Button, EASE_INK, InkUnderline, RevealText, Tabs } from "../../components/ui";
import { usePreferences } from "../../context/Preferences";
import { atlasSummary } from "../../lib/atlas";
import type { ModuleKey, ProgressSummary } from "../../lib/types";
import { useApi } from "../../lib/useApi";

const METHOD = [
  { n: "01", title: "Lire la consigne", text: "L'énoncé original du professeur, les objectifs et les critères de réussite, sans reformulation." },
  { n: "02", title: "Comprendre", text: "Les notions nécessaires expliquées pour un débutant, avec des exemples et du code court." },
  { n: "03", title: "Essayer", text: "Un lab qui fonctionne vraiment (vraies API, vraies réponses) et un éditeur pour écrire votre version." },
  { n: "04", title: "Tester, valider", text: "DEVLAB interroge votre propre serveur Flask et coche les étapes que vos tests prouvent." },
];

const FEATURES = [
  { to: "/exercises?module=api", name: "Module API (+ Git)", text: "9 exercices, laboratoires interactifs pour les 4 premiers" },
  { to: "/exercises?module=bdd", name: "Module Backend et SQL", text: "13 exercices, quiz et laboratoire SQL corrigé automatiquement" },
  { to: "/playground", name: "Tester une API", text: "Client HTTP sécurisé, code Python et curl générés" },
  { to: "/json", name: "Lire du JSON", text: "Arborescence, chemin → code Python" },
  { to: "/progress", name: "Progression", text: "XP et badges calculés depuis vos actions réelles" },
  { to: "/ai-usage", name: "Journal IA", text: "La déclaration demandée par l'école, exportable" },
  { to: "/monitoring", name: "Monitoring", text: "Disponibilité et latence mesurées des API" },
];

const LATER = [
  ["Phase 3", "Pokémon TCG, TMDB, banque, TodoList sécurisée, API libre"],
  ["Phase 4", "Academy Terminal & Git, fiches de cours, quiz"],
  ["Phase 5", "Qualité, sécurité, Docker, pipeline CI/CD"],
  ["Phase 6", "Projet fil rouge"],
];

/** Boucle de démonstration du trajet d'une requête (Figure 02). */
function useDemoFlow(enabled: boolean) {
  const [state, setState] = useState<FlowState>("idle");
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const cycle = () => {
      if (!alive) return;
      setRun((r) => r + 1);
      setState("loading");
      window.setTimeout(() => alive && setState("success"), 1200);
    };
    cycle();
    const timer = window.setInterval(cycle, 3600);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [enabled]);
  return { state, run };
}

export default function HomePage() {
  const { reducedMotion } = usePreferences();
  const progress = useApi<ProgressSummary>("/api/progress");
  const statuses = useMemo(
    () => Object.fromEntries((progress.data?.exercises ?? []).map((e) => [e.slug, e.status])),
    [progress.data],
  );
  const [atlasModule, setAtlasModule] = useState<ModuleKey | null>(null);
  const currentModule = progress.data?.currentModule ?? "api";
  const shownModule = atlasModule ?? currentModule;
  const summary = atlasSummary(statuses, shownModule);
  const next =
    progress.data?.exercises.find((e) => e.module === currentModule && e.status !== "done") ??
    progress.data?.exercises.find((e) => e.status !== "done");
  const demo = useDemoFlow(!reducedMotion);

  // Parallaxe du grand chiffre de section au défilement
  const methodRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: methodRef, offset: ["start end", "end start"] });
  const bigNumberY = useTransform(scrollYProgress, [0, 1], [80, -80]);

  return (
    <div className="min-h-full bg-base text-fg">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-fg focus:px-3 focus:py-2 focus:text-card">
        Aller au contenu
      </a>

      {/* Barre supérieure */}
      <header className="sticky top-0 z-30 border-b border-line bg-base/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-5 sm:px-10">
          <Link to="/" aria-label="DEVLAB — accueil">
            <Wordmark />
          </Link>
          <nav className="ml-auto hidden items-center gap-7 text-[14px] text-muted md:flex" aria-label="Accès rapide">
            <Link to="/exercises" className="hover:text-fg">
              Exercices
            </Link>
            <Link to="/playground" className="hover:text-fg">
              Tester une API
            </Link>
            <a href="#atlas" className="hover:text-fg">
              Atlas
            </a>
          </nav>
          <ThemeToggle className="ml-auto md:ml-0" />
          <Link to="/espace" className="hidden sm:block">
            <Button variant="primary" size="sm" icon={ArrowRight}>
              Mon espace
            </Button>
          </Link>
        </div>
      </header>

      <main id="contenu">
        {/* ------------------------------------------------ Hero */}
        <section className="mx-auto max-w-[1320px] px-5 pb-10 pt-14 sm:px-10 lg:pt-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <motion.p
                className="label-xs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                Carnet de laboratoire · API et Backend SQL · GCS1
              </motion.p>
              <h1 className="display mt-6 text-[52px] sm:text-[76px] lg:text-[96px]">
                <RevealText text="Apprendre les API" className="block" />
                <span className="block">
                  <RevealText text="en les faisant" delay={0.18} />{" "}
                  <motion.span
                    className="inline-block"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.42, ease: EASE_INK }}
                  >
                    <InkUnderline delay={1}>
                      <em className="italic">marcher.</em>
                    </InkUnderline>
                  </motion.span>
                </span>
              </h1>
            </div>
            <motion.div
              className="flex flex-col justify-end gap-6 lg:col-span-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55, ease: EASE_INK }}
            >
              <p className="text-[17px] leading-relaxed text-muted">
                Des exercices guidés, de vraies requêtes vers de vraies API, des tests qui vérifient votre propre code.
                Pour débuter de zéro comme pour aller vite.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to={next ? `/exercises/${next.slug}` : "/exercises"}>
                  <Button variant="primary" icon={ArrowRight}>
                    {next ? (next.status === "todo" && next.number === 1 ? `Commencer l'exercice ${next.code}` : `Reprendre l'exercice ${next.code}`) : "Voir les exercices"}
                  </Button>
                </Link>
                <Link to="/exercises">
                  <Button variant="ghost">Tous les exercices</Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ------------------------------------------------ Figure 01 : l'Atlas */}
        <section id="atlas" className="mx-auto max-w-[1320px] scroll-mt-20 px-5 sm:px-10" aria-labelledby="atlas-heading">
          <div className="mb-4 flex justify-end border-b border-line">
            <Tabs
              layoutId="home-atlas"
              value={shownModule}
              onChange={setAtlasModule}
              tabs={[
                { key: "api", label: "M3 · API" },
                { key: "bdd", label: "M4 · Backend et SQL" },
              ]}
            />
          </div>
          <div className="corners grid-bg border border-line bg-card/60 px-3 pb-6 pt-10 sm:px-8">
            <Atlas statuses={statuses} module={shownModule} />
          </div>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-8">
            <div className="max-w-2xl">
              <p id="atlas-heading" className="label-xs">
                Fig. 01 — Atlas des notions
              </p>
              <p className="serif mt-2 text-[19px] leading-snug text-fg/90">
                Chaque point est une notion du module. Il s'encre quand vous validez l'exercice qui l'enseigne.
                Survolez un point pour sa définition, cliquez pour ouvrir l'exercice.
              </p>
            </div>
            <div className="space-y-2 text-right">
              <p className="num font-mono text-[13px]">
                <span className="text-signal">{summary.acquired}</span>
                <span className="text-faint"> / {summary.total} notions acquises</span>
              </p>
              <AtlasLegend />
              {progress.error && <p className="text-xs text-danger">Backend hors ligne : progression non chargée.</p>}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ La méthode */}
        <section ref={methodRef} className="relative mx-auto max-w-[1320px] overflow-hidden px-5 py-24 sm:px-10" aria-labelledby="method-heading">
          <motion.span
            style={{ y: reducedMotion ? 0 : bigNumberY }}
            className="display pointer-events-none absolute -right-4 top-6 select-none text-[220px] text-line sm:text-[320px]"
            aria-hidden
          >
            4
          </motion.span>
          <div className="relative grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="label-xs">La méthode</p>
              <h2 id="method-heading" className="display mt-4 text-[40px] sm:text-[52px]">
                Un exercice,
                <br />
                quatre temps.
              </h2>
            </div>
            <ol className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
              {METHOD.map((step, i) => (
                <motion.li
                  key={step.n}
                  className="border-t border-line py-6"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: EASE_INK }}
                >
                  <p className="font-mono text-[12px] text-signal">{step.n}</p>
                  <h3 className="serif mt-2 text-[24px]">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.text}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------------ Figure 02 : le trajet d'une requête */}
        <section className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-10" aria-labelledby="flow-heading">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="label-xs">Fig. 02</p>
              <h2 id="flow-heading" className="serif mt-2 text-[30px] leading-tight">
                Ce qui se passe quand vous cliquez.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Le navigateur demande à votre serveur Flask, qui interroge l'API externe, puis renvoie la réponse. DEVLAB
                rend ce trajet visible à chaque requête des labs et du testeur d'API.
              </p>
            </div>
            <div className="lg:col-span-8">
              <RequestFlow state={reducedMotion ? "success" : demo.state} runId={demo.run} status={200} upstreamMs={null} totalMs={null} compact />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ Index des outils (champ profond) */}
        <section className="bg-deep text-on-deep" aria-labelledby="tools-heading">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-on-deep/80">Index</p>
              <h2 id="tools-heading" className="display mt-4 text-[40px] text-on-deep sm:text-[52px]">
                Ce qui fonctionne aujourd'hui.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-on-deep/70">
                Uniquement des outils opérationnels, branchés sur de vraies données. Ce qui n'existe pas encore est
                annoncé comme tel.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ul>
                {FEATURES.map((feature, i) => (
                  <motion.li
                    key={feature.to}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      to={feature.to}
                      className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-t border-on-deep/15 py-5 transition-colors hover:border-on-deep/50"
                    >
                      <span className="num font-mono text-[12px] text-on-deep/75">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="serif block text-[24px] leading-tight transition-transform duration-300 group-hover:translate-x-1">
                          {feature.name}
                        </span>
                        <span className="mt-1 block text-[14px] text-on-deep/80">{feature.text}</span>
                      </span>
                      <ArrowUpRight className="size-5 text-on-deep/75 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-on-deep" aria-hidden />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-12 border-t border-on-deep/15 pt-6">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-on-deep/80">Prochainement</p>
                <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {LATER.map(([phase, text]) => (
                    <div key={phase} className="flex gap-3 text-[14px]">
                      <dt className="w-16 shrink-0 font-mono text-[12px] text-on-deep/75">{phase}</dt>
                      <dd className="text-on-deep/75">{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-faint sm:px-10">
        <span>Devlab — by Raphaël · Guardia Cybersecurity School, GCS1</span>
        <span className="font-mono text-[11px] uppercase tracking-wider">Projet pédagogique · usage local</span>
      </footer>
    </div>
  );
}
