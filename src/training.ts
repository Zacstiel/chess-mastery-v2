import { drills, type Draft } from "./drills";
import { install } from "./content";
import { Chess } from "chess.js";
import { notes } from "./notes";
import data from "./london.json" with { type: "json" };
import transfer from "./transfer";
import { schedule, type Outcome, type ReviewCard } from "./schedule";

import {
  activeUnit,
  firstUnit,
  units,
  sharedCards,
  type Lesson,
} from "./academy";
export const lessons: Record<string, Lesson> = { ...data, ...transfer };
export const core = Object.keys(lessons).filter((k) => k.startsWith("m"));
export const scenario = Object.keys(lessons).filter((k) => k.startsWith("s"));
export const stages = [
  "Learn",
  "Guided",
  "Independent",
  "Deviation",
  "Scenario",
  "Quiz",
] as const;
export type Stage =
  | (typeof stages)[number]
  | "Placement"
  | "Home"
  | "Review"
  | "Transfer"
  | "Trainer"
  | "Summary";
export const prompts: Record<
  string,
  [string, string, string, string, number, string]
> = {
  m2: [
    "Which piece risks being shut in when White builds the pawn chain?",
    "The c1 bishop",
    "The g1 knight",
    "The a1 rook",
    0,
    "The e-pawn can close the diagonal from c1. Activate that bishop first.",
  ],
  m3: [
    "What does the pawn on d4 control?",
    "d5 and e4",
    "c5 and e5",
    "c4 and e4",
    1,
    "Pawns attack diagonally, one rank ahead.",
  ],
  m5: [
    "Where is Black applying pawn pressure?",
    "h2",
    "f4",
    "d4",
    2,
    "The pawn on c5 attacks d4. Reinforce the center before continuing.",
  ],
  m6: [
    "Which square can a knight on d2 support?",
    "e4",
    "d4",
    "b4",
    0,
    "A knight on d2 reaches e4 in a single jump.",
  ],
  m7: [
    "Which diagonal gives the light-squared bishop a view of h7?",
    "f1–b5",
    "d3–h7",
    "c1–h6",
    1,
    "From d3 the bishop looks through e4, f5 and g6.",
  ],
  m8: [
    "Which move secures the king and activates a rook?",
    "A queen move",
    "A pawn push",
    "Kingside castling",
    2,
    "The king can move to g1 and the rook to f1 in one turn.",
  ],
  d5: [
    "What changed with Black’s last move?",
    "The queen targets b2",
    "The knight attacks h2",
    "White is in check",
    0,
    "The queen on b6 has a clear line to b2.",
  ],
  s9: [
    "Both kings have castled. What deserves attention first?",
    "A forced mate on h7",
    "Pressure from c5 on d4",
    "An attack on the a1 rook",
    1,
    "The center is still contested. Prepare the break before opening more lines.",
  ],
  s11: [
    "Why does the central break work here?",
    "Castling always makes it safe",
    "Black has no central pawns",
    "The d-pawn left d4 with tempo and the bishop supports e4",
    2,
    "The exchange drove the knight back. Earlier, after Re1 and ...Bb7, an immediate e4 allows ...cxd4.",
  ],
  s12: [
    "What changed after the black pawn advanced?",
    "The d4 pawn attacks c3",
    "White is in check",
    "The queens were traded",
    0,
    "The pawn on d4 attacks c3. A rook can support c3 from c1.",
  ],
  s15: [
    "Which piece did Black just attack?",
    "The rook on c1",
    "The bishop on f4",
    "The queen on d1",
    1,
    "The e5 pawn attacks f4. Move the bishop to safety.",
  ],
};
install(lessons, prompts);
export function placementPath(answers: boolean[]) {
  const ids = ["m2"];
  ids.push(answers[0] ? "m5" : "m3");
  ids.push(answers[1] ? "d5" : "m8");
  ids.push(answers[2] ? "s12" : "m7");
  ids.push(answers[3] ? "s15" : "m6");
  return ids;
}
export type RecordOfPlay = {
  id: string;
  stage: Stage;
  outcome: Outcome;
  san: string;
  at: number;
  seconds?: number;
  assisted?: boolean;
  solo?: boolean;
  sessionStart?: number;
  firstTransfer?: boolean;
  cardKey?: string;
};
type Cursor = Pick<
  Training,
  | "stage"
  | "index"
  | "hint"
  | "missed"
  | "played"
  | "answer"
  | "queue"
  | "start"
  | "startedAt"
  | "draft"
  | "origin"
  | "tasks"
  | "seconds"
