import {
  createHash,
} from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Chess } from "chess.js";

export const PACK_DEFS = [
  {
    id: "starter-fundamentals",
    title: "Starter Tactics",
    description:
      "Build instant tactical vision with hanging pieces, forks, and simple checkmates.",
    ratingRange: [600, 1000],
    themes: ["hangingPiece", "mateIn1", "fork", "backRankMate"],
    target: 60,
  },
  {
    id: "forks-loose-pieces",
    title: "Forks & Loose Pieces",
    description:
      "Punish undefended pieces and double attacks across club-level positions.",
    ratingRange: [800, 1400],
    themes: ["fork", "hangingPiece"],
    target: 55,
  },
  {
    id: "pins-skewers-discovery",
    title: "Pins, Skewers & Discovery",
    description:
      "Spot tactical geometry along files, ranks, and diagonals to win material.",
    ratingRange: [900, 1500],
    themes: ["pin", "skewer", "discoveredAttack", "xRayAttack"],
    target: 55,
  },
  {
    id: "checkmate-patterns",
    title: "Checkmate Patterns",
    description:
      "Sharpen forcing finishes including mate in one, mate in two, and back-rank mates.",
    ratingRange: [700, 1500],
    themes: ["mateIn1", "mateIn2", "backRankMate", "smotheredMate"],
    target: 55,
  },
  {
    id: "club-defense-calculation",
    title: "Club Defense & Calculation",
    description:
      "Solve defensive saves, trapped pieces, deflections, sacrifices, and endgame tactics.",
    ratingRange: [1100, 1600],
    themes: [
      "defensiveMove",
      "trappedPiece",
      "deflection",
      "attraction",
      "sacrifice",
      "endgame",
    ],
    target: 55,
  },
];

const MATE_THEMES = new Set([
  "mateIn1",
  "mateIn2",
  "backRankMate",
  "smotheredMate",
]);

const CANONICAL_THEMES = new Set(PACK_DEFS.flatMap((pack) => pack.themes));

const THEME_HINTS = {
  hangingPiece: "Scan for an opponent piece that is undefended or poorly guarded.",
  fork: "Look for a forcing move that attacks two valuable targets at once.",
  pin: "Find a piece tied down to a more valuable target behind it.",
  skewer: "Force a high-value piece to move so you can win what stands behind it.",
  discoveredAttack: "Move a blocker away to unleash a hidden attack behind it.",
  xRayAttack: "Look for pressure passing right through an opposing piece.",
  mateIn1: "Check every forcing check first—checkmate is available in one move.",
  mateIn2: "Calculate checks and forcing responses to trap the king in two moves.",
  backRankMate: "Watch the opponent's back rank for a weakness around the king.",
  smotheredMate: "Use the king's own pieces against it to deliver checkmate.",
  defensiveMove: "Identify the opponent's main threat and neutralize it precisely.",
  trappedPiece: "Count the safe escape squares for the opponent's exposed piece.",
  deflection: "Lure a key defender away from its critical duty.",
  attraction: "Draw an opposing piece onto a vulnerable square with a forcing move.",
  sacrifice: "Consider giving up material first if the tactical follow-up wins big.",
  endgame: "Stay precise—pawn activity, king placement, and forcing moves decide.",
};

const THEME_EXPLANATIONS = {
  hangingPiece: (san) => `Play ${san} to capture or punish the loose piece.`,
  fork: (san) => `${san} creates a decisive double attack.`,
  pin: (san) => `${san} exploits the pin to win material or break the defense.`,
  skewer: (san) => `${san} forces the front piece away to win behind it.`,
  discoveredAttack: (san) =>
    `${san} unleashes a discovered attack that decides the position.`,
  xRayAttack: (san) => `${san} wins through x-ray pressure along the line.`,
  mateIn1: (san) => `${san} delivers immediate checkmate.`,
  mateIn2: (san) => `${san} forces checkmate in two moves.`,
  backRankMate: (san) => `${san} exploits the weak back rank to force mate.`,
  smotheredMate: (san) => `${san} sets up a smothered checkmate finish.`,
  defensiveMove: (san) =>
    `${san} neutralizes the threat and keeps a decisive advantage.`,
  trappedPiece: (san) =>
    `${san} cuts off the escape squares and wins the trapped piece.`,
  deflection: (san) => `${san} deflects a key defender from its duty.`,
  attraction: (san) => `${san} lures the target onto a losing square.`,
  sacrifice: (san) => `${san} opens the position with a winning sacrifice.`,
  endgame: (san) => `${san} converts the endgame tactically.`,
};

