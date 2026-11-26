import { motion } from "framer-motion";
import { Construction, Map } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ALL_NAV_ITEMS } from "../../components/layout/nav";
import { Badge, Button, Card } from "../../components/ui";

/** Page honnête pour une rubrique non encore développée : statut + ce qu'elle contiendra. */
export default function PlannedPage() {
  const { key } = useParams();
  const item = ALL_NAV_ITEMS.find((i) => i.key === key && i.plannedPhase);
  if (!item) return <p className="text-sm text-muted">Rubrique inconnue.</p>;
  const Icon = item.icon;
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl pt-10">
      <Card className="relative overflow-hidden p-8">
        <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl border border-line bg-surface">
              <Icon className="size-5 text-muted" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">{item.label}</h1>
              <Badge tone="warn">
                <Construction className="size-3" /> Pas encore implémenté — prévu en phase {item.plannedPhase}
              </Badge>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-fg/90">{item.description}</p>
          <p className="mt-3 text-xs text-faint">
            Cette rubrique n'affiche volontairement aucune donnée simulée. Elle sera développée selon la roadmap.
          </p>
          <Link to="/roadmap" className="mt-6 inline-block">
            <Button icon={Map}>Voir la roadmap</Button>
          </Link>
        </div>
      </Card>
    </motion.div>
  );
}
