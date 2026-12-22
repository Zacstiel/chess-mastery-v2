import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { Chess } from "chess.js";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
const engine = spawn(
  process.execPath,
  ["node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232.js"],
  { stdio: ["pipe", "pipe", "inherit"] },
);
const output = createInterface({ input: engine.stdout })[
  Symbol.asyncIterator
]();
function send(cmd) {
  engine.stdin.write(cmd + "\n");
}
async function search(game, depth) {
  send("setoption name Clear Hash");
  send("position fen " + game.fen());
  send("go depth " + depth);
  let result;
  for (;;) {
    const { done, value } = await output.next();
    if (done) throw Error("Stockfish stopped");
    if (value.startsWith("bestmove")) break;
    const match = value.match(/score (cp|mate) (-?\d+).* pv (.+)/);
    if (!match) continue;
    const board = new Chess(game.fen());
    const pv = match[3]
      .trim()
      .split(" ")
      .map(
        (uci) =>
          board.move({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci[4],
          }).san,
      );
    const cp = Number(match[2]);
    result = {
      score:
        (game.turn() === "w" ? 1 : -1) *
        (match[1] === "mate" ? Math.sign(cp) * 10000 : cp),
      pv: pv.slice(0, 5),
    };
  }
  if (!result) throw Error(game.fen());
  return result;
}
send("uci");
send("isready");

const cache = "node_modules/.cache/mastery-17.1-lite-v1";
mkdirSync(cache, { recursive: true });
async function check(fen, depth) {
  const file =
    cache +
    "/" +
    createHash("sha256")
      .update(fen + " " + depth)
      .digest("hex");
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const value = await search(new Chess(fen), depth);
  writeFileSync(file + process.pid, JSON.stringify(value));
  renameSync(file + process.pid, file);
  return value;
}

export { check, send };
export async function choices(board, san, base, after) {
  const sign = board.turn() === "w" ? 1 : -1;
  const entry = { choices: {} };
  for (const candidate of board.moves()) {
    board.move(candidate);
    const analysis = candidate === san ? after : await check(board.fen(), 13);
    let delta = sign * (base.score - analysis.score);
    let reply = analysis.pv[0];
    if (candidate !== san && delta >= 50 && delta < 130) {
      const deeper = await check(board.fen(), 15);
      delta = sign * (base.score - deeper.score);
      reply = deeper.pv[0];
    }
    const response = board.move(reply, { strict: true });
    entry.choices[candidate] = {
      loss: Math.max(0, delta),
      reply,
      capture: response.captured || null,
    };
    board.undo();
    board.undo();
  }
  return entry.choices;
}