export function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

export function normalizeFen(fen) {
  return fen.split(" ").slice(0, 4).join(" ");
}

function parseUci(uci) {
  if (typeof uci !== "string" || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) {
    return null;
  }
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  };
}

export function validateLine(fen, moves, themes = []) {
  if (!Array.isArray(moves) || moves.length < 2 || moves.length % 2 !== 0) {
    return { ok: false, reason: "bad-move-count" };
  }
  let game;
  try {
    game = new Chess(fen);
  } catch {
    return { ok: false, reason: "invalid-fen" };
  }
  const setup = parseUci(moves[0]);
  if (!setup) return { ok: false, reason: "bad-setup-uci" };
  let setupMove;
  try {
    setupMove = game.move(setup);
  } catch {
    return { ok: false, reason: "illegal-setup" };
  }
  if (!setupMove) return { ok: false, reason: "illegal-setup" };
  const startFen = game.fen();
  const sanMoves = [];
  for (let i = 1; i < moves.length; i++) {
    const parsed = parseUci(moves[i]);
    if (!parsed) return { ok: false, reason: "bad-uci" };
    let played;
    try {
      played = game.move(parsed);
    } catch {
      return { ok: false, reason: `illegal-move-${i}` };
    }
    if (!played) return { ok: false, reason: `illegal-move-${i}` };
    sanMoves.push(played.san);
  }
  const requiresMate = themes.some((theme) => MATE_THEMES.has(theme));
  if (requiresMate && !game.isCheckmate()) {
    return { ok: false, reason: "expected-checkmate" };
  }
  if (themes.includes("mateIn1") && moves.length !== 2) {
    return { ok: false, reason: "mateIn1-length" };
  }
  if (themes.includes("mateIn2") && moves.length !== 4) {
    return { ok: false, reason: "mateIn2-length" };
  }
  return {
    ok: true,
    startFen,
    firstSan: sanMoves[0],
    firstGivesMate: (() => {
      const checkGame = new Chess(startFen);
      const first = parseUci(moves[1]);
      checkGame.move(first);
      return checkGame.isCheckmate();
    })(),
    endsInMate: game.isCheckmate(),
  };
}

function scoreToCp(kind, value) {
  if (kind === "mate") {
    const sign = value > 0 ? 1 : -1;
    return sign * (10000 - Math.min(Math.abs(value), 99) * 50);
  }
  return value;
}

