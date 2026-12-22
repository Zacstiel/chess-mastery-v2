import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { ArrowLeft } from "lucide-react";
import Board from "./Board";
import Coach from "./Coach";
import { assess, promotion, splitSAN, variation } from "./variation";
import type { Panel } from "./DrillView";

type Props = Panel & {
  leave: () => void;
  next: () => void;
  theme: number;
  hints: string[];
  note: string[];
  last: boolean;
};
export default function Calculation({
  t,
  d,
  draft,
  update,
  leave,
  next,
  theme,
  hints,
  note,
  last,
}: Props) {
  const typed = draft.input === "san",
    tokens = draft.tokens ?? [],
    entered = typed ? splitSAN(draft.san ?? "") : tokens;
  const size = d.line.length,
    done = !!draft.result,
    black = d.side === "b";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState(false);
  const [step, seek] = useState(size);
  const started = useRef(performance.now());
  const abort = useRef(new AbortController());
  useEffect(() => {
    const c = new AbortController();
    abort.current = c;
    return () => c.abort();
  }, []);
  const [observe, count] = useState(0);
  useEffect(() => {
    if (!observe) return;
    const timer = setTimeout(() => count(observe - 1), 1000);
    return () => clearTimeout(timer);
  }, [observe]);
  const staticGame = new Chess(d.fen + " 0 1");
  const hidden = draft.blind && !observe && !done;
  if (hidden) staticGame.clear();
  const replay = done ? variation(d.fen, model ? d.line : entered) : null;
  const game = replay ? new Chess(replay.boards[step]) : staticGame;
  function append(token: string) {
    update({ tokens: [...tokens, token], promo: undefined, source: undefined });
    setMessage("");
  }
  function pick(square: string) {
    if (busy || done || typed || draft.promo || tokens.length >= size) return;
    const from = draft.source;
    if (!from || from === square) {
      update({ source: from ? undefined : square });
      return;
    }
    if (promotion(d.fen, tokens, from, square)) {
      update({ promo: from + square });
      return;
    }
    append(from + square);
  }
  function edit(clear: boolean) {
    const list = clear
      ? []
      : draft.source || draft.promo
        ? entered
        : entered.slice(0, -1);
    setMessage("");
    update({
      tokens: typed ? [] : list,
      san: typed ? list.join(" ") : "",
      source: undefined,
      promo: undefined,
    });
  }
  async function submit() {
    if (entered.length !== size || busy) return;
    let result: ReturnType<typeof variation>;
    try {
      result = variation(d.fen, entered);
    } catch {
      setMessage(
        "That line contains an illegal move. Check the move order and try again.",
      );
      update({}, { missed: true });
      return;
    }
    const san = result.sans.join(" ");
    const exact = san === d.line.join(" ");
    const seconds = (performance.now() - started.current) / 1000;
    let mistake = -1;
    if (!exact) {
      setBusy(true);
      try {
        mistake = await assess(result.boards, abort.current.signal);
      } catch {
        if (!abort.current.signal.aborted) {
          setMessage(
            "The engine could not verify this line. Retry to check it. No grade recorded.",
          );
          setBusy(false);
        }
        return;
      }
      if (abort.current.signal.aborted) return;
      setBusy(false);
    }
    update(
      {
        result: exact
          ? "Correct"
          : mistake < 0
            ? "Valid Alternative"
            : "Recheck ply " + mistake,
        prediction: san,
      },
      { played: san, seconds, missed: t.missed || mistake >= 0 },
    );
  }
  return (
    <main className="lesson drill calc">
      <section className="playarea">
        <div className="lessonhead">
          <button onClick={leave}>
            <ArrowLeft size={16} />
            {t.manual ? "Train" : "Home"}
          </button>
          <span>Calculation</span>
        </div>
        <div className="boardrow">
          <Board
            game={game}
            flipped={black}
            theme={theme}
            locked
            pick={!done && !typed && !busy ? pick : undefined}
            cue={
              draft.source ??
              (!done && t.hint >= 2
                ? new Chess(d.fen + " 0 1").move(d.line[0]).from
                : undefined)
            }
            onMove={() => false}
          />
          <div className="files" aria-hidden>
            {Array.from(black ? "hgfedcba" : "abcdefgh", (f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        </div>
        <div className="lessonfoot">
          <span>
            {done
              ? model
                ? "Coach line"
                : "Your line"
              : (black ? "Black" : "White") + " moves first"}
          </span>
          {!done ? (
            <button
              disabled={busy}
              aria-pressed={!!draft.blind}
              onClick={() => {
                count(draft.blind ? 0 : 8);
                update({ blind: !draft.blind });
              }}
            >
              {observe
                ? "Hide in " + observe + "s"
                : hidden
                  ? "Show pieces"
                  : "Blindfold"}
            </button>
          ) : (
            <span>
              {step} / {size} ply
            </span>
          )}
        </div>
      </section>
      <section className="lessonpanel">
        <div className="row">
          <span className="kicker">
            {size === 2
              ? "Foundation"
              : size === 3
                ? "Intermediate"
                : "Advanced"}
          </span>
          <small>{size} ply</small>
        </div>
        <div className="lessonbody">
          {done ? (
            <>
              <h1>{draft.result}</h1>
              <div className="compare">
                {[draft.prediction, d.line.join(" ")].map((value, i) => (
                  <button
                    key={i}
                    aria-pressed={model === !!i}
                    onClick={() => setModel(!!i)}
                  >
                    {i ? "Coach" : "Yours"} · {value}
                  </button>
                ))}
              </div>
              <div className="calc-actions">
                <button disabled={!step} onClick={() => seek(step - 1)}>
                  Previous
                </button>
                <button disabled={step === size} onClick={() => seek(step + 1)}>
                  Next ply
                </button>
              </div>
              <Coach san={d.line.join(" ")} note={note} />
            </>
          ) : (
            <>
              <h1>Calculate the continuation</h1>
              <p>
                {typed
                  ? "Enter both sides in SAN."
                  : "Tap from and to for both sides. Pieces stay still."}
              </p>
              {typed ? (
                <input
                  autoFocus
                  aria-label="SAN variation"
                  placeholder="Enter SAN"
                  value={draft.san ?? ""}
                  disabled={busy}
                  onChange={(e) => {
                    setMessage("");
                    update({ san: e.target.value });
                  }}
                />
              ) : (
                <output aria-live="polite">
                  {tokens
                    .map((s) => s.slice(0, 2) + "–" + s.slice(2))
                    .join("  ") || (!draft.source ? "Your line" : "")}{" "}
                  {draft.source && draft.source + "–…"}
                </output>
              )}
              {draft.promo && (
                <div className="calc-actions">
                  {["q", "r", "b", "n"].map((p) => (
                    <button key={p} onClick={() => append(draft.promo + p)}>
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
              <div className="calc-actions">
                <button disabled={busy} onClick={() => edit(false)}>
                  Undo
                </button>
                <button disabled={busy} onClick={() => edit(true)}>
                  Clear
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    setMessage("");
                    update({
                      input: typed ? "tap" : "san",
                      source: undefined,
                      promo: undefined,
                    });
                  }}
                >
                  {typed ? "Tap board" : "Type SAN"}
                </button>
              </div>
              {message && <p role="alert">{message}</p>}
              {t.hint > 0 && (
                <p role="status">
                  Hint {t.hint} of 5 ·{" "}
                  {t.hint === 5 ? d.line.join(" ") : hints[t.hint - 1]}
                </p>
              )}
            </>
          )}
        </div>
        <div className="bottom">
          {done ? (
            <button className="primary" onClick={next}>
              {last ? (t.manual ? "Finish drill" : "View recap") : "Continue"}
            </button>
          ) : (
            <div className="calc-actions">
              <button
                className="secondary"
                disabled={busy || t.hint === 5}
                onClick={() => update({}, { hint: t.hint + 1 })}
              >
                Hint
              </button>
              <button
                className="primary"
                disabled={busy || entered.length !== size}
                onClick={submit}
              >
                {busy ? "Checking…" : "Submit"}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
