import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { usePreferences, type Level } from "../../context/Preferences";
import { EASE_INK, RevealText } from "../ui";
import { BrandMark } from "./Brand";

const CHOICES: { level: Level; n: string; title: string; text: string }[] = [
  {
    level: "guided",
    n: "A",
    title: "Je débute",
    text: "Je n'ai jamais (ou peu) codé. Montrez-moi le chemin pas à pas, avec les mots expliqués.",
  },
  {
    level: "guided",
    n: "B",
    title: "J'ai quelques bases",
    text: "Je connais un peu Python. Une interface simple avec des aides, que je pourrai masquer.",
  },
  {
    level: "expert",
    n: "C",
    title: "Je suis à l'aise",
    text: "Toutes les rubriques et options tout de suite, sans explications. Raccourcis clavier.",
  },
];

/** Écran d'accueil au premier lancement : choix du mode d'affichage. */
export function WelcomeDialog() {
  const { level, setLevel } = usePreferences();
  return (
    <AnimatePresence>
      {level === null && (
        <motion.div
          className="fixed inset-0 z-[95] grid place-items-center overflow-y-auto bg-base/90 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.5, ease: EASE_INK }}
            className="corners w-full max-w-4xl border border-line bg-card px-6 py-10 sm:px-12"
          >
            <BrandMark className="size-9" animated />
            <p className="label-xs mt-6">Avant de commencer</p>
            <RevealText as="h1" id="welcome-title" text="Où en êtes-vous ?" className="display mt-3 block text-[44px] sm:text-[56px]" />
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-muted">
              DEVLAB s'adapte à votre niveau. Les exercices et les tests sont exactement les mêmes : seule la quantité
              d'aide affichée change.
            </p>

            <div className="mt-10 grid border-t border-line md:grid-cols-3">
              {CHOICES.map(({ level: choice, n, title, text }, index) => (
                <motion.button
                  key={title}
                  onClick={() => setLevel(choice)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + index * 0.07, duration: 0.5, ease: EASE_INK }}
                  className="group flex flex-col items-start border-b border-line py-6 text-left transition-colors hover:bg-base/60 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0"
                >
                  <span className="font-mono text-[12px] text-signal">{n}</span>
                  <span className="serif mt-3 text-[26px] leading-tight">{title}</span>
                  <span className="mt-2 text-[14px] leading-relaxed text-muted">{text}</span>
                  <span className="mt-5 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-faint transition-colors group-hover:text-fg">
                    {choice === "guided" ? "Mode guidé" : "Mode expert"}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </motion.button>
              ))}
            </div>
            <p className="mt-8 text-[13px] text-faint">
              Vous pourrez changer à tout moment, en bas de la barre de gauche ou dans Paramètres.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
