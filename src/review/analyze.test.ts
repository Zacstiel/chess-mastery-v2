import { it, expect, vi } from "vitest";
import { Chess } from "chess.js";
import { parseGames } from "./pgn";
import { analyze, classify, summary, grades } from "./analyze";
import type { Position } from "./data";
const game = {
  ...parseGames("1. e4 e5 2. Nf3")[0],
  id: "a",
  at: 1,
  side: "w" as const,
  marks: [],
  complete: false,
};
const search = vi.fn(async ({ fen }: { fen: string }) => ({
  line: new Chess(fen).moves()[0],
  depth: 12,
  mate: false,
  value: 0,
}));
const write = async (_: Position) => {};
it("caps search, resumes without duplicate work and supports abort", async () => {
  const c = new AbortController();
  const rows = await analyze(game, [], c.signal, write, vi.fn(), search);
  expect(search.mock.calls[0][0]).toMatchObject({ movetime: 350, depth: 12 });
  expect(summary(grades(game, rows), "w")?.accuracy).toBe(100);
  await analyze(game, rows, c.signal, write, vi.fn(), search);
  expect(search).toHaveBeenCalledTimes(4);
  c.abort();
  await expect(
    analyze(game, [], c.signal, write, vi.fn(), search),
  ).rejects.toThrow();
});
it("classifies from the moving side, including mate and saturated positions", () => {
  const row = (cp: number) => ({ cp, pv: ["a3"] }) as Position;
  const grade = (a: number, b: number, s = "w") =>
    classify(row(a), row(b), "e4", s).label;
  expect([10, 11, 50, 100, 200].map((n) => grade(0, -n))).toEqual([
    "Best",
    "Good",
    "Inaccuracy",
    "Mistake",
    "Blunder",
  ]);
  expect(grade(0, 300, "b")).toBe("Blunder");
  expect(grade(0, -300, "b")).toBe("Best");
  expect(grade(1900, 1500)).toBe("Good");
  expect(grade(-900, -10000)).toBe("Blunder");
});
it("skips forced positions even at the endpoint", async () => {
  const fen = "7k/8/6K1/8/8/8/8/7R b - - 0 1";
  const g = new Chess(fen);
  expect(g.moves()).toHaveLength(1);
  const rows = await analyze(
    { ...game, startFen: fen, moves: g.moves() },
    [],
    new AbortController().signal,
    write,
    vi.fn(),
    search,
  );
  expect(rows[0].forced).toBe(true);
  expect(search.mock.calls.some(([o]) => o.fen === fen)).toBe(false);
});
it("does not publish a position on cancellation during search", async () => {
  const c = new AbortController();
  const save = vi.fn(write);
  await expect(
    analyze(game, [], c.signal, save, vi.fn(), async (o) => {
      c.abort();
      return search(o);
    }),
  ).rejects.toThrow();
  expect(save).not.toHaveBeenCalled();
});
