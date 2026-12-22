import { Chess, type Color } from "chess.js";
import { searchPosition, type Score } from "../engine";
import type { Match, Profile } from "../playing";
export const names = [
  "Beginner",
  "Improver",
  "Club Player",
  "Challenger",
  "Advanced",
];
export const ratings = [600, 800, 1000, 1300, 1600];
export const presets = [
  [0, 4, 180, 155],
  [2, 5, 250, 110],
  [4, 7, 350, 85],
  [7, 9, 550, 55],
  [10, 11, 850, 35],
];
export function choose(
  g: Chess,
  s: Score,
  level: number,
  random = Math.random,
) {
  const sign = g.turn() === "w" ? 1 : -1;
  const value = (x: Score) =>
    sign * (x.mate ? Math.sign(x.value) * 10000 : x.value);
  const cap = presets[level][3];
  const legal = g.moves({ verbose: true });
  const native = legal.find((m) => m.lan === s.bestmove)?.san;
  const list = (s.candidates?.length ? s.candidates : [s]).map((x) => {
    const san = x.line.split(" ")[0],
      loss = Math.max(0, value(s) - value(x));
    const copy = new Chess(g.fen());
    copy.move(san);
    const repeats = g
      .history({ verbose: true })
      .some(
        (m) =>
          m.before.split(" ").slice(0, 4).join() ===
          copy.fen().split(" ").slice(0, 4).join(),
      );
    return {
      san,
      weight:
        loss > cap
          ? 0
          : Math.exp(-loss / (cap * 0.46)) *
            (san === native ? 2 : 1) *
            (repeats ? 0.1 : 1),
    };
  });
  let roll = random() * list.reduce((a, b) => a + b.weight, 0);
  return list.find((x) => (roll -= x.weight) < 0)?.san ?? s.line.split(" ")[0];
}
export async function botMove(
  g: Chess,
  level: number,
  budget: number,
  signal: AbortSignal,
) {
  const moves = g.moves();
  if (moves.length === 1) return moves[0];
  const [skill, depth, limit] = presets[level];
  const started = performance.now();
  const s = await searchPosition({
    fen: g.fen(),
    skill,
    depth,
    multiPV: 4,
    movetime: Math.min(limit, Math.max(30, Math.floor(budget / 12))),
    signal,
  });
  const delay =
    Math.min(350 + Math.random() * 450, budget / 15) -
    (performance.now() - started);
  if (delay > 0) await new Promise((r) => setTimeout(r, delay));
  signal.throwIfAborted();
  return choose(g, s, level);
}
export function updateProfile(p: Profile, m: Match) {
  const win = m.side === "w" ? "1-0" : "0-1";
  const score = m.result === win ? 1 : m.result === "1/2-1/2" ? 0.5 : 0;
  const scores =
    m.assisted || m.config.level !== -1
      ? p.scores
      : [...p.scores, score].slice(-5);
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const level =
    m.assisted || m.config.level !== -1 || scores.length < 3
      ? p.level
      : Math.min(
          4,
          Math.max(0, p.level + (avg >= 0.7 ? 1 : avg <= 0.3 ? -1 : 0)),
        );
  return {
    ...p,
    played: p.played + 1,
    wins: p.wins + Number(score === 1),
    level,
    scores,
  };
}
export const loses = (side: Color) => (side === "w" ? "0-1" : "1-0");
export function timeout(g: Chess) {
  const pieces = g
    .board()
    .flat()
    .filter((p) => p && p.type !== "k");
  const enemy = pieces.filter((p) => p!.color !== g.turn());
  // The flagging side's own pieces can help block escape squares.
  const mating =
    enemy.some((p) => "prq".includes(p!.type)) ||
    (enemy.some((p) => p!.type === "n")
      ? enemy.length > 1 ||
        pieces.some((p) => p!.color === g.turn() && p!.type !== "q")
      : enemy.length > 0 &&
        (pieces.some((p) => "pn".includes(p!.type)) ||
          new Set(
            pieces
              .filter((p) => p!.type === "b")
              .map((p) => g.squareColor(p!.square)),
          ).size > 1));
  return mating ? loses(g.turn()) : "1/2-1/2";
}
export function terminal(g: Chess) {
  if (!g.isGameOver()) return {};
  return {
    result: g.isCheckmate() ? loses(g.turn()) : "1/2-1/2",
    reason: g.isCheckmate()
      ? "Checkmate"
      : g.isStalemate()
        ? "Stalemate"
        : g.isThreefoldRepetition()
          ? "Threefold repetition"
          : g.isInsufficientMaterial()
            ? "Insufficient material"
            : "Fifty-move rule",
  };
}
