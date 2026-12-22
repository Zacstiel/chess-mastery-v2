import { useEffect, useMemo, useState, useRef } from "react";
import { Chess } from "chess.js";
import { db, enqueueDbWrite } from "../store";
import { reconstruct, type Practice, type Progress } from "../playing";
import { schedule } from "../schedule";
import Board from "../Board";
import { rows, judge, oracle, reply, type Oracle, type Verdict } from "./judge";
import { Catalog, Arena, type Mode } from "./LabUI";
import { playSound } from "../audio";
const goal = (index: number) =>
  ["Deliver checkmate.", "Convert the pawn advantage.", "Hold a draw."][
    ["mate", "win", "draw"].indexOf(rows[index].objective)
  ] +
  (index >= 12
    ? " Reach the verified " +
      [
        "bridge setup",
        "sixth-rank barrier",
        "rook capture",
        "checking formation",
      ][index - 12] +
      "."
    : "");
const key = (i: number) => "ending-" + i;
type State = { cards: Progress[]; saved?: Practice };
function fresh(index: number, mode: Mode): Practice {
  return {
    id: "active",
    fen: rows[index].fen,
    index,
    mode,
    moves: [],
    hint: 0,
    assisted: mode === "Learn",
  };
}
async function storeResult(s: Practice, result: Verdict) {
  await enqueueDbWrite(() =>
    db.transaction(
      "rw",
      db.endgameProgress,
      db.endgameAttempts,
      db.endgameSessions,
      async () => {
        await db.endgameSessions.clear();
        if (result === "Unverified") return;
        const id = key(s.index),
          old = await db.endgameProgress.get(id),
          at = Date.now(),
          outcome =
            result === "Retry" ? "failed" : s.assisted ? "assisted" : "clean";
        const days = new Set(old?.days);
        if (outcome === "clean") days.add(new Date(at).toDateString());
        await db.endgameProgress.put({
          id,
          days: [...days],
          attempts: (old?.attempts ?? 0) + 1,
          ...schedule(id, old, outcome, at),
        });
        await db.endgameAttempts.add({
          id: id + "-" + at,
          at,
          outcome,
          exercise: id,
        });
      },
    ),
  );
}
export default function Endgame({
  theme,
  sound,
}: {
  theme: number;
  sound: boolean;
}) {
  const [state, set] = useState<State>(),
    [session, open] = useState<Practice>(),
    [error, fail] = useState(""),
    [serial, reset] = useState(0);
  const daily = location.hash.includes("?daily");
  function load(first = false) {
    void enqueueDbWrite(async () => {
      const cards = await db.endgameProgress.orderBy("dueAt").toArray(),
        saved = await db.endgameSessions.get("active");
      set({ cards, saved });
      if (first && daily) {
        const due = cards.find((c) => c.dueAt <= Date.now());
        if (saved) open(saved);
        else if (due) open(fresh(Number(due.id.split("-")[1]), "Review"));
      }
    }).catch(() => fail("Unable to load endgame history."));
  }
  useEffect(() => {
    load(true);
  }, []);
  function start(i: number, mode: Mode) {
    if (!session && state?.saved && !confirm("Replace the paused exercise?"))
      return;
    reset((n) => n + 1);
    open(fresh(i, mode));
    window.scrollTo(0, 0);
  }
  if (error || !state)
    return <p role="status">{error || "Opening your endgames…"}</p>;
  if (session)
    return (
      <Exercise
        key={serial}
        theme={theme}
        sound={sound}
        initial={session}
        daily={daily}
        restart={() => start(session.index, session.mode)}
        back={() => {
          open(undefined);
          load();
          window.scrollTo(0, 0);
        }}
      />
    );
  return (
    <>
      <div className="eg-links">
        <a href="#train">← Train</a>
        {daily && <a href="#continue-training">Continue today's training</a>}
      </div>
      <Catalog
        items={rows.map((row, i) => {
          const p = state.cards.find((c) => c.id === key(i));
          return {
            ...row,
            goal: goal(i),
            mastered: (p?.days.length ?? 0) >= 2,
            due: !!p && p.dueAt <= Date.now(),
            attempts: p?.attempts ?? 0,
          };
        })}
        start={start}
        resume={state.saved ? () => open(state.saved) : undefined}
      />
    </>
  );
}
type Props = {
  initial: Practice;
  theme: number;
  sound: boolean;
  back: () => void;
  restart: () => void;
  daily: boolean;
};
function Exercise({ initial, theme, sound, back, restart, daily }: Props) {
  const [s, update] = useState(initial),
    [verdict, end] = useState<Verdict>(),
    [status, setStatus] = useState("Preparing…"),
    [ready, enable] = useState(false),
    [failed, fail] = useState(false),
    [retry, bump] = useState(0),
    [cue, hint] = useState(""),
    [demo, step] = useState<number>();
  const row = rows[s.index],
    g = useMemo(() => reconstruct(s), [s]),
    mine = g.turn() === row.side,
    used = Math.ceil(s.moves.length / 2);
  const lookup = useRef<Oracle | undefined>(undefined);
  function append(san: string) {
    enable(false);
    hint("");
    update({ ...s, moves: [...s.moves, san], hint: 0 });
    if (sound) playSound(san);
  }
  useEffect(() => {
    const c = new AbortController(),
      signal = c.signal;
    async function run() {
      fail(false);
      enable(false);
      setStatus("Checking…");
      await enqueueDbWrite(() => db.endgameSessions.put(s));
      signal.throwIfAborted();
      if (row.wdl && !lookup.current) lookup.current = await oracle();
      signal.throwIfAborted();
      const v = judge(row, g, used, lookup.current);
      if (v) {
        await storeResult(s, v);
        if (!signal.aborted) {
          end(v);
          setStatus(v);
        }
        return;
      }
      if (!mine) {
        setStatus("Thinking…");
        const san = await reply(row, g, signal, lookup.current);
        if (!signal.aborted) append(san);
        return;
      }
      setStatus("Your move");
      if (s.hint >= 2) {
        const san = await reply(row, g, signal, lookup.current);
        if (signal.aborted) return;
        const move = new Chess(g.fen()).move(san);
        hint(
          [
            "",
            "",
            row.tip,
            "Look at the piece on " + move.from + ".",
            "Consider " + move.to + ".",
            "Try " + san + ".",
          ][s.hint],
        );
      }
      enable(true);
    }
    run().catch(() => {
      if (!signal.aborted) {
        fail(true);
        setStatus("Not graded");
      }
    });
    return () => c.abort();
  }, [s, retry]);
  function move(from: string, to: string, promotion?: string) {
    if (!ready || !mine || demo !== undefined) return false;
    const legal = g
      .moves({ verbose: true })
      .find((m) => m.from === from && m.to === to && m.promotion === promotion);
    if (!legal) return false;
    append(legal.san);
    return true;
  }
  const shown =
    demo === undefined
      ? g
      : reconstruct({ fen: s.fen, moves: row.demo.slice(0, demo) });
  const learning = s.mode === "Learn";
  return (
    <Arena
      title={row.title}
      mode={s.mode}
      goal={goal(s.index)}
      used={used}
      limit={row.limit}
      side={shown.turn() === "w" ? "White" : "Black"}
      status={demo !== undefined ? "Demo" : status}
      back={back}
      board={
        <Board
          game={shown}
          theme={theme}
          flipped={row.side === "b"}
          onMove={move}
          locked={!ready || demo !== undefined || !!verdict}
        />
      }
      feedback={
        failed
          ? "Could not load the engine, local evaluator or storage. Reconnect if this is your first visit."
          : verdict === "Pass"
            ? (g.isCheckmate()
                ? "Checkmate. "
                : g.isDraw()
                  ? "Draw secured. "
                  : row.checkpoint
                    ? "Training target reached. "
                    : "Objective met. ") +
              (s.assisted
                ? "Assisted practice saved."
                : "Independent practice saved.")
            : verdict === "Retry"
              ? "The objective was missed. " + row.tip
              : verdict === "Unverified"
                ? "Move budget reached without a verified result. Your schedule is unchanged."
                : demo !== undefined
                  ? row.demo.slice(0, demo).join(" ") || row.tip
                  : s.hint
                    ? "Hint " +
                      s.hint +
                      "/5 · " +
                      (s.hint === 1
                        ? "What can the opposing king do next?"
                        : cue || "Checking…")
                    : learning
                      ? row.tip
                      : "Play from the position on the board."
      }
      actions={
        failed ? (
          <button className="eg-button" onClick={() => bump((n) => n + 1)}>
            Retry loading
          </button>
        ) : verdict ? (
          <>
            <button className="eg-button" onClick={restart}>
              Try again
            </button>
            {daily ? (
              <a href="#continue-training">Continue today's training</a>
            ) : (
              <button className="eg-button eg-primary" onClick={back}>
                All endgames
              </button>
            )}
          </>
        ) : demo !== undefined ? (
          <>
            <button
              className="eg-button"
              disabled={demo === row.demo.length}
              onClick={() => step(demo + 1)}
            >
              Next move
            </button>
            <button className="eg-button" onClick={() => step(undefined)}>
              Exit demo
            </button>
          </>
        ) : (
          <>
            {learning && (
              <button
                className="eg-button"
                disabled={!ready}
                onClick={() => step(0)}
              >
                Show example
              </button>
            )}
            {s.mode !== "Test" && (
              <button
                className="eg-button eg-primary"
                disabled={!ready || s.hint >= 5}
                onClick={() => {
                  enable(false);
                  hint("");
                  update({ ...s, assisted: true, hint: s.hint + 1 });
                }}
              >
                {s.hint ? "Next hint" : "Get a hint"}
              </button>
            )}
            <button className="eg-button" onClick={back}>
              Save &amp; exit
            </button>
          </>
        )
      }
    />
  );
}
