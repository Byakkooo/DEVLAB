import type { ExerciseDetail } from "../../../lib/types";

function Block({ label, items, marker }: { label: string; items: string[]; marker: string }) {
  return (
    <section className="border-t border-line pt-5">
      <h2 className="label-xs mb-4">{label}</h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="grid grid-cols-[1.5rem_1fr] text-[15px] leading-relaxed text-fg/90">
            <span className="font-mono text-[12px] leading-[1.6rem] text-faint" aria-hidden>
              {marker}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Onglet « Consigne » : l'énoncé original, puis ce qui est attendu. */
export function InstructionsTab({ exercise }: { exercise: ExerciseDetail }) {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <figure className="min-w-0 lg:col-span-7">
        <figcaption className="label-xs mb-9">Énoncé original · support « 3 - API », Yamine BAGHDADI</figcaption>
        <blockquote className="relative border-l-2 border-signal pl-6">
          <span className="serif absolute -left-1 -top-6 select-none text-[64px] leading-none text-signal/30" aria-hidden>
            “
          </span>
          {exercise.statement.map((line) => (
            <p key={line} className="serif mb-3 break-words text-[19px] leading-[1.5] text-fg sm:text-[21px]">
              {line}
            </p>
          ))}
        </blockquote>
      </figure>

      <div className="space-y-10 lg:col-span-5">
        <Block label="Objectifs" items={exercise.objectives} marker="→" />
        <Block label="Critères de validation" items={exercise.criteria} marker="✓" />
      </div>

      <div className="grid gap-10 sm:grid-cols-2 lg:col-span-12">
        <Block label="Prérequis" items={exercise.prerequisites} marker="·" />
        <Block label="Fonctionnalités attendues" items={exercise.features} marker="·" />
      </div>
    </div>
  );
}
