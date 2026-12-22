import { useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import "./panel.css";

export type ReviewPanelProps = {
  moves: string[];
  scores: number[];
  labels: string[];
  ply: number;
  seek: (ply: number) => void;
  coach: ReactNode;
  marks: number[];
  summary: ReactNode;
  startFen: string;
};

type Tab = "Moves" | "Coach" | "Graph";

function scoreText(score: number) {
  if (Math.abs(score) >= 10000) return score > 0 ? "M+" : "M−";
  const pawns = Math.abs(score) / 100;
  return `${score > 0 ? "+" : score < 0 ? "−" : ""}${pawns.toFixed(1)}`;
}

export function EvalBar({
  score,
  flipped,
}: {
  score: number;
  flipped: boolean;
}) {
  const white = Math.max(
    5,
    Math.min(95, 50 + Math.max(-800, Math.min(800, score)) / 16),
  );
  const lightHeight = white;
  return (
    <div
      className="review-evalbar"
      style={{ justifyContent: flipped ? "flex-start" : "flex-end" }}
      aria-label={`Evaluation ${scoreText(score)}`}
    >
      <span
        className="review-evalbar__light"
        style={{ height: `${lightHeight}%` }}
      />
      <span className="review-evalbar__score">{scoreText(score)}</span>
    </div>
  );
}

export default function ReviewPanel({
  moves,
  scores,
  labels,
  ply,
  seek,
  coach,
  marks,
  summary,
  startFen,
}: ReviewPanelProps) {
  const [tab, setTab] = useState<Tab>("Moves");
  const list = useRef<HTMLDivElement>(null);
  const activeMove = useRef<HTMLButtonElement>(null);
  const graph = useRef<SVGSVGElement>(null);
  const plotted = useMemo(
    () => scores.map((score) => Math.max(-800, Math.min(800, score))),
    [scores],
  );

  useEffect(() => {
    const el = activeMove.current,
      box = list.current;
    if (el && box)
      box.scrollTop +=
        el.getBoundingClientRect().top -
        box.getBoundingClientRect().top -
        box.clientHeight / 2 +
        el.offsetHeight / 2;
  }, [ply, tab]);

  const points = plotted
    .map((score, index) => {
      const x = plotted.length < 2 ? 0 : (index / (plotted.length - 1)) * 100;
      const y = 50 - score / 16;
      return `${x},${Math.max(0, Math.min(100, y))}`;
    })
    .join(" ");

  function seekGraph(event: MouseEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(
      0,
      Math.min(1, (event.clientX - bounds.left) / bounds.width),
    );
    seek(Math.round(fraction * Math.max(0, scores.length - 1)));
  }

  return (
    <section
      className="review-panel"
      data-start-fen={startFen}
      aria-label="Game review"
    >
      <nav className="review-tabs" aria-label="Review sections">
        {(["Moves", "Coach", "Graph"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={tab === item ? "is-active" : ""}
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
        <span className="review-tabs__count">{moves.length} plies</span>
      </nav>

      {tab === "Moves" && (
        <div className="review-moves" ref={list}>
          {moves.map((move, index) => {
            const movePly = index + 1;
            const label = labels[index];
            const half = index + Number(startFen.split(" ")[1] === "b");
            const marked = marks.includes(movePly);
            return (
              <button
                key={`${index}-${move}`}
                type="button"
                ref={ply === movePly ? activeMove : null}
                className={`review-move ${ply === movePly ? "is-current" : ""} ${marked ? "is-marked" : ""}`}
                onClick={() => seek(movePly)}
                aria-current={ply === movePly ? "step" : undefined}
              >
                <span className="review-move__number">
                  {Math.floor(half / 2) + Number(startFen.split(" ")[5])}
                  {half % 2 ? "…" : "."}
                </span>
                <span className="review-move__san">{move}</span>
                {label && (
                  <span
                    className={`review-tag review-tag--${label.toLowerCase()}`}
                  >
                    {label}
                  </span>
                )}
                {marked && (
                  <span className="review-mark" aria-label="Critical moment">
                    ●
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {tab === "Coach" && (
        <div key={ply} className="review-coach">
          {coach}
        </div>
      )}

      {tab === "Graph" && (
        <div className="review-graph-panel">
          <div className="review-graph-head">
            <span>Evaluation</span>
            <strong>
              {scoreText(scores[Math.min(ply, scores.length - 1)] ?? 0)}
            </strong>
            <span>White POV</span>
          </div>
          <div className="review-graph-wrap">
            <div className="review-graph-side">
              <span>White</span>
              <span>Even</span>
              <span>Black</span>
            </div>
            <svg
              ref={graph}
              className="review-graph"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label="Evaluation by move. Select a point to jump to that position."
              onClick={seekGraph}
            >
              <rect
                x="0"
                y="0"
                width="100"
                height="50"
                className="review-graph__white"
              />
              <rect
                x="0"
                y="50"
                width="100"
                height="50"
                className="review-graph__black"
              />
              <line
                x1="0"
                y1="50"
                x2="100"
                y2="50"
                className="review-graph__mid"
              />
              {marks.map((mark) => (
                <line
                  key={mark}
                  x1={`${scores.length < 2 ? 0 : (mark / (scores.length - 1)) * 100}`}
                  y1="0"
                  x2={`${scores.length < 2 ? 0 : (mark / (scores.length - 1)) * 100}`}
                  y2="100"
                  className="review-graph__mark"
                />
              ))}
              {points && (
                <polyline points={points} className="review-graph__line" />
              )}
              <line
                x1={`${scores.length < 2 ? 0 : (Math.min(ply, scores.length - 1) / (scores.length - 1)) * 100}`}
                y1="0"
                x2={`${scores.length < 2 ? 0 : (Math.min(ply, scores.length - 1) / (scores.length - 1)) * 100}`}
                y2="100"
                className="review-graph__cursor"
              />
            </svg>
          </div>
          <div className="review-graph-foot">
            <span>Start</span>
            <span>Move {Math.max(1, Math.ceil(scores.length / 2))}</span>
            <span>Finish</span>
          </div>
          <div className="review-summary">{summary}</div>
        </div>
      )}
    </section>
  );
}
