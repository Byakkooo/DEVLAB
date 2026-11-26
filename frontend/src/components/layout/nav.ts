import {
  Activity,
  BookA,
  BookOpen,
  Boxes,
  Braces,
  Bug,
  CodeXml,
  Container,
  FlagTriangleRight,
  Gauge,
  GitBranch,
  LayoutDashboard,
  ListChecks,
  ListTodo,
  Map,
  NotebookPen,
  ScrollText,
  Send,
  Settings,
  ShieldCheck,
  Bot,
  Terminal,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  key: string;
  label: string;
  to: string;
  icon: LucideIcon;
  /** Phase de la roadmap où la rubrique sera livrée (absente = disponible). */
  plannedPhase?: number;
  description?: string;
};

export type NavSection = { title: string; items: NavItem[] };

export const NAV: NavSection[] = [
  {
    title: "Travail",
    items: [
      { key: "overview", label: "Mon espace", to: "/espace", icon: LayoutDashboard },
      { key: "modules", label: "Mes modules", to: "/modules", icon: Boxes },
      { key: "exercises", label: "Mes exercices", to: "/exercises", icon: ListChecks },
      {
        key: "capstone",
        label: "Projet fil rouge",
        to: "/planned/capstone",
        icon: FlagTriangleRight,
        plannedPhase: 6,
        description:
          "Choix du sujet (Tamagotchi, Tavernier RPG ou sujet libre, ex. SOC Manager — à valider avec le groupe et le professeur), cahier des charges, Kanban, backlog, répartition des tâches à 4, checklist des attendus techniques et grille d'évaluation avec autoévaluation indicative.",
      },
      { key: "roadmap", label: "Roadmap", to: "/roadmap", icon: Map },
    ],
  },
  {
    title: "Développement",
    items: [
      { key: "playground", label: "API Playground", to: "/playground", icon: Send },
      {
        key: "code",
        label: "Code Workspace",
        to: "/planned/code",
        icon: CodeXml,
        plannedPhase: 4,
        description:
          "Environnement type VS Code multi-fichiers indépendant des exercices : arborescence, onglets, recherche, prévisualisation Markdown, comparaison de versions. En attendant, chaque exercice possède déjà son Workspace Monaco avec sauvegarde et comparaison.",
      },
      { key: "json", label: "JSON Explorer", to: "/json", icon: Braces },
      {
        key: "terminal",
        label: "Terminal Academy",
        to: "/planned/terminal",
        icon: Terminal,
        plannedPhase: 4,
        description:
          "Fiches de commandes Linux par catégorie et exercices dans un terminal SIMULÉ (aucun accès au système hôte).",
      },
      {
        key: "git",
        label: "Git Academy",
        to: "/planned/git",
        icon: GitBranch,
        plannedPhase: 4,
        description:
          "Commandes Git expliquées, graphe animé main / develop / feature/* / fix/*, scénarios simulés (conflits, pull requests).",
      },
    ],
  },
  {
    title: "DevSecOps",
    items: [
      {
        key: "pipeline",
        label: "Pipeline CI/CD",
        to: "/planned/pipeline",
        icon: Workflow,
        plannedPhase: 5,
        description:
          "Visualisation du workflow GitHub Actions réel : Checkout → Python → dépendances → Black → Ruff → Pytest → Bandit → pip-audit → Gitleaks → build Docker → Docker Hub.",
      },
      {
        key: "quality",
        label: "Quality Center",
        to: "/planned/quality",
        icon: Gauge,
        plannedPhase: 5,
        description:
          "Import et historique de rapports réels Pytest, Ruff et Black, explication des erreurs et pistes de correction.",
      },
      {
        key: "security",
        label: "Security Center",
        to: "/planned/security",
        icon: ShieldCheck,
        plannedPhase: 5,
        description:
          "Import des rapports Bandit (SAST), pip-audit (SCA) et Gitleaks (secrets), suivi des corrections, fiches OWASP.",
      },
      {
        key: "docker",
        label: "Docker Center",
        to: "/planned/docker",
        icon: Container,
        plannedPhase: 5,
        description: "Dockerfile, Compose, ports, volumes, commandes de lancement et architecture conteneurisée de DEVLAB.",
      },
      { key: "monitoring", label: "Monitoring", to: "/monitoring", icon: Activity },
    ],
  },
  {
    title: "Savoirs",
    items: [
      { key: "lessons", label: "Fiches de cours", to: "/planned/lessons", icon: BookOpen, plannedPhase: 4, description: "Bibliothèque de fiches (Python, HTTP, JSON, REST, Flask, Git, Linux, Docker, CI/CD, sécurité) avec moteur de recherche. Les fiches « Comprendre » des exercices sont déjà disponibles." },
      { key: "glossary", label: "Glossaire", to: "/planned/glossary", icon: BookA, plannedPhase: 4, description: "Définitions courtes et liens vers les fiches." },
      { key: "quiz", label: "Quiz", to: "/planned/quiz", icon: ListTodo, plannedPhase: 4, description: "QCM par catégorie, mode examen, révision des erreurs et simulation de jury." },
      { key: "notes", label: "Mes notes", to: "/planned/notes", icon: NotebookPen, plannedPhase: 4, description: "Notes libres. En attendant : onglet Documentation de chaque exercice (notes personnelles sauvegardées)." },
      { key: "errors", label: "Journal des erreurs", to: "/planned/errors", icon: Bug, plannedPhase: 4, description: "Erreurs rencontrées, cause et solution, réutilisables dans le README." },
    ],
  },
  {
    title: "Personnel",
    items: [
      { key: "progress", label: "Progression", to: "/progress", icon: TrendingUp },
      { key: "journal", label: "Journal de développement", to: "/journal", icon: ScrollText },
      { key: "ai", label: "Utilisation de l'IA", to: "/ai-usage", icon: Bot },
      { key: "settings", label: "Paramètres", to: "/settings", icon: Settings },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV.flatMap((section) => section.items);

/**
 * Navigation du mode guidé : peu d'entrées, mots simples, uniquement ce qui est utilisable.
 * Toutes les autres rubriques restent accessibles en mode expert.
 */
const GUIDED_LABELS: Record<string, string> = {
  overview: "Mon espace",
  exercises: "Mes exercices",
  playground: "Tester une API",
  json: "Lire du JSON",
  progress: "Ma progression",
  ai: "Mon journal IA",
  settings: "Paramètres",
};

const byKey = (key: string) => {
  const item = ALL_NAV_ITEMS.find((i) => i.key === key)!;
  return { ...item, label: GUIDED_LABELS[key] ?? item.label };
};

export const GUIDED_NAV: NavSection[] = [
  { title: "Apprendre", items: [byKey("overview"), byKey("exercises")] },
  { title: "Pratiquer", items: [byKey("playground"), byKey("json")] },
  { title: "Moi", items: [byKey("progress"), byKey("ai"), byKey("settings")] },
];

export const navFor = (guided: boolean) => (guided ? GUIDED_NAV : NAV);
export const navItemsFor = (guided: boolean) => navFor(guided).flatMap((section) => section.items);
