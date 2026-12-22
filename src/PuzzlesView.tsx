import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Heart,
  Lightbulb,
  Package,
  RotateCcw,
  WifiOff,
} from "lucide-react";
import Board from "./Board";
import { playSound } from "./audio";
import { riskProfile } from "./blunder";
import { drillIndex } from "./drills";
import PuzzlePackManager from "./PuzzlePackManager";
import {
  advanceSurvival,
  availableThemesFromPuzzles,
  createPuzzleProfile,
  createSurvivalState,
  evaluatePuzzleMove,
  parseUciMove,
  resolveWeakThemes,
  selectNextPuzzle,
  SURVIVAL_MAX_STRIKES,
  themeLabel,
  updatePuzzleRating,
} from "./puzzles";
import {
  fetchManifest,
  installPuzzlePack,
  loadPuzzleState,
  recordPuzzleAttempt,
  removePuzzlePack,
  savePuzzleProfile,
} from "./puzzleStore";
import type {
  InstalledPuzzlePack,
  PackManifest,
  PuzzleLogEntry,
  PuzzleMode,
  PuzzleOutcome,
  PuzzlePackMeta,
  PuzzleProfile,
  StoredPuzzle,
  SurvivalState,
} from "./puzzleTypes";
import type { Training } from "./training";
import "./puzzles.css";

type Props = {
  training: Training;
  theme: number;
  sound: boolean;
  initialMode?: PuzzleMode;
  initialTheme?: string | null;
  back: () => void;
};

type SolverStatus = "setup" | "playing" | "reply" | "solved" | "failed" | "replaying";

const MODES: { id: PuzzleMode; label: string }[] = [
  { id: "adaptive", label: "Adaptive" },
  { id: "weak", label: "Weak themes" },
  { id: "survival", label: "Survival" },
  { id: "theme", label: "By theme" },
];

