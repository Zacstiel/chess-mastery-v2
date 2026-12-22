import { beforeAll, describe, expect, it } from "vitest";
import {
  BACKUP_SCHEMA_VERSION,
  parseBackup,
  serializeBackup,
} from "../backup";
import { loadAllUnits } from "../content";
import { schedule } from "../schedule";
import { defaults, type Session } from "../store";
import { advance, initial, migrate, type Training } from "../training";
import {
  curriculumSummary,
  EMPTY_SIGNALS,
  evaluateModuleAccess,
  MODULES,
} from "./catalog";
import { applyLessonStage, evaluateCurriculumMove } from "./engine";
import type {
  CurriculumBackup,
  CurriculumExercise,
  CurriculumProgress,
} from "./types";

const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);
const START_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const DUAL_MATE_FEN = "6k1/5ppp/8/8/8/1Q6/8/R3K3 w - - 0 1";

beforeAll(async () => {
  await loadAllUnits();
});

function createBackupFixture(): { session: Session; training: Training } {
  const session: Session = {
    ...defaults,
    moves: ["e4", "e5", "Nf3", "Nc6"],
    cursor: 2,
    flipped: false,
    theme: 0,
  };
  const base = migrate(initial, NOW);
  const m1Card = schedule("m1", undefined, "clean", NOW);
  const training = advance(
    {
      ...base,
      stage: "Independent",
      index: 1,
      played: "Bf4",
      due: { m1: m1Card },
    },
    NOW + 1000,
  );
  return { session, training };
}

function makeCompletedLesson(
  id: string,
  module: CurriculumProgress["module"],
): CurriculumProgress {
  return {
    id,
    module,
    dueAt: NOW + 86_400_000,
    completed: true,
    testedOut: false,
    independentClean: 1,
    transferClean: 1,
    attempts: 2,
    updatedAt: NOW,
  };
}

describe("evaluateCurriculumMove", () => {
  const standardExercise: Pick<
    CurriculumExercise,
    "best" | "accept" | "commonMistakes"
  > = {
    best: "e4",
    accept: ["e4", "d4"],
    commonMistakes: [
      {
        san: "f3",
        why: "Weakens the king's e1-h4 diagonal without helping development.",
        reply: "e5",
      },
    ],
  };

  it("auto-accepts an alternate legal checkmate not listed in best or accept", () => {
    const result = evaluateCurriculumMove(
      DUAL_MATE_FEN,
      {
        best: "Ra8#",
        accept: ["Ra8#"],
        commonMistakes: [],
      },
      { from: "b3", to: "b8" },
    );

    expect(result.status).toBe("mate");
    if (result.status !== "mate") throw new Error("Expected mate result");
    expect(result.san).toBe("Qb8#");
    expect(result.uci).toBe("b3b8");
  });

  it("accepts both best (isBest: true) and valid alternatives in accept (isBest: false)", () => {
    const bestRes = evaluateCurriculumMove(START_FEN, standardExercise, {
      from: "e2",
      to: "e4",
    });
    expect(bestRes.status).toBe("correct");
    if (bestRes.status !== "correct") throw new Error("Expected correct");
    expect(bestRes.san).toBe("e4");
    expect(bestRes.isBest).toBe(true);

    const altRes = evaluateCurriculumMove(START_FEN, standardExercise, {
      from: "d2",
      to: "d4",
    });
    expect(altRes.status).toBe("correct");
    if (altRes.status !== "correct") throw new Error("Expected correct");
    expect(altRes.san).toBe("d4");
    expect(altRes.isBest).toBe(false);
  });

  it("detects a listed commonMistake with why and optional reply", () => {
    const result = evaluateCurriculumMove(START_FEN, standardExercise, {
      from: "f2",
      to: "f3",
    });

    expect(result.status).toBe("mistake");
    if (result.status !== "mistake") throw new Error("Expected mistake");
    expect(result.san).toBe("f3");
    expect(result.why).toContain("diagonal");
    expect(result.reply).toBe("e5");
  });

  it("returns wrong for other legal moves and illegal for illegal moves or malformed FEN", () => {
    const wrong = evaluateCurriculumMove(START_FEN, standardExercise, {
      from: "c2",
      to: "c4",
    });
    expect(wrong.status).toBe("wrong");
    if (wrong.status === "wrong") {
      expect(wrong.san).toBe("c4");
    }

    const illegalMove = evaluateCurriculumMove(START_FEN, standardExercise, {
      from: "e1",
      to: "e5",
    });
    expect(illegalMove).toEqual({ status: "illegal" });

    const badFen = evaluateCurriculumMove("not-a-valid-fen", standardExercise, {
      from: "e2",
      to: "e4",
    });
    expect(badFen).toEqual({ status: "illegal" });
  });
});

