import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Compass, FlaskConical, Rocket, Sprout, type LucideIcon } from "lucide-react";
import { usePreferences, type Level } from "../../context/Preferences";
import { cn } from "../../lib/utils";

const CHOICES: { level: Level; icon: LucideIcon; title: string; text: string }[] = [
  {
    level: "guided",
    icon: Sprout,
    title: "Je débute",
    text: "Je n'ai jamais (ou peu) codé. Montrez-moi le chemin pas à pas, avec les mots expliqués.",
  },
  {
    level: "guided",
    icon: Compass,
    title: "J'ai quelques bases",
    text: "Je connais un peu Python. Une interface simple avec des aides, que je pourrai masquer.",
  },
  {
    level: "expert",
    icon: Rocket,
    title: "Je suis à l'aise",
    text: "Toutes les rubriques et options tout de suite, sans explications. Raccourcis clavier.",
  },
];

const HOW = [
  { icon: BookOpen, text: "Lisez la consigne et les explications" },
  { icon: FlaskConical, text: "Essayez, puis testez votre code" },
  { icon: Rocket, text: "Validez et gagnez de l'XP" },
];

/** Écran d'accueil au premier lancement : choix du mode d'affichage. */
export function WelcomeDialog() {
  const { level, setLevel } = usePreferences();
  return (
    <AnimatePresence>
      {level === null && (
        <motion.div
          className="fixed inset-0 z-[95] grid place-items-center overflow-y-auto bg-base/85 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="card w-full max-w-3xl bg-surface p-8 shadow-2xl shadow-black/60"
          >
            <p className="font-mono text-sm font-semibold text-accent">DEVLAB</p>
            <h1 id="welcome-title" className="mt-2 text-2xl font-semibold tracking-tight">
              Bienvenue dans votre laboratoire
            </h1>
            <p className="mt-2 text-sm text-muted">
              Ici, vous apprenez à utiliser et créer des API en Python, à votre rythme. Pour commencer, où en êtes-vous ?
            </p>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {CHOICES.map(({ level: choice, icon: Icon, title, text }, index) => (
                <motion.button
                  key={title}
                  onClick={() => setLevel(choice)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.06 }}
                  whileHover={{ y: -3 }}
                  className={cn(
                    "group flex flex-col items-start rounded-xl border border-line bg-card p-5 text-left transition-colors",
                    "hover:border-accent/60 focus-visible:border-accent",
                  )}
                >
                  <div className="grid size-10 place-items-center rounded-lg bg-accent/10">
                    <Icon className="size-5 text-accent" />
                  </div>
                  <p className="mt-3 font-medium">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
                  <p className="mt-3 text-[11px] font-medium text-faint group-hover:text-accent">
                    {choice === "guided" ? "Mode guidé →" : "Mode expert →"}
                  </p>
                </motion.button>
              ))}
            </div>

            <div className="mt-7 rounded-xl border border-line-soft bg-base/60 p-4">
              <p className="label-xs mb-3">Comment ça marche</p>
              <ol className="grid gap-3 sm:grid-cols-3">
                {HOW.map(({ icon: Icon, text }, i) => (
                  <li key={text} className="flex items-center gap-2.5 text-sm">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line font-mono text-[11px] text-info">
                      {i + 1}
                    </span>
                    <Icon className="size-4 shrink-0 text-muted" />
                    <span className="text-fg/90">{text}</span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-4 text-center text-xs text-faint">
              Vous pourrez changer de mode à tout moment, en bas de la barre de gauche. Les exercices sont les mêmes dans
              les deux modes.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
