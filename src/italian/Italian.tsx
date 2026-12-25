import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import Board from "../Board";
import { playSound } from "../audio";
import type { Training } from "../training";
import { first as line, questions } from "./course";
import "./italian.css";

export default function Italian({
  t,
  save,
  theme,
  sound,
}: {
  t: Training;
  save: (n: Training) => void;
  theme: number;
  sound: boolean;
}) {
  const history = useRef<HTMLDialogElement>(null);
  const [arrows, toggle] = useState(true);
  const [hint, setHint] = useState(0);
  const i = t.italian?.i ?? 0;
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const end = i === line.notes.length && !pending;
  const index = pending ? i - 1 : i;
  const game = new Chess();
  for (const san of line.moves.slice(0, 2 * i - Number(pending)))
    game.move(san);
  const target = line.moves[2 * index];
  const guide = game.moves({ verbose: true }).find((m) => m.san === target);
  const help = guide
    ? [
        ...questions[index],
        "Use the " +
          {
            p: "pawn",
            n: "knight",
            k: "king",
            b: "bishop",
            q: "queen",
            r: "rook",
          }[guide.piece] +
          " on " +
          guide.from +
          ".",
        "Aim for " + guide.to + ".",
        "Play " + target + ".",
      ]
    : [];
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      if (sound) playSound(line.moves[2 * i - 1]);
      setPending(false);
      lock.current = false;
    }, 420);
    return () => clearTimeout(timer);
  }, [pending, i, sound]);
  function move(from: string, to: string) {
    if (lock.current || end) return false;
    const m = game
      .moves({ verbose: true })
      .find((m) => m.from === from && m.to === to);
    if (!m) return false;
    if (m.san !== target) {
      setMessage(
        !i && m.san === "d4"
          ? "Valid Alternative · d4 opens your c1 bishop. Try the other central pawn for this line."
          : "Unverified Alternative · Try the indicated move.",
      );
      return false;
    }
    lock.current = true;
    setPending(true);
    setHint(0);
    setMessage("");
    if (sound) playSound(m.san);
    save({ ...t, italian: { i: i + 1 } });
    return true;
  }
  return (
    <main className="it-run">
      <header className="it-head">
        <button onClick={() => (location.hash = "#home")}>← Home</button>
        <span>Italian Game</span>
      </header>
      <section className="it-stage">
        <div className="it-play">
          <div className="it-board">
            <Board
              game={game}
              theme={theme}
              locked={pending || end}
              flipped={false}
              guide={arrows || hint === 5 ? guide : undefined}
              cue={hint === 4 ? guide?.to : undefined}
              onMove={move}
            />
          </div>
          <div className="it-turn">
            {pending
              ? "Black to move"
              : end
                ? "Line complete"
                : "White to move"}
            <button onClick={() => history.current?.showModal()}>
              History
            </button>
          </div>
        </div>
        <aside className="it-panel">
          <div className="it-meta">
            <span>Learn · {Math.min(index + 1, 6)} of 6</span>
            <progress value={i} max={6} />
          </div>
          <h1>{end ? "Line complete" : line.title}</h1>
          <div className="it-copy" role="status">
            {message && <strong>{message}</strong>}
            <p>{end ? line.plan : line.notes[index]}</p>
            {!!hint && (
              <p>
                Hint {hint}/5 · {help[hint - 1]}
              </p>
            )}
          </div>
          <div className="it-actions">
            {!end && (
              <>
                <button
                  disabled={pending || hint === 5}
                  onClick={() => setHint(hint + 1)}
                >
                  Hint
                </button>
                <button aria-pressed={arrows} onClick={() => toggle(!arrows)}>
                  Guide {arrows ? "on" : "off"}
                </button>
              </>
            )}
            <button
              onClick={() => {
                setHint(0);
                setPending(false);
                lock.current = false;
                setMessage("");
                save({ ...t, italian: { i: 0 } });
              }}
            >
              Restart
            </button>
          </div>
        </aside>
      </section>
      <dialog className="it-dialog" ref={history}>
        <h2>Move history</h2>
        <p>{game.history().join(" ") || "Starting position"}</p>
        {line.notes.slice(0, i).map((note, n) => (
          <p key={n}>
            {n + 1}. {note}
          </p>
        ))}
        <button onClick={() => history.current?.close()}>Close</button>
      </dialog>
    </main>
  );
}
