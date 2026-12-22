import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import Board from "../Board";
import { db } from "../store";
import { assess, record } from "./mistakes";
import { type Card } from "./data";

export function Lab({
  theme,
  selection,
  daily = false,
  returnTo,
}: {
  theme: number;
  selection?: string[];
  daily?: boolean;
  returnTo?: () => void;
}) {
  const [cards, set] = useState<Card[]>(),
    [error, fail] = useState(false),
    [index, go] = useState(0);
  useEffect(() => {
    db.mistakeCards
      .orderBy("dueAt")
      .toArray()
      .then((rows) =>
        set(
          selection
            ? rows.filter((c) => selection.includes(c.id))
            : rows
                .filter((c) => c.dueAt <= Date.now())
                .slice(0, daily ? 3 : 20),
        ),
      )
      .catch(() => fail(true));
  }, []);
  const card = cards?.[index];
  return (
    <div className="rv">
      <div className="rv-row rv-title">
        {returnTo ? (
          <button onClick={returnTo}>← Game</button>
        ) : (
          <a href="#review">← Games</a>
        )}
        <strong>Mistake Lab</strong>
        {card && (
          <span>
            {index + 1} / {cards?.length}
          </span>
        )}
      </div>
      {card ? (
        <Exercise
          key={card.id}
          card={card}
          theme={theme}
          next={() => go(index + 1)}
        />
      ) : (
        <section className="rv-card">
          <h2>
            {error
              ? "Unable to load your mistakes"
              : !cards
                ? "Opening your cards…"
                : index
                  ? "Session complete"
                  : "No mistakes due"}
          </h2>
          {cards && (
            <>
              <p>
                Your next session follows your recall schedule. Revisit any
                reviewed game for extra practice.
              </p>
              <a href={daily ? "#continue-training" : "#train"}>
                {daily ? "Continue today's training" : "Back to training"}
              </a>
            </>
          )}
        </section>
      )}
    </div>
  );
}
function Exercise({
  card,
  theme,
  next,
}: {
  card: Card;
  theme: number;
  next: () => void;
}) {
  const [hint, give] = useState(0),
    [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [result, set] = useState<{ san: string; correct: boolean; due: number }>(),
    [preview, show] = useState("");
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const [hasSource, link] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    void db.reviewGames
      .get(card.gameId)
      .then((g) => link(!!g))
      .catch(() => link(false));
  }, [card.gameId]);
  const answer = new Chess(card.fen).move(card.best);
  const hints = [
    "What can your opponent force on the next move?",
    "Watch for this pattern: " + card.motif + ".",
    "Look at the piece on " + answer.from + ".",
    "Consider the square " + answer.to + ".",
    "Play " + card.best + ".",
  ];
  const g = useMemo(() => {
    const game = new Chess(card.fen);
    if (preview) game.move(preview);
    return game;
  }, [card, preview]);
  function move(from: string, to: string, promotion?: string) {
    if (ctrl.current || result) return false;
    const legal = g
      .moves({ verbose: true })
      .find((m) => m.from === from && m.to === to && m.promotion === promotion);
    if (!legal) {
      fail("That move is not legal. Try another square.");
      return false;
    }
    const san = legal.san;
    const c = new AbortController();
    ctrl.current = c;
    lock(true);
    fail("");
    void (async () => {
      try {
        const correct = await assess(card, san, c.signal);
        c.signal.throwIfAborted();
        const due = await record(
          card,
          !correct ? "failed" : hint ? "assisted" : "clean",
        );
        set({ san, correct, due });
        show(san);
      } catch {
        if (!c.signal.aborted)
          fail(
            "Could not verify or save this move. No grade was recorded. Reload to retry.",
          );
      } finally {
        ctrl.current = null;
        lock(false);
      }
    })();
    return true;
  }
  return (
    <div className="rv-grid">
      <div>
        <Board
          key={preview}
          game={g}
          theme={theme}
          flipped={card.fen.split(" ")[1] === "b"}
          onMove={move}
          locked={busy || !!result}
          cue={!result && hint >= 3 ? answer.from : undefined}
        />
      </div>
      <section className="rv-card">
        {result ? (
          <>
            <h2>
              {result.correct
                ? result.san === card.best
                  ? "Correct"
                  : "Valid Alternative"
                : "Review the reply"}
            </h2>
            <p>
              You tried {result.san}. In the game you played {card.bad}. Compare
              it with {card.best}.
            </p>
            <div className="rv-row">
              <button onClick={() => show(card.bad)}>Game · {card.bad}</button>
              <button onClick={() => show(card.best)}>
                Best · {card.best}
              </button>
              <button onClick={() => show("")}>Reset board</button>
            </div>
            <p>
              {card.motif} · Next review {new Date(result.due).toLocaleString()}
            </p>
            <button className="primary" onClick={next}>
              Continue
            </button>
            {hasSource && (
              <a href={"#review?game=" + card.gameId}>Open original game</a>
            )}
          </>
        ) : (
          <>
            <span className="kicker">
              {g.turn() === "w" ? "White" : "Black"} to move
            </span>
            <h2>Find a better move</h2>
            <p>
              {busy
                ? "Checking your move…"
                : hint
                  ? hints[hint - 1]
                  : "Check threats, then choose your move on the board."}
            </p>
            <button
              disabled={busy || hint === 5}
              onClick={() => give(hint + 1)}
            >
              {hint ? "Hint " + hint + " of 5" : "Get a hint"}
            </button>
            {error && <p role="alert">{error}</p>}
          </>
        )}
      </section>
    </div>
  );
}
