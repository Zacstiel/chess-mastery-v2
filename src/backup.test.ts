import { beforeAll, describe, expect, it } from "vitest";
import {
  BACKUP_APP,
  BACKUP_SCHEMA_VERSION,
  parseBackup,
  serializeBackup,
} from "./backup";
import { loadAllUnits } from "./content";
import { retention, schedule } from "./schedule";
import { defaults, type Session } from "./store";
import { advance, initial, migrate, type Training } from "./training";

const now = Date.UTC(2026, 0, 10);

beforeAll(async () => {
  await loadAllUnits();
});

function createFixture(): { session: Session; training: Training } {
  const session: Session = {
    ...defaults,
    moves: ["d4", "d5", "Bf4", "Nf6"],
    cursor: 2,
    flipped: true,
    theme: 1,
  };
  const base = migrate(initial, now);
  const m1Card = schedule("m1", undefined, "clean", now);
  const training = advance(
    {
      ...base,
      stage: "Independent",
      index: 1,
      played: "Bf4",
      due: { m1: m1Card },
    },
    now + 1000,
  );
  return { session, training };
}

function createPayload(): Record<string, unknown> {
  const { session, training } = createFixture();
  return JSON.parse(serializeBackup(session, training)) as Record<
    string,
    unknown
  >;
}

describe("backup serialization and validation", () => {
  it("roundtrips session and real ts-fsrs reviewed cards", () => {
    const { session, training } = createFixture();
    const json = serializeBackup(session, training);
    const result = parseBackup(json);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);

    const m1 = result.training.due.m1;
    expect(m1.memory?.dueAt).toBeInstanceOf(Date);
    expect(m1.memory?.lastReviewAt).toBeInstanceOf(Date);
    expect(result.training.due.m2.memory?.dueAt).toBeInstanceOf(Date);
    expect(result.training.due.m2.memory?.lastReviewAt).toBeInstanceOf(Date);

    const r = retention(m1, now + 86400000);
    expect(r).not.toBeNull();
    expect(Number.isFinite(r)).toBe(true);
    expect(r!).toBeGreaterThan(0);
    expect(r!).toBeLessThanOrEqual(1);

    const nextCard = schedule("m1", m1, "clean", m1.dueAt);
    expect(nextCard.memory!.stability).toBeGreaterThan(m1.memory!.stability);

    expect(result.session.moves).toEqual(session.moves);
    expect(result.session.cursor).toBe(session.cursor);
  });

  it("rejects corrupt JSON", () => {
    const result = parseBackup("{bad");
    expect(result.ok).toBe(false);
  });

  it("rejects wrong app or wrong schemaVersion", () => {
    const wrongApp = { ...createPayload(), app: "other-app" };
    expect(parseBackup(JSON.stringify(wrongApp)).ok).toBe(false);

    const wrongVersion = {
      ...createPayload(),
      app: BACKUP_APP,
      schemaVersion: BACKUP_SCHEMA_VERSION + 1,
    };
    expect(parseBackup(JSON.stringify(wrongVersion)).ok).toBe(false);
  });

  it("rejects invalid chess moves or out-of-range cursor in session", () => {
    const invalidMove = createPayload();
    (invalidMove.session as Record<string, unknown>).moves = ["e4", "e9"];
    (invalidMove.session as Record<string, unknown>).cursor = 2;
    expect(parseBackup(JSON.stringify(invalidMove)).ok).toBe(false);

    const cursorTooHigh = createPayload();
    (cursorTooHigh.session as Record<string, unknown>).moves = ["d4", "d5"];
    (cursorTooHigh.session as Record<string, unknown>).cursor = 3;
    expect(parseBackup(JSON.stringify(cursorTooHigh)).ok).toBe(false);

    const negativeCursor = createPayload();
    (negativeCursor.session as Record<string, unknown>).cursor = -1;
    expect(parseBackup(JSON.stringify(negativeCursor)).ok).toBe(false);
  });

  it("rejects invalid card.memory.dueAt or lastReviewAt date strings", () => {
    const badDueAt = createPayload();
    const badDueCard = (
      (badDueAt.training as Record<string, unknown>).due as Record<
        string,
        Record<string, unknown>
      >
    ).m1;
    (badDueCard.memory as Record<string, unknown>).dueAt = "not-a-date";
    expect(parseBackup(JSON.stringify(badDueAt)).ok).toBe(false);

    const badLastReview = createPayload();
    const badLastCard = (
      (badLastReview.training as Record<string, unknown>).due as Record<
        string,
        Record<string, unknown>
      >
    ).m1;
    (badLastCard.memory as Record<string, unknown>).lastReviewAt = "not-a-date";
    expect(parseBackup(JSON.stringify(badLastReview)).ok).toBe(false);
  });

  it("rejects out-of-range training.minutes and unknown training.stage", () => {
    const zeroMinutes = createPayload();
    (zeroMinutes.training as Record<string, unknown>).minutes = 0;
    expect(parseBackup(JSON.stringify(zeroMinutes)).ok).toBe(false);

    const excessiveMinutes = createPayload();
    (excessiveMinutes.training as Record<string, unknown>).minutes = 999;
    expect(parseBackup(JSON.stringify(excessiveMinutes)).ok).toBe(false);

    const unknownStage = createPayload();
    (unknownStage.training as Record<string, unknown>).stage = "UnknownStage";
    expect(parseBackup(JSON.stringify(unknownStage)).ok).toBe(false);
  });
});

it("rejects incomplete v5 archives before restore and keeps v1–4 compatible", () => {
  const payload = JSON.parse(serializeBackup(defaults, initial));
  delete payload.curriculum;
  expect(parseBackup(JSON.stringify(payload))).toMatchObject({
    ok: false,
    error: expect.stringContaining("Curriculum data is missing"),
  });
  for (const schemaVersion of [1, 2, 3, 4]) {
    const r = parseBackup(JSON.stringify({ ...payload, schemaVersion }));
    expect(r.ok && r.curriculum === undefined).toBe(true);
  }
});

it("restores Italian FSRS dates, current decision and history without changing the previous course", async () => {
  const { begin, seed, submit, find } = await import("./italian/session");
  const t = submit(
    { ...migrate(initial, now), unitId: "caro" },
    begin(seed, find("liver"), "Practice"),
    "Ng5",
    now,
    340,
  );
  const raw = JSON.parse(serializeBackup(defaults, t));
  const parsed = parseBackup(JSON.stringify(raw));
  expect(parsed.ok).toBe(true);
  if (parsed.ok) {
    expect(parsed.training.unitId).toBe("caro");
    expect(parsed.training.italian).toEqual(t.italian);
    expect(
      Object.values(parsed.training.italian!.cards)[0].memory!.dueAt,
    ).toBeInstanceOf(Date);
  }
  const pilot = raw.training.italian;
  pilot.i = 100;
  expect(parseBackup(JSON.stringify(raw)).ok).toBe(false);
  pilot.i = 1;
  pilot.events.push(pilot.events[0]);
  expect(parseBackup(JSON.stringify(raw)).ok).toBe(false);
});
