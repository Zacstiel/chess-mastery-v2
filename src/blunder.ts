import { lessons, type Training } from "./training";
import type { Drill } from "./drills";
import type { Check } from "./scan";

export const motif = (d: Drill) =>
  ["Loose piece", "Knight fork", "Missed threat", "Premature attack"][
    Math.floor(d.n / 2)
  ];
export function risk(d: Drill): Check[] {
  const before = d.moves.slice(0, -1).join(" ");
  const safe = Object.values(lessons).find(
    (l) => l.moves.join(" ") === before,
  )!;
  const bad = d.moves.at(-1)!;
  const reason =
    d.n < 2
      ? "A piece is left without protection."
      : d.n < 4
        ? "Look for a knight fork."
        : d.n < 6
          ? "Check the opponent’s forcing checks."
          : "Count how many pieces can recapture.";
  return [
    {
      prompt: "Before you move, which candidate avoids the tactical problem?",
      right: safe.san,
      wrong: bad,
      why: reason + " Compare the other candidate.",
    },
  ];
}
export function riskProfile(t: Training, bank: Record<string, Drill>) {
  const counts: Record<string, number> = {};
  for (const a of t.log
    .filter((a) => bank[a.id]?.module === "blunder")
    .slice(-16)) {
    const label = motif(bank[a.id]);
    counts[label] = Math.max(
      0,
      (counts[label] ?? 0) +
        (a.outcome === "failed" ? 2 : a.outcome === "clean" ? -1 : 0),
    );
  }
  return counts;
}
