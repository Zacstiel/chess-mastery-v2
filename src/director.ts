import { riskProfile, motif } from "./blunder";
import { resolveWeakThemes } from "./puzzles";
import type { PuzzleProfile, WeakThemeFocus } from "./puzzleTypes";
import { drillIndex, item, tasksFor, type DrillMeta } from "./drills";
import { retention } from "./schedule";
import { activeUnit, units, unitFor, sharedCards, firstUnit } from "./academy";
import { curriculumSummary, MODULE_BY_CODE } from "./modules/catalog";
import type {
  CurriculumProgress,
  ExistingMasterySignals,
  ModuleCode,
} from "./modules/types";
import unitSkills from "./unit-skills.json" with { type: "json" };
import {
  path,
  placementPath,
  stages,
  resetStep,
  type Training,
  type Task,
  type RecordOfPlay,
} from "./training";

export const day = 86400000;
const graph = [
  {
    name: "Center control",
    ids: ["m1", "m3", "m5", "d4", "x1", "x7"],
    prerequisite: "m1",
  },
  {
    name: "Piece development",
    ids: ["m2", "m4", "m6", "m7", "x2", "x3", "x5", "x8"],
    prerequisite: "m3",
  },
  { name: "King safety", ids: ["m8"], prerequisite: "m7" },
  {
    name: "Threat recognition",
    ids: ["d5", "s12", "s15", "x4", "x12"],
    prerequisite: "m5",
  },
  { name: "Opening recall", ids: ["d6"], prerequisite: "m2" },
  {
    name: "Calculation",
    ids: ["s10", "s13", "x6", "x9", "x13", "x14", "x15"],
    prerequisite: "d5",
  },
  {
    name: "Middlegame planning",
    ids: ["s9", "s11", "s14", "x10", "x11"],
    prerequisite: "m8",
  },
];
for (const [id, category] of Object.entries(unitSkills)) {
  graph[category].ids.push(id);
}
for (const d of Object.values(drillIndex)) {
  const category =
    d.module === "scenario"
      ? [1, 3, 2, 5, 6, 6, 5, 6][d.n]
      : d.module === "calculation"
        ? 5
        : d.module === "positional"
          ? d.n < 2
            ? 0
            : 6
          : d.module === "thinking"
            ? d.n === 2
              ? 2
              : d.n >= 4
                ? 5
                : 3
            : 3;
  graph[category].ids.push(d.id);
}
function skill(id: string) {
  return graph.find((item) => item.ids.includes(id))!;
}
function belongs(item: (typeof graph)[number], id: string) {
  return (
    item.ids.includes(id) ||
    (item.name === "Opening recall" && /(^|-)[md]\d+$/.test(id))
  );
}
function ratio(events: RecordOfPlay[]) {
  return events.length
    ? events.filter((a) => a.outcome !== "failed").length +
        " / " +
        events.length
    : "Not measured";
}
const avg = (values: number[]) =>
  values.length ? values.reduce((sum, n) => sum + n, 0) / values.length : null;
