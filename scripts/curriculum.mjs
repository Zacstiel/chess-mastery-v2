import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import path from "node:path";
import { Chess } from "chess.js";
import { MODULES_SOURCE } from "./curriculum-source.mjs";

const OUT_DIR = "src/modules/data";
const CACHE_DIR = "node_modules/.cache/mastery-curriculum-v1";
const DEPTH = 12;

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

function normFen(fen) {
  return fen.split(" ").slice(0, 4).join(" ");
}

function scoreToCp(kind, value) {
  if (kind === "mate") {
    const sign = value > 0 ? 1 : -1;
    return sign * (10000 - Math.min(Math.abs(value), 99) * 50);
  }
  return value;
}

function uciToSan(fen, uci) {
  const g = new Chess(fen);
  const m = g.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  });
  return m ? m.san : null;
}

function createAnalyzer() {
  mkdirSync(CACHE_DIR, { recursive: true });
  const engine = spawn(
    process.execPath,
    ["node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232.js"],
    { stdio: ["pipe", "pipe", "inherit"] },
  );
  const output = createInterface({ input: engine.stdout })[
    Symbol.asyncIterator
  ]();
  const send = (cmd) => engine.stdin.write(cmd + "\n");
  let ready = false;
  let currentMultiPV = 0;

  async function init(multiPV) {
    if (!ready) {
      send("uci");
      ready = true;
    }
    if (currentMultiPV !== multiPV) {
      send("setoption name MultiPV value " + multiPV);
      currentMultiPV = multiPV;
    }
    send("isready");
    for (;;) {
      const { done, value } = await output.next();
      if (done) throw Error("Stockfish stopped");
      if (value.trim() === "readyok") break;
    }
  }

  async function search(fen, depth, multiPV) {
    await init(multiPV);
    send("ucinewgame");
    send("position fen " + fen);
    send("go depth " + depth);
    const exact = new Map();
    const any = new Map();
    for (;;) {
      const { done, value } = await output.next();
      if (done) throw Error("Stockfish stopped during search");
      if (value.startsWith("bestmove")) break;
      const match = value.match(
        /info depth (\d+).*? multipv (\d+) score (cp|mate) (-?\d+)(?: (lowerbound|upperbound))?.*? pv (\S+)/,
      );
      if (!match) continue;
      const d = Number(match[1]);
      const pv = Number(match[2]);
      const kind = match[3];
      const val = Number(match[4]);
      const bound = match[5];
      const uci = match[6];
      const san = uciToSan(fen, uci);
      if (!san) continue;
      const entry = {
        depth: d,
        pv,
        kind,
        val,
        score: scoreToCp(kind, val),
        uci,
        san,
      };
      const prevAny = any.get(pv);
      if (!prevAny || d >= prevAny.depth) any.set(pv, entry);
      if (!bound) {
        const prevExact = exact.get(pv);
        if (!prevExact || d >= prevExact.depth) exact.set(pv, entry);
      }
    }
    const lines = [];
    for (let i = 1; i <= multiPV; i++) {
      const item = exact.get(i) ?? any.get(i);
      if (item) lines.push(item);
    }
    return lines;
  }

  async function analyze(fen, depth = DEPTH, multiPV = 1) {
    const file = path.join(
      CACHE_DIR,
      sha256(`c1|${fen}|${depth}|${multiPV}`) + ".json",
    );
    if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
    const lines = await search(fen, depth, multiPV);
    const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}`;
    writeFileSync(tmp, JSON.stringify(lines));
    renameSync(tmp, file);
    return lines;
  }

  function close() {
    try {
      send("quit");
    } catch {
      // ignore
    }
    engine.kill();
  }

  return { analyze, close };
}

async function scoreAfterMove(fen, san, analyzer) {
  const g = new Chess(fen);
  const m = g.move(san);
  if (!m) throw Error(`Illegal move ${san} for FEN ${fen}`);
  if (g.isCheckmate()) return { score: 10000, reply: undefined, mate: true };
  if (g.isDraw()) return { score: 0, reply: undefined, mate: false };
  const lines = await analyzer.analyze(g.fen(), DEPTH, 1);
  if (!lines.length) throw Error(`No Stockfish line after ${san} on ${fen}`);
  return {
    score: -lines[0].score,
    reply: lines[0].san,
    mate: lines[0].kind === "mate" && lines[0].val < 0,
  };
}

function checkSpoilerFree(id, stage, best, hints) {
  if (!Array.isArray(hints) || hints.length !== 3) {
    throw Error(`${id}.${stage}: must have exactly 3 hints`);
  }
  const stripped = best.replace(/[+#!?]/g, "");
  for (let i = 0; i < 2; i++) {
    if (
      hints[i].includes(best) ||
      (stripped.length >= 3 && hints[i].includes(stripped))
    ) {
      throw Error(
        `${id}.${stage}: hint[${i}] spoils best move "${best}": "${hints[i]}"`,
      );
    }
  }
}

async function validateExercise(id, stage, ex, seenFens, analyzer) {
  const g = new Chess(ex.fen);
  if (g.isGameOver()) throw Error(`${id}.${stage}: FEN is already game over`);
  const key = normFen(g.fen());
  if (seenFens.has(key)) {
    throw Error(`${id}.${stage}: duplicate FEN (${seenFens.get(key)})`);
  }
  seenFens.set(key, `${id}.${stage}`);

  const bestMove = g.move(ex.best);
  if (!bestMove) throw Error(`${id}.${stage}: illegal best move "${ex.best}"`);
  const canonicalBest = bestMove.san;
  checkSpoilerFree(id, stage, canonicalBest, ex.hints);

  const accept = new Set([canonicalBest]);

  // Check for immediate checkmates
  const probe = new Chess(ex.fen);
  const mates = [];
  for (const cand of probe.moves()) {
    probe.move(cand);
    if (probe.isCheckmate()) mates.push(cand);
    probe.undo();
  }

  let baseTopScore;
  if (mates.length > 0 && mates.includes(canonicalBest)) {
    for (const m of mates) accept.add(m);
    baseTopScore = 10000;
  } else {
    const topLines = await analyzer.analyze(ex.fen, DEPTH, 4);
    if (!topLines.length) throw Error(`${id}.${stage}: Stockfish returned no lines`);
    baseTopScore = topLines[0].score;

    const isEngineTop = topLines[0].san === canonicalBest;
    const bestEval = isEngineTop
      ? { score: topLines[0].score, mate: topLines[0].kind === "mate" && topLines[0].val > 0 }
      : await scoreAfterMove(ex.fen, canonicalBest, analyzer);
    const topEval = topLines[0].score;
    const loss = isEngineTop ? 0 : topEval - bestEval.score;

    if (loss > 55 && !(bestEval.mate && topLines[0].kind === "mate" && topLines[0].val > 0)) {
      throw Error(
        `${id}.${stage}: best="${canonicalBest}" loses ${loss} cp vs engine top "${topLines[0].san}" (top=${topEval}, best=${bestEval.score})`,
      );
    }
    const refScore = Math.max(bestEval.score, topEval);
    for (const line of topLines) {
      if (refScore - line.score <= 65) accept.add(line.san);
    }
    if (Array.isArray(ex.extraAccept)) {
      for (const alt of ex.extraAccept) {
        const altEval = await scoreAfterMove(ex.fen, alt, analyzer);
        if (refScore - altEval.score <= 65) accept.add(alt);
      }
    }
  }

  const commonMistakes = [];
  for (const m of ex.commonMistakes ?? []) {
    const check = new Chess(ex.fen);
    const played = check.move(m.san);
    if (!played) {
      throw Error(`${id}.${stage}: illegal commonMistake "${m.san}"`);
    }
    if (accept.has(played.san)) {
      throw Error(
        `${id}.${stage}: commonMistake "${played.san}" is actually accepted as good!`,
      );
    }
    const badEval = await scoreAfterMove(ex.fen, played.san, analyzer);
    const loss = baseTopScore - badEval.score;
    if (loss < 90) {
      throw Error(
        `${id}.${stage}: commonMistake "${played.san}" only loses ${loss} cp (base=${baseTopScore}, bad=${badEval.score})`,
      );
    }
    commonMistakes.push({
      san: played.san,
      why: m.why,
      ...(badEval.reply ? { reply: badEval.reply } : {}),
    });
  }

  return {
    fen: new Chess(ex.fen).fen(),
    prompt: ex.prompt,
    best: canonicalBest,
    accept: [...accept],
    hints: ex.hints,
    explanation: ex.explanation,
    commonMistakes,
  };
}

async function main() {
  const checkOnly = process.argv.includes("--check");
  const analyzer = createAnalyzer();
  const seenFens = new Map();
  mkdirSync(OUT_DIR, { recursive: true });
  let lessonTotal = 0;
  let exerciseTotal = 0;

  const errors = [];
  try {
    for (const mod of MODULES_SOURCE) {
      const lessons = [];
      for (const lesson of mod.lessons) {
        try {
          // Validate demo line in chess.js
          const dg = new Chess(lesson.demo.fen);
          const demoMoves = [];
          for (const san of lesson.demo.moves) {
            const moved = dg.move(san);
            if (!moved) {
              throw Error(`${lesson.id}.demo: illegal move "${san}"`);
            }
            demoMoves.push(moved.san);
          }

          const guided = await validateExercise(
            lesson.id,
            "guided",
            lesson.guided,
            seenFens,
            analyzer,
          ).catch((e) => {
            errors.push(e.message);
            return null;
          });
          const independent = await validateExercise(
            lesson.id,
            "independent",
            lesson.independent,
            seenFens,
            analyzer,
          ).catch((e) => {
            errors.push(e.message);
            return null;
          });
          const transfer = await validateExercise(
            lesson.id,
            "transfer",
            lesson.transfer,
            seenFens,
            analyzer,
          ).catch((e) => {
            errors.push(e.message);
            return null;
          });
          if (!guided || !independent || !transfer) continue;

          lessons.push({
            id: lesson.id,
            module: mod.code,
            title: lesson.title,
            objective: lesson.objective,
            explanation: lesson.explanation,
            demo: {
              fen: new Chess(lesson.demo.fen).fen(),
              moves: demoMoves,
              note: lesson.demo.note,
            },
            guided,
            independent,
            transfer,
          });
          lessonTotal++;
          exerciseTotal += 3;
        } catch (e) {
          errors.push(e.message);
        }
      }
      if (errors.length > 0) continue;

      const payload = {
        code: mod.code,
        id: mod.id,
        title: mod.title,
        lessons,
      };
      const filePath = path.join(OUT_DIR, `${mod.id}.json`);
      const serialized = JSON.stringify(payload, null, 2) + "\n";

      if (checkOnly) {
        if (!existsSync(filePath)) {
          throw Error(`Missing generated module file: ${filePath}`);
        }
        const existing = readFileSync(filePath, "utf8");
        if (existing !== serialized) {
          throw Error(
            `Out-of-date module file ${filePath}. Run "node scripts/curriculum.mjs" to regenerate.`,
          );
        }
      } else {
        writeFileSync(filePath, serialized);
      }
      console.log(
        `${checkOnly ? "Verified" : "Generated"} ${mod.id}: ${lessons.length} lessons (${(Buffer.byteLength(serialized) / 1024).toFixed(1)} KB)`,
      );
    }
  } finally {
    analyzer.close();
  }

  if (errors.length > 0) {
    console.error(`Found ${errors.length} curriculum validation error(s):`);
    for (const msg of errors) console.error(" - " + msg);
    process.exit(1);
  }

  console.log(
    `Curriculum A-E ${checkOnly ? "check" : "build"} complete: ${MODULES_SOURCE.length} modules, ${lessonTotal} lessons, ${exerciseTotal} Stockfish-verified exercises.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
