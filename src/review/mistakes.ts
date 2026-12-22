import { Chess } from "chess.js";
import { schedule, type Outcome } from "../schedule";
import { db } from "../store";
import { evaluate, grades, critical } from "./analyze";
import { cardKey, type RecordGame, type Card, type Position } from "./data";
import { explain, resource } from "./coach";

export function cardsFor(
  game: RecordGame,
  positions: Position[],
  fens: string[],
) {
  return grades(game, positions)
    .filter((r) => r.side === game.side && critical(r.label))
    .map(({ i }): Card => {
      const fen = fens[i],
        before = positions[i],
        after = positions[i + 1];
      const motif =
        (before.cp === 10000 || before.cp === -10000) && before.cp !== after.cp
          ? "Missed mate"
          : Math.abs(after.cp) === 10000
            ? "Checkmate"
            : (resource(fen, before.pv[0], game.moves[i])?.motif ??
              explain(fens[i + 1], after.pv).motif);
      return {
        id: cardKey(fen),
        fen,
        gameId: game.id,
        ply: i,
        best: before.pv[0],
        bad: game.moves[i],
        cp: before.cp,
        motif,
        dueAt: Date.now(),
      };
    });
}
export async function complete(
  game: RecordGame,
  positions: Position[],
  fens: string[],
) {
  const cards = cardsFor(game, positions, fens);
  await db.transaction("rw", db.reviewGames, db.mistakeCards, async () => {
    if (!(await db.reviewGames.update(game.id, { complete: true })))
      throw Error("Game deleted");
    for (const card of cards)
      if (!(await db.mistakeCards.get(card.id)))
        await db.mistakeCards.add(card);
  });
}
export async function assess(card: Card, san: string, signal: AbortSignal) {
  const g = new Chess(card.fen),
    move = g.move(san, { strict: true });
  if (g.isCheckmate() || san === card.best) return true;
  if (san === card.bad) return false;
  const result = await evaluate(g.fen(), 14, signal);
  return (card.cp - result.cp) * (move.color === "w" ? 1 : -1) <= 65;
}
export function record(card: Card, outcome: Outcome) {
  return db.transaction("rw", db.mistakeCards, db.mistakeAttempts, async () => {
    const current = await db.mistakeCards.get(card.id);
    if (!current || current.dueAt !== card.dueAt) throw Error("Card changed");
    const at = Date.now(),
      next = schedule(card.id, current, outcome, at);
    await db.mistakeCards.update(card.id, next);
    await db.mistakeAttempts.add({
      id: card.id + ":" + at,
      at,
      cardId: card.id,
      outcome,
    });
    return next.dueAt;
  });
}
