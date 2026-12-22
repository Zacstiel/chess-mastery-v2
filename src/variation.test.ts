import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { drills } from "./drills";
import { splitSAN, variation, compare, promotion } from "./variation";
describe("calculation", () => {
  it("converts all static tap lines and SAN to identical positions", () => {
    for (const d of Object.values(drills).filter(
      (d) => d.module === "calculation",
    )) {
      const g = new Chess(d.fen + " 0 1");
      const tokens = d.line.map((san) => g.move(san, { strict: true }).lan);
      expect(variation(d.fen, tokens)).toEqual(
        variation(d.fen, splitSAN("1. " + d.line.join(" "))),
      );
      expect(variation(d.fen, tokens).boards.at(-1)).toBe(g.fen());
      expect(() => variation(d.fen, ["e2e2"])).toThrow();
    }
  });
  it("checks the loss of both sides with the correct sign", () => {
    const positions = variation(
      drills["calculation-0-0"].fen,
      drills["calculation-0-0"].line,
    ).boards;
    expect(compare(positions, [10, 0, 150])).toBe(2);
    expect(compare(positions, [240, 0, 10])).toBe(1);
    expect(compare(positions, [100, 90, 100])).toBe(-1);
  });
  it("requests promotion without offering legal move hints", () => {
    const game = new Chess();
    game.clear();
    game.put({ type: "p", color: "w" }, "a7");
    game.put({ type: "k", color: "b" }, "e8");
    game.put({ type: "k", color: "w" }, "e1");
    const fen = game.fen().split(" ").slice(0, 4).join(" ");
    expect(promotion(fen, [], "a7", "a8")).toBe(true);
    expect(variation(fen, ["a7a8n"]).sans[0]).toBe("a8=N");
  });
});
