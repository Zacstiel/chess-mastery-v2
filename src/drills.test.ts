import { beforeAll, expect, it } from "vitest";
import { initial, advance, migrate, park } from "./training";
import { beginDrill, drills, hub, group, loadAllDrills } from "./drills";
import { loadAllUnits } from "./content";
import { reviews, breakdown } from "./director";
beforeAll(async () => {
  await Promise.all([loadAllUnits(), loadAllDrills()]);
});
const now = Date.now();
const home = migrate(
  { ...initial, version: 5, stage: "Home", revision: 13 },
  now,
);
it("migrates once and keeps manual trainer progress separate", () => {
  expect(home.revision).toBe(13);
  expect(migrate(home, now)).toBe(home);
  const t = beginDrill(home, "scenario");
  const paused = park({ ...t, hint: 2, draft: { remaining: 32 } });
  expect(paused.daily).toBeUndefined();
  const restored = beginDrill(structuredClone(paused), "scenario");
  expect(restored.hint).toBe(2);
  expect(restored.draft?.remaining).toBe(32);
});
it("completes each drill with separate review cards", () => {
  const seen = new Set();
  for (const module of hub(home)) {
    for (let i = 0; i < 8; i++) {
      let t = beginDrill(home, module.id, i);
      const rows = group(module.id, i);
      expect(rows).toHaveLength(module.id === "scenario" ? 5 : 1);
      for (const d of rows) {
        expect(seen.has(d.fen)).toBe(false);
        seen.add(d.fen);
        expect(drills[d.id].choices[d.line[0]].loss).toBeLessThanOrEqual(65);
        t = advance({ ...t, played: d.line[0] }, now);
      }
      expect(t.stage).toBe("Home");
      expect(reviews(t)).toHaveLength(rows.length);
      expect(breakdown(t, now).some((s) => s.mastery !== null)).toBe(true);
      expect(hub(t).find((m) => m.id === module.id)?.done).toBe(1);
    }
  }
});
import { scan } from "./scan";
it("fades thinking prompts after independent successes", () => {
  const d = drills["thinking-0-0"];
  const good = advance(
    { ...beginDrill(home, "thinking"), played: d.line[0] },
    now,
  ).log[0];
  for (const [count, size] of [
    [0, 8],
    [2, 3],
    [4, 0],
  ]) {
    for (const row of Object.values(drills).filter(
      (a) => a.module === "thinking",
    )) {
      const q = scan(row, { ...home, log: Array(count).fill(good) });
      expect(q).toHaveLength(size);
      expect(q.every((a) => a.right && a.wrong && a.right !== a.wrong)).toBe(
        true,
      );
      if (size === 8) {
        for (const check of [q[5], q[6]]) {
          const text = [check.prompt, check.right, check.wrong, check.why].join(
            " ",
          );
          expect(text.split(/[^A-Za-z0-9+#=-]+/)).not.toContain(row.line[0]);
        }
      }
    }
  }
});
import { risk, riskProfile } from "./blunder";
import { lessons } from "./training";
it("grounds blunder checks in validated alternatives and records recurring errors", () => {
  for (const row of Object.values(drills).filter(
    (d) => d.module === "blunder",
  )) {
    const [q] = risk(row);
    const original = Object.values(lessons).find(
      (l) => l.moves.join() === row.moves.slice(0, -1).join(),
    )!;
    expect(row.safeSan).toBe(original.san);
    expect(original.choices[q.right].loss).toBeLessThanOrEqual(65);
    expect(original.choices[q.wrong].loss).toBeGreaterThan(150);
  }
  const t = advance({ ...beginDrill(home, "blunder"), missed: true }, now);
  expect(riskProfile(t, drills)["Loose piece"]).toBe(2);
});
import { strategy } from "./strategy";
it("provides eight distinct positional plans with board-specific explanations", () => {
  const questions = Object.values(drills).flatMap(strategy);
  expect(questions).toHaveLength(8);
  expect(new Set(questions.map((q) => q.why)).size).toBe(8);
  for (const q of questions) expect(q.right).not.toBe(q.wrong);
});
import { daily } from "./director";
it("budgets whole scenarios and prioritizes weak motifs and due cards", () => {
  const queue = daily(home, now).tasks;
  expect(queue.some((a) => a.stage === "Trainer")).toBeTruthy();
  expect(queue.filter((a) => a.id.startsWith("scenario-"))).toHaveLength(5);
  expect(
    daily({ ...home, minutes: 5 }, now).tasks.every(
      (a) => !a.id.startsWith("scenario-"),
    ),
  ).toBe(true);
  const t = advance({ ...beginDrill(home, "blunder"), missed: true }, now);
  expect(daily(t, now).tasks.find((a) => a.stage === "Trainer")?.id).toBe(
    "blunder-1-0",
  );
  expect(daily(t, now + 601000).tasks[0].id).toBe("blunder-0-0");
});
