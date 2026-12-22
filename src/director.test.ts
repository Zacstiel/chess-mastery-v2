import { describe, it, expect } from "vitest";
import { daily, day, breakdown, startSession } from "./director";
import {
  initial,
  advance,
  migrate,
  park,
  openStage,
  type Training,
  type RecordOfPlay,
} from "./training";
import { transfers } from "./transfer";
const now = Date.UTC(2026, 3, 1);
const plan = { started: now, goal: "Opening recall", days: 90 };
const failed: RecordOfPlay = {
  stage: "Independent",
  id: "m5",
  outcome: "failed",
  san: "c3",
  at: now - 60000,
};
describe("daily training", () => {
  it("preserves progress, due time and cursor from an old session", () => {
    const t = migrate(
      {
        ...initial,
        stage: "Independent",
        index: 4,
        hint: 2,
        log: [failed],
        due: { m5: { dueAt: now } },
      },
      now,
    );
    expect(t.due.m5.dueAt).toBe(now);
    expect(t.due.m5.memory?.reps).toBe(1);
    expect(t.index).toBe(4);
    expect(t.hint).toBe(2);
    expect(migrate(t, now)).toBe(t);
  });
  it("keeps daily cursor separate when a single stage is replayed", () => {
    const t = startSession(initial, daily(initial, now).tasks, now);
    const paused = park(advance({ ...t, played: "d4" }, now));
    const single = openStage(paused, "Deviation", now);
    const back = advance({ ...single, index: 2, played: "axb3" }, now);
    expect(back.stage).toBe("Home");
    expect(back.daily?.index).toBe(1);
    expect(back.log).toHaveLength(2);
  });
  it("prioritizes a prerequisite on a repeated failure and limits work by time", () => {
    const t: Training = {
      ...initial,
      log: [failed, { ...failed, at: now }],
      minutes: 5,
      due: { m5: { dueAt: now } },
    };
    expect(daily(t, now).tasks.slice(0, 2)).toEqual([
      { stage: "Guided", id: "m1" },
      { stage: "Review", id: "m5" },
    ]);
    expect(daily(t, now).tasks.length).toBeLessThan(
      daily({ ...t, minutes: 15 }, now).tasks.length,
    );
  });
  it("measures unseen transfer once per week, separately from recall", () => {
    let t: Training = { ...initial, plan };
    expect(transfers.length).toBeGreaterThanOrEqual(13);
    for (let week = 1; week <= 13; week++) {
      const at = now + day * 7 * week;
      const tasks = daily(t, at).tasks;
      const transfer = tasks.find((a) => a.stage === "Transfer")!;
      expect(transfer).toBeDefined();
      if (week > 1) expect(tasks[0].stage).toBe("Review");
      expect(t.log.some((e) => e.id === transfer.id)).toBe(false);
      t = advance(startSession(t, [transfer], at), at);
      expect(
        daily(t, at + day).tasks.some((task) => task.stage === "Transfer"),
      ).toBe(false);
    }
    expect(
      breakdown(t, now + day * 91).every(
        (s) => s.independent === "Not measured",
      ),
    ).toBe(true);
  });
  it("does not count help or premature repeats as independent reviews", () => {
    const t = advance(
      { ...initial, stage: "Independent", played: "d4", hint: 1 },
      now,
    );
    const replayed = advance({ ...t, index: 0, played: "d4" }, now + 500);
    expect(replayed.due.m1.memory?.reps).toBe(1);
    const center = breakdown(replayed, now + 500)[0];
    expect(center.assisted).toBe("1 / 1");
    expect(center.independent).toBe("1 / 1");
  });
});

it("protects a paused daily session when the review queue is opened separately", () => {
  const session = startSession(initial, daily(initial, now).tasks, now);
  const paused = park(advance({ ...session, played: "d4" }, now));
  const review = startSession(paused, [{ stage: "Review", id: "d5" }], now);
  expect(park(review).daily).toEqual(paused.daily);
});

it("prioritizes the chosen goal during its term and keeps space for new material", () => {
  const practice: RecordOfPlay[] = [
    { ...failed, id: "m1", outcome: "clean" },
    { ...failed, id: "d5", stage: "Deviation", outcome: "clean" },
  ];
  const t: Training = {
    ...initial,
    log: practice,
    plan: { ...plan, days: 7, goal: "Threat recognition" },
    lastTransfer: now + 6 * day,
  };
  expect(daily(t, now).tasks[0].id).toBe("d5");
  expect(daily(t, now + 8 * day).tasks[0].id).toBe("m1");
  expect(
    daily(
      { ...t, minutes: 1, log: practice.map((a) => ({ ...a, seconds: 60 })) },
      now,
    ).tasks,
  ).toEqual([{ stage: "Learn", id: "m1" }]);
});

