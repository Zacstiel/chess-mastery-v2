import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, Dumbbell } from "lucide-react";
import "./play.css";

type Props = {
  board: ReactNode;
  fen: string;
  white: boolean;
  player: string;
  bot: string;
  playerTime: string;
  botTime: string;
  turn: boolean;
  moves: string[];
  status: string;
  actions: ReactNode;
  feedback: ReactNode;
};

export default function Panel({
  board,
  fen,
  white,
  player,
  bot,
  playerTime,
  botTime,
  turn,
  moves,
  status,
  actions,
  feedback,
}: Props) {
  const list = useRef<HTMLElement>(null);
  const fields = fen.split(" ");
  const start = (Number(fields[5]) - 1) * 2 + Number(fields[1] === "b");
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [moves.length]);
  return (
    <main className="play-panel">
      <section className="play-panel__board">
        <a className="play-panel__train" href="#train">
          <ArrowLeft size={15} /> Train
        </a>
        <div className={`play-panel__opponent${!turn ? " is-active" : ""}`}>
          <span
            className={
              "play-panel__piece play-panel__piece--" +
              (white ? "dark" : "light")
            }
          />
          <strong>{bot}</strong>
          <time>{botTime}</time>
        </div>
        <div className="play-panel__board-wrap">{board}</div>
        <div className={`play-panel__opponent${turn ? " is-active" : ""}`}>
          <span
            className={
              "play-panel__piece play-panel__piece--" +
              (white ? "light" : "dark")
            }
          />
          <strong>{player}</strong>
          <time>{playerTime}</time>
        </div>
      </section>
      <aside className="play-panel__side">
        <div className="play-panel__heading">
          <span className="play-panel__eyebrow">
            <Dumbbell size={15} /> SPARRING
          </span>
          <span className="play-panel__status">{status}</span>
        </div>
        <section ref={list} className="play-panel__moves" aria-label="Moves">
          <h2>Moves</h2>
          {moves.length ? (
            <ol>
              {moves.map((move, index) => (
                <li key={`${index}-${move}`}>
                  <span>
                    {Math.floor((start + index) / 2) + 1}
                    {(start + index) % 2 ? "…" : "."}
                  </span>
                  <strong>{move}</strong>
                </li>
              ))}
            </ol>
          ) : (
            <p>Your moves will appear here.</p>
          )}
        </section>
        <div className="play-panel__feedback">{feedback}</div>
        <div className="play-panel__actions">{actions}</div>
      </aside>
    </main>
  );
}
