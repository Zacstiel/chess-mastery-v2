import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  Check,
  BookOpen,
  RotateCcw,
  GraduationCap,
} from "lucide-react";
import Board from "./Board";
import Coach from "./Coach";
import { progress } from "./store";
import { replay } from "./game";
import { playSound } from "./audio";
import { notes } from "./notes";
import {
  advance,
  meetsPlan,
  feedback,
  grade,
  initial,
  lessons,
  path,
  prompts,
  resetStep,
  stages,
  type Training,
} from "./training";

const date = (time: number) =>
  new Date(time).toLocaleString("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const goals: Record<string, string> = {
  Learn: "Build a stable center and recognize when to change plans.",
  Guided: "Rebuild the London with your coach.",
  Independent: "Reconstruct the setup from memory.",
  Deviation: "Adapt to early queen pressure.",
  Scenario: "Prepare the central break.",
  Review: "Recall the move from your last session.",
};
export default function TrainingView({
  theme,
  sound,
}: {
  theme: number;
  sound: boolean;
}) {
  const [state, setState] = useState<Training>();
  const [error, setError] = useState(false);
  const [paused, pause] = useState(false);
  useEffect(() => {
    progress.get(initial.lessonId).then(
      (saved) => setState(saved ?? initial),
      () => {
        setState(initial);
        setError(true);
      },
    );
  }, []);
  function save(next: Training) {
    setState(next);
    void progress.put(next).then(
      () => setError(false),
      () => setError(true),
    );
  }
  if (!state) return <p role="status">Loading training…</p>;
  return (
    <>
      {error && (
        <p role="alert">
          Training progress could not be saved. Keep this tab open.
        </p>
      )}
      {paused || state.stage === "Home" || state.stage === "Summary" ? (
        <Home
          t={state}
          save={save}
          paused={paused}
          resume={() => pause(false)}
        />
      ) : (
        <Exercise
          t={state}
          save={save}
          theme={theme}
          sound={sound}
          home={() => pause(true)}
        />
      )}
    </>
  );
}
type Props = { t: Training; save: (next: Training) => void };
function Home({
  t,
  save,
  paused,
  resume,
}: Props & { paused: boolean; resume: () => void }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const score = t.answers.filter(Boolean).length;
  const focus =
    score <= 2
      ? "Center control"
      : score < 5
        ? "Threat recognition"
        : "Middlegame planning";
  const reviews = Object.keys(t.due).sort(
    (a, b) => t.due[a].dueAt - t.due[b].dueAt,
  );
  const ready = reviews.filter((id) => t.due[id].dueAt <= now);
  const last = t.log.slice(t.start);
  const recall = last.filter((a) => a.stage !== "Guided");
  const clean = recall.filter((a) => a.outcome === "clean").length;
  const assisted = recall.filter((a) => a.outcome === "assisted").length;
  const planScore = last.filter(
    (a) => a.stage === "Scenario" && meetsPlan(a.id, a.san),
  ).length;
  const mastered =
    last.filter((a) => a.stage === "Scenario").length === 7 &&
    last
      .filter((a) => a.stage === "Scenario" || a.stage === "Quiz")
      .every(
        (a) => a.outcome === "clean" && (!a.san || meetsPlan(a.id, a.san)),
      );
  const summary = t.stage === "Summary";
  const weak = recall.find((a) => a.outcome !== "clean");
  const nextFocus = weak ? notes[weak.id][0] : null;
  function start(review: boolean) {
    const next = resetStep(t, review ? "Review" : "Learn");
    save({
      ...next,
      queue: review ? ready : [],
      start: t.log.length,
      startedAt: Date.now(),
    });
  }
  return (
    <main className="home">
      <section>
        <div className="kicker">
          <GraduationCap size={20} /> {summary ? "Session complete" : "Home"}
        </div>
        <h1>
          {summary
            ? mastered
              ? "Central break mastered"
              : "Session recap"
            : "Your London System"}
        </h1>
        <p>
          {summary
            ? mastered
              ? "You timed the break and explained the plan without hints."
              : "Review the moments that needed help. Aim to play the plan and explain the timing without hints."
            : score <= 2
              ? "Start with the pawn center. Watch how each piece supports it."
              : score < 5
                ? "Check what Black’s last move changed before you continue the setup."
                : "Your placement answers show strong awareness. Focus on when to open the center."}
        </p>
        {nextFocus && (
          <p>
            <strong>Practice next</strong> · {nextFocus}
          </p>
        )}
        <div className="metrics">
          <div>
            <small>Placement</small>
            <strong>{score} / 5</strong>
          </div>
          <div>
            <small>Training focus</small>
            <strong>{focus}</strong>
          </div>
        </div>
        {recall.length > 0 && (
          <p>
            {clean} independent · {assisted} assisted ·{" "}
            {recall.length - clean - assisted} to revisit
          </p>
        )}
        {summary && last.some((a) => a.stage === "Scenario") && (
          <p>Central plan · {planScore} of 7 decisions matched the goal</p>
        )}
        {reviews.length > 0 && (
          <p>
            {ready.length
              ? ready.length +
                (ready.length === 1 ? " position due" : " positions due")
              : "Next review · " + date(t.due[reviews[0]].dueAt)}
          </p>
        )}
      </section>
      <section className="unit">
        <div className="kicker">
          <BookOpen size={18} /> London System · Unit 1
        </div>
        <h2>Building a Flexible London Setup</h2>
        <ol>
          {stages.map((stage, i) => (
            <li key={stage}>
              <span>{stage}</span>
              {paused && stage === t.stage ? (
                <strong>
                  {t.index + 1} / {path(t).length}
                </strong>
              ) : (last.some((a) => a.stage === stage) &&
                  !(paused && t.stage === stage)) ||
                (stage === "Learn" &&
                  last.some((a) => a.stage === "Guided")) ? (
                <Check size={17} />
              ) : (
                <small>
                  {
                    [
                      "8 moves",
                      "8 moves",
                      "8 moves",
                      "3 moves",
                      "7 moves",
                      "4 questions",
                    ][i]
                  }
                </small>
              )}
            </li>
          ))}
        </ol>
        {paused ? (
          <button className="primary" onClick={resume}>
            Resume {t.stage}
            <ArrowRight size={18} />
          </button>
        ) : (
          <>
            <label className="budget">
              Time goal{" "}
              <select
                value={t.minutes}
                onChange={(e) => {
                  const choice = Number(e.target.value);
                  if (choice) {
                    save({ ...t, minutes: choice });
                    return;
                  }
                  const minutes = Number(
                    window.prompt("Time goal in minutes", String(t.minutes)),
                  );
                  if (Number.isSafeInteger(minutes) && minutes > 0)
                    save({ ...t, minutes });
                }}
              >
                {[5, 10, 15, 30, 45, 60, 90].map((n) => (
                  <option key={n} value={n}>
                    {n} min
                  </option>
                ))}
                {![5, 10, 15, 30, 45, 60, 90].includes(t.minutes) && (
                  <option value={t.minutes}>{t.minutes} min</option>
                )}
                <option value={0}>Custom</option>
              </select>
            </label>
            <button className="primary" onClick={() => start(ready.length > 0)}>
              Start Today's Training
              <ArrowRight size={18} />
            </button>
            {ready.length > 0 && (
              <button className="secondary" onClick={() => start(false)}>
                Practice the full unit
              </button>
            )}
          </>
        )}
      </section>
    </main>
  );
}
function Exercise({
  t,
  save,
  theme,
  sound,
  home,
}: Props & { theme: number; sound: boolean; home: () => void }) {
  const ids = path(t),
    id = ids[t.index],
    lesson = lessons[id],
    note = notes[id];
  const placement = t.stage === "Placement",
    quiz = placement || t.stage === "Quiz",
    learn = t.stage === "Learn";
  const question = prompts[id];
  const played = t.played;
  const kind = played ? grade(id, played) : "";
  const accepted = kind === "Valid Alternative" || kind === "Repertoire move";
  const answered = t.answer !== undefined;
  const complete = quiz ? answered : learn || accepted;
  const locked = quiz || learn || !!played;
  const game = useMemo(() => {
    const g = replay(lesson.moves, lesson.moves.length);
    if (learn || played) g.move(played || lesson.san);
    return g;
  }, [lesson, learn, played]);
  const hints = [
    ...note.slice(5),
    "Look at " + lesson.to + ".",
    "Play " + lesson.san + ". " + note[0],
  ];
  const [before, preview] = useState(false);
  const original = useMemo(
    () => replay(lesson.moves, lesson.moves.length),
    [lesson],
  );
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  function move(from: string, to: string, promotion?: string) {
    if (locked) return false;
    const candidate = game
      .moves({ verbose: true })
      .find((m) => m.from === from && m.to === to && m.promotion === promotion);
    if (!candidate) return false;
    const type = grade(id, candidate.san);
    const missed =
      t.missed || !["Valid Alternative", "Repertoire move"].includes(type);
    save({ ...t, played: candidate.san, missed });
    if (sound) playSound(candidate.san);
    return true;
  }
  function next() {
    preview(false);
    save(advance(t, Date.now()));
    window.scrollTo(0, 0);
  }
  const last = t.index === ids.length - 1;
  const nextLabel = last
    ? placement
      ? "View my plan"
      : t.stage === "Quiz" || t.stage === "Review"
        ? "View recap"
        : "Start " + stages[stages.findIndex((s) => s === t.stage) + 1]
    : "Continue";
  return (
    <main className="lesson">
      <section className="playarea">
        <div className="lessonhead">
          {placement ? (
            <span>Skill placement</span>
          ) : (
            <button onClick={home}>
              <ArrowLeft size={16} />
              Home
            </button>
          )}
          <span>{placement ? "London System" : "London System · Unit 1"}</span>
        </div>
        <div className="boardrow">
          <Board
            game={before ? original : game}
            flipped={false}
            theme={theme}
            onMove={move}
            locked={locked}
            cue={!played && t.hint === 4 ? lesson.to : undefined}
          />
          <div className="files" aria-hidden="true">
            {Array.from("abcdefgh", (f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        </div>
        <div className="lessonfoot">
          <span>{learn ? lesson.san : played || "White to move"}</span>
          {learn ? (
            <button onClick={() => preview(!before)}>
              <RotateCcw size={15} />
              {before ? "Show move" : "Before move"}
            </button>
          ) : (
            !placement && (
              <span>
                {Math.max(0, Math.floor((now - t.startedAt) / 60000))} /{" "}
                {t.minutes} min
              </span>
            )
          )}
        </div>
      </section>
      <section className={"lessonpanel" + (played ? " responded" : "")}>
        <div className="row">
          <span className="kicker">{t.stage}</span>
          <small>
            {t.index + 1} of {ids.length}
          </small>
        </div>
        <progress value={t.index + 1} max={ids.length} />
        <div className="lessonbody" key={id + t.stage}>
          {quiz ? (
            <>
              <h1>{question[0]}</h1>
              <div className={answered ? "answers answered" : "answers"}>
                {question.slice(1, 4).map((answer, index) => (
                  <button
                    key={answer}
                    disabled={answered}
                    className={
                      answered && index === question[4]
                        ? "right"
                        : t.answer === index
                          ? "wrong"
                          : ""
                    }
                    onClick={() => save({ ...t, answer: index })}
                  >
                    {answer}
                  </button>
                ))}
              </div>
              {answered && (
                <p role="status">
                  <strong>
                    {t.answer === question[4]
                      ? "Correct. "
                      : "Take another look. "}
                  </strong>
                  {question[5]}
                </p>
              )}
            </>
          ) : (
            <>
              <h1>
                {t.stage === "Scenario"
                  ? "Preparing the Central Break"
                  : t.stage === "Deviation"
                    ? "Early queen pressure"
                    : learn
                      ? "Building a Flexible London Setup"
                      : goals[t.stage]}
              </h1>
              {learn ? (
                <Coach
                  note={note}
                  san={String(lesson.moves.length / 2 + 1) + ". " + lesson.san}
                />
              ) : played ? (
                <div role="status">
                  <h2>
                    {played} · {kind}
                  </h2>
                  {kind === "Repertoire move" ? (
                    <Coach note={note} san="Coach" />
                  ) : (
                    <>
                      <p>{feedback(id, played)}</p>
                      <p>
                        {accepted
                          ? "Credit earned. Return to the model move " +
                            lesson.san +
                            " in the model line."
                          : note[1]}
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <>
                  {t.stage === "Scenario" && (
                    <p>
                      {t.index === 0
                        ? "Both kings are safe. Black attacks d4. Improve a piece before breaking in the center."
                        : "Black played " +
                          lesson.moves.at(-1) +
                          ". Reassess the center and check for threats."}
                    </p>
                  )}
                  {t.stage === "Deviation" && (
                    <p>
                      Black played {lesson.moves.at(-1)}. What needs your
                      attention?
                    </p>
                  )}
                  {t.stage === "Guided" && (
                    <p>
                      {note[0]} {note[1]}
                    </p>
                  )}
                  {t.stage === "Independent" && (
                    <p>
                      Play White’s next move. Check Black’s last reply before
                      you decide.
                    </p>
                  )}
                  {t.stage === "Review" && (
                    <p>Which move fits the plan in this position?</p>
                  )}
                  {t.hint > 0 && (
                    <p role="status" className="cue">
                      <strong>Hint {t.hint} of 5</strong>
                      <br />
                      {hints[t.hint - 1]}
                    </p>
                  )}
                </>
              )}
            </>
          )}
        </div>
        <div className="bottom">
          {complete ? (
            <button className="primary" onClick={next}>
              {nextLabel}
              <ArrowRight size={18} />
            </button>
          ) : (
            !quiz && (
              <button
                className="secondary"
                disabled={!played && t.hint === 5}
                onClick={() =>
                  save(
                    played ? { ...t, played: "" } : { ...t, hint: t.hint + 1 },
                  )
                }
              >
                {played ? (
                  <>
                    <RotateCcw size={18} />
                    Try again
                  </>
                ) : (
                  <>
                    <Lightbulb size={18} />
                    {t.hint ? "Next hint" : "Get a hint"}
                  </>
                )}
              </button>
            )
          )}
        </div>
      </section>
    </main>
  );
}
