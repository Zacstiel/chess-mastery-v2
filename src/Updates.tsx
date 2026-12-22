import { useEffect, useState } from "react";
import { enqueueDbWrite, db } from "./store";

export default function Updates({ blocked }: { blocked: boolean }) {
  const [waiting, setWaiting] = useState<ServiceWorker>();
  const [error, fail] = useState("");
  const [later, defer] = useState(false);
  const [busy, lock] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD || !navigator.serviceWorker) return;
    let active = true;
    const sw = navigator.serviceWorker;
    const registration = sw.register("/sw.js", { updateViaCache: "none" });
    const check = async () => {
      const reg = await registration;
      if (active && reg.waiting && sw.controller) setWaiting(reg.waiting);
    };
    registration
      .then((reg) => {
        const watch = () =>
          reg.installing?.addEventListener("statechange", check);
        reg.addEventListener("updatefound", watch);
        watch();
        void check();
      })
      .catch(() =>
        fail(
          "Offline support could not be installed. Check your connection and reload.",
        ),
      );
    return () => {
      active = false;
    };
  }, []);
  async function apply() {
    if (!waiting || busy) return;
    lock(true);
    try {
      // Drain queued training writes and wait for pending board writes.
      await enqueueDbWrite(async () => {
        await db.sessions.get("board");
      });
      if (document.querySelector(".board,dialog[open]")) {
        lock(false);
        return;
      }
      const sw = navigator.serviceWorker;
      const reload = () => location.reload();
      sw.addEventListener("controllerchange", reload, { once: true });
      window.setTimeout(() => {
        sw.removeEventListener("controllerchange", reload);
        lock(false);
        fail("Update delayed. Close other Chess Mastery tabs and try again.");
      }, 12000);
      waiting.postMessage({ type: "SKIP_WAITING" });
    } catch {
      lock(false);
      fail("Could not save progress. Please try again.");
    }
  }
  if (later || blocked || (!waiting && !error)) return null;
  return (
    <section className="update-banner" role="status">
      {error || "Update available"}
      {waiting && (
        <button disabled={busy} onClick={apply}>
          {busy ? "Saving…" : "Update now"}
        </button>
      )}
      <button disabled={busy} onClick={() => defer(true)}>
        Later
      </button>
    </section>
  );
}
