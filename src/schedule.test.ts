import { it, expect } from "vitest";
import { retention, schedule } from "./schedule";
const now = Date.UTC(2026, 0, 10);
it("orders new-card intervals by the four grades", () => {
  const again = schedule("m1", undefined, "failed", now);
  const hard = schedule("m1", undefined, "assisted", now);
  const good = schedule("m1", undefined, "clean", now);
  const easy = schedule("m1", undefined, "clean", now, true);
  expect(again.dueAt - now).toBe(600000);
  expect(hard.dueAt).toBeGreaterThan(again.dueAt);
  expect(good.dueAt).toBeGreaterThan(hard.dueAt);
  expect(easy.dueAt).toBeGreaterThan(good.dueAt);
});
it("decays with elapsed time, remembers clean recall and relearns a lapse", () => {
  const first = schedule("m1", undefined, "clean", now);
  expect(retention(first, now)).toBeGreaterThan(retention(first, first.dueAt)!);
  const second = schedule("m1", structuredClone(first), "clean", first.dueAt);
  expect(second.memory!.stability).toBeGreaterThan(first.memory!.stability);
  const lapse = schedule("m1", second, "failed", second.dueAt);
  expect(lapse.memory!.lapses).toBe(1);
  expect(lapse.dueAt - second.dueAt).toBe(600000);
  expect(
    schedule("m1", lapse, "clean", lapse.dueAt).memory!.scheduleStatus,
  ).toBe("review");
});