>;
export type Task = { stage: Stage; id: string };
export type Training = {
  draft?: Draft;
  drillBookmarks?: Record<string, Cursor>;
  unitId?: string;
  parked?: Record<
    string,
    { daily?: Cursor; bookmarks?: Partial<Record<Stage, Cursor>> }
  >;
  origin?: "daily" | "review" | "manual";
  tasks?: Task[];
  seconds?: number;
  plan?: { days: number; goal: string; started: number };
  lastTransfer?: number;
  version?: number;
  revision?: number;
  manual?: boolean;
  daily?: Cursor;
  bookmarks?: Partial<Record<Stage, Cursor>>;
  lessonId: string;
  stage: Stage;
  index: number;
  answers: boolean[];
  hint: number;
  missed: boolean;
  played: string;
  answer?: number;
  log: RecordOfPlay[];
  due: Record<string, ReviewCard>;
  queue: string[];
  start: number;
  minutes: number;
  startedAt: number;
};
export const initial: Training = {
  lessonId: "london-1",
  stage: "Placement",
  index: 0,
  answers: [],
  hint: 0,
  missed: false,
  played: "",
  log: [],
  due: {},
  queue: [],
  start: 0,
  minutes: 15,
  startedAt: 0,
};
export function path(t: Training) {
  if (t.tasks?.length) return t.tasks.map((task) => task.id);
  const unit = activeUnit(t);
  switch (t.stage) {
    case "Placement":
      return placementPath(t.answers);
    case "Deviation":
      return unit.deviation;
    case "Scenario":
      return unit.scenario;
    case "Quiz":
      return unit.quiz;
    case "Review":
      return t.queue;
    default:
      return unit.main;
  }
}
export function switchUnit(t: Training, id: string): Training {
  if (!units[id] || t.stage === "Placement") return t;
  const current = activeUnit(t).id;
  const parked = {
    ...t.parked,
    [current]: { daily: t.daily, bookmarks: t.bookmarks },
  };
  const target = parked[id];
  return {
    ...resetStep(t, "Home"),
    unitId: id,
    parked,
    bookmarks: target?.bookmarks,
    daily: target?.daily,
    manual: false,
    tasks: undefined,
  };
}
export function grade(id: string, san: string) {
  const lesson = lessons[id];
  if (san === lesson.san) return "Repertoire move";
  const { loss } = lesson.choices[san];
  if (loss <= 65) return "Valid Alternative";
  if (loss < 125) return "Inaccuracy";
  if (loss < 300) return "Mistake";
  return "Blunder";
}
export function meetsPlan(id: string, san: string) {
  if (san === lessons[id].san) return true;
  const equivalents: Record<string, string[]> = {
    s12: ["cxd4", "Qc2"],
    s13: ["cxd4"],

    s15: ["Bd2"],
    "london2-s2": ["Bd3", "Qd3"],
    "london2-s5": ["Bh2"],
    "italian-s3": ["Re1", "Qe2"],
    "italian-s4": ["Qe2"],
    "english-s1": ["Qc2"],
    "english-s5": ["Bd2", "Qc2"],
    "caro-s4": ["Na5"],
    "englishblack-s2": ["Qd7"],
    "englishblack-s5": ["Bf6"],
  };
  return (
    equivalents[id]?.includes(san) && grade(id, san) === "Valid Alternative"
  );
}
const alternatives: Record<string, string> = {
  "m1:e4":
    "This opens the f1 bishop and leads to a different opening. The London starts with the d-pawn.",
  "m2:Nf3":
    "You develop a knight first. Keep the c1 diagonal clear for the bishop.",
  "d5:Qc2":
    "You defend b2 while keeping queens on the board. Our line offers an exchange.",
  "s9:Re1":
    "You bring the rook to the e-file. After ...Bb7, pushing e4 immediately allows ...cxd4.",
  "s10:Bxe5":
    "The bishop retakes, but your d-pawn stays on d4. Our pawn recapture pushes the f6 knight back.",
  "s12:Qc2":
    "Your queen backs c3 while leaving the rook on a1. The model keeps the queen free.",
  "s13:cxd4":
    "You handle the d4 tension first. Our line resolves the attack on e5 first.",
  "s14:Qc2":
    "You activate the queen behind c3. The model improves the d2 knight first.",
  "s15:Bd2": "Your bishop escapes the attack but gives up pressure on e5.",
  "s12:cxd4":
    "You resolve the tension immediately. The rook move keeps more options open.",
};
export function feedback(id: string, san: string) {
  const lesson = lessons[id];
  const candidate = lesson.choices[san];
  const game = new Chess();
  for (const move of lesson.moves) game.move(move);
  const move = game.move(san);
  const reply = game.move(candidate.reply);
  const piece = {
    p: "pawn",
    n: "knight",
    b: "bishop",
    r: "rook",
    q: "queen",
    k: "king",
  };
  const response = game.isCheckmate()
    ? "ends the game by checkmate"
    : reply.captured
      ? "takes your " + piece[reply.captured] + " on " + reply.to
      : game.isCheck()
        ? "gives check"
        : "is a possible reply";
  if (grade(id, san) === "Valid Alternative")
    return (
      alternatives[id + ":" + san] ??
      "Your " +
        piece[move.piece] +
        " goes to " +
        move.to +
        ". " +
        reply.san +
        " " +
        response +
        ". The model prioritizes a different goal. " +
        notes[id][0]
    );
  return (
    "After " +
    san +
    ", " +
    reply.san +
    " " +
    response +
    ". Look again before committing."
  );
}
export function resetStep(t: Training, stage: Stage, index = 0): Training {
  return {
    ...t,
    stage,
    index,
    seconds: undefined,
    draft: undefined,
    played: "",
    hint: 0,
    missed: false,
    answer: undefined,
  };
}
function cursor(t: Training): Cursor {
  const {
    stage,
    index,
    hint,
    missed,
    played,
    answer,
    queue,
    start,
    startedAt,
    tasks,
    origin,
    draft,
    seconds,
  } = t;
  return {
    stage,
    index,
    hint,
    missed,
    played,
    answer,
    queue,
    start,
    startedAt,
    tasks,
    origin,
    draft,
    seconds,
  };
}
export function park(t: Training): Training {
  if (t.stage === "Trainer" && t.manual) {
    const module = drills[path(t)[t.index]].module;
    return {
      ...resetStep(t, "Home"),
      tasks: undefined,
      manual: false,
      drillBookmarks: { ...t.drillBookmarks, [module]: cursor(t) },
    };
  }
  const saved = t.manual
    ? { bookmarks: { ...t.bookmarks, [t.stage]: cursor(t) } }
    : { daily: t.daily ?? cursor(t) };
  return { ...resetStep(t, "Home"), ...saved, tasks: undefined, manual: false };
}
export function openStage(t: Training, stage: Stage, now: number): Training {
  const saved = t.bookmarks?.[stage];
  return {
    ...resetStep(t, stage),
    tasks: undefined,
    start: t.log.length,
    startedAt: now,
    ...saved,
    origin: "manual",
    manual: true,
  };
}
export function advance(t: Training, now: number): Training {
  const ids = path(t);
  const id = ids[t.index];
  let next = { ...t };
  const quiz = t.stage === "Quiz" || t.stage === "Placement";
  const correct = quiz ? t.answer === prompts[id][4] : true;
  if (t.stage === "Placement") next.answers = [...t.answers, correct];
  else {
    const outcome: Outcome =
      !correct || t.missed
        ? "failed"
        : t.hint || t.stage === "Learn" || t.stage === "Guided"
          ? "assisted"
          : "clean";
    const assisted = !!t.hint || t.stage === "Learn" || t.stage === "Guided";
    const firstTransfer = t.stage === "Transfer";
    const cardKey =
      t.stage === "Quiz" ? "quiz:" + id : (sharedCards.get(id) ?? id);
    const entry: RecordOfPlay = {
      id,
      stage: t.stage,
      outcome,
      san: t.played,
      at: now,
      seconds: t.seconds,
      assisted,
      solo: t.manual,
      sessionStart: t.start,
      firstTransfer,
      cardKey,
    };
    next.log = [...t.log, entry];
    if (firstTransfer) next.lastTransfer = now;
    if (!["Guided", "Learn"].includes(t.stage)) {
      const previous = t.due[cardKey];
      const recent = t.log
        .filter(
          (a) =>
            (a.cardKey ??
              (a.stage === "Quiz"
                ? "quiz:" + a.id
                : (sharedCards.get(a.id) ?? a.id))) === cardKey &&
            !["Learn", "Guided"].includes(a.stage),
        )
        .slice(-2);
      const easy =
        (t.seconds ?? Infinity) < 8 &&
        recent.length === 2 &&
        recent.every(
          (a) => a.outcome === "clean" && (a.seconds ?? Infinity) < 12,
        );
      if (!previous || previous.dueAt <= now || outcome === "failed") {
        next.due = {
          ...t.due,
          [cardKey]: schedule(cardKey, previous, outcome, now, easy),
        };
      }
    }
  }
  if (t.tasks?.length) {
    const following = t.tasks[t.index + 1];
    if (following) return resetStep(next, following.stage, t.index + 1);
    if (t.manual && t.stage === "Trainer") {
      const drillBookmarks = { ...t.drillBookmarks };
      delete drillBookmarks[drills[id].module];
      return {
        ...resetStep(next, "Home"),
        manual: false,
        tasks: undefined,
        drillBookmarks,
      };
    }
    return { ...resetStep(next, "Summary"), tasks: undefined };
  }
  if (t.index + 1 < ids.length) return resetStep(next, t.stage, t.index + 1);
  if (t.manual) {
    const bookmarks = { ...t.bookmarks };
    delete bookmarks[t.stage];
    return { ...resetStep(next, "Home"), manual: false, bookmarks };
  }
  if (t.stage === "Placement") return resetStep(next, "Home");
  if (t.stage === "Review" || t.stage === "Quiz")
    return resetStep(next, "Summary");
  const index = stages.findIndex((stage) => stage === t.stage);
  return resetStep(next, stages[index + 1]);
}

