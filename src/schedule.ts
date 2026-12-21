import { DefaultScheduler, Rating } from "ts-fsrs";

export type Outcome = "clean" | "assisted" | "failed";
const fsrs = await DefaultScheduler({
  desiredRetention: 0.9,
  enableFuzz: false,
  enableShortTerm: true,
  learningSteps: ["10m"],
  relearningSteps: ["10m"],
  allowModelOverride: false,
});
type Memory = ReturnType<typeof fsrs.newCard>;
export type ReviewCard = { dueAt: number; memory?: Memory };
export function retention(card: ReviewCard, now: number) {
  const memory = card.memory;
  if (!memory?.lastReviewAt) return null;
  const days = Math.max(0, now - memory.lastReviewAt.getTime()) / 86400000;
  return fsrs.model.forgettingCurve(memory, days);
}
export function schedule(
  id: string,
  previous: ReviewCard | undefined,
  outcome: Outcome,
  now: number,
  fast = false,
): ReviewCard {
  const date = new Date(now);
  const card = previous?.memory ?? fsrs.newCard({ now: date, cardId: id });
  const grade =
    outcome === "failed"
      ? Rating.Again
      : outcome === "assisted"
        ? Rating.Hard
        : fast
          ? Rating.Easy
          : Rating.Good;
  const memory = fsrs.review({ card, grade, now: date }).card;
  return { memory, dueAt: memory.dueAt.getTime() };
}
