import { Chess } from "chess.js";
import { useEffect, useState } from "react";

export type Score = {
  bestmove?: string;
  candidates?: Score[];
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
export type SearchOptions = {
  fen: string;
  depth: number;
  movetime?: number;
  skill?: number;
  multiPV?: number;
  signal?: AbortSignal;
  onInfo?: (score: Score) => void;
};

function abortError() {
  return new DOMException("Search aborted", "AbortError");
}

let worker: Worker | null = null;
let ready: Promise<Worker> | null = null;
let queue: Promise<void> = Promise.resolve();
let warmed = false;

async function warmEngineCache() {
  if (warmed || typeof caches === "undefined") return;
  warmed = true;
  try {
    const engineCache = await caches.open("stockfish-engine");
    for (const url of ["/engine/stockfish.js", "/engine/stockfish.wasm"]) {
      if (!(await engineCache.match(url))) {
        await engineCache.add(url);
      }
    }
  } catch {
    warmed = false;
  }
}

function resetWorker(target?: Worker) {
  if (target && worker !== target) return;
  worker?.terminate();
  worker = null;
  ready = null;
}

function ensureWorker(): Promise<Worker> {
  if (ready) return ready;
  ready = new Promise<Worker>((resolve, reject) => {
    let engine: Worker;
    try {
      engine = new Worker("/engine/stockfish.js");
    } catch (err) {
      ready = null;
      reject(err);
      return;
    }
    worker = engine;
    let settled = false;
    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resetWorker(engine);
      reject(new Error(message));
    };
    const timer = window.setTimeout(
      () => fail("Stockfish startup timeout"),
      20000,
    );
    engine.onerror = () => fail("Stockfish worker error");
    engine.onmessage = ({ data }) => {
      if (settled || typeof data !== "string") return;
      if (data === "uciok") {
        engine.postMessage("setoption name Hash value 16");
        engine.postMessage("isready");
      } else if (data === "readyok") {
        settled = true;
        clearTimeout(timer);
        engine.onmessage = null;
        engine.onerror = null;
        void warmEngineCache();
        resolve(engine);
      }
    };
    engine.postMessage("uci");
  });
  return ready;
}

async function runSearch(options: SearchOptions): Promise<Score> {
  const { fen, depth, movetime, signal, onInfo } = options;
  if (signal?.aborted) throw abortError();
  const engine = await ensureWorker();
  if (signal?.aborted) throw abortError();

  const custom = options.skill !== undefined || options.multiPV !== undefined;
  const candidates = new Map<number, Score>();
  try {
    return await new Promise<Score>((resolve, reject) => {
      let settled = false;
      let aborted = false;
      let latest: Score | undefined;
      let fallback: Score | undefined;
      let stopTimer: number | undefined;
      let searchTimer = window.setTimeout(() => {
        resetWorker(engine);
        finishReject(new Error("Stockfish search timeout"));
      }, 30000);

      const cleanup = () => {
        clearTimeout(searchTimer);
        if (stopTimer !== undefined) clearTimeout(stopTimer);
        signal?.removeEventListener("abort", onAbort);
        if (worker === engine) {
          engine.onmessage = null;
          engine.onerror = null;
        }
      };

      const finishResolve = (score: Score) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(score);
      };

      const finishReject = (err: unknown) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      };

      const onAbort = () => {
        if (settled || aborted) return;
        aborted = true;
        clearTimeout(searchTimer);
        try {
          engine.postMessage("stop");
        } catch {
          resetWorker(engine);
          finishReject(abortError());
          return;
        }
        stopTimer = window.setTimeout(() => {
          resetWorker(engine);
          finishReject(abortError());
        }, 2000);
      };

      signal?.addEventListener("abort", onAbort, { once: true });
      engine.onerror = () => {
        resetWorker(engine);
        finishReject(
          aborted ? abortError() : new Error("Stockfish worker error"),
        );
      };
      engine.onmessage = ({ data }) => {
        if (settled || typeof data !== "string") return;
        if (data.startsWith("info depth")) {
          if (aborted) return;
          const exact = parseInfo(fen, data);
          if (exact) {
            const rank = Number(data.match(/multipv (\d+)/)?.[1] ?? 1);
            if (custom) candidates.set(rank, exact);
            if (rank !== 1) return;
            latest = exact;
            onInfo?.(exact);
          } else {
            const bound = parseInfo(fen, data, true);
            if (bound) fallback = bound;
          }
        } else if (data.startsWith("bestmove")) {
          if (aborted) {
            finishReject(abortError());
            return;
          }
          const resolved = latest ?? fallback;
          if (!resolved) {
            finishReject(new Error("Stockfish returned no score"));
            return;
          }
          finishResolve(
            custom
              ? {
                  ...resolved,
                  bestmove: data.split(" ")[1],
                  candidates: [...candidates.values()].filter(
                    (c) => c.depth === resolved.depth,
                  ),
                }
              : resolved,
          );
        }
      };

      try {
        if (custom) {
          engine.postMessage(
            "setoption name Skill Level value " + (options.skill ?? 20),
          );
          engine.postMessage(
            "setoption name MultiPV value " + (options.multiPV ?? 1),
          );
        }
        engine.postMessage("position fen " + fen);
        engine.postMessage(
          "go depth " + depth + (movetime ? " movetime " + movetime : ""),
        );
      } catch (err) {
        resetWorker(engine);
        finishReject(err);
      }
    });
  } finally {
    // Keep the queue locked through the UCI barrier, including after stop.
    if (custom && worker === engine)
      await new Promise<void>((resolve) => {
        const finish = (ok = false) => {
          clearTimeout(timer);
          engine.onmessage = null;
          engine.onerror = null;
          if (!ok) resetWorker(engine);
          resolve();
        };
        const timer = window.setTimeout(() => finish(), 2000);
        engine.onerror = () => finish();
        engine.onmessage = ({ data }) => {
          if (data === "readyok") finish(true);
        };
        try {
          engine.postMessage("setoption name Skill Level value 20");
          engine.postMessage("setoption name MultiPV value 1");
          engine.postMessage("isready");
        } catch {
          finish();
        }
      });
  }
}

export function searchPosition(options: SearchOptions): Promise<Score> {
  const job = queue.then(() => runSearch(options));
  queue = job.then(
    () => undefined,
    () => undefined,
  );
  return job;
}

type Result = { fen: string; score?: Score; failed?: boolean };
const cache = new Map<string, Score>();
export function useAnalysis(fen: string, enabled: boolean) {
  const [result, setResult] = useState<Result>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const cached = cache.get(fen);
    if (cached) {
      setResult({ fen, score: cached });
      return;
    }
    const controller = new AbortController();
    let timer = 0;
    setResult({ fen });
    timer = window.setTimeout(() => {
      searchPosition({
        fen,
        depth: 16,
        movetime: matchMedia("(max-width: 760px)").matches ? 700 : 1500,
        signal: controller.signal,
        onInfo: (score) => {
          if (!controller.signal.aborted) setResult({ fen, score });
        },
      }).then(
        (score) => {
          if (controller.signal.aborted) return;
          if (cache.size >= 64) cache.delete(cache.keys().next().value!);
          cache.set(fen, score);
          setResult({ fen, score });
        },
        () => {
          if (!controller.signal.aborted) setResult({ fen, failed: true });
        },
      );
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fen, enabled, attempt]);
  return {
    result: enabled && result?.fen === fen ? result : undefined,
    retry: () => retry((n) => n + 1),
  };
}
