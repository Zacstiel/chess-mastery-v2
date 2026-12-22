import { it, expect } from "vitest";
import { Chess } from "chess.js";
import { assess } from "./mistakes";
import type { Card } from "./data";
import { explain } from "./coach";
it("accepts every immediate legal mate without consulting Stockfish", async () => {
  const g = new Chess("7k/5Q2/6K1/8/8/8/8/8 w - - 0 1");
  const mates = g.moves().filter((m) => m.endsWith("#"));
  expect(mates.length).toBeGreaterThan(1);
  for (const m of mates) {
    expect(explain(g.fen(), [m]).motif).toBe("Checkmate");
    expect(
      await assess(
        { fen: g.fen(), best: mates[0] } as Card,
        m,
        new AbortController().signal,
      ),
    ).toBe(true);
  }
});
