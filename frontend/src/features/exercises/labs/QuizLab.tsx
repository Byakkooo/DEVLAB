import { motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { InkMark } from "../../../components/InkMark";
import { Button } from "../../../components/ui";
import { useToast } from "../../../context/Toast";
import { api } from "../../../lib/api";
import type { ExerciseDetail } from "../../../lib/types";
import { cn } from "../../../lib/utils";

type Graded = { key: string; passed: boolean; detail: string };
type QuizResponse = { results: Graded[]; validatedItems: string[] };

/**
 * Quiz du professeur. Les bonnes réponses restent sur le serveur : on ne les découvre
 * qu'après avoir répondu, avec l'explication.
 */
export function QuizLab({ exercise, onValidated }: { exercise: ExerciseDetail; onValidated: () => void }) {
  const notify = useToast();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<Record<string, Graded> | null>(null);
  const [sending, setSending] = useState(false);
  const complete = exercise.quiz.every((q) => answers[q.key]);
  const score = graded ? Object.values(graded).filter((g) => g.passed && g.key.startsWith("q")).length : 0;

  const submit = async () => {
    setSending(true);
    try {
      const response = await api.post<QuizResponse>(`/api/exercises/${exercise.slug}/quiz`, { answers });
      setGraded(Object.fromEntries(response.results.map((r) => [r.key, r])));
      if (response.validatedItems.length) {
        notify("success", "Quiz réussi", "Étape validée automatiquement.");
        onValidated();
      }
    } catch (err) {
      notify("error", "Correction impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="max-w-3xl" aria-labelledby="quiz-title">
      <div className="mb-2 flex items-baseline justify-between border-b border-fg pb-3">
        <h2 id="quiz-title" className="label-xs text-fg">
          Exercice du cours · {exercise.quiz.length} questions
        </h2>
        {graded && (
          <span className="num font-mono text-[12px]">
            <span className={score === exercise.quiz.length ? "text-accent" : "text-warn"}>{score}</span>/{exercise.quiz.length}
          </span>
        )}
      </div>
      <ol>
        {exercise.quiz.map((question, index) => {
          const result = graded?.[question.key];
          return (
            <li key={question.key} className="border-b border-line-soft py-6">
              <fieldset disabled={!!graded}>
                <legend className="serif text-[20px] leading-snug">
                  <span className="mr-2 font-mono text-[12px] text-signal">{String(index + 1).padStart(2, "0")}</span>
                  {question.question}
                </legend>
                <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={question.question}>
                  {question.options.map((option) => {
                    const selected = answers[question.key] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAnswers((a) => ({ ...a, [question.key]: option }))}
                        className={cn(
                          "h-9 min-w-16 rounded-[3px] border px-3 font-mono text-[13px] transition-colors",
                          selected ? "border-fg bg-fg text-card" : "border-line hover:border-fg/40",
                          result && selected && (result.passed ? "border-accent bg-accent" : "border-warn bg-warn text-card"),
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {result && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="mt-4 flex items-start gap-2.5 text-[14.5px] leading-relaxed"
                >
                  <InkMark kind={result.passed ? "check" : "retry"} delay={index * 0.08} />
                  {result.detail}
                </motion.p>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-6 flex items-center gap-3">
        {graded ? (
          <Button
            icon={RotateCcw}
            onClick={() => {
              setGraded(null);
              setAnswers({});
            }}
          >
            Recommencer
          </Button>
        ) : (
          <Button variant="primary" icon={Check} onClick={submit} loading={sending} disabled={!complete}>
            Valider mes réponses
          </Button>
        )}
        {!graded && !complete && <span className="text-[13px] text-faint">Répondez aux {exercise.quiz.length} questions.</span>}
      </div>
    </section>
  );
}
