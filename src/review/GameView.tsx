import { complete } from "./mistakes";
import { Lab } from "./Lab";
import { cardKey } from "./data";
import { useEffect, useMemo, useState, useRef } from "react";
import { Chess } from "chess.js";
import Board from "../Board";
import { db } from "../store";
import { analyze, grades, summary, critical } from "./analyze";
import { boards, type RecordGame, type Position } from "./data";
import { explain, resource } from "./coach";
import ReviewPanel, { EvalBar } from "./ReviewPanel";

export function Library({ id, theme }: { id: string; theme: number }) {
  const [loaded, set] = useState<{ game: RecordGame; rows: Position[] }>(),
    [error, fail] = useState(false);
  useEffect(() => {
    Promise.all([
      db.reviewGames.get(id),
      db.reviewPositions.where("gameId").equals(id).sortBy("ply"),
    ])
      .then(([game, rows]) => (game ? set({ game, rows }) : fail(true)))
      .catch(() => fail(true));
  }, [id]);
  return loaded ? (
    <GameView {...loaded} theme={theme} />
  ) : (
    <div className="rv">
      <a href="#review">← Game review</a>
      <p>{error ? "This game is unavailable." : "Opening game…"}</p>
    </div>
  );
}
export function ReviewBoard({
  fen,
  theme,
  flipped,
  line = [],
  count = 0,
  score,
}: {
  fen: string;
  theme: number;
  flipped: boolean;
  line?: string[];
  count?: number;
  score?: number;
}) {
  const g = new Chess(fen);
  for (const m of line.slice(0, count)) g.move(m);
  return (
    <div className="rv-board">
      {score !== undefined && <EvalBar flipped={flipped} score={score} />}
      <Board
        game={g}
        theme={theme}
        flipped={flipped}
        locked
        onMove={() => false}
      />
    </div>
  );
}
function GameView({
  game,
  rows,
  theme,
}: {
  game: RecordGame;
  rows: Position[];
  theme: number;
}) {
  const fens = useMemo(() => boards(game), [game]),
    last = game.moves.length;
  const [positions, set] = useState(game.complete ? rows : []),
    [marks, mark] = useState(game.marks),
    [ply, go] = useState(1);
  const [status, report] = useState(""),
    [progress, show] = useState<number[]>(),
    [preview, view] = useState<{
      base: number;
      line: string[];
      count: number;
    }>();
  const ref = useRef<AbortController | null>(null);
  useEffect(() => () => ref.current?.abort(), []);
  const done = positions.length > 0;
  const results = useMemo(
    () => (done ? grades(game, positions) : []),
    [game, positions],
  );
  const turning = results
    .filter((r) => critical(r.label))
    .sort((a, b) => b.drop - a.drop);
  const [selection, choose] = useState<string[]>();
  const mistakes = turning.filter((r) => r.side === game.side);
  const points = turning.map((r) => r.i + 1).sort((a, b) => a - b);
  const seek = (i: number) => {
    view(undefined);
    go(i);
  };
  async function run() {
    if (ref.current) return;
    const c = new AbortController();
    ref.current = c;
    show([0, last + 1, 12]);
    report("");
    try {
      const saved = await db.reviewPositions
        .where("gameId")
        .equals(game.id)
        .toArray();
      const all = await analyze(
        game,
        saved,
        c.signal,
        (p) => db.reviewPositions.put(p),
        (n, total, d) => show([n, total, d]),
      );
      c.signal.throwIfAborted();
      await complete(game, all, fens);
      set(all);
      const best = grades(game, all)
        .filter((r) => r.side === game.side)
        .sort((a, b) => b.drop - a.drop)[0];
      seek((best?.i ?? 0) + 1);
    } catch {
      report(
        c.signal.aborted
          ? "Analysis paused. Completed positions are saved."
          : "Analysis stopped. Check storage or reconnect to load Stockfish, then retry.",
      );
    } finally {
      ref.current = null;
      show(undefined);
    }
  }
  const i = ply - 1,
    before = positions[i],
    after = positions[ply],
    result = results[i];
  const note = done && result ? explain(fens[ply], after.pv) : null;
  const h = game.headers;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selection, done, !!preview]);
  if (selection)
    return (
      <Lab
        theme={theme}
        selection={selection}
        returnTo={() => choose(undefined)}
      />
    );
  const coach = result ? (
    <div className="rv-stack">
      <div className="rv-actions">
        {before.pv.length > 0 && (
          <button onClick={() => view({ base: i, line: before.pv, count: 1 })}>
            Show best move
          </button>
        )}
        {critical(result.label) && !!after.pv.length && (
          <button onClick={() => view({ base: ply, line: after.pv, count: 1 })}>
            Show refutation
          </button>
        )}
      </div>
      <p>
        <strong>
          {game.moves[i]} · {result.label}.{" "}
        </strong>
        {Math.abs(after.cp) === 10000 && !!after.pv.length
          ? "Stockfish sees a forced mate. "
          : ""}
        {note?.text}
      </p>
      {critical(result.label) && result.side === game.side && (
        <button onClick={() => choose([cardKey(fens[i])])}>
          Retry this position
        </button>
      )}
      {before.pv.length > 0 && (
        <p>
          Engine choice · {before.pv.join(" ")}.{" "}
          {critical(result.label)
            ? (resource(fens[i], before.pv[0], game.moves[i])?.text ??
              explain(fens[i], before.pv).text)
            : ""}
        </p>
      )}
    </div>
  ) : (
    <p>Select a move to inspect it.</p>
  );
  const overview = (
    <div className="rv-stack">
      {["w", "b"].map((s) => {
        const stats = summary(results, s);
        return (
          stats && (
            <div key={s}>
              <strong>
                {s === "w" ? "White" : "Black"} · {stats.accuracy}% local
                accuracy
              </strong>{" "}
              · {stats.acpl} ACPL
              <p>
                {["Best", "Good", "Inaccuracy", "Mistake", "Blunder"]
                  .map(
                    (l) =>
                      results.filter((r) => r.side === s && r.label === l)
                        .length +
                      " " +
                      l,
                  )
                  .join(" · ")}
              </p>
            </div>
          )
        );
      })}
      <p>
        {marks.filter((m) => points.includes(m)).length} of {marks.length} marks
        matched a turning point.
      </p>
      {turning.slice(0, 3).map((r) => (
        <button key={r.i} onClick={() => seek(r.i + 1)}>
          {game.moves[r.i]} · {r.label}
        </button>
      ))}
      <details>
        <summary>How scores work</summary>Local accuracy averages 100 × exp(−5 ×
        winning chance lost), with a logistic scale of 285 cp. Average loss is
        capped at 1,000 cp per move. Best includes the top move or ≤10 cp lost.
        Inaccuracy starts at 50, Mistake at 100 and Blunder at 200 cp, adjusted
        for small chance changes and forced mates. Depth is time-limited.
      </details>
    </div>
  );
  return (
    <div className="rv">
      <div className="rv-row rv-title">
        <a href="#review">← Games</a>
        <strong>
          {h.White || "White"} vs {h.Black || "Black"}
        </strong>
        <span>{h.Result}</span>
      </div>
      <div className="rv-grid">
        <div>
          <ReviewBoard
            fen={fens[preview?.base ?? ply]}
            line={preview?.line}
            count={preview?.count}
            flipped={game.side === "b"}
            theme={theme}
            score={done && !preview ? after.cp : undefined}
          />
          {preview ? (
            <div className="rv-row">
              <button
                disabled={!preview.count}
                onClick={() => view({ ...preview, count: preview.count - 1 })}
              >
                Back
              </button>
              <strong>{preview.line[preview.count - 1] || "Start"}</strong>
              <button
                disabled={preview.count === preview.line.length}
                onClick={() => view({ ...preview, count: preview.count + 1 })}
              >
                Next
              </button>
              <button onClick={() => view(undefined)}>Exit line</button>
            </div>
          ) : (
            <div className="rv-row rv-nav">
              <button aria-label="First move" onClick={() => seek(0)}>
                ⇤
              </button>
              <button
                aria-label="Previous move"
                disabled={!ply}
                onClick={() => seek(ply - 1)}
              >
                ←
              </button>
              <strong>
                {game.moves[i] || "Start"} · {ply}/{last}
              </strong>
              <button
                aria-label="Next move"
                disabled={ply === last}
                onClick={() => seek(ply + 1)}
              >
                →
              </button>
              <button aria-label="Last move" onClick={() => seek(last)}>
                ⇥
              </button>
            </div>
          )}
        </div>
        <div className="rv-stack">
          {!done ? (
            <section className="rv-card">
              <h2>
                {progress ? "Analyzing locally" : "Where did the game turn?"}
              </h2>
              {progress ? (
                <>
                  <p>
                    {progress[2] === 12
                      ? "Initial pass"
                      : "Checking critical moves"}{" "}
                    · {progress[0]} / {progress[1]} ·{" "}
                    {Math.round((100 * progress[0]) / progress[1])}%
                  </p>
                  <progress value={progress[0]} max={progress[1]} />
                  <button onClick={() => ref.current?.abort()}>Cancel</button>
                </>
              ) : (
                <>
                  <button className="primary" onClick={run}>
                    {status || rows.length
                      ? "Resume analysis"
                      : marks.length
                        ? "Start analysis"
                        : "Skip to analysis"}
                  </button>
                  <button
                    disabled={!ply}
                    onClick={() => {
                      const next = marks.includes(ply)
                        ? marks.filter((m) => m !== ply)
                        : [...marks, ply];
                      mark(next);
                      db.reviewGames
                        .update(game.id, { marks: next })
                        .catch(() => report("Could not save marks."));
                    }}
                  >
                    {marks.includes(ply)
                      ? "Remove mark"
                      : "Mark critical moment"}{" "}
                    · {marks.length}
                  </button>
                  {status && <p role="status">{status}</p>}
                  <div className="rv-list">
                    {game.moves.map((m, n) => (
                      <button
                        key={n}
                        className={ply === n + 1 ? "primary" : ""}
                        onClick={() => seek(n + 1)}
                      >
                        {marks.includes(n + 1) ? "• " : ""}
                        {m}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>
          ) : (
            <>
              <div className="rv-row rv-tools">
                {!mistakes.length && (
                  <strong>{result?.label ?? "Start"}</strong>
                )}
                {!!points.length && (
                  <button
                    onClick={() =>
                      seek(points.find((n) => n > ply) ?? points[0])
                    }
                  >
                    Next mistake
                  </button>
                )}
                {!!mistakes.length && (
                  <button
                    className="primary"
                    onClick={() =>
                      choose(mistakes.map((r) => cardKey(fens[r.i])))
                    }
                  >
                    Retry your mistakes
                  </button>
                )}
              </div>
              <ReviewPanel
                moves={game.moves}
                marks={marks}
                scores={positions.map((p) => p.cp)}
                labels={results.map((r) => r.label)}
                startFen={game.startFen}
                seek={seek}
                ply={ply}
                coach={coach}
                summary={overview}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
