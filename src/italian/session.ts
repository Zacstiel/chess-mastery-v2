import { schedule, type ReviewCard } from "../schedule";
import type { Training } from "../training";
import {
  classify,
  first,
  lines,
  positions,
  type Grade,
  type Line,
} from "./course";
export type Mode =
  "Learn" | "Guided" | "Practice" | "Drill" | "Review" | "Quiz" | "Puzzle";
type Attempt = {
  key: string;
  first: string;
  kind: Grade;
  tries: number;
  hints: number;
  at: number;
  elapsed: number;
  line: string;
  mode: Mode;
  event: string;
  independent: boolean;
};
export type Pilot = {
  id: string;
  mode: Mode;
  i: number;
  from: number;
  until: number;
  run: number;
  hint: number;
  wrong: string[];
  guide: boolean;
  full: boolean;
  done: string[];
  cards: Record<string, ReviewCard>;
  events: Attempt[];
};
export const seed: Pilot = {
  id: first.id,
  mode: "Learn",
  i: 0,
  from: 0,
  until: first.steps.length,
  run: 1,
  hint: 0,
  wrong: [],
  guide: true,
  full: false,
  done: [],
  events: [],
  cards: {},
};
export const find = (id: string) => lines.find((l) => l.id === id)!;
export const oldIds = new Map(
  first.steps.map((s, i) => [s.key, "italian-m" + (i + 1)]),
);
export function card(t: Training, key: string) {
  const old = oldIds.get(key);
  return old ? t.due[old] : t.italian?.cards[key];
}
export function begin(
  p: Pilot,
  line: Line,
  mode: Mode,
  from = 0,
  until = line.steps.length,
): Pilot {
  return {
    ...p,
    run: p.run + 1,
    id: line.id,
    i: from,
    from,
    until,
    mode,
    wrong: [],
    hint: 0,
  };
}
export function submit(
  t: Training,
  p: Pilot,
  san: string,
  now: number,
  elapsed: number,
): Training {
  const line = find(p.id),
    step = line.steps[p.i];
  if (!step || p.i >= p.until || !san) return t;
  const key = step.key,
    event = p.run + ":" + key;
  if (
    t.italian &&
    (p.run !== t.italian.run ||
      p.i !== t.italian.i ||
      t.italian.events.at(-1)?.event === event)
  )
    return t;
  if (san !== positions[key].san)
    return { ...t, italian: { ...p, wrong: [...p.wrong, san] } };
  const firstMove = p.wrong[0] ?? san;
  const kind = classify(step, firstMove).kind;
  const assisted = !!p.hint || p.mode === "Learn" || p.mode === "Guided";
  const independent = !assisted && !p.wrong.length;
  const attempt: Attempt = {
    key,
    first: firstMove,
    kind,
    independent,
    tries: p.wrong.length + 1,
    hints: p.hint,
    line: p.id,
    mode: p.mode,
    at: now,
    elapsed,
    event,
  };
  const i = p.i + 1;
  const done =
    i === line.steps.length &&
    p.from === 0 &&
    p.mode !== "Review" &&
    p.mode !== "Drill" &&
    !p.done.includes(line.id)
      ? [...p.done, line.id]
      : p.done;
  const next = {
    ...p,
    i,
    wrong: [],
    hint: 0,
    done,
    events: [...p.events, attempt],
  };
  const previous = card(t, key),
    old = oldIds.get(key);
  const result = { ...t, italian: next };
  // Guided exposure creates a first recall deadline, never an independent review.
  if (!previous || previous.dueAt <= now) {
    const updated =
      p.mode === "Learn" || p.mode === "Guided"
        ? (previous ?? { dueAt: now + 600000 })
        : schedule(
            old ?? key,
            previous,
            p.wrong.length ? "failed" : assisted ? "assisted" : "clean",
            now,
          );
    if (old) result.due = { ...t.due, [old]: updated };
    else next.cards = { ...p.cards, [key]: updated };
  }
  return result;
}
export function queue(t: Training, p: Pilot, now: number) {
  const latest = new Map(p.events.map((e) => [e.key, e]));
  const visited = [...latest.values()];
  const due = visited
    .filter((e) => (card(t, e.key)?.dueAt ?? Infinity) <= now)
    .sort(
      (a, b) => (card(t, a.key)?.dueAt ?? 0) - (card(t, b.key)?.dueAt ?? 0),
    );
  const weak = visited
    .filter((e) => e.tries > 1 || e.hints > 0)
    .sort((a, b) => b.tries - a.tries || b.at - a.at);
  const core = lines.filter(
    (l) => l.depth === "essentials" || (p.full && l.depth === "full"),
  );
  const learned = core.filter((l) => p.done.includes(l.id));
  const fresh = core.find((l) => !p.done.includes(l.id));
  const tests = lines.filter((l) => l.depth === "transfer");
  const quiz =
    tests.find((l) => !p.done.includes(l.id)) ??
    tests
      .slice()
      .sort(
        (a, b) =>
          p.events.map((e) => e.line).lastIndexOf(a.id) -
          p.events.map((e) => e.line).lastIndexOf(b.id),
      )[0];
  const focus = (e: Attempt, mode: Mode) => {
    const l = find(e.line),
      index = l.steps.findIndex((s) => s.key === e.key);
    return begin(p, l, mode, index, index + 1);
  };
  const drill = () => {
    const pool = learned.filter((l) => l.id !== p.id);
    const l =
      pool[Math.floor(Math.random() * pool.length)] ?? learned[0] ?? first;
    return begin(p, l, "Drill", Math.min(3, l.steps.length - 1));
  };
  const daily = () =>
    due.length
      ? focus(due[0], "Review")
      : weak.length && p.mode !== "Drill"
        ? focus(weak[0], "Drill")
        : learned.length >= 2 &&
            !p.done.includes(quiz.id) &&
            p.mode === "Practice"
          ? begin(p, quiz, "Quiz")
          : fresh
            ? begin(p, fresh, "Learn")
            : drill();
  return { due, weak, quiz, focus, drill, daily, learned, fresh };
}
