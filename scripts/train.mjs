import { writeFileSync, mkdirSync } from "node:fs";
import { check, choices, send } from "./validate-engine.mjs";
import { source, key, taught, replay, fork } from "./drill-source.mjs";
const dir = "node_modules/.cache/drills";
mkdirSync(dir, { recursive: true });
const seeds = {
  scenario: [
    "italian-d2 a3",
    "anti-s1 h6",
    "qgd-s3 Re8 dxe6",
    "m7 e4",
    "english-s5 Rb1",
    "caro-s1 Nce7",
    "london2-s1 g4",
    "reti-s2 Qc7",
  ],
  thinking: [
    "s11 a4",
    "qgd-s1 Re8",
    "italian-s1 Nh4",
    "englishblack-m6 a5",
    "caro-s2 cxd4",
    "english-d3 g4",
    "london2-d1 O-O",
    "caro-d1 h5",
  ],
  blunder: [
    "italian-m6 Bf4",
    "caro-m5 Bc5",
    "qgd-d3 Qf8",
    "london2-s3 Bh2",
    "caro-m6 b5",
    "englishblack-m6 Nc4",
    "italian-d1 Nxe5",
    "anti-s3 Nxd4",
  ],
  positional: [
    "reti-m5 c5",
    "qgd-s1 c5",
    "englishblack-s3 Bf6",
    "italian-s5 Bb5",
    "caro-s5 Rb8",
    "englishblack-d1 Nb6",
    "qgd-s5 cxd4",
    "englishblack-s4 Nd5",
  ],
  calculation: [
    "anti-m6 Nxd4",
    "london2-s4 Nxe5",
    "englishblack-d3 Na5",
    "qgd-d1 Bb4",
    "italian-d3 Bb5",
    "qgd-d3 O-O",
    "anti-x1 Qd7",
    "reti-s4 Nxe4",
  ],
};
async function build(module, n) {
  const [ref, ...branch] = seeds[module][n].split(" ");
  const game = replay(source[ref].moves);
  for (const san of branch) {
    const before = await check(game.fen(), 16);
    const move = game.move(san, { strict: true });
    const after = await check(game.fen(), 16);
    const loss = (before.score - after.score) * (move.color === "w" ? 1 : -1);
    if (module === "blunder" && loss < 120)
      throw Error("Unconfirmed error " + loss);
  }
  const rows = [];
  const depth = module === "calculation" || module === "blunder" ? 18 : 16;
  const length = module === "calculation" ? [2, 2, 2, 3, 3, 3, 5, 5][n] : 2;
  for (let i = 0; i < (module === "scenario" ? 5 : 1); i++) {
    const moves = game.history();
    const fen = key(game);
    if (taught.has(fen)) throw Error("Repeated board " + moves.join(" "));
    const side = game.turn();
    const base = await check(game.fen(), depth);
    if (module === "scenario" && i === 0) {
      const relative = base.score * (side === "w" ? 1 : -1);
      if ((n === 2 && relative > -150) || (n === 3 && relative < 150))
        throw Error("Scenario advantage changed");
    }
    const m = game.move(base.pv[0], { strict: true });
    const targets = fork(game, m);
    const after = await check(game.fen(), depth);
    const loss = (base.score - after.score) * (side === "w" ? 1 : -1);
    if (loss > 65) throw Error("Unstable move " + m.san + " " + loss);
    const line = [m.san];
    const calc = replay(game.history());
    while (line.length < length) {
      const a = await check(calc.fen(), depth);
      const candidate = calc.move(a.pv[0], { strict: true });
      const next = await check(calc.fen(), depth);
      if (
        module === "calculation" &&
        (a.score - next.score) * (candidate.color === "w" ? 1 : -1) > 65
      )
        throw Error("Unstable variation");
      line.push(candidate.san);
    }
    game.undo();
    const undef =
      m.captured && !game.isAttacked(m.to, game.turn() === "w" ? "b" : "w");
    const id = module + "-" + n + "-" + i;
    console.log(
      id,
      side,
      base.score,
      line.join(" "),
      targets.join(","),
      undef ? "loose" : "",
    );
    rows.push({
      id,
      module,
      n,
      i,
      moves,
      side,
      line,
      targets,
      fen,
      ...(module === "blunder" ? { safeSan: source[ref].san } : {}),
      base,
      after,
    });
    game.move(line[0]);
    game.move(line[1]);
  }
  writeFileSync(dir + "/" + module + n + ".json", JSON.stringify(rows));
  return rows;
}
async function verify(rows) {
  for (const item of rows) {
    const board = replay(item.moves);
    item.choices = await choices(board, item.line[0], item.base, item.after);
    delete item.base;
    delete item.after;
    console.log("verified", item.id);
  }
  writeFileSync(
    dir + "/" + rows[0].module + rows[0].n + ".checked.json",
    JSON.stringify(rows),
  );
}
try {
  const groups = [];
  for (const name of process.argv.slice(2)) {
    const [module, index] = name.split("-");
    for (let n = 0; n < 8; n++)
      if (!index || n === Number(index))
        try {
          groups.push(await build(module, n));
        } catch (e) {
          console.error("FAILED", module, n, e.message);
          process.exitCode = 1;
        }
  }
  if (!process.env.PROBE) for (const group of groups) await verify(group);
} finally {
  send("quit");
}
