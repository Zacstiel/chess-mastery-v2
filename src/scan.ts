import { Chess } from "chess.js";
import { checklist } from "./drillCopy";
import type { Drill } from "./drills";
import type { Training } from "./training";

export type Check = {
  prompt: string;
  right: string;
  wrong: string;
  why: string;
};
export function scan(d: Drill, t: Training): Check[] {
  if (d.module !== "thinking") return [];
  const g = new Chess();
  for (const m of d.moves) g.move(m);
  const last = g.history({ verbose: true }).at(-1)!;
  const own = g
    .board()
    .flat()
    .filter((p) => p?.color === g.turn());
  const attacked = own.filter((p) =>
    g.attackers(p!.square, last.color).includes(last.to),
  );
  const loose = own.filter(
    (p) =>
      p!.type !== "k" &&
      !g.isAttacked(p!.square, g.turn()) &&
      g.isAttacked(p!.square, last.color),
  );
  const checks = g.moves().filter((m) => m.includes("+") || m.includes("#"));
  const bad = Object.keys(d.choices).sort(
    (a, b) => d.choices[b].loss - d.choices[a].loss,
  )[0];
  const reply = d.choices[bad].reply;
  const bool = (i: number, q: string, value: boolean, why: string): Check => ({
    prompt: checklist[i] + " " + q,
    right: value ? "Yes" : "No",
    wrong: value ? "No" : "Yes",
    why,
  });
  const safer =
    Object.keys(d.choices).find(
      (m) => m !== d.line[0] && d.choices[m].loss <= 65,
    ) ??
    Object.keys(d.choices)
      .filter((m) => m !== d.line[0] && m !== bad)
      .sort((a, b) => d.choices[a].loss - d.choices[b].loss)[0] ??
    d.line[0];
  const afterBad = new Chess(g.fen());
  afterBad.move(bad);
  const alt =
    afterBad
      .moves()
      .find((m) => m !== reply && !m.includes("x") && !m.includes("+")) ??
    afterBad.moves().find((m) => m !== reply)!;
  const questions: Check[] = [
    {
      prompt: checklist[0] + " Where did the piece land?",
      right: last.to,
      wrong: last.from,
      why: last.san + " went from " + last.from + " to " + last.to + ".",
    },
    bool(
      1,
      "Does the piece on " + last.to + " attack one of yours?",
      !!attacked.length,
      attacked.length
        ? "It attacks " + attacked.map((p) => p!.square).join(", ") + "."
        : "It has no direct attack on your pieces.",
    ),
    bool(
      2,
      "Is your king in check?",
      g.isCheck(),
      g.isCheck()
        ? "Resolve the check first."
        : "Your king is not in check. Still check open lines.",
    ),
    bool(
      3,
      "Is any attacked unit completely undefended?",
      !!loose.length,
      loose.length
        ? "Look at " + loose.map((p) => p!.square).join(", ") + "."
        : "No attacked piece or pawn lacks a defender.",
    ),
    bool(
      4,
      "Do you have a legal check?",
      !!checks.length,
      checks.length
        ? "One check is " + checks[0] + "."
        : "No legal move gives check.",
    ),
    {
      prompt: checklist[5] + " Which is safer?",
      right: safer,
      wrong: bad,
      why: "After " + bad + ", look at " + reply + ".",
    },
    {
      prompt:
        checklist[6] +
        " If you play " +
        bad +
        ", what is the opponent’s strongest reply?",
      right: reply,
      wrong: alt,
      why: "After " + bad + ", the opponent can reply with " + reply + ".",
    },
    bool(
      7,
      "Would " + bad + " pass the safety check?",
      false,
      "Test " + bad + " against " + reply + ".",
    ),
  ];
  const history = t.log.filter((a) => a.id.startsWith("thinking-")).slice(-4);
  let streak = 0;
  for (const entry of history.reverse()) {
    if (entry.outcome !== "clean") break;
    streak++;
  }
  return streak >= 4
    ? []
    : streak >= 2
      ? [questions[1], questions[5], questions[7]]
      : questions;
}
