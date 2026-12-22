import { useState } from "react";
import { parseGames, type Game } from "./pgn";
import "./review.css";
export default function Review({ theme }: { theme: number }) {
  const [raw, setRaw] = useState(""),
    [games, setGames] = useState<Game[]>([]),
    [index, setIndex] = useState(0),
    [side, setSide] = useState("w"),
    [error, setError] = useState("");
  const game = games[index];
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
      <a href="#train">← Train</a>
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
              <p>{game.moves.join(" ")}</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
