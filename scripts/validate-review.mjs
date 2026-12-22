import { Chess } from "chess.js";
import assert from "node:assert/strict";
import { check, send } from "./validate-engine.mjs";
try {
  // Confirm both POVs, the forced reply and the alternative mates in the review fixtures.
  const g = new Chess();
  for (const san of ["f3", "e5", "g4"]) {
    const result = await check(g.fen(), 12);
    assert.ok(g.moves().includes(result.pv[0]));
    g.move(san, { strict: true });
  }
  const mate = await check(g.fen(), 14);
  assert.equal(mate.score, -10000);
  assert.equal(mate.pv[0], "Qh4#");
  g.move(mate.pv[0]);
  assert.ok(g.isCheckmate());
  const end = new Chess("7k/5Q2/6K1/8/8/8/8/8 w - - 0 1");
  const mates = end.moves().filter((m) => m.endsWith("#"));
  assert.ok(mates.length > 1);
  assert.equal((await check(end.fen(), 14)).score, 10000);
  for (const m of mates) {
    end.move(m);
    assert.ok(end.isCheckmate());
    end.undo();
  }
  const forced = new Chess("7k/8/6K1/8/8/8/8/7R b - - 0 1");
  assert.deepEqual(forced.moves(), [(await check(forced.fen(), 12)).pv[0]]);
  console.log(
    "Verified both score orientations, forced escape and",
    mates.length,
    "immediate mates.",
  );
} finally {
  send("quit");
}
