import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useMemo, useState, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { usePreferences } from "../context/Preferences";
import { ATLASES, atlasSummary, EXERCISE_CODES, type ConceptState } from "../lib/atlas";
import type { ExerciseStatus, ModuleKey } from "../lib/types";
import { cn } from "../lib/utils";

const W = 1000;
const H = 560;

/** Tracé légèrement courbé, comme une ligne tirée à la main. */
function curve(ax: number, ay: number, bx: number, by: number) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2 - Math.abs(bx - ax) * 0.12;
  return `M${ax},${ay} Q${mx},${my} ${bx},${by}`;
}

/**
 * Animation signature de DEVLAB.
 * Le réseau se dessine à l'encre (liens puis notions), réagit à la souris (parallaxe sur deux plans),
 * et chaque notion s'encre en vermillon quand l'exercice qui l'enseigne est réellement validé.
 */
export function Atlas({
  statuses,
  className,
  compact = false,
  module = "api",
}: {
  statuses: Record<string, ExerciseStatus | undefined>;
  className?: string;
  compact?: boolean;
  module?: ModuleKey;
}) {
  const { concepts: CONCEPTS, links: LINKS } = ATLASES[module];
  const byId = useMemo(() => Object.fromEntries(CONCEPTS.map((c) => [c.id, c])), [CONCEPTS]);
  const navigate = useNavigate();
  const { reducedMotion } = usePreferences();
  const systemReduced = useReducedMotion();
  const still = reducedMotion || !!systemReduced;
  const [hovered, setHovered] = useState<string | null>(null);
  const summary = useMemo(() => atlasSummary(statuses, module), [statuses, module]);
  const stateOf = (id: string): ConceptState => summary.states[CONCEPTS.findIndex((c) => c.id === id)];

  // Parallaxe : les liens bougent moins que les notions (impression de profondeur).
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18 });
  const sy = useSpring(py, { stiffness: 60, damping: 18 });
  const backX = useTransform(sx, (v) => v * 6);
  const backY = useTransform(sy, (v) => v * 6);
  const frontX = useTransform(sx, (v) => v * 14);
  const frontY = useTransform(sy, (v) => v * 14);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (still) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const active = hovered ? byId[hovered] : null;
  const neighbours = new Set(
    hovered ? LINKS.filter(([a, b]) => a === hovered || b === hovered).flatMap(([a, b]) => [a, b]) : [],
  );

  return (
    <div className={cn("-mx-2 overflow-x-auto px-2 sm:mx-0 sm:overflow-visible sm:px-0", className)}>
    <div
      className="relative min-w-[720px] select-none sm:min-w-0"
      onPointerMove={onMove}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-labelledby="atlas-title">
        <title id="atlas-title">
          Atlas des notions : {summary.acquired} acquises, {summary.inProgress} en cours, sur {summary.total}.
        </title>

        {/* Plan arrière : les liens */}
        <motion.g style={{ x: backX, y: backY }}>
          {LINKS.map(([a, b], i) => {
            const A = byId[a];
            const B = byId[b];
            const lit = stateOf(a) === "acquired" && stateOf(b) !== "todo";
            const highlighted = hovered && (a === hovered || b === hovered);
            return (
              <motion.path
                key={`${module}-${a}-${b}`}
                d={curve(A.x, A.y, B.x, B.y)}
                fill="none"
                stroke="currentColor"
                className={cn(
                  "transition-[color,opacity] duration-300",
                  highlighted ? "text-fg" : lit ? "text-signal" : "text-line",
                  hovered && !highlighted && "opacity-40",
                )}
                strokeWidth={highlighted ? 1.6 : 1.1}
                initial={still ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: 0.25 + i * 0.035, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}
        </motion.g>

        {/* Plan avant : les notions */}
        <motion.g style={{ x: frontX, y: frontY }}>
          {CONCEPTS.map((concept, i) => {
            const state = stateOf(concept.id);
            const isNext = concept.id === summary.nextId;
            const dim = hovered && !neighbours.has(concept.id);
            const firstExercise = concept.exercises[0];
            return (
              <motion.g
                key={`${module}-${concept.id}`}
                role="link"
                tabIndex={0}
                aria-label={`${concept.label} — ${state === "acquired" ? "acquise" : state === "progress" ? "en cours" : "à découvrir"}. Ouvrir l'exercice.`}
                className="cursor-pointer outline-none"
                initial={still ? false : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: dim ? 0.35 : 1, scale: 1 }}
                transition={{ duration: 0.5, delay: still ? 0 : 0.6 + i * 0.04 }}
                style={{ transformOrigin: `${concept.x}px ${concept.y}px` }}
                onPointerEnter={() => setHovered(concept.id)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(concept.id)}
                onBlur={() => setHovered(null)}
                onClick={() => navigate(`/exercises/${firstExercise}`)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(`/exercises/${firstExercise}`);
                  }
                }}
              >
                {/* zone de clic généreuse */}
                <circle cx={concept.x} cy={concept.y} r={22} fill="transparent" />
                {isNext && !still && (
                  <motion.circle
                    cx={concept.x}
                    cy={concept.y}
                    r={9}
                    fill="none"
                    stroke="currentColor"
                    className="text-signal"
                    strokeWidth={1.2}
                    animate={{ r: [9, 20], opacity: [0.8, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <circle
                  cx={concept.x}
                  cy={concept.y}
                  r={state === "todo" ? 4.5 : 6.5}
                  strokeWidth={1.4}
                  className={cn(
                    "transition-all duration-300",
                    state === "acquired" && "fill-signal stroke-signal",
                    state === "progress" && "fill-base stroke-signal",
                    state === "todo" && "fill-base stroke-faint",
                    hovered === concept.id && "stroke-fg",
                  )}
                />
                {state === "progress" && <circle cx={concept.x} cy={concept.y} r={2.4} className="fill-signal" />}
                <text
                  x={concept.x}
                  y={concept.y - 15}
                  textAnchor="middle"
                  className={cn(
                    "font-serif transition-colors",
                    compact ? "text-[19px]" : "text-[17px]",
                    state === "todo" ? "fill-muted" : "fill-fg",
                    hovered === concept.id && "fill-fg",
                  )}
                >
                  {concept.label}
                </text>
                {isNext && (
                  <text
                    x={concept.x}
                    y={concept.y + 26}
                    textAnchor="middle"
                    className="fill-signal font-mono text-[10px] uppercase tracking-[0.14em]"
                  >
                    vous êtes ici
                  </text>
                )}
              </motion.g>
            );
          })}
        </motion.g>
      </svg>

      {/* Fiche de la notion survolée */}
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute z-10 w-60 border border-line bg-card px-3.5 py-3 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.35)]"
            style={{
              left: `clamp(0px, calc(${(active.x / W) * 100}% - 7.5rem), calc(100% - 15rem))`,
              top: `calc(${(active.y / H) * 100}% + 24px)`,
            }}
          >
            <p className="label-xs">
              {stateOf(active.id) === "acquired" ? "Acquise" : stateOf(active.id) === "progress" ? "En cours" : "À découvrir"}
              {" · "}Ex. {active.exercises.map((slug) => EXERCISE_CODES[slug]).join(", ")}
            </p>
            <p className="serif mt-1 text-[17px] leading-snug">{active.label}</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{active.definition}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </div>
  );
}

export function AtlasLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-faint">
      <li className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-signal" aria-hidden /> acquise
      </li>
      <li className="flex items-center gap-2">
        <span className="grid size-2.5 place-items-center rounded-full border border-signal" aria-hidden>
          <span className="size-1 rounded-full bg-signal" />
        </span>{" "}
        en cours
      </li>
      <li className="flex items-center gap-2">
        <span className="size-2 rounded-full border border-faint" aria-hidden /> à découvrir
      </li>
    </ul>
  );
}
