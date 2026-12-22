import { Chess } from "chess.js";
import type {
  PuzzleItem,
  PuzzleLogEntry,
  PuzzleMode,
  PuzzleOutcome,
  PuzzleProfile,
  StoredPuzzle,
  SurvivalState,
  WeakThemeFocus,
} from "./puzzleTypes";

export const SURVIVAL_MAX_STRIKES = 3;
export const MAX_PUZZLE_LOGS = 500;

export const THEME_LABELS: Record<string, string> = {
  hangingPiece: "Loose pieces",
  fork: "Forks",
  pin: "Pins",
  skewer: "Skewers",
  discoveredAttack: "Discovered attacks",
  xRayAttack: "X-ray tactics",
  mateIn1: "Mate in 1",
  mateIn2: "Mate in 2",
  backRankMate: "Back-rank mate",
  smotheredMate: "Smothered mate",
  defensiveMove: "Defensive saves",
  trappedPiece: "Trapped pieces",
  deflection: "Deflection",
  attraction: "Attraction",
  sacrifice: "Sacrifices",
  endgame: "Endgame tactics",
};

export const BLUNDER_TO_THEMES: Record<string, string[]> = {
  "Loose piece": ["hangingPiece"],
  Checkmate: ["mateIn1", "mateIn2"],
  "Missed capture": ["hangingPiece"],
  "Missed defense": ["defensiveMove"],
  "Missed mate": ["mateIn1", "mateIn2"],
  Pin: ["pin"],
  Skewer: ["skewer"],
  Material: ["hangingPiece"],
  Position: ["defensiveMove"],
  "Knight fork": ["fork"],
  "Missed threat": ["pin", "skewer", "discoveredAttack", "backRankMate"],
  "Premature attack": [
    "defensiveMove",
    "trappedPiece",
    "deflection",
    "mateIn1",
  ],
};

export function themeLabel(theme: string): string {
  return (
    THEME_LABELS[theme] ??
    theme
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (ch) => ch.toUpperCase())
      .trim()
  );
}

export function parseUciMove(uci: string): {
  from: string;
  to: string;
  promotion?: string;
} | null {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  };
}

export function createPuzzleProfile(
  placementAnswers?: boolean[],
  now = Date.now(),
): PuzzleProfile {
  const score = placementAnswers
    ? placementAnswers.filter(Boolean).length
    : null;
  const rating =
    score === null ? 1000 : Math.min(1250, Math.max(750, 750 + score * 100));
  return {
    id: "main",
    rating,
    rd: 220,
    solved: 0,
    failed: 0,
    streak: 0,
    bestStreak: 0,
    survivalBest: 0,
    themeStats: {},
    updatedAt: now,
  };
}

export type MoveEvaluation =
  | { status: "illegal" }
  | { status: "mate"; san: string; fen: string; uci: string }
  | { status: "correct"; san: string; fen: string; uci: string }
  | { status: "wrong"; san: string; fen: string; uci: string };

/**
 * Evaluates a player's candidate move from the given FEN.
 * Any legal move that delivers immediate checkmate is accepted as solved,
 * even when it differs from the canonical UCI move (multiple mate-in-1s).
 */
export function evaluatePuzzleMove(
  fen: string,
  expectedUci: string,
  played: { from: string; to: string; promotion?: string },
): MoveEvaluation {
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
  if (uci === expectedUci) {
    return { status: "correct", san: move.san, fen: game.fen(), uci };
  }
  return { status: "wrong", san: move.san, fen: game.fen(), uci };
}

export function updatePuzzleRating(
  profile: PuzzleProfile,
  puzzle: Pick<PuzzleItem, "rating" | "themes">,
  outcome: PuzzleOutcome,
  now = Date.now(),
): PuzzleProfile {
  const expected = 1 / (1 + 10 ** ((puzzle.rating - profile.rating) / 400));
  const k = Math.max(16, Math.min(48, Math.round(profile.rd / 5)));
  const score = outcome === "clean" ? 1 : outcome === "assisted" ? 0.4 : 0;
  let delta = Math.round(k * (score - expected));

  // Assisted solves (hint used) never grant free positive rating gains.
  if (outcome === "assisted" && delta > 0) delta = 0;

  const rating = Math.max(400, Math.min(2200, profile.rating + delta));
  const rd = Math.max(65, Math.round(profile.rd * 0.96));
  const solved = profile.solved + (outcome === "failed" ? 0 : 1);
  const failed = profile.failed + (outcome === "failed" ? 1 : 0);
  const streak = outcome === "clean" ? profile.streak + 1 : 0;
  const bestStreak = Math.max(profile.bestStreak, streak);

  const themeStats = { ...profile.themeStats };
  for (const theme of puzzle.themes) {
    const prev = themeStats[theme] ?? {
      seen: 0,
      solved: 0,
      failed: 0,
      lastAt: 0,
    };
    themeStats[theme] = {
      seen: prev.seen + 1,
      solved: prev.solved + (outcome === "failed" ? 0 : 1),
      failed: prev.failed + (outcome === "failed" ? 1 : 0),
      lastAt: now,
    };
  }

  return {
    ...profile,
    rating,
    rd,
    solved,
    failed,
    streak,
    bestStreak,
    themeStats,
    updatedAt: now,
  };
}

export function createSurvivalState(): SurvivalState {
  return {
    active: true,
    step: 0,
    solved: 0,
    strikes: 0,
    maxStrikes: SURVIVAL_MAX_STRIKES,
    usedIds: [],
  };
}

