import { describe, expect, it } from "vitest";
import { curriculum } from "./curriculum";

const expectedIds = [
  "london2",
  "italian",
  "english",
  "caro",
  "qgd",
  "anti",
  "englishblack",
  "reti",
];

describe("Opening Academy curriculum", () => {
  it("provides the requested units with complete strategic coaching copy", () => {
    expect(Object.keys(curriculum).sort()).toEqual([...expectedIds].sort());

    for (const unit of Object.values(curriculum)) {
      expect(unit.course.trim()).not.toBe("");
      expect(unit.chapter.trim()).not.toBe("");
      expect(unit.title.trim()).not.toBe("");
      expect(unit.objective.trim().length).toBeGreaterThan(30);
      expect(unit.plan.trim().length).toBeGreaterThan(50);
      expect(unit.mistake.trim().length).toBeGreaterThan(30);
      expect(unit.threat.trim().length).toBeGreaterThan(30);
      expect(unit.quiz).toHaveLength(4);
    }
  });

  it("gives each quiz four choices, one valid answer index, and an explanation", () => {
    for (const { quiz } of Object.values(curriculum)) {
      for (const [question, a, b, c, answer, explanation] of quiz) {
        expect(question.trim()).not.toBe("");
        expect([a, b, c].every((option) => option.trim().length > 0)).toBe(
          true,
        );
        expect(new Set([a, b, c]).size).toBe(3);
        expect(answer).toBeGreaterThanOrEqual(0);
        expect(answer).toBeLessThan(3);
        expect(explanation.trim()).not.toBe("");
      }
    }
  });
});
