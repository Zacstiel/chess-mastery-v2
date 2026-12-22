import { it, expect, vi } from "vitest";
import { Chess } from "chess.js";
import { searchPosition } from "./engine";
it("serializes abort, resets options and waits for ready before analysis", async () => {
  const log: string[] = [];
  const c = new AbortController();
  class Fake {
    onmessage?: (e: { data: string }) => void;
    postMessage(s: string) {
      log.push(s);
      const reply = (data: string) =>
        queueMicrotask(() => this.onmessage?.({ data }));
      if (s === "uci") reply("uciok");
      if (s === "isready") reply("readyok");
      if (s === "stop") reply("bestmove e2e4");
      if (s.startsWith("go")) {
        if (!c.signal.aborted) queueMicrotask(() => c.abort());
        else {
          reply("info depth 5 score cp 20 pv e2e4");
          reply("bestmove e2e4");
        }
      }
    }
  }
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", Fake);
  try {
    const o = { fen: new Chess().fen(), depth: 5 };
    const first = searchPosition({
      ...o,
      skill: 2,
      multiPV: 4,
      signal: c.signal,
    });
    const next = searchPosition(o);
    await expect(first).rejects.toMatchObject({ name: "AbortError" });
    expect((await next).line).toBe("e4");
    expect(log.slice(log.indexOf("stop"), -2)).toEqual([
      "stop",
      "setoption name Skill Level value 20",
      "setoption name MultiPV value 1",
      "isready",
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});
it("recovers from a blocked worker and discards a worker that ignores the reset barrier", async () => {
  vi.resetModules();
  vi.useFakeTimers();
  const { searchPosition: search } = await import("./engine");
  const options = { fen: new Chess().fen(), depth: 5 };
  let attempts = 0;
  const terminate = vi.fn();
  class Fake {
    id = ++attempts;
    constructor() {
      if (this.id === 1) throw Error("blocked");
    }
    terminate = terminate;
    ready = false;
    onmessage?: (e: { data: string }) => void;
    postMessage(s: string) {
      const reply = (data: string) =>
        Promise.resolve().then(() => this.onmessage?.({ data }));
      if (s === "uci") void reply("uciok");
      if (s === "isready" && !this.ready) {
        this.ready = true;
        void reply("readyok");
      }
      if (s.startsWith("go")) {
        void reply("info depth 5 score cp 20 pv e2e4");
        void reply("bestmove e2e4");
      }
    }
  }
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", Fake);
  try {
    await expect(search(options)).rejects.toThrow("blocked");
    const custom = search({ ...options, multiPV: 4, skill: 2 });
    const normal = search(options);
    await vi.advanceTimersByTimeAsync(2100);
    expect((await custom).line).toBe("e4");
    expect((await normal).line).toBe("e4");
    expect(terminate).toHaveBeenCalledTimes(1);
    expect(attempts).toBe(3);
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
