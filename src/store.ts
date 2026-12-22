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

const enqueueDbWrite = createWriteQueue<() => Promise<unknown>>((task) =>
  task().then(() => undefined),
);

// The session, skill evidence and card updates share one atomic unit record.
export function commitTraining(next: Training) {
  return enqueueDbWrite(() =>
    db.transaction("rw", progress, async () => {
      const current = await progress.get(next.lessonId);
      if ((current?.revision ?? 0) + 1 !== next.revision)
        throw Error("Another tab saved this session.");
      await progress.put(next);
    }),
  );
}

export async function exportBackupData(fallbackTraining: Training) {
  const [session, training] = await db.transaction(
    "r",
    [db.sessions, progress],
    () =>
      Promise.all([
        db.sessions.get("board"),
        progress.get(fallbackTraining.lessonId),
      ]),
  );
  return {
    session: session ? { ...defaults, ...session } : defaults,
    training: training ?? fallbackTraining,
  };
}

export function restoreBackupData(
  session: Session,
  training: Training,
): Promise<Training> {
  return new Promise<Training>((resolve, reject) => {
    void enqueueDbWrite(async () => {
      try {
        const restored = await db.transaction(
          "rw",
          [db.sessions, progress],
          async () => {
            const current = await progress.get(training.lessonId);
            const next: Training = {
              ...training,
              revision: (current?.revision ?? 0) + 1,
            };
            await db.sessions.put(session);
            await progress.put(next);
            return next;
          },
        );
        resolve(restored);
      } catch (err) {
        reject(err);
      }
    });
  });
}
