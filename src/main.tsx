import Updates from "./Updates";
import { lazy, Suspense, Component } from "react";
import "./training.css";
import { useState, useMemo, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ChartNoAxesColumn,
  ChessKing,
  Volume2,
  VolumeX,
  Settings2,
  Sun,
  Moon,
  ArrowDownUp,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Plus,
  Copy,
  History as Clock,
  X,
  Check,
  type LucideIcon,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { play, replay, status } from "./game";
import Board, { themes } from "./Board";
import Navigation from "./Navigation";
import History from "./History";
import {
  defaults,
  exportBackupData,
  loadSession,
  restoreBackupData,
  saveSession,
  type Session,
} from "./store";
import { useAnalysis } from "./engine";
import { playSound } from "./audio";

const OfflinePanel = lazy(() =>
  import("./OfflinePanel").catch(() => ({
    default: () => (
      <p role="alert">
        Offline setup is unavailable. Reconnect and reload to retry.
      </p>
    ),
  })),
);
const Curriculum = lazy(() => import("./modules/Curriculum"));
const Endgame = lazy(() => import("./endgame/Endgame"));
const Play = lazy(() => import("./play/Play"));
const Review = lazy(() => import("./review/Review"));
const TrainingView = lazy(() => import("./TrainingView"));

function Icon({
  label,
  icon: Glyph,
  action,
  disabled = false,
}: {
  label: string;
  icon: LucideIcon;
  action: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="icon"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={action}
    >
      <Glyph size={20} />
    </button>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <div className="row">
        <h2>{title}</h2>
        <Icon icon={X} label="Close" action={close} />
      </div>
      {children}
    </dialog>
  );
}
class ScreenBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="screen-error" role="alert">
        <h1>Could not open this screen</h1>
        <p>Reconnect and reload. Use Settings to prepare for offline access.</p>
        <button className="secondary" onClick={() => location.reload()}>
          Reload
        </button>
        <a href="#training">Home</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
function App({
  initial,
  loadFailed,
}: {
  initial: Session;
  loadFailed: boolean;
}) {
  const [route, setRoute] = useState(location.hash);
  const [analysisPage, setPage] = useState(location.hash === "#analysis");
  useEffect(() => {
    const changed = () => {
      window.scrollTo(0, 0);
      setPage(location.hash === "#analysis");
      setRoute(location.hash);
    };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  useEffect(() => {
    document.title = analysisPage
      ? "Chess Mastery · Analysis"
      : route.startsWith("#review")
        ? "Chess Mastery · Game Review"
        : route.startsWith("#curriculum")
          ? "Chess Mastery · Curriculum"
          : "Chess Mastery";
  }, [analysisPage, route]);
  const [session, setSession] = useState(initial);
  const [error, setError] = useState(loadFailed);
  const [modal, setModal] = useState<"settings" | "reset" | "copy">();
  const [copied, setCopied] = useState(false);
  const [restoreKey, setRestoreKey] = useState(0);
  const [backupMsg, setBackupMsg] = useState<{
    text: string;
    error?: boolean;
  }>();
  const fileRef = useRef<HTMLInputElement>(null);
  const { moves, cursor, flipped, sound, light, theme, analysis, bar } =
    session;
  const game = useMemo(() => replay(moves, cursor), [moves, cursor]);
  const fen = game.fen();
  const ended = game.isGameOver();
  const { result, retry } = useAnalysis(
    fen,
    analysisPage && analysis && !ended,
  );
  const score = result?.score;
  const label = score
    ? score.mate
      ? "#" + score.value
      : (score.value > 0 ? "+" : "") + (score.value / 100).toFixed(2)
    : "…";
  const percent = score
    ? 50 + 48 * Math.tanh(score.value / (score.mate ? 0.1 : 500))
    : 50;
  function update(changes: Partial<Session>) {
    const next = { ...session, ...changes };
    setSession(next);
    void saveSession(next).then(
      () => setError(false),
      () => setError(true),
    );
  }
  function move(from: string, to: string, promotion?: string) {
    const next = play(moves, cursor, { from, to, promotion });
    if (!next) return false;
    update({ moves: next, cursor: next.length });
    if (sound) playSound(next[next.length - 1]);
    return true;
  }
  function jump(index: number) {
    update({ cursor: index });
  }
  function player(white: boolean) {
    const active = !ended && game.turn() === (white ? "w" : "b");
    const taken = game
      .history({ verbose: true })
      .filter((m) => m.color === (white ? "w" : "b") && m.captured);
    return (
      <div className="player">
        <span className={white ? "white king" : "king"}>
          <ChessKing size={21} />
        </span>
        {white ? "White" : "Black"}
        <span className="taken">
          {taken
            .map(
              (m) =>
                ({ p: "♟", n: "♞", b: "♝", q: "♛", r: "♜", k: "" })[
                  m.captured!
                ],
            )
            .join("")}
        </span>
        {active && (
          <span className="turn">
            <i />
            {game.isCheck()
              ? "Check"
              : white
                ? "White to move"
                : "Black to move"}
          </span>
        )}
        {ended && white && <span className="turn">{status(game)}</span>}
      </div>
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(game.pgn());
      setCopied(true);
      setTimeout(() => setCopied(false), 1700);
    } catch {
      setModal("copy");
    }
  }
  async function exportBackup() {
    try {
      const [{ serializeBackup }, { initial: initialTraining }] =
        await Promise.all([import("./backup"), import("./training")]);
      const data = await exportBackupData(initialTraining);
      const blob = new Blob(
        [
          serializeBackup(
            data.session,
            data.training,
            data.puzzles,
            data.reviews,
            data.play,
            data.curriculum,
          ),
        ],
        {
          type: "application/json",
        },
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        "chess-mastery-backup-" +
        new Date().toISOString().slice(0, 10) +
        ".json";
      link.click();
      URL.revokeObjectURL(url);
      setBackupMsg({ text: "Backup downloaded." });
    } catch {
      setBackupMsg({ text: "Could not export backup.", error: true });
    }
  }
  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      const { parseBackup } = await import("./backup");
      const parsed = parseBackup(await file.text());
      if (!parsed.ok) {
        setBackupMsg({ text: parsed.error, error: true });
        return;
      }
      await restoreBackupData(
        parsed.session,
        parsed.training,
        parsed.puzzles,
        parsed.reviews,
        parsed.play,
        parsed.curriculum,
      );
      setSession(parsed.session);
      setRestoreKey((n) => n + 1);
      setBackupMsg({ text: "Backup restored." });
    } catch {
      setBackupMsg({ text: "Could not restore backup.", error: true });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }
  const close = () => {
    if (modal === "settings")
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLButtonElement>(
            'header button[aria-label="Settings"]',
          )
          ?.focus({ preventScroll: true }),
      );
    setBackupMsg(undefined);
    setModal(undefined);
  };
  return (
    <div className={"app" + (light ? " light" : "")}>
      <header>
        <div className="brand">
          <img src="/mark.svg" width="34" height="34" alt="" />
          <b>
            Chess <span>Mastery</span>
          </b>
        </div>
        <Navigation route={route} />
        <div className="tools">
          <Icon
            label={sound ? "Mute sound" : "Enable sound"}
            icon={sound ? Volume2 : VolumeX}
            action={() => update({ sound: !sound })}
          />
          <Icon
            label={light ? "Dark mode" : "Light mode"}
            icon={light ? Moon : Sun}
            action={() => update({ light: !light })}
          />
          <Icon
            label="Settings"
            icon={Settings2}
            action={() => setModal("settings")}
          />
        </div>
      </header>
      <Updates blocked={!!modal || !!error} />
      {error && (
        <div role="alert">
          Local storage is unavailable. Your session may not be saved.
        </div>
      )}
      {analysisPage ? (
        <main className="analysisPage">
          <section className="playarea" aria-label={status(game)}>
            {player(flipped)}
            <div className="boardrow">
              {analysis && bar && !ended && (
                <div
                  className={"bar" + (flipped ? " reverse" : "")}
                  aria-label={"Evaluation " + label}
                >
                  <div style={{ height: percent + "%" }} />
                </div>
              )}
              <Board
                key={String(flipped)}
                game={game}
                flipped={flipped}
                theme={theme}
                onMove={move}
              />
              <div className="files" aria-hidden="true">
                {Array.from(flipped ? "hgfedcba" : "abcdefgh", (file) => (
                  <span key={file}>{file}</span>
                ))}
              </div>
            </div>
            {player(!flipped)}
          </section>
          <aside>
            <section className="engine">
              <p className="analysis-help">
                Free analysis · Play both sides and explore variations.
              </p>
              <a className="pageLink" href="#review">
                Game review
              </a>
              <div className="row">
                <h1>
                  <ChartNoAxesColumn />
                  Analysis
                </h1>
                <button
                  role="switch"
                  aria-label="Stockfish analysis"
                  aria-checked={analysis}
                  onClick={() => update({ analysis: !analysis })}
                >
                  <span />
                </button>
              </div>
              {analysis && !ended && (
                <>
                  <div className="row stats">
                    <strong>Stockfish 17.1</strong>
                    <small>
                      {score
                        ? "Depth " + score.depth
                        : result?.failed
                          ? "Paused"
                          : "Analyzing…"}
                    </small>
                  </div>
                  {result?.failed ? (
                    <button className="secondary" onClick={retry}>
                      Retry
                    </button>
                  ) : (
                    <div className="line">
                      <b>{label}</b>
                      <span>{score?.line || "Finding the best line…"}</span>
                    </div>
                  )}
                </>
              )}
              {ended && <p>{status(game)}</p>}
            </section>
            <section className="history">
              <div className="row">
                <h2>
                  <Clock />
                  Move history
                </h2>
                <Icon
                  label={copied ? "Copied" : "Copy PGN"}
                  icon={copied ? Check : Copy}
                  disabled={!moves.length}
                  action={copy}
                />
              </div>
              <History moves={moves} cursor={cursor} onJump={jump} />
            </section>
            <div className="navigation">
              <Icon
                label="Starting position"
                icon={ChevronFirst}
                disabled={!cursor}
                action={() => jump(0)}
              />
              <Icon
                label="Previous move"
                icon={ChevronLeft}
                disabled={!cursor}
                action={() => jump(cursor - 1)}
              />
              <Icon
                label="Next move"
                icon={ChevronRight}
                disabled={cursor === moves.length}
                action={() => jump(cursor + 1)}
              />
              <Icon
                label="Last position"
                icon={ChevronLast}
                disabled={cursor === moves.length}
                action={() => jump(moves.length)}
              />
            </div>
            <div className="actions">
              <button className="primary" onClick={() => setModal("reset")}>
                <Plus />
                New board
              </button>
              <button
                className="secondary"
                onClick={() => update({ flipped: !flipped })}
              >
                <ArrowDownUp />
                Flip board
              </button>
            </div>
          </aside>
        </main>
      ) : (
        <ScreenBoundary
          key={
            ["#curriculum", "#play", "#review", "#endgame"].includes(
              route.split("?")[0],
            )
              ? route.split("?")[0]
              : "training"
          }
        >
          <Suspense fallback={<p role="status">Loading training…</p>}>
            {route.split("?")[0] === "#curriculum" ? (
              <Curriculum theme={theme} sound={sound} key={restoreKey} />
            ) : route.split("?")[0] === "#endgame" ? (
              <Endgame theme={theme} sound={sound} key={route + restoreKey} />
            ) : route === "#play" ? (
              <Play theme={theme} sound={sound} key={restoreKey} />
            ) : route.split("?")[0] === "#review" ? (
              <Review theme={theme} key={route + restoreKey} />
            ) : (
              <TrainingView key={restoreKey} theme={theme} sound={sound} />
            )}
          </Suspense>
        </ScreenBoundary>
      )}
      {modal === "settings" && (
        <Modal title="Settings" close={close}>
          <h3>Board theme</h3>
          <div className="themes">
            {themes.map((t, i) => (
              <button
                key={t.name}
                aria-pressed={theme === i}
                onClick={() => update({ theme: i })}
              >
                <span
                  style={{
                    background:
                      "conic-gradient(" +
                      t.dark +
                      " 25%," +
                      t.light +
                      " 25% 50%," +
                      t.dark +
                      " 50% 75%," +
                      t.light +
                      " 75%)",
                  }}
                />
                {t.name}
              </button>
            ))}
          </div>
          <label>
            <input
              type="checkbox"
              checked={bar}
              onChange={() => update({ bar: !bar })}
            />{" "}
            Show evaluation bar during analysis
          </label>
          <p>
            Right-click and drag to draw arrows. Use the arrow keys and Enter to
            move pieces.
          </p>
          <Suspense fallback={<p role="status">Checking offline access…</p>}>
            <OfflinePanel />
          </Suspense>
          <div className="backup">
            <h3>Local backup</h3>
            <div className="actions">
              <button className="secondary" onClick={exportBackup}>
                Export JSON
              </button>
              <button
                className="secondary"
                onClick={() => fileRef.current?.click()}
              >
                Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                aria-label="Import backup JSON file"
                onChange={(e) => void importBackup(e.target.files?.[0])}
              />
            </div>
            {backupMsg && (
              <p
                role="status"
                className={
                  "backup-status" + (backupMsg.error ? " is-error" : "")
                }
              >
                {backupMsg.text}
              </p>
            )}
          </div>
          <small>
            Stockfish.js 17.1 Lite · <a href="/engine/GPL.txt">GPLv3</a> ·{" "}
            <a href="https://github.com/nmrugg/stockfish.js/tree/602fd7e1a571a2be71f242942db90483731f2a1f">
              Source code
            </a>
          </small>
        </Modal>
      )}
      {modal === "reset" && (
        <Modal title="Start a new board?" close={close}>
          <p>This resets the position and clears your move history.</p>
          <div className="actions">
            <button className="secondary" onClick={close}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={() => {
                update({ moves: [], cursor: 0 });
                close();
              }}
            >
              Reset board
            </button>
          </div>
        </Modal>
      )}
      {modal === "copy" && (
        <Modal title="Copy PGN" close={close}>
          <textarea
            readOnly
            onFocus={(e) => e.target.select()}
            value={game.pgn()}
          />
        </Modal>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
loadSession().then(
  (initial) => root.render(<App initial={initial} loadFailed={false} />),
  () => root.render(<App initial={defaults} loadFailed />),
);
