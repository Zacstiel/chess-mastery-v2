import { Chess } from "chess.js";
import { searchPosition } from "../engine";
import { boards, type RecordGame, type Position } from "./data";

export const sideAt = (game: RecordGame, i: number) =>
  (game.startFen.split(" ")[1] === "w") === (i % 2 === 0) ? "w" : "b";
export const chance = (cp: number) => 1 / (1 + Math.exp(-cp / 285));
export function classify(
  before: Position,
  after: Position,
  move: string,
  side: string,
) {
  const sign = side === "w" ? 1 : -1,
    a = sign * before.cp,
    b = sign * after.cp;
  const loss = Math.max(0, a - b),
    drop = Math.max(0, chance(a) - chance(b));
  const best =
    before.forced || before.pv[0] === move || b === 10000 || !before.pv.length;
  const mateLost = a === 10000 && b !== 10000,
    mateAllowed = a !== -10000 && b === -10000;
  const label = best
    ? "Best"
    : mateAllowed
      ? "Blunder"
      : mateLost
        ? b > 300
          ? "Inaccuracy"
          : b >= 0
            ? "Mistake"
            : "Blunder"
        : loss <= 10
          ? "Best"
          : loss < 50 || drop < 0.015
            ? "Good"
            : loss < 100 || drop < 0.04
              ? "Inaccuracy"
              : loss < 200 || drop < 0.1
                ? "Mistake"
                : "Blunder";
  return {
    label,
    loss: best ? 0 : Math.min(loss, 1000),
    drop: best ? 0 : drop,
  };
}
export function grades(game: RecordGame, positions: Position[]) {
  return game.moves.map((san, i) => ({
    ...classify(positions[i], positions[i + 1], san, sideAt(game, i)),
    i,
    side: sideAt(game, i),
  }));
}
export const critical = (label: string) =>
  label === "Blunder" || label === "Mistake";
export function summary(rows: ReturnType<typeof grades>, side: string) {
  const own = rows.filter((r) => r.side === side);
  if (!own.length) return null;
  return {
    accuracy: Math.round(
      (100 * own.reduce((s, r) => s + Math.exp(-5 * r.drop), 0)) / own.length,
    ),
    acpl: Math.round(own.reduce((s, r) => s + r.loss, 0) / own.length),
  };
}
export async function evaluate(
  fen: string,
  pass: number,
  signal: AbortSignal,
  search = searchPosition,
) {
  const g = new Chess(fen);
  if (g.isGameOver())
    return {
      cp: g.isCheckmate() ? (g.turn() === "w" ? -10000 : 10000) : 0,
      pv: [],
      depth: 0,
    };
  const r = await search({
    fen,
    depth: pass,
    movetime: pass === 12 ? 350 : 850,
    signal,
  });
  signal.throwIfAborted();
  const pv = r.line
    .split(" ")
    .filter(Boolean)
    .map((m) => g.move(m, { strict: true }).san);
  if (!pv.length) throw Error("Missing engine line");
  return {
    cp: r.mate
      ? Math.sign(r.value) * 10000
      : Math.max(-9999, Math.min(9999, r.value)),
    pv,
    depth: r.depth,
  };
}

// Resolve single-reply chains backwards from their first real decision.
export async function analyze(
  game: RecordGame,
  saved: Position[],
  signal: AbortSignal,
  write: (p: Position) => Promise<unknown>,
  progress: (done: number, total: number, pass: number) => void,
  search = searchPosition,
) {
  const fens = boards(game),
    rows: Position[] = [],
    cache = new Map<string, ReturnType<typeof evaluate>>();
  for (const row of saved) rows[row.ply] = row;
  const run = (fen: string, pass: number) => {
    const key = pass + ":" + fen;
    if (!cache.has(key)) cache.set(key, evaluate(fen, pass, signal, search));
    return cache.get(key)!;
  };
  async function visit(i: number, pass: number) {
    signal.throwIfAborted();
    const fen = fens[i],
      g = new Chess(fen),
      legal = g.moves(),
      forced = legal.length === 1 && !g.isGameOver();
    if (rows[i]?.pass >= pass && !forced) return;
    let result;
    if (forced) {
      const chain: string[] = [];
      let options = legal;
      while (options.length === 1 && !g.isGameOver()) {
        chain.push(g.move(options[0]).san);
        if (i < game.moves.length) break;
        options = g.moves();
      }
      const child = rows[i + 1] ?? (await run(g.fen(), pass));
      result = {
        cp: child.cp,
        pv: [...chain, ...child.pv].slice(0, 4),
        depth: child.depth,
      };
    } else result = await run(fen, pass);
    signal.throwIfAborted();
    const pos = {
      id: game.id + ":" + i,
      gameId: game.id,
      ply: i,
      pass,
      forced,
      ...result,
    };
    await write(pos);
    rows[i] = pos;
  }
  for (let i = fens.length - 1; i >= 0; i--) {
    await visit(i, 12);
    progress(fens.length - i, fens.length, 12);
  }
  const deep = new Set<number>();
  for (const r of grades(game, rows))
    if (r.loss >= 85 || critical(r.label)) {
      for (let i of [r.i, r.i + 1]) {
        while (rows[i]?.forced && i + 1 < rows.length) {
          deep.add(i);
          i++;
        }
        deep.add(i);
      }
    }
  let n = 0;
  for (const i of [...deep].sort((a, b) => b - a)) {
    await visit(i, 14);
    progress(++n, deep.size, 14);
  }
  signal.throwIfAborted();
  return rows;
}
