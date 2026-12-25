import { Chess } from "chess.js";
import { it, expect } from "vitest";
import { board, lines, positions, classify } from "./course";
it("replays every decision and reply and excludes every transfer position from training", () => {
  const seen = new Set<string>();
  for (const l of lines.filter((l) => l.depth !== "transfer"))
    for (const s of l.steps) seen.add(positions[s.key].fen);
  for (const l of lines) {
    const g = board(l, 0);
    for (const [i, s] of l.steps.entries()) {
      const p = positions[s.key];
      expect(g.fen().split(" ").slice(0, 4).join(" ")).toEqual(p.fen);
      if (l.depth === "transfer") expect(seen.has(p.fen)).toBe(false);
      expect(g.move(p.uci).san).toBe(p.san);
      const reply = l.moves[2 * (l.offset + i) + 1];
      if (reply) g.move(reply);
    }
  }
});
it("shares a transposed decision, but distinguishes repertoire recall and unverified chess quality", () => {
  const a = lines[0].steps;
  expect(a[4].key).toBe(lines.find((l) => l.id === "transpose")!.steps[4].key);
  expect(classify(a[0], "d4").kind).toBe("Valid Alternative");
  expect(classify(a[0], "a3").kind).toBe("Unverified Alternative");
  expect(classify(a[0], "").kind).toBe("Illegal Move");
  expect(classify(a[3], "Ng5").kind).toBe("Blunder");
});

it("keeps one positional response and a separate calculation goal for the same position", () => {
  const main = lines.find((l) => l.id === "knights")!.steps[3];
  const attack = lines.find((l) => l.id === "liver")!.steps[0];
  expect(main.key).not.toEqual(attack.key);
  expect(positions[main.key].fen).toEqual(positions[attack.key].fen);
  expect(classify(main, "Ng5").kind).toBe("Valid Alternative");
  expect(classify(attack, "Ng5").kind).toBe("Repertoire Move");
  expect(classify(attack, "d3").kind).toBe("Valid Alternative");
  expect(
    classify(lines.find((l) => l.id === "polerio")!.steps[2], "Nxf7").kind,
  ).toBe("Mistake");
  expect(
    classify(lines.find((l) => l.id === "liver")!.steps[2], "Nxf7").kind,
  ).toBe("Repertoire Move");
});

it("verifies the fork, the check and the difference between Nxd5 and Na5", () => {
  const attack = board(
    lines.find((l) => l.id === "liver")!,
    2,
  );
  expect(attack.get("d5")).toMatchObject({ color: "b", type: "n" });
  attack.move("Nxf7");
  for (const square of ["d8", "h8"] as const)
    expect(attack.attackers(square, "w")).toContain("f7");
  attack.move("Kxf7");
  attack.move("Qf3+");
  expect(attack.isCheck()).toBe(true);
  attack.move("Ke6");
  attack.move("Nc3");
  expect(attack.attackers("d5", "w").sort()).toEqual(["c3", "c4", "f3"]);
  const defense = board(
    lines.find((l) => l.id === "polerio")!,
    2,
  );
  expect(defense.get("d5")).toMatchObject({ color: "w", type: "p" });
  expect(defense.attackers("c4", "b")).toContain("a5");
});

it("replays every graded exception and the recorded engine reply", () => {
  for (const pos of Object.values(positions)) {
    for (const [san, option] of Object.entries(pos.options)) {
      const game = new Chess(pos.fen + " 0 1");
      expect(game.move(san).san).toBe(san);
      expect(game.move(option.reply).san).toBe(option.reply);
    }
  }
});

it("keeps the c2 bishop behind the d3 pawn at the middlegame transition", () => {
  const line = lines.find((l) => l.id === "route")!;
  const g = board(line, line.steps.length);
  expect(g.get("c2")).toMatchObject({ color: "w", type: "b" });
  expect(g.attackers("e4", "w")).toContain("d3");
  expect(g.attackers("e4", "w")).not.toContain("c2");
  g.remove("d3");
  expect(g.attackers("e4", "w")).toContain("c2");
});
