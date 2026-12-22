import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { firstUnit, units, unitFor, sharedCards } from "./academy";
import {
  lessons,
  meetsPlan,
  initial,
  migrate,
  advance,
  grade,
  path,
  stages,
  switchUnit,
  openStage,
  park,
  prompts,
} from "./training";
import { daily, startSession, day, breakdown, reviews } from "./director";
import { notes } from "./notes";
import { completed } from "./Unit";
const now = Date.UTC(2026, 1, 1);
const home = migrate({ ...initial, stage: "Home" }, now);
describe.each(Object.values(units))("$course / $chapter", (unit) => {
  it("plays the whole unit and schedules recall independently from the quiz", () => {
    const t = switchUnit(home, unit.id);
    const tasks = daily({ ...t, minutes: 30 }, now).tasks.filter(
      (a) => a.stage !== "Trainer",
    );
    expect([...new Set(tasks.map((a) => a.stage))]).toEqual(stages);
    expect(unit.main.length).toBeGreaterThanOrEqual(6);
    expect(unit.scenario.length).toBeGreaterThanOrEqual(5);
    expect(unit.scenario.length).toBeLessThanOrEqual(10);
    expect(unit.quiz).toHaveLength(4);
    let session = startSession(t, tasks, now);
    for (const { id, stage } of tasks) {
      expect(session.stage).toBe(stage);
      expect(path(session)[session.index]).toBe(id);
      session = advance(
        {
          ...session,
          played: stage === "Quiz" ? "" : lessons[id].san,
          answer: prompts[id]?.[4],
        },
        now,
      );
    }
    expect(session.stage).toBe("Summary");
    for (const stage of stages)
      expect(completed(session.log, stage, unit.id)).toBe(
        path({ ...t, stage }).length,
      );
    expect(
      reviews(session).filter((c) => c.task.stage === "Quiz"),
    ).toHaveLength(4);
    expect(breakdown(session, now).some((s) => s.mastery !== null)).toBe(true);
    const weekly = daily(session, now + 7 * day).tasks;
    expect(weekly[0].stage).toBe("Review");
    expect(weekly).toContainEqual({
      stage: "Transfer",
      id: unit.transfer[0],
    });
  });
  it("verifies side, connected lines, coach coverage and active feedback", () => {
    for (const line of [
      unit.main,
      unit.deviation,
      unit.scenario,
      unit.transfer,
    ]) {
      for (const [index, id] of line.entries()) {
        expect(unitFor(id)).toBe(unit);
        const lesson = lessons[id],
          g = new Chess();
        for (const san of lesson.moves) g.move(san, { strict: true });
        expect(g.turn()).toBe(unit.side);
        expect(notes[id]).toHaveLength(8);
        expect(notes[id].every(Boolean)).toBe(true);
        expect(grade(id, lesson.san)).toBe("Repertoire move");
        if (line !== unit.transfer && index > 0) {
          const previous = lessons[line[index - 1]];
          expect(lesson.moves.slice(0, -1)).toEqual([
            ...previous.moves,
            previous.san,
          ]);
        }
      }
    }
    const last = lessons[unit.main.at(-1)!];
    expect(lessons[unit.scenario[0]].moves.slice(0, -1)).toEqual([
      ...last.moves,
      last.san,
    ]);
  });
});
it("upgrades London once, preserves bookmarks, and keeps old reviews across switches", () => {
  const old = {
    ...initial,
    version: 4,
    stage: "Home" as const,
    answers: [true, false],
    due: { m5: { dueAt: now } },
    revision: 42,
  };
  const upgraded = migrate(old, now);
  expect(migrate(upgraded, now)).toBe(upgraded);
  expect(upgraded.due).toEqual(old.due);
  expect(upgraded.revision).toBe(42);
  const paused = park(
    advance({ ...openStage(upgraded, "Learn", now), played: "d4" }, now),
  );
  const away = switchUnit(paused, "italian");
  expect(daily(away, now).tasks.slice(0, 2)).toEqual([
    { stage: "Review", id: "m5" },
    { stage: "Learn", id: "italian-m1" },
  ]);
  expect(openStage(away, "Learn", now).index).toBe(0);
  expect(openStage(switchUnit(away, firstUnit), "Learn", now).index).toBe(1);
  expect(sharedCards.get("london2-m1")).toBe("m1");
});
it("evaluates alternatives from Black's perspective", () => {
  expect(grade("caro-m1", "e5")).toBe("Valid Alternative");
  expect(grade("caro-m1", "f5")).toBe("Mistake");
  expect(grade("qgd-m1", "g5")).toBe("Mistake");
  expect(Object.values(units).filter((u) => u.side === "b")).toHaveLength(5);
});
it("does not repeat a transfer board or reuse a taught position", () => {
  const seen = new Set<string>();
  function position(id: string) {
    const g = new Chess();
    for (const san of lessons[id].moves) g.move(san);
    return g.fen().split(" ").slice(0, 4).join(" ");
  }
  for (const u of Object.values(units))
    for (const id of [...u.main, ...u.deviation, ...u.scenario])
      seen.add(position(id));
  for (const u of Object.values(units))
    for (const id of u.transfer) {
      const key = position(id);
      expect(seen.has(key), id).toBe(false);
      seen.add(key);
    }
});

it("accepts a second sound route to the same strategic target", () => {
  for (const [id, san, target] of [
    ["london2-s5", "Bh2", "e5"],
    ["italian-s3", "Re1", "e4"],
    ["english-s5", "Bd2", "c3"],
    ["caro-s4", "Na5", "c4"],
    ["englishblack-s5", "Bf6", "g5"],
  ] as const) {
    expect(grade(id, san)).toBe("Valid Alternative");
    expect(meetsPlan(id, san)).toBe(true);
    const g = new Chess();
    for (const move of lessons[id].moves) g.move(move, { strict: true });
    const played = g.move(san, { strict: true });
    expect(g.attackers(target, played.color)).toContain(played.to);
  }
});
