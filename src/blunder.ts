import type { Training } from "./training";
import type { Drill, DrillMeta } from "./drills";
import type { Check } from "./scan";

export const motif = (d: Pick<DrillMeta, "n">) =>
  ["Loose piece", "Knight fork", "Missed threat", "Premature attack"][
    Math.floor(d.n / 2)
  ];
export function risk(d: Drill): Check[] {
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
      right: d.safeSan!,
      wrong: bad,
      why: reason + " Compare the other candidate.",
    },
  ];
}
export function riskProfile(
  t: Training,
  bank: Record<string, Pick<DrillMeta, "module" | "n">>,
  patterns: Record<string, number> = {},
) {
  const counts: Record<string, number> = { ...patterns };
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
