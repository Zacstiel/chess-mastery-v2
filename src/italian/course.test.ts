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
