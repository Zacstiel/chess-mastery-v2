import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { Chess } from "chess.js";
import { rows, judge, outcome } from "./judge";
import { lookup } from "./kpk";
const bytes = readFileSync("public/endgames/kpk-v1.bin");
const probe = (g: Chess) => lookup(g, bytes);
it("checks both colors and all six pawn objectives and their mirrors", () => {
  for (const row of rows.slice(6, 12)) {
    const g = new Chess(row.fen);
    expect(probe(g)).toBe(row.expected);
    const mirror = new Chess();
    mirror.clear();
    for (const p of g.board().flat())
      if (p)
        mirror.put(
          p,
          (String.fromCharCode(201 - p.square.charCodeAt(0)) +
            p.square[1]) as typeof p.square,
        );
    if (g.turn() === "b") mirror.setTurn("b");
    expect(probe(mirror)).toBe(row.expected);
    expect(judge(row, g, row.limit, probe)).toBe(
      row.objective === "draw" ? "Pass" : "Retry",
    );
  }
});
it("accepts every validated mate and rook checkpoint, not a mere move count", () => {
  for (const i of [0, 3, 12, 13, 14, 15]) {
    const row = rows[i],
      g = new Chess(row.fen);
    if (i >= 12) expect(judge(row, g, row.limit)).toBe("Unverified");
    for (const m of row.demo) {
      g.move(m);
      if (judge(row, g, 1)) break;
    }
    expect(judge(row, g, 1)).toBe("Pass");
  }
});
it("detects a hanging promotion, stalemate and constant-time WDL", () => {
  expect(outcome(new Chess("Q7/1k6/8/8/8/8/8/7K b - - 0 1"))).toBe("draw");
  expect(judge(rows[0], new Chess("7k/5K2/6Q1/8/8/8/8/8 b - - 0 1"), 2)).toBe(
    "Retry",
  );
  const g = new Chess(rows[6].fen),
    t = performance.now();
  for (let i = 0; i < 1000; i++) probe(g);
  expect((performance.now() - t) / 1000).toBeLessThan(5);
});
