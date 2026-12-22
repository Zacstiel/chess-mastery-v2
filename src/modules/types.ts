import type { Outcome, ReviewCard } from "../schedule";

export type ModuleCode =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J";

export const MODULE_CODES: readonly ModuleCode[] = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
] as const;

export type CurriculumStage = "guided" | "independent" | "transfer" | "review";

export type CommonMistake = {
  san: string;
  why: string;
  reply?: string;
};

export type CurriculumExercise = {
  fen: string;
  prompt: string;
  best: string;
  accept: string[];
  hints: [string, string, string];
  explanation: string;
  commonMistakes: CommonMistake[];
};

export type CurriculumDemo = {
  fen: string;
  moves: string[];
  note: string;
};

export type CurriculumLesson = {
  id: string;
  module: ModuleCode;
  title: string;
  objective: string;
  explanation: string;
  demo: CurriculumDemo;
  guided: CurriculumExercise;
  independent: CurriculumExercise;
  transfer: CurriculumExercise;
};

export type CurriculumModuleData = {
  code: ModuleCode;
  id: string;
  title: string;
  lessons: CurriculumLesson[];
};

export type CurriculumModuleMeta = {
  code: ModuleCode;
  id: string;
  title: string;
  summary: string;
  prereqs: ModuleCode[];
  lessonCount: number;
  status: "ready" | "planned";
  links: { label: string; href: string }[];
};

export type CurriculumProgress = ReviewCard & {
  id: string;
  module: ModuleCode;
  completed: boolean;
  testedOut: boolean;
  independentClean: number;
  transferClean: number;
  attempts: number;
  updatedAt: number;
};

export type CurriculumAttempt = {
  id: string;
  lessonId: string;
  module: ModuleCode;
  stage: CurriculumStage;
  outcome: Outcome;
  at: number;
};

export type CurriculumBackup = {
  progress: CurriculumProgress[];
  attempts: CurriculumAttempt[];
};

export type ExistingMasterySignals = {
  placementScore: number;
  openingUnitsCompleted: number;
  puzzlesSolved: number;
  matePuzzlesSolved: number;
  endgamesCompleted: number;
  sparringPlayed: number;
  reviewsCompleted: number;
  positionalDone?: number;
  scenarioOrThinkingDone?: number;
  calculationDone?: number;
};

export type ModuleAccessState = {
  code: ModuleCode;
  unlocked: boolean;
  completed: boolean;
  completedLessons: number;
  totalLessons: number;
  dueCount: number;
  creditedVia: string | null;
  unmetPrereqs: ModuleCode[];
  canTestOut: boolean;
};

export type CurriculumSummary = {
  completedModules: number;
  totalModules: number;
  dueCount: number;
  dueModule: ModuleCode | null;
  dueLessonId: string | null;
  nextModule: ModuleCode | null;
};

const VALID_CODES = new Set<string>(MODULE_CODES);
const VALID_STAGES = new Set<CurriculumStage>([
  "guided",
  "independent",
  "transfer",
  "review",
]);
const VALID_OUTCOMES = new Set<Outcome>(["clean", "assisted", "failed"]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateCurriculumBackup(
  raw: unknown,
  revive: (value: unknown) => ReviewCard | null,
): CurriculumBackup {
  if (!isObject(raw)) throw Error("Invalid curriculum backup");
  if (!Array.isArray(raw.progress) || !Array.isArray(raw.attempts)) {
    throw Error("Invalid curriculum backup arrays");
  }

  const seenProgress = new Set<string>();
  const progress: CurriculumProgress[] = [];
  for (const item of raw.progress) {
    if (!isObject(item)) throw Error("Invalid curriculum progress row");
    const card = revive(item);
    if (
      !card ||
      typeof item.id !== "string" ||
      !/^[A-J][1-9]\d?$/.test(item.id) ||
      seenProgress.has(item.id) ||
      typeof item.module !== "string" ||
      !VALID_CODES.has(item.module) ||
      item.id[0] !== item.module ||
      typeof item.completed !== "boolean" ||
      typeof item.testedOut !== "boolean" ||
      typeof item.independentClean !== "number" ||
      !Number.isSafeInteger(item.independentClean) ||
      item.independentClean < 0 ||
      typeof item.transferClean !== "number" ||
      !Number.isSafeInteger(item.transferClean) ||
      item.transferClean < 0 ||
      typeof item.attempts !== "number" ||
      !Number.isSafeInteger(item.attempts) ||
      item.attempts < 0 ||
      typeof item.updatedAt !== "number" ||
      !Number.isFinite(item.updatedAt)
    ) {
      throw Error("Invalid curriculum progress entry");
    }
    seenProgress.add(item.id);
    progress.push({
      ...card,
      id: item.id,
      module: item.module as ModuleCode,
      completed: item.completed,
      testedOut: item.testedOut,
      independentClean: item.independentClean,
      transferClean: item.transferClean,
      attempts: item.attempts,
      updatedAt: item.updatedAt,
    });
  }

  const seenAttempts = new Set<string>();
  const attempts: CurriculumAttempt[] = [];
  for (const item of raw.attempts) {
    if (!isObject(item)) throw Error("Invalid curriculum attempt row");
    if (
      typeof item.id !== "string" ||
      !item.id ||
      seenAttempts.has(item.id) ||
      typeof item.lessonId !== "string" ||
      !/^[A-J][1-9]\d?$/.test(item.lessonId) ||
      typeof item.module !== "string" ||
      !VALID_CODES.has(item.module) ||
      item.lessonId[0] !== item.module ||
      typeof item.stage !== "string" ||
      !VALID_STAGES.has(item.stage as CurriculumStage) ||
      typeof item.outcome !== "string" ||
      !VALID_OUTCOMES.has(item.outcome as Outcome) ||
      typeof item.at !== "number" ||
      !Number.isFinite(item.at)
    ) {
      throw Error("Invalid curriculum attempt entry");
    }
    seenAttempts.add(item.id);
    attempts.push({
      id: item.id,
      lessonId: item.lessonId,
      module: item.module as ModuleCode,
      stage: item.stage as CurriculumStage,
      outcome: item.outcome as Outcome,
      at: item.at,
    });
  }

  return { progress, attempts: attempts.slice(-500) };
}
