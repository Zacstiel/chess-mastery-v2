import Dexie, { type EntityTable } from "dexie";
import type { Training } from "./training";
import { replay } from "./game";
export const defaults = {
  id: "board",
  moves: [] as string[],
  cursor: 0,
  flipped: false,
  sound: true,
  light: false,
  theme: 0,
  analysis: true,
  bar: true,
};
export type Session = typeof defaults;
const db = new Dexie("chess-mastery-v2") as Dexie & {
  progress: EntityTable<Training, "lessonId">;
  sessions: EntityTable<Session, "id">;
};
db.version(1).stores({
  sessions: "id",
  profiles: "id",
  attempts: "++id,lessonId",
  progress: "lessonId",
  reviews: "lessonId,dueAt",
});
export async function loadSession() {
  const saved = await db.sessions.get("board");
  if (!saved) return defaults;
  replay(saved.moves, saved.moves.length);
  replay(saved.moves, saved.cursor);
  return { ...defaults, ...saved };
}
export function saveSession(session: Session) {
  return db.sessions.put(session);
}

const progress = db.progress;
export function loadTraining(
  initial: Training,
  migrate: (value: Training, now: number) => Training,
) {
  return db.transaction("rw", progress, async () => {
    const saved = await progress.get(initial.lessonId);
    const next = migrate(saved ?? initial, Date.now());
    if (saved !== next) await progress.put(next);
    return next;
  });
}

export function createWriteQueue<T>(writer: (value: T) => Promise<void>) {
  let chain: Promise<void> = Promise.resolve();
  return (value: T) => {
    const run = chain.then(() => writer(value));
    chain = run.catch(() => {});
    return run;
  };
}

// The session, skill evidence and card updates share one atomic unit record.
function commitTrainingRaw(next: Training) {
  return db.transaction("rw", progress, async () => {
    const current = await progress.get(next.lessonId);
    if ((current?.revision ?? 0) + 1 !== next.revision)
      throw Error("Another tab saved this session.");
    await progress.put(next);
  });
}

const enqueueTraining = createWriteQueue(commitTrainingRaw);

export function commitTraining(next: Training) {
  return enqueueTraining(next);
}
