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
import { exportGame } from "./handoff";
it("round trips a black start with headers and side", () => {
  const g = new Chess();
  g.move("e4");
  const record = exportGame({
    id: "example",
    at: 1234,
    side: "b",
    fen: g.fen(),
    moves: ["c5", "Nf3"],
    config: { minutes: 5, increment: 3 },
    level: 2,
    result: "0-1",
  } as Match);
  expect(record.headers.Black).toBe("You");
  expect(record.headers.Result).toBe("0-1");
  expect(record.headers.TimeControl).toBe("300+3");
});
import { timeout } from "./bot";
it("draws on timeout when no mate can be constructed", () => {
  const game = new Chess();
  game.clear();
  game.put({ type: "k", color: "w" }, "a1");
  game.put({ type: "k", color: "b" }, "f8");
  game.put({ type: "b", color: "b" }, "c8");
  game.put({ type: "q", color: "w" }, "h1");
  expect(timeout(game)).toBe("1/2-1/2");
  game.put({ type: "p", color: "w" }, "a2");
  expect(timeout(game)).toBe("0-1");
});
