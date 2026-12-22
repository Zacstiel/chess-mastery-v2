import { Chess, type Square } from "chess.js";
import { parseInfo } from "./engine";

export function variation(fen: string, tokens: string[]) {
  const g = new Chess(fen + " 0 1");
  const boards = [g.fen()];
  for (const token of tokens) {
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(token)) {
      g.move({
        from: token.slice(0, 2),
        to: token.slice(2, 4),
        promotion: token[4],
      });
    } else g.move(token, { strict: true });
    boards.push(g.fen());
  }
  return { boards, sans: g.history() };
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
    return (
      g.get(from as Square)?.type === "p" &&
      from[1] === (to[1] === "8" ? "7" : "2")
    );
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
          let value: number | undefined;
          worker.onmessage = ({ data }) => {
            if (data === "uciok") worker.postMessage("isready");
            else if (data === "readyok") {
              worker.postMessage("setoption name Clear Hash");
              worker.postMessage("position fen " + fen);
              worker.postMessage("go depth 18");
            } else if (data.startsWith("info depth")) {
              const result = parseInfo(fen, data);
              if (result && result.depth >= 18)
                value = result.mate
                  ? Math.sign(result.value) * 10000
                  : result.value;
            } else if (data.startsWith("bestmove")) {
              clearTimeout(timeout);
              signal.removeEventListener("abort", fail);
              if (value === undefined) reject();
              else resolve(value);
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
