import { Chess } from "chess.js";
import { check, send, choices } from "./validate-engine.mjs";
const lessons = {};
import { writeFileSync } from "node:fs";
const main = "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Be7 Bd3 O-O O-O b6";
const lines = {
  m: main,
  d: "d4 d5 Bf4 Nf6 e3 c5 c3 Qb6 Qb3 Qxb3 axb3",
  s: main + " Ne5 Nxe5 dxe5 Nd7 e4 d4 Rc1 f6 exf6 Bxf6 Nf3 e5 Bg3",
  trap: main + " Re1 Bb7 e4 cxd4",
};
const failures = [];
const attacks = {
  m2: ["f4", "e5"],
  m3: ["e3", "d4"],
  m4: ["f3", "d4"],
  m5: ["c3", "d4"],
  m6: ["d2", "e4"],
  m7: ["d3", "h7"],
  d5: ["b3", "b2"],
  d6: ["a1", "a7"],
  s9: ["d4", "e5"],
  s10: ["e5", "f6"],
  s11: ["e4", "d5"],
  s12: ["c1", "c3"],
  s14: ["f3", "d4"],
  s15: ["g3", "e5"],
};
const threats = {
  m5: ["c5", "d4"],
  d4: ["c5", "d4"],
  d5: ["b6", "b2"],
  s9: ["c5", "d4"],
  s12: ["d4", "c3"],
  s13: ["f6", "e5"],
  s15: ["e5", "f4"],
};
function verifyAttack(board, pair, color) {
  if (pair && !board.attackers(pair[1], color).includes(pair[0]))
    throw Error("Attack not verified " + pair);
}

try {
  for (const [line, text] of Object.entries(lines)) {
    const game = new Chess();
    for (const san of text.split(" ")) {
      const number = game.moveNumber();
      const id = line + number;
      const before = game.fen();
      const base = await check(before, 16);
      const move = game.move(san, { strict: true });
      const after = await check(game.fen(), 16);
      const loss = (base.score - after.score) * (move.color === "w" ? 1 : -1);
      console.log(
        id,
        move.color,
        san,
        base.score,
        after.score,
        loss,
        after.pv.join(" "),
      );
      if (line === "trap") {
        if (san === "e4" && (loss < 80 || after.pv[0] !== "cxd4"))
          failures.push("Early break no longer confirmed");
        continue;
      }
      if (loss > 60 && !(id === "d5" && san === "Qxb3"))
        failures.push(id + " " + san);
      if (
        move.color === "b" ||
        (line === "s" && number <= 8) ||
        (line === "d" && number < 4)
      )
        continue;
      verifyAttack(game, attacks[id], "w");
      const entry = (lessons[id] = {
        moves: game.history().slice(0, -1),
        san,
        from: move.from,
        to: move.to,
        choices: {},
      });
      const board = new Chess(before);
      verifyAttack(board, threats[id], "b");
      entry.choices = await choices(board, san, base, after);
    }
  }
  if (failures.length) throw Error(failures.join(", "));
  writeFileSync("src/london.json", JSON.stringify(lessons, null, 2) + "\n");
} finally {
  send("quit");
}
