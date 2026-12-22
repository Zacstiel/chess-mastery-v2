import { Chess } from "chess.js";
import base from "../src/london.json" with { type: "json" };
import w from "../src/white.json" with { type: "json" };
import b from "../src/black.json" with { type: "json" };
import transfer from "../src/transfer.json" with { type: "json" };
export const source = { ...base, ...w, ...b, ...transfer };
export function replay(moves) {
  const g = new Chess();
  for (const san of moves) g.move(san, { strict: true });
  return g;
}
export const key = (g) => g.fen().split(" ").slice(0, 4).join(" ");
export const taught = new Set(
  Object.values(source).map((l) => key(replay(l.moves))),
);
export function fork(g, m) {
  return g
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color !== m.color &&
        p.type !== "p" &&
        g.attackers(p.square, m.color).includes(m.to),
    )
    .map((p) => p.square);
}