export default function PuzzlesView({
  training,
  theme,
  sound,
  initialMode = "adaptive",
  initialTheme = null,
  back,
}: Props) {
  const [view, setView] = useState<"play" | "packs">("play");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [packs, setPacks] = useState<InstalledPuzzlePack[]>([]);
  const [puzzles, setPuzzles] = useState<StoredPuzzle[]>([]);
  const [profile, setProfile] = useState<PuzzleProfile>(() =>
    createPuzzleProfile(training.answers.length===5?training.answers:undefined),
  );
  const [logs, setLogs] = useState<PuzzleLogEntry[]>([]);

  const [manifest, setManifest] = useState<PackManifest | null>(null);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [busyPackId, setBusyPackId] = useState<string | null>(null);
  const [packError, setPackError] = useState<string | null>(null);

  const [mode, setMode] = useState<PuzzleMode>(initialMode);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(initialTheme);
  const [survival, setSurvival] = useState<SurvivalState>(() => createSurvivalState());
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const [activePuzzle, setActivePuzzle] = useState<StoredPuzzle | null>(null);
  const [playedUcis, setPlayedUcis] = useState<string[]>([]);
  const [moveIndex, setMoveIndex] = useState(1);
  const [status, setStatus] = useState<SolverStatus>("setup");
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [usedHint, setUsedHint] = useState(false);
  const [recordedOutcome, setRecordedOutcome] = useState<PuzzleOutcome | null>(null);
  const [ratingDelta, setRatingDelta] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error" | "hint";
    text: string;
  } | null>(null);

  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  // Sync URL query updates (e.g. clicking Weak theme link from Skills dialog)
  useEffect(() => {
    setMode(initialMode);
    if (initialTheme !== undefined) setSelectedTheme(initialTheme);
  }, [initialMode, initialTheme]);

  const blunderPatterns = useMemo(
    () => riskProfile(training, drillIndex),
    [training],
  );
  const availableThemes = useMemo(
    () => availableThemesFromPuzzles(puzzles),
    [puzzles],
  );
  const weakList = useMemo(
    () => resolveWeakThemes(blunderPatterns, profile, availableThemes),
    [blunderPatterns, profile, availableThemes],
  );
  const activeWeak = useMemo(() => {
    if (selectedTheme) {
      const match = weakList.find((w) => w.theme === selectedTheme);
      if (match) return match;
    }
    return weakList[0] ?? null;
  }, [weakList, selectedTheme]);

  const loadCatalog = useCallback(async () => {
    setManifestLoading(true);
    setManifestError(null);
    try {
      const data = await fetchManifest();
      if (mountedRef.current) setManifest(data);
    } catch (err) {
      if (mountedRef.current) {
        setManifestError(
          err instanceof Error ? err.message : "Could not load the puzzle catalog.",
        );
      }
    } finally {
      if (mountedRef.current) setManifestLoading(false);
    }
  }, []);

  const reloadLocal = useCallback(async () => {
    try {
      const data = await loadPuzzleState(training.answers.length===5?training.answers:undefined);
      if (!mountedRef.current) return data;
      setPacks(data.packs);
      setPuzzles(data.puzzles);
      setProfile(data.profile);
      setLogs(data.logs);
      setLoadError(null);
      return data;
    } catch {
      if (mountedRef.current) {
        setLoadError("Could not read saved puzzle packs from local storage.");
      }
      return null;
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [training.answers]);

  useEffect(() => {
    void reloadLocal();
    void loadCatalog();
  }, [reloadLocal, loadCatalog]);

  const startPuzzle = useCallback(
    (puzzle: StoredPuzzle | null) => {
      clearTimers();
      setActivePuzzle(puzzle);
      setHintStep(0);
      setUsedHint(false);
      setRecordedOutcome(null);
      setRatingDelta(null);
      setFeedback(null);
      if (!puzzle) {
        setPlayedUcis([]);
        setStatus("playing");
        return;
      }
      setPlayedUcis([]);
      setMoveIndex(1);
      setStatus("setup");
      schedule(() => {
        const setup = parseUciMove(puzzle.moves[0]);
        if (!setup) {
          setPlayedUcis([]);
          setStatus("playing");
          return;
        }
        const game = new Chess(puzzle.fen);
        const moved = game.move(setup);
        setPlayedUcis(moved ? [puzzle.moves[0]] : []);
        setStatus("playing");
        if (sound && moved) playSound(moved.san);
      }, 280);
    },
    [clearTimers, schedule, sound],
  );

  const pickNext = useCallback(
    (
      sourcePuzzles: StoredPuzzle[],
      sourceProfile: PuzzleProfile,
      sourceLogs: PuzzleLogEntry[],
      targetMode: PuzzleMode,
      targetTheme: string | null,
      survivalState: SurvivalState,
      excludeIds: string[],
    ) => {
      const themes = resolveWeakThemes(
        blunderPatterns,
        sourceProfile,
        availableThemesFromPuzzles(sourcePuzzles),
      ).map((w) => w.theme);
      const next = selectNextPuzzle(sourcePuzzles, sourceProfile, sourceLogs, {
        mode: targetMode,
        theme: targetMode === "theme" ? (targetTheme ?? availableThemesFromPuzzles(sourcePuzzles)[0] ?? null) : targetTheme,
        weakThemes: themes,
        survivalStep: survivalState.step,
        excludeIds:
          targetMode === "survival" ? survivalState.usedIds : excludeIds,
      });
      startPuzzle(next);
      if (next) {
        setRecentIds((prev) => [...prev.slice(-12), next.id]);
      }
    },
    [blunderPatterns, startPuzzle],
  );

  // Pick an initial puzzle once local packs load (or after installing first pack)
  useEffect(() => {
    if (loading || activePuzzle || !puzzles.length) return;
    pickNext(puzzles, profile, logs, mode, selectedTheme, survival, []);
  }, [loading, activePuzzle, puzzles, profile, logs, mode, selectedTheme, survival, pickNext]);

  // If the user removes the pack owning the active puzzle, reset cleanly
  useEffect(() => {
    if (activePuzzle && !puzzles.some((p) => p.id === activePuzzle.id)) {
      startPuzzle(null);
    }
  }, [puzzles, activePuzzle, startPuzzle]);

  const boardGame = useMemo(() => {
    if (!activePuzzle) return null;
    try {
      const game = new Chess(activePuzzle.fen);
      for (const uci of playedUcis) {
        const parsed = parseUciMove(uci);
        if (!parsed) break;
        game.move(parsed);
      }
      return game;
    } catch {
      return null;
    }
  }, [activePuzzle, playedUcis]);

  const flipped = useMemo(() => {
    if (!activePuzzle) return false;
    try {
      return new Chess(activePuzzle.startFen).turn() === "b";
    } catch {
      return false;
    }
  }, [activePuzzle]);

  const persistAttempt = useCallback(
    async (puzzle: StoredPuzzle, outcome: PuzzleOutcome) => {
      if (recordedOutcome !== null) return;
      setRecordedOutcome(outcome);
      const now = Date.now();
      const updated = updatePuzzleRating(profile, puzzle, outcome, now);
      let finalProfile = updated;
      if (mode === "survival") {
        const nextSurvival = advanceSurvival(
          survival,
          outcome !== "failed",
          puzzle.id,
        );
        setSurvival(nextSurvival);
        if (nextSurvival.solved > updated.survivalBest) {
          finalProfile = { ...updated, survivalBest: nextSurvival.solved };
        }
      }
      const delta = finalProfile.rating - profile.rating;
      setRatingDelta(delta);
      setProfile(finalProfile);

      const entry: Omit<PuzzleLogEntry, "id"> = {
        puzzleId: puzzle.id,
        packId: puzzle.packId,
        themes: puzzle.themes,
        outcome,
        ratingBefore: profile.rating,
        ratingAfter: finalProfile.rating,
        puzzleRating: puzzle.rating,
        at: now,
      };
      try {
        const saved = await recordPuzzleAttempt(finalProfile, entry);
        if (mountedRef.current) setLogs((prev) => [...prev.slice(-499), saved]);
      } catch {
        // Keep in-memory state responsive even if IndexedDB write fails
      }
    },
    [mode, profile, recordedOutcome, survival],
  );

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!activePuzzle || status !== "playing" || !boardGame) return false;
      const expectedUci = activePuzzle.moves[moveIndex];
      if (!expectedUci) return false;

      const result = evaluatePuzzleMove(boardGame.fen(), expectedUci, {
        from,
        to,
        promotion,
      });
      if (result.status === "illegal") return false;

      if (result.status === "mate") {
        setPlayedUcis((prev) => [...prev, result.uci]);
        setStatus("solved");
        if (sound) playSound(result.san);
        const outcome: PuzzleOutcome =
          recordedOutcome === "failed"
            ? "failed"
            : usedHint
              ? "assisted"
              : "clean";
        void persistAttempt(activePuzzle, outcome);
        setFeedback({
          tone: "success",
          text: `Checkmate! ${result.san} finishes the puzzle.`,
        });
        return true;
      }

      if (result.status === "correct") {
        setPlayedUcis((prev) => [...prev, result.uci]);
        if (sound) playSound(result.san);
        const nextIdx = moveIndex + 1;
        if (nextIdx >= activePuzzle.moves.length) {
          setStatus("solved");
          const outcome: PuzzleOutcome =
            recordedOutcome === "failed"
              ? "failed"
              : usedHint
                ? "assisted"
                : "clean";
          void persistAttempt(activePuzzle, outcome);
          setFeedback({
            tone: "success",
            text:
              outcome === "assisted"
                ? "Solved with hint."
                : "Solved! Strong calculation.",
          });
        } else {
          setStatus("reply");
          setHintStep(0);
          setFeedback({ tone: "success", text: `${result.san} is best. Keep going.` });
          schedule(() => {
            const replyUci = activePuzzle.moves[nextIdx];
            const reply = parseUciMove(replyUci);
            if (!reply) {
              setStatus("solved");
              return;
            }
            const nextGame = new Chess(result.fen);
            const moved = nextGame.move(reply);
            if (moved) setPlayedUcis((prev) => [...prev, replyUci]);
            setMoveIndex(nextIdx + 1);
            setStatus("playing");
            if (sound && moved) playSound(moved.san);
          }, 380);
        }
        return true;
      }

      // Wrong legal move: keep board at the pre-move position so the player can retry or inspect solution
      if (recordedOutcome === null) {
        void persistAttempt(activePuzzle, "failed");
      }
      setStatus("failed");
      setFeedback({
        tone: "error",
        text: `${result.san} misses the tactic. Try again or inspect the solution.`,
      });
      return false;
    },
    [
      activePuzzle,
      boardGame,
      moveIndex,
      persistAttempt,
      recordedOutcome,
      schedule,
      sound,
      status,
      usedHint,
    ],
  );

  const handleHint = () => {
    if (!activePuzzle || status !== "playing") return;
    setUsedHint(true);
    const nextStep = hintStep === 0 ? 1 : 2;
    setHintStep(nextStep);
    setFeedback({
      tone: "hint",
      text:
        nextStep === 1
          ? activePuzzle.hint
          : "Move the highlighted piece to the target square.",
    });
  };

  const handleShowSolution = () => {
    if (!activePuzzle) return;
    clearTimers();
    if (recordedOutcome === null) {
      void persistAttempt(activePuzzle, "failed");
    }
    setStatus("replaying");
    setHintStep(0);
    setFeedback({ tone: "hint", text: activePuzzle.explanation });
    const game = new Chess(activePuzzle.startFen);
    setPlayedUcis([activePuzzle.moves[0]]);
    activePuzzle.moves.slice(1).forEach((uci, idx) => {
      schedule(() => {
        const parsed = parseUciMove(uci);
        if (!parsed) return;
        const moved = game.move(parsed);
        setPlayedUcis(activePuzzle.moves.slice(0, idx + 2));
        if (sound && moved) playSound(moved.san);
        if (idx === activePuzzle.moves.length - 2) {
          setStatus("failed");
        }
      }, (idx + 1) * 480);
    });
  };

  const handleModeChange = (nextMode: PuzzleMode) => {
    setMode(nextMode);
    if (nextMode !== "theme") {
      setSelectedTheme(null);
    } else if (!selectedTheme && availableThemes.length > 0) {
      setSelectedTheme(availableThemes[0]);
    }
    const freshSurvival =
      nextMode === "survival" ? createSurvivalState() : survival;
    if (nextMode === "survival") setSurvival(freshSurvival);
    if (puzzles.length) {
      pickNext(
        puzzles,
        profile,
        logs,
        nextMode,
        nextMode === "theme" ? (selectedTheme ?? availableThemes[0] ?? null) : null,
        freshSurvival,
        recentIds,
      );
    }
  };

  const handleThemeChange = (nextTheme: string) => {
    setSelectedTheme(nextTheme);
    if (puzzles.length) {
      pickNext(puzzles, profile, logs, "theme", nextTheme, survival, recentIds);
    }
  };

  const handleNext = () => {
    if (!puzzles.length) return;
    if (mode === "survival" && !survival.active) {
      const fresh = createSurvivalState();
      setSurvival(fresh);
      pickNext(puzzles, profile, logs, "survival", null, fresh, []);
      return;
    }
    pickNext(puzzles, profile, logs, mode, selectedTheme, survival, recentIds);
  };

  const handleDownload = async (meta: PuzzlePackMeta, switchToPlay = false) => {
    setBusyPackId(meta.id);
    setPackError(null);
    try {
      await installPuzzlePack(meta);
      const data = await reloadLocal();
      if (data && switchToPlay && data.puzzles.length > 0) {
        setView("play");
      }
      if (data && data.profile.updatedAt === 0) {
        await savePuzzleProfile(data.profile);
      }
    } catch (err) {
      setPackError(
        err instanceof Error
          ? err.message
          : "Could not download this puzzle pack.",
      );
    } finally {
      if (mountedRef.current) setBusyPackId(null);
    }
  };

  const handleRemove = async (packId: string) => {
    setBusyPackId(packId);
    setPackError(null);
    try {
      await removePuzzlePack(packId);
      await reloadLocal();
    } catch {
      setPackError("Could not remove this puzzle pack.");
    } finally {
      if (mountedRef.current) setBusyPackId(null);
    }
  };

  const starterMeta = useMemo(() => {
    if (!manifest?.packs.length) return null;
    return (
      manifest.packs.find((p) => p.id === "starter-fundamentals") ??
      manifest.packs[0]
    );
  }, [manifest]);

  const expectedMove = activePuzzle?.moves[moveIndex]
    ? parseUciMove(activePuzzle.moves[moveIndex])
    : null;
  const cue =
    status === "playing" && hintStep >= 1 && expectedMove
      ? expectedMove.from
      : undefined;
  const guide =
    status === "playing" && hintStep === 2 && expectedMove
      ? { from: expectedMove.from, to: expectedMove.to }
      : undefined;

  const sideToMove =
    boardGame?.turn() === "b" ? "Black to move" : "White to move";
  const survivalEnded = mode === "survival" && !survival.active && (status === "failed" || status === "solved");

  return (
    <main className="puzzles-page">
      <div className="puzzles-topbar">
        <button className="puzzles-back" type="button" onClick={back}>
          <ArrowLeft size={17} /> Train
        </button>
        <div className="puzzles-tabs" role="tablist" aria-label="Puzzles sections">
          <button
            className={`puzzles-tab${view === "play" ? " is-active" : ""}`}
            type="button"
            role="tab"
            aria-selected={view === "play"}
            onClick={() => setView("play")}
          >
            Play
          </button>
          <button
            className={`puzzles-tab${view === "packs" ? " is-active" : ""}`}
            type="button"
            role="tab"
            aria-selected={view === "packs"}
            onClick={() => setView("packs")}
          >
            <Package size={15} /> Packs
          </button>
        </div>
      </div>

      <header className="puzzles-head">
        <h1>Tactical puzzles</h1>
        <div className="puzzles-stats" aria-label="Puzzle statistics">
          <div className="puzzles-stat">
            <span>Local puzzle rating</span>
            <strong>{profile.rating}</strong>
          </div>
          <div className="puzzles-stat">
            <span>Streak</span>
            <strong>{profile.streak}</strong>
          </div>
          <div className="puzzles-stat">
            <span>Survival best</span>
            <strong>{profile.survivalBest}</strong>
          </div>
        </div>
      </header>

      {loadError && (
        <div className="puzzles-alert" role="alert">
          <WifiOff size={16} />
          <span>{loadError}</span>
        </div>
      )}

      {view === "packs" ? (
        <PuzzlePackManager
          manifest={manifest}
          manifestLoading={manifestLoading}
          manifestError={manifestError}
          installed={packs}
          busyPackId={busyPackId}
          error={packError}
          onRetryManifest={() => void loadCatalog()}
          onDownload={(meta) => void handleDownload(meta)}
          onRemove={(packId) => void handleRemove(packId)}
        />
      ) : loading ? (
        <p className="puzzles-status" role="status">
          Loading puzzles…
        </p>
      ) : puzzles.length === 0 ? (
        <section className="puzzles-empty" aria-label="No offline packs installed">
          <h2>Download your first puzzle pack</h2>
          <p>
            Puzzles are saved locally on your device so you can train completely
            offline without slowing down the app.
          </p>
          {(packError || manifestError) && (
            <div className="puzzles-alert" role="alert">
              <WifiOff size={16} />
              <span>{packError ?? manifestError}</span>
            </div>
          )}
          <div className="puzzles-empty__actions">
            <button
              className="puzzles-btn puzzles-btn--primary"
              type="button"
              disabled={busyPackId !== null || (!starterMeta && manifestLoading)}
              onClick={() => {
                if (starterMeta) {
                  void handleDownload(starterMeta, true);
                } else {
                  setPackError(
                    manifestError ??
                      "You are offline. Connect to download Starter Tactics.",
                  );
                }
              }}
            >
              {busyPackId
                ? "Downloading…"
                : "Download Starter Tactics (600–1000)"}
            </button>
            <button
              className="puzzles-btn puzzles-btn--secondary"
              type="button"
              onClick={() => setView("packs")}
            >
              Browse all packs
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="puzzles-controls" aria-label="Puzzle mode controls">
            <div className="puzzles-modes" role="group" aria-label="Puzzle mode">
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`puzzles-mode${mode === item.id ? " is-active" : ""}`}
                  aria-pressed={mode === item.id}
                  onClick={() => handleModeChange(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {mode === "theme" && availableThemes.length > 0 && (
              <select
                className="puzzles-select"
                aria-label="Puzzle theme filter"
                value={selectedTheme ?? availableThemes[0]}
                onChange={(e) => handleThemeChange(e.target.value)}
              >
                {availableThemes.map((t) => (
                  <option key={t} value={t}>
                    {themeLabel(t)}
                  </option>
                ))}
              </select>
            )}

            {mode === "weak" && (
              <p className="puzzles-focus-note">
                {activeWeak
                  ? `Focus: ${activeWeak.label} — ${activeWeak.reason}`
                  : "No weak themes detected yet. Solve puzzles or blunder drills to personalize this queue."}
              </p>
            )}
          </section>

          {activePuzzle && boardGame && (
            <section className="puzzles-workspace" aria-label="Puzzle board">
              <div className="puzzles-board-col">
                <Board
                  key={activePuzzle.id}
                  game={boardGame}
                  flipped={flipped}
                  theme={theme}
                  locked={status !== "playing"}
                  cue={cue}
                  guide={guide}
                  onMove={handleMove}
                />
              </div>

              <aside className="puzzles-side">
                <div className="puzzles-turn">
                  <div>
                    <strong>{status === "setup" ? "Watch opponent’s move" : sideToMove}</strong>
                    <span className="puzzles-meta">
                      {themeLabel(activePuzzle.primaryTheme)} · Rated {activePuzzle.rating}
                    </span>
                  </div>
                  {mode === "survival" && (
                    <div
                      className="puzzles-survival"
                      aria-label={`Survival ${survival.solved} solved, ${SURVIVAL_MAX_STRIKES - survival.strikes} lives remaining`}
                    >
                      <span className="puzzles-survival__score">{survival.solved}</span>
                      <span className="puzzles-lives" aria-hidden="true">
                        {Array.from({ length: survival.maxStrikes }, (_, i) => (
                          <Heart
                            key={i}
                            size={15}
                            className={`puzzles-life${i < survival.strikes ? " is-lost" : ""}`}
                          />
                        ))}
                      </span>
                    </div>
                  )}
                </div>

                {feedback && (
                  <div
                    className={`puzzles-feedback is-${feedback.tone}`}
                    role={feedback.tone === "error" ? "alert" : "status"}
                  >
                    <p>{feedback.text}</p>
                    {ratingDelta !== null && (status === "solved" || status === "failed") && (
                      <small>
                        Rating {ratingDelta >= 0 ? `+${ratingDelta}` : ratingDelta} ({profile.rating})
                      </small>
                    )}
                  </div>
                )}

                {(status === "solved" || (status === "failed" && recordedOutcome !== null)) && (
                  <p className="puzzles-explanation">{activePuzzle.explanation}</p>
                )}

                {survivalEnded && (
                  <p className="puzzles-explanation">
                    Survival run over · {survival.solved} solved (best: {profile.survivalBest}).
                  </p>
                )}

                <div className="puzzles-actions">
                  {status === "playing" && (
                    <>
                      <button
                        className="puzzles-btn puzzles-btn--secondary"
                        type="button"
                        onClick={handleHint}
                      >
                        <Lightbulb size={16} />
                        {hintStep === 0 ? "Hint" : hintStep === 1 ? "Show square" : "Hint shown"}
                      </button>
                      <button
                        className="puzzles-btn puzzles-btn--secondary"
                        type="button"
                        onClick={handleShowSolution}
                      >
                        <Eye size={16} /> Solution
                      </button>
                    </>
                  )}

                  {status === "failed" && !survivalEnded && (
                    <>
                      <button
                        className="puzzles-btn puzzles-btn--secondary"
                        type="button"
                        onClick={() => {
                          setStatus("playing");
                          setFeedback(null);
                        }}
                      >
                        <RotateCcw size={16} /> Try again
                      </button>
                      <button
                        className="puzzles-btn puzzles-btn--secondary"
                        type="button"
                        onClick={handleShowSolution}
                      >
                        <Eye size={16} /> Show solution
                      </button>
                      <button
                        className="puzzles-btn puzzles-btn--primary"
                        type="button"
                        onClick={handleNext}
                      >
                        Next puzzle <ArrowRight size={16} />
                      </button>
                    </>
                  )}

                  {(status === "solved" || survivalEnded) && (
                    <button
                      className="puzzles-btn puzzles-btn--primary"
                      type="button"
                      onClick={handleNext}
                    >
                      {survivalEnded ? "New Survival run" : "Next puzzle"}
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </aside>
            </section>
          )}
        </>
      )}
    </main>
  );
}
