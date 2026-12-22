import { Chess } from "chess.js";
import type { Game } from "./pgn";
import type { Outcome, ReviewCard } from "../schedule";
export type RecordGame = Game & {
  id: string;
  side: "w" | "b";
  at: number;
  marks: number[];
  complete: boolean;
};
export type Position = {
  id: string;
  gameId: string;
  ply: number;
  cp: number;
  pv: string[];
  depth: number;
  pass: number;
  forced: boolean;
};
export type Card = ReviewCard & {
  id: string;
  gameId: string;
  ply: number;
  fen: string;
  bad: string;
  best: string;
  cp: number;
  motif: string;
};
export type Attempt = {
  id: string;
  cardId: string;
  at: number;
  outcome: Outcome;
};
export type Archive = {
  games: RecordGame[];
  positions: Position[];
  cards: Card[];
  attempts: Attempt[];
};
export function boards(game: Game) {
  const g = new Chess(game.startFen),
    list = [g.fen()];
  for (const san of game.moves) {
    if (
      typeof san !== "string" ||
      san === "--" ||
      g.move(san, { strict: true }).san !== san
    )
      throw Error("Invalid move");
    list.push(g.fen());
  }
  return list;
}
export const cardKey = (fen: string) => fen.split(" ").slice(0, 4).join(" ");
function assert(value: unknown): asserts value {
  if (!value) throw Error("Invalid game archive");
}
export function archive(
  raw: unknown,
  revive: (v: unknown) => ReviewCard | null,
) {
  const a = raw as Archive;
  for (const rows of [a.games, a.positions, a.cards, a.attempts]) {
    assert(
      Array.isArray(rows) &&
        new Set(rows.map((r) => r.id)).size === rows.length,
    );
    for (const r of rows) assert(typeof r.id === "string" && r.id);
  }
  const games = new Map(
    a.games.map((g) => {
      assert(
        typeof g.startFen === "string" &&
          Array.isArray(g.moves) &&
          g.moves.length > 0 &&
          g.moves.length <= 1000 &&
          ["w", "b"].includes(g.side) &&
          Number.isFinite(g.at) &&
          typeof g.complete === "boolean" &&
          g.headers &&
          typeof g.headers === "object" &&
          Object.values(g.headers).every((s) => typeof s === "string") &&
          Array.isArray(g.marks) &&
          g.marks.every(
            (i) => Number.isInteger(i) && i >= 0 && i <= g.moves.length,
          ),
      );
      return [g.id, boards(g)];
    }),
  );
  const positions = new Map(
    a.positions.map((p) => {
      const fen = games.get(p.gameId)?.[p.ply];
      assert(
        fen &&
          p.id === p.gameId + ":" + p.ply &&
          Number.isInteger(p.ply) &&
          p.ply >= 0 &&
          Math.abs(p.cp) <= 10000 &&
          Number.isInteger(p.cp) &&
          Number.isInteger(p.depth) &&
          [12, 14].includes(p.pass) &&
          typeof p.forced === "boolean" &&
          Array.isArray(p.pv) &&
          p.pv.length <= 4 &&
          (p.pv.length > 0 || new Chess(fen).isGameOver()),
      );
      boards({ startFen: fen, moves: p.pv, headers: {} });
      return [p.id, p];
    }),
  );
  for (const g of a.games)
    if (g.complete)
      for (let i = 0; i <= g.moves.length; i++)
        assert(positions.has(g.id + ":" + i));
  for (const c of a.cards) {
    const revived = revive(c);
    assert(
      revived &&
        c.id === cardKey(c.fen) &&
        Number.isInteger(c.cp) &&
        typeof c.motif === "string" &&
        !Object.hasOwn(Object.prototype, c.motif) &&
        typeof c.gameId === "string" &&
        Number.isInteger(c.ply) &&
        c.ply >= 0 &&
        c.best !== c.bad,
    );
    if (games.has(c.gameId)) {
      assert(games.get(c.gameId)?.[c.ply] === c.fen);
      assert(positions.get(c.gameId + ":" + c.ply)?.pv[0] === c.best);
      assert(a.games.find((g) => g.id === c.gameId)?.moves[c.ply] === c.bad);
    }
    for (const san of [c.best, c.bad])
      boards({ startFen: c.fen, moves: [san], headers: {} });
    Object.assign(c, revived);
  }
  const ids = new Set(a.cards.map((c) => c.id));
  for (const r of a.attempts)
    assert(
      ids.has(r.cardId) &&
        Number.isFinite(r.at) &&
        ["failed", "assisted", "clean"].includes(r.outcome),
    );
  return a;
}
