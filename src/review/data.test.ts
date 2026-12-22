import { it, expect } from "vitest";
import { initial } from "../training";
import { defaults } from "../store";
import { serializeBackup, parseBackup } from "../backup";
import { schedule } from "../schedule";
import { Chess } from "chess.js";
import { cardKey } from "./data";
it("preserves old backups and validates v3 cards and dates", () => {
  const fen = new Chess().fen(),
    id = cardKey(fen);
  const raw = serializeBackup(defaults, initial, undefined, {
    games: [],
    positions: [],
    cards: [
      {
        id,
        fen,
        gameId: "deleted",
        ply: 0,
        bad: "f3",
        best: "e4",
        cp: 25,
        motif: "Other",
        ...schedule(id, undefined, "clean", Date.now()),
      },
    ],
    attempts: [],
  });
  const r = parseBackup(raw);
  expect(r.ok && r.reviews?.cards[0].memory?.dueAt).toBeInstanceOf(Date);
  expect(parseBackup(raw.replace('"e4"', '"e6"')).ok).toBe(false);
  for (const schemaVersion of [1, 2]) {
    const old = parseBackup(
      JSON.stringify({ ...JSON.parse(raw), reviews: undefined, schemaVersion }),
    );
    expect(old.ok && old.reviews === undefined).toBe(true);
  }
});
