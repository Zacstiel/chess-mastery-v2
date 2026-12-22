import { describe, expect, it } from "vitest";
import { catalogProgress, type EndgameItem } from "./LabUI";

const fixture: EndgameItem[] = [
  {
    title: "Opposition",
    group: "King and pawn",
    goal: "Win the pawn ending.",
    mastered: true,
    due: false,
    attempts: 5,
  },
  {
    title: "Shouldering",
    group: "King and pawn",
    goal: "Keep the enemy king out.",
    mastered: false,
    due: true,
    attempts: 2,
  },
  {
    title: "Lucena bridge",
    group: "Rook endings",
    goal: "Build a bridge to shelter your king.",
    mastered: false,
    due: true,
    attempts: 0,
  },
];

describe("catalogProgress", () => {
  it("summarizes mastery and due positions", () => {
    expect(catalogProgress(fixture)).toEqual({
      total: 3,
      mastered: 1,
      due: 2,
      percent: 33,
    });
  });

  it("handles an empty catalog", () => {
    expect(catalogProgress([])).toEqual({
      total: 0,
      mastered: 0,
      due: 0,
      percent: 0,
    });
  });
});
