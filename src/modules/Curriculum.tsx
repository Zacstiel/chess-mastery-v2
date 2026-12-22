import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  GraduationCap,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import Board from "../Board";
import { playSound } from "../audio";
import type { Outcome } from "../schedule";
import CatalogUI from "./CatalogUI";
import {
  EMPTY_SIGNALS,
  evaluateModuleAccess,
  MODULE_BY_CODE,
  MODULES,
} from "./catalog";
import {
  applyLessonStage,
  bestMoveSquares,
  evaluateCurriculumMove,
  replayPosition,
} from "./engine";
import { loadCurriculumModule } from "./loader";
import { loadCurriculumState, saveCurriculumOutcome } from "./store";
import type {
  CurriculumExercise,
  CurriculumLesson,
  CurriculumModuleData,
  CurriculumProgress,
  CurriculumStage,
  ExistingMasterySignals,
  ModuleCode,
} from "./types";
import "./curriculum.css";

type Props = {
  theme: number;
  sound: boolean;
};

type Step = "overview" | "demo" | "guided" | "independent" | "transfer";
const STEPS: { id: Step; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "demo", label: "Demo" },
  { id: "guided", label: "Guided" },
  { id: "independent", label: "Independent" },
  { id: "transfer", label: "Transfer" },
];

type ExerciseState = {
  solved: boolean;
  hintLevel: 0 | 1 | 2 | 3;
  usedHint: boolean;
  hadMistake: boolean;
  playedMoves: string[];
  feedback: { tone: "success" | "error" | "hint"; text: string } | null;
  refutation?: { bad: string; reply: string; why: string };
  showingRefutation: boolean;
};

const freshExercise = (): ExerciseState => ({
  solved: false,
  hintLevel: 0,
  usedHint: false,
  hadMistake: false,
  playedMoves: [],
  feedback: null,
  refutation: undefined,
  showingRefutation: false,
});

function parseModuleParam(): {
  code: ModuleCode | null;
  testOut: boolean;
  review: boolean;
  lessonId: string | null;
} {
  const query = location.hash.includes("?")
    ? location.hash.slice(location.hash.indexOf("?") + 1)
    : "";
  const params = new URLSearchParams(query);
  const raw = params.get("module")?.toUpperCase();
  const code =
    raw && raw in MODULE_BY_CODE ? (raw as ModuleCode) : null;
  const lessonId = params.get("lesson")?.toUpperCase() || null;
  return {
    code,
    testOut: params.get("testout") === "1",
    review: params.get("review") === "1",
    lessonId,
  };
}

