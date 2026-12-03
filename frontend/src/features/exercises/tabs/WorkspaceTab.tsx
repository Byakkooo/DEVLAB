import { Link } from "react-router-dom";
import { EmptyState } from "../../../components/ui";
import type { ExerciseDetail } from "../../../lib/types";
import { CatFactsLab } from "../labs/CatFactsLab";
import { CodeFiles } from "../labs/CodeFiles";
import { FlaskLab } from "../labs/FlaskLab";
import { PokemonLab } from "../labs/PokemonLab";
import { QuizLab } from "../labs/QuizLab";
import { ReadmeEditor } from "../labs/ReadmeEditor";
import { SqlLab } from "../labs/sql/SqlLab";
import { ExerciseVisual } from "../labs/sql/visuals";

export function WorkspaceTab({ exercise, onValidated }: { exercise: ExerciseDetail; onValidated: () => void }) {
  if (!exercise.lab) {
    return (
      <EmptyState
        title={`Laboratoire prévu en phase ${exercise.phase}.`}
        description="Les consignes et la checklist sont déjà utilisables, et le testeur d'API permet d'essayer vos routes."
      />
    );
  }

  return (
    <div className="space-y-12">
      <ExerciseVisual slug={exercise.slug} />
      {exercise.lab === "catfacts" && <CatFactsLab />}
      {exercise.lab === "pokemon" && <PokemonLab />}
      {exercise.lab === "flask" && <FlaskLab />}
      {exercise.lab === "readme" && <ReadmeEditor />}
      {exercise.lab === "quiz" && <QuizLab exercise={exercise} onValidated={onValidated} />}
      {exercise.lab === "sql" && <SqlLab exercise={exercise} onValidated={onValidated} />}

      {exercise.lab === "code" && (
        <section className="max-w-3xl border-l-2 border-line pl-5">
          <p className="label-xs">À faire dans votre projet</p>
          <p className="serif mt-2 text-[19px] leading-snug">
            Cet exercice se réalise dans votre propre application Flask (GameShelf), sur votre machine.
          </p>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
            Suivez la consigne et les explications, puis{" "}
            {exercise.checks ? (
              <>
                lancez votre serveur et vérifiez-le dans l'onglet <strong>Tester</strong> : DEVLAB interroge votre route réelle.
              </>
            ) : (
              <>cochez vos étapes dans <strong>Valider</strong> quand elles fonctionnent.</>
            )}{" "}
            Pour envoyer vous-même une requête POST, PATCH ou DELETE, utilisez le{" "}
            <Link to="/playground" className="text-info underline underline-offset-2">
              testeur d'API
            </Link>
            .
          </p>
        </section>
      )}

      {exercise.starterFiles.length > 0 && (
        <section>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-[15px] font-medium">Votre code</h2>
            <span className="text-[13px] text-faint">
              Squelette avec TODO, sauvegardé dans DEVLAB. Écrivez-le vous-même, puis copiez-le dans votre projet.
            </span>
          </div>
          <CodeFiles slug={exercise.slug} />
        </section>
      )}
    </div>
  );
}
