import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { ArrowLeft } from "lucide-react";
import Board from "./Board";
import Coach from "./Coach";
import {
  VariationError,
  assess,
  formatLine,
  promotion,
  sanToTokens,
  splitSAN,
  tokensToSAN,
  variation,
} from "./variation";
import type { Draft } from "./drills";
import type { Panel } from "./DrillView";

type Props = Panel & {
  leave: (extraDraft?: Partial<Draft>) => void;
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
    tokens = draft.tokens ?? [];
  const [sanText, setSanText] = useState(draft.san ?? "");
  const debounce = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (debounce.current === undefined) setSanText(draft.san ?? "");
  }, [d.id, draft.san]);
  useEffect(
    () => () => {
      if (debounce.current !== undefined) clearTimeout(debounce.current);
    },
    [],
  );
  const entered = typed ? splitSAN(sanText) : tokens;
  const size = d.line.length,
    done = !!draft.result,
    black = d.side === "b";
  const startPly = d.moves.length;
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState(false);
  const [step, seek] = useState(size);
  const activeSince = useRef(performance.now());
  const elapsed = useRef(0);
  useEffect(() => {
    activeSince.current = performance.now();
    elapsed.current = 0;
    function visibility() {
      if (document.hidden)
        elapsed.current += performance.now() - activeSince.current;
      else activeSince.current = performance.now();
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [d.id]);
  function clearDebounce() {
    if (debounce.current !== undefined) {
      clearTimeout(debounce.current);
      debounce.current = undefined;
    }
  }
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
    clearDebounce();
    const nextTokens = [...tokens, token];
    update({
      tokens: nextTokens,
      san: tokensToSAN(d.fen, nextTokens, startPly),
      promo: undefined,
      source: undefined,
    });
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
    clearDebounce();
    setMessage("");
    if (clear) {
      setSanText("");
      update({ tokens: [], san: "", source: undefined, promo: undefined });
      return;
    }
    if (!typed && (draft.source || draft.promo)) {
      update({ source: undefined, promo: undefined });
      return;
    }
    const list = entered.slice(0, -1);
    if (typed) {
      const converted = sanToTokens(d.fen, list);
      const nextSan = formatLine(list, startPly);
      setSanText(nextSan);
      update({
        tokens: converted.tokens,
        san: nextSan,
        source: undefined,
        promo: undefined,
      });
    } else {
      const nextSan = tokensToSAN(d.fen, list, startPly);
      setSanText(nextSan);
      update({
        tokens: list,
        san: nextSan,
        source: undefined,
        promo: undefined,
      });
    }
  }
  function toggleInput() {
    clearDebounce();
    setMessage("");
    if (typed) {
      const converted = sanToTokens(d.fen, splitSAN(sanText));
      update({
        input: "tap",
        tokens: converted.tokens,
        san: sanText,
        source: undefined,
        promo: undefined,
      });
      if (converted.failedToken) {
        setMessage(
          `Could not convert "${converted.failedToken}" to board taps.`,
        );
      }
    } else {
      const converted = tokensToSAN(d.fen, tokens, startPly);
      setSanText(converted);
      update({
        input: "san",
        san: converted,
        source: undefined,
        promo: undefined,
      });
    }
  }
  async function submit() {
    if (entered.length !== size || busy) return;
    clearDebounce();
    let result: ReturnType<typeof variation>;
    try {
      result = variation(d.fen, entered);
    } catch (err) {
      if (err instanceof VariationError && err.kind === "syntax") {
        setMessage(
          err.message.startsWith("Ambiguous")
            ? err.message
            : `Invalid notation "${err.token}". Check the SAN format (for example O-O, Bxf7+, or e8=Q) and try again.`,
        );
        return;
      }
      setMessage(
        "That line contains an illegal move. Check the move order and try again.",
      );
      update(typed ? { san: sanText } : {}, { missed: true });
      return;
    }
    const san = result.sans.join(" ");
    const exact = san === d.line.join(" ");
    const seconds =
      Math.round(
        (elapsed.current + performance.now() - activeSince.current) / 100,
      ) / 10;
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
        san: typed ? sanText : tokensToSAN(d.fen, tokens, startPly),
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
  const formattedCoach = formatLine(d.line, startPly);
  const formattedPrediction = draft.prediction
    ? formatLine(draft.prediction.split(" "), startPly)
    : "";
  const formattedCoords = tokens.length
    ? formatLine(
        tokens.map((s) => s.slice(0, 2) + "–" + s.slice(2)),
        startPly,
      )
    : "";
  return (
    <main className="lesson drill calc">
      <section className="playarea">
        <div className="lessonhead">
          <button
            onClick={() => {
              clearDebounce();
              leave(typed ? { san: sanText } : undefined);
            }}
          >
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
                {[formattedPrediction, formattedCoach].map((value, i) => (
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
              <Coach san={formattedCoach} note={note} />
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
                  value={sanText}
                  disabled={busy}
                  onChange={(e) => {
                    const value = e.target.value;
                    setMessage("");
                    setSanText(value);
                    clearDebounce();
                    debounce.current = window.setTimeout(() => {
                      debounce.current = undefined;
                      update({ san: value });
                    }, 350);
                  }}
                />
              ) : (
                <output aria-live="polite">
                  {formattedCoords || (!draft.source ? "Your line" : "")}{" "}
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
                <button disabled={busy} onClick={toggleInput}>
                  {typed ? "Tap board" : "Type SAN"}
                </button>
              </div>
              {message && <p role="alert">{message}</p>}
              {t.hint > 0 && (
                <p role="status">
                  Hint {t.hint} of 5 ·{" "}
                  {t.hint === 5 ? formattedCoach : hints[t.hint - 1]}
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
