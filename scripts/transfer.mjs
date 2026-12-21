import { Chess } from "chess.js";
import { writeFileSync } from "node:fs";
import { check, send, choices } from "./validate-engine.mjs";
import unit from "../src/london.json" with { type: "json" };
const pool = {};
const seen = new Set();
function position(moves) {
  const g = new Chess();
  for (const san of moves) g.move(san, { strict: true });
  return g;
}
function key(g) {
  return g.fen().split(" ").slice(0, 4).join(" ");
}
for (const item of Object.values(unit)) seen.add(key(position(item.moves)));
try {
  for (const [source, item] of Object.entries(unit)) {
    if (item.moves.length < 3 || source === "d6") continue;
    const g = position(item.moves.slice(0, -1));
    const best = await check(g.fen(), 16);
    for (const black of new Set([
      best.pv[0],
      "Bd6",
      "Nc6",
      "Qb6",
      "g6",
      "c4",
      "cxd4",
      "b6",
      "a6",
      "h6",
      ...g.moves(),
    ])) {
      if (!g.moves().includes(black)) continue;
      const board = position([...g.history(), black]);
      if (seen.has(key(board)) || board.isCheck()) continue;
      const base = await check(board.fen(), 16);
      if (base.score - best.score > 70) continue;
      const san = base.pv[0];
      const played = board.move(san);
      const after = await check(board.fen(), 16);
      if (Math.abs(base.score - after.score) > 65) continue;
      board.undo();
      const id = "x" + (Object.keys(pool).length + 1);
      console.log(id, source, black, san, base.score, after.score, after.pv[0]);
      pool[id] = {
        source,
        moves: board.history(),
        san,
        from: played.from,
        to: played.to,
        choices: await choices(board, san, base, after),
      };
      seen.add(key(board));
      break;
    }
  }
  if (Object.keys(pool).length < 13)
    throw Error("Insufficient transfer positions");
  writeFileSync("src/transfer.json", JSON.stringify(pool, null, 2) + "\n");
} finally {
  send("quit");
}
