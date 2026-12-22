import { readFileSync } from "node:fs";
import path from "node:path";
import {
  createStockfishAnalyzer,
  normalizeFen,
  sha256,
  validateLine,
  verifyPuzzleWithStockfish,
} from "./ingest-puzzles.mjs";

const PACKS_DIR = "public/packs";
const CACHE_DIR = "node_modules/.cache/mastery-puzzle-sf-v1";

function parseArgs(argv) {
  const args = { depth: 12, bumpDepth: 14, skipEngine: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--depth") args.depth = Number(argv[++i]);
    else if (argv[i] === "--bump-depth") args.bumpDepth = Number(argv[++i]);
    else if (argv[i] === "--skip-engine") args.skipEngine = true;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const manifestPath = path.join(PACKS_DIR, "manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (!Array.isArray(manifest.packs) || manifest.packs.length === 0) {
    throw Error("Manifest has no packs.");
  }

  const seenIds = new Set();
  const seenFens = new Set();
  const analyzer = args.skipEngine ? null : createStockfishAnalyzer(CACHE_DIR);
  let total = 0;

  try {
    for (const meta of manifest.packs) {
      const filePath = path.join(PACKS_DIR, `${meta.id}.json`);
      const raw = readFileSync(filePath, "utf8");
      const bytes = Buffer.byteLength(raw);
      if (bytes !== meta.bytes) {
        throw Error(`${meta.id}: bytes mismatch (${bytes} != ${meta.bytes})`);
      }
      const pack = JSON.parse(raw);
      if (pack.id !== meta.id) throw Error(`${meta.id}: id mismatch`);
      if (pack.count !== undefined && pack.count !== pack.puzzles.length) {
        throw Error(`${meta.id}: count mismatch`);
      }
      if (pack.puzzles.length !== meta.count) {
        throw Error(
          `${meta.id}: manifest count mismatch (${pack.puzzles.length} != ${meta.count})`,
        );
      }
      const checksum = sha256(JSON.stringify(pack.puzzles));
      if (checksum !== meta.checksum || checksum !== pack.checksum) {
        throw Error(`${meta.id}: checksum mismatch`);
      }
      for (const puzzle of pack.puzzles) {
        if (seenIds.has(puzzle.id)) {
          throw Error(`Duplicate puzzle ID across packs: ${puzzle.id}`);
        }
        seenIds.add(puzzle.id);
        if (puzzle.rating < 600 || puzzle.rating > 1600) {
          throw Error(`${puzzle.id}: rating out of range (${puzzle.rating})`);
        }
        const checked = validateLine(puzzle.fen, puzzle.moves, puzzle.themes);
        if (!checked.ok) {
          throw Error(`${puzzle.id}: chess.js validation failed (${checked.reason})`);
        }
        if (checked.startFen !== puzzle.startFen) {
          throw Error(`${puzzle.id}: startFen mismatch`);
        }
        const fenKey = normalizeFen(checked.startFen);
        if (seenFens.has(fenKey)) {
          throw Error(`Duplicate normalized startFen across packs: ${puzzle.id}`);
        }
        seenFens.add(fenKey);
        if (analyzer) {
          const sf = await verifyPuzzleWithStockfish(puzzle, analyzer, {
            depth: args.depth,
            bumpDepth: args.bumpDepth,
          });
          if (!sf.ok) {
            throw Error(`${puzzle.id}: Stockfish validation failed (${sf.reason})`);
          }
        }
        total++;
      }
      console.log(`Validated pack ${meta.id}: ${pack.puzzles.length} puzzles (${(bytes / 1024).toFixed(1)} KB)`);
    }
  } finally {
    analyzer?.close();
  }

  console.log(`All ${manifest.packs.length} puzzle packs valid (${total} unique puzzles).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
