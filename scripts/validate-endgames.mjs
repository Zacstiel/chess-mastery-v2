import { Chess } from "chess.js";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { check, send } from "./validate-engine.mjs";
import { lookup } from "../src/endgame/kpk.ts";
const bytes = readFileSync("public/endgames/kpk-v1.bin");
const rows = [
  [
    "Close the box",
    "Kf6 Qg5 kh8",
    "w",
    "mate",
    "Take away escape squares, then deliver check with the queen protected.",
  ],
  [
    "Bring your king",
    "Kc4 Qf3 ke6",
    "w",
    "mate",
    "Use the queen to restrict the king. Approach with your own king before giving checks.",
  ],
  [
    "Leave an escape",
    "Kc1 ke4 qg6",
    "b",
    "mate",
    "Leave a legal move until you are ready to deliver mate.",
  ],
  [
    "Seal the rank",
    "Kf6 Ra1 kf8",
    "w",
    "mate",
    "Use the opposition. Check along the back rank when your king covers the exits.",
  ],
  [
    "Shrink the box",
    "Kb3 Rh4 ke6",
    "w",
    "mate",
    "Protect the rook while reducing the space available to the king.",
  ],
  [
    "Wait for opposition",
    "Kd2 kg6 ra5",
    "b",
    "mate",
    "Use a waiting move to line up the kings before checking.",
  ],
  [
    "Occupy the sixth rank",
    "Ke6 Pe5 ke8",
    "w",
    "win",
    "Keep your king ahead of the pawn and use the sixth rank.",
  ],
  [
    "Take the opposition",
    "Ke4 Pe3 ke7",
    "b",
    "draw",
    "Stay in front and mirror the attacking king.",
  ],
  [
    "Find the key square",
    "Kc5 Pc4 ke7",
    "w",
    "win",
    "Reach a key square with your king before pushing.",
  ],
  [
    "Hold the corner",
    "Ka6 Pa5 ka8",
    "b",
    "draw",
    "Keep the king near the promotion corner against a rook pawn.",
  ],
  [
    "Use a spare tempo",
    "Ke1 ke3 pe4",
    "b",
    "win",
    "Use the pawn tempo to force the opposing king aside.",
  ],
  [
    "Block the file",
    "Kd1 kd4 pd3",
    "w",
    "draw",
    "Block the pawn and avoid stepping away from its file too early.",
  ],
  [
    "Lucena · build a bridge",
    "Kc8 Pc7 Rd1 ke7 ra2",
    "w",
    "win",
    "Cut off the king. Prepare a rook shield on the fourth rank against side checks.",
  ],
  [
    "Philidor · sixth rank",
    "Ke5 Pe4 Ra1 ke8 rh7",
    "b",
    "draw",
    "Place the rook on the sixth rank while your king guards the promotion square.",
  ],
  [
    "Active rook · skewer",
    "Kd3 Ra1 ke7 rh7",
    "w",
    "win",
    "Look for a forcing capture or check before improving your king.",
  ],
  [
    "Checking distance",
    "Ke6 Pe5 Ra1 ke8 rh2",
    "b",
    "draw",
    "Check from a distance once the pawn advances. Keep your rook out of reach.",
  ],
];
const out = [];
try {
  for (const [i, [title, pieces, side, objective, tip]] of rows.entries()) {
    const g = new Chess();
    g.clear();
    for (const token of pieces.split(" ")) {
      const type = token[0].toLowerCase();
      assert(
        g.put({ color: token[0] === type ? "b" : "w", type }, token.slice(1)),
      );
    }
    g.setTurn(side);
    const fen = g.fen(),
      board = new Chess(fen),
      other = side === "w" ? "b" : "w";
    assert(
      !board.isGameOver() &&
        !board.isAttacked(
          board.findPiece({ type: "k", color: other })[0],
          side,
        ),
    );
    const result = await check(fen, 16),
      score = result.score * (side === "w" ? 1 : -1);
    const group = ["Queen mate", "Rook mate", "Pawn endings", "Rook endings"][
      i < 3 ? 0 : i < 6 ? 1 : i < 12 ? 2 : 3
    ];
    const expected = objective === "draw" ? "draw" : side;
    const wdl = i >= 6 && i < 12 ? lookup(board, bytes) : null;
    console.log(i, score, wdl, result.pv.join(" "));
    const demo = result.pv.slice(0, 4);
    let checkpoint = "";
    for (const [n, san] of demo.entries()) {
      board.move(san, { strict: true });
      if (!board.isGameOver()) {
        const probe = await check(board.fen(), 16);
        if (i >= 6 && i < 12) assert.equal(lookup(board, bytes), expected);
        if (i >= 12 && n === [3, 1, 3, 3][i - 12] - 1) {
          assert(
            objective === "draw"
              ? Math.abs(probe.score) <= 65
              : probe.score > 150,
            "Unstable checkpoint " + i,
          );
          checkpoint = board.fen().split(" ").slice(0, 4).join(" ");
        }
      }
    }
    if (i >= 12) assert(checkpoint);
    out.push({
      title,
      fen,
      side,
      objective,
      tip,
      group,
      limit: i < 3 ? 15 : i < 6 ? 25 : i < 12 ? 20 : 25,
      demo,
      score,
      wdl,
      expected,
      checkpoint,
    });
  }
  for (const [i, row] of out.entries()) {
    assert(
      row.wdl
        ? row.wdl === row.expected
        : row.objective === "draw"
          ? Math.abs(row.score) <= 50
          : row.score > 150,
      "Check position " + i,
    );
  }
  const path = "src/endgame/positions.json";
  if (process.argv.includes("--generate"))
    writeFileSync(path, JSON.stringify(out, null, 2) + "\n");
  assert.deepEqual(JSON.parse(readFileSync(path)), out);
} finally {
  send("quit");
}
