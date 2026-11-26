import { FlaskConical, Lock } from "lucide-react";
import { Card, EmptyState } from "../../../components/ui";
import type { ExerciseDetail } from "../../../lib/types";
import { CatFactsLab } from "../labs/CatFactsLab";
import { CodeFiles } from "../labs/CodeFiles";
import { FlaskLab } from "../labs/FlaskLab";
import { PokemonLab } from "../labs/PokemonLab";
import { ReadmeEditor } from "../labs/ReadmeEditor";

export function WorkspaceTab({ exercise }: { exercise: ExerciseDetail }) {
  if (!exercise.lab) {
    return (
      <Card>
        <EmptyState
          icon={Lock}
          title={`Workspace prévu en phase ${exercise.phase}`}
          description="Le lab interactif de cet exercice n'est pas encore développé. Les consignes et la checklist sont déjà utilisables, et l'API Playground permet de tester vos routes."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {exercise.lab === "catfacts" && <CatFactsLab />}
      {exercise.lab === "pokemon" && <PokemonLab />}
      {exercise.lab === "flask" && <FlaskLab />}
      {exercise.lab === "readme" && <ReadmeEditor />}

      {exercise.starterFiles.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <FlaskConical className="size-4 text-muted" />
            <h2 className="text-sm font-medium">Votre code</h2>
            <span className="text-xs text-faint">
              — squelette avec TODO, sauvegardé dans DEVLAB. Écrivez-le vous-même, puis copiez-le dans votre portfolio.
            </span>
          </div>
          <CodeFiles slug={exercise.slug} />
        </section>
      )}
    </div>
  );
}
