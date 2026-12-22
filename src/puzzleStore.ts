import { db, enqueueDbWrite } from "./store";
import { createPuzzleProfile, MAX_PUZZLE_LOGS } from "./puzzles";
import type {
  InstalledPuzzlePack,
  PackManifest,
  PuzzleItem,
  PuzzleLogEntry,
  PuzzlePackData,
  PuzzlePackMeta,
  PuzzleProfile,
  StoredPuzzle,
} from "./puzzleTypes";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function computeSha256(text: string): Promise<string | null> {
  if (typeof crypto === "undefined" || !crypto.subtle) return null;
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function isValidPuzzleItem(value: unknown): value is PuzzleItem {
  if (!isObject(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.fen === "string" &&
    typeof value.startFen === "string" &&
    Array.isArray(value.moves) &&
    value.moves.length >= 2 &&
    value.moves.every((m) => typeof m === "string") &&
    typeof value.rating === "number" &&
    Number.isFinite(value.rating) &&
    Array.isArray(value.themes) &&
    value.themes.every((t) => typeof t === "string") &&
    typeof value.primaryTheme === "string" &&
    typeof value.hint === "string" &&
    typeof value.explanation === "string"
  );
}

export async function verifyPackPayload(
  raw: unknown,
  expected?: Pick<PuzzlePackMeta, "id" | "checksum" | "count">,
): Promise<PuzzlePackData> {
  if (!isObject(raw)) {
    throw Error("Puzzle pack file is invalid.");
  }
  if (
    typeof raw.id !== "string" ||
    typeof raw.version !== "number" ||
    typeof raw.title !== "string" ||
    typeof raw.description !== "string" ||
    !Array.isArray(raw.ratingRange) ||
    raw.ratingRange.length !== 2 ||
    !Array.isArray(raw.themes) ||
    typeof raw.checksum !== "string" ||
    !Array.isArray(raw.puzzles) ||
    !raw.puzzles.every(isValidPuzzleItem)
  ) {
    throw Error("Puzzle pack schema is invalid.");
  }
  if (expected) {
    if (raw.id !== expected.id) {
      throw Error("Downloaded pack ID does not match the catalog.");
    }
    if (raw.puzzles.length !== expected.count) {
      throw Error("Downloaded pack puzzle count does not match the catalog.");
    }
    if (raw.checksum !== expected.checksum) {
      throw Error("Downloaded pack checksum mismatch.");
    }
  }
  const actualHash = await computeSha256(JSON.stringify(raw.puzzles));
  if (actualHash !== null && actualHash !== raw.checksum) {
    throw Error("Downloaded pack failed integrity verification.");
  }
  return raw as unknown as PuzzlePackData;
}

export async function fetchManifest(
  signal?: AbortSignal,
): Promise<PackManifest> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw Error("You are offline. Connect to browse downloadable packs.");
  }
  let res: Response;
  try {
    res = await fetch("/packs/manifest.json", { cache: "no-cache", signal });
  } catch {
    throw Error(
      "Could not reach the puzzle catalog. Check your connection and try again.",
    );
  }
  if (!res.ok) {
    throw Error("Could not load the puzzle catalog.");
  }
  let parsed: unknown;
  try {
    parsed = await res.json();
  } catch {
    throw Error("Puzzle catalog format is invalid.");
  }
  if (!isObject(parsed) || !Array.isArray(parsed.packs)) {
    throw Error("Puzzle catalog format is invalid.");
  }
  return parsed as unknown as PackManifest;
}

/**
 * Fetches and validates the puzzle pack before opening Dexie, then stores
 * pack metadata and all puzzle rows inside one atomic transaction.
 */
