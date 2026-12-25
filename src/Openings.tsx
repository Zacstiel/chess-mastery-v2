import { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, Check, ChevronRight, Circle } from "lucide-react";
import "./openings.css";

export type OpeningUnit = {
  id: string;
  course: string;
  chapter: string;
  title: string;
  side: "w" | "b";
  number: number;
  done: number;
  total: number;
  objective: string;
};
type Props = {
  units: OpeningUnit[];
  active: string;
  onSelect: (id: string) => void;
  home: () => void;
};

export default function Openings({ units, active, onSelect, home }: Props) {
  const [side, setSide] = useState<"w" | "b">(
    () => units.find((unit) => unit.id === active)?.side ?? "w",
  );
  const visible = units.filter((unit) => unit.side === side);
  const groups = useMemo(() => {
    const result: {
      course: string;
      chapters: { name: string; units: OpeningUnit[] }[];
    }[] = [];
    for (const unit of visible) {
      let course = result.find((item) => item.course === unit.course);
      if (!course) {
        course = { course: unit.course, chapters: [] };
        result.push(course);
      }
      let chapter = course.chapters.find((item) => item.name === unit.chapter);
      if (!chapter) {
        chapter = { name: unit.chapter, units: [] };
        course.chapters.push(chapter);
      }
      chapter.units.push(unit);
    }
    return result;
  }, [visible]);
  const done = visible.reduce((sum, unit) => sum + unit.done, 0);
  const total = visible.reduce((sum, unit) => sum + unit.total, 0);
  return (
    <main className="openings-page">
      <section className="openings-intro">
        <button type="button" className="openings-back" onClick={home}>
          <ArrowLeft size={17} /> Home
        </button>
        <div className="openings-kicker">
          <BookOpen size={18} /> OPENING ACADEMY
        </div>
        <h1>Build your repertoire</h1>
        <a className="it-link" href="#italian">Try Italian Game →</a>
        <p>
          Learn the ideas behind each move, then make them your own at the
          board.
        </p>
        <div
          className="openings-summary"
          aria-label={`${done} of ${total} steps completed`}
        >
          <div className="openings-summary-line">
            <span>Your progress</span>
            <strong>
              {done} <i>/ {total} steps</i>
            </strong>
          </div>
          <progress value={total ? done : 0} max={total || 1} />
        </div>
        <div className="openings-tabs" role="tablist" aria-label="Choose side">
          <button
            type="button"
            role="tab"
            aria-selected={side === "w"}
            onClick={() => setSide("w")}
          >
            White
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={side === "b"}
            onClick={() => setSide("b")}
          >
            Black
          </button>
        </div>
      </section>
      <section
        className="openings-courses"
        aria-label={`${side === "w" ? "White" : "Black"} opening courses`}
      >
        {groups.length ? (
          groups.map((course) => (
            <article className="opening-course" key={course.course}>
              <div className="opening-course-head">
                <div>
                  <span className="opening-label">
                    {side === "w" ? "WHITE REPERTOIRE" : "BLACK REPERTOIRE"}
                  </span>
                  <h2>{course.course}</h2>
                </div>
                {(() => {
                  const count = course.chapters.reduce(
                    (n, c) => n + c.units.length,
                    0,
                  );
                  return (
                    <span className="opening-course-count">
                      {count} {count === 1 ? "unit" : "units"}
                    </span>
                  );
                })()}
              </div>
              {course.chapters.map((chapter) => (
                <section className="opening-chapter" key={chapter.name}>
                  <h3>{chapter.name}</h3>
                  <ol>
                    {chapter.units.map((unit) => {
                      const selected = unit.id === active;
                      const complete =
                        unit.total > 0 && unit.done >= unit.total;
                      return (
                        <li key={unit.id}>
                          <button
                            type="button"
                            className={`opening-unit${selected ? " is-active" : ""}`}
                            aria-current={selected ? "step" : undefined}
                            onClick={() => onSelect(unit.id)}
                          >
                            <span className="opening-unit-number">
                              {complete ? (
                                <Check size={16} />
                              ) : (
                                <span>
                                  {String(unit.number).padStart(2, "0")}
                                </span>
                              )}
                            </span>
                            <span className="opening-unit-copy">
                              <strong>{unit.title}</strong>
                              <small>{unit.objective}</small>
                            </span>
                            <span className="opening-unit-progress">
                              {unit.done}
                              <span> / {unit.total}</span>
                            </span>
                            <ChevronRight
                              className="opening-chevron"
                              size={18}
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </article>
          ))
        ) : (
          <div className="openings-empty">
            <Circle size={20} />
            <p>No courses are available for this side yet.</p>
          </div>
        )}
      </section>
    </main>
  );
}
