import { beforeAll, describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { drills, loadDrillModule } from "./drills";
import {
  VariationError,
  formatLine,
  sanToTokens,
  splitSAN,
  tokensToSAN,
  variation,
  compare,
  promotion,
} from "./variation";
beforeAll(async () => {
  await loadDrillModule("calculation");
});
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
  it("requests promotion only for a legal pawn move of the side to move", () => {
    const game = new Chess();
    game.clear();
    game.put({ type: "p", color: "w" }, "a7");
    game.put({ type: "p", color: "b" }, "h2");
    game.put({ type: "k", color: "b" }, "e8");
    game.put({ type: "k", color: "w" }, "e1");
    const fen = game.fen().split(" ").slice(0, 4).join(" ");
    expect(promotion(fen, [], "a7", "a8")).toBe(true);
    expect(promotion(fen, [], "a7", "c8")).toBe(false);
    expect(promotion(fen, [], "h2", "h1")).toBe(false);
    expect(variation(fen, ["a7a8n"]).sans[0]).toBe("a8=N");
  });
  it("parses forgiving SAN and distinguishes syntax errors from illegal moves", () => {
    const castleFen =
      "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -";
    expect(variation(castleFen, ["0-0", "o-o"]).sans).toEqual(["O-O", "O-O"]);
    expect(variation(castleFen, ["o-o", "0-0"]).sans).toEqual(["O-O", "O-O"]);
    const castleLongFen =
      "r3kbnr/pppqpppp/2npb3/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR w KQkq -";
    expect(variation(castleLongFen, ["0-0-0", "o-o-o"]).sans).toEqual([
      "O-O-O",
      "O-O-O",
    ]);

    const bishopFen =
      "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq -";
    expect(variation(bishopFen, ["bxf7+"]).sans).toEqual(["Bxf7+"]);
    expect(
      variation("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -", [
        "e5",
        "nf3",
      ]).sans,
    ).toEqual(["e5", "Nf3"]);
    expect(() =>
      variation("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -", [
        "bxf7",
      ]),
    ).toThrow(VariationError);
  });
  it("keeps bxc5 pawn capture distinct from Bxc5 bishop capture and flags missing +", () => {
    const g = new Chess(
      "rnbqk1nr/pp1p1ppp/4p3/2p5/1PP5/8/P2PPPPP/RNBQKBNR w KQkq - 0 1",
    );
    g.put({ type: "b", color: "w" }, "f2");
    const fen = g.fen().split(" ").slice(0, 4).join(" ");
    expect(variation(fen, ["bxc5"]).sans).toEqual(["bxc5"]);
    expect(variation(fen, ["Bxc5"]).sans).toEqual(["Bxc5"]);

    const checkFen =
      "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -";
    const qa4Check =
      "rnbqkbnr/pp2pppp/8/8/2pP4/4P3/PP3PPP/RNBQKBNR w KQkq -";
    expect(variation(qa4Check, ["Qa4"]).sans).toEqual(["Qa4+"]);

    try {
      variation(checkFen, ["Qzz9"]);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(VariationError);
      expect((err as VariationError).kind).toBe("syntax");
    }
    try {
      variation(checkFen, ["Ke3"]);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(VariationError);
      expect((err as VariationError).kind).toBe("illegal");
    }
  });
  it("formats numbered lines and roundtrips tokensToSAN with sanToTokens", () => {
    expect(formatLine(["Qa4+", "c6"], 26)).toBe("14. Qa4+ c6");
    expect(formatLine(["dxe5", "dxe5"], 27)).toBe("14... dxe5 15. dxe5");
    const d = drills["calculation-0-0"];
    const g = new Chess(d.fen + " 0 1");
    const tokens = d.line.map((san) => g.move(san, { strict: true }).lan);
    const text = tokensToSAN(d.fen, tokens, d.moves.length);
    expect(text).toBe(formatLine(d.line, d.moves.length));
    expect(sanToTokens(d.fen, splitSAN(text))).toEqual({ tokens });
    expect(sanToTokens(d.fen, ["exd4", "invalid!"])).toEqual({
      tokens: [tokens[0]],
      failedToken: "invalid!",
    });
  });
});