it("puts a due relearning step ahead of older ordinary reviews", () => {
  const t = advance({ ...initial, stage: "Independent", played: "d4" }, now);
  const lapse = advance(
    { ...t, index: 0, played: "d4", missed: true },
    t.due.m1.dueAt,
  );
  const at = lapse.due.m1.dueAt;
  expect(lapse.due.m1.memory?.lapses).toBe(1);
  const queue = { ...lapse, due: { ...lapse.due, m2: { dueAt: at - 5000 } } };
  expect(daily(queue, at - 1).tasks[0].id).toBe("m2");
  expect(daily(queue, at).tasks[0].id).toBe("m1");
});

import { reviews } from "./director";
import { switchUnit } from "./training";
it("excludes Guided from mastery and failures in breakdown", () => {
  const guided: RecordOfPlay = {
    stage: "Guided",
    id: "m1",
    outcome: "assisted",
    san: "d4",
    at: now,
    assisted: true,
  };
  const clean: RecordOfPlay = {
    stage: "Independent",
    id: "m1",
    outcome: "clean",
    san: "d4",
    at: now + 1000,
    assisted: false,
  };
  const t: Training = {
    ...initial,
    log: [clean, guided, { ...guided, outcome: "failed" }],
  };
  const center = breakdown(t, now + 2000)[0];
  expect(center.mastery).toBe(100);
  expect(center.assisted).toBe("Not measured");
  expect(center.failures).toBe(0);
});

it("labels shared FSRS cards with the practiced Anti-London unit and backfills v4 cardKeys", () => {
  const anti = switchUnit(migrate({ ...initial, stage: "Home" }, now), "anti");
  const played = advance({ ...anti, stage: "Independent", played: "d5" }, now);
  expect(played.due["qgd-m1"]).toBeDefined();
  const list = reviews(played, now);
  expect(list[0].task.id).toBe("anti-m1");
  expect(list[0].label).toContain("Against the London");
  expect(list[0].label).not.toContain("Queen's Gambit Declined");

  const v4 = migrate(
    {
      ...initial,
      version: 4,
      stage: "Home",
      log: [
        { stage: "Independent", id: "m1", outcome: "clean", san: "d4", at: now },
        { stage: "Quiz", id: "d5", outcome: "clean", san: "", at: now },
      ],
    },
    now,
  );
  expect(v4.log[0].cardKey).toBe("m1");
  expect(v4.log[1].cardKey).toBe("quiz:d5");
});

import { curriculumDailyCue } from "./director";
import { EMPTY_SIGNALS } from "./modules/catalog";
import type { CurriculumProgress } from "./modules/types";

describe("curriculumDailyCue", () => {
  it("points to Module A when progress and signals are empty", () => {
    expect(curriculumDailyCue([], EMPTY_SIGNALS, now)).toEqual({
      completedModules: 0,
      totalModules: 10,
      dueCount: 0,
      dueModule: null,
      dueLessonId: null,
      nextModule: "A",
      nextTitle: "Fundamentals",
      reason: null,
      href: "#curriculum?module=A",
    });
  });

  it("prioritizes a due curriculum lesson card with review link and reason", () => {
    const dueCard: CurriculumProgress = {
      id: "F1",
      module: "F",
      completed: true,
      testedOut: false,
      independentClean: 1,
      transferClean: 1,
      attempts: 2,
      updatedAt: now - 1000,
      dueAt: now,
    };
    const cue = curriculumDailyCue([dueCard], EMPTY_SIGNALS, now);
    expect(cue).toMatchObject({
      dueCount: 1,
      dueModule: "F",
      dueLessonId: "F1",
      nextTitle: "Positional Chess",
      href: "#curriculum?module=F&review=1&lesson=F1",
    });
    expect(cue.reason).toContain("Review Module F: Positional Chess");
  });

  it("returns completed summary with #curriculum href when all modules are satisfied via signals and nothing is due", () => {
    const cue = curriculumDailyCue(
      [],
      {
        placementScore: 4,
        puzzlesSolved: 10,
        matePuzzlesSolved: 5,
        openingUnitsCompleted: 1,
        positionalDone: 4,
        scenarioOrThinkingDone: 4,
        calculationDone: 4,
        endgamesCompleted: 4,
        sparringPlayed: 2,
        reviewsCompleted: 1,
      },
      now,
    );
    expect(cue).toMatchObject({
      completedModules: 10,
      nextModule: null,
      nextTitle: null,
      reason: null,
      href: "#curriculum",
    });
  });
});

