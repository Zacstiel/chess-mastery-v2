import { describe, expect, it } from "vitest";
import { schedule } from "./schedule";

const DAY = 24 * 60 * 60 * 1000;
const now = 1_700_000_000_000;

describe("schedule", () => {
  it("starts unseen clean reviews at level zero for one day", () => {
    expect(schedule(-1, "clean", now)).toEqual({ level: 0, dueAt: now + DAY });
  });

  it("advances clean reviews through the interval ladder and caps at level four", () => {
    expect(schedule(0, "clean", now)).toEqual({
      level: 1,
      dueAt: now + 3 * DAY,
    });
    expect(schedule(3, "clean", now)).toEqual({
      level: 4,
      dueAt: now + 30 * DAY,
    });
    expect(schedule(4, "clean", now)).toEqual({
      level: 4,
      dueAt: now + 30 * DAY,
    });
  });

  it("steps assisted reviews back no lower than level zero", () => {
    expect(schedule(3, "assisted", now)).toEqual({
      level: 2,
      dueAt: now + 7 * DAY,
    });
    expect(schedule(0, "assisted", now)).toEqual({
      level: 0,
      dueAt: now + DAY,
    });
  });

  it("resets failed reviews and schedules a retry in ten minutes", () => {
    expect(schedule(4, "failed", now)).toEqual({
      level: 0,
      dueAt: now + 10 * 60 * 1000,
    });
  });
});
