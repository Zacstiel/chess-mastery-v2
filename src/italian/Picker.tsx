import "./picker.css";

type Line = {
  id: string;
  title: string;
  goal: string;
  depth: "essentials" | "full" | "tactics" | "transfer";
};

type PickerProps = {
  lines: Line[];
  done: string[];
  full: boolean;
  depth: (full: boolean) => void;
  start: (id: string, mode: "Learn" | "Practice" | "Guided" | "Quiz") => void;
  close: () => void;
  puzzle: () => void;
  drill: () => void;
  weak: () => void;
  due: () => void;
  dueCount: number;
  hasWeak: boolean;
};

export default function Picker({
  lines,
  done,
  full,
  depth,
  start,
  close,
  puzzle,
  drill,
  weak,
  due,
  dueCount,
  hasWeak,
}: PickerProps) {
  const learned = new Set(done);
  const core = lines.filter(
    (line) => line.depth === "essentials" || (full && line.depth === "full"),
  );
  const tactics = lines.filter((line) => line.depth === "tactics");
  const transferLine = lines.find((line) => line.depth === "transfer");
  const learnedCoreCount = lines.filter(
    (line) =>
      (line.depth === "essentials" || line.depth === "full") &&
      learned.has(line.id),
  ).length;
  const transferAvailable = learnedCoreCount >= 2;

  const lineCard = (line: Line) => {
    const isLearned = learned.has(line.id);
    return (
      <article
        className={`it-picker__line${isLearned ? " is-learned" : ""}`}
        key={line.id}
      >
        <div className="it-picker__line-copy">
          <div className="it-picker__line-title">
            <h3>{line.title}</h3>
            {isLearned && <span className="it-picker__status">Learned</span>}
          </div>
          <p>{line.goal}</p>
        </div>
        <div className="it-picker__actions">
          {isLearned ? (
            <>
              <button
                className="it-picker__button"
                onClick={() => start(line.id, "Learn")}
              >
                Replay
              </button>
              <button
                className="it-picker__button it-picker__button--primary"
                onClick={() => start(line.id, "Practice")}
              >
                Practice
              </button>
              <button
                className="it-picker__button"
                onClick={() => start(line.id, "Guided")}
              >
                Guided
              </button>
            </>
          ) : (
            <button
              className="it-picker__button it-picker__button--primary"
              onClick={() => start(line.id, "Learn")}
            >
              Learn
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="it-picker" aria-labelledby="it-picker-title">
      <header className="it-picker__header">
        <div>
          <p className="it-picker__eyebrow">Opening course</p>
          <h2 id="it-picker-title">Italian Game</h2>
          <p className="it-picker__intro">
            Play a curated line or explore the optional attack.
          </p>
        </div>
        <button
          className="it-picker__close"
          onClick={close}
          aria-label="Close course picker"
        >
          ×
        </button>
      </header>

      <div className="it-picker__toolbar">
        <div
          className="it-picker__toggle"
          role="group"
          aria-label="Course depth"
        >
          <button
            aria-pressed={!full}
            className={!full ? "is-selected" : ""}
            onClick={() => depth(false)}
          >
            Essentials
          </button>
          <button
            aria-pressed={full}
            className={full ? "is-selected" : ""}
            onClick={() => depth(true)}
          >
            Full Mastery
          </button>
        </div>
        <button
          className="it-picker__utility"
          onClick={(e) =>
            e.currentTarget
              .closest(".it-picker")
              ?.querySelector("section.it-picker__optional")
              ?.scrollIntoView({ block: "start" })
          }
        >
          Ng5 tactics ↓
        </button>
        <div className="it-picker__reviews">
          {dueCount > 0 && (
            <button className="it-picker__utility" onClick={due}>
              Review due <span>{dueCount}</span>
            </button>
          )}
          {hasWeak && (
            <button className="it-picker__utility" onClick={weak}>
              Weak lines
            </button>
          )}
        </div>
      </div>

      <section className="it-picker__section" aria-label="Core course lines">
        <div className="it-picker__section-heading">
          <h2>Core lines</h2>
          <span>
            {core.filter((l) => learned.has(l.id)).length}/{core.length} learned
          </span>
        </div>
        <div className="it-picker__list">{core.map(lineCard)}</div>
      </section>

      {tactics.length > 0 && (
        <section
          className="it-picker__section it-picker__optional"
          aria-label="Tactical lines"
        >
          <div className="it-picker__section-heading">
            <h2>Ng5 & Fried Liver</h2>
            <span>Optional</span>
          </div>
          <p className="it-picker__intro">
            Start from the Two Knights position. Compare Black’s defenses before
            sacrificing on f7.
          </p>
          <div className="it-picker__list">{tactics.map(lineCard)}</div>
          {tactics.some((l) => learned.has(l.id)) && (
            <button className="it-picker__utility" onClick={puzzle}>
              Solve a tactical puzzle
            </button>
          )}
        </section>
      )}

      <footer className="it-picker__footer">
        {learnedCoreCount >= 3 && (
          <button className="it-picker__button" onClick={drill}>
            Mixed drill
          </button>
        )}
        <div className="it-picker__transfer">
          <div>
            <strong>Transfer test</strong>
            <span>
              {transferAvailable
                ? "Apply your core knowledge in unfamiliar positions."
                : "Learn 2 core lines to unlock."}
            </span>
          </div>
          {transferAvailable && transferLine && (
            <button
              className="it-picker__button it-picker__button--primary"
              onClick={() => start(transferLine.id, "Quiz")}
            >
              Quiz
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
