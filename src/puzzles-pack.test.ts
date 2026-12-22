import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";

const PACKS_DIR = path.resolve(process.cwd(), "public/packs");
const MATE_THEMES = new Set([
  "mateIn1",
  "mateIn2",
  "backRankMate",
  "smotheredMate",
]);

function sha256(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

function parseUci(uci: string) {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  };
}

describe("public/packs offline puzzle bundles", () => {
  const manifest = JSON.parse(
    readFileSync(path.join(PACKS_DIR, "manifest.json"), "utf8"),
  ) as {
    version: number;
    license: string;
    packs: {
      id: string;
      count: number;
      bytes: number;
      checksum: string;
      ratingRange: [number, number];
      url: string;
    }[];
  };

  it("declares CC0-1.0 license and valid pack metadata", () => {
    expect(manifest.license).toBe("CC0-1.0");
    expect(manifest.packs.length).toBeGreaterThanOrEqual(5);
    const seenIds = new Set<string>();
    let total = 0;

    for (const meta of manifest.packs) {
      const raw = readFileSync(path.join(PACKS_DIR, `${meta.id}.json`), "utf8");
      expect(Buffer.byteLength(raw)).toBe(meta.bytes);

      const pack = JSON.parse(raw) as {
        id: string;
        license: string;
        checksum: string;
        puzzles: {
          id: string;
          fen: string;
          startFen: string;
          moves: string[];
          rating: number;
          themes: string[];
          hint: string;
          explanation: string;
        }[];
      };

      expect(pack.id).toBe(meta.id);
      expect(pack.license).toBe("CC0-1.0");
      expect(pack.puzzles.length).toBe(meta.count);
      expect(pack.checksum).toBe(meta.checksum);
      expect(sha256(JSON.stringify(pack.puzzles))).toBe(meta.checksum);

      for (const puzzle of pack.puzzles) {
        expect(seenIds.has(puzzle.id)).toBe(false);
        seenIds.add(puzzle.id);
        expect(puzzle.rating).toBeGreaterThanOrEqual(600);
        expect(puzzle.rating).toBeLessThanOrEqual(1600);
        expect(puzzle.moves.length).toBeGreaterThanOrEqual(2);
        expect(puzzle.moves.length % 2).toBe(0);
        expect(puzzle.hint.length).toBeGreaterThan(10);
        expect(puzzle.explanation.length).toBeGreaterThan(10);

        const game = new Chess(puzzle.fen);
        expect(game.move(parseUci(puzzle.moves[0]))).toBeTruthy();
        expect(game.fen()).toBe(puzzle.startFen);
        for (let i = 1; i < puzzle.moves.length; i++) {
          expect(game.move(parseUci(puzzle.moves[i]))).toBeTruthy();
        }
        if (puzzle.themes.some((theme) => MATE_THEMES.has(theme))) {
          expect(game.isCheckmate()).toBe(true);
        }
        total++;
      }
    }

    expect(total).toBeGreaterThanOrEqual(200);
  });
});
