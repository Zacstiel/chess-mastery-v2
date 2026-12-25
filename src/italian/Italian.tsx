import { useEffect, useMemo, useRef, useState } from "react";
import type { Training } from "../training";
import { playSound } from "../audio";
import Board from "../Board";
import { board, classify, lines, positions } from "./course";
import { begin, card, find, queue, seed, submit, type Pilot } from "./session";
import Picker from "./Picker";
import "./italian.css";

export default function Italian({
  t,
  save,
  theme,
  sound,
}: {
  t: Training;
  save: (next: Training) => void;
  theme: number;
  sound: boolean;
}) {
  const p = t.italian ?? seed;
  const line = find(p.id);
  const [phase, phaseTo] = useState<"ready" | "reply" | "settle">("ready");
  const [message, say] = useState("");
  const guard = useRef(false),
    started = useRef(Date.now());
  const dialog = useRef<HTMLDialogElement>(null);
  const [picker, showPicker] = useState(false);
  const busy = phase !== "ready";
  const end = p.i === p.until && !busy;
  const index = p.i - Number(busy);
  const step = line.steps[index];
  const game = useMemo(
    () => board(line, p.i, phase === "reply"),
    [line, p.i, phase],
  );
  const learn = p.mode === "Learn";
  const target = step && positions[step.key].san;
  const move =
    step && !busy
      ? game.moves({ verbose: true }).find((m) => m.san === target)
      : undefined;
  const help = move
    ? [
        step.q,
        step.h,
        "Use the " +
          {
            p: "pawn",
            n: "knight",
            k: "king",
            b: "bishop",
            q: "queen",
            r: "rook",
          }[move.piece] +
          " on " +
          move.from +
          ".",
        "Aim for " + move.to + ".",
        "Play " + target + ".",
      ]
    : [];
  const q = queue(t, p, Date.now());
  const run = p.events.filter((e) => e.event.startsWith(p.run + ":"));
  const recent = run.at(-1);
  const nextReview = Math.min(
    ...run.map((e) => card(t, e.key)?.dueAt ?? Infinity),
  );
  const mistakes = run.find((e) => e.tries > 1);
  const next = q.daily();
  const reply = line.moves[2 * (line.offset + p.i) - 1];
  const soundOn = useRef(sound);
  soundOn.current = sound;
  // A cold AudioContext can take longer than an entire board animation.
  // Paint the first accepted move before starting audio. Cancel on line changes.
  const audioStarted = useRef(false);
  const cancelCue = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cancelCue.current?.(), [p.run]);
  function whiteSound(san: string) {
    if (!sound) return;
    if (audioStarted.current) return playSound(san);
    const frame = requestAnimationFrame(() => {
      const timer = window.setTimeout(() => {
        cancelCue.current = undefined;
        if (!soundOn.current) return;
        audioStarted.current = true;
        playSound(san);
      }, 0);
      cancelCue.current = () => window.clearTimeout(timer);
    });
    cancelCue.current = () => cancelAnimationFrame(frame);
  }
  function write(pilot: Pilot) {
    save({ ...t, italian: pilot });
  }
  function launch(pilot: Pilot) {
    dialog.current?.close();
    guard.current = false;
    phaseTo("ready");
    say("");
    started.current = Date.now();
    write(pilot);
  }
  const entered = useRef(false);
  useEffect(() => {
    if (entered.current) return;
    entered.current = true;
    if (location.hash === "#italian?daily") {
      history.replaceState(null, "", "#italian");
      if (p.i === p.until) launch(next);
    }
  }, []);
  function open(lines: boolean) {
    showPicker(lines);
    dialog.current?.showModal();
  }
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(
      () => {
        if (phase === "reply") {
          phaseTo("settle");
          cancelCue.current?.();
          if (soundOn.current) playSound(reply);
        } else {
          guard.current = false;
          started.current = Date.now();
          phaseTo("ready");
        }
      },
      phase === "reply"
        ? 390
        : matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 195,
    );
    return () => clearTimeout(id);
  }, [phase, reply, busy, p.run]);
  function play(from: string, to: string, promotion?: string) {
    if (guard.current || busy || end) return false;
    const m = game
      .moves({ verbose: true })
      .find((m) => m.from === from && m.to === to && m.promotion === promotion);
    if (!m) {
      say("Illegal Move · Choose a legal destination.");
      return false;
    }
    const result = classify(step, m.san);
    const now = Date.now();
    const updated = submit(
      t,
      p,
      m.san,
      now,
      Math.max(0, now - started.current),
    );
    if (result.kind !== "Repertoire Move") {
      say(m.san + " · " + result.kind + " — " + result.reason);
      save(updated);
      return false;
    }
    guard.current = true;
    say("");
    phaseTo(line.moves[2 * (line.offset + p.i) + 1] ? "reply" : "settle");
    save(updated);
    whiteSound(m.san);
    return true;
  }
  const prompt = learn
    ? step?.note
    : p.mode === "Guided"
      ? step?.q
      : p.mode === "Quiz"
        ? "What has changed? Choose a move that fits this position."
        : p.mode === "Puzzle"
          ? "Calculate Black’s strongest reply before you commit."
          : "Find your repertoire move.";
  const review =
    p.mode === "Puzzle" ||
    p.mode === "Quiz" ||
    p.mode === "Review" ||
    p.mode === "Drill";
  const answer = recent && positions[recent.key].san;
  const finish = review && end ? line.steps[p.i - 1].note : line.plan;
  return (
    <main className="it-run">
      <header className="it-head">
        <button onClick={() => (location.hash = "#home")}>← Home</button>
        <span>Italian Game</span>
        <button onClick={() => open(true)}>Lines</button>
      </header>
      <section className="it-stage">
        <div className="it-play">
          <div className="it-board">
            <Board
              key={p.run}
              game={game}
              flipped={false}
              theme={theme}
              locked={busy || end}
              guide={(learn && p.guide) || p.hint === 5 ? move : undefined}
              cue={p.hint === 4 ? move?.to : undefined}
              onMove={play}
            />
          </div>
          <div className="it-turn">
            <span>
              {busy
                ? phase === "reply"
                  ? "Black to move"
                  : "Updating position"
                : end
                  ? "Line complete"
                  : "White to move"}
            </span>
            <button onClick={() => open(false)}>History</button>
          </div>
        </div>
        <aside className="it-panel">
          <div className="it-meta">
            <span>
              {p.mode} · {Math.min(index + 1, p.until) - p.from} of{" "}
              {p.until - p.from}
            </span>
            <progress value={p.i - p.from} max={p.until - p.from} />
          </div>
          <h1>
            {end
              ? "Line complete"
              : p.mode === "Quiz"
                ? "Read the position"
                : learn
                  ? line.title
                  : line.depth === "tactics"
                    ? "Italian tactics"
                    : "Italian Game"}
          </h1>
          <div className="it-copy" role="status">
            {end ? (
              <>
                <p>{finish}</p>
                <p>
                  {learn || p.mode === "Guided"
                    ? run.length + " guided decisions"
                    : run.filter((a) => a.independent).length +
                      " of " +
                      run.length +
                      " correct without help"}{" "}
                  ·{" "}
                  {nextReview <= Date.now()
                    ? "Review due"
                    : Number.isFinite(nextReview)
                      ? "Next review " +
                        new Date(nextReview).toLocaleString("en", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : ""}
                </p>
                {mistakes && (
                  <p>
                    Revisit {mistakes.first} · {mistakes.kind}
                  </p>
                )}
              </>
            ) : (
              <>
                {message ? (
                  <strong data-correction={!message.includes("Alternative")}>
                    {message}
                  </strong>
                ) : (
                  recent && (
                    <strong>
                      {answer} ✓
                      {!busy && reply ? " · Black played " + reply : ""}
                    </strong>
                  )
                )}
                {!message ? (
                  <p>{prompt}</p>
                ) : (
                  learn && <p>Try {target} on the board.</p>
                )}
                {!!p.hint && (
                  <p>
                    Hint {p.hint}/5 · {help[p.hint - 1]}
                  </p>
                )}
              </>
            )}
          </div>
          <div className="it-actions">
            {end ? (
              <>
                <button className="primary" onClick={() => launch(next)}>
                  {next.mode === "Review"
                    ? "Review due"
                    : next.mode === "Quiz"
                      ? "Transfer test"
                      : next.mode === "Drill"
                        ? "Drill"
                        : "Next line"}
                </button>
                <button
                  onClick={() =>
                    launch(
                      mistakes
                        ? q.focus(mistakes, "Drill")
                        : begin(
                            p,
                            line,
                            line.depth === "transfer" ? "Quiz" : "Practice",
                          ),
                    )
                  }
                >
                  {mistakes ? "Retry" : "Practice"}
                </button>
              </>
            ) : (
              <>
                <button
                  disabled={busy || p.hint === 5}
                  onClick={() => {
                    say("");
                    write({ ...p, hint: p.hint + 1 });
                  }}
                >
                  Hint{p.hint ? " " + p.hint + "/5" : ""}
                </button>
                {learn ? (
                  <button
                    aria-pressed={p.guide}
                    onClick={() => write({ ...p, guide: !p.guide })}
                  >
                    Guide {p.guide ? "on" : "off"}
                  </button>
                ) : (
                  <button onClick={() => open(true)}>Course</button>
                )}
              </>
            )}
            <button
              onClick={() => launch(begin(p, line, p.mode, p.from, p.until))}
            >
              {end ? "Repeat" : "Restart"}
            </button>
          </div>
        </aside>
      </section>
      <dialog
        ref={dialog}
        className={"it-dialog" + (picker ? " it-lines" : "")}
        aria-label={picker ? "Italian lines" : "Move history"}
      >
        {picker ? (
          <Picker
            lines={lines}
            done={p.done}
            full={p.full}
            depth={(full) => write({ ...p, full })}
            close={() => dialog.current?.close()}
            start={(id, mode) =>
              launch(begin(p, mode === "Quiz" ? q.quiz : find(id), mode))
            }
            drill={() => launch(q.drill())}
            weak={() => launch(q.focus(q.weak[0], "Drill"))}
            due={() => launch(q.focus(q.due[0], "Review"))}
            dueCount={q.due.length}
            hasWeak={!!q.weak.length}
            puzzle={() => {
              const l = find(
                ["liver", "polerio", "ulvestad", "fritz"][
                  Math.floor(Math.random() * 4)
                ],
              );
              launch(begin(p, l, "Puzzle", 2, 3));
            }}
          />
        ) : (
          <>
            <h2>Move history</h2>
            <p>
              {game
                .history()
                .map((san, i) => (i % 2 ? san : i / 2 + 1 + ". " + san))
                .join(" ") || "Starting position"}
            </p>
            {line.steps.slice(p.from, p.i).map((s, n) => (
              <p key={s.key}>
                {n + 1 + p.from + line.offset}. {s.note}
              </p>
            ))}
            <button onClick={() => dialog.current?.close()}>Close</button>
          </>
        )}
      </dialog>
    </main>
  );
}
