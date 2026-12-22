import { db, enqueueDbWrite } from "../store";
import { reconstruct, type Match } from "../playing";
import { parseGames } from "../review/pgn";
import { names } from "./bot";
export function exportGame(m: Match) {
  const g = reconstruct(m);
  const bot = names[m.level];
  g.setHeader("Event", "Chess Mastery sparring");
  g.setHeader("White", m.side === "w" ? "You" : bot);
  g.setHeader("Black", m.side === "b" ? "You" : bot);
  g.setHeader(
    "Date",
    new Date(m.at).toISOString().slice(0, 10).replaceAll("-", "."),
  );
  g.setHeader("Result", m.result ?? "*");
  g.setHeader(
    "TimeControl",
    m.config.minutes ? m.config.minutes * 60 + "+" + m.config.increment : "-",
  );
  const [game] = parseGames(g.pgn());
  if (game.moves.join() !== m.moves.join() || game.startFen !== m.fen)
    throw Error("Invalid PGN round trip");
  return {
    ...game,
    id: m.id,
    at: m.at,
    side: m.side,
    marks: [],
    complete: false,
  };
}
export async function review(m: Match) {
  const record = exportGame(m);
  await enqueueDbWrite(() =>
    db.transaction("rw", db.reviewGames, async () => {
      if (!(await db.reviewGames.get(m.id))) await db.reviewGames.add(record);
    }),
  );
  location.hash = "#review?game=" + m.id;
}
