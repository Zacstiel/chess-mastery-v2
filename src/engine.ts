import { Chess } from "chess.js";
import { useEffect, useState } from "react";

export type Score = {
  depth: number;
  value: number;
  mate: boolean;
  line: string;
};
export function parseInfo(
  fen: string,
  message: string,
  allowBound = false,
): Score | null {
  const score = message.match(/score (cp|mate) (-?\d+)/);
  const depth = message.match(/depth (\d+)/);
  const variation = message.split(" pv ")[1];
  if (!score || !depth) return null;
  if (!allowBound && /\b(upper|lower)bound\b/.test(message)) return null;
  const game = new Chess(fen);
  const raw = Number(score[2]);
  const value = raw * (game.turn() === "w" ? 1 : -1);
  if (!variation) {
    if (score[1] === "mate" && raw === 0) {
      return { depth: Number(depth[1]), value: 0, mate: true, line: "" };
    }
    return null;
  }
  const line = [];
  try {
    for (const move of variation.trim().split(/\s+/).slice(0, 4)) {
      line.push(
        game.move({
          from: move.slice(0, 2),
          to: move.slice(2, 4),
          promotion: move[4],
        }).san,
      );
    }
  } catch {
    return null;
  }
  return {
    depth: Number(depth[1]),
    value,
    mate: score[1] === "mate",
    line: line.join(" "),
  };
}
type Result = { fen: string; score?: Score; failed?: boolean };
const cache = new Map<string, Score>();
export function useAnalysis(fen: string, enabled: boolean) {
  const [result, setResult] = useState<Result>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let worker: Worker | undefined;
    let timer: number;
    let closed = false;
    const finish = () => {
      closed = true;
      clearTimeout(timer);
      worker?.terminate();
    };
    const fail = () => {
      if (!closed) {
        finish();
        setResult({ fen, failed: true });
      }
    };
    const cached = cache.get(fen);
    if (cached) {
      setResult({ fen, score: cached });
      return;
    }
    setResult({ fen });
    // Only the newest position is queued. Terminating the old worker also cancels its search.
    timer = window.setTimeout(() => {
      try {
        const engine = new Worker("/engine/stockfish.js");
        worker = engine;
        timer = window.setTimeout(fail, 20000);
        engine.onerror = fail;
        let latest: Score | undefined;
        engine.onmessage = ({ data }) => {
          if (closed) return;
          if (data === "uciok") {
            engine.postMessage("setoption name Hash value 16");
            engine.postMessage("isready");
          } else if (data === "readyok") {
            engine.postMessage("position fen " + fen);
            engine.postMessage(
              "go depth 16 movetime " +
                (matchMedia("(max-width: 760px)").matches ? 700 : 1500),
            );
          } else if (data.startsWith("info depth")) {
            const score = parseInfo(fen, data);
            if (score) {
              latest = score;
              setResult({ fen, score });
            }
          } else if (data.startsWith("bestmove")) {
            if (!latest) {
              fail();
              return;
            }
            if (cache.size >= 64) cache.delete(cache.keys().next().value!);
            cache.set(fen, latest);
            finish();
          }
        };
        engine.postMessage("uci");
      } catch {
        fail();
      }
    }, 160);
    return finish;
  }, [fen, enabled, attempt]);
  return {
    result: enabled && result?.fen === fen ? result : undefined,
    retry: () => retry((n) => n + 1),
  };
}
