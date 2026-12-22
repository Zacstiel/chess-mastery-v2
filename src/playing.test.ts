import rows from "./endgame/positions.json";
import { defaults as settings } from "./play/Setup";
import { expect, it } from "vitest";
import { Chess } from "chess.js";
import { parseBackup, serializeBackup } from "./backup";
import { initial } from "./training";
import { defaults } from "./store";
import { schedule } from "./schedule";
import { elapsed, undo, type Match } from "./playing";
it("restores turn clocks after takeback and clamps elapsed time", () => {
  const t = { w: 50, b: 100 };
  expect(elapsed(t, "w", 80)).toEqual({ w: 0, b: 100 });
  const m = {
    fen: new Chess().fen(),
    moves: ["e4", "e5"],
    side: "w",
    snapshots: [t, t],
  } as Match;
  expect(undo(m)).toMatchObject({ times: t, moves: [], assisted: true });
  expect(undo({ ...m, moves: ["e4"] })).toMatchObject({ moves: [] });
});
it("restores FSRS dates, preserves legacy tables and rejects corrupt games", () => {
  const data = JSON.parse(serializeBackup(defaults, initial));
  data.play.progress = [
    {
      ...schedule("ending-0", undefined, "clean", Date.now()),
      id: "ending-0",
      days: [],
      attempts: 1,
    },
  ];
  data.play.practice = [
    {
      id: "active",
      index: 0,
      fen: rows[0].fen,
      moves: [],
      hint: 1,
      assisted: true,
      mode: "Practice",
    },
  ];
  data.play.matches = [
    {
      id: "game",
      config: settings,
      side: "w",
      level: 2,
      fen: new Chess().fen(),
      at: 100,
      moves: ["e4"],
      times: { w: 0, b: 0 },
      snapshots: [{ w: 0, b: 0 }],
      assisted: false,
    },
  ];
  const r = parseBackup(JSON.stringify(data));
  expect(r.ok && r.play?.progress[0].memory?.dueAt).toBeInstanceOf(Date);
  expect(r.ok && r.play?.practice).toEqual(data.play.practice);
  expect(r.ok && r.play?.matches).toEqual(data.play.matches);
  for (const schemaVersion of [1, 2, 3]) {
    const v = parseBackup(
      JSON.stringify({ ...data, schemaVersion, play: undefined }),
    );
    expect(v.ok && v.play === undefined).toBe(true);
  }
  data.play.progress[0].id = "ending-17";
  expect(parseBackup(JSON.stringify(data)).ok).toBe(false);
  data.play.progress = [];
  data.play.matches = [{}];
  expect(parseBackup(JSON.stringify(data)).ok).toBe(false);
});
