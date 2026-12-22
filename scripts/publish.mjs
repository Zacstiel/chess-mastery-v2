import { Chess } from "chess.js";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import white from "./white-ideas.mjs";
import black from "./black-ideas.mjs";
const verifyOnly = process.argv.includes("--probe");
const unitOutputs = {};
const skills = {};
const sides =
  process.argv[2] === "white"
    ? { white }
    : process.argv[2] === "black"
      ? { black }
      : { white, black };
function skillIndex(step, san) {
  if (san.startsWith("O-O")) return 2;
  if (san.includes("x")) return 5;
  if (step.startsWith("d") || step.startsWith("x")) return 3;
  if (step.startsWith("s")) return 6;
  return /^[a-h]/.test(san) ? 0 : 1;
}
for (const [name, ideas] of Object.entries(sides)) {
  for (const [id, annotations] of Object.entries(ideas)) {
    const unitOut = {};
    const rows = JSON.parse(
      readFileSync(
        "node_modules/.cache/academy/" +
          id +
          (verifyOnly ? "" : ".verified") +
          ".json",
      ),
    );
    if (annotations.length !== 15 || Object.keys(rows).length !== 15)
      throw Error(id);
    for (const [i, [key, item]] of Object.entries(rows).entries()) {
      const [san, purpose, claim] = annotations[i];
      const g = new Chess();
      for (const move of item.moves) g.move(move, { strict: true });
      const side = name === "white" ? "w" : "b";
      if (g.turn() !== side || san !== item.san) throw Error(key + " " + san);
      const position = g.fen().split(" ").slice(0, 4).join(" ");
      if (!verifyOnly) {
        const legal = g.moves();
        if (legal.length !== Object.keys(item.choices).length) throw Error(key);
        for (const candidate of legal) {
          const choice = item.choices[candidate];
          if (
            !Number.isFinite(choice.loss) ||
            choice.loss < 0 ||
            (candidate === san && choice.loss > 60)
          )
            throw Error(key + " " + candidate);
          g.move(candidate, { strict: true });
          const response = g.move(choice.reply, { strict: true });
          if ((response.captured ?? null) !== choice.capture)
            throw Error(key + " capture");
          g.undo();
          g.undo();
        }
      }
      const played = g.move(san, { strict: true });
      if (played.from !== item.from || played.to !== item.to) throw Error(key);
      if (claim) {
        const [source, target] = claim.split(" ");
        if (!g.attackers(target, side).includes(source))
          throw Error(key + " " + claim);
      }
      const next = rows[Object.keys(rows)[i + 1]];
      const continuation =
        next?.moves.length === item.moves.length + 2 &&
        next.moves[item.moves.length] === san &&
        next.moves.slice(0, item.moves.length).join(" ") ===
          item.moves.join(" ")
          ? next.moves.at(-1)
          : null;
      unitOut[key] = { ...item, purpose, position, claim, continuation };
      const step = key.split("-")[1];
      skills[key] = skillIndex(step, san);
    }
    unitOutputs[id] = unitOut;
  }
}
if (!verifyOnly) {
  mkdirSync("src/units", { recursive: true });
  for (const [id, rows] of Object.entries(unitOutputs)) {
    writeFileSync(
      "src/units/" + id + ".json",
      JSON.stringify(rows, null, 2) + "\n",
    );
    console.log(
      id,
      Object.keys(rows).length,
      Object.values(rows).reduce(
        (sum, item) => sum + Object.keys(item.choices).length,
        0,
      ),
    );
  }
  if (!process.argv[2]) {
    writeFileSync("src/unit-skills.json", JSON.stringify(skills, null, 2) + "\n");
    console.log("unit-skills", Object.keys(skills).length);
  }
}
