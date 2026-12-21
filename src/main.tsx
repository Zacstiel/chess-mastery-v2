import { useState, useMemo, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ChartNoAxesColumn,
  ChessKing,
  ChessKnight,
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
import History from "./History";
import { defaults, loadSession, saveSession, type Session } from "./store";
import { useAnalysis } from "./engine";
import { playSound } from "./audio";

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
        <Icon icon={X} label="Tutup" action={close} />
      </div>
      {children}
    </dialog>
  );
}
function App({
  initial,
  loadFailed,
}: {
  initial: Session;
  loadFailed: boolean;
}) {
  const [session, setSession] = useState(initial);
  const [error, setError] = useState(loadFailed);
  const [modal, setModal] = useState<"settings" | "reset" | "copy">();
  const [copied, setCopied] = useState(false);
  const { moves, cursor, flipped, sound, light, theme, analysis, bar } =
    session;
  const game = useMemo(() => replay(moves, cursor), [moves, cursor]);
  const fen = game.fen();
  const ended = game.isGameOver();
  const { result, retry } = useAnalysis(fen, analysis && !ended);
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
        {white ? "Putih" : "Hitam"}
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
              ? "Skak"
              : white
                ? "Giliran Putih"
                : "Giliran Hitam"}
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
  const close = () => setModal(undefined);
  return (
    <div className={"app" + (light ? " light" : "")}>
      <header>
        <div className="brand">
          <ChessKnight size={32} strokeWidth={2.2} />
          <b>
            Chess <span>Mastery</span>
          </b>
        </div>
        <div className="tools">
          <Icon
            label={sound ? "Matikan suara" : "Nyalakan suara"}
            icon={sound ? Volume2 : VolumeX}
            action={() => update({ sound: !sound })}
          />
          <Icon
            label={light ? "Mode gelap" : "Mode terang"}
            icon={light ? Moon : Sun}
            action={() => update({ light: !light })}
          />
          <Icon
            label="Pengaturan"
            icon={Settings2}
            action={() => setModal("settings")}
          />
        </div>
      </header>
      {error && (
        <div role="alert">
          Penyimpanan lokal bermasalah. Sesi mungkin tidak tersimpan.
        </div>
      )}
      <main>
        <section className="playarea" aria-label={status(game)}>
          {player(flipped)}
          <div className="boardrow">
            {analysis && bar && !ended && (
              <div
                className={"bar" + (flipped ? " reverse" : "")}
                aria-label={"Evaluasi " + label}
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
          </div>
          {player(!flipped)}
        </section>
        <aside>
          <section className="engine">
            <div className="row">
              <h1>
                <ChartNoAxesColumn />
                Analisis
              </h1>
              <button
                role="switch"
                aria-label="Analisis Stockfish"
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
                      ? "Kedalaman " + score.depth
                      : result?.failed
                        ? "Terhenti"
                        : "Menganalisis…"}
                  </small>
                </div>
                {result?.failed ? (
                  <button className="secondary" onClick={retry}>
                    Coba lagi
                  </button>
                ) : (
                  <div className="line">
                    <b>{label}</b>
                    <span>{score?.line || "Menyiapkan variasi…"}</span>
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
                Riwayat langkah
              </h2>
              <Icon
                label={copied ? "Tersalin" : "Salin PGN"}
                icon={copied ? Check : Copy}
                disabled={!moves.length}
                action={copy}
              />
            </div>
            <History moves={moves} cursor={cursor} onJump={jump} />
            <div className="navigation">
              <Icon
                label="Posisi awal"
                icon={ChevronFirst}
                disabled={!cursor}
                action={() => jump(0)}
              />
              <Icon
                label="Langkah sebelumnya"
                icon={ChevronLeft}
                disabled={!cursor}
                action={() => jump(cursor - 1)}
              />
              <Icon
                label="Langkah berikutnya"
                icon={ChevronRight}
                disabled={cursor === moves.length}
                action={() => jump(cursor + 1)}
              />
              <Icon
                label="Posisi terakhir"
                icon={ChevronLast}
                disabled={cursor === moves.length}
                action={() => jump(moves.length)}
              />
            </div>
          </section>
          <div className="actions">
            <button className="primary" onClick={() => setModal("reset")}>
              <Plus />
              Papan baru
            </button>
            <button
              className="secondary"
              onClick={() => update({ flipped: !flipped })}
            >
              <ArrowDownUp />
              Balik papan
            </button>
          </div>
        </aside>
      </main>
      {modal === "settings" && (
        <Modal title="Pengaturan" close={close}>
          <h3>Tema papan</h3>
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
            Tampilkan bilah evaluasi saat analisis
          </label>
          <p>
            Klik kanan dan seret untuk menggambar panah. Gunakan tombol panah
            dan Enter untuk memindahkan bidak.
          </p>
          <small>
            Stockfish.js 17.1 Lite · <a href="/engine/GPL.txt">GPLv3</a> ·{" "}
            <a href="https://github.com/nmrugg/stockfish.js/tree/602fd7e1a571a2be71f242942db90483731f2a1f">
              Kode sumber
            </a>
          </small>
        </Modal>
      )}
      {modal === "reset" && (
        <Modal title="Mulai papan baru?" close={close}>
          <p>Posisi kembali ke awal dan riwayat langkah sesi ini dihapus.</p>
          <div className="actions">
            <button className="secondary" onClick={close}>
              Batal
            </button>
            <button
              className="primary"
              onClick={() => {
                update({ moves: [], cursor: 0 });
                close();
              }}
            >
              Mulai ulang
            </button>
          </div>
        </Modal>
      )}
      {modal === "copy" && (
        <Modal title="Salin PGN" close={close}>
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
