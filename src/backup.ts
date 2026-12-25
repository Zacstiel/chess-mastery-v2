import type { Pilot } from "./italian/session";
import keys from "./italian/keys.json";
const italianKeys: Record<string, string[]> = keys;
import {
  validateCurriculumBackup,
  type CurriculumBackup,
} from "./modules/types";
import { validateGames, type GamesBackup } from "./playing";
import { archive, type Archive } from "./review/data";
import { replay } from "./game";
import type { Session } from "./store";
import { defaults } from "./store";
import { initial, migrate, type Stage, type Training } from "./training";
import type { ReviewCard } from "./schedule";
import type {
  PuzzleBackupData,
  PuzzleLogEntry,
  PuzzleOutcome,
  PuzzleProfile,
  ThemeStat,
} from "./puzzleTypes";

export const BACKUP_APP = "chess-mastery-v2";
export const BACKUP_SCHEMA_VERSION = 5;

const validStages = new Set<Stage>([
  "Learn",
  "Guided",
  "Independent",
  "Deviation",
  "Scenario",
  "Quiz",
  "Placement",
  "Home",
  "Review",
  "Transfer",
  "Trainer",
  "Summary",
]);

const validOutcomes = new Set<PuzzleOutcome>(["clean", "assisted", "failed"]);

export type BackupPayload = {
  app: typeof BACKUP_APP;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  session: Session;
  training: Training;
  puzzles?: PuzzleBackupData;
  reviews?: Archive;
  play?: GamesBackup;
  curriculum?: CurriculumBackup;
};

export type ParseBackupResult =
  | {
      ok: true;
      session: Session;
      training: Training;
      puzzles?: PuzzleBackupData;
      reviews?: Archive;
      play?: GamesBackup;
      curriculum?: CurriculumBackup;
    }
  | { ok: false; error: string };

