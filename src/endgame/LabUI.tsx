import type { ReactNode } from "react";
import "./lab.css";

export type Mode = "Learn" | "Practice" | "Test" | "Review";

export type EndgameItem = {
  title: string;
  group: string;
  goal: string;
  mastered: boolean;
  due: boolean;
  attempts: number;
};

export function catalogProgress(items: EndgameItem[]) {
  return {
    total: items.length,
    mastered: items.filter((item) => item.mastered).length,
    due: items.filter((item) => item.due).length,
    percent: items.length
      ? Math.round(
          (items.filter((item) => item.mastered).length / items.length) * 100,
        )
      : 0,
  };
}

export function Catalog({
  items,
  resume,
  start,
}: {
  items: EndgameItem[];
  resume?: () => void;
  start: (index: number, mode: Mode) => void;
}) {
  const progress = catalogProgress(items);
  const groups = [...new Set(items.map((item) => item.group))];
  return (
    <main className="endgame-lab eg-catalog">
      <header className="eg-heading">
        <div>
          <span className="eg-eyebrow">ENDGAME LAB</span>
          <h1>Make the ending count.</h1>
          <p>
            Build the technique to convert an advantage and save a difficult
            position.
          </p>
        </div>
        {resume && (
          <button className="eg-button eg-primary" onClick={resume}>
            Resume session <span aria-hidden="true">→</span>
          </button>
        )}
      </header>
      <section className="eg-progress" aria-label="Endgame progress">
        <div className="eg-progress-copy">
          <strong>Your progress</strong>
          <span>
            {progress.mastered} of {progress.total} mastered
          </span>
        </div>
        <progress
          max={100}
          value={progress.percent}
          aria-label={`${progress.percent}% mastered`}
        />
        <span className="eg-due-count">{progress.due} due to review</span>
      </section>
      {groups.map((group) => (
        <section className="eg-group" key={group}>
          <div className="eg-group-heading">
            <h2>{group}</h2>
            <span>
              {items.filter((item) => item.group === group).length} positions
            </span>
          </div>
          <div className="eg-cards">
            {items.map(
              (item, index) =>
                item.group === group && (
                  <article className="eg-item" key={`${item.title}-${index}`}>
                    <div className="eg-item-top">
                      <span
                        className={`eg-state${item.mastered ? " is-mastered" : ""}`}
                      >
                        {item.mastered
                          ? "Mastered"
                          : item.due
                            ? "Due today"
                            : item.attempts
                              ? "In progress"
                              : "New"}
                      </span>
                      <span className="eg-attempts">
                        {item.attempts}{" "}
                        {item.attempts === 1 ? "attempt" : "attempts"}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.goal}</p>
                    <div className="eg-modes">
                      {(["Learn", "Practice", "Test"] as const).map((mode) => (
                        <button
                          className="eg-button"
                          key={mode}
                          onClick={() => start(index, mode)}
                        >
                          {mode}
                        </button>
                      ))}
                      {item.due && (
                        <button
                          className="eg-button eg-review"
                          onClick={() => start(index, "Review")}
                        >
                          Review <span aria-hidden="true">↗</span>
                        </button>
                      )}
                    </div>
                  </article>
                ),
            )}
          </div>
        </section>
      ))}
      {!items.length && (
        <p className="eg-empty">Your endgame positions will appear here.</p>
      )}
    </main>
  );
}

export function Arena({
  board,
  title,
  mode,
  goal,
  side,
  used,
  limit,
  status,
  feedback,
  actions,
  back,
}: {
  board: ReactNode;
  title: string;
  mode: Mode;
  goal: string;
  side: string;
  used: number;
  limit: number;
  status: string;
  feedback: ReactNode;
  actions: ReactNode;
  back: () => void;
}) {
  return (
    <main className="endgame-lab eg-arena">
      <header className="eg-arena-header">
        <button className="eg-back" onClick={back}>
          <span aria-hidden="true">←</span> Endgame Lab
        </button>
        <span className="eg-mode">{mode}</span>
        <span className="eg-move-count">
          {used} / {limit} moves
        </span>
      </header>
      <div className="eg-arena-layout">
        <section
          className="eg-board-wrap"
          aria-label={`${title} chess position`}
        >
          {board}
        </section>
        <aside className="eg-coach-panel">
          <div className="eg-coach-title">
            <span className="eg-eyebrow">ENDGAME CHALLENGE</span>
            <h1>{title}</h1>
          </div>
          <div className="eg-goal">
            <span className="eg-label">YOUR GOAL</span>
            <p>{goal}</p>
          </div>
          <div className="eg-turn">
            <span className="eg-turn-dot" />
            <strong>{side} to move</strong>
            <span className="eg-turn-status">{status}</span>
          </div>
          {feedback && <div className="eg-feedback">{feedback}</div>}
          <div className="eg-actions">{actions}</div>
          <div className="eg-progress-note">
            <span>Move budget</span>
            <span>
              {used} of {limit}
            </span>
            <progress max={limit || 1} value={Math.min(used, limit)} />
          </div>
        </aside>
      </div>
    </main>
  );
}
