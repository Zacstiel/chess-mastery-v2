import black from "./black.json" with { type: "json" };
import white from "./white.json" with { type: "json" };
import { Chess } from "chess.js";
import { curriculum } from "./curriculum";
import { notes } from "./notes";
import { units, sharedCards, type Lesson, type Question } from "./academy";

type Entry = Lesson & {
  purpose: string;
  position: string;
  claim?: string;
  continuation: string | null;
};
const routes: Record<string, Record<string, Entry>> = { white, black };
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
    pieces[
      new Chess(entry.position + " 0 1").get(from as import("chess.js").Square)!
        .type
    ];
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

export function install(
  lessons: Record<string, Lesson>,
  prompts: Record<string, Question>,
) {
  const seen = new Map<string, string>();
  for (const [id, l] of Object.entries(lessons)) {
    const g = new Chess();
    for (const m of l.moves) g.move(m);
    seen.set(g.fen().split(" ").slice(0, 4).join(" ") + " " + l.san, id);
  }
  for (const [color, entries] of Object.entries(routes)) {
    for (const [key, entry] of Object.entries(entries)) {
      const [id, step] = key.split("-");
      const copy = curriculum[id];
      const unit =
        units[id] ??
        (units[id] = {
          id,
          side: color === "white" ? "w" : "b",
          number: id === "london2" ? 2 : 1,
          course: copy.course,
          chapter: copy.chapter,
          title: copy.title,
          objective: copy.objective,
          main: [],
          deviation: [],
          scenario: [],
          quiz: [],
          transfer: [],
        });
      const path = step.startsWith("m")
        ? unit.main
        : step.startsWith("d")
          ? unit.deviation
          : step.startsWith("s")
            ? unit.scenario
            : unit.transfer;
      path.push(key);
      lessons[key] = entry;
      notes[key] = coach(entry, id, step);
      const q = ["m6", "d1", "s1", "s5"].indexOf(step);
      if (q >= 0) {
        prompts[key] = copy.quiz[q];
        unit.quiz.push(key);
      }
      const identity = entry.position + " " + entry.san;
      const match = seen.get(identity);
      if (match) sharedCards.set(key, match);
      else seen.set(identity, key);
    }
  }
}