export async function installPuzzlePack(
  meta: PuzzlePackMeta,
  signal?: AbortSignal,
): Promise<InstalledPuzzlePack> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw Error("You are offline. Connect to download this puzzle pack.");
  }
  let res: Response;
  try {
    res = await fetch(meta.url, { cache: "no-cache", signal });
  } catch {
    throw Error(
      "Download failed while connecting. Your existing offline packs were kept safe.",
    );
  }
  if (!res.ok) {
    throw Error("Could not download this puzzle pack. Please try again later.");
  }
  let raw: unknown;
  try {
    raw = await res.json();
  } catch {
    throw Error("Downloaded puzzle pack is corrupted.");
  }
  const pack = await verifyPackPayload(raw, meta);
  signal?.throwIfAborted();
  const installed: InstalledPuzzlePack = {
    id: pack.id,
    version: pack.version,
    title: pack.title,
    description: pack.description,
    ratingRange: pack.ratingRange,
    themes: pack.themes,
    count: pack.puzzles.length,
    bytes: meta.bytes,
    checksum: pack.checksum,
    downloadedAt: Date.now(),
  };
  const rows: StoredPuzzle[] = pack.puzzles.map((puzzle) => ({
    ...puzzle,
    packId: pack.id,
  }));

  await new Promise<void>((resolve, reject) => {
    void enqueueDbWrite(async () => {
      try {
        await db.transaction("rw", [db.puzzlePacks, db.puzzles], async () => {
          await db.puzzles.where("packId").equals(pack.id).delete();
          await db.puzzles.bulkPut(rows);
          await db.puzzlePacks.put(installed);
        });
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });

  return installed;
}

export async function removePuzzlePack(packId: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    void enqueueDbWrite(async () => {
      try {
        await db.transaction("rw", [db.puzzlePacks, db.puzzles], async () => {
          await db.puzzles.where("packId").equals(packId).delete();
          await db.puzzlePacks.delete(packId);
        });
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });
}

export async function loadPuzzleState(placementAnswers?: boolean[]): Promise<{
  packs: InstalledPuzzlePack[];
  puzzles: StoredPuzzle[];
  profile: PuzzleProfile;
  logs: PuzzleLogEntry[];
}> {
  const [packs, puzzles, savedProfile, logs] = await db.transaction(
    "r",
    [db.puzzlePacks, db.puzzles, db.puzzleProfile, db.puzzleLogs],
    () =>
      Promise.all([
        db.puzzlePacks.toArray(),
        db.puzzles.toArray(),
        db.puzzleProfile.get("main"),
        db.puzzleLogs.orderBy("at").reverse().limit(MAX_PUZZLE_LOGS).toArray(),
      ]),
  );
  return {
    packs: packs.sort((a, b) => a.ratingRange[0] - b.ratingRange[0]),
    puzzles,
    profile: savedProfile ?? createPuzzleProfile(placementAnswers),
    logs: logs.reverse(),
  };
}

export async function recordPuzzleAttempt(
  profile: PuzzleProfile,
  logEntry: Omit<PuzzleLogEntry, "id">,
): Promise<PuzzleLogEntry> {
  return new Promise<PuzzleLogEntry>((resolve, reject) => {
    void enqueueDbWrite(async () => {
      try {
        let saved!: PuzzleLogEntry;
        await db.transaction(
          "rw",
          [db.puzzleProfile, db.puzzleLogs],
          async () => {
            await db.puzzleProfile.put({ ...profile, id: "main" });
            const id = await db.puzzleLogs.add(logEntry);
            saved = {
              ...logEntry,
              id: typeof id === "number" ? id : undefined,
            };
            const total = await db.puzzleLogs.count();
            if (total > MAX_PUZZLE_LOGS) {
              const oldest = await db.puzzleLogs
                .orderBy("at")
                .limit(total - MAX_PUZZLE_LOGS)
                .primaryKeys();
              if (oldest.length) await db.puzzleLogs.bulkDelete(oldest);
            }
          },
        );
        resolve(saved);
      } catch (err) {
        reject(err);
      }
    });
  });
}

export async function savePuzzleProfile(profile: PuzzleProfile): Promise<void> {
  await enqueueDbWrite(() => db.puzzleProfile.put({ ...profile, id: "main" }));
}
