import Welcome from "./Welcome";
import { retention as endingRetention } from "./schedule";
import TrainHub from "./TrainHub";
import { lazy, Suspense } from "react";
const Italian = lazy(() => import("./italian/Italian"));
const DrillView = lazy(() => import("./DrillView"));
const PuzzlesView = lazy(() => import("./PuzzlesView"));
import { beginDrill, drillIndex, drills, hub, loadDrillModule } from "./drills";
import { riskProfile } from "./blunder";
import { loadLesson, loadUnit } from "./content";
import Details from "./Details";
import {
  daily,
  breakdown,
  curriculumDailyCue,
  puzzleFocus,
  reviews,
  startSession,
  type CurriculumDailyCue,
} from "./director";
import { loadCurriculumState } from "./modules/store";
import type { PuzzleMode } from "./puzzleTypes";
import Unit, { completed } from "./Unit";
import Openings from "./Openings";
import { activeUnit, unitFor, units, firstUnit } from "./academy";
import { curriculum } from "./curriculum";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  BookOpen,
  RotateCcw,
  GraduationCap,
} from "lucide-react";
import Board from "./Board";
import Coach from "./Coach";
import { db, loadTraining, commitTraining } from "./store";
import { replay } from "./game";
import { playSound } from "./audio";
import { notes } from "./notes";
import {
  advance,
  switchUnit,
  park,
  resetStep,
  openStage,
  meetsPlan,
  feedback,
  grade,
  initial,
  lessons,
  path,
  prompts,
  migrate,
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
  Transfer: "Apply the idea in a new position.",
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
  const latestRef = useRef<Training | undefined>(undefined);
  const blocked = useRef(false);
  const [error, setError] = useState(false);
  const [loadErr, setLoadErr] = useState(false);
  const [loadAttempt, retryLoad] = useState(0);
  const [, bump] = useState(0);

  function returnHome(current: Training) {
    history.replaceState(null, "", "#training");
    if (current.welcome) save({ ...current, welcome: false });
    else if (current.stage === "Placement") save(resetStep(current, "Home"));
    else if (!["Home", "Summary"].includes(current.stage)) save(park(current));
    else setState(current);
  }
  useEffect(() => {
    loadTraining(
      { ...initial, stage: "Home", welcome: true, unitPending: true },
      migrate,
    ).then(
      (loaded) => {
        if (location.hash === "#home") {
          latestRef.current = loaded;
          returnHome(loaded);
          return;
        }
        if (loaded.welcome && location.hash) {
          latestRef.current = loaded;
          save({ ...loaded, welcome: false });
          return;
        }
        latestRef.current = loaded;
        setState(loaded);
      },
      () => {
        const fallback = migrate(initial, Date.now());
        latestRef.current = fallback;
        setState(fallback);
        setError(true);
      },
    );
  }, []);
  function save(next: Training) {
    if (blocked.current) return;
    const base = latestRef.current?.revision ?? next.revision ?? 0;
    const snapshot = { ...next, revision: base + 1 };
    latestRef.current = snapshot;
    setState(snapshot);
    void commitTraining(snapshot, () => !blocked.current).then(
      () => setError(false),
      () => {
        blocked.current = true;
        setError(true);
      },
    );
  }
  const parsePuzzleHash = () => {
    const hash = location.hash;
    if (!hash.startsWith("#puzzles")) return null;
    const query = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
    const params = new URLSearchParams(query);
    const rawMode = params.get("mode");
    const mode: PuzzleMode =
      rawMode === "weak" ||
      rawMode === "survival" ||
      rawMode === "theme" ||
      rawMode === "adaptive"
        ? rawMode
        : "adaptive";
    return { mode, theme: params.get("theme") };
  };
  const [italian, showItalian] = useState(
    location.hash.split("?")[0] === "#italian",
  );
  const [train, setTrain] = useState(location.hash === "#train");
  const [catalog, setCatalog] = useState(location.hash === "#openings");
  const [puzzleRoute, setPuzzleRoute] = useState(parsePuzzleHash);
  useEffect(() => {
    const change = () => {
      const current = latestRef.current;
      if (current && location.hash === "#home") returnHome(current);
      else if (current?.welcome && location.hash)
        save({ ...current, welcome: false });
      showItalian(location.hash.split("?")[0] === "#italian");
      setTrain(location.hash === "#train");
      setCatalog(location.hash === "#openings");
      setPuzzleRoute(parsePuzzleHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const activeId =
    state && !["Home", "Summary"].includes(state.stage)
      ? path(state)[state.index]
      : undefined;
  const needDrill = Boolean(
    state?.stage === "Trainer" && activeId && !drills[activeId],
  );
  const needLesson = Boolean(
    state &&
    !["Home", "Summary", "Trainer"].includes(state.stage) &&
    activeId &&
    !lessons[activeId],
  );
  const missingSummaryUnits = state
    ? state.stage === "Summary"
      ? [
          ...new Set(
            state.log
              .slice(state.start)
              .filter(
                (a) =>
                  !a.solo &&
                  (a.sessionStart ?? state.start) === state.start &&
                  a.stage === "Scenario" &&
                  !lessons[a.id],
              )
              .map((a) => unitFor(a.id).id),
          ),
        ].join(",")
      : ""
    : "";
  useEffect(() => {
    if (!state) return;
    let cancelled = false;
    setLoadErr(false);
    const jobs: Promise<unknown>[] = [];
    if (needDrill && activeId) {
      jobs.push(loadDrillModule(drillIndex[activeId].module));
    } else if (needLesson && activeId) {
      jobs.push(loadLesson(activeId));
    } else if (missingSummaryUnits) {
      for (const unitId of missingSummaryUnits.split(",")) {
        jobs.push(loadUnit(unitId));
      }
    }
    if (!jobs.length) return;
    Promise.all(jobs).then(
      () => {
        if (!cancelled) bump((n) => n + 1);
      },
      () => {
        if (!cancelled) setLoadErr(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [
    state,
    activeId,
    needDrill,
    needLesson,
    missingSummaryUnits,
    loadAttempt,
  ]);

  if (!state) return <p role="status">Loading training…</p>;
  if (state.welcome && !location.hash)
    return (
      <Welcome
        check={() => save({ ...resetStep(state, "Placement"), welcome: false })}
        skip={() => save({ ...state, welcome: false })}
        play={() => {
          save({ ...state, welcome: false });
          location.hash = "#play";
        }}
      />
    );
  const leaveStep = () =>
    state.stage === "Placement"
      ? resetStep(state, "Home")
      : ["Home", "Summary"].includes(state.stage)
        ? state
        : park(state);
  const waitingForData =
    !train && !catalog && !puzzleRoute && (needDrill || needLesson);
  return (
    <>
      {error && (
        <p role="alert">
          Progress could not be saved.{" "}
          <button onClick={() => location.reload()}>
            Reload saved session
          </button>
        </p>
      )}
      {italian && error ? null : italian ? (
        <Italian t={state} save={save} theme={theme} sound={sound} />
      ) : puzzleRoute ? (
        <Suspense fallback={<p role="status">Loading puzzles…</p>}>
          <PuzzlesView
            training={state}
            theme={theme}
            sound={sound}
            initialMode={puzzleRoute.mode}
            initialTheme={puzzleRoute.theme}
            back={() => {
              location.hash = "#train";
            }}
          />
        </Suspense>
      ) : train ? (
        <TrainHub
          modules={hub(state)}
          puzzles={{
            open: () => {
              location.hash = "#puzzles";
            },
          }}
          home={() => {
            location.hash = "";
          }}
          start={(id, n) => {
            save(beginDrill(leaveStep(), id, n));
            location.hash = "";
          }}
        />
      ) : catalog ? (
        <Openings
          active={state.unitPending ? "" : activeUnit(state).id}
          home={() => {
            location.hash = "";
          }}
          units={Object.values(units).map((unit) => ({
            ...unit,
            done: stages.reduce(
              (sum, stage) => sum + completed(state.log, stage, unit.id),
              0,
            ),
            total: stages.reduce(
              (sum, stage) =>
                sum + path({ ...initial, stage, unitId: unit.id }).length,
              0,
            ),
          }))}
          onSelect={(id) => {
            save(switchUnit(leaveStep(), id));
            location.hash = "";
          }}
        />
      ) : waitingForData ? (
        loadErr ? (
          <div role="alert">
            <p>Could not load training data.</p>
            <button
              className="secondary"
              onClick={() => retryLoad((n) => n + 1)}
            >
              Retry
            </button>
          </div>
        ) : (
          <p role="status">Loading lesson data…</p>
        )
      ) : state.stage === "Home" || state.stage === "Summary" ? (
        <Home
          t={state}
          save={save}
          paused={!!state.daily}
          resume={() => save({ ...state, ...state.daily, daily: undefined })}
        />
      ) : state.stage === "Trainer" ? (
        <Suspense fallback={<p role="status">Loading drill…</p>}>
          <DrillView
            key={state.stage + state.index}
            t={state}
            save={save}
            theme={theme}
            sound={sound}
          />
        </Suspense>
      ) : (
        <Exercise
          key={state.stage + state.index}
          t={state}
          save={save}
          theme={theme}
          sound={sound}
          home={() => save(leaveStep())}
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
  const unit = activeUnit(t);
  const score = t.answers.filter(Boolean).length;
  const cards = reviews(t, now);
  const ready = cards.filter((c) => c.dueAt <= now);
  const pilot = t.italian;
  const italianDue = pilot
    ? Object.values(pilot.cards).filter((c) => c.dueAt <= now).length +
      ready.filter((c) => c.task.id.startsWith("italian-m")).length
    : 0;
  const pilotFirst =
    !paused &&
    !!pilot &&
    (pilot.i < pilot.until || italianDue > 0) &&
    !!t.unitPending;
  const pilotLabel =
    pilot && pilot.i < pilot.until
      ? "Resume Italian Game"
      : italianDue
        ? "Italian Game · " + italianDue + " due"
        : "Italian Game";
  const [personal, personalize] = useState({
    due: 0,
    patterns: {} as Record<string, number>,
  });
  useEffect(() => {
    let active = true;
    db.mistakeCards
      .toArray()
      .then((cards) => {
        const patterns: Record<string, number> = {};
        for (const c of cards)
          if (!c.memory || c.dueAt <= now)
            patterns[c.motif] = (patterns[c.motif] ?? 0) + 1;
        if (active)
          personalize({
            due: cards.filter((c) => c.dueAt <= now).length,
            patterns,
          });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [now]);
  const [endings, setEndings] = useState<ReturnType<typeof breakdown>>([]);
  useEffect(() => {
    let active = true;
    Promise.all([
      db.endgameProgress.toArray(),
      db.endgameAttempts.orderBy("at").reverse().limit(100).toArray(),
    ])
      .then(([cards, trials]) => {
        if (!active || !cards.length) return;
        const memories = cards.flatMap((c) => endingRetention(c, now) ?? []);
        const assisted = trials.filter((a) => a.outcome === "assisted").length;
        setEndings([
          {
            name: "Endgame technique",
            mastery:
              (100 * cards.filter((c) => c.days.length >= 2).length) / 16,
            confidence: Math.min(100, trials.length * 10),
            independent:
              trials.filter((a) => a.outcome === "clean").length + " clean",
            assisted: assisted + " assisted",
            transfer: "—",
            seconds: null,
            retention: memories.length
              ? (100 * memories.reduce((a, b) => a + b, 0)) / memories.length
              : null,
            failures: trials.slice(0, 3).filter((a) => a.outcome === "failed")
              .length,
            next: Math.min(...cards.map((c) => c.dueAt)),
          },
        ]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [now]);
  const [currCue, setCurrCue] = useState<CurriculumDailyCue | null>(null);
  useEffect(() => {
    let active = true;
    loadCurriculumState()
      .then(({ progress, signals }) => {
        if (active) setCurrCue(curriculumDailyCue(progress, signals, now));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [now]);
  const today = daily(t, now, personal.patterns);
  const endingFirst =
    !!endings.length &&
    (endings[0].next ?? Infinity) <= now &&
    !ready.length &&
    !paused &&
    !personal.due;
  const labFirst = !!personal.due && !ready.length && !paused;
  const curriculumFirst =
    !!currCue?.dueCount &&
    !ready.length &&
    !paused &&
    !personal.due &&
    !endingFirst;
  useEffect(() => {
    if (location.hash === "#continue-training") {
      history.replaceState(null, "", location.pathname + location.search);
      if (t.unitPending && !ready.length) {
        location.hash = currCue?.href || "#curriculum";
        return;
      }
      save(startSession(t, today.tasks, Date.now()));
    }
  }, []);
  const last = t.log
    .slice(t.start)
    .filter((a) => !a.solo && (a.sessionStart ?? t.start) === t.start);
  const recall = last.filter(
    (a) => !a.firstTransfer && a.stage !== "Learn" && a.stage !== "Guided",
  );
  const clean = recall.filter((a) => a.outcome === "clean").length;
  const assisted = recall.filter((a) => a.outcome === "assisted").length;
  const planScore = last.filter(
    (a) => a.stage === "Scenario" && meetsPlan(a.id, a.san),
  ).length;
  const mastered =
    last.filter((a) => a.stage === "Scenario").length ===
      unit.scenario.length &&
    last.filter((a) => a.stage === "Quiz" && unit.quiz.includes(a.id))
      .length === unit.quiz.length &&
    last
      .filter(
        (a) =>
          a.stage === "Scenario" ||
          (a.stage === "Quiz" && unit.quiz.includes(a.id)),
      )
      .every(
        (a) => a.outcome === "clean" && (!a.san || meetsPlan(a.id, a.san)),
      );
  const summary = t.stage === "Summary";
  function begin() {
    if (pilotFirst) {
      location.hash = "#italian?daily";
      return;
    }
    if (endingFirst) {
      location.hash = "#endgame?daily";
      return;
    }
    if (labFirst) {
      location.hash = "#review?mode=mistakes&daily=1";
      return;
    }
    if (curriculumFirst && currCue) {
      location.hash = currCue.href;
      return;
    }
    if (t.unitPending && !ready.length) {
      location.hash = "#italian?daily";
      return;
    }
    save(startSession(t, today.tasks, Date.now()));
  }
  return (
    <main className="home">
      <section>
        <div className="kicker">
          <GraduationCap size={20} />
          {summary ? "Session complete" : "Home"}
          {t.answers.length === 5 ? " · Placement" : ""}
          {t.answers.length === 5 ? (
            <span>{score} / 5</span>
          ) : (
            <button
              className="check-link"
              disabled={paused}
              onClick={() =>
                save({
                  ...resetStep(t, "Placement", t.answers.length),
                  manual: false,
                  tasks: undefined,
                })
              }
            >
              {t.answers.length ? "Resume check" : "Not assessed · Start check"}
            </button>
          )}
          <a className="train-link" href="#train">
            Train <ArrowRight size={15} />
          </a>
        </div>
        <h1>
          {summary
            ? mastered
              ? unit.id === firstUnit
                ? "Central break mastered"
                : "Scenario mastered"
              : "Session recap"
            : t.unitPending
              ? "Your training"
              : unit.course}
        </h1>
        <p>
          {pilotFirst
            ? "Your Italian practice is ready."
            : paused
              ? "Pick up where you left off."
              : labFirst
                ? "Retry a mistake from your games first."
                : endingFirst
                  ? "Review an endgame from your practice."
                  : curriculumFirst && currCue?.reason
                    ? currCue.reason
                    : t.unitPending && !ready.length
                      ? "Play White and learn when to open the center."
                      : today.reason}
        </p>
        {summary && recall.length > 0 && (
          <small>
            {clean} independent · {assisted} assisted ·{" "}
            {recall.length - clean - assisted} to revisit
          </small>
        )}
        {summary && last.some((a) => a.stage === "Scenario") && (
          <small>
            Scenario · {planScore} of {unit.scenario.length} decisions
          </small>
        )}
        {cards.length > 0 && (
          <small>
            {ready.length
              ? ready.length +
                (ready.length === 1 ? " position due" : " positions due")
              : "Next review · " + date(cards[0].dueAt)}
          </small>
        )}
        <Details
          reviews={cards}
          skills={[...breakdown(t, now), ...endings]}
          patterns={riskProfile(t, drillIndex, personal.patterns)}
          weakPuzzleFocus={
            puzzleFocus(t, undefined, undefined, personal.patterns) ?? undefined
          }
          onOpenWeakPuzzles={(theme) => {
            location.hash =
              "#puzzles?mode=weak&theme=" + encodeURIComponent(theme);
          }}
          curriculum={currCue ?? undefined}
          onOpenCurriculum={(href) => {
            location.hash = href;
          }}
          plan={t.plan!}
          onPlan={(days, goal) =>
            save({ ...t, plan: { days, goal, started: Date.now() } })
          }
          onReview={() =>
            save(
              startSession(
                t,
                ready.map((c) => c.task),
                Date.now(),
                "review",
              ),
            )
          }
        />
      </section>
      {t.unitPending && !paused ? (
        <section className="unit first-unit">
          <span className="kicker">Today's practice</span>
          <h2>
            {pilotFirst
              ? pilotLabel
              : labFirst
                ? "Mistake Lab"
                : endingFirst
                  ? "Endgame Lab"
                  : curriculumFirst
                    ? currCue?.nextTitle
                    : "Italian Game"}
          </h2>
          <button className="primary" onClick={begin}>
            Start Today's Training <ArrowRight size={18} />
          </button>
          <a className="academy-link" href="#openings">
            Choose an opening <ArrowRight size={15} />
          </a>
        </section>
      ) : (
        <section className="unit">
          <div className="kicker">
            <BookOpen size={18} />
            {unit.side === "w" ? "White" : "Black"} · Unit {unit.number}
            <a className="academy-link" href="#openings">
              Openings <ArrowRight size={15} />
            </a>
          </div>
          <h2>{unit.title}</h2>
          <a className="it-link" href="#italian?daily">
            {t.italian ? pilotLabel : "Try Italian Game"} →
          </a>
          <Unit
            unitId={unit.id}
            log={t.log}
            active={t.daily?.stage}
            onSelect={(stage) => save(openStage(t, stage, Date.now()))}
          />
          {paused ? (
            <>
              <button className="primary" onClick={resume}>
                Resume {t.daily?.stage}
                <ArrowRight size={18} />
              </button>
              <button
                className="secondary"
                onClick={() => save({ ...t, daily: undefined })}
              >
                {t.daily?.origin === "review"
                  ? "Dismiss paused review"
                  : "Dismiss paused session"}
              </button>
            </>
          ) : (
            <BudgetControl
              minutes={t.minutes}
              onChange={(minutes) => save({ ...t, minutes })}
              onStart={begin}
            />
          )}
        </section>
      )}
    </main>
  );
}
function BudgetControl({
  minutes,
  onChange,
  onStart,
}: {
  minutes: number;
  onChange: (value: number) => void;
  onStart: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState(String(minutes));
  const [budgetErr, setBudgetErr] = useState("");

  function applyCustom() {
    const value = Number(custom);
    if (!Number.isSafeInteger(value) || value < 1 || value > 240) {
      setBudgetErr("Enter a whole number from 1 to 240.");
      return;
    }
    setBudgetErr("");
    setEditing(false);
    onChange(value);
  }

  return (
    <>
      <label className="budget">
        Time goal{" "}
        <select
          value={editing ? 0 : minutes}
          onChange={(e) => {
            const choice = Number(e.target.value);
            if (choice) {
              setEditing(false);
              setBudgetErr("");
              onChange(choice);
              return;
            }
            setCustom(String(minutes));
            setBudgetErr("");
            setEditing(true);
          }}
        >
          {[5, 10, 15, 30, 45, 60, 90].map((n) => (
            <option key={n} value={n}>
              {n} min
            </option>
          ))}
          {![5, 10, 15, 30, 45, 60, 90].includes(minutes) && (
            <option value={minutes}>{minutes} min</option>
          )}
          <option value={0}>Custom</option>
        </select>
      </label>
      {editing && (
        <div className="custom-budget">
          <input
            type="number"
            min={1}
            max={240}
            inputMode="numeric"
            aria-label="Custom time goal in minutes"
            value={custom}
            autoFocus
            onChange={(e) => {
              setCustom(e.target.value);
              setBudgetErr("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") applyCustom();
              if (e.key === "Escape") {
                setEditing(false);
                setBudgetErr("");
              }
            }}
          />
          <button type="button" className="budget-apply" onClick={applyCustom}>
            Apply
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setBudgetErr("");
            }}
          >
            Cancel
          </button>
          {budgetErr && (
            <p role="alert" className="budget-error">
              {budgetErr}
            </p>
          )}
        </div>
      )}
      <button className="primary" onClick={onStart}>
        Start Today's Training
        <ArrowRight size={18} />
      </button>
    </>
  );
}
function Exercise({
  t,
  save,
  theme,
  sound,
  home,
}: Props & { theme: number; sound: boolean; home: () => void }) {
  const activeSince = useRef(performance.now());
  const elapsed = useRef(0);
  useEffect(() => {
    function visibility() {
      if (document.hidden)
        elapsed.current += performance.now() - activeSince.current;
      else activeSince.current = performance.now();
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  function responseTime() {
    return (
      t.seconds ??
      Math.round(
        (elapsed.current + performance.now() - activeSince.current) / 100,
      ) / 10
    );
  }
  const ids = path(t),
    id = ids[t.index],
    lesson = lessons[id],
    note = notes[id];
  const placement = t.stage === "Placement",
    quiz = placement || t.stage === "Quiz",
    learn = t.stage === "Learn";
  const unit = unitFor(id);
  const black = unit.side === "b";
  const me = black ? "Black" : "White";
  const opponent = black ? "White" : "Black";
  const question = prompts[id];
  const played = t.played;
  const kind = played ? grade(id, played) : "";
  const accepted = kind === "Valid Alternative" || kind === "Repertoire move";
  const answered = t.answer !== undefined;
  const complete = quiz ? answered : learn ? played === lesson.san : accepted;
  const locked = quiz || !!played;
  const game = useMemo(() => {
    const g = replay(lesson.moves, lesson.moves.length);
    if (played) g.move(played);
    return g;
  }, [lesson, played]);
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
  const [refutation, setRefutation] = useState(false);
  useEffect(() => {
    setRefutation(false);
  }, [played, id, t.stage]);
  const replySan = played ? lesson.choices[played]?.reply : undefined;
  const canRefute = Boolean(
    played && (kind === "Mistake" || kind === "Blunder") && replySan,
  );
  const shownBoard = useMemo(() => {
    if (before) return original;
    if (canRefute && refutation && replySan) {
      const g = replay(lesson.moves, lesson.moves.length);
      g.move(played);
      g.move(replySan);
      return g;
    }
    return game;
  }, [before, original, canRefute, refutation, replySan, lesson, played, game]);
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
    save({ ...t, played: candidate.san, missed, seconds: responseTime() });
    if (sound) playSound(candidate.san);
    return true;
  }
  function next() {
    preview(false);
    setRefutation(false);
    save(advance(t, Date.now()));
    window.scrollTo(0, 0);
  }
  const last = t.index === ids.length - 1;
  const nextLabel =
    last && t.tasks
      ? "View recap"
      : last && t.manual
        ? "Back to Home"
        : last
          ? placement
            ? "View my plan"
            : t.stage === "Quiz" || t.stage === "Review"
              ? "View recap"
              : "Start " + stages[stages.findIndex((s) => s === t.stage) + 1]
          : "Continue";
  return (
    <main className={placement ? "lesson placement" : "lesson"}>
      <section className="playarea">
        <div className="lessonhead">
          {placement ? (
            <button onClick={home}>
              <ArrowLeft size={16} />
              Skip to Home
            </button>
          ) : (
            <button onClick={home}>
              <ArrowLeft size={16} />
              Home
            </button>
          )}
          <span>
            {placement
              ? "Skill placement"
              : unit.course + " · Unit " + unit.number}
          </span>
        </div>
        <div className="boardrow">
          <Board
            key={t.stage + id}
            game={shownBoard}
            flipped={black}
            theme={theme}
            onMove={move}
            locked={locked}
            guide={learn && !played ? lesson : undefined}
            cue={!played && t.hint === 4 ? lesson.to : undefined}
          />
          <div className="files" aria-hidden="true">
            {Array.from(black ? "hgfedcba" : "abcdefgh", (f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        </div>
        <div className="lessonfoot">
          <span>{learn ? lesson.san : played || me + " to move"}</span>
          {learn && complete ? (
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
            {t.tasks && t.origin !== "review" ? "Session " : ""}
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
                    onClick={() =>
                      save({ ...t, answer: index, seconds: responseTime() })
                    }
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
                {unit.id !== firstUnit
                  ? learn
                    ? unit.title
                    : t.stage === "Scenario"
                      ? unit.chapter
                      : t.stage === "Deviation"
                        ? "Adapt to the change"
                        : t.stage === "Guided"
                          ? "Rebuild the setup"
                          : goals[t.stage]
                  : t.stage === "Scenario"
                    ? "Preparing the Central Break"
                    : t.stage === "Deviation"
                      ? "Early queen pressure"
                      : learn
                        ? "Building a Flexible London Setup"
                        : goals[t.stage]}
              </h1>
              {learn && complete ? (
                <Coach
                  note={note}
                  san={
                    String(Math.floor(lesson.moves.length / 2) + 1) +
                    (black ? "... " : ". ") +
                    lesson.san
                  }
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
                        {learn
                          ? "Try the highlighted repertoire move " +
                            lesson.san +
                            " to continue."
                          : accepted
                            ? "Credit earned. Return to the model move " +
                              lesson.san +
                              " in the model line."
                            : note[1]}
                      </p>
                      {canRefute && (
                        <button
                          type="button"
                          className="refutation-btn"
                          aria-pressed={refutation}
                          onClick={() => setRefutation((v) => !v)}
                        >
                          {refutation
                            ? "Hide refutation"
                            : "Show refutation (" + replySan + ")"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <>
                  {learn && (
                    <p>
                      Play <strong>{lesson.san}</strong> on the board. Follow
                      the arrow from {lesson.from} to {lesson.to}.
                    </p>
                  )}
                  {t.stage === "Scenario" && (
                    <p>
                      {unit.scenario[0] === id && unit.id !== firstUnit
                        ? curriculum[unit.id].plan
                        : id === "s9"
                          ? "Both kings are safe. Black attacks d4. Improve a piece before breaking in the center."
                          : opponent +
                            " played " +
                            lesson.moves.at(-1) +
                            ". Reassess the center and check for threats."}
                    </p>
                  )}
                  {t.stage === "Deviation" && (
                    <p>
                      {opponent} played {lesson.moves.at(-1)}. What needs your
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
                      Play {me}’s next move. Check for threats before you
                      decide.
                    </p>
                  )}
                  {t.stage === "Transfer" && (
                    <p>
                      {opponent} played {lesson.moves.at(-1)}. Find a sound
                      response without relying on the usual move order.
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
            !quiz &&
            (!learn || !!played) && (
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
