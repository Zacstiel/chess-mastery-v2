import { review } from "./handoff";
import { searchPosition } from "../engine";
import { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Color } from "chess.js";
import Board from "../Board";
import { db, enqueueDbWrite, loadSession } from "../store";
import {
  elapsed,
  reconstruct,
  undo,
  type Match,
  type Profile,
  type Config,
} from "../playing";
import { replay } from "../game";
import { units } from "../academy";
import { lessons, loadUnit } from "../content";
import { playSound } from "../audio";
import Setup, { defaults } from "./Setup";
import Panel from "./Panel";
import {
  botMove,
  names,
  ratings,
  updateProfile,
  loses,
  timeout,
  terminal,
} from "./bot";
const openings = Object.values(units);
const clock = (ms: number) =>
  Math.floor(Math.ceil(ms / 1000) / 60) +
  ":" +
  String(Math.ceil(ms / 1000) % 60).padStart(2, "0");
export default function Play({
  theme,
  sound,
}: {
  theme: number;
  sound: boolean;
}) {
  const [profile, setProfile] = useState<Profile>(),
    [match, setMatch] = useState<Match>(),
    [last, setLast] = useState<Match>(),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    Promise.all([
      db.sparringProfile.get("main"),
      db.sparringGames.orderBy("at").last(),
      db.progress.get("london-1"),
    ])
      .then(([p, m, t]) => {
        setProfile(
          p ?? {
            id: "main",
            config: defaults,
            level:
              t?.answers.length === 5
                ? Math.max(0, t.answers.filter(Boolean).length - 2)
                : 2,
            scores: [],
            played: 0,
            wins: 0,
          },
        );
        setLast(m);
      })
      .catch(() => fail("Could not load saved games."));
  }, []);
  async function start(config: Config) {
    if (!profile || busy) return;
    if (
      last &&
      !last.result &&
      !match &&
      !confirm("End your previous game and start over?")
    )
      return;
    lock(true);
    fail("");
    try {
      let g = new Chess();
      if (config.source === "Analysis") {
        const s = await loadSession();
        g = replay(s.moves, s.cursor);
      } else if (config.source !== "Standard") {
        const unit = openings.find((u) => u.title === config.source)!;
        await loadUnit(unit.id);
        const l = lessons[unit.main.at(-1)!];
        g = replay([...l.moves, l.san], l.moves.length + 1);
      }
      if (g.isGameOver()) throw Error();
      const at = Date.now(),
        time = config.minutes * 60000;
      const next: Match = {
        id: "bot-" + at,
        at,
        side:
          config.color === "random"
            ? Math.random() < 0.5
              ? "w"
              : "b"
            : config.color,
        level: config.level < 0 ? profile.level : config.level,
        config,
        fen: g.fen(),
        moves: [],
        times: { w: time, b: time },
        snapshots: [],
        assisted: false,
      };
      const saved = { ...profile, config };
      await enqueueDbWrite(() =>
        db.transaction("rw", db.sparringGames, db.sparringProfile, async () => {
          if (last && !last.result)
            await db.sparringGames.update(last.id, {
              result: "*",
              reason: "Abandoned",
            });
          await db.sparringProfile.put(saved);
          await db.sparringGames.add(next);
        }),
      );
      setProfile(saved);
      setLast(next);
      setMatch(next);
    } catch {
      fail("Could not start. Check the position and local storage.");
    } finally {
      lock(false);
    }
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      {!match && last?.result && last.result !== "*" && !!last.moves.length && (
        <div className="play-last">
          Last game · {last.result}
          <button
            onClick={() =>
              review(last).catch(() => fail("Could not open Game Review."))
            }
          >
            Review last game
          </button>
        </div>
      )}
      {profile &&
        (match ? (
          <Game
            key={match.id}
            initial={match}
            theme={theme}
            sound={sound}
            finish={(m, p) => {
              setLast(m);
              setProfile(p);
            }}
            profile={profile}
            again={() => start(match.config)}
            leave={() => setMatch(undefined)}
          />
        ) : (
          <Setup
            initial={profile.config}
            adaptive={ratings[profile.level]}
            openings={openings.map((u) => u.title)}
            resume={last && !last.result ? () => setMatch(last) : undefined}
            start={start}
          />
        ))}
    </>
  );
}
type Props = {
  initial: Match;
  theme: number;
  sound: boolean;
  profile: Profile;
  finish: (m: Match, p: Profile) => void;
  again: () => void;
  leave: () => void;
};
function Game({ initial, theme, sound, profile, finish, again, leave }: Props) {
  const [m, set] = useState(initial),
    [paused, pause] = useState(false),
    [now, tick] = useState(() => performance.now()),
    [error, fail] = useState("");
  const start = useRef(now),
    request = useRef<AbortController | null>(null),
    active = useRef(initial);
  const g = useMemo(() => reconstruct(m), [m]),
    side = g.turn(),
    mine = m.side === side,
    timed = !!m.config.minutes;
  const remaining = (at: number) =>
    timed && !paused && !m.result
      ? elapsed(m.times, side, at - start.current)
      : m.times;
  function save(next: Match) {
    if (active.current !== m || m.result) return;
    request.current?.abort();
    active.current = next;
    set(next);
    tick((start.current = performance.now()));
    const p = next.result ? updateProfile(profile, next) : profile;
    if (next.result) finish(next, p);
    void enqueueDbWrite(() =>
      db.transaction("rw", db.sparringGames, db.sparringProfile, async () => {
        await db.sparringGames.put(next);
        if (next.result) await db.sparringProfile.put(p);
      }),
    ).catch(() => {
      pause(true);
      fail("Storage unavailable. Check device storage.");
    });
  }
  function flag() {
    save({
      ...m,
      times: remaining(performance.now()),
      result: timeout(g),
      reason: "Time expired",
    });
  }
  function move(
    input: string | { from: string; to: string; promotion?: string },
  ) {
    if (paused || m.result || active.current !== m) return false;
    const times = remaining(performance.now());
    if (timed && !times[side]) {
      flag();
      return false;
    }
    const copy = reconstruct(m);
    let san;
    try {
      san = copy.move(input).san;
    } catch {
      return false;
    }
    if (timed) times[side] += 1000 * m.config.increment;
    save({
      ...m,
      moves: [...m.moves, san],
      snapshots: [...m.snapshots, m.times],
      hint: 0,
      times,
      ...terminal(copy),
    });
    if (sound) playSound(san);
    return true;
  }
  function stop() {
    if (!paused && !m.result) {
      save({ ...m, times: remaining(performance.now()) });
      pause(true);
    }
  }
  useEffect(() => {
    if (paused || m.result) return;
    const c = new AbortController();
    request.current = c;
    if (!mine)
      void botMove(g, m.level, timed ? m.times[side] : Infinity, c.signal)
        .then((san) => {
          if (!c.signal.aborted) move(san);
        })
        .catch(() => {
          if (!c.signal.aborted) {
            stop();
            fail("Engine stopped. Resume to retry.");
          }
        });
    const timer = timed
      ? setInterval(() => {
          const at = performance.now();
          tick(at);
          if (!remaining(at)[side]) flag();
        }, 100)
      : undefined;
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      c.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      if (active.current === m && timed)
        void enqueueDbWrite(() =>
          db.sparringGames.put({ ...m, times: remaining(performance.now()) }),
        );
    };
  }, [m, paused]);
  const opposite: Color = m.side === "w" ? "b" : "w";
  const [suggestion, suggest] = useState("");
  const hint = m.hint ?? 0;
  useEffect(() => {
    suggest("");
    if (!mine || paused || m.result || hint < 2) return;
    const c = new AbortController();
    searchPosition({ fen: g.fen(), depth: 12, movetime: 420, signal: c.signal })
      .then((r) => {
        if (c.signal.aborted) return;
        const best = new Chess(g.fen()).move(r.line.split(" ")[0]);
        suggest(
          [
            "",
            "",
            "Consider activity near " + best.to[0] + "-file.",
            "Look at the piece on " + best.from + ".",
            "Aim for " + best.to + ".",
            "Try " + best.san + ". " + r.line,
          ][hint],
        );
      })
      .catch(() => {
        if (!c.signal.aborted)
          suggest("Hint unavailable. Check forcing moves first.");
      });
    return () => c.abort();
  }, [m, paused]);
  const time = (s: Color) => (timed ? clock(remaining(now)[s]) : "Untimed");
  return (
    <Panel
      fen={m.fen}
      white={m.side === "w"}
      player={"You · " + (m.side === "w" ? "White" : "Black")}
      bot={names[m.level]}
      playerTime={time(m.side)}
      botTime={time(opposite)}
      turn={mine}
      moves={m.moves}
      status={
        m.result
          ? m.reason + " · " + m.result
          : paused
            ? "Paused"
            : mine
              ? "Your move"
              : "Thinking…"
      }
      board={
        <Board
          theme={theme}
          flipped={m.side === "b"}
          game={g}
          locked={!mine || paused || !!m.result}
          onMove={(from, to, promotion) => move({ from, to, promotion })}
        />
      }
      feedback={
        error ||
        (m.result
          ? m.moves.length +
            " half-moves · " +
            (m.assisted ? "Assisted" : "Independent") +
            " · " +
            m.config.objective
          : hint && !paused
            ? "Hint " +
              hint +
              "/5 · " +
              (hint === 1
                ? "What checks, captures or threats are available?"
                : suggestion || "Checking…")
            : m.config.objective)
      }
      actions={
        m.result ? (
          <>
            {!!m.moves.length && (
              <button
                className="primary"
                onClick={() =>
                  review(m).catch(() => fail("Could not open Game Review."))
                }
              >
                Review this game
              </button>
            )}
            <button onClick={again}>Rematch</button>
            <button onClick={leave}>New game</button>
          </>
        ) : paused ? (
          <button
            onClick={() => {
              tick((start.current = performance.now()));
              pause(false);
              fail("");
            }}
          >
            Resume
          </button>
        ) : (
          <>
            {m.config.hints && (
              <button
                disabled={!mine || hint === 5}
                onClick={() =>
                  save({
                    ...m,
                    times: remaining(performance.now()),
                    hint: hint + 1,
                    assisted: true,
                  })
                }
              >
                {hint ? "Next hint" : "Hint"}
              </button>
            )}
            {m.config.takeback && (
              <button
                disabled={m.moves.length < (mine ? 2 : 1)}
                onClick={() => save(undo(m))}
              >
                Takeback
              </button>
            )}
            <button onClick={stop}>Pause</button>
            <button
              onClick={() => {
                if (confirm("Resign this game?"))
                  save({
                    ...m,
                    result: loses(m.side),
                    reason: "Resigned",
                    times: remaining(performance.now()),
                  });
              }}
            >
              Resign
            </button>
          </>
        )
      }
    />
  );
}
