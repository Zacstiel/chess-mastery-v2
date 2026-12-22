import { db, enqueueDbWrite } from "../store";
import { initial } from "../training";
import { units } from "../academy";
import { drillIndex } from "../drills";
import { EMPTY_SIGNALS } from "./catalog";
import type {
  CurriculumAttempt,
  CurriculumProgress,
  ExistingMasterySignals,
} from "./types";

const MAX_ATTEMPTS = 500;
const MATE_THEMES = new Set([
  "mateIn1",
  "mateIn2",
  "backRankMate",
  "smotheredMate",
]);

export async function loadCurriculumState(): Promise<{
  progress: CurriculumProgress[];
  attempts: CurriculumAttempt[];
  signals: ExistingMasterySignals;
}> {
  const [
    progress,
    attempts,
    training,
    puzzleProfile,
    endgameProgress,
    sparringProfile,
    reviewGames,
  ] = await db.transaction(
    "r",
    [
      db.curriculumProgress,
      db.curriculumAttempts,
      db.progress,
      db.puzzleProfile,
      db.endgameProgress,
      db.sparringProfile,
      db.reviewGames,
    ],
    () =>
      Promise.all([
        db.curriculumProgress.toArray(),
        db.curriculumAttempts
          .orderBy("at")
          .reverse()
          .limit(MAX_ATTEMPTS)
          .toArray(),
        db.progress.get(initial.lessonId),
        db.puzzleProfile.get("main"),
        db.endgameProgress.toArray(),
        db.sparringProfile.get("main"),
        db.reviewGames.toArray(),
      ]),
  );

  const placementScore = training?.answers.length===5
    ? training.answers.filter(Boolean).length
    : 0;
  const openingUnitsCompleted = training
    ? Object.values(units).filter((u) =>
        u.scenario.every((id) =>
          training.log.some(
            (e) => e.id === id && e.stage === "Scenario" && e.outcome === "clean",
          ),
        ),
      ).length
    : 0;

  const posIds = new Set<string>();
  const midIds = new Set<string>();
  const calcIds = new Set<string>();
  if (training) {
    for (const entry of training.log) {
      if (entry.stage !== "Trainer" || entry.outcome === "failed") continue;
      const meta = drillIndex[entry.id];
      if (!meta) continue;
      if (meta.module === "positional") posIds.add(`${meta.n}`);
      else if (meta.module === "scenario" || meta.module === "thinking") {
        midIds.add(`${meta.module}-${meta.n}`);
      } else if (meta.module === "calculation") calcIds.add(`${meta.n}`);
    }
  }

  const puzzlesSolved = puzzleProfile?.solved ?? 0;
  let matePuzzlesSolved = 0;
  if (puzzleProfile) {
    for (const [theme, stat] of Object.entries(puzzleProfile.themeStats)) {
      if (MATE_THEMES.has(theme)) matePuzzlesSolved += stat.solved;
    }
  }
  const endgamesCompleted = endgameProgress.filter((e) => e.days.length > 0).length;
  const sparringPlayed = sparringProfile?.played ?? 0;
  const reviewsCompleted = reviewGames.filter((g) => g.complete).length;

  return {
    progress,
    attempts: [...attempts].reverse(),
    signals: {
      ...EMPTY_SIGNALS,
      placementScore,
      openingUnitsCompleted,
      puzzlesSolved,
      matePuzzlesSolved,
      endgamesCompleted,
      sparringPlayed,
      reviewsCompleted,
      positionalDone: posIds.size,
      scenarioOrThinkingDone: midIds.size,
      calculationDone: calcIds.size,
    },
  };
}

export async function saveCurriculumOutcome(
  nextProgress: CurriculumProgress,
  attempt: CurriculumAttempt,
): Promise<void> {
  await enqueueDbWrite(() =>
    db.transaction(
      "rw",
      [db.curriculumProgress, db.curriculumAttempts],
      async () => {
        await db.curriculumProgress.put(nextProgress);
        await db.curriculumAttempts.put(attempt);
        const total = await db.curriculumAttempts.count();
        if (total > MAX_ATTEMPTS) {
          const oldest = await db.curriculumAttempts
            .orderBy("at")
            .limit(total - MAX_ATTEMPTS)
            .primaryKeys();
          if (oldest.length) await db.curriculumAttempts.bulkDelete(oldest);
        }
      },
    ),
  );
}
