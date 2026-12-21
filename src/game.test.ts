import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { play, replay, status } from "./game";

describe("replay", () => {
  it("replays strict SAN through castling", () => {
    const game = replay(
      ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O"],
      9,
    );
    expect(game.history()).toHaveLength(9);
    expect(game.fen()).toContain(" b ");
  });

  it("rejects invalid cursor and illegal or malformed SAN", () => {
    expect(() => replay([], 1)).toThrow();
    expect(() => replay(["e4", "e5", "Qh6"], 3)).toThrow();
    expect(() => replay(["not SAN"], 1)).toThrow();
  });
});

describe("play", () => {
  it("branches immutably at the cursor and replaces the future", () => {
    const moves = ["e4", "e5", "Nf3"];
    expect(play(moves, 1, { from: "c7", to: "c5" })).toEqual(["e4", "c5"]);
    expect(moves).toEqual(["e4", "e5", "Nf3"]);
  });

  it("returns null for illegal moves and completed sessions", () => {
    expect(play([], 0, { from: "e2", to: "e5" })).toBeNull();
    expect(
      play(["f3", "e5", "g4", "Qh4#"], 4, { from: "a2", to: "a3" }),
    ).toBeNull();
  });
});

describe("status", () => {
  it("reports turn, check, and checkmate in Indonesian", () => {
    expect(status(new Chess())).toBe("Giliran Putih");
    const checked = new Chess();
    checked.load("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1");
    expect(status(checked)).toBe("Giliran Putih — skak");
    const mate = replay(["f3", "e5", "g4", "Qh4#"], 4);
    expect(status(mate)).toBe("Skakmat — Hitam menang");
  });
});
