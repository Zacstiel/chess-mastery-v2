import type {
  CurriculumAttempt,
  CurriculumBackup,
  CurriculumProgress,
} from "./modules/types";
import type {
  Match,
  Profile,
  Progress,
  Trial,
  Practice,
  GamesBackup,
} from "./playing";
import type {
  RecordGame,
  Position,
  Card,
  Attempt,
  Archive,
} from "./review/data";
import Dexie, { type EntityTable } from "dexie";
import type { Training } from "./training";
import type {
  InstalledPuzzlePack,
  PuzzleBackupData,
  PuzzleLogEntry,
  PuzzleProfile,
  StoredPuzzle,
} from "./puzzleTypes";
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
export const db = new Dexie("chess-mastery-v2") as Dexie & {
  curriculumProgress: EntityTable<CurriculumProgress, "id">;
  curriculumAttempts: EntityTable<CurriculumAttempt, "id">;
  sparringGames: EntityTable<Match, "id">;
  sparringProfile: EntityTable<Profile, "id">;
  endgameProgress: EntityTable<Progress, "id">;
  endgameAttempts: EntityTable<Trial, "id">;
  endgameSessions: EntityTable<Practice, "id">;
  reviewGames: EntityTable<RecordGame, "id">;
  reviewPositions: EntityTable<Position, "id">;
  mistakeCards: EntityTable<Card, "id">;
  mistakeAttempts: EntityTable<Attempt, "id">;
  progress: EntityTable<Training, "lessonId">;
  sessions: EntityTable<Session, "id">;
  puzzlePacks: EntityTable<InstalledPuzzlePack, "id">;
  puzzles: EntityTable<StoredPuzzle, "id">;
  puzzleProfile: EntityTable<PuzzleProfile, "id">;
  puzzleLogs: EntityTable<PuzzleLogEntry, "id">;
};
db.version(1).stores({
  sessions: "id",
  profiles: "id",
  attempts: "++id,lessonId",
  progress: "lessonId",
  reviews: "lessonId,dueAt",
});
db.version(2).stores({
  sessions: "id",
  profiles: "id",
  attempts: "++id,lessonId",
  progress: "lessonId",
  reviews: "lessonId,dueAt",
  puzzlePacks: "id",
  puzzles: "id,packId,rating,*themes",
  puzzleProfile: "id",
  puzzleLogs: "++id,puzzleId,at",
});
db.version(3).stores({
  reviewGames: "id,at",
  reviewPositions: "id,gameId",
  mistakeCards: "id,dueAt,motif",
  mistakeAttempts: "id,cardId,at",
});
db.version(4).stores({
  sparringGames: "id,at",
  sparringProfile: "id",
  endgameProgress: "id,dueAt",
  endgameAttempts: "id,exercise,at",
  endgameSessions: "id",
});
db.version(5).stores({
  curriculumProgress: "id,module,dueAt",
  curriculumAttempts: "id,lessonId,at",
});
const curriculumTables = [db.curriculumProgress, db.curriculumAttempts];
const playTables = [
  db.sparringGames,
  db.sparringProfile,
  db.endgameProgress,
  db.endgameAttempts,
  db.endgameSessions,
];
const reviewTables = [
  db.reviewGames,
  db.reviewPositions,
  db.mistakeCards,
  db.mistakeAttempts,
];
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

export const enqueueDbWrite = createWriteQueue<() => Promise<unknown>>((task) =>
  task().then(() => undefined),
);

// The session, skill evidence and card updates share one atomic unit record.
export function commitTraining(next: Training, canWrite = () => true) {
  return enqueueDbWrite(() =>
    db.transaction("rw", progress, async () => {
      const current = await progress.get(next.lessonId);
      if (!canWrite() || (current?.revision ?? 0) + 1 !== next.revision)
        throw Error("Another tab saved this session.");
      await progress.put(next);
    }),
  );
}

