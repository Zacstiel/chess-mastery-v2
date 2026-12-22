import { useEffect, useState, useRef } from "react";
import { db } from "./store";
import { fetchManifest, installPuzzlePack } from "./puzzleStore";
import "./offline.css";
type Asset = { name: string; url: string; bytes: number; sha: string };
function inventory(): Promise<Asset[]> {
  return new Promise((resolve, reject) => {
    const controller = navigator.serviceWorker.controller;
    if (!controller)
      return reject(
        Error("Waiting for installation. Reopen Settings when online."),
      );
    const channel = new MessageChannel();
    const timer = setTimeout(() => {
      channel.port1.close();
      reject(Error("Reload to finish installing offline support."));
    }, 5000);
    channel.port1.onmessage = ({ data }) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(data);
    };
    controller.postMessage("LIBRARY", [channel.port2]);
  });
}
async function valid(response: Response | undefined, asset: Asset) {
  if (!response?.ok) return false;
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== asset.bytes) return false;
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return (
    [...new Uint8Array(hash)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("") === asset.sha
  );
}
async function missing(files: Asset[]) {
  const absent: Asset[] = [];
  for (const file of files) {
    const cache = await caches.open(file.name);
    const hit = await cache.match(file.url, { ignoreVary: true });
    if (!(await valid(hit, file))) absent.push(file);
  }
  return absent;
}
export default function OfflinePanel() {
  const [files, setFiles] = useState<Asset[]>([]),
    [packs, toggle] = useState(false),
    [ready, setReady] = useState(false),
    [status, setStatus] = useState("Checking local files…"),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(0);
  const job = useRef<AbortController | null>(null);
  useEffect(() => {
    let active = true;
    if (import.meta.env.DEV || !navigator.serviceWorker || !window.caches) {
      setStatus(
        "Offline setup requires a production build on HTTPS or localhost.",
      );
      return;
    }
    async function inspect() {
      try {
        if (!navigator.serviceWorker.controller)
          throw Error(
            "Waiting for installation. Reopen Settings once installed.",
          );
        if (!active) return;
        const all = await inventory();
        const left = await missing(all);
        if (!active) return;
        setFiles(all);
        setReady(!left.length);
        setStatus(
          left.length
            ? "Download the engine and all lessons for use without a connection."
            : "Ready offline",
        );
      } catch (e) {
        if (active)
          setStatus(
            e instanceof Error ? e.message : "Unable to check storage.",
          );
      }
    }
    void inspect();
    navigator.serviceWorker.addEventListener("controllerchange", inspect);
    return () => {
      active = false;
      job.current?.abort();
      navigator.serviceWorker.removeEventListener("controllerchange", inspect);
    };
  }, []);
  async function prepare() {
    if (job.current) return;
    const controller = new AbortController();
    job.current = controller;
    const signal = controller.signal;
    setBusy(true);
    setReady(false);
    setDone(0);
    setStatus("Checking storage…");
    try {
      const work = await missing(files);
      const estimate = await navigator.storage?.estimate?.();
      if (
        estimate?.quota &&
        estimate.quota - (estimate.usage ?? 0) <
          work.reduce((n, f) => n + f.bytes, 0)
      )
        throw Error("Not enough storage. Free some space and retry.");
      setDone(files.length - work.length);
      // Serial downloads keep peak memory small on Android.
      for (const file of work) {
        signal.throwIfAborted();
        setStatus(
          "Preparing " +
            ({
              "stockfish-engine": "Stockfish",
              curriculum: "curriculum",
              "game-review": "Game Review",
              "play-endgame": "Play & Endgame Lab",
              "extended-font": "fonts",
            }[file.name] ?? "training") +
            "…",
        );
        const cache = await caches.open(file.name);
        await cache.delete(file.url, { ignoreVary: true });
        const response = await fetch(file.url, { signal });
        if (!(await valid(response.clone(), file))) {
          await cache.delete(file.url, { ignoreVary: true });
          throw Error("File verification failed. Reconnect and retry.");
        }
        signal.throwIfAborted();
        const headers = new Headers(response.headers);
        headers.delete("vary");
        await cache.put(file.url, new Response(response.body, { headers }));
        setDone((n) => n + 1);
      }
      if (packs) {
        const catalog = await fetchManifest(signal);
        for (const pack of catalog.packs) {
          signal.throwIfAborted();
          setStatus("Installing " + pack.title + "…");
          if ((await db.puzzlePacks.get(pack.id))?.checksum !== pack.checksum)
            await installPuzzlePack(pack, signal);
        }
      }
      if ((await missing(files)).length)
        throw Error("Some files are missing. Check storage and retry.");
      signal.throwIfAborted();
      setReady(true);
      setStatus(
        packs ? "Ready offline · Puzzle packs installed" : "Ready offline",
      );
    } catch (e) {
      setStatus(
        signal.aborted
          ? "Cancelled. Completed downloads are saved."
          : !navigator.onLine
            ? "Offline. Reconnect and retry to finish downloading."
            : e instanceof Error
              ? e.message
              : "Download failed. Reconnect and retry.",
      );
    } finally {
      job.current = null;
      setBusy(false);
    }
  }
  return (
    <section className="offline" aria-label="Offline access">
      <h3>Offline access</h3>
      <p role="status">{status}</p>
      {!!files.length && (
        <>
          <label>
            <input
              type="checkbox"
              disabled={busy}
              checked={packs}
              onChange={(e) => toggle(e.target.checked)}
            />{" "}
            Include puzzle packs
          </label>
          {busy ? (
            <>
              <progress
                aria-label="Offline files"
                max={files.length}
                value={done}
              />
              <button
                className="secondary"
                onClick={() => job.current?.abort()}
              >
                Cancel
              </button>
            </>
          ) : (
            <button className="secondary" onClick={prepare}>
              {ready && !packs ? "Check again" : "Prepare for offline"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