export function breakdown(t: Training, now: number) {
  return graph.map((item) => {
    const log = t.log.filter(
      (a) => belongs(item, a.id) && a.stage !== "Learn" && a.stage !== "Guided",
    );
    if (t.italian) {
      const firstTests = new Set<string>();
      for (const a of t.italian.events) {
        if (a.mode === "Learn" || a.mode === "Guided") continue;
        const tactical = a.key.startsWith("attack-");
        const skill = tactical
          ? "Calculation"
          : a.mode === "Quiz"
            ? "Middlegame planning"
            : "Opening recall";
        if (skill !== item.name) continue;
        const transfer = a.mode === "Quiz" && !firstTests.has(a.key);
        if (transfer) firstTests.add(a.key);
        log.push({
          id: a.key,
          stage: "Review",
          san: a.first,
          at: a.at,
          seconds: a.elapsed / 1000,
          assisted: a.hints > 0,
          firstTransfer: transfer,
          outcome: a.tries > 1 ? "failed" : a.hints ? "assisted" : "clean",
        });
      }
      log.sort((a, b) => a.at - b.at);
    }
    const recall = log.filter((a) => !a.firstTransfer);
    const assisted = recall.filter(
      (a) => a.assisted ?? a.outcome === "assisted",
    );
    const independent = recall.filter((a) => !assisted.includes(a));
    const transfer = log.filter((a) => a.firstTransfer);
    const cards = Object.entries(t.due)
      .filter(([key]) => belongs(item, key.replace("quiz:", "")))
      .map(([, c]) => c);
    for (const [key, card] of Object.entries(t.italian?.cards ?? {})) {
      const skill = key.startsWith("attack-")
        ? "Calculation"
        : t.italian?.events.some((e) => e.key === key && e.mode === "Quiz")
          ? "Middlegame planning"
          : "Opening recall";
      if (skill === item.name) cards.push(card);
    }
    const memory = avg(
      cards.map((c) => retention(c, now)).filter((n) => n !== null),
    );
    const scores = log
      .slice(-12)
      .map((a) =>
        a.outcome === "failed" ? 0 : a.outcome === "assisted" ? 0.45 : 1,
      );
    const accuracy = avg(scores);
    const time = avg(
      log.flatMap((a) => (a.seconds === undefined ? [] : [a.seconds])),
    );
    return {
      name: item.name,
      mastery:
        accuracy === null
          ? null
          : 100 * (accuracy * 0.75 + (memory ?? accuracy) * 0.25),
      confidence:
        100 * Math.min(1, (independent.length + transfer.length) / 10),
      independent: ratio(independent),
      assisted: ratio(assisted),
      transfer: ratio(transfer),
      retention: memory === null ? null : memory * 100,
      seconds: time === null ? null : Math.round(time),
      failures: log.slice(-3).filter((a) => a.outcome === "failed").length,
      next: cards.length ? Math.min(...cards.map((c) => c.dueAt)) : null,
    };
  });
}
function entryCardKey(entry: RecordOfPlay) {
  return (
    entry.cardKey ??
    (entry.stage === "Quiz"
      ? "quiz:" + entry.id
      : (sharedCards.get(entry.id) ?? entry.id))
  );
}
function resolveLessonId(t: Training, key: string) {
  const current = activeUnit(t);
  const matching = t.log.filter((a) => entryCardKey(a) === key);
  const inActive = matching.findLast(
    (a) => !drillIndex[a.id] && unitFor(a.id) === current,
  );
  return inActive?.id ?? matching.at(-1)?.id ?? key.replace("quiz:", "");
}
export function reviews(t: Training, now = Date.now()) {
  return Object.entries(t.due)
    .sort(([, a], [, b]) => {
      const relearning = (card: typeof a) =>
        card.memory?.scheduleStatus === "learning" && card.dueAt <= now;
      return Number(relearning(b)) - Number(relearning(a)) || a.dueAt - b.dueAt;
    })
    .map(([key, card]) => {
      const rawId = key.replace("quiz:", "");
      if (drillIndex[rawId])
        return {
          task: { stage: "Trainer", id: rawId } as Task,
          label:
            item(drillIndex[rawId]).title + " · " + (drillIndex[rawId].i + 1),
          dueAt: card.dueAt,
        };
      const id = resolveLessonId(t, key);
      const stage = key.startsWith("quiz:") ? "Quiz" : "Review";
      const step = id.split("-").at(-1)!;
      const unit = step.startsWith("m")
        ? "Setup"
        : step.startsWith("d")
          ? "Deviation"
          : step.startsWith("s")
            ? "Scenario"
            : "Transfer";
      return {
        task: { stage, id } as Task,
        label:
          unitFor(id).course +
          " · Unit " +
          unitFor(id).number +
          " · " +
          (stage === "Quiz" ? "Quiz · " : "") +
          unit +
          " " +
          step.slice(1) +
          " · " +
          skill(id).name,
        dueAt: card.dueAt,
      };
    });
}
export function daily(
  t: Training,
  now: number,
  patterns: Record<string, number> = {},
) {
  const active = t.plan && now - t.plan.started < t.plan.days * day;
  const goal = active ? t.plan?.goal : undefined;
  const skills = breakdown(t, now);
  const weak = skills
    .filter((s) => s.mastery !== null)
    .sort((a, b) => a.mastery! - b.mastery!)[0];
  const due = reviews(t, now)
    .filter((r) => r.dueAt <= now)
    .map((r) => r.task);
  const tasks: Task[] = [];
  const samples = t.log.flatMap((a) => (a.seconds ? [a.seconds] : []));
  const seconds = Math.max(12, Math.min(60, avg(samples.slice(-20)) ?? 22));
  const limit = Math.max(1, Math.floor((t.minutes * 60) / seconds));
  function add(task: Task) {
    if (
      tasks.length < limit &&
      !tasks.some((a) => a.stage === task.stage && a.id === task.id)
    )
      tasks.push(task);
  }
  const failures = skills.find(
    (s) => s.failures >= 2 && s.name !== "Opening recall",
  );
  if (failures) {
    const legacyPrerequisite = graph.find(
      (s) => s.name === failures.name,
    )!.prerequisite;
    const missed = t.log.findLast(
      (a) => a.outcome === "failed" && skill(a.id).name === failures.name,
    );
    if (missed && !drillIndex[missed.id]) {
      const owner = unitFor(missed.id);
      const prerequisite =
        owner.id === firstUnit
          ? legacyPrerequisite
          : owner.main[
              Math.max(
                0,
                owner.main.indexOf(missed.id) < 0
                  ? owner.main.length - 1
                  : owner.main.indexOf(missed.id) - 1,
              )
            ];
      const key = missed.cardKey ?? sharedCards.get(missed.id) ?? missed.id;
      const guided = t.log.findLast(
        (a) => a.stage === "Guided" && a.id === prerequisite,
      );
      if (!guided || guided.at <= missed.at)
        add({ stage: "Guided", id: prerequisite });
      if (t.due[key]?.dueAt <= now)
        add({
          stage: key.startsWith("quiz:") ? "Quiz" : "Review",
          id: missed.id,
        });
    }
  }
  const current = activeUnit(t);
  const transfers = [
    ...current.transfer,
    ...Object.values(units)
      .filter(
        (u) =>
          u !== current &&
          t.log.some((a) => !drillIndex[a.id] && unitFor(a.id) === u),
      )
      .flatMap((u) => u.transfer),
  ];
  const unseen = transfers.find((id) => !t.log.some((a) => a.id === id));
  const weekly =
    unseen && t.plan && now - (t.lastTransfer ?? t.plan.started) >= 7 * day;
  for (const task of due) add(task);
  if (weekly) add({ stage: "Transfer", id: unseen });
  const unit = stages.flatMap((stage) =>
    path({ ...t, tasks: undefined, stage }).map((id) => ({ stage, id })),
  );
  const fresh = unit.filter(
    (task) => !t.log.some((a) => a.stage === task.stage && a.id === task.id),
  );
  const focus = graph.find((s) => s.name === goal);
  const practice = unit.filter(
    (a) =>
      ["Independent", "Deviation", "Scenario"].includes(a.stage) &&
      t.log.some((e) => e.id === a.id && e.stage === a.stage),
  );
  if (!due.length && practice.length) {
    const priority = practice
      .filter(
        (a) =>
          skill(a.id).name === weak?.name || (focus && belongs(focus, a.id)),
      )
      .sort(
        (a, b) =>
          Number(!!focus && belongs(focus, b.id)) -
            Number(!!focus && belongs(focus, a.id)) ||
          t.log.findLast((e) => e.id === a.id)!.at -
            t.log.findLast((e) => e.id === b.id)!.at,
      );
    for (const task of priority.slice(
      0,
      Math.min(limit - Number(fresh.length > 0), Math.ceil(limit / 4)),
    ))
      add(task);
  }
  // Reserve time, not a fixed number of moves. A scenario enters as a complete group.
  const extra: Task[] = [];
  const reserve = due.length
    ? 0
    : Math.min(
        Math.floor(limit * 0.4),
        Math.max(0, limit - tasks.length - Number(fresh.length > 0)),
      );
  let room = reserve;
  const profile = riskProfile(t, drillIndex, patterns);
  const weight = (d: DrillMeta) =>
    (d.module === "blunder" ? (profile[motif(d)] ?? 0) * 5 : 0) +
    (skill(d.id).name === weak?.name ? 3 : 0) +
    (skill(d.id).name === goal ? 2 : 0);
  const starts = Object.values(drillIndex).filter(
    (d) =>
      !d.i &&
      !t.log.some((a) => a.id === d.id) &&
      !t.drillBookmarks?.[d.module],
  );
  starts.sort((a, b) => weight(b) - weight(a) || a.n - b.n);
  for (const d of starts) {
    const group = tasksFor(d.module, d.n);
    const cost =
      d.module === "scenario"
        ? Math.ceil((d.n === 6 ? 300 : 150) / seconds)
        : d.module === "thinking"
          ? 3
          : d.module === "calculation"
            ? 3
            : 2;
    if (room < Math.max(cost, group.length) || group.some((a) => t.due[a.id]))
      continue;
    room -= Math.max(cost, group.length);
    extra.push(...group);
  }
  const openingLimit = limit - (reserve - room);
  for (const task of fresh) if (tasks.length < openingLimit) add(task);
  if (!tasks.length)
    for (const task of practice) if (tasks.length < openingLimit) add(task);
  for (const task of extra) add(task);
  const placementMiss = t.answers.indexOf(false);
  const initialFocus =
    placementMiss < 0
      ? undefined
      : skill(placementPath(t.answers)[placementMiss]);
  const reason = due.length
    ? "Recall due positions before continuing the unit."
    : failures
      ? "Rebuild the foundations for " + failures.name.toLowerCase() + "."
      : weekly
        ? "Test your plan in an unfamiliar position."
        : weak
          ? "Strengthen " + weak.name.toLowerCase() + " through practice."
          : initialFocus
            ? "Your placement suggests focusing on " +
              initialFocus.name.toLowerCase() +
              ". Start with the main line."
            : current.objective;
  return { tasks, reason };
}
export function startSession(
  t: Training,
  tasks: Task[],
  now: number,
  origin: "daily" | "review" = "daily",
): Training {
  if (!tasks.length) return t;
  return {
    ...resetStep(t, tasks[0].stage),
    tasks,
    origin,
    start: t.log.length,
    startedAt: now,
    manual: false,
  };
}