export async function exportBackupData(fallbackTraining: Training) {
  const [
    session,
    training,
    puzzleProfile,
    puzzleLogs,
    puzzlePacks,
    games,
    positions,
    cards,
    attempts,
    matches,
    profiles,
    endProgress,
    trials,
    practice,
    currProgress,
    currAttempts,
  ] = await db.transaction(
    "r",
    [
      db.sessions,
      progress,
      db.puzzleProfile,
      db.puzzleLogs,
      db.puzzlePacks,
      ...reviewTables,
      ...playTables,
      ...curriculumTables,
    ],
    () =>
      Promise.all([
        db.sessions.get("board"),
        progress.get(fallbackTraining.lessonId),
        db.puzzleProfile.get("main"),
        db.puzzleLogs.orderBy("at").reverse().limit(500).toArray(),
        db.puzzlePacks.toArray(),
        db.reviewGames.toArray(),
        db.reviewPositions.toArray(),
        db.mistakeCards.toArray(),
        db.mistakeAttempts.toArray(),
        db.sparringGames.toArray(),
        db.sparringProfile.toArray(),
        db.endgameProgress.toArray(),
        db.endgameAttempts.toArray(),
        db.endgameSessions.toArray(),
        db.curriculumProgress.toArray(),
        db.curriculumAttempts.orderBy("at").reverse().limit(500).toArray(),
      ]),
  );
  const puzzles: PuzzleBackupData | undefined =
    puzzleProfile || puzzleLogs.length > 0 || puzzlePacks.length > 0
      ? {
          profile: puzzleProfile ?? {
            id: "main",
            rating: 1000,
            rd: 220,
            solved: 0,
            failed: 0,
            streak: 0,
            bestStreak: 0,
            survivalBest: 0,
            themeStats: {},
            updatedAt: Date.now(),
          },
          logs: [...puzzleLogs].reverse(),
          installedPackIds: puzzlePacks.map((pack) => pack.id),
        }
      : undefined;
  return {
    session: session ? { ...defaults, ...session } : defaults,
    training: training ?? fallbackTraining,
    puzzles,
    play: { matches, profiles, progress: endProgress, trials, practice },
    reviews: { games, positions, cards, attempts },
    curriculum: {
      progress: currProgress,
      attempts: [...currAttempts].reverse(),
    },
  };
}

export function restoreBackupData(
  session: Session,
  training: Training,
  puzzles?: PuzzleBackupData,
  reviews?: Archive,
  play?: GamesBackup,
  curriculum?: CurriculumBackup,
): Promise<Training> {
  return new Promise<Training>((resolve, reject) => {
    void enqueueDbWrite(async () => {
      try {
        const active = play?.practice[0];
        if (active) {
          const { default: exercises } =
            await import("./endgame/positions.json");
          if (exercises[active.index]?.fen !== active.fen)
            throw Error("Unknown endgame session");
        }
        const restored = await db.transaction(
          "rw",
          [
            db.sessions,
            progress,
            db.puzzleProfile,
            db.puzzleLogs,
            ...reviewTables,
            ...playTables,
            ...curriculumTables,
          ],
          async () => {
            const current = await progress.get(training.lessonId);
            const next: Training = {
              ...training,
              revision: (current?.revision ?? 0) + 1,
            };
            await db.sessions.put(session);
            await progress.put(next);
            if (curriculum) {
              for (const table of curriculumTables) await table.clear();
              if (curriculum.progress.length > 0) {
                await db.curriculumProgress.bulkAdd(curriculum.progress);
              }
              if (curriculum.attempts.length > 0) {
                await db.curriculumAttempts.bulkAdd(
                  curriculum.attempts.slice(-500),
                );
              }
            }
            if (play) {
              for (const t of playTables) await t.clear();
              await db.sparringGames.bulkAdd(play.matches);
              await db.sparringProfile.bulkAdd(play.profiles);
              await db.endgameProgress.bulkAdd(play.progress);
              await db.endgameAttempts.bulkAdd(play.trials);
              await db.endgameSessions.bulkAdd(play.practice);
            }
            if (reviews) {
              for (const table of reviewTables) await table.clear();
              await db.reviewGames.bulkAdd(reviews.games);
              await db.reviewPositions.bulkAdd(reviews.positions);
              await db.mistakeCards.bulkAdd(reviews.cards);
              await db.mistakeAttempts.bulkAdd(reviews.attempts);
            }
            if (puzzles) {
              await db.puzzleProfile.put({ ...puzzles.profile, id: "main" });
              await db.puzzleLogs.clear();
              const cleanLogs = puzzles.logs
                .slice(-500)
                .map(({ id: _ignored, ...entry }) => entry);
              if (cleanLogs.length > 0) {
                await db.puzzleLogs.bulkAdd(cleanLogs);
              }
            }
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
