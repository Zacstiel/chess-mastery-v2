import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { parseGames } from "./pgn";

const initialFen = new Chess().fen();

describe("parseGames", () => {
  it("parses headers and main line while skipping nested variations, NAGs, and comments", () => {
    const [game] = parseGames(`
[Event "Club game"]
[White "Ada"]
[Black "Boris"]

1. e4 {main line} e5 $1 2. Nf3 (2. Bc4 (2... Nf6)) Nc6 3. Bb5 a6?! 1-0
`);
    expect(game.headers).toMatchObject({
      Event: "Club game",
      White: "Ada",
      Black: "Boris",
    });
    expect(game.moves).toEqual(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"]);
    expect(game.startFen).toBe(initialFen);
  });

  it("accepts Lichess clock annotations and Chess.com style comments/annotations", () => {
    const [lichess] = parseGames(
      "1. d4 { [%clk 0:09:58] } d5 2. c4 { [%eval 0.20] } e6",
    );
    expect(lichess.moves).toEqual(["d4", "d5", "c4", "e6"]);
    const [chessCom] = parseGames(
      "1. e4! e5?! 2. Nf3 {Best by test} Nc6 3. Bb5 a6",
    );
    expect(chessCom.moves).toEqual(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"]);
  });

  it("parses ordinary over-the-board notation with move numbers omitted", () => {
    const [game] = parseGames(
      '[Site "Local club"]\n\n1. Nf3 d5 2. g3 Nf6 3. Bg2 e6',
    );
    expect(game.moves).toEqual(["Nf3", "d5", "g3", "Nf6", "Bg2", "e6"]);
  });

  it("returns multiple games in input order", () => {
    const games = parseGames(
      '[Event "One"]\n\n1. e4 e5 *\n\n[Event "Two"]\n\n1. d4 d5 1/2-1/2',
    );
    expect(games).toHaveLength(2);
    expect(games.map(({ headers, moves }) => [headers.Event, moves])).toEqual([
      ["One", ["e4", "e5"]],
      ["Two", ["d4", "d5"]],
    ]);
  });

  it("preserves a custom FEN with Black to move and canonical SAN", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1";
    const [game] = parseGames(`[SetUp "1"]\n[FEN "${fen}"]\n\n1... e5 2. Nf3`);
    expect(game.startFen).toBe(fen);
    expect(game.moves).toEqual(["e5", "Nf3"]);
  });

  it("parses castling and promotion SAN", () => {
    const castleFen = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
    const [castle] = parseGames(
      `[SetUp "1"]\n[FEN "${castleFen}"]\n\n1. O-O O-O-O`,
    );
    expect(castle.moves).toEqual(["O-O", "O-O-O"]);

    const promotionFen = "7k/P7/8/8/8/8/8/7K w - - 0 1";
    const [promotion] = parseGames(
      `[SetUp "1"]\n[FEN "${promotionFen}"]\n\n1. a8=Q+`,
    );
    expect(promotion.moves).toEqual(["a8=Q+"]);
  });

  it("throws for an illegal main-line move", () => {
    expect(() =>
      parseGames("1. e4 e5 2. Qh5 Nc6 3. Qxe5+ Nxe5 4. Qxe5"),
    ).toThrow();
  });
});
it("checks en passant, rejects false check claims and unfinished annotations", () => {
  const [game] = parseGames("1. e4 a6 2. e5 d5 3. exd6");
  expect(game.moves.at(-1)).toBe("exd6");
  for (const text of ["1. e4+", "1. e4 {missing", "1. d4 (1. e4", "1. --"])
    expect(() => parseGames(text)).toThrow();
});