export function createStockfishAnalyzer(cacheDir) {
  mkdirSync(cacheDir, { recursive: true });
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

  async function init() {
    if (ready) return;
    send("uci");
    send("setoption name MultiPV value 2");
    send("isready");
    for (;;) {
      const { done, value } = await output.next();
      if (done) throw Error("Stockfish stopped during init");
      if (value.trim() === "readyok") break;
    }
    ready = true;
  }

  async function search(fen, depth) {
    await init();
    send("ucinewgame");
    send("position fen " + fen);
    send("go depth " + depth);
    const exactByPv = new Map();
    const anyByPv = new Map();
    for (;;) {
      const { done, value } = await output.next();
      if (done) throw Error("Stockfish stopped during search");
      if (value.startsWith("bestmove")) break;
      const match = value.match(
        /info depth (\d+).*? multipv (\d+) score (cp|mate) (-?\d+)(?: (lowerbound|upperbound))?.*? pv (\S+)/,
      );
      if (!match) continue;
      const infoDepth = Number(match[1]);
      const pvIdx = Number(match[2]);
      const kind = match[3];
      const num = Number(match[4]);
      const bound = match[5];
      const uci = match[6];
      const entry = {
        depth: infoDepth,
        pvIdx,
        kind,
        value: num,
        score: scoreToCp(kind, num),
        uci,
      };
      const prevAny = anyByPv.get(pvIdx);
      if (!prevAny || infoDepth >= prevAny.depth) {
        anyByPv.set(pvIdx, entry);
      }
      if (!bound) {
        const prevExact = exactByPv.get(pvIdx);
        if (!prevExact || infoDepth >= prevExact.depth) {
          exactByPv.set(pvIdx, entry);
        }
      }
    }
    const pv1 = exactByPv.get(1) ?? anyByPv.get(1) ?? null;
    const pv2 = exactByPv.get(2) ?? anyByPv.get(2) ?? null;
    return [pv1, pv2].filter(Boolean);
  }

  async function analyze(fen, depth) {
    const key = sha256(`mpv2|${fen}|${depth}`);
    const file = path.join(cacheDir, key + ".json");
    if (existsSync(file)) {
      return JSON.parse(readFileSync(file, "utf8"));
    }
    const lines = await search(fen, depth);
    const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}`;
    writeFileSync(tmp, JSON.stringify(lines));
    renameSync(tmp, file);
    return lines;
  }

  function close() {
    try {
      send("quit");
    } catch {
      // Ignore broken pipe on close
    }
    engine.kill();
  }

  return { analyze, close };
}

export async function verifyPuzzleWithStockfish(
  puzzle,
  analyzer,
  { depth = 12, bumpDepth = 14 } = {},
) {
  const checked = validateLine(puzzle.fen, puzzle.moves, puzzle.themes);
  if (!checked.ok) return { ok: false, reason: checked.reason };

  const game = new Chess(checked.startFen);
  const firstMoveUci = puzzle.moves[1];
  if (checked.firstGivesMate) {
    return { ok: true, reason: "immediate-mate" };
  }

  let lines = await analyzer.analyze(checked.startFen, depth);
  let pv1 = lines[0];
  let pv2 = lines[1];
  if (!pv1) return { ok: false, reason: "no-pv1" };

  const isWinning = (line) =>
    (line.kind === "mate" && line.value > 0) || line.score >= 150;

  if (!isWinning(pv1)) return { ok: false, reason: "not-winning" };

  const matchesExpected = () => pv1.uci === firstMoveUci;
  const isMate1Tie = () =>
    pv1.kind === "mate" &&
    pv1.value === 1 &&
    pv2 &&
    pv2.kind === "mate" &&
    pv2.value === 1;

  if (!matchesExpected()) {
    return { ok: false, reason: `pv1-mismatch:${pv1.uci}!=${firstMoveUci}` };
  }

  if (pv2) {
    if (pv1.kind === "mate" && pv1.value > 0) {
      if (pv2.kind === "mate" && pv2.value > 0) {
        if (!isMate1Tie() && pv2.value <= pv1.value + 1) {
          return { ok: false, reason: "ambiguous-mate" };
        }
      }
    } else {
      let margin = pv1.score - pv2.score;
      if (margin >= 100 && margin <= 180 && bumpDepth > depth) {
        lines = await analyzer.analyze(checked.startFen, bumpDepth);
        pv1 = lines[0];
        pv2 = lines[1];
        if (!pv1 || pv1.uci !== firstMoveUci || !isWinning(pv1)) {
          return { ok: false, reason: "failed-bump-check" };
        }
        margin = pv2 ? pv1.score - pv2.score : 9999;
      }
      if (margin < 120) {
        return { ok: false, reason: `low-margin:${margin}` };
      }
    }
  }

  // Verify subsequent player plies are decisive or immediate mate
  game.move(parseUci(puzzle.moves[1]));
  for (let i = 2; i < puzzle.moves.length; i += 2) {
    game.move(parseUci(puzzle.moves[i]));
    const playerMoveUci = puzzle.moves[i + 1];
    const checkAfter = new Chess(game.fen());
    checkAfter.move(parseUci(playerMoveUci));
    if (checkAfter.isCheckmate()) {
      game.move(parseUci(playerMoveUci));
      continue;
    }
    const followLines = await analyzer.analyze(game.fen(), depth);
    const followPv1 = followLines[0];
    if (!followPv1 || !isWinning(followPv1)) {
      return { ok: false, reason: `ply-${i + 1}-not-winning` };
    }
    if (followPv1.uci !== playerMoveUci) {
      const oppLines = await analyzer.analyze(checkAfter.fen(), depth);
      const oppPv1 = oppLines[0];
      if (!oppPv1) return { ok: false, reason: `ply-${i + 1}-no-opp-pv` };
      const playerScore = -oppPv1.score;
      if (playerScore < 150 && !(oppPv1.kind === "mate" && oppPv1.value < 0)) {
        return { ok: false, reason: `ply-${i + 1}-weak:${playerScore}` };
      }
    }
    game.move(parseUci(playerMoveUci));
  }

  return { ok: true, reason: "verified" };
}

function parseCsvLine(line) {
  const cols = line.split(",");
  if (cols.length < 9 || cols[0] === "PuzzleId") return null;
  return {
    PuzzleId: cols[0],
    FEN: cols[1],
    Moves: cols[2],
    Rating: cols[3],
    RatingDeviation: cols[4],
    Popularity: cols[5],
    NbPlays: cols[6],
    Themes: cols[7],
    GameUrl: cols[8],
  };
}

function openLineStream(inputPath) {
  if (inputPath.endsWith(".bz2")) {
    const child = spawn("bunzip2", ["-c", inputPath], {
      stdio: ["ignore", "pipe", "inherit"],
    });
    return { stream: child.stdout, cleanup: () => child.kill(), isNdjson: true };
  }
  if (inputPath.endsWith(".zst")) {
    const child = spawn("zstd", ["-dc", inputPath], {
      stdio: ["ignore", "pipe", "inherit"],
    });
    return { stream: child.stdout, cleanup: () => child.kill(), isNdjson: false };
  }
  return {
    stream: createReadStream(inputPath, "utf8"),
    cleanup: () => {},
    isNdjson: inputPath.endsWith(".ndjson") || inputPath.endsWith(".jsonl"),
  };
}

function pickPrimaryTheme(themes, packThemes) {
  return (
    packThemes.find((theme) => themes.includes(theme)) ??
    themes.find((theme) => CANONICAL_THEMES.has(theme)) ??
    themes[0]
  );
}

function bandIndex(rating, [min, max], bands = 4) {
  const width = (max - min + 1) / bands;
  return Math.max(0, Math.min(bands - 1, Math.floor((rating - min) / width)));
}

function parseArgs(argv) {
  const args = {
    input: "",
    out: "public/packs",
    depth: 12,
    bumpDepth: 14,
    cache: "node_modules/.cache/mastery-puzzle-sf-v1",
  };
  for (let i = 2; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--input") args.input = argv[++i];
    else if (flag === "--out") args.out = argv[++i];
    else if (flag === "--depth") args.depth = Number(argv[++i]);
    else if (flag === "--bump-depth") args.bumpDepth = Number(argv[++i]);
    else if (flag === "--cache") args.cache = argv[++i];
    else throw Error(`Unknown argument: ${flag}`);
  }
  if (!args.input) {
    throw Error(
      "Usage: node scripts/ingest-puzzles.mjs --input <file.csv|.csv.zst|.ndjson|.ndjson.bz2> [--out public/packs] [--depth 12]",
    );
  }
  return args;
}

async function collectCandidates(inputPath) {
  const BANDS = 4;
  const CAP_PER_BAND_THEME = 32;
  const buckets = new Map();
  for (const pack of PACK_DEFS) {
    const bandBuckets = Array.from({ length: BANDS }, () => new Map());
    buckets.set(pack.id, bandBuckets);
  }

  const seenIds = new Set();
  const { stream, cleanup, isNdjson } = openLineStream(inputPath);
  const rl = createInterface({ input: stream, crlfDelay: Infinity });
  let scanned = 0;

  try {
    for await (const line of rl) {
      if (!line) continue;
      scanned++;
      let raw;
      try {
        if (isNdjson) {
          const parsed = JSON.parse(line);
          raw = parsed.puzzle ?? parsed;
        } else {
          raw = parseCsvLine(line);
        }
      } catch {
        continue;
      }
      if (!raw || !raw.PuzzleId || !raw.FEN || !raw.Moves || !raw.Themes) continue;
      if (seenIds.has(raw.PuzzleId)) continue;

      const rating = Number(raw.Rating);
      const rd = Number(raw.RatingDeviation);
      const popularity = Number(raw.Popularity);
      const nbPlays = Number(raw.NbPlays);
      if (!Number.isFinite(rating) || rating < 600 || rating > 1600) continue;
      if (rd > 95) continue;

      let tier = -1;
      if (popularity >= 80 && nbPlays >= 100) tier = 0;
      else if (popularity >= 75 && nbPlays >= 50) tier = 1;
      else continue;

      const allThemes = String(raw.Themes).trim().split(/\s+/);
      const canonical = allThemes.filter((theme) => CANONICAL_THEMES.has(theme));
      if (!canonical.length) continue;

      const moves = String(raw.Moves).trim().split(/\s+/);
      if (moves.length < 2 || moves.length > 6 || moves.length % 2 !== 0) continue;

      const matchingPacks = PACK_DEFS.filter(
        (pack) =>
          rating >= pack.ratingRange[0] &&
          rating <= pack.ratingRange[1] &&
          pack.themes.some((theme) => canonical.includes(theme)),
      );
      if (!matchingPacks.length) continue;

      let addedAnywhere = false;
      for (const pack of matchingPacks) {
        const b = bandIndex(rating, pack.ratingRange, BANDS);
        const primary = pickPrimaryTheme(canonical, pack.themes);
        const map = buckets.get(pack.id)[b];
        const list = map.get(primary) ?? [];
        if (list.length >= CAP_PER_BAND_THEME) {
          // Allow better strict-tier candidate to replace lower quality only if tier 0 vs tier 1
          const worstIdx = list.findIndex((item) => item.tier > tier);
          if (worstIdx === -1) continue;
          if (!addedAnywhere) {
            const check = validateLine(raw.FEN, moves, canonical);
            if (!check.ok) break;
            seenIds.add(raw.PuzzleId);
            const candidate = {
              id: raw.PuzzleId,
              fen: raw.FEN,
              startFen: check.startFen,
              fenKey: normalizeFen(check.startFen),
              moves,
              rating,
              popularity,
              nbPlays,
              tier,
              themes: canonical,
              firstSan: check.firstSan,
              firstGivesMate: check.firstGivesMate,
              endsInMate: check.endsInMate,
              gameUrl: typeof raw.GameUrl === "string" ? raw.GameUrl : undefined,
            };
            list[worstIdx] = candidate;
            addedAnywhere = true;
          }
          continue;
        }
        const check = validateLine(raw.FEN, moves, canonical);
        if (!check.ok) break;
        seenIds.add(raw.PuzzleId);
        list.push({
          id: raw.PuzzleId,
          fen: raw.FEN,
          startFen: check.startFen,
          fenKey: normalizeFen(check.startFen),
          moves,
          rating,
          popularity,
          nbPlays,
          tier,
          themes: canonical,
          firstSan: check.firstSan,
          firstGivesMate: check.firstGivesMate,
          endsInMate: check.endsInMate,
          gameUrl: typeof raw.GameUrl === "string" ? raw.GameUrl : undefined,
        });
        map.set(primary, list);
        addedAnywhere = true;
      }
    }
  } finally {
    cleanup();
  }

  console.log(`Scanned ${scanned} input rows.`);
  return buckets;
}

function buildQueue(pack, bandBuckets) {
  const bands = bandBuckets.map((map) => {
    const groups = [...map.values()].map((list) =>
      [...list].sort(
        (a, b) =>
          a.tier - b.tier ||
          b.popularity - a.popularity ||
          b.nbPlays - a.nbPlays ||
          a.id.localeCompare(b.id),
      ),
    );
    const interleaved = [];
    let idx = 0;
    for (;;) {
      let pushed = false;
      for (const group of groups) {
        if (idx < group.length) {
          interleaved.push(group[idx]);
          pushed = true;
        }
      }
      if (!pushed) break;
      idx++;
    }
    return interleaved;
  });

  // Round-robin across rating bands for balanced difficulty distribution
  const ordered = [];
  let idx = 0;
  for (;;) {
    let pushed = false;
    for (const band of bands) {
      if (idx < band.length) {
        ordered.push(band[idx]);
        pushed = true;
      }
    }
    if (!pushed) break;
    idx++;
  }
  return ordered;
}

async function main() {
  const args = parseArgs(process.argv);
  const startMs = Date.now();
  const buckets = await collectCandidates(args.input);
  const analyzer = createStockfishAnalyzer(args.cache);
  mkdirSync(args.out, { recursive: true });

  const usedIds = new Set();
  const usedFens = new Set();
  const manifestPacks = [];
  let totalVerified = 0;
  let totalRejected = 0;

  try {
    for (const pack of PACK_DEFS) {
      const queue = buildQueue(pack, buckets.get(pack.id));
      const verified = [];
      let rejected = 0;

      for (const candidate of queue) {
        if (verified.length >= pack.target) break;
        if (usedIds.has(candidate.id) || usedFens.has(candidate.fenKey)) continue;

        const sf = await verifyPuzzleWithStockfish(candidate, analyzer, {
          depth: args.depth,
          bumpDepth: args.bumpDepth,
        });
        if (!sf.ok) {
          rejected++;
          totalRejected++;
          continue;
        }

        const primaryTheme = pickPrimaryTheme(candidate.themes, pack.themes);
        const explainFn =
          THEME_EXPLANATIONS[primaryTheme] ??
          ((san) => `Play ${san} to take a decisive advantage.`);
        const hint =
          THEME_HINTS[primaryTheme] ??
          "Look for checks, captures, and forcing threats.";

        const puzzle = {
          id: candidate.id,
          fen: candidate.fen,
          startFen: candidate.startFen,
          moves: candidate.moves,
          rating: candidate.rating,
          themes: candidate.themes,
          primaryTheme,
          hint,
          explanation: candidate.firstGivesMate
            ? `${candidate.firstSan} delivers immediate checkmate.`
            : explainFn(candidate.firstSan),
          ...(candidate.gameUrl ? { gameUrl: candidate.gameUrl } : {}),
        };

        verified.push(puzzle);
        usedIds.add(candidate.id);
        usedFens.add(candidate.fenKey);
        totalVerified++;
      }

      verified.sort((a, b) => a.rating - b.rating || a.id.localeCompare(b.id));
      const checksum = sha256(JSON.stringify(verified));
      const payload = {
        id: pack.id,
        version: 1,
        title: pack.title,
        description: pack.description,
        ratingRange: pack.ratingRange,
        themes: pack.themes,
        license: "CC0-1.0",
        source: "Lichess Open Puzzle Database",
        checksum,
        puzzles: verified,
      };
      const filePath = path.join(args.out, `${pack.id}.json`);
      const serialized = JSON.stringify(payload);
      writeFileSync(filePath, serialized);
      const bytes = Buffer.byteLength(serialized);
      manifestPacks.push({
        id: pack.id,
        version: 1,
        title: pack.title,
        description: pack.description,
        ratingRange: pack.ratingRange,
        themes: pack.themes,
        count: verified.length,
        bytes,
        checksum,
        url: `/packs/${pack.id}.json`,
      });
      console.log(
        `Pack ${pack.id}: ${verified.length}/${pack.target} verified (${rejected} rejected), ${(bytes / 1024).toFixed(1)} KB`,
      );
    }
  } finally {
    analyzer.close();
  }

  const manifest = {
    version: 1,
    license: "CC0-1.0",
    source: "Lichess Open Puzzle Database (via CC0 GitHub mirror)",
    generatedAt: new Date().toISOString(),
    packs: manifestPacks,
  };
  writeFileSync(path.join(args.out, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(
    `Done in ${((Date.now() - startMs) / 1000).toFixed(1)}s: ${totalVerified} verified, ${totalRejected} rejected.`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
