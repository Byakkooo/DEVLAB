// Types partagés, alignés sur les réponses JSON du backend Flask.

export type ExerciseStatus = "todo" | "in_progress" | "done";

export type Progress = {
  checked: number;
  total: number;
  auto: number;
  percent: number;
  status: ExerciseStatus;
};

export type ExerciseSummary = {
  slug: string;
  number: number;
  title: string;
  subtitle: string;
  difficulty: number;
  phase: number;
  labAvailable: boolean;
  skills: string[];
  progress: Progress;
};

export type ChecklistItem = {
  key: string;
  label: string;
  stage: string;
  auto?: string;
  checked: boolean;
  source: "manual" | "auto" | null;
};

export type ChecksConfig = {
  defaultTarget: string;
  referenceTarget: string;
  targetHelp: string;
} | null;

export type ExerciseDetail = ExerciseSummary & {
  lab: "catfacts" | "pokemon" | "flask" | "readme" | null;
  statement: string[];
  objectives: string[];
  prerequisites: string[];
  features: string[];
  criteria: string[];
  understand: { title: string; body: string }[];
  hints: string[];
  hintsTotal: number;
  hasSolution: boolean;
  solution: string | null;
  checklist: ChecklistItem[];
  checks: ChecksConfig;
  starterFiles: string[];
  docSections: { key: string; label: string }[];
};

export type TestRun = {
  id: number;
  exercise: string;
  check: string;
  label: string;
  passed: boolean;
  detail: string;
  target: string;
  durationMs: number;
  createdAt: string;
};

export type CheckResult = {
  key: string;
  label: string;
  passed: boolean;
  detail: string;
  target: string;
  durationMs: number;
};

export type Activity = {
  id: number;
  kind: string;
  label: string;
  exercise: string | null;
  createdAt: string;
};

export type Badge = { key: string; label: string; description: string; earned: boolean };
export type Skill = { key: string; label: string; checked: number; total: number; percent: number };

export type ProgressSummary = {
  level: { level: number; xp: number; levelStart: number; nextLevel: number; percent: number };
  exercises: ({ slug: string; number: number; title: string } & Progress)[];
  done: number;
  inProgress: number;
  total: number;
  tests: { passed: number; failed: number };
  aiLogs: number;
  playgroundRequests: number;
  badges: Badge[];
  skills: Skill[];
};

export type Task = {
  id: number;
  title: string;
  dueDate: string | null;
  done: boolean;
  exercise: string | null;
  createdAt: string;
};

export type ApiCheck = {
  id: number;
  target: string;
  url: string;
  ok: boolean;
  statusCode: number | null;
  latencyMs: number | null;
  error: string | null;
  createdAt: string;
};

export type LoopStage = {
  key: string;
  label: string;
  definition: string;
  goal: string;
  tools: string[];
  project: string;
  done: { exercise: string; number: number; label: string }[];
  remaining: { exercise: string; number: number; label: string }[];
};

export type Dashboard = {
  summary: ProgressSummary;
  module: { key: string; title: string; percent: number };
  recentRuns: TestRun[];
  tasks: Task[];
  activity: Activity[];
  apis: ApiCheck[];
  loop: LoopStage[];
  devlab: { roadmapDone: number; roadmapTotal: number };
  capstone: { status: string; phase: number };
  pipeline: { status: string; phase: number };
  workTime: { status: string };
};

export type RoadmapPhase = {
  phase: number;
  title: string;
  items: { label: string; status: "done" | "planned" | "in_progress" }[];
};

export type KeyValue = { key: string; value: string; enabled: boolean };

export type PlaygroundResponse = {
  status: number;
  reason: string;
  durationMs: number;
  sizeBytes: number;
  truncated: boolean;
  headers: Record<string, string>;
  body: string;
  json: unknown;
  isJson: boolean;
  finalUrl: string;
  redirectLocation: string | null;
  historyId: number;
};

export type HistoryEntry = {
  id: number;
  name: string;
  method: string;
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  body: string;
  statusCode: number | null;
  durationMs: number | null;
  sizeBytes: number | null;
  favorite: boolean;
  collection: string;
  createdAt: string;
};

export type AiLog = {
  id: number;
  date: string;
  tool: string;
  exercise: string;
  request: string;
  proposal: string;
  artifact: string;
  modifications: string;
  verifications: string;
  tests: string;
  understanding: string;
  limits: string;
  createdAt: string;
};
