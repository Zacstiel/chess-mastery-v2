import { Chess } from "chess.js";
import { searchPosition } from "../engine";
import { cardKey } from "../review/data";
import rows from "./positions.json";
export type Exercise = (typeof rows)[number];
export type Oracle = (g: Chess) => "w" | "b" | "draw";
export async function oracle(): Promise<Oracle> {
  const table = await import("./kpk");
  const data = await table.load();
  return (g) => table.lookup(g, data);
}
export function outcome(g: Chess, probe?: Oracle) {
  if (g.isCheckmate()) return g.turn() === "w" ? "b" : "w";
  if (g.isDraw()) return "draw";
  const men = g
    .board()
    .flat()
    .filter((p) => p && p.type !== "k");
  if (men.length !== 1) return null;
  const p = men[0]!;
  if (p.type === "p") return probe?.(g) ?? null;
  if (p.type === "r" || p.type === "q")
    return g
      .moves({ verbose: true })
      .some((m) => m.to === p.square && m.captured)
      ? "draw"
      : p.color;
  return null;
}
export type Verdict = "Pass" | "Retry" | "Unverified";
export function judge(
  row: Exercise,
  g: Chess,
  used: number,
  probe?: Oracle,
): Verdict | null {
  const draw = row.objective === "draw";
  const value = outcome(g, probe);
  if (g.isGameOver())
    return value === row.side || (value === "draw" && draw) ? "Pass" : "Retry";
  if (row.checkpoint && cardKey(g.fen()) === row.checkpoint) return "Pass";
  if (value && value !== row.side && !(draw && value === "draw"))
    return "Retry";
  const pawn =
    g.findPiece({ color: "w", type: "p" }).length +
    g.findPiece({ color: "b", type: "p" }).length;
  if (row.objective !== "mate" && !pawn && value === row.side) return "Pass";
  if (used >= row.limit && g.turn() === row.side) {
    if (draw && value === "draw") return "Pass";
    return value ? "Retry" : "Unverified";
  }
  return null;
}
export async function reply(
  row: Exercise,
  g: Chess,
  signal: AbortSignal,
  probe?: Oracle,
) {
  const moves = g.moves(),
    history = g.history();
  if (moves.length === 1) return moves[0];
  // Reuse verified engine resistance at curated checkpoints.
  if (
    row.checkpoint &&
    history.every((m, i) => row.demo[i] === m) &&
    row.demo[history.length]
  )
    return row.demo[history.length];
  const best = await searchPosition({
    fen: g.fen(),
    depth: 16,
    movetime: 700,
    signal,
  });
  const san = best.line.split(" ")[0] || moves[0];
  if (!probe || g.board().flat().filter(Boolean).length !== 3) return san;
  const target = outcome(g, probe);
  for (const m of [san, ...moves]) {
    const copy = new Chess(g.fen());
    copy.move(m);
    if (outcome(copy, probe) === target) return m;
  }
  return san;
}
export { rows };
