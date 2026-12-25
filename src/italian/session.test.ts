import { it, expect } from "vitest";
import { initial } from "../training";
import { seed, submit, begin, find, queue, card } from "./session";
import { first } from "./course";
it("records recall and retries independently, only updates a due decision once", () => {
  const p = begin(seed, first, "Practice");
  let t = submit(initial, p, "d4", 100, 12);
  expect(t.italian?.wrong).toEqual(["d4"]);
  const partial = t.italian!;
  t = submit(t, partial, "e4", 200, 54);
  expect(t.italian!.events[0]).toMatchObject({
    tries: 2,
    first: "d4",
    kind: "Valid Alternative",
    independent: false,
  });
  expect(submit(t, partial, "e4", 201, 2)).toBe(t);
  const key = first.steps[0].key;
  expect(card(t, key)?.dueAt).toBe(600200);
  const p2 = queue(t, t.italian!, 600200).daily();
  expect(p2.mode).toBe("Review");
  const refreshed = submit({ ...t, italian: p2 }, p2, "e4", 600200, 10);
  expect(refreshed.italian!.events[1].independent).toBe(true);
  expect(refreshed.due["italian-m1"].dueAt).toBeGreaterThan(600200);
  expect(refreshed.log).toEqual(initial.log);
});
it("does not award another review on a transposed prefix or after replay", () => {
  const p = begin(seed, first, "Practice", 4);
  const t = submit(initial, p, "O-O", 1000, 100);
  const alt = begin(t.italian!, find("transpose"), "Practice", 4);
  const replay = submit({ ...t, italian: alt }, alt, "O-O", 1100, 60);
  expect(replay.due).toBe(t.due);
  expect(Object.keys(t.due)).toEqual(["italian-m5"]);
});
it("uses one deadline for a guided decision, waits for real recall, and preserves a hidden Full line", () => {
  const p = begin(
    { ...seed, full: true, done: ["route"] },
    find("liver"),
    "Learn",
  );
  const t = submit(initial, p, "Ng5", 20, 30);
  expect(Object.values(t.italian!.cards)).toEqual([{ dueAt: 600020 }]);
  expect(t.italian!.events[0].independent).toBe(false);
  expect(queue(t, { ...t.italian!, full: false }, 21).learned.length).toBe(0);
  expect(queue(t, t.italian!, 21).learned.length).toBe(1);
});
