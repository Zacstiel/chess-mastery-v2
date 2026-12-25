import data from "./deck.json";
import { Chess } from "chess.js";
export type Grade =
  | "Repertoire Move"
  | "Valid Alternative"
  | "Inaccuracy"
  | "Mistake"
  | "Blunder"
  | "Illegal Move"
  | "Unverified Alternative";
export type Step = { key: string; note: string; q: string; h: string };
export type Line = {
  id: string;
  title: string;
  goal: string;
  depth: "essentials" | "full" | "tactics" | "transfer";
  plan: string;
  moves: string[];
  offset: number;
  steps: Step[];
};
export const lines = data.lines as Line[];
export const first = lines[0];
export const positions = data.positions as Record<
  string,
  {
    san: string;
    uci: string;
    fen: string;
    options: Record<string, { kind: Grade; reason: string; reply: string }>;
  }
>;
export function board(line: Line, index: number, pending = false) {
  const game = new Chess();
  for (const san of line.moves.slice(
    0,
    2 * (index + line.offset) - Number(pending),
  ))
    game.move(san);
  return game;
}
export function classify(
  step: Step,
  san: string,
): { kind: Grade; reason: string } {
  const pos = positions[step.key];
  if (!san)
    return { kind: "Illegal Move", reason: "That move is not legal here." };
  if (san === pos.san) return { kind: "Repertoire Move", reason: step.note };
  return Object.hasOwn(pos.options, san)
    ? pos.options[san]
    : {
        kind: "Unverified Alternative",
        reason:
          "This move is legal. Its consequences haven’t been checked in this lesson.",
      };
}
