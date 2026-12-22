import { drillCopy } from "./drillCopy";
import type { Training, Task } from "./training";
export type DrillMeta = {
  id: string;
  module: string;
  n: number;
  i: number;
};
export type Drill = DrillMeta & {
  moves: string[];
  side: string;
  line: string[];
  targets: string[];
  fen: string;
  safeSan?: string;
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
export const modules = Object.keys(drillCopy);
export const drillIndex: Record<string, DrillMeta> = Object.fromEntries(
  modules.flatMap((module) =>
    Array.from({ length: 8 }, (_, n) =>
      Array.from({ length: module === "scenario" ? 5 : 1 }, (_, i) => {
        const id = `${module}-${n}-${i}`;
        return [id, { id, module, n, i }];
      }),
    ).flat(),
  ),
);
export const drills: Record<string, Drill> = {};

const loaders: Record<string, () => Promise<{ default: unknown }>> = {
  scenario: () => import("./drills-scenario.json", { with: { type: "json" } }),
  thinking: () => import("./drills-thinking.json", { with: { type: "json" } }),
  blunder: () => import("./drills-blunder.json", { with: { type: "json" } }),
  positional: () =>
    import("./drills-positional.json", { with: { type: "json" } }),
  calculation: () =>
    import("./drills-calculation.json", { with: { type: "json" } }),
};

const pending = new Map<string, Promise<void>>();
export function loadDrillModule(name: string): Promise<void> {
  const existing = pending.get(name);
  if (existing) return existing;
  const loader = loaders[name];
  if (!loader) return Promise.resolve();
  const promise = loader()
    .then((mod) => {
      const rows = mod.default as Drill[];
      for (const d of rows) {
        drills[d.id] = {
          ...d,
          choices: Object.fromEntries(
            Object.entries(d.choices).filter(([, value]) => value),
          ) as Drill["choices"],
        };
      }
    })
    .catch((err) => {
      pending.delete(name);
      throw err;
    });
  pending.set(name, promise);
  return promise;
}
export function loadAllDrills(): Promise<void[]> {
  return Promise.all(modules.map(loadDrillModule));
}
export function item(d: Pick<DrillMeta, "module" | "n">) {
  return drillCopy[d.module].items[d.n];
}
export function groupIds(name: string, n: number): string[] {
  return Object.values(drillIndex)
    .filter((d) => d.module === name && d.n === n)
    .map((d) => d.id);
}
export function group(name: string, n: number): Drill[] {
  return groupIds(name, n).flatMap((id) => (drills[id] ? [drills[id]] : []));
}
export function tasksFor(name: string, n: number): Task[] {
  return groupIds(name, n).map((id) => ({ stage: "Trainer", id }));
}
export function hub(t: Training) {
  const played = new Set(t.log.map((e) => e.id));
  return modules.map((id) => {
    const { title, description, items } = drillCopy[id];
    const rows = items.map((info, n) => ({
      title: info.title,
      done: groupIds(id, n).every((drillId) => played.has(drillId)),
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
