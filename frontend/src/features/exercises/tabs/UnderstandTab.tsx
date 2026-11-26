import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Markdown } from "../../../components/Markdown";
import { EmptyState, ProgressBar } from "../../../components/ui";
import type { ExerciseDetail } from "../../../lib/types";
import { cn } from "../../../lib/utils";

const anchor = (index: number) => `notion-${index + 1}`;

/**
 * Onglet « Comprendre » : mise en page de lecture longue.
 * Sommaire collant qui suit la lecture (scrollspy), progression de lecture, serif 18 px, 68 caractères max.
 */
export function UnderstandTab({ exercise }: { exercise: ExerciseDetail }) {
  const [current, setCurrent] = useState(0);
  const [read, setRead] = useState<Set<number>>(new Set([0]));
  const articleRef = useRef<HTMLDivElement>(null);
  const sections = exercise.understand;

  useEffect(() => {
    const root = document.getElementById("contenu");
    if (!articleRef.current || !sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          setCurrent(index);
          setRead((previous) => new Set(previous).add(index));
        }
      },
      { root, rootMargin: "-20% 0px -60% 0px" },
    );
    articleRef.current.querySelectorAll("[data-index]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sections.length]);

  if (sections.length === 0) {
    return (
      <EmptyState
        title="Les explications arrivent avec le laboratoire."
        description={`Rédaction prévue en phase ${exercise.phase}. La consigne est déjà disponible.`}
      />
    );
  }

  const goTo = (index: number) =>
    document.getElementById(anchor(index))?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      {/* Sommaire */}
      <nav className="lg:col-span-3" aria-label="Sommaire des notions">
        <div className="lg:sticky lg:top-24">
          <p className="label-xs mb-4">Sommaire</p>
          <ol className="space-y-1 border-l border-line">
            {sections.map((section, index) => (
              <li key={section.title}>
                <button
                  onClick={() => goTo(index)}
                  aria-current={current === index ? "true" : undefined}
                  className={cn(
                    "relative -ml-px block w-full border-l py-1.5 pl-4 text-left text-[14px] leading-snug transition-colors",
                    current === index ? "border-signal text-fg" : "border-transparent text-muted hover:text-fg",
                  )}
                >
                  <span className="num mr-2 font-mono text-[11px] text-faint">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <ProgressBar value={(100 * read.size) / sections.length} tone="signal" label="Progression de lecture" />
            <p className="num mt-2 font-mono text-[11px] text-faint">
              {read.size}/{sections.length} notions parcourues
            </p>
          </div>
        </div>
      </nav>

      {/* Article */}
      <article ref={articleRef} className="lg:col-span-9">
        <div className="max-w-[68ch]">
          {sections.map((section, index) => (
            <motion.section
              key={section.title}
              id={anchor(index)}
              data-index={index}
              className="scroll-mt-28 border-t border-line pb-12 pt-8 first:border-t-0 first:pt-0"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="font-mono text-[12px] text-signal">Notion {String(index + 1).padStart(2, "0")}</p>
              <h2 className="display mt-2 text-[34px]">{section.title}</h2>
              <Markdown className="prose-reading mt-5">{section.body}</Markdown>
            </motion.section>
          ))}
          <p className="serif border-t border-line pt-6 text-[17px] italic text-muted">
            Fin des notions. Passez à l'étape « Essayer » pour manipuler ce que vous venez de lire.
          </p>
        </div>
      </article>
    </div>
  );
}
