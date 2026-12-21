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

export const progress = db.progress;
