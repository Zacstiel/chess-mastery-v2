export type Outcome = "clean" | "assisted" | "failed";

const DAY_MS = 24 * 60 * 60 * 1000;
const INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export function schedule(
  previous: number,
  outcome: Outcome,
  now: number,
): { level: number; dueAt: number } {
  const priorLevel = Math.max(0, Math.min(4, Math.trunc(previous)));

  if (outcome === "failed") {
    return { level: 0, dueAt: now + 10 * 60 * 1000 };
  }

  const level =
    outcome === "clean"
      ? Math.min(4, previous < 0 ? 0 : priorLevel + 1)
      : previous < 0
        ? 0
        : Math.max(0, priorLevel - 1);

  return { level, dueAt: now + INTERVAL_DAYS[level] * DAY_MS };
}
