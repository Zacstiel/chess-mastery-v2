import { Chess } from "chess.js";

/** Replay a strict SAN prefix from the initial position. Cursor is a ply count. */
export function replay(moves: string[], cursor: number): Chess {
  if (!Number.isInteger(cursor) || cursor < 0 || cursor > moves.length) {
    throw new RangeError("Cursor sesi tidak valid");
  }

  const game = new Chess();
  for (let i = 0; i < cursor; i += 1) {
    try {
      game.move(moves[i], { strict: true });
    } catch {
      throw new Error(
        `Langkah sesi tidak valid pada ply ${i + 1}: ${moves[i]}`,
      );
    }
  }
  return game;
}

/** Create a legal move branch at cursor; the caller's move list is never changed. */
export function play(
  moves: string[],
  cursor: number,
  input: { from: string; to: string; promotion?: string },
): string[] | null {
  let game: Chess;
  try {
    game = replay(moves, cursor);
  } catch {
    return null;
  }
  if (game.isGameOver()) return null;

  try {
    const result = game.move({ ...input });
    return [...moves.slice(0, cursor), result.san];
  } catch {
    return null;
  }
}

/** A short Indonesian summary of whose turn it is and the position outcome. */
export function status(game: Chess): string {
  if (game.isCheckmate()) {
    return game.turn() === "w"
      ? "Skakmat — Hitam menang"
      : "Skakmat — Putih menang";
  }
  if (game.isStalemate()) return "Remis — pat";
  if (game.isDraw()) return "Remis";
  const turn = game.turn() === "w" ? "Giliran Putih" : "Giliran Hitam";
  return game.isCheck() ? `${turn} — skak` : turn;
}
