import type {
  CurriculumModuleMeta,
  CurriculumProgress,
  CurriculumSummary,
  ExistingMasterySignals,
  ModuleAccessState,
  ModuleCode,
} from "./types";

export const MODULES: readonly CurriculumModuleMeta[] = [
  {
    code: "A",
    id: "module-a",
    title: "Fundamentals",
    summary:
      "Piece values, fair trades, defending loose pieces, king safety, and central control.",
    prereqs: [],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Analysis board", href: "#analysis" }],
  },
  {
    code: "B",
    id: "module-b",
    title: "Board Vision",
    summary:
      "Scan hanging pieces, count attackers vs defenders, and read opponent threats before attacking.",
    prereqs: ["A"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Blunder Prevention", href: "#train" }],
  },
  {
    code: "C",
    id: "module-c",
    title: "Tactical Mastery",
    summary:
      "Structured foundations for forks, pins, skewers, discovered attacks, and deflection.",
    prereqs: ["B"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Tactical Puzzles", href: "#puzzles" }],
  },
  {
    code: "D",
    id: "module-d",
    title: "Checkmating Patterns",
    summary:
      "Back-rank mates, smothered and queen-assisted finishes, and forcing mates in two.",
    prereqs: ["B"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Checkmate puzzles", href: "#puzzles" }],
  },
  {
    code: "E",
    id: "module-e",
    title: "Opening Principles",
    summary:
      "Develop with tempo, punish early queen raids or flank grabs, and connect opening to middlegame.",
    prereqs: ["A"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Opening Academy", href: "#openings" }],
  },
  {
    code: "F",
    id: "module-f",
    title: "Positional Chess",
    summary:
      "Pawn structure, strong outposts, good vs bad bishops, and open-file control.",
    prereqs: ["E"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Positional Trainer", href: "#train" }],
  },
  {
    code: "G",
    id: "module-g",
    title: "Middlegame Planning",
    summary:
      "Improve your worst piece, time pawn breaks, apply prophylaxis, and simplify to winning endgames.",
    prereqs: ["C", "F"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Scenario Academy", href: "#train" }],
  },
  {
    code: "H",
    id: "module-h",
    title: "Calculation",
    summary:
      "Checks-captures-threats order, candidate selection, quiet intermediate moves, and visualization.",
    prereqs: ["C", "D"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Calculation Trainer", href: "#train" }],
  },
  {
    code: "I",
    id: "module-i",
    title: "Endgame Mastery",
    summary:
      "Opposition, key squares, rule of the square, rook activity, and converting or holding draws.",
    prereqs: ["A", "D"],
    lessonCount: 3,
    status: "ready",
    links: [{ label: "Endgame Lab", href: "#endgame" }],
  },
  {
    code: "J",
    id: "module-j",
    title: "Competitive Play",
    summary:
      "Clock discipline, converting advantages, defending under pressure, and post-game mistake review.",
    prereqs: ["G", "H", "I"],
    lessonCount: 3,
    status: "ready",
    links: [
      { label: "Sparring", href: "#play" },
      { label: "Game Review", href: "#review" },
    ],
  },
] as const;

export const MODULE_BY_CODE: Record<ModuleCode, CurriculumModuleMeta> =
  Object.fromEntries(MODULES.map((m) => [m.code, m])) as Record<
    ModuleCode,
    CurriculumModuleMeta
  >;

export const EMPTY_SIGNALS: ExistingMasterySignals = {
  placementScore: 0,
  openingUnitsCompleted: 0,
  puzzlesSolved: 0,
  matePuzzlesSolved: 0,
  endgamesCompleted: 0,
  sparringPlayed: 0,
  reviewsCompleted: 0,
  positionalDone: 0,
  scenarioOrThinkingDone: 0,
  calculationDone: 0,
};

/**
 * Recognizes prior mastery from Placement, Opening Academy, Puzzles, Phase 6
 * Trainers, Endgame Lab, Sparring, and Game Review so experienced players are
 * never blocked by rigid gates.
 */
export function creditReasonForModule(
  code: ModuleCode,
  signals: ExistingMasterySignals,
): string | null {
  switch (code) {
    case "A":
      return signals.placementScore >= 3
        ? `Credited via Placement (${signals.placementScore}/5)`
        : null;
    case "B":
      return signals.placementScore >= 4
        ? `Credited via Placement (${signals.placementScore}/5)`
        : null;
    case "C":
      return signals.puzzlesSolved >= 10
        ? `Credited via Tactical Puzzles (${signals.puzzlesSolved} solved)`
        : null;
    case "D":
      return signals.matePuzzlesSolved >= 5
        ? `Credited via Checkmate Puzzles (${signals.matePuzzlesSolved} solved)`
        : null;
    case "E":
      return signals.openingUnitsCompleted >= 1
        ? `Credited via Opening Academy (${signals.openingUnitsCompleted} unit${signals.openingUnitsCompleted === 1 ? "" : "s"})`
        : null;
    case "F":
      return (signals.positionalDone ?? 0) >= 4
        ? `Credited via Positional Trainer (${signals.positionalDone} completed)`
        : null;
    case "G":
      return (signals.scenarioOrThinkingDone ?? 0) >= 4
        ? `Credited via Scenario & Thinking Drills (${signals.scenarioOrThinkingDone} completed)`
        : null;
    case "H":
      return (signals.calculationDone ?? 0) >= 4
        ? `Credited via Calculation Trainer (${signals.calculationDone} completed)`
        : null;
    case "I":
      return signals.endgamesCompleted >= 4
        ? `Credited via Endgame Lab (${signals.endgamesCompleted} completed)`
        : null;
    case "J":
      return signals.sparringPlayed >= 2 && signals.reviewsCompleted >= 1
        ? "Credited via Sparring & Game Review"
        : null;
    default:
      return null;
  }
}

export function evaluateModuleAccess(
  progress: readonly CurriculumProgress[],
  signals: ExistingMasterySignals = EMPTY_SIGNALS,
  now = Date.now(),
): Record<ModuleCode, ModuleAccessState> {
  const byModule = new Map<ModuleCode, CurriculumProgress[]>();
  for (const row of progress) {
    const list = byModule.get(row.module) ?? [];
    list.push(row);
    byModule.set(row.module, list);
  }

  const satisfied = new Set<ModuleCode>();
  const creditByCode = new Map<ModuleCode, string | null>();
  const completedCount = new Map<ModuleCode, number>();

  for (const meta of MODULES) {
    const rows = byModule.get(meta.code) ?? [];
    const done = rows.filter((r) => r.completed).length;
    completedCount.set(meta.code, done);
    const credit = creditReasonForModule(meta.code, signals);
    creditByCode.set(meta.code, credit);
    if ((meta.lessonCount > 0 && done >= meta.lessonCount) || credit !== null) {
      satisfied.add(meta.code);
    }
  }

  const result = {} as Record<ModuleCode, ModuleAccessState>;
  for (const meta of MODULES) {
    const rows = byModule.get(meta.code) ?? [];
    const done = completedCount.get(meta.code) ?? 0;
    const dueCount = rows.filter((r) => r.dueAt <= now).length;
    const unmetPrereqs = meta.prereqs.filter((pre) => !satisfied.has(pre));
    const credit = creditByCode.get(meta.code) ?? null;
    const completed =
      (meta.lessonCount > 0 && done >= meta.lessonCount) || credit !== null;

    result[meta.code] = {
      code: meta.code,
      unlocked: unmetPrereqs.length === 0,
      completed,
      completedLessons: done,
      totalLessons: meta.lessonCount,
      dueCount,
      creditedVia: done >= meta.lessonCount ? null : credit,
      unmetPrereqs,
      canTestOut: meta.status === "ready",
    };
  }

  return result;
}

export function curriculumSummary(
  progress: readonly CurriculumProgress[],
  signals: ExistingMasterySignals = EMPTY_SIGNALS,
  now = Date.now(),
): CurriculumSummary {
  const access = evaluateModuleAccess(progress, signals, now);
  let completedModules = 0;
  let nextUnlocked: ModuleCode | null = null;
  let nextAny: ModuleCode | null = null;

  for (const meta of MODULES) {
    const state = access[meta.code];
    if (state.completed) {
      completedModules++;
      continue;
    }
    if (meta.status === "ready") {
      if (!nextUnlocked && state.unlocked) nextUnlocked = meta.code;
      if (!nextAny) nextAny = meta.code;
    }
  }

  const dueRows = progress
    .filter((r) => r.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);

  return {
    completedModules,
    totalModules: MODULES.length,
    dueCount: dueRows.length,
    dueModule: dueRows[0]?.module ?? null,
    dueLessonId: dueRows[0]?.id ?? null,
    nextModule: nextUnlocked ?? nextAny,
  };
}
