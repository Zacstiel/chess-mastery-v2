import { describe, expect, it } from "vitest";
import { checklist, drillCopy } from "./drillCopy";

describe("Phase 6 drill copy", () => {
  it("keeps the requested category order and complete copy", () => {
    expect(Object.keys(drillCopy)).toEqual([
      "scenario",
      "thinking",
      "blunder",
      "positional",
      "calculation",
    ]);

    for (const group of Object.values(drillCopy)) {
      expect(group.title.trim()).not.toBe("");
      expect(group.description.trim()).not.toBe("");
      expect(group.items.length).toBeGreaterThan(0);
      for (const item of group.items) {
        expect(item.title.trim()).not.toBe("");
        expect(item.goal.trim()).not.toBe("");
        expect(item.cue.trim()).not.toBe("");
        expect(item.mistake.trim()).not.toBe("");
      }
    }
  });

  it("provides eight checklist questions and the requested drill counts", () => {
    expect(checklist).toHaveLength(8);
    expect(checklist.every((question) => question.trim().endsWith("?"))).toBe(
      true,
    );
    expect(drillCopy.scenario.items).toHaveLength(8);
    expect(drillCopy.thinking.items).toHaveLength(8);
    expect(drillCopy.blunder.items).toHaveLength(8);
    expect(drillCopy.positional.items).toHaveLength(8);
    expect(drillCopy.calculation.items).toHaveLength(8);
  });
});