export default function Curriculum({ theme, sound }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<CurriculumProgress[]>([]);
  const [signals, setSignals] = useState<ExistingMasterySignals>(EMPTY_SIGNALS);

  const [activeCode, setActiveCode] = useState<ModuleCode | null>(
    () => parseModuleParam().code,
  );
  const [testOutMode, setTestOutMode] = useState<boolean>(
    () => parseModuleParam().testOut,
  );
  const [reviewMode, setReviewMode] = useState<boolean>(
    () => parseModuleParam().review,
  );
  const [targetLessonId, setTargetLessonId] = useState<string | null>(
    () => parseModuleParam().lessonId,
  );
  const [moduleData, setModuleData] = useState<CurriculumModuleData | null>(null);
  const [moduleLoading, setModuleLoading] = useState(false);

  const [lessonIndex, setLessonIndex] = useState(0);
  const [step, setStep] = useState<Step>("overview");
  const [demoPly, setDemoPly] = useState(0);
  const [exState, setExState] = useState<ExerciseState>(freshExercise);

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeCode]);

  const reloadLocal = useCallback(async () => {
    try {
      const data = await loadCurriculumState();
      setProgress(data.progress);
      setSignals(data.signals);
      setError(null);
    } catch {
      setError("Could not read saved curriculum progress from local storage.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadLocal();
  }, [reloadLocal]);

  useEffect(() => {
    if (!activeCode) {
      setModuleData(null);
      return;
    }
    let cancelled = false;
    setModuleLoading(true);
    setError(null);
    loadCurriculumModule(activeCode)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError("This curriculum module is not available yet.");
          setModuleData(null);
          return;
        }
        setModuleData(data);
        const byId = new Map(progress.map((p) => [p.id, p]));
        const explicitIdx = targetLessonId
          ? data.lessons.findIndex((l) => l.id === targetLessonId)
          : -1;
        const dueIdx = reviewMode
          ? data.lessons.findIndex((l) => {
              const card = byId.get(l.id);
              return card ? card.dueAt <= Date.now() : false;
            })
          : -1;
        const firstIncomplete = data.lessons.findIndex(
          (l) => !byId.get(l.id)?.completed,
        );
        const chosenIdx =
          explicitIdx >= 0
            ? explicitIdx
            : dueIdx >= 0
              ? dueIdx
              : firstIncomplete >= 0
                ? firstIncomplete
                : 0;
        setLessonIndex(chosenIdx);
        setStep(testOutMode || reviewMode ? "transfer" : "overview");
        setDemoPly(0);
        setExState(freshExercise());
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load this module. Connect once to cache it offline.");
        }
      })
      .finally(() => {
        if (!cancelled) setModuleLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCode, testOutMode, reviewMode, targetLessonId]);

  const access = useMemo(
    () => evaluateModuleAccess(progress, signals),
    [progress, signals],
  );

  const progressById = useMemo(
    () => new Map(progress.map((p) => [p.id, p])),
    [progress],
  );

  const readyCount = MODULES.filter((m) => m.status === "ready").length;
  const completedModules = MODULES.filter(
    (m) => m.status === "ready" && access[m.code].completed,
  ).length;
  const dueTotal = MODULES.reduce((sum, m) => sum + access[m.code].dueCount, 0);

  const activeLesson: CurriculumLesson | null =
    moduleData?.lessons[lessonIndex] ?? null;

  const currentExercise: CurriculumExercise | null =
    activeLesson &&
    (step === "guided" || step === "independent" || step === "transfer")
      ? activeLesson[step]
      : null;

  const boardGame = useMemo(() => {
    if (!activeLesson) return null;
    try {
      if (step === "demo" || step === "overview") {
        return replayPosition(
          activeLesson.demo.fen,
          activeLesson.demo.moves,
          step === "demo" ? demoPly : 0,
        );
      }
      if (currentExercise) {
        return replayPosition(currentExercise.fen, exState.playedMoves);
      }
      return null;
    } catch {
      return null;
    }
  }, [activeLesson, currentExercise, demoPly, exState.playedMoves, step]);

  const flipped = useMemo(() => {
    if (!activeLesson) return false;
    const baseFen =
      currentExercise?.fen ?? activeLesson.demo.fen;
    try {
      return new Chess(baseFen).turn() === "b";
    } catch {
      return false;
    }
  }, [activeLesson, currentExercise]);

  const selectLesson = (idx: number, nextStep: Step = testOutMode ? "transfer" : "overview") => {
    clearTimers();
    setLessonIndex(idx);
    setStep(nextStep);
    setDemoPly(0);
    setExState(freshExercise());
  };

  const goToStep = (nextStep: Step) => {
    clearTimers();
    setStep(nextStep);
    if (nextStep === "demo") setDemoPly(0);
    setExState(freshExercise());
  };

  const persistStage = useCallback(
    async (lesson: CurriculumLesson, stage: CurriculumStage, outcome: Outcome) => {
      const prev = progressById.get(lesson.id);
      const { progress: next, attempt } = applyLessonStage(
        prev,
        lesson,
        stage,
        outcome,
        Date.now(),
        { testOut: testOutMode },
      );
      setProgress((rows) => {
        const filtered = rows.filter((r) => r.id !== next.id);
        return [...filtered, next];
      });
      try {
        await saveCurriculumOutcome(next, attempt);
      } catch {
        setError("Could not save lesson progress. Check device storage.");
      }
    },
    [progressById, testOutMode],
  );

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!activeLesson || !currentExercise || exState.solved || exState.showingRefutation) {
        return false;
      }
      if (step !== "guided" && step !== "independent" && step !== "transfer") {
        return false;
      }
      const result = evaluateCurriculumMove(currentExercise.fen, currentExercise, {
        from,
        to,
        promotion,
      });
      if (result.status === "illegal") return false;

      const stageToRecord: CurriculumStage =
        reviewMode && step === "transfer" ? "review" : step;

      if (result.status === "mate" || result.status === "correct") {
        if (sound) playSound(result.san);
        const outcome: Outcome =
          exState.hadMistake
            ? "failed"
            : exState.usedHint
              ? "assisted"
              : "clean";
        void persistStage(activeLesson, stageToRecord, outcome);
        setExState((prev) => ({
          ...prev,
          solved: true,
          playedMoves: [result.san],
          refutation: undefined,
          feedback: {
            tone: "success",
            text:
              result.status === "mate"
                ? `Checkmate! ${result.san} finishes the position.`
                : result.isBest
                  ? `${result.san} is best.`
                  : `${result.san} is a valid solution.`,
          },
        }));
        return true;
      }

      if (!exState.hadMistake && step !== "guided") {
        void persistStage(activeLesson, stageToRecord, "failed");
      }

      if (result.status === "mistake") {
        setExState((prev) => ({
          ...prev,
          hadMistake: true,
          refutation: result.reply
            ? { bad: result.san, reply: result.reply, why: result.why }
            : undefined,
          feedback: {
            tone: "error",
            text: `${result.san}: ${result.why}`,
          },
        }));
        return false;
      }

      setExState((prev) => ({
        ...prev,
        hadMistake: true,
        refutation: undefined,
        feedback: {
          tone: "error",
          text: `${result.san} misses the key idea. Re-check checks, captures, and threats, or use a hint.`,
        },
      }));
      return false;
    },
    [activeLesson, currentExercise, exState, persistStage, reviewMode, sound, step],
  );

  const handleHint = () => {
    if (!currentExercise || exState.solved) return;
    const nextLevel = Math.min(3, exState.hintLevel + 1) as 1 | 2 | 3;
    setExState((prev) => ({
      ...prev,
      hintLevel: nextLevel,
      usedHint: true,
      feedback: {
        tone: "hint",
        text: currentExercise.hints[nextLevel - 1],
      },
    }));
  };

  const handleShowRefutation = () => {
    if (!currentExercise || !exState.refutation) return;
    clearTimers();
    const { bad, reply } = exState.refutation;
    setExState((prev) => ({
      ...prev,
      showingRefutation: true,
      playedMoves: [bad],
    }));
    if (sound) playSound(bad);
    const id = window.setTimeout(() => {
      setExState((prev) => ({
        ...prev,
        playedMoves: [bad, reply],
      }));
      if (sound) playSound(reply);
      const resetId = window.setTimeout(() => {
        setExState((prev) => ({
          ...prev,
          showingRefutation: false,
          playedMoves: [],
        }));
      }, 1200);
      timersRef.current.push(resetId);
    }, 550);
    timersRef.current.push(id);
  };

  const handleShowSolution = () => {
    if (!activeLesson || !currentExercise || exState.solved) return;
    if ((step === "independent" || step === "transfer") && !exState.hadMistake) {
      void persistStage(activeLesson, step, "failed");
    }
    if (sound) playSound(currentExercise.best);
    setExState((prev) => ({
      ...prev,
      solved: true,
      hadMistake: true,
      playedMoves: [currentExercise.best],
      refutation: undefined,
      feedback: {
        tone: "hint",
        text: `Best move: ${currentExercise.best}.`,
      },
    }));
  };

  const handleAdvance = () => {
    if (!moduleData || !activeLesson) return;
    if (step === "overview") return goToStep("demo");
    if (step === "demo") return goToStep("guided");
    if (step === "guided") return goToStep("independent");
    if (step === "independent") return goToStep("transfer");
    // Finished transfer -> advance to next lesson or return to hub
    if (reviewMode) {
      setActiveCode(null);
      setTestOutMode(false);
      setReviewMode(false);
      setTargetLessonId(null);
      location.hash = "#curriculum";
      return;
    }
    if (lessonIndex + 1 < moduleData.lessons.length) {
      selectLesson(lessonIndex + 1, testOutMode ? "transfer" : "overview");
    } else {
      setActiveCode(null);
      setTestOutMode(false);
      setReviewMode(false);
      setTargetLessonId(null);
      location.hash = "#curriculum";
    }
  };

  const openModule = (code: ModuleCode, testOut = false) => {
    const due = !testOut && access[code].dueCount > 0;
    setTestOutMode(testOut);
    setReviewMode(due);
    setTargetLessonId(null);
    setActiveCode(code);
    location.hash =
      "#curriculum?module=" +
      code +
      (testOut ? "&testout=1" : due ? "&review=1" : "");
  };

  const backToHub = () => {
    clearTimers();
    setActiveCode(null);
    setTestOutMode(false);
    setReviewMode(false);
    setTargetLessonId(null);
    location.hash = "#curriculum";
  };

  const bestSquares = useMemo(() => {
    if (!currentExercise) return null;
    return bestMoveSquares(currentExercise.fen, currentExercise.best);
  }, [currentExercise]);

  // Spoiler-free guidance: Guided shows piece square only; Independent/Transfer only highlight piece square on Hint level 3.
  const cueSquare =
    currentExercise &&
    !exState.solved &&
    !exState.showingRefutation &&
    bestSquares &&
    (step === "guided" || exState.hintLevel >= 3)
      ? bestSquares.from
      : undefined;

  const sideToMove =
    boardGame?.turn() === "b" ? "Black to move" : "White to move";

  return (
    <main className="curr-page">
      <div className="curr-topbar">
        <button
          className="curr-back"
          type="button"
          onClick={() => {
            if (activeCode) backToHub();
            else location.hash = "#train";
          }}
        >
          <ArrowLeft size={17} /> {activeCode ? "All modules" : "Train"}
        </button>
      </div>

      <header className="curr-head">
        <div>
          <p className="curr-kicker">
            <GraduationCap size={15} />{" "}
            {activeCode
              ? `Module ${activeCode}${testOutMode ? " · Test out" : reviewMode ? " · Review" : ""}`
              : "Complete Academy · Modules A–J"}
          </p>
          <h1>
            {activeCode ? MODULE_BY_CODE[activeCode].title : "Chess Curriculum"}
          </h1>
        </div>
        {!activeCode && (
          <div className="curr-stats" aria-label="Curriculum progress">
            <div className="curr-stat">
              <span>Completed</span>
              <strong>
                {completedModules} / {readyCount}
              </strong>
            </div>
            <div className="curr-stat">
              <span>Due reviews</span>
              <strong>{dueTotal}</strong>
            </div>
          </div>
        )}
      </header>

      {error && (
        <div className="curr-alert" role="alert">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p className="curr-status" role="status">
          Loading curriculum…
        </p>
      ) : !activeCode ? (
        <CatalogUI
          modules={MODULES}
          access={access}
          onOpenModule={openModule}
        />
      ) : moduleLoading ? (
        <p className="curr-status" role="status">
          Loading Module {activeCode}…
        </p>
      ) : moduleData && activeLesson && boardGame ? (
        <>
          <div className="curr-lesson-bar" role="tablist" aria-label="Module lessons">
            {moduleData.lessons.map((lesson, idx) => {
              const done = Boolean(progressById.get(lesson.id)?.completed);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === lessonIndex}
                  className={`curr-lesson-tab${idx === lessonIndex ? " is-active" : ""}${done ? " is-done" : ""}`}
                  onClick={() => selectLesson(idx)}
                >
                  {lesson.id} · {lesson.title}
                </button>
              );
            })}
          </div>

          {!testOutMode && (
            <nav className="curr-stepper" aria-label="Lesson stages">
              {STEPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`curr-step${step === item.id ? " is-active" : ""}`}
                  aria-current={step === item.id ? "step" : undefined}
                  onClick={() => goToStep(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          <section className="curr-workspace" aria-label={activeLesson.title}>
            <div className="curr-board-col">
              <Board
                key={`${activeLesson.id}-${step}`}
                game={boardGame}
                flipped={flipped}
                theme={theme}
                locked={
                  step === "overview" ||
                  step === "demo" ||
                  exState.solved ||
                  exState.showingRefutation
                }
                cue={cueSquare}
                onMove={handleMove}
              />
            </div>

            <aside className="curr-side">
              {step === "overview" && (
                <>
                  <div className="curr-turn">
                    <strong>{activeLesson.title}</strong>
                    <span className="curr-objective">{activeLesson.objective}</span>
                  </div>
                  <p className="curr-copy">{activeLesson.explanation}</p>
                  <div className="curr-actions">
                    <button
                      type="button"
                      className="curr-btn curr-btn--primary"
                      onClick={() => goToStep("demo")}
                    >
                      Interactive demo <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      className="curr-btn curr-btn--secondary"
                      onClick={() => goToStep("transfer")}
                    >
                      Skip to Transfer test
                    </button>
                  </div>
                </>
              )}

              {step === "demo" && (
                <>
                  <div className="curr-turn">
                    <strong>Interactive demo</strong>
                    <span className="curr-objective">
                      Step {demoPly} of {activeLesson.demo.moves.length}
                    </span>
                  </div>
                  <p className="curr-copy">{activeLesson.demo.note}</p>
                  <div className="curr-demo-controls">
                    <button
                      type="button"
                      className="curr-btn curr-btn--secondary"
                      disabled={demoPly === 0}
                      onClick={() => setDemoPly((p) => Math.max(0, p - 1))}
                    >
                      <ChevronLeft size={16} /> Back
                    </button>
                    <button
                      type="button"
                      className="curr-btn curr-btn--secondary"
                      disabled={demoPly >= activeLesson.demo.moves.length}
                      onClick={() => {
                        const next = Math.min(
                          activeLesson.demo.moves.length,
                          demoPly + 1,
                        );
                        setDemoPly(next);
                        if (sound && activeLesson.demo.moves[next - 1]) {
                          playSound(activeLesson.demo.moves[next - 1]);
                        }
                      }}
                    >
                      Step <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="curr-actions">
                    <button
                      type="button"
                      className="curr-btn curr-btn--primary"
                      onClick={() => goToStep("guided")}
                    >
                      Start Guided practice <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}

              {currentExercise && (
                <>
                  <div className="curr-turn">
                    <strong>
                      {testOutMode
                        ? "Test out · Transfer check"
                        : step === "guided"
                          ? "Guided practice"
                          : step === "independent"
                            ? "Independent recall"
                            : "Transfer test (unseen)"}
                    </strong>
                    <span className="curr-objective">
                      {exState.solved ? "Solved" : sideToMove}
                    </span>
                  </div>
                  <p className="curr-prompt">{currentExercise.prompt}</p>

                  {exState.feedback && (
                    <div
                      className={`curr-feedback is-${exState.feedback.tone}`}
                      role={exState.feedback.tone === "error" ? "alert" : "status"}
                    >
                      {exState.feedback.text}
                    </div>
                  )}

                  {exState.solved && (
                    <p className="curr-explanation">
                      {currentExercise.explanation}
                    </p>
                  )}

                  <div className="curr-actions">
                    {!exState.solved ? (
                      <>
                        <button
                          type="button"
                          className="curr-btn curr-btn--secondary"
                          disabled={exState.hintLevel >= 3 || exState.showingRefutation}
                          onClick={handleHint}
                        >
                          <Lightbulb size={16} />
                          {exState.hintLevel === 0
                            ? "Hint"
                            : exState.hintLevel < 3
                              ? `Hint (${exState.hintLevel}/3)`
                              : "All hints shown"}
                        </button>
                        {exState.refutation && (
                          <button
                            type="button"
                            className="curr-btn curr-btn--secondary"
                            disabled={exState.showingRefutation}
                            onClick={handleShowRefutation}
                          >
                            <RotateCcw size={16} /> Show refutation
                          </button>
                        )}
                        {exState.hadMistake && (
                          <button
                            type="button"
                            className="curr-btn curr-btn--secondary"
                            disabled={exState.showingRefutation}
                            onClick={handleShowSolution}
                          >
                            <Eye size={16} /> Show best move
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        className="curr-btn curr-btn--primary"
                        onClick={handleAdvance}
                      >
                        {step === "transfer"
                          ? lessonIndex + 1 < moduleData.lessons.length
                            ? "Next lesson"
                            : "Finish module"
                          : step === "guided"
                            ? "Continue to Independent"
                            : "Continue to Transfer"}
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </aside>
          </section>
        </>
      ) : null}
    </main>
  );
}
