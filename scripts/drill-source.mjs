import { Chess } from "chess.js";
import base from "../src/london.json" with { type: "json" };
import london2 from "../src/units/london2.json" with { type: "json" };
import italian from "../src/units/italian.json" with { type: "json" };
import english from "../src/units/english.json" with { type: "json" };
import caro from "../src/units/caro.json" with { type: "json" };
import qgd from "../src/units/qgd.json" with { type: "json" };
import anti from "../src/units/anti.json" with { type: "json" };
import englishblack from "../src/units/englishblack.json" with { type: "json" };
import reti from "../src/units/reti.json" with { type: "json" };
import transfer from "../src/transfer.json" with { type: "json" };
export const source = {
  ...base,
  ...london2,
  ...italian,
  ...english,
  ...caro,
  ...qgd,
  ...anti,
  ...englishblack,
  ...reti,
  ...transfer,
};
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
