import Calculation from "./Calculation";
import { strategy } from "./strategy";
import { risk } from "./blunder";
import ScanPanel from "./ScanPanel";
import { scan } from "./scan";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { Chess } from "chess.js";
import Board from "./Board";
import Coach from "./Coach";
import { playSound } from "./audio";
import { drillCopy } from "./drillCopy";
import { drills, item, type Drill, type Draft } from "./drills";
import { advance, park, path, type Training } from "./training";
import "./drill.css";

const plans = [
  "Castle, give your bishop room, then bring a rook to the central file.",
  "Watch the pressure on your kingside. Build a central counterattack before committing to a sacrifice.",
  "You are worse. Recover the advanced pawn, gain time against the bishop and finish development.",
  "Take the offered central pawn and simplify without letting the checks unsettle your king.",
  "Improve the rook and prepare for the central pawn exchange. Look for an active square for the knight.",
  "Attack the queenside with a supported pawn advance. Bring a knight over to help.",
  "You have a minute for each decision. Check captures before moving a second attacker into place.",
  "Several moves are playable. Keep your center flexible while improving the coordination of your pieces.",
];
export type DrillProps = {
  t: Training;
  save: (value: Training) => void;
  theme: number;
  sound: boolean;
};
export type Panel = {
  d: Drill;
  t: Training;
  draft: Draft;
  update: (patch: Partial<Draft>, state?: Partial<Training>) => void;
};
function explain(d: Drill) {
  const g = new Chess(d.fen + " 0 1");
  const m = g.move(d.line[0]);
  const info = item(d);
  const target = d.targets.length
    ? " The move attacks " + d.targets.join(" and ") + "."
    : "";
  const reply = g.move(d.line[1]);
  const bad = Object.entries(d.choices)
    .filter(([, v]) => v.loss >= 150)
    .sort((a, b) => a[1].loss - b[1].loss)[0];
  return [
    strategy(d)[0]?.why ?? info.goal,
    m.san + " moves from " + m.from + " to " + m.to + "." + target,
    "Expect " +
      reply.san +
      (g.isCheck()
        ? " with check."
        : reply.captured
          ? " to capture on " + reply.to + "."
          : ". Check what that changes."),
    bad
      ? "Avoid " +
        bad[0] +
        ". The reply " +
        bad[1].reply +
        " gives the opponent a better position."
      : info.mistake,
    info.cue,
  ];
}
export default function DrillView({ t, save, theme, sound }: DrillProps) {
  const d = drills[path(t)[t.index]];
  const draft = t.draft ?? {};
  const info = item(d);
  const update: Panel["update"] = (patch, state) =>
    save({ ...t, ...state, draft: { ...draft, ...patch } });
  const timed = d.module === "scenario" && d.n === 6;
  const [remaining, setRemaining] = useState(draft.remaining ?? 60);
  useEffect(() => {
    setRemaining(draft.remaining ?? 60);
  }, [d.id, draft.remaining]);
  const activeSince = useRef(performance.now());
  const elapsed = useRef(0);
  const answer = d.line[0];
  const solved = !!t.played && d.choices[t.played]?.loss <= 65;
  const finished = solved || draft.timedOut;
  const showing = !!t.played || draft.timedOut;
  const before = d.module === "blunder" && !draft.checks;
  const game = useMemo(() => {
    const g = new Chess();
    for (const san of before ? d.moves.slice(0, -1) : d.moves) g.move(san);
    return g;
  }, [d, before]);
  const solution = new Chess(d.fen + " 0 1")
    .moves({ verbose: true })
    .find((m) => m.san === answer)!;
  const candidates = [
    answer,
    ...Object.keys(d.choices)
      .filter((m) => m !== answer)
      .sort((a, b) => d.choices[a].loss - d.choices[b].loss)
      .slice(0, 2),
  ].sort();
  const hints = before
    ? [
        "Which move leaves a forcing reply?",
        "Check the last move and the exposed pieces.",
        info.cue,
        risk(d)[0].why,
        "Choose " + risk(d)[0].right + ".",
      ]
    : [
        "What changed after " + d.moves.at(-1) + "?",
        "Look near the highlighted square, " + solution.from + ".",
        info.cue,
        "Compare " + candidates.join(", ") + ".",
        "Play " + answer + ". " + info.goal,
      ];
  const panel = { d, t, draft, update };
  const questions =
    d.module === "positional"
      ? strategy(d)
      : d.module === "blunder"
        ? risk(d)
        : scan(d, t);
  const ready = (draft.checks ?? 0) >= questions.length;
  const remainingRef = useRef(remaining);
  remainingRef.current = remaining;
  const updateRef = useRef(update);
  updateRef.current = update;
  useEffect(() => {
    activeSince.current = performance.now();
    elapsed.current = 0;
    function visibility() {
      if (document.hidden) {
        elapsed.current += performance.now() - activeSince.current;
        if (timed && !finished) {
          updateRef.current({ remaining: remainingRef.current });
        }
      } else {
        activeSince.current = performance.now();
      }
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [d.id, timed, finished]);
  function responseTime() {
    return (
      t.seconds ??
      Math.round(
        (elapsed.current + performance.now() - activeSince.current) / 100,
      ) / 10
    );
  }
  const clock = useRef<() => void>(() => {});
  clock.current = () => {
    if (document.hidden || finished) return;
    const nextRemaining = remainingRef.current - 1;
    if (nextRemaining <= 0) {
      setRemaining(0);
      updateRef.current(
        { remaining: 0, timedOut: true },
        { missed: true, played: "", seconds: 60 },
      );
      return;
    }
    setRemaining(nextRemaining);
  };
  useEffect(() => {
    if (!timed || finished) return;
    const id = setInterval(() => clock.current(), 1000);
    return () => clearInterval(id);
  }, [timed, finished]);
  function move(from: string, to: string, promotion?: string) {
    if (!ready || showing) return false;
    const m = game
      .moves({ verbose: true })
      .find((v) => v.from === from && v.to === to && v.promotion === promotion);
    if (!m) return false;
    update(
      timed ? { remaining: remainingRef.current } : {},
      {
        played: m.san,
        missed: t.missed || d.choices[m.san].loss > 65,
        seconds: responseTime(),
      },
    );
    if (sound) playSound(m.san);
    return true;
  }
  const [refutation, setRefutation] = useState(false);
  useEffect(() => {
    setRefutation(false);
  }, [d.id, t.played]);
  const replySan = t.played ? d.choices[t.played]?.reply : undefined;
  const canRefute = Boolean(
    showing &&
      !finished &&
      t.played &&
      (d.choices[t.played]?.loss ?? 0) >= 125 &&
      replySan,
  );
  const shown = useMemo(() => {
    if (!t.played || d.module === "calculation") return game;
    const g = new Chess(game.fen());
    g.move(t.played);
    if (canRefute && refutation && replySan) g.move(replySan);
    return g;
  }, [game, t.played, d.module, canRefute, refutation, replySan]);
  const last = t.index === t.tasks!.length - 1;
  function leave(extraDraft?: Partial<Draft>) {
    const mergedDraft =
      extraDraft || timed
        ? {
            ...draft,
            ...(timed ? { remaining: remainingRef.current } : {}),
            ...extraDraft,
          }
        : t.draft;
    save(park({ ...t, draft: mergedDraft }));
    if (t.manual) location.hash = "train";
  }
  function next() {
    setRefutation(false);
    save(advance(t, Date.now()));
    if (last && t.manual) location.hash = "train";
    window.scrollTo(0, 0);
  }
  if (d.module === "calculation")
    return (
      <Calculation
        {...panel}
        note={explain(d)}
        last={last}
        leave={leave}
        next={next}
        hints={hints}
        theme={theme}
      />
    );
  return (
    <main className="lesson drill">
      <section className="playarea">
        <div className="lessonhead">
          <button onClick={() => leave()}>
            <ArrowLeft size={16} />
            {t.manual ? "Train" : "Home"}
          </button>
          <span>{drillCopy[d.module].title}</span>
        </div>
        <div className="boardrow">
          <Board
            key={d.id + "-" + String(before)}
            theme={theme}
            game={shown}
            flipped={game.turn() === "b"}
            onMove={move}
            locked={!ready || !!showing}
            cue={
              !showing && t.hint >= 2
                ? before
                  ? game.history({ verbose: true }).at(-1)?.to
                  : solution.from
                : undefined
            }
          />
          <div className="files" aria-hidden>
            {Array.from(game.turn() === "b" ? "hgfedcba" : "abcdefgh", (f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        </div>
        <div className="lessonfoot">
          <span>
            {t.played
              ? "Played · " + t.played
              : (game.turn() === "b" ? "Black" : "White") + " to move"}
          </span>
          <span>
            {timed
              ? remaining + "s remaining"
              : "Last move · " + game.history().at(-1)}
          </span>
        </div>
      </section>
      <section className={"lessonpanel" + (showing ? " responded" : "")}>
        <div className="row">
          <span className="kicker">
            {t.manual
              ? "Practice"
              : t.origin === "review"
                ? "Review"
                : "Session"}
          </span>
          <small>
            {t.index + 1} of {t.tasks!.length}
          </small>
        </div>
        <progress max={t.tasks!.length} value={t.index + 1} />
        <div className="lessonbody">
          <h1>{info.title}</h1>
          {showing ? (
            <div role="status">
              <h2>
                {draft.timedOut
                  ? "Time is up"
                  : t.played +
                    (solved
                      ? t.played === answer
                        ? " · Correct"
                        : " · Valid Alternative"
                      : " · Try again")}
              </h2>
              {!finished ? (
                <>
                  <p>
                    After {t.played}, consider {d.choices[t.played].reply}.{" "}
                    {info.cue}
                  </p>
                  {canRefute && (
                    <button
                      type="button"
                      className="refutation-btn"
                      aria-pressed={refutation}
                      onClick={() => setRefutation((v) => !v)}
                    >
                      {refutation
                        ? "Hide refutation"
                        : "Show refutation (" + replySan + ")"}
                    </button>
                  )}
                </>
              ) : (
                <>
                  {solved && t.played !== answer && (
                    <p>
                      Your move earns credit. A possible reply is{" "}
                      {d.choices[t.played].reply}. The example continues from{" "}
                      {answer}.
                    </p>
                  )}
                  <Coach note={explain(d)} san={d.line.join(" ")} />
                </>
              )}
            </div>
          ) : (
            <>
              {d.module === "scenario" && <p>{plans[d.n]}</p>}
              {d.module === "blunder" &&
                (before ? (
                  <ScanPanel {...panel} questions={questions} />
                ) : (
                  <p>
                    You chose the safer move. Switch sides and punish{" "}
                    {d.moves.at(-1)} on the board.
                  </p>
                ))}
              {d.module === "positional" &&
                (ready ? (
                  <p>
                    {questions[0].right}. Play the move that supports your plan.
                  </p>
                ) : (
                  <ScanPanel {...panel} questions={questions} />
                ))}
              {d.module === "thinking" && (
                <ScanPanel {...panel} questions={questions} />
              )}
              {t.hint > 0 && (
                <p className="cue" role="status">
                  Hint {t.hint} of 5 · {hints[t.hint - 1]}
                </p>
              )}
            </>
          )}
        </div>
        <div className="bottom">
          {finished ? (
            <button className="primary" onClick={next}>
              {last ? (t.manual ? "Finish drill" : "View recap") : "Continue"}
            </button>
          ) : showing ? (
            <button
              className="secondary"
              onClick={() => {
                setRefutation(false);
                update({}, { played: "" });
              }}
            >
              Try again
            </button>
          ) : (
            <button
              className="secondary"
              disabled={t.hint === 5}
              onClick={() => update({}, { hint: t.hint + 1 })}
            >
              <Lightbulb size={16} />
              {t.hint ? "Next hint" : "Get a hint"}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
