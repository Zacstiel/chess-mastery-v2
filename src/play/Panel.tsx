import type { ReactNode } from "react";
import { ArrowLeft, Dumbbell } from "lucide-react";
import "./play.css";

type Props = {
  board: ReactNode;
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
  return (
    <main className="play-panel">
      <section className="play-panel__board">
        <a className="play-panel__train" href="#train">
          <ArrowLeft size={15} /> Train
        </a>
        <div className={`play-panel__opponent${!turn ? " is-active" : ""}`}>
          <span className="play-panel__piece play-panel__piece--dark" />
          <strong>{bot}</strong>
          <time>{botTime}</time>
        </div>
        <div className="play-panel__board-wrap">{board}</div>
        <div className={`play-panel__opponent${turn ? " is-active" : ""}`}>
          <span className="play-panel__piece play-panel__piece--light" />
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
        <section className="play-panel__moves" aria-label="Moves">
          <h2>Moves</h2>
          {moves.length ? (
            <ol>
              {moves.map((move, index) => (
                <li key={`${index}-${move}`}>
                  <span>
                    {Math.floor(index / 2) + 1}
                    {index % 2 ? "…" : "."}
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