export function advanceSurvival(
  state: SurvivalState,
  solved: boolean,
  puzzleId?: string,
): SurvivalState {
  const usedIds =
    puzzleId && !state.usedIds.includes(puzzleId)
      ? [...state.usedIds, puzzleId]
      : state.usedIds;
  if (!state.active) return { ...state, usedIds };
  if (solved) {
    return {
      ...state,
      step: state.step + 1,
      solved: state.solved + 1,
      usedIds,
    };
  }
  const strikes = state.strikes + 1;
  return {
    ...state,
    strikes,
    active: strikes < state.maxStrikes,
    usedIds,
  };
}

export function resolveWeakThemes(
  blunderPatterns: Record<string, number>,
  profile?: PuzzleProfile | null,
  availableThemes?: Iterable<string>,
): WeakThemeFocus[] {
  const allowed = availableThemes ? new Set(availableThemes) : null;
  const entries = new Map<string, { score: number; reasons: string[] }>();

  const bump = (theme: string, amount: number, reason: string) => {
    if (amount <= 0) return;
    if (allowed && allowed.size > 0 && !allowed.has(theme)) return;
    const prev = entries.get(theme) ?? { score: 0, reasons: [] };
    if (!prev.reasons.includes(reason)) prev.reasons.push(reason);
    entries.set(theme, { score: prev.score + amount, reasons: prev.reasons });
  };

  for (const [motif, count] of Object.entries(blunderPatterns)) {
    if (count <= 0) continue;
    const themes = BLUNDER_TO_THEMES[motif] ?? [];
    for (let i = 0; i < themes.length; i++) {
      // Give the closest matching theme slightly higher priority than secondary ones.
      bump(themes[i], count * (i === 0 ? 3 : 2), `Blunder motif: ${motif}`);
    }
  }

  if (profile) {
    for (const [theme, stat] of Object.entries(profile.themeStats)) {
      if (stat.failed <= 0 || stat.seen <= 0) continue;
      const missRate = stat.failed / stat.seen;
      const weight = stat.failed * 2 + missRate * 4;
      const pct = Math.round(missRate * 100);
      bump(theme, weight, `${pct}% miss rate in puzzles`);
    }
  }

  return [...entries.entries()]
    .map(([theme, info]) => ({
      theme,
      label: themeLabel(theme),
      reason: info.reasons.join(" · "),
      score: Math.round(info.score * 10) / 10,
    }))
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
}

export type SelectPuzzleOptions = {
  mode: PuzzleMode;
  theme?: string | null;
  weakThemes?: string[];
  survivalStep?: number;
  excludeIds?: Iterable<string>;
};

export function selectNextPuzzle(
  puzzles: StoredPuzzle[],
  profile: PuzzleProfile,
  logs: PuzzleLogEntry[],
  opts: SelectPuzzleOptions,
): StoredPuzzle | null {
  if (!puzzles.length) return null;

  const excluded = new Set(opts.excludeIds ?? []);
  let pool = puzzles.filter((p) => !excluded.has(p.id));
  if (!pool.length) pool = puzzles;

  if (opts.mode === "theme" && opts.theme) {
    const filtered = pool.filter((p) => p.themes.includes(opts.theme!));
    if (filtered.length) pool = filtered;
  } else if (opts.mode === "weak") {
    const targets = opts.theme
      ? [opts.theme, ...(opts.weakThemes ?? []).filter((t) => t !== opts.theme)]
      : (opts.weakThemes ?? []);
    if (targets.length) {
      const targetSet = new Set(targets);
      const filtered = pool.filter((p) =>
        p.themes.some((t) => targetSet.has(t)),
      );
      if (filtered.length) pool = filtered;
    }
  }

  const targetRating =
    opts.mode === "survival"
      ? 650 + (opts.survivalStep ?? 0) * 45
      : profile.rating;

  const lastByPuzzle = new Map<string, PuzzleLogEntry>();
  for (const log of logs) {
    const prev = lastByPuzzle.get(log.puzzleId);
    if (!prev || log.at >= prev.at) lastByPuzzle.set(log.puzzleId, log);
  }

  const unseen = pool.filter((p) => !lastByPuzzle.has(p.id));
  const failedPreviously = pool.filter(
    (p) => lastByPuzzle.get(p.id)?.outcome === "failed",
  );
  const candidates =
    opts.mode === "survival"
      ? unseen.length
        ? unseen
        : pool
      : unseen.length
        ? unseen
        : failedPreviously.length
          ? failedPreviously
          : pool;

  // Prefer close rating matches; widen automatically if none fall inside ±120.
  const ranked = [...candidates].sort((a, b) => {
    const da = Math.abs(a.rating - targetRating);
    const db = Math.abs(b.rating - targetRating);
    const inBandA = da <= 120 ? 0 : 1;
    const inBandB = db <= 120 ? 0 : 1;
    if (opts.mode !== "survival" && inBandA !== inBandB)
      return inBandA - inBandB;
    return da - db || a.id.localeCompare(b.id);
  });

  return ranked[0] ?? null;
}

export function availableThemesFromPuzzles(puzzles: StoredPuzzle[]): string[] {
  const counts = new Map<string, number>();
  for (const puzzle of puzzles) {
    for (const theme of puzzle.themes) {
      counts.set(theme, (counts.get(theme) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([theme]) => theme);
}
