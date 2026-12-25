import { Chess } from "chess.js";
import { createHash } from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";
import { evaluate, settings, close } from "./italian-engine.mjs";
import { lines, choices } from "./italian-source.mjs";

const positions = {},
  evidence = {},
  deck = [],
  results = [],
  targets = new Map(),
  seen = new Set();
function assert(ok, msg) {
  if (!ok) throw Error(msg);
}
function position(board) {
  return board.fen().split(" ").slice(0, 4).join(" ");
}
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
async function score(g, critical) {
  const analysis = await evaluate(
    g.fen(),
    critical ? settings.criticalNodes : settings.nodes,
  );
  const id = hash(analysis.fen + analysis.nodes);
  evidence[id] = analysis;
  const best = analysis.candidates[0];
  assert(best.cp !== undefined, "Inspect mate manually: " + g.fen());
  return { id, cp: best.cp, best: best.pv };
}
async function compile(line) {
  const { id, title, goal, depth, plan, turns, offset } = line;
  assert(
    !deck.some((l) => l.id === id) && turns.length <= 20,
    "Duplicate or overlong line " + id,
  );
  const moves = [],
    steps = [],
    g = new Chess(),
    visited = new Set();
  for (const [i, [pair, note, q, h]] of turns.entries()) {
    const [san, reply] = pair.split(" ");
    const fen = position(g);
    assert(!visited.has(fen) && g.turn() === "w", "Cycle " + id);
    visited.add(fen);
    const critical = depth === "tactics" || ["trap", "break"].includes(id);
    const prior = g.fen();
    const before = await score(g, critical);
    const m = g.move(san, { strict: true });
    const after = await score(g, critical);
    let loss = before.cp - after.cp;
    if (loss > 55 && !critical)
      loss =
        (await score(new Chess(prior), true)).cp - (await score(g, true)).cp;
    assert(loss <= 65, id + " " + i + " target lost " + loss);
    const scope = depth === "tactics" ? "attack" : "main";
    const key = scope + "-" + hash(fen);
    const uci = m.from + m.to + (m.promotion || "");
    assert(
      !targets.has(key) || targets.get(key) === uci,
      "Conflicting target " + key,
    );
    targets.set(key, uci);
    if (i >= offset) {
      assert(note && q && h, "Missing note " + id);
      if (depth === "transfer") assert(!seen.has(fen), "Leaked transfer " + id);
      else seen.add(fen);
      positions[key] ??= { fen, uci, san, options: {} };
      steps.push({ key, note, q, h });
    }
    moves.push(san);
    results.push({
      line: id,
      i,
      san,
      loss,
      before: before.id,
      after: after.id,
    });
    if (reply) {
      g.move(reply, { strict: true });
      moves.push(reply);
      await score(g, critical);
    }
  }
  deck.push({ id, title, goal, depth, plan, moves, offset, steps });
}
try {
  for (const l of lines) await compile(l);
  for (const [id, i, san, kind, reason] of choices) {
    const l = deck.find((l) => l.id === id);
    const step = l.steps[i - l.offset];
    const g = new Chess();
    for (const m of l.moves.slice(0, 2 * i)) g.move(m);
    const before = await score(g, true);
    g.move(san, { strict: true });
    const after = await score(g, true);
    const loss = before.cp - after.cp;
    const grade =
      loss <= 65
        ? "Valid Alternative"
        : loss < 125
          ? "Inaccuracy"
          : loss < 300
            ? "Mistake"
            : "Blunder";
    assert(kind === grade, id + " " + san + " loss " + loss + " " + grade);
    positions[step.key].options[san] = { kind, reason, reply: after.best[0] };
    results.push({
      line: id,
      i,
      san,
      loss,
      before: before.id,
      after: after.id,
      kind,
    });
  }
  const output = {
    "docs/research/italian-evidence.json": { settings, results, evidence },
    "src/italian/keys.json": Object.fromEntries(
      deck.map((l) => [l.id, l.steps.map((s) => s.key)]),
    ),
    "src/italian/deck.json": { revision: 1, lines: deck, positions },
  };
  for (const [file, data] of Object.entries(output)) {
    const text = JSON.stringify(data) + "\n";
    if (process.argv.includes("--publish")) writeFileSync(file, text);
    else assert(readFileSync(file, "utf8") === text, "Regenerate " + file);
  }
  console.log(
    deck.length,
    "lines",
    Object.keys(positions).length,
    "decisions",
    Object.keys(evidence).length,
    "searches",
  );
} finally {
  close();
}
