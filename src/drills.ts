import calculation from "./drills-calculation.json" with { type: "json" };
import positional from "./drills-positional.json" with { type: "json" };
import blunder from "./drills-blunder.json" with { type: "json" };
import thinking from "./drills-thinking.json" with { type: "json" };
import scenario from "./drills-scenario.json" with { type: "json" };
import { drillCopy } from "./drillCopy";
import type { Training, Task } from "./training";
export type Drill = {
  id: string;
  module: string;
  n: number;
  i: number;
  moves: string[];
  side: string;
  line: string[];
  targets: string[];
  fen: string;
  choices: Record<
    string,
    { loss: number; reply: string; capture: string | null }
  >;
};
export type Draft = {
  checks?: number;
  picks?: string[];
  remaining?: number;
  tokens?: string[];
  san?: string;
  input?: string;
  blind?: boolean;
  source?: string;
  result?: string;
  timedOut?: boolean;
  promo?: string;
  prediction?: string;
};
const bank: Drill[] = [
  ...scenario,
  ...thinking,
  ...blunder,
  ...positional,
  ...calculation,
].map((d) => ({
  ...d,
  choices: Object.fromEntries(
    Object.entries(d.choices).filter(([, value]) => value),
  ) as Drill["choices"],
}));
export const drills: Record<string, Drill> = Object.fromEntries(
  bank.map((d) => [d.id, d]),
);
export const modules = Object.keys(drillCopy).filter((name) =>
  bank.some((d) => d.module === name),
);
export function item(d: Drill) {
  return drillCopy[d.module].items[d.n];
}
export function group(name: string, n: number) {
  return bank.filter((d) => d.module === name && d.n === n);
}
export function tasksFor(name: string, n: number): Task[] {
  return group(name, n).map((d) => ({ stage: "Trainer", id: d.id }));
}
export function hub(t: Training) {
  const played = new Set(t.log.map((e) => e.id));
  return modules.map((id) => {
    const { title, description, items } = drillCopy[id];
    const rows = items.map((info, n) => ({
      title: info.title,
      done: group(id, n).every((d) => played.has(d.id)),
    }));
    return {
      id,
      title,
      description,
      items: rows,
      total: rows.length,
      done: rows.filter((r) => r.done).length,
      resume: !!t.drillBookmarks?.[id],
    };
  });
}
export function beginDrill(
  t: Training,
  name: string,
  chosen?: number,
): Training {
  const saved = t.drillBookmarks?.[name];
  const module = hub(t).find((m) => m.id === name);
  if (!module) return t;
  if (saved && chosen === undefined) return { ...t, ...saved, manual: true };
  const unseen = module.items.findIndex((d) => !d.done);
  const n = chosen ?? (unseen < 0 ? 0 : unseen);
  const tasks = tasksFor(name, n);
  if (!tasks.length) return t;
  return {
    ...t,
    stage: "Trainer",
    origin: "manual",
    manual: true,
    tasks,
    index: 0,
    hint: 0,
    missed: false,
    played: "",
    draft: undefined,
    answer: undefined,
    seconds: undefined,
    start: t.log.length,
    startedAt: Date.now(),
  };
}