export function puzzleFocus(
  t: Training,
  profile?: PuzzleProfile | null,
  availableThemes?: Iterable<string>,
  reviewPatterns: Record<string, number> = {},
): WeakThemeFocus | null {
  const patterns = riskProfile(t, drillIndex, reviewPatterns);
  return resolveWeakThemes(patterns, profile, availableThemes)[0] ?? null;
}

export type CurriculumDailyCue = {
  completedModules: number;
  totalModules: number;
  dueCount: number;
  dueModule: ModuleCode | null;
  dueLessonId: string | null;
  nextModule: ModuleCode | null;
  nextTitle: string | null;
  reason: string | null;
  href: string;
};

export function curriculumDailyCue(
  progress: readonly CurriculumProgress[],
  signals: ExistingMasterySignals,
  now = Date.now(),
): CurriculumDailyCue {
  const summary = curriculumSummary(progress, signals, now);
  if (summary.dueCount > 0 && summary.dueModule) {
    const meta = MODULE_BY_CODE[summary.dueModule];
    const lessonParam = summary.dueLessonId
      ? `&lesson=${encodeURIComponent(summary.dueLessonId)}`
      : "";
    return {
      ...summary,
      nextTitle: meta.title,
      reason: `Review Module ${meta.code}: ${meta.title} from your curriculum.`,
      href: `#curriculum?module=${meta.code}&review=1${lessonParam}`,
    };
  }
  if (summary.nextModule) {
    const meta = MODULE_BY_CODE[summary.nextModule];
    return {
      ...summary,
      nextTitle: meta.title,
      reason: null,
      href: `#curriculum?module=${meta.code}`,
    };
  }
  return {
    ...summary,
    nextTitle: null,
    reason: null,
    href: "#curriculum",
  };
}
