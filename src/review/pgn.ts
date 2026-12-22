import { Chess } from "chess.js";
export type Game = {
  headers: Record<string, string>;
  startFen: string;
  moves: string[];
};
export function parseGames(raw: string): Game[] {
  if (raw.length > 2_000_000) throw Error("Choose a PGN smaller than 2 MB.");
  const games: Game[] = [];
  let headers: Record<string, string> = {},
    tokens: string[] = [],
    nesting = 0;
  function finish(result?: string) {
    if (!tokens.length) throw Error("Add a game with at least one move.");
    if (games.length >= 100 || tokens.length > 1000)
      throw Error("Choose up to 100 games with at most 1,000 half-moves each.");
    if (headers.SetUp === "1" && !headers.FEN)
      throw Error("Missing starting FEN.");
    let g: Chess;
    try {
      g = new Chess(headers.FEN);
    } catch {
      throw Error("Invalid starting FEN.");
    }
    const startFen = g.fen(),
      moves: string[] = [];
    for (const san of tokens) {
      try {
        if (
          san === "--" ||
          g.isCheckmate() ||
          g.isStalemate() ||
          g.isInsufficientMaterial()
        )
          throw Error();
        const m = g.move(
          san.replace(/^0-0(-0)?/, (s) => s.replaceAll("0", "O")),
        );
        if (
          (san.endsWith("#") && !g.isCheckmate()) ||
          (san.endsWith("+") && !g.isCheck())
        )
          throw Error();
        moves.push(m.san);
      } catch {
        throw Error(
          "Game " +
            (games.length + 1) +
            ", move " +
            g.moveNumber() +
            ": cannot play " +
            san.slice(0, 24) +
            ".",
        );
      }
    }
    if (result) headers.Result = result;
    games.push({ headers, startFen, moves });
    headers = {};
    tokens = [];
  }
  const clean = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lexer =
    /\s+|;[^\n]*|^%[^\n]*|\{[^}]*\}|\[([\w]+)\s+"((?:[^"\\]|\\.)*)"\s*\]|[()]|\$\d+|\d+\.+|[^\s{}();[\]$]+|./gm;
  for (const [s, key, val] of clean.matchAll(lexer)) {
    if (s === "(") {
      nesting++;
      continue;
    }
    if (s === ")") {
      if (--nesting < 0) throw Error("Unexpected closing parenthesis.");
      continue;
    }
    if (s === "{" || s === "}") throw Error("Check the comment braces.");
    if (nesting || /^\s|^[;%$]|^\{.*\}$|^\d+\.+$|^\.+$|^[!?]+$/s.test(s))
      continue;
    if (key) {
      if (tokens.length) finish();
      if (
        /^(White|Black|Date|Event|Site|Round|WhiteElo|BlackElo|ECO|Opening|TimeControl|Result|FEN|SetUp)$/.test(
          key,
        )
      )
        headers[key] = val.replace(/\\(["\\])/g, "$1").slice(0, 256);
    } else if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(s)) finish(s);
    else tokens.push(s.replace(/[!?]+$/, ""));
  }
  if (nesting) throw Error("Unclosed variation.");
  if (tokens.length || !games.length || Object.keys(headers).length) finish();
  return games;
}
