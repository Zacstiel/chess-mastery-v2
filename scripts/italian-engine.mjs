import { Chess } from "chess.js";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { createHash } from "node:crypto";
const root = "node_modules/.cache/italian-v1/";
mkdirSync(root, { recursive: true });
export const settings = {
  engine: "Stockfish 17.1 Lite Single",
  hashMB: 16,
  threads: 1,
  multiPV: 3,
  pov: "White",
  nodes: 200000,
  criticalNodes: 1000000,
};
const worker = spawn(
  process.execPath,
  ["node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232.js"],
  { stdio: ["pipe", "pipe", "inherit"] },
);
const read = createInterface({ input: worker.stdout })[Symbol.asyncIterator]();
function send(command) {
  worker.stdin.write(command + "\n");
}
send("uci");
send("setoption name Hash value 16");
send("setoption name MultiPV value 3");
send("isready");
export function close() {
  send("quit");
}
export async function evaluate(fen, nodes = settings.nodes) {
  const key =
    root +
    createHash("sha256")
      .update(JSON.stringify([settings, fen, nodes]))
      .digest("hex");
  if (existsSync(key)) return JSON.parse(readFileSync(key));
  send("ucinewgame");
  send("position fen " + fen);
  send("go nodes " + nodes);
  const rows = {};
  for (;;) {
    const { done, value } = await read.next();
    if (done) throw Error("Worker stopped");
    if (value.startsWith("bestmove")) break;
    const m = value.match(
      /depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) nodes (\d+).*? pv (.+)/,
    );
    if (!m) continue;
    const board = new Chess(fen),
      sign = board.turn() === "w" ? 1 : -1;
    const pv = m[6]
      .trim()
      .split(" ")
      .slice(0, 8)
      .map((s) => board.move(s).san);
    rows[m[2]] = {
      depth: +m[1],
      [m[3]]: sign * Number(m[4]),
      searched: +m[5],
      pv,
    };
  }
  if (!rows[1]) throw Error(fen);
  const result = { fen, nodes, candidates: Object.values(rows) };
  writeFileSync(key + process.pid, JSON.stringify(result));
  renameSync(key + process.pid, key);
  return result;
}
