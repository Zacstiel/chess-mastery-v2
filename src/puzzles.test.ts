import { beforeAll, describe, expect, it } from "vitest";
import {
  BACKUP_APP,
  parseBackup,
  serializeBackup,
} from "./backup";
import { loadAllUnits } from "./content";
import { puzzleFocus } from "./director";
import {
  advanceSurvival,
  createPuzzleProfile,
  createSurvivalState,
  evaluatePuzzleMove,
  resolveWeakThemes,
  selectNextPuzzle,
  updatePuzzleRating,
} from "./puzzles";
import type {
  PuzzleBackupData,
  PuzzleLogEntry,
  PuzzleProfile,
  StoredPuzzle,
} from "./puzzleTypes";
import { schedule } from "./schedule";
import { defaults, type Session } from "./store";
import { advance, initial, migrate, type Training } from "./training";

const NOW = Date.UTC(2026, 0, 10);

// Valid chess.js FEN where White has two immediate mate-in-1 moves: Ra8# (a1a8) and Qb8# (b3b8).
const DUAL_MATE_FEN = "6k1/5ppp/8/8/8/1Q6/8/R3K3 w - - 0 1";

beforeAll(async () => {
  await loadAllUnits();
});

function makePuzzle(
  id: string,
  rating: number,
  themes: string[] = ["fork"],
): StoredPuzzle {
  return {
    id,
    packId: "pack-core",
    fen: DUAL_MATE_FEN,
    startFen: DUAL_MATE_FEN,
    moves: ["a1a8"],
    rating,
    themes,
    primaryTheme: themes[0] ?? "fork",
    hint: "Look for a forcing move.",
    explanation: "Deliver a forcing tactic.",
  };
}

