import { Chess, type Square } from "chess.js";
import { parseInfo } from "./engine";

export class VariationError extends Error {
  kind: "syntax" | "illegal";
  token: string;
  ply: number;
  constructor(
    kind: "syntax" | "illegal",
    token: string,
    ply: number,
    message?: string,
  ) {
    super(
      message ??
        (kind === "syntax"
          ? `Invalid notation "${token}" at ply ${ply + 1}`
          : `Illegal move "${token}" at ply ${ply + 1}`),
    );
    this.name = "VariationError";
    this.kind = kind;
    this.token = token;
    this.ply = ply;
  }
}

const SAN_SYNTAX =
  /^(O-O(-O)?|([NBRQKnbrqk])?([a-h])?([1-8])?[xX]?([a-h][1-8])(=?[NBRQnbrq])?)[+#]?$/;

function normalizeCandidate(token: string) {
  let text = token.replace(/[!?]+$/g, "");
  const castleLong = text.match(/^[0o]-[0o]-[0o]([+#])?$/i);
  if (castleLong) return "O-O-O" + (castleLong[1] ?? "");
  const castleShort = text.match(/^[0o]-[0o]([+#])?$/i);
  if (castleShort) return "O-O" + (castleShort[1] ?? "");
  return text;
}

function normalizeForMatch(token: string) {
  let text = token.replace(/[+#]/g, "").replace(/X/g, "x");
  text = text.replace(/=?([nbrq])$/i, (_, piece: string) => "=" + piece.toUpperCase());
  if (/^[nrqk]/.test(text)) text = text[0].toUpperCase() + text.slice(1);
  return text;
}

function applyToken(g: Chess, raw: string, ply: number) {
  const cleaned = raw.replace(/[!?]+$/g, "");
  if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(cleaned)) {
    const uci = cleaned.toLowerCase();
    try {
      return g.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci[4],
      });
    } catch {
      throw new VariationError("illegal", raw, ply);
    }
  }
  const norm = normalizeCandidate(raw);
  if (!SAN_SYNTAX.test(norm)) {
    throw new VariationError("syntax", raw, ply);
  }
  try {
    return g.move(norm, { strict: true });
  } catch {
    const legal = g.moves({ verbose: true });
    const base = normalizeForMatch(norm);
    let matches = legal.filter((m) => m.san.replace(/[+#]/g, "") === base);
    if (!matches.length && /^b[a-h1-8x]/.test(norm)) {
      const bishopBase = "B" + base.slice(1);
      matches = legal.filter((m) => m.san.replace(/[+#]/g, "") === bishopBase);
    }
    if (matches.length > 1) {
      throw new VariationError(
        "syntax",
        raw,
        ply,
        `Ambiguous move "${raw}". Specify the file or rank.`,
      );
    }
    if (matches.length === 1) {
      return g.move(matches[0].san, { strict: true });
    }
    throw new VariationError("illegal", raw, ply);
  }
}

export function formatLine(moves: string[], startPly: number): string {
  const parts: string[] = [];
  for (let i = 0; i < moves.length; i += 1) {
    const ply = startPly + i;
    const moveNumber = Math.floor(ply / 2) + 1;
    if (ply % 2 === 0) parts.push(`${moveNumber}. ${moves[i]}`);
    else if (i === 0) parts.push(`${moveNumber}... ${moves[i]}`);
    else parts.push(moves[i]);
  }
  return parts.join(" ");
}

export function variation(fen: string, tokens: string[]) {
  const g = new Chess(fen + " 0 1");
  const boards = [g.fen()];
  for (let i = 0; i < tokens.length; i += 1) {
    applyToken(g, tokens[i], i);
    boards.push(g.fen());
  }
  return { boards, sans: g.history() };
}

export function tokensToSAN(
  fen: string,
  tokens: string[],
  startPly: number,
): string {
  const g = new Chess(fen + " 0 1");
  const valid: string[] = [];
  let tail: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    try {
      const move = applyToken(g, tokens[i], i);
      valid.push(move.san);
    } catch {
      tail = tokens.slice(i);
      break;
    }
  }
  if (!valid.length) return tail.join(" ");
  const formatted = formatLine(valid, startPly);
  return tail.length ? `${formatted} ${tail.join(" ")}` : formatted;
}

export function sanToTokens(
  fen: string,
  tokens: string[],
): { tokens: string[]; failedToken?: string } {
  const g = new Chess(fen + " 0 1");
  const converted: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    try {
      const move = applyToken(g, tokens[i], i);
      converted.push(move.from + move.to + (move.promotion ?? ""));
    } catch {
      return { tokens: converted, failedToken: tokens[i] };
    }
  }
  return { tokens: converted };
}

export function promotion(
  fen: string,
  tokens: string[],
  from: string,
  to: string,
) {
  if (!/[18]$/.test(to)) return false;
  try {
    const g = new Chess(variation(fen, tokens).boards.at(-1)!);
    const piece = g.get(from as Square);
    if (!piece || piece.type !== "p" || piece.color !== g.turn()) return false;
    return g
      .moves({ square: from as Square, verbose: true })
      .some((m) => m.to === to && !!m.promotion);
  } catch {
    return false;
  }
}

export function splitSAN(value: string) {
  return value
    .replace(/\d+\.{1,3}/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

// Compare each side's own centipawn loss. Do not accept lines relying on a weak reply.
export function compare(boards: string[], values: number[]) {
  return values.findIndex(
    (score, i) =>
      i > 0 &&
      (values[i - 1] - score) * (boards[i - 1].split(" ")[1] === "w" ? 1 : -1) >
        65,
  );
}

export async function assess(boards: string[], signal: AbortSignal) {
  const worker = new Worker("/engine/stockfish.js");
  try {
    const scores: number[] = [];
    for (const fen of boards) {
      const position = new Chess(fen);
      if (position.isGameOver()) {
        scores.push(
          position.isCheckmate()
            ? position.turn() === "w"
              ? -10000
              : 10000
            : 0,
        );
        continue;
      }
      scores.push(
        await new Promise<number>((resolve, reject) => {
          if (signal.aborted) return reject();
          const fail = () => {
            clearTimeout(timeout);
            reject();
          };
          const timeout = setTimeout(fail, 30000);
          signal.addEventListener("abort", fail, { once: true });
          worker.onerror = fail;
          let exactScore: number | undefined;
          let fallbackScore: number | undefined;
          worker.onmessage = ({ data }) => {
            if (data === "uciok") worker.postMessage("isready");
            else if (data === "readyok") {
              worker.postMessage("setoption name Clear Hash");
              worker.postMessage("position fen " + fen);
              worker.postMessage("go depth 18");
            } else if (data.startsWith("info depth")) {
              const exact = parseInfo(fen, data);
              if (exact) {
                exactScore = exact.mate
                  ? Math.sign(exact.value) * 10000
                  : exact.value;
              } else {
                const bound = parseInfo(fen, data, true);
                if (bound) {
                  fallbackScore = bound.mate
                    ? Math.sign(bound.value) * 10000
                    : bound.value;
                }
              }
            } else if (data.startsWith("bestmove")) {
              clearTimeout(timeout);
              signal.removeEventListener("abort", fail);
              const resolved = exactScore ?? fallbackScore;
              if (resolved === undefined) reject();
              else resolve(resolved);
            }
          };
          worker.postMessage(scores.length ? "isready" : "uci");
        }),
      );
    }
    return compare(boards, scores);
  } finally {
    worker.terminate();
  }
}