describe("evaluateModuleAccess", () => {
  it("unlocks only Module A with empty progress/signals and enables test-out on ready modules", () => {
    const access = evaluateModuleAccess([], EMPTY_SIGNALS, NOW);

    expect(access.A.unlocked).toBe(true);
    expect(access.A.unmetPrereqs).toEqual([]);

    expect(access.B.unlocked).toBe(false);
    expect(access.B.unmetPrereqs).toEqual(["A"]);
    expect(access.E.unlocked).toBe(false);
    expect(access.E.unmetPrereqs).toEqual(["A"]);
    expect(access.I.unlocked).toBe(false);
    expect(access.I.unmetPrereqs).toContain("A");

    for (const meta of MODULES) {
      expect(access[meta.code].canTestOut).toBe(meta.status === "ready");
    }
  });

  it("recognizes prior mastery from placement, puzzles, openings, and endgames", () => {
    const placed = evaluateModuleAccess(
      [],
      { ...EMPTY_SIGNALS, placementScore: 4 },
      NOW,
    );
    expect(placed.A.completed).toBe(true);
    expect(placed.A.creditedVia).toContain("Placement");
    expect(placed.B.completed).toBe(true);
    expect(placed.B.creditedVia).toContain("Placement");
    expect(placed.C.unlocked).toBe(true);
    expect(placed.D.unlocked).toBe(true);
    expect(placed.E.unlocked).toBe(true);

    const puzzles = evaluateModuleAccess(
      [],
      { ...EMPTY_SIGNALS, puzzlesSolved: 10 },
      NOW,
    );
    expect(puzzles.C.completed).toBe(true);
    expect(puzzles.C.creditedVia).toContain("Tactical Puzzles");

    const mates = evaluateModuleAccess(
      [],
      { ...EMPTY_SIGNALS, matePuzzlesSolved: 5 },
      NOW,
    );
    expect(mates.D.completed).toBe(true);
    expect(mates.D.creditedVia).toContain("Checkmate Puzzles");

    const openings = evaluateModuleAccess(
      [],
      { ...EMPTY_SIGNALS, openingUnitsCompleted: 1 },
      NOW,
    );
    expect(openings.E.completed).toBe(true);
    expect(openings.E.creditedVia).toContain("Opening Academy");

    const endgames = evaluateModuleAccess(
      [],
      { ...EMPTY_SIGNALS, endgamesCompleted: 4 },
      NOW,
    );
    expect(endgames.I.completed).toBe(true);
    expect(endgames.I.creditedVia).toContain("Endgame Lab");

    const trainers = evaluateModuleAccess(
      [],
      {
        ...EMPTY_SIGNALS,
        positionalDone: 4,
        scenarioOrThinkingDone: 4,
        calculationDone: 4,
      },
      NOW,
    );
    expect(trainers.F.completed).toBe(true);
    expect(trainers.F.creditedVia).toContain("Positional Trainer");
    expect(trainers.G.completed).toBe(true);
    expect(trainers.G.creditedVia).toContain("Scenario & Thinking");
    expect(trainers.H.completed).toBe(true);
    expect(trainers.H.creditedVia).toContain("Calculation Trainer");
  });

  it("summarizes curriculum progress, due FSRS lessons, and next recommended module", () => {
    const empty = curriculumSummary([], EMPTY_SIGNALS, NOW);
    expect(empty.completedModules).toBe(0);
    expect(empty.totalModules).toBe(10);
    expect(empty.dueCount).toBe(0);
    expect(empty.nextModule).toBe("A");

    const dueCard: CurriculumProgress = {
      ...makeCompletedLesson("F1", "F"),
      dueAt: NOW - 1000,
    };
    const withDue = curriculumSummary(
      [dueCard],
      { ...EMPTY_SIGNALS, placementScore: 4, openingUnitsCompleted: 1 },
      NOW,
    );
    expect(withDue.completedModules).toBe(3);
    expect(withDue.dueCount).toBe(1);
    expect(withDue.dueModule).toBe("F");
    expect(withDue.dueLessonId).toBe("F1");
    expect(withDue.nextModule).toBe("C");
  });

  it("unlocks B and E when all 3 lessons in Module A are explicitly completed", () => {
    const progress: CurriculumProgress[] = [
      makeCompletedLesson("A1", "A"),
      makeCompletedLesson("A2", "A"),
      makeCompletedLesson("A3", "A"),
    ];

    const access = evaluateModuleAccess(progress, EMPTY_SIGNALS, NOW);
    expect(access.A.completed).toBe(true);
    expect(access.A.completedLessons).toBe(3);
    expect(access.A.creditedVia).toBeNull();
    expect(access.B.unlocked).toBe(true);
    expect(access.E.unlocked).toBe(true);
    expect(access.C.unlocked).toBe(false);
  });
});