export function serializeBackup(
  session: Session,
  training: Training,
  puzzles?: PuzzleBackupData,
  reviews: Archive = { games: [], positions: [], cards: [], attempts: [] },
  play: GamesBackup = {
    matches: [],
    profiles: [],
    practice: [],
    trials: [],
    progress: [],
  },
  curriculum: CurriculumBackup = { progress: [], attempts: [] },
): string {
  const payload: BackupPayload = {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    reviews,
    play,
    curriculum,
    exportedAt: new Date().toISOString(),
    session,
    training,
    ...(puzzles ? { puzzles } : {}),
  };
  return JSON.stringify(payload, null, 2);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDate(value: unknown): Date | null {
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

function reviveCard(raw: unknown): ReviewCard | null {
  if (!isObject(raw)) return null;
  if (typeof raw.dueAt !== "number" || !Number.isFinite(raw.dueAt)) return null;
  if (raw.memory === undefined) return { dueAt: raw.dueAt };
  if (!isObject(raw.memory)) return null;
  const dueAt = parseDate(raw.memory.dueAt);
  if (!dueAt) return null;
  let lastReviewAt: Date | null = null;
  if (
    raw.memory.lastReviewAt !== null &&
    raw.memory.lastReviewAt !== undefined
  ) {
    lastReviewAt = parseDate(raw.memory.lastReviewAt);
    if (!lastReviewAt) return null;
  }
  return {
    dueAt: raw.dueAt,
    memory: {
      ...(raw.memory as ReviewCard["memory"]),
      dueAt,
      lastReviewAt,
    } as ReviewCard["memory"],
  };
}

function validateSession(raw: unknown): Session | null {
  if (!isObject(raw)) return null;
  if (
    !Array.isArray(raw.moves) ||
    !raw.moves.every((m) => typeof m === "string")
  ) {
    return null;
  }
  if (typeof raw.cursor !== "number" || !Number.isInteger(raw.cursor)) {
    return null;
  }
  try {
    replay(raw.moves, raw.moves.length);
    replay(raw.moves, raw.cursor);
  } catch {
    return null;
  }
  if (
    raw.theme !== undefined &&
    (typeof raw.theme !== "number" || ![0, 1, 2].includes(raw.theme))
  ) {
    return null;
  }
  return {
    ...defaults,
    id: "board",
    moves: raw.moves,
    cursor: raw.cursor,
    flipped: typeof raw.flipped === "boolean" ? raw.flipped : defaults.flipped,
    sound: typeof raw.sound === "boolean" ? raw.sound : defaults.sound,
    light: typeof raw.light === "boolean" ? raw.light : defaults.light,
    theme: typeof raw.theme === "number" ? raw.theme : defaults.theme,
    analysis:
      typeof raw.analysis === "boolean" ? raw.analysis : defaults.analysis,
    bar: typeof raw.bar === "boolean" ? raw.bar : defaults.bar,
  };
}

function validatePilot(value: unknown): Training["italian"] | null {
  if (value === undefined) return undefined;
  if (!isObject(value)) return null;
  const p = value as unknown as Pilot;
  const known = (id: string) =>
    typeof id === "string" && Object.hasOwn(italianKeys, id);
  const modes = [
    "Learn",
    "Guided",
    "Practice",
    "Quiz",
    "Drill",
    "Review",
    "Puzzle",
  ];
  const int = (v: number) => Number.isSafeInteger(v) && v >= 0;
  if (
    !known(p.id) ||
    !modes.includes(p.mode) ||
    ![p.i, p.from, p.until, p.hint, p.run].every(int) ||
    p.run < 1 ||
    p.hint > 5 ||
    p.from > p.i ||
    p.i > p.until ||
    p.until <= p.from ||
    p.until > italianKeys[p.id].length ||
    typeof p.guide !== "boolean" ||
    typeof p.full !== "boolean" ||
    !Array.isArray(p.wrong) ||
    p.wrong.some((s) => typeof s !== "string") ||
    !Array.isArray(p.done) ||
    !p.done.every(known) ||
    !isObject(p.cards) ||
    !Array.isArray(p.events)
  )
    return null;
  const ids = new Set<string>();
  for (const a of p.events) {
    if (
      !a ||
      !known(a.line) ||
      !italianKeys[a.line].includes(a.key) ||
      !modes.includes(a.mode) ||
      typeof a.first !== "string" ||
      typeof a.kind !== "string" ||
      typeof a.independent !== "boolean" ||
      ![a.at, a.elapsed, a.tries, a.hints].every(int) ||
      a.hints > 5 ||
      a.tries < 1 ||
      typeof a.event !== "string" ||
      ids.has(a.event)
    )
      return null;
    ids.add(a.event);
  }
  const cards: Pilot["cards"] = {};
  const keys = new Set(Object.values(italianKeys).flat());
  for (const [key, raw] of Object.entries(p.cards)) {
    const c = reviveCard(raw);
    if (!c || !keys.has(key)) return null;
    cards[key] = c;
  }
  return { ...p, cards };
}
function validateTraining(raw: unknown): Training | null {
  if (!isObject(raw)) return null;
  if (raw.lessonId !== initial.lessonId) return null;
  if (typeof raw.stage !== "string" || !validStages.has(raw.stage as Stage)) {
    return null;
  }
  if (
    typeof raw.index !== "number" ||
    !Number.isInteger(raw.index) ||
    raw.index < 0
  ) {
    return null;
  }
  if (
    (raw.unitPending !== undefined && typeof raw.unitPending !== "boolean") ||
    (raw.welcome !== undefined && typeof raw.welcome !== "boolean") ||
    !Array.isArray(raw.answers) ||
    raw.answers.length > 5 ||
    !raw.answers.every((v) => typeof v === "boolean")
  ) {
    return null;
  }
  if (
    !Array.isArray(raw.log) ||
    !raw.log.every(
      (entry) =>
        isObject(entry) &&
        typeof entry.id === "string" &&
        typeof entry.stage === "string" &&
        typeof entry.outcome === "string" &&
        typeof entry.at === "number",
    )
  ) {
    return null;
  }
  if (!isObject(raw.due)) return null;
  const due: Record<string, ReviewCard> = {};
  for (const [key, value] of Object.entries(raw.due)) {
    const card = reviveCard(value);
    if (!card) return null;
    due[key] = card;
  }
  if (
    typeof raw.minutes !== "number" ||
    !Number.isSafeInteger(raw.minutes) ||
    raw.minutes <= 0 ||
    raw.minutes > 240
  ) {
    return null;
  }
  if (
    !Array.isArray(raw.queue) ||
    !raw.queue.every((q) => typeof q === "string")
  ) {
    return null;
  }
  const italian = validatePilot(raw.italian);
  if (italian === null) return null;
  const merged = {
    ...initial,
    ...(raw as unknown as Training),
    italian,
    due,
  };
  return migrate(merged, Date.now());
}

function validatePuzzles(raw: unknown): PuzzleBackupData | null {
  if (!isObject(raw)) return null;
  if (!isObject(raw.profile)) return null;
  const p = raw.profile;
  if (
    typeof p.rating !== "number" ||
    !Number.isFinite(p.rating) ||
    p.rating < 400 ||
    p.rating > 2200 ||
    typeof p.rd !== "number" ||
    !Number.isFinite(p.rd) ||
    typeof p.solved !== "number" ||
    typeof p.failed !== "number" ||
    typeof p.streak !== "number" ||
    typeof p.bestStreak !== "number" ||
    typeof p.survivalBest !== "number" ||
    typeof p.updatedAt !== "number" ||
    !isObject(p.themeStats)
  ) {
    return null;
  }
  const themeStats: Record<string, ThemeStat> = {};
  for (const [key, stat] of Object.entries(p.themeStats)) {
    if (
      !isObject(stat) ||
      typeof stat.seen !== "number" ||
      typeof stat.solved !== "number" ||
      typeof stat.failed !== "number" ||
      typeof stat.lastAt !== "number"
    ) {
      return null;
    }
    themeStats[key] = {
      seen: stat.seen,
      solved: stat.solved,
      failed: stat.failed,
      lastAt: stat.lastAt,
    };
  }
  const profile: PuzzleProfile = {
    id: "main",
    rating: p.rating,
    rd: p.rd,
    solved: p.solved,
    failed: p.failed,
    streak: p.streak,
    bestStreak: p.bestStreak,
    survivalBest: p.survivalBest,
    themeStats,
    updatedAt: p.updatedAt,
  };
  if (!Array.isArray(raw.logs)) return null;
  const logs: PuzzleLogEntry[] = [];
  for (const entry of raw.logs) {
    if (
      !isObject(entry) ||
      typeof entry.puzzleId !== "string" ||
      typeof entry.packId !== "string" ||
      !Array.isArray(entry.themes) ||
      !entry.themes.every((t) => typeof t === "string") ||
      typeof entry.outcome !== "string" ||
      !validOutcomes.has(entry.outcome as PuzzleOutcome) ||
      typeof entry.ratingBefore !== "number" ||
      typeof entry.ratingAfter !== "number" ||
      typeof entry.puzzleRating !== "number" ||
      typeof entry.at !== "number"
    ) {
      return null;
    }
    logs.push({
      puzzleId: entry.puzzleId,
      packId: entry.packId,
      themes: entry.themes,
      outcome: entry.outcome as PuzzleOutcome,
      ratingBefore: entry.ratingBefore,
      ratingAfter: entry.ratingAfter,
      puzzleRating: entry.puzzleRating,
      at: entry.at,
    });
  }
  if (
    !Array.isArray(raw.installedPackIds) ||
    !raw.installedPackIds.every((id) => typeof id === "string")
  ) {
    return null;
  }
  return {
    profile,
    logs: logs.slice(-500),
    installedPackIds: [...new Set(raw.installedPackIds)],
  };
}

export function parseBackup(raw: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "This file is not valid JSON." };
  }
  if (!isObject(parsed)) {
    return { ok: false, error: "Backup file format is invalid." };
  }
  if (
    parsed.app !== BACKUP_APP ||
    (parsed.schemaVersion !== 1 &&
      parsed.schemaVersion !== 2 &&
      parsed.schemaVersion !== 3 &&
      parsed.schemaVersion !== 4 &&
      parsed.schemaVersion !== BACKUP_SCHEMA_VERSION)
  ) {
    return { ok: false, error: "Unsupported backup app or schema version." };
  }
  const session = validateSession(parsed.session);
  if (!session) {
    return { ok: false, error: "Saved board session in backup is invalid." };
  }
  const training = validateTraining(parsed.training);
  if (!training) {
    return {
      ok: false,
      error: "Saved training progress in backup is invalid.",
    };
  }
  let puzzles: PuzzleBackupData | undefined;
  if (parsed.puzzles !== undefined) {
    const validated = validatePuzzles(parsed.puzzles);
    if (!validated) {
      return { ok: false, error: "Saved puzzle data in backup is invalid." };
    }
    puzzles = validated;
  }
  try {
    const version = parsed.schemaVersion as number;
    if (version === 5 && parsed.curriculum === undefined) {
      return {
        ok: false,
        error:
          "Incomplete v5 backup. Curriculum data is missing. Nothing was restored.",
      };
    }
    const reviews =
      version >= 3 ? archive(parsed.reviews, reviveCard) : undefined;
    const play =
      version >= 4 ? validateGames(parsed.play, reviveCard) : undefined;
    const curriculum =
      version >= 5
        ? validateCurriculumBackup(parsed.curriculum, reviveCard)
        : undefined;
    return {
      ok: true,
      session,
      training,
      puzzles,
      reviews,
      play,
      curriculum,
    };
  } catch {
    return { ok: false, error: "Saved game or review data is invalid." };
  }
}
