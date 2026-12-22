import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { MODULES } from "./catalog";
import { loadCurriculumModule } from "./loader";
import type { ModuleCode } from "./types";

const READY_CODES: ModuleCode[] = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
];

function normFen(fen: string) {
  return fen.split(" ").slice(0, 4).join(" ");
}

describe("Curriculum Modules A-J data integrity", () => {
  it("loads all ten modules with unique FENs, legal lines, spoiler-free hints, and verified refutations", async () => {
    const seenFens = new Set<string>();
    let totalExercises = 0;

    for (const code of READY_CODES) {
      const meta = MODULES.find((m) => m.code === code)!;
      expect(meta.status).toBe("ready");
      const mod = await loadCurriculumModule(code);
      expect(mod).not.toBeNull();
      expect(mod!.code).toBe(code);
      expect(mod!.lessons).toHaveLength(meta.lessonCount);

      for (const lesson of mod!.lessons) {
        expect(lesson.module).toBe(code);
        expect(lesson.id.startsWith(code)).toBe(true);

        const dg = new Chess(lesson.demo.fen);
        for (const san of lesson.demo.moves) {
          expect(dg.move(san, { strict: true })).toBeTruthy();
        }

        for (const stage of ["guided", "independent", "transfer"] as const) {
          const ex = lesson[stage];
          const g = new Chess(ex.fen);
          expect(g.isGameOver()).toBe(false);

          const key = normFen(g.fen());
          expect(seenFens.has(key)).toBe(false);
          seenFens.add(key);

          expect(ex.accept).toContain(ex.best);
          for (const san of ex.accept) {
            const probe = new Chess(ex.fen);
            expect(probe.move(san, { strict: true })).toBeTruthy();
          }

          const stripped = ex.best.replace(/[+#!?]/g, "");
          expect(ex.hints).toHaveLength(3);
          for (const hint of ex.hints.slice(0, 2)) {
            expect(hint.includes(ex.best)).toBe(false);
            if (stripped.length >= 3) {
              expect(hint.includes(stripped)).toBe(false);
            }
          }

          expect(ex.commonMistakes.length).toBeGreaterThanOrEqual(1);
          for (const mistake of ex.commonMistakes) {
            expect(ex.accept).not.toContain(mistake.san);
            const mg = new Chess(ex.fen);
            expect(mg.move(mistake.san, { strict: true })).toBeTruthy();
            if (mistake.reply) {
              expect(mg.move(mistake.reply, { strict: true })).toBeTruthy();
            }
          }

          totalExercises++;
        }
      }
    }

    expect(totalExercises).toBe(90);
  });
});