function makeBackupFixture(): { session: Session; training: Training } {
  const session: Session = {
    ...defaults,
    moves: ["d4", "d5", "Bf4", "Nf6"],
    cursor: 2,
    flipped: true,
    theme: 1,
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

describe("createPuzzleProfile", () => {
  it("defaults to rating 1000 when no placement answers are given", () => {
    const profile = createPuzzleProfile(undefined, NOW);
    expect(profile).toEqual({
      id: "main",
      rating: 1000,
      rd: 220,
      solved: 0,
      failed: 0,
      streak: 0,
      bestStreak: 0,
      survivalBest: 0,
      themeStats: {},
      updatedAt: NOW,
    });
  });

  it("calibrates placement score from 0/5 (750) to 5/5 (1250)", () => {
    expect(
      createPuzzleProfile([false, false, false, false, false], NOW).rating,
    ).toBe(750);
    expect(
      createPuzzleProfile([true, true, true, false, false], NOW).rating,
    ).toBe(1050);
    expect(
      createPuzzleProfile([true, true, true, true, true], NOW).rating,
    ).toBe(1250);
  });
});

describe("evaluatePuzzleMove", () => {
  it("auto-accepts any alternate legal checkmate even when UCI differs", () => {
    const res = evaluatePuzzleMove(DUAL_MATE_FEN, "a1a8", {
      from: "b3",
      to: "b8",
    });
    expect(res.status).toBe("mate");
    if (res.status === "mate") {
      expect(res.san).toBe("Qb8#");
      expect(res.uci).toBe("b3b8");
    }
  });

  it("returns correct when played move matches expectedUci without mate", () => {
    const res = evaluatePuzzleMove(DUAL_MATE_FEN, "b3e3", {
      from: "b3",
      to: "e3",
    });
    expect(res.status).toBe("correct");
    if (res.status === "correct") {
      expect(res.san).toBe("Qe3");
      expect(res.uci).toBe("b3e3");
    }
  });

  it("returns wrong for a legal non-mate move that does not match expectedUci", () => {
    const res = evaluatePuzzleMove(DUAL_MATE_FEN, "a1a8", {
      from: "b3",
      to: "e3",
    });
    expect(res.status).toBe("wrong");
    if (res.status === "wrong") {
      expect(res.san).toBe("Qe3");
      expect(res.uci).toBe("b3e3");
    }
  });

  it("returns illegal for illegal moves and malformed FENs", () => {
    expect(
      evaluatePuzzleMove(DUAL_MATE_FEN, "a1a8", { from: "e1", to: "e5" }),
    ).toEqual({ status: "illegal" });
    expect(
      evaluatePuzzleMove("invalid-fen-string", "a1a8", { from: "a1", to: "a8" }),
    ).toEqual({ status: "illegal" });
  });
});

describe("updatePuzzleRating", () => {
  it("raises rating, increments solved/streak, decays rd, and updates themeStats on clean solve", () => {
    const base = createPuzzleProfile(undefined, NOW);
    const updated = updatePuzzleRating(
      base,
      { rating: 1100, themes: ["fork", "pin"] },
      "clean",
      NOW + 5000,
    );

    expect(updated.rating).toBeGreaterThan(base.rating);
    expect(updated.solved).toBe(1);
    expect(updated.failed).toBe(0);
    expect(updated.streak).toBe(1);
    expect(updated.bestStreak).toBe(1);
    expect(updated.rd).toBeLessThan(base.rd);
    expect(updated.updatedAt).toBe(NOW + 5000);
    expect(updated.themeStats.fork).toEqual({
      seen: 1,
      solved: 1,
      failed: 0,
      lastAt: NOW + 5000,
    });
    expect(updated.themeStats.pin).toEqual({
      seen: 1,
      solved: 1,
      failed: 0,
      lastAt: NOW + 5000,
    });
  });

  it("never grants a positive rating delta on assisted solve and resets streak", () => {
    const base: PuzzleProfile = {
      ...createPuzzleProfile(undefined, NOW),
      rating: 800,
      streak: 4,
      bestStreak: 4,
    };
    const updated = updatePuzzleRating(
      base,
      { rating: 2000, themes: ["fork"] },
      "assisted",
      NOW + 5000,
    );

    expect(updated.rating).toBeLessThanOrEqual(base.rating);
    expect(updated.rating).toBe(800);
    expect(updated.solved).toBe(1);
    expect(updated.streak).toBe(0);
    expect(updated.bestStreak).toBe(4);
  });

  it("lowers rating, increments failed, resets streak, and records themeStats.failed", () => {
    const base: PuzzleProfile = {
      ...createPuzzleProfile(undefined, NOW),
      rating: 1100,
      streak: 3,
      bestStreak: 5,
    };
    const updated = updatePuzzleRating(
      base,
      { rating: 1000, themes: ["hangingPiece"] },
      "failed",
      NOW + 2000,
    );

    expect(updated.rating).toBeLessThan(base.rating);
    expect(updated.solved).toBe(0);
    expect(updated.failed).toBe(1);
    expect(updated.streak).toBe(0);
    expect(updated.bestStreak).toBe(5);
    expect(updated.themeStats.hangingPiece).toEqual({
      seen: 1,
      solved: 0,
      failed: 1,
      lastAt: NOW + 2000,
    });
  });

  it("clamps rd at minimum 65 and rating within [400, 2200]", () => {
    const lowProfile: PuzzleProfile = {
      ...createPuzzleProfile(undefined, NOW),
      rating: 405,
      rd: 65,
    };
    const afterLowFail = updatePuzzleRating(
      lowProfile,
      { rating: 400, themes: ["fork"] },
      "failed",
      NOW + 1000,
    );
    expect(afterLowFail.rating).toBe(400);
    expect(afterLowFail.rd).toBe(65);

    const highProfile: PuzzleProfile = {
      ...createPuzzleProfile(undefined, NOW),
      rating: 2195,
      rd: 66,
    };
    const afterHighClean = updatePuzzleRating(
      highProfile,
      { rating: 2200, themes: ["fork"] },
      "clean",
      NOW + 1000,
    );
    expect(afterHighClean.rating).toBe(2200);
    expect(afterHighClean.rd).toBe(65);
  });
});

describe("survival state machine & puzzle selection", () => {
  it("initializes survival with active=true, strikes=0, maxStrikes=3 and deactivates after 3 strikes", () => {
    let state = createSurvivalState();
    expect(state).toEqual({
      active: true,
      step: 0,
      solved: 0,
      strikes: 0,
      maxStrikes: 3,
      usedIds: [],
    });

    state = advanceSurvival(state, true, "p1");
    expect(state.step).toBe(1);
    expect(state.solved).toBe(1);
    expect(state.strikes).toBe(0);
    expect(state.active).toBe(true);
    expect(state.usedIds).toEqual(["p1"]);

    state = advanceSurvival(state, false, "p2");
    expect(state.strikes).toBe(1);
    expect(state.active).toBe(true);

    state = advanceSurvival(state, false, "p3");
    expect(state.strikes).toBe(2);
    expect(state.active).toBe(true);

    state = advanceSurvival(state, false, "p4");
    expect(state.strikes).toBe(3);
    expect(state.active).toBe(false);
    expect(state.usedIds).toEqual(["p1", "p2", "p3", "p4"]);

    // Further calls while inactive do not increment step/solved/strikes.
    const afterEnd = advanceSurvival(state, true, "p4");
    expect(afterEnd).toEqual(state);
  });

  it("selects ascending difficulty (650 + step * 45) and skips usedIds in survival mode", () => {
    const profile = createPuzzleProfile(undefined, NOW);
    const puzzles = [
      makePuzzle("p-650", 650),
      makePuzzle("p-740", 740),
      makePuzzle("p-830", 830),
    ];

    const step0 = selectNextPuzzle(puzzles, profile, [], {
      mode: "survival",
      survivalStep: 0,
      excludeIds: [],
    });
    expect(step0?.id).toBe("p-650");

    // Step 2 targets 650 + 2 * 45 = 740; excluding p-650 also ensures usedIds are skipped.
    const step2 = selectNextPuzzle(puzzles, profile, [], {
      mode: "survival",
      survivalStep: 2,
      excludeIds: ["p-650"],
    });
    expect(step2?.id).toBe("p-740");

    // Step 4 targets 830.
    const step4 = selectNextPuzzle(puzzles, profile, [], {
      mode: "survival",
      survivalStep: 4,
      excludeIds: ["p-650", "p-740"],
    });
    expect(step4?.id).toBe("p-830");
  });

  it("selects unseen near-rating puzzles in adaptive, theme, and weak modes and falls back cleanly", () => {
    const profile = { ...createPuzzleProfile(undefined, NOW), rating: 1000 };
    const puzzles = [
      makePuzzle("fork-seen", 1000, ["fork"]),
      makePuzzle("fork-far", 1400, ["fork"]),
      makePuzzle("pin-near", 1020, ["pin"]),
      makePuzzle("mate-failed", 990, ["mateIn1"]),
    ];
    const logs: PuzzleLogEntry[] = [
      {
        puzzleId: "fork-seen",
        packId: "pack-core",
        themes: ["fork"],
        outcome: "clean",
        ratingBefore: 1000,
        ratingAfter: 1010,
        puzzleRating: 1000,
        at: NOW - 2000,
      },
      {
        puzzleId: "mate-failed",
        packId: "pack-core",
        themes: ["mateIn1"],
        outcome: "failed",
        ratingBefore: 1000,
        ratingAfter: 985,
        puzzleRating: 990,
        at: NOW - 1000,
      },
    ];

    // Adaptive prefers unseen near-rating puzzle (pin-near at 1020 over fork-far at 1400).
    expect(
      selectNextPuzzle(puzzles, profile, logs, { mode: "adaptive" })?.id,
    ).toBe("pin-near");

    // Theme filters by requested theme and picks unseen over seen.
    expect(
      selectNextPuzzle(puzzles, profile, logs, {
        mode: "theme",
        theme: "fork",
      })?.id,
    ).toBe("fork-far");

    // Weak filters by weakThemes; when all unseen are excluded, falls back to failedPreviously.
    expect(
      selectNextPuzzle(puzzles, profile, logs, {
        mode: "weak",
        weakThemes: ["mateIn1", "fork"],
        excludeIds: ["fork-far"],
      })?.id,
    ).toBe("mate-failed");

    // Falls back to full pool when excludeIds covers everything.
    expect(
      selectNextPuzzle(puzzles, profile, logs, {
        mode: "adaptive",
        excludeIds: puzzles.map((p) => p.id),
      })?.id,
    ).toBe("pin-near");
  });
});

describe("resolveWeakThemes & director.puzzleFocus", () => {
  it("maps blunder motifs to canonical themes, combines puzzle miss rates, and respects availableThemes", () => {
    const profile: PuzzleProfile = {
      ...createPuzzleProfile(undefined, NOW),
      themeStats: {
        fork: { seen: 4, solved: 1, failed: 3, lastAt: NOW },
        pin: { seen: 5, solved: 4, failed: 1, lastAt: NOW },
      },
    };

    const all = resolveWeakThemes(
      {
        "Loose piece": 1,
        "Knight fork": 2,
        "Missed threat": 1,
        "Premature attack": 1,
      },
      profile,
    );

    const themes = all.map((entry) => entry.theme);
    expect(themes[0]).toBe("fork"); // 2 * 3 from Knight fork + (3*2 + 0.75*4) from miss rate
    expect(themes).toEqual(
      expect.arrayContaining([
        "hangingPiece",
        "fork",
        "pin",
        "skewer",
        "discoveredAttack",
        "backRankMate",
        "defensiveMove",
        "trappedPiece",
        "deflection",
        "mateIn1",
      ]),
    );

    const filtered = resolveWeakThemes(
      {
        "Loose piece": 2,
        "Knight fork": 1,
      },
      profile,
      ["hangingPiece"],
    );
    expect(filtered.map((item) => item.theme)).toEqual(["hangingPiece"]);
  });

  it("puzzleFocus returns top weak theme from training blunders/profile or null when clean", () => {
    const cleanTraining = migrate(initial, NOW);
    const cleanProfile = createPuzzleProfile(undefined, NOW);
    expect(puzzleFocus(cleanTraining, cleanProfile)).toBeNull();

    const trainingWithBlunder: Training = {
      ...cleanTraining,
      log: [
        {
          id: "blunder-2-0", // module="blunder", n=2 -> motif="Knight fork"
          stage: "Trainer",
          outcome: "failed",
          san: "Nxd5",
          at: NOW,
        },
      ],
    };

    const focus = puzzleFocus(trainingWithBlunder, cleanProfile);
    expect(focus).not.toBeNull();
    expect(focus?.theme).toBe("fork");
    expect(focus?.reason).toContain("Knight fork");
  });
});

describe("backup compatibility with puzzles", () => {
  it("parses a legacy schemaVersion 1 backup without puzzles cleanly", () => {
    const { session, training } = makeBackupFixture();
    const legacyJson = JSON.stringify({
      app: BACKUP_APP,
      schemaVersion: 1,
      exportedAt: new Date(NOW).toISOString(),
      session,
      training,
    });

    const parsed = parseBackup(legacyJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.puzzles).toBeUndefined();
  });

  it("round-trips a schemaVersion 2 backup containing puzzles data", () => {
    const { session, training } = makeBackupFixture();
    const puzzleData: PuzzleBackupData = {
      profile: {
        ...createPuzzleProfile([true, true, false, false, false], NOW),
        solved: 2,
        failed: 1,
        streak: 1,
        bestStreak: 2,
        survivalBest: 5,
        themeStats: {
          fork: { seen: 3, solved: 2, failed: 1, lastAt: NOW },
        },
      },
      logs: [
        {
          puzzleId: "p-1",
          packId: "pack-core",
          themes: ["fork"],
          outcome: "clean",
          ratingBefore: 950,
          ratingAfter: 968,
          puzzleRating: 980,
          at: NOW,
        },
      ],
      installedPackIds: ["pack-core", "pack-core"],
    };

    const json = serializeBackup(session, training, puzzleData);
    const parsed = parseBackup(json);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.puzzles).toBeDefined();
    expect(parsed.puzzles?.profile.rating).toBe(950);
    expect(parsed.puzzles?.profile.themeStats.fork.solved).toBe(2);
    expect(parsed.puzzles?.logs).toEqual(puzzleData.logs);
    expect(parsed.puzzles?.installedPackIds).toEqual(["pack-core"]);
  });

  it("rejects invalid puzzles payloads (out-of-range rating or invalid outcome)", () => {
    const { session, training } = makeBackupFixture();
    const baseProfile = createPuzzleProfile(undefined, NOW);

    const outOfRange = JSON.parse(
      serializeBackup(session, training, {
        profile: baseProfile,
        logs: [],
        installedPackIds: [],
      }),
    ) as Record<string, unknown>;
    ((outOfRange.puzzles as Record<string, unknown>).profile as Record<
      string,
      unknown
    >).rating = 2500;
    expect(parseBackup(JSON.stringify(outOfRange)).ok).toBe(false);

    const badOutcome = JSON.parse(
      serializeBackup(session, training, {
        profile: baseProfile,
        logs: [
          {
            puzzleId: "p-1",
            packId: "pack-core",
            themes: ["fork"],
            outcome: "clean",
            ratingBefore: 1000,
            ratingAfter: 1015,
            puzzleRating: 1000,
            at: NOW,
          },
        ],
        installedPackIds: [],
      }),
    ) as Record<string, unknown>;
    ((badOutcome.puzzles as Record<string, unknown>).logs as Record<
      string,
      unknown
    >[])[0].outcome = "skipped";
    expect(parseBackup(JSON.stringify(badOutcome)).ok).toBe(false);
  });
});
