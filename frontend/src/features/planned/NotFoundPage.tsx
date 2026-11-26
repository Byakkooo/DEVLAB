import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button, EmptyState } from "../../components/ui";

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="404 — Page introuvable"
      description="Cette adresse ne correspond à aucune page de DEVLAB. Astuce : Ctrl + K pour chercher."
      action={
        <Link to="/espace">
          <Button>Retour à mon espace</Button>
        </Link>
      }
    />
  );
}
