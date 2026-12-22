import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleDot,
  Dumbbell,
  Puzzle,
} from "lucide-react";
import "./trainhub.css";

export type TrainHubModule = {
  id: string;
  title: string;
  description: string;
  done: number;
  total: number;
  resume: boolean;
  items: { title: string; done: boolean }[];
};

type Props = {
  modules: TrainHubModule[];
  home: () => void;
  start: (id: string, index?: number) => void;
  puzzles?: { open: () => void };
};

export default function TrainHub({ modules, home, start, puzzles }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const done = modules.reduce((sum, module) => sum + module.done, 0);
  const total = modules.reduce((sum, module) => sum + module.total, 0);

  return (
    <main className="train-hub">
      <section className="train-hub__intro">
        <button className="train-hub__back" type="button" onClick={home}>
          <ArrowLeft size={17} /> Home
        </button>
        <div className="train-hub__kicker">
          <Dumbbell size={17} /> TRAINING
        </div>
        <h1>Train your chess</h1>
        <p>
          Build sharper habits with focused practice. Pick up where you left off
          or choose a drill.
        </p>
        <div
          className="train-hub__summary"
          aria-label={`${done} of ${total} drills completed`}
        >
          <div>
            <span>Your progress</span>
            <strong>
              {done}
              <i> / {total} drills</i>
            </strong>
          </div>
          <progress value={done} max={total || 1} />
        </div>
      </section>

      <section className="train-hub__modules" aria-label="Training modules">
        {modules.map((module, index) => {
          const complete = module.total > 0 && module.done >= module.total;
          const isExpanded = expanded === module.id;
          return (
            <article
              className={`train-module${isExpanded ? " is-expanded" : ""}`}
              key={module.id}
            >
              <div className="train-module__top">
                <span className="train-module__number" aria-hidden="true">
                  {complete ? (
                    <Check size={17} />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <div className="train-module__copy">
                  <h2>{module.title}</h2>
                  <p>{module.description}</p>
                </div>
                <span
                  className="train-module__count"
                  aria-label={`${module.done} of ${module.total} drills completed`}
                >
                  {module.done}
                  <i> / {module.total}</i>
                </span>
              </div>
              <progress
                className="train-module__progress"
                value={Math.min(module.done, module.total)}
                max={module.total || 1}
              />
              <div className="train-module__actions">
                <button
                  className="train-module__start"
                  type="button"
                  onClick={() => start(module.id)}
                >
                  {module.resume ? "Resume" : "Start training"}
                  <ArrowRight size={16} />
                </button>
                {module.items.length > 0 && (
                  <button
                    className="train-module__drills"
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`train-drills-${module.id}`}
                    onClick={() => setExpanded(isExpanded ? null : module.id)}
                  >
                    Drills <ChevronDown size={16} />
                  </button>
                )}
              </div>
              {isExpanded && (
                <ol
                  className="train-module__list"
                  id={`train-drills-${module.id}`}
                >
                  {module.items.map((item, itemIndex) => (
                    <li key={`${item.title}-${itemIndex}`}>
                      <button
                        type="button"
                        onClick={() => start(module.id, itemIndex)}
                      >
                        {item.done ? (
                          <Check size={16} />
                        ) : (
                          <CircleDot size={16} />
                        )}
                        <span>{item.title}</span>
                        <ArrowRight size={15} />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </article>
          );
        })}
        <article className="train-module">
          <h2>Play &amp; improve</h2>
          <a className="train-module__puzzles-btn" href="#play">
            Play against a bot →
          </a>
          <a className="train-module__puzzles-btn" href="#endgame">
            Endgame Lab →
          </a>
        </article>
        <article className="train-module">
          <h2>Game Review</h2>
          <a className="train-module__puzzles-btn" href="#review">
            Review a game →
          </a>
          <a className="train-module__puzzles-btn" href="#review?mode=mistakes">
            Mistake Lab →
          </a>
        </article>
        <article className="train-module">
          <h2>Academy Curriculum</h2>
          <a className="train-module__puzzles-btn" href="#curriculum">
            Open Modules A–J →
          </a>
        </article>
        {puzzles && (
          <article className="train-module" key="tactical-puzzles">
            <div className="train-module__top">
              <span className="train-module__number" aria-hidden="true">
                <Puzzle size={17} />
              </span>
              <div className="train-module__copy">
                <h2>Tactical Puzzles</h2>
                <p>
                  Offline tactical packs, adaptive rating, Survival mode, and
                  weak-theme focus.
                </p>
              </div>
              <span className="train-module__count">Offline</span>
            </div>
            <div className="train-module__actions">
              <button
                className="train-module__puzzles-btn"
                type="button"
                onClick={puzzles.open}
              >
                Open puzzles
                <ArrowRight size={16} />
              </button>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}
