import { Chess } from "chess.js";
import { schedule, type Outcome } from "../schedule";
import type {
  CurriculumAttempt,
  CurriculumExercise,
  CurriculumLesson,
  CurriculumProgress,
  CurriculumStage,
} from "./types";

export type CurriculumMoveResult =
  | { status: "illegal" }
  | { status: "mate"; san: string; fen: string; uci: string }
  | { status: "correct"; san: string; fen: string; uci: string; isBest: boolean }
  | {
      status: "mistake";
      san: string;
      fen: string;
      uci: string;
      why: string;
      reply?: string;
    }
  | { status: "wrong"; san: string; fen: string; uci: string };

/**
 * Evaluates a player's move on a curriculum exercise.
 * Auto-accepts ANY legal move delivering immediate checkmate even if it differs
 * from the canonical best/accepted SANs.
 */
export function evaluateCurriculumMove(
  fen: string,
  exercise: Pick<CurriculumExercise, "best" | "accept" | "commonMistakes">,
  played: { from: string; to: string; promotion?: string },
): CurriculumMoveResult {
  let game: Chess;
  try {
    game = new Chess(fen);
  } catch {
    return { status: "illegal" };
  }
  let move;
  try {
    move = game.move({
      from: played.from,
      to: played.to,
      promotion: played.promotion,
    });
  } catch {
    return { status: "illegal" };
  }
  if (!move) return { status: "illegal" };

  const uci = move.from + move.to + (move.promotion ?? "");
  if (game.isCheckmate()) {
    return { status: "mate", san: move.san, fen: game.fen(), uci };
  }
  if (move.san === exercise.best || exercise.accept.includes(move.san)) {
    return {
      status: "correct",
      san: move.san,
      fen: game.fen(),
      uci,
      isBest: move.san === exercise.best,
    };
  }
  const mistake = exercise.commonMistakes.find((m) => m.san === move.san);
  if (mistake) {
    return {
      status: "mistake",
      san: move.san,
      fen: game.fen(),
      uci,
      why: mistake.why,
      reply: mistake.reply,
    };
  }
  return { status: "wrong", san: move.san, fen: game.fen(), uci };
}

export function bestMoveSquares(
  fen: string,
  san: string,
): { from: string; to: string } | null {
  try {
    const game = new Chess(fen);
    const move = game.move(san);
    return move ? { from: move.from, to: move.to } : null;
  } catch {
    return null;
  }
}

export function replayPosition(
  fen: string,
  moves: readonly string[],
  count = moves.length,
): Chess {
  const game = new Chess(fen);
  const limit = Math.max(0, Math.min(count, moves.length));
  for (let i = 0; i < limit; i++) {
    game.move(moves[i]);
  }
  return game;
}

export function applyLessonStage(
  previous: CurriculumProgress | undefined,
  lesson: Pick<CurriculumLesson, "id" | "module">,
  stage: CurriculumStage,
  outcome: Outcome,
  now = Date.now(),
  opts: { testOut?: boolean } = {},
): { progress: CurriculumProgress; attempt: CurriculumAttempt } {
  const attempt: CurriculumAttempt = {
    id: `${lesson.id}-${stage}-${now}-${Math.random().toString(36).slice(2, 6)}`,
    lessonId: lesson.id,
    module: lesson.module,
    stage,
    outcome,
    at: now,
  };

  // Guided practice builds familiarity without penalizing or inflating FSRS.
  const card =
    stage === "guided"
      ? previous
        ? { dueAt: previous.dueAt, memory: previous.memory }
        : { dueAt: Number.MAX_SAFE_INTEGER }
      : schedule(lesson.id, previous, outcome, now);

  const passedStage = outcome !== "failed";
  const completed =
    Boolean(previous?.completed) || (stage === "transfer" && passedStage);
  const testedOut =
    Boolean(previous?.testedOut) ||
    Boolean(opts.testOut && stage === "transfer" && passedStage);

  const progress: CurriculumProgress = {
    ...card,
    id: lesson.id,
    module: lesson.module,
    completed,
    testedOut,
    independentClean:
      (previous?.independentClean ?? 0) +
      (stage === "independent" && outcome === "clean" ? 1 : 0),
    transferClean:
      (previous?.transferClean ?? 0) +
      (stage === "transfer" && outcome === "clean" ? 1 : 0),
    attempts: (previous?.attempts ?? 0) + 1,
    updatedAt: now,
  };

  return { progress, attempt };
}
