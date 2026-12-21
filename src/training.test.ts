import { describe, it, expect } from "vitest";
import {
  advance,
  grade,
  initial,
  lessons,
  meetsPlan,
  placementPath,
  scenario,
  feedback,
} from "./training";
import { notes } from "./notes";
import { replay } from "./game";
describe("London training", () => {
  it("keeps each position aligned with the coach and every legal choice", () => {
    for (const [id, lesson] of Object.entries(lessons)) {
      const game = replay(lesson.moves, lesson.moves.length);
      expect(game.turn()).toBe("w");
      expect(Object.keys(lesson.choices).sort()).toEqual(game.moves().sort());
      expect(notes[id]).toHaveLength(8);
      for (const san of game.moves()) {
        const candidate = lesson.choices[san];
        game.move(san, { strict: true });
        game.move(candidate.reply, { strict: true });
        game.undo();
        game.undo();
      }
    }
  });
  it("branches to a prerequisite after a missed placement answer", () => {
    expect(placementPath([false])[1]).toBe("m3");
    expect(placementPath([true])[1]).toBe("m5");
  });
  it("separates a playable idea from the central plan", () => {
    expect(grade("d5", "Qc2")).toBe("Valid Alternative");
    expect(grade("s9", "Re1")).toBe("Valid Alternative");
    expect(meetsPlan("s9", "Re1")).toBeFalsy();
    expect(meetsPlan("s12", "cxd4")).toBe(true);
    expect(feedback("d5", "f3")).toContain("Qxb2");
    expect(grade("d6", "Nf3")).toBe("Blunder");
  });
  it("preserves an early retry after a later quiz success", () => {
    const t = advance(
      { ...initial, stage: "Scenario", index: 2, played: "e4", missed: true },
      100,
    );
    const quiz = advance({ ...t, stage: "Quiz", index: 3, answer: 2 }, 200);
    expect(quiz.due.s11.dueAt).toEqual(600100);
    expect(quiz.log.map((a) => a.outcome)).toEqual(["failed", "clean"]);
    expect(scenario).toHaveLength(7);
  });
});