describe("applyLessonStage", () => {
  const lesson = { id: "A1", module: "A" as const };

  it("does not schedule an FSRS memory card or mark completed on guided stage", () => {
    const { progress, attempt } = applyLessonStage(
      undefined,
      lesson,
      "guided",
      "clean",
      NOW,
    );

    expect(progress.memory).toBeUndefined();
    expect(progress.dueAt).toBe(Number.MAX_SAFE_INTEGER);
    expect(progress.completed).toBe(false);
    expect(progress.attempts).toBe(1);
    expect(attempt.stage).toBe("guided");
    expect(attempt.lessonId).toBe("A1");
  });

  it("schedules an FSRS card and increments independentClean on independent stage", () => {
    const { progress } = applyLessonStage(
      undefined,
      lesson,
      "independent",
      "clean",
      NOW,
    );

    expect(progress.memory?.dueAt).toBeInstanceOf(Date);
    expect(progress.independentClean).toBe(1);
    expect(progress.completed).toBe(false);
    expect(progress.testedOut).toBe(false);
  });

  it("marks completed, testedOut, increments transferClean, and schedules FSRS on transfer testOut pass", () => {
    const { progress } = applyLessonStage(
      undefined,
      lesson,
      "transfer",
      "clean",
      NOW,
      { testOut: true },
    );

    expect(progress.completed).toBe(true);
    expect(progress.testedOut).toBe(true);
    expect(progress.transferClean).toBe(1);
    expect(progress.memory?.dueAt).toBeInstanceOf(Date);
    expect(Number.isFinite(progress.dueAt)).toBe(true);
  });

  it("does not mark completed or testedOut when transfer stage outcome is failed", () => {
    const { progress } = applyLessonStage(
      undefined,
      lesson,
      "transfer",
      "failed",
      NOW,
      { testOut: true },
    );

    expect(progress.completed).toBe(false);
    expect(progress.testedOut).toBe(false);
    expect(progress.transferClean).toBe(0);
    expect(progress.memory?.dueAt).toBeInstanceOf(Date);
  });
});

describe("backup v5 curriculum and backward compatibility", () => {
  it("round-trips schemaVersion 5 backup with curriculum FSRS Date revival and attempts", () => {
    const { session, training } = createBackupFixture();
    const { progress, attempt } = applyLessonStage(
      undefined,
      { id: "A1", module: "A" },
      "transfer",
      "clean",
      NOW,
      { testOut: true },
    );
    const curriculum: CurriculumBackup = {
      progress: [progress],
      attempts: [attempt],
    };

    const json = serializeBackup(
      session,
      training,
      undefined,
      undefined,
      undefined,
      curriculum,
    );
    const parsedPayload = JSON.parse(json) as { schemaVersion: number };
    expect(parsedPayload.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(parsedPayload.schemaVersion).toBe(5);

    const parsed = parseBackup(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error);

    expect(parsed.curriculum).toBeDefined();
    expect(parsed.curriculum!.progress).toHaveLength(1);
    expect(parsed.curriculum!.progress[0].id).toBe("A1");
    expect(parsed.curriculum!.progress[0].memory?.dueAt).toBeInstanceOf(Date);
    expect(parsed.curriculum!.progress[0].memory?.lastReviewAt).toBeInstanceOf(
      Date,
    );
    expect(parsed.curriculum!.attempts).toEqual([attempt]);
  });

  it("accepts legacy schemaVersion 1, 2, 3, and 4 backups with curriculum undefined", () => {
    const { session, training } = createBackupFixture();
    const baseV5 = JSON.parse(serializeBackup(session, training)) as Record<
      string,
      unknown
    >;

    for (const version of [1, 2, 3, 4] as const) {
      const legacy: Record<string, unknown> = {
        app: baseV5.app,
        schemaVersion: version,
        exportedAt: baseV5.exportedAt,
        session: baseV5.session,
        training: baseV5.training,
      };
      if (version >= 3) legacy.reviews = baseV5.reviews;
      if (version >= 4) legacy.play = baseV5.play;

      const result = parseBackup(JSON.stringify(legacy));
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(`v${version} failed: ${result.error}`);
      expect(result.curriculum).toBeUndefined();
    }
  });

  it("rejects malformed curriculum payloads such as mismatched module and lesson id", () => {
    const { session, training } = createBackupFixture();
    const payload = JSON.parse(serializeBackup(session, training)) as {
      curriculum: { progress: Record<string, unknown>[]; attempts: unknown[] };
    };

    payload.curriculum.progress.push({
      id: "B1",
      module: "A",
      dueAt: NOW,
      completed: true,
      testedOut: false,
      independentClean: 1,
      transferClean: 1,
      attempts: 1,
      updatedAt: NOW,
    });

    const result = parseBackup(JSON.stringify(payload));
    expect(result.ok).toBe(false);
  });
});