function backfillLog(log: RecordOfPlay[]): RecordOfPlay[] {
  return log.map((entry) =>
    entry.cardKey
      ? entry
      : {
          ...entry,
          cardKey:
            entry.stage === "Quiz"
              ? "quiz:" + entry.id
              : (sharedCards.get(entry.id) ?? entry.id),
        },
  );
}

// Preserve the original deadline even when Phase 3 did not record enough attempts to estimate memory.
export function migrate(saved: Training, now: number): Training {
  if (saved.version === 6) return saved;
  const log = backfillLog(saved.log);
  if (saved.version === 5) return { ...saved, log, version: 6 };
  if (saved.version === 4)
    return { ...saved, log, version: 6, unitId: firstUnit };
  const due: Training["due"] = {};
  for (const [id, legacy] of Object.entries(saved.due)) {
    let card: ReviewCard | undefined;
    for (const event of log.filter(
      (x) => x.id === id && !["Learn", "Guided", "Quiz"].includes(x.stage),
    )) {
      if (!card || event.at >= card.dueAt || event.outcome === "failed")
        card = schedule(id, card, event.outcome, event.at);
    }
    due[id] = {
      dueAt: legacy.dueAt,
      memory: card?.memory
        ? { ...card.memory, dueAt: new Date(legacy.dueAt) }
        : undefined,
    };
  }
  return {
    ...saved,
    log,
    due,
    version: 6,
    unitId: firstUnit,
    plan: { goal: "Opening recall", days: 30, started: now },
  };
}
