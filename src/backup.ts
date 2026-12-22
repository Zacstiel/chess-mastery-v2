import { replay } from "./game";
import type { Session } from "./store";
import { defaults } from "./store";
import { initial, migrate, type Stage, type Training } from "./training";
import type { ReviewCard } from "./schedule";

export const BACKUP_APP = "chess-mastery-v2";
export const BACKUP_SCHEMA_VERSION = 1;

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

export type BackupPayload = {
  app: typeof BACKUP_APP;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  session: Session;
  training: Training;
};

export type ParseBackupResult =
  | { ok: true; session: Session; training: Training }
  | { ok: false; error: string };

export function serializeBackup(session: Session, training: Training): string {
  const payload: BackupPayload = {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    session,
    training,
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
  if (raw.memory.lastReviewAt !== null && raw.memory.lastReviewAt !== undefined) {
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
  if (!Array.isArray(raw.moves) || !raw.moves.every((m) => typeof m === "string")) {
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
    !Array.isArray(raw.answers) ||
    !raw.answers.every((v) => typeof v === "boolean")
  ) {
    return null;
  }
  if (!Array.isArray(raw.log) || !raw.log.every((entry) => isObject(entry) && typeof entry.id === "string" && typeof entry.stage === "string" && typeof entry.outcome === "string" && typeof entry.at === "number")) {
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
  if (!Array.isArray(raw.queue) || !raw.queue.every((q) => typeof q === "string")) {
    return null;
  }
  const merged = {
    ...initial,
    ...(raw as unknown as Training),
    due,
  };
  return migrate(merged, Date.now());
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
  if (parsed.app !== BACKUP_APP || parsed.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return { ok: false, error: "Unsupported backup app or schema version." };
  }
  const session = validateSession(parsed.session);
  if (!session) {
    return { ok: false, error: "Saved board session in backup is invalid." };
  }
  const training = validateTraining(parsed.training);
  if (!training) {
    return { ok: false, error: "Saved training progress in backup is invalid." };
  }
  return { ok: true, session, training };
}
