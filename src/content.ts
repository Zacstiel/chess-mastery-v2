import { Chess, type Square } from "chess.js";
import { curriculum } from "./curriculum";
import { notes } from "./notes";
import {
  firstUnit,
  unitFor,
  units,
  type Lesson,
  type Question,
} from "./academy";

type Entry = Lesson & {
  purpose: string;
  position: string;
  claim?: string;
  continuation: string | null;
};

export const lessons: Record<string, Lesson> = {};

const pieces: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

function coach(entry: Entry, id: string, key: string) {
  const { san, from, to, claim, purpose, choices, continuation, moves } = entry;
  const copy = curriculum[id];
  const opponent = moves.length % 2 ? "White" : "Black";
  const piece =
    pieces[new Chess(entry.position + " 0 1").get(from as Square)!.type];
  const reply = choices[san].reply;
  const error = Object.entries(choices)
    .filter(([, c]) => c.loss >= 125 && c.capture)
    .sort((a, b) => a[1].loss - b[1].loss)[0];
  const target = claim?.split(" ")[1];
  const position = target
    ? "From " +
      from +
      ", the " +
      piece +
      " reaches " +
      to +
      " and controls " +
      target +
      "."
    : san === "O-O"
      ? "Castling also brings your rook to the f-file."
      : "Your " +
        piece +
        " moves from " +
        from +
        " to " +
        to +
        ". Check which lines open up behind it.";
  const threat = choices[san].capture
    ? opponent +
      " can play " +
      reply +
      " to take your " +
      pieces[choices[san].capture!] +
      "."
    : opponent + " can answer with " + reply + ". " + copy.threat;
  const mistake = error
    ? "After " +
      error[0] +
      ", " +
      opponent +
      " can play " +
      error[1].reply +
      " and take your " +
      pieces[error[1].capture!] +
      "."
    : copy.mistake;
  const next = continuation
    ? "After " +
      continuation +
      ", " +
      (key.startsWith("s") ? "reassess the plan. " : "check what changed. ") +
      copy.plan.split(". ")[0] +
      "."
    : copy.plan;
  return [
    purpose,
    position,
    threat,
    mistake,
    next,
    key.startsWith("s") ? copy.plan.split(". ")[0] + "." : copy.objective,
    target
      ? "Which move improves control of " + target + "?"
      : moves.length
        ? "Look at the position after " +
          moves.at(-1) +
          ". Which piece could improve?"
        : "Look for a way to influence the central squares.",
    "Consider the " + piece + " on " + from + ".",
  ];
}

const transferGoals: Record<string, string> = {
  x1: "Support d4 and free the bishop on f1.",
  x2: "Develop the kingside knight and add a defender to d4.",
  x3: "Develop the f1 bishop before resolving the bishop tension.",
  x4: "Cover b2 with the queen while keeping it off the b-file.",
  x5: "Preserve the f4 bishop along its current diagonal.",
  x6: "Resolve the c5 tension before Black captures the bishop.",
  x7: "Challenge d5 with the c-pawn while Black prepares a fianchetto.",
  x8: "Reinforce the d-pawn and prepare to castle.",
  x9: "Take on c5 while the h5 knight targets f4.",
  x10: "Bring the queen off the back rank to support the bishop on f4.",
  x11: "Place the queen behind the e-pawn before opening the center.",
  x12: "Retreat from the c-pawn and keep the bishop behind e4.",
  x13: "Remove the advanced pawn before it disrupts the queenside.",
  x14: "Resolve the tension on d4 now that the knight has recaptured.",
  x15: "Recover the pawn on c3 and keep the rook on c1.",
};

export function installPrompts(prompts: Record<string, Question>) {
  for (const unit of Object.values(units)) {
    if (unit.id === firstUnit) continue;
    const copy = curriculum[unit.id];
    unit.quiz.forEach((key, q) => {
      prompts[key] = copy.quiz[q];
    });
  }
}

const unitLoaders: Record<string, () => Promise<{ default: unknown }>> = {
  london2: () => import("./units/london2.json", { with: { type: "json" } }),
  italian: () => import("./units/italian.json", { with: { type: "json" } }),
  english: () => import("./units/english.json", { with: { type: "json" } }),
  caro: () => import("./units/caro.json", { with: { type: "json" } }),
  qgd: () => import("./units/qgd.json", { with: { type: "json" } }),
  anti: () => import("./units/anti.json", { with: { type: "json" } }),
  englishblack: () =>
    import("./units/englishblack.json", { with: { type: "json" } }),
  reti: () => import("./units/reti.json", { with: { type: "json" } }),
};

const pending = new Map<string, Promise<void>>();

export function loadUnit(unitId: string): Promise<void> {
  const existing = pending.get(unitId);
  if (existing) return existing;
  const promise = (async () => {
    if (unitId === firstUnit) {
      const mod = await import("./london.json", { with: { type: "json" } });
      Object.assign(lessons, mod.default as Record<string, Lesson>);
      return;
    }
    const loader = unitLoaders[unitId];
    if (!loader) return;
    const mod = await loader();
    const entries = mod.default as Record<string, Entry>;
    for (const [key, entry] of Object.entries(entries)) {
      const [id, step] = key.split("-");
      lessons[key] = entry;
      notes[key] = coach(entry, id, step);
    }
  })().catch((err) => {
    pending.delete(unitId);
    throw err;
  });
  pending.set(unitId, promise);
  return promise;
}

export function loadTransfers(): Promise<void> {
  const existing = pending.get("transfers");
  if (existing) return existing;
  const promise = (async () => {
    const mod = await import("./transfer.json", { with: { type: "json" } });
    const data = mod.default as Record<string, Lesson>;
    for (const [id, item] of Object.entries(data)) {
      lessons[id] = item;
      const answer = item.choices[item.san];
      notes[id] = [
        transferGoals[id],
        "The move connects " + item.from + " and " + item.to + ".",
        "Black can respond with " + answer.reply + ".",
        "Check what changed after " +
          item.moves.at(-1) +
          " before following a familiar sequence.",
        "After " + answer.reply + ", check captures and threats again.",
        "Compare the center with the position you practiced.",
        "Look at the consequences of " + item.moves.at(-1) + ".",
        "Consider the piece on " + item.from + ".",
      ];
    }
  })().catch((err) => {
    pending.delete("transfers");
    throw err;
  });
  pending.set("transfers", promise);
  return promise;
}

export function loadLesson(id: string): Promise<void> {
  if (/^x\d+$/.test(id)) return loadTransfers();
  return loadUnit(unitFor(id).id);
}

export function loadAllUnits(): Promise<void[]> {
  return Promise.all([
    loadUnit(firstUnit),
    loadTransfers(),
    ...Object.keys(unitLoaders).map(loadUnit),
  ]);
}
