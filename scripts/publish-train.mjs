import { readFileSync, writeFileSync } from "node:fs";
import { replay, source, taught, key, fork } from "./drill-source.mjs";
const modules = [
  "scenario",
  "thinking",
  "blunder",
  "positional",
  "calculation",
];
const seen = new Set(taught);
const approved = {};
for (const name of modules) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const out = [];
  for (let n = 0; n < 8; n++) {
    const group = JSON.parse(
      readFileSync("node_modules/.cache/drills/" + name + n + ".checked.json"),
    );
    if (group.length !== (name === "scenario" ? 5 : 1)) throw Error(name + n);
    for (const [i, row] of group.entries()) {
      const { moves, line, side, id, choices, targets } = row;
      const g = replay(moves);
      if (
        id !== name + "-" + n + "-" + i ||
        g.turn() !== side ||
        key(g) !== row.fen ||
        seen.has(row.fen)
      )
        throw Error("Invalid or duplicate " + id);
      seen.add(row.fen);
      if (
        i &&
        moves.join(" ") !==
          [...group[i - 1].moves, ...group[i - 1].line].join(" ")
      )
        throw Error("Broken transition " + id);
      if (
        !choices[line[0]] ||
        choices[line[0]].loss > 65 ||
        choices[line[0]].reply !== line[1]
      )
        throw Error("Line mismatch " + id);
      for (const san of g.moves()) {
        const choice = choices[san];
        if (!Number.isFinite(choice.loss) || choice.loss < 0)
          throw Error(id + " " + san);
        g.move(san, { strict: true });
        const response = g.move(choice.reply, { strict: true });
        if ((response.captured ?? null) !== choice.capture) throw Error(id);
        g.undo();
        g.undo();
      }
      const m = g.move(line[0], { strict: true });
      if (fork(g, m).join() !== targets.join()) throw Error(id);
      if (id === "scenario-1-4" && !(targets.includes("h8") && targets.includes("d6")))
        throw Error("Missing double attack");
      if (name === "positional") {
        const expected = ["e4", "cxd5", "Ne4", "Bc5", "Nf1", "Nf3", "Nxd4", "Nxd5"];
        const target = ["d5", null, "f6", "d4", "g3", "e5", null, null][n];
        if (m.san !== expected[n] ||
            (target && !g.attackers(target, side).includes(m.to)) ||
            (n === 2 && !g.attackers("e4", side).includes("d3")) ||
            (n === 7 && m.captured !== "n"))
          throw Error("Positional annotation mismatch " + id);
      }
      if (name === "blunder") {
        if (n < 2 && (!m.captured || g.isAttacked(m.to, g.turn())))
          throw Error("Not loose " + id);
        if ((n === 2 || n === 3) && (m.piece !== "n" || targets.length < 2))
          throw Error("Not fork " + id);
        if ((n === 4 || n === 5) && !g.isCheck()) throw Error("Missing check");
        if (n >= 6 && !m.captured) throw Error("Missing recapture");
        const beforeMoves = moves.slice(0, -1);
        const badMove = moves.at(-1);
        const beforeBoard = replay(beforeMoves);
        const original = Object.values(source).find(
          (l) => l.moves.join(" ") === beforeMoves.join(" "),
        );
        if (
          !row.safeSan ||
          !original ||
          row.safeSan !== original.san ||
          row.safeSan === badMove ||
          !beforeBoard.moves().includes(row.safeSan) ||
          original.choices[row.safeSan].loss > 65 ||
          original.choices[badMove].loss <= 150
        )
          throw Error("Invalid blunder safeSan " + id);
      }
      if (
        name === "scenario" &&
        n === 7 &&
        i === 0 &&
        (m.captured ||
          g.isCheck() ||
          Object.values(choices).filter((c) => c.loss <= 65).length < 2)
      )
        throw Error("Not a quiet choice");
      for (const san of line.slice(1)) g.move(san, { strict: true });
      out.push(row);
    }
  }
  approved[name] = out;
}
for (const [name, out] of Object.entries(approved)) {
  console.log(
    name,
    out.length,
    out.reduce((n, r) => n + Object.keys(r.choices).length, 0),
  );
  writeFileSync(
    "src/drills-" + name + ".json",
    JSON.stringify(out, null, 2) + "\n",
  );
}
