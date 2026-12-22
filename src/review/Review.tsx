import { Lab } from "./Lab";
import { db, enqueueDbWrite } from "../store";
import type { RecordGame } from "./data";
import { Library } from "./GameView";
import { useState, useEffect } from "react";
import { parseGames, type Game } from "./pgn";
import "./review.css";
export default function Review({ theme }: { theme: number }) {
  const [raw, setRaw] = useState(""),
    [games, setGames] = useState<Game[]>([]),
    [index, setIndex] = useState(0),
    [side, setSide] = useState("w"),
    [error, setError] = useState("");
  const game = games[index];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const query = new URLSearchParams(location.hash.split("?")[1]);
  const id = query.get("game");
  const [history, list] = useState<RecordGame[]>([]);
  useEffect(() => {
    if (!id)
      db.reviewGames
        .orderBy("at")
        .reverse()
        .toArray()
        .then(list)
        .catch(() => setError("Could not open local history."));
  }, [id]);
  if (query.get("mode") === "mistakes")
    return <Lab theme={theme} daily={query.has("daily")} />;
  if (id) return <Library id={id} theme={theme} />;
  async function open() {
    const key =
      Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    try {
      await enqueueDbWrite(() =>
        db.reviewGames.add({
          ...game,
          side: side === "w" ? "w" : "b",
          at: Date.now(),
          complete: false,
          marks: [],
          id: key,
        }),
      );
      location.hash = "#review?game=" + key;
    } catch {
      setError("Could not save this game. Check device storage.");
    }
  }
  function load(value: string) {
    setError("");
    setGames([]);
    setIndex(0);
    try {
      setGames(parseGames(value));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="rv">
      <div className="rv-row">
        <a href="#train">← Train</a>
        <a href="#review?mode=mistakes">Mistake Lab →</a>
      </div>
      <div className="rv-import">
        <div>
          <p className="kicker">Game review</p>
          <h1>Learn from your games</h1>
          <p>
            Bring a game from Chess.com, Lichess or your scoresheet. Analysis
            stays on this device.
          </p>
        </div>
        <section className="rv-card">
          <label>
            Paste PGN
            <textarea
              placeholder="Paste your game here"
              value={raw}
              onChange={(e) => {
                setRaw(e.target.value);
                setGames([]);
                setError("");
              }}
            />
          </label>
          <div className="rv-row">
            <label className="rv-upload">
              Upload .pgn
              <input
                type="file"
                accept=".pgn"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  e.target.value = "";
                  setGames([]);
                  setRaw("");
                  if (f.size > 2e6 || !f.name.toLowerCase().endsWith(".pgn"))
                    return setError("Choose a .pgn file under 2 MB.");
                  try {
                    const v = await f.text();
                    setRaw(v);
                    load(v);
                  } catch {
                    setError("Unable to read this file.");
                  }
                }}
              />
            </label>
            <button className="primary" onClick={() => load(raw)}>
              Read PGN
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {game && (
            <>
              <select
                aria-label="Game"
                value={index}
                onChange={(e) => setIndex(+e.target.value)}
              >
                {games.map(({ headers: h }, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {h.White || "White"} vs {h.Black || "Black"}
                  </option>
                ))}
              </select>
              <p>
                {[
                  "Event",
                  "Date",
                  "Opening",
                  "TimeControl",
                  "Result",
                  "WhiteElo",
                  "BlackElo",
                ]
                  .filter((k) => game.headers[k])
                  .map((k) => k + " · " + game.headers[k])
                  .join(" / ")}
              </p>
              <label>
                I played{" "}
                <select value={side} onChange={(e) => setSide(e.target.value)}>
                  <option value="w">White</option>
                  <option value="b">Black</option>
                </select>
              </label>
              <button className="primary" onClick={open}>
                Review game
              </button>
            </>
          )}
        </section>
      </div>
      {history.length > 0 && (
        <section className="rv-card">
          <h2>Game history</h2>
          {history.map((g) => (
            <div key={g.id} className="rv-row">
              <a href={"#review?game=" + g.id}>
                {g.headers.White || "White"} vs {g.headers.Black || "Black"} ·{" "}
                {g.complete ? "Reviewed" : "Resume"} ·{" "}
                {new Date(g.at).toLocaleDateString()}
              </a>
              <button
                onClick={async () => {
                  if (
                    !confirm("Delete this game? Saved mistake cards will stay.")
                  )
                    return;
                  await db.transaction(
                    "rw",
                    db.reviewGames,
                    db.reviewPositions,
                    async () => {
                      await db.reviewPositions
                        .where("gameId")
                        .equals(g.id)
                        .delete();
                      await db.reviewGames.delete(g.id);
                    },
                  );
                  list(history.filter((h) => h.id !== g.id));
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
