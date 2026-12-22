import { it, expect } from "vitest";
import { Chess } from "chess.js";
import { choose, updateProfile, presets } from "./bot";
import type { Match, Profile } from "../playing";
it("filters implausible moves and decreases average loss by level", () => {
  const candidates = ["e4", "d4", "c4", "f3"].map((line, i) => ({
    line,
    value: -[0, 34, 80, 500][i],
    depth: 8,
    mate: false,
  }));
  const g = new Chess();
  const totals = presets.map((_, l) =>
    Array.from({ length: 30 }, (_, i) =>
      choose(
        g,
        { ...candidates[0], candidates, bestmove: "f2f3" },
        l,
        () => i / 30,
      ),
    ).map((s) => -candidates.find((x) => x.line === s)!.value),
  );
  expect(totals.flat()).not.toContain(500);
  expect(totals[0].reduce((a, b) => a + b)).toBeGreaterThan(
    totals[4].reduce((a, b) => a + b),
  );
});
it("adjusts only after eligible games", () => {
  const p = { level: 2, scores: [1, 1], played: 2, wins: 2 } as Profile,
    m = { side: "w", result: "1-0", config: { level: -1 } } as Match;
  expect(updateProfile(p, m).level).toBe(3);
  expect(updateProfile(p, { ...m, assisted: true }).level).toBe(2);
});
