import { Chess } from "chess.js";
import { writeFileSync, mkdirSync } from "node:fs";
import { check, choices, send } from "./validate-engine.mjs";

// Short repertoire seeds. The continuation and fallback are generated from validated positions.
const seeds = {
  london2: ["w", "d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 O-O Nbd7", "c5"],
  italian: ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O", "a6"],
  english: ["w", "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6", "Be6"],
  caro: ["b", "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6", "c3"],
  qgd: ["b", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7", "cxd5"],
  anti: ["b", "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 e6 Nbd2 Bd6", "Bd3"],
  englishblack: ["b", "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6", "d3"],
  reti: ["b", "Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5", "c4"],
};
const dir = "node_modules/.cache/academy";
mkdirSync(dir, { recursive: true });
async function generate(id) {
  const [side, line, branch] = seeds[id];
  const game = new Chess();
  const rows = {};
  const probe = (g) => check(g.fen(), 16);
  async function play(g, expected, key) {
    const base = await probe(g);
    const move = g.move(expected ?? base.pv[0], { strict: true });
    const after = await probe(g);
    const loss = (base.score - after.score) * (move.color === "w" ? 1 : -1);
    if (loss > 60)
      throw Error(
        [id, g.history().join(" "), loss, base.pv.join(" ")].join(" | "),
      );
    if (move.color === side && key)
      rows[id + "-" + key] = {
        moves: g.history().slice(0, -1),
        san: move.san,
        from: move.from,
        to: move.to,
        base,
        after,
      };
  }
  const moves = line.split(" ");
  for (const [i, san] of moves.entries())
    await play(game, san, "m" + (1 + Math.floor(i / 2)));
  const pivot = side === "w" ? 9 : 8;
  const dev = new Chess();
  for (const san of moves.slice(0, pivot)) dev.move(san);
  await play(dev, branch);
  for (let i = 0; i < 5; i++)
    await play(dev, null, "d" + (1 + Math.floor(i / 2)));
  if (side === "b") await play(game);
  for (let i = 0; i < 9; i++)
    await play(game, null, "s" + (1 + Math.floor(i / 2)));
  const alt = new Chess();
  for (const san of moves.slice(0, pivot + 2)) alt.move(san);
  const base = await probe(alt);
  for (const san of [...new Set([base.pv[0], ...alt.moves()])]) {
    if (san === moves[pivot + 2]) continue;
    alt.move(san);
    const result = await probe(alt);
    if ((base.score - result.score) * (side === "b" ? 1 : -1) <= 60) break;
    alt.undo();
  }
  if (alt.history().length !== pivot + 3) throw Error("Missing transfer");
  await play(alt, null, "x1");
  console.log(
    id,
    dev.history().join(" "),
    "|",
    game.history().join(" "),
    "|",
    alt.history().join(" "),
  );
  writeFileSync(dir + "/" + id + ".json", JSON.stringify(rows));
}
async function finish(id) {
  const { readFileSync } = await import("node:fs");
  const rows = JSON.parse(readFileSync(dir + "/" + id + ".json"));
  for (const [key, item] of Object.entries(rows)) {
    const board = new Chess();
    for (const san of item.moves) board.move(san, { strict: true });
    item.choices = await choices(board, item.san, item.base, item.after);
    delete item.base;
    delete item.after;
    console.log(key, Object.keys(item.choices).length);
  }
  writeFileSync(
    dir + "/" + id + ".verified.json",
    JSON.stringify(rows, null, 2) + "\n",
  );
}
const ids =
  process.argv.length > 2 ? process.argv.slice(2) : Object.keys(seeds);
try {
  const valid = [];
  for (const id of ids)
    try {
      await generate(id);
      valid.push(id);
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    }
  if (!process.env.PROBE) for (const id of valid) await finish(id);
} finally {
  send("quit");
}
