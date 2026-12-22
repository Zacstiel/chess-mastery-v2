import { Chess, type Color } from "chess.js";
import type { ReviewCard, Outcome } from "./schedule";
export type Config = {
  level: number;
  color: Color | "random";
  minutes: number;
  increment: number;
  takeback: boolean;
  hints: boolean;
  source: string;
  objective: string;
};
export type Times = Record<Color, number>;
export type Match = {
  id: string;
  at: number;
  side: Color;
  level: number;
  config: Config;
  fen: string;
  moves: string[];
  times: Times;
  snapshots: Times[];
  assisted: boolean;
  result?: string;
  reason?: string;
  hint?: number;
};
export type Profile = {
  id: "main";
  config: Config;
  level: number;
  scores: number[];
  played: number;
  wins: number;
};
export type Progress = ReviewCard & {
  id: string;
  days: string[];
  attempts: number;
};
export type Trial = {
  id: string;
  exercise: string;
  at: number;
  outcome: Outcome;
};
export type Practice = {
  id: "active";
  index: number;
  mode: "Learn" | "Practice" | "Test" | "Review";
  fen: string;
  moves: string[];
  hint: number;
  assisted: boolean;
};
export type GamesBackup = {
  matches: Match[];
  profiles: Profile[];
  progress: Progress[];
  trials: Trial[];
  practice: Practice[];
};
export function reconstruct(s: { fen: string; moves: string[] }) {
  const g = new Chess(s.fen);
  for (const m of s.moves) {
    if (m === "--" || g.move(m, { strict: true }).san !== m)
      throw Error("Invalid move");
  }
  return g;
}
export function elapsed(times: Times, side: Color, ms: number) {
  return { ...times, [side]: Math.max(0, times[side] - Math.max(0, ms)) };
}
export function undo(m: Match) {
  const i = m.moves.length - (reconstruct(m).turn() === m.side ? 2 : 1);
  if (i < 0) return m;
  return {
    ...m,
    times: m.snapshots[i],
    snapshots: m.snapshots.slice(0, i),
    moves: m.moves.slice(0, i),
    assisted: true,
    hint: 0,
  };
}
export function validateGames(
  raw: unknown,
  revive: (v: unknown) => ReviewCard | null,
) {
  const a = raw as GamesBackup;
  function valid(x: unknown): asserts x {
    if (!x) throw Error("Invalid play backup");
  }
  const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
  for (const rows of [
    a.matches,
    a.profiles,
    a.progress,
    a.trials,
    a.practice,
  ]) {
    valid(
      Array.isArray(rows) &&
        rows.every((r) => typeof r.id === "string" && r.id) &&
        new Set(rows.map((r) => r.id)).size === rows.length,
    );
  }
  for (const r of [...a.matches, ...a.profiles]) {
    const c = r.config;
    valid(
      natural(r.level) &&
        r.level <= 4 &&
        Number.isInteger(c.level) &&
        c.level >= -1 &&
        c.level <= 4 &&
        ["w", "b", "random"].includes(c.color) &&
        natural(c.minutes) &&
        c.minutes <= 90 &&
        natural(c.increment) &&
        c.increment <= 60 &&
        typeof c.hints === "boolean" &&
        typeof c.takeback === "boolean" &&
        typeof c.source === "string" &&
        typeof c.objective === "string",
    );
  }
  for (const p of a.profiles)
    valid(
      p.id === "main" &&
        natural(p.played) &&
        natural(p.wins) &&
        p.wins <= p.played &&
        Array.isArray(p.scores) &&
        p.scores.length <= 5 &&
        p.scores.every((n) => [0, 0.5, 1].includes(n)),
    );
  for (const m of [...a.matches, ...a.practice]) {
    valid(
      typeof m.fen === "string" &&
        Array.isArray(m.moves) &&
        m.moves.length <= 2000 &&
        typeof m.assisted === "boolean" &&
        natural(m.hint ?? 0) &&
        (m.hint ?? 0) <= 5,
    );
    reconstruct(m);
  }
  for (const m of a.matches)
    valid(
      natural(m.at) &&
        ["w", "b"].includes(m.side) &&
        (!m.result || ["1-0", "0-1", "1/2-1/2", "*"].includes(m.result)) &&
        Array.isArray(m.snapshots) &&
        m.snapshots.length === m.moves.length &&
        [...m.snapshots, m.times].every((t) =>
          [t.w, t.b].every((n) => Number.isFinite(n) && n >= 0),
        ),
    );
  for (const p of a.practice)
    valid(
      p.id === "active" &&
        natural(p.hint) &&
        natural(p.index) &&
        p.index < 16 &&
        ["Learn", "Practice", "Test", "Review"].includes(p.mode),
    );
  for (const p of a.progress) {
    const card = revive(p);
    valid(
      card &&
        /^ending-([0-9]|1[0-5])$/.test(p.id) &&
        natural(p.attempts) &&
        Array.isArray(p.days) &&
        p.days.every((d) => typeof d === "string"),
    );
    Object.assign(p, card);
  }
  for (const t of a.trials)
    valid(
      natural(t.at) &&
        ["clean", "failed", "assisted"].includes(t.outcome) &&
        a.progress.some((p) => p.id === t.exercise),
    );
  return a;
}
