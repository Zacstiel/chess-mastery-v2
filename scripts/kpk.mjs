// Normalize pawn to White, files a-d. WIN/LOSS below are relative to side to move.
import assert from "node:assert/strict";
import { writeFileSync, readFileSync } from "node:fs";
const sq = Array.from({ length: 64 }, (_, i) => i);
const near = (a, b) =>
  Math.abs((a & 7) - (b & 7)) <= 1 && Math.abs((a >> 3) - (b >> 3)) <= 1;
const adjacent = sq.map((a) => sq.filter((b) => b !== a && near(a, b)));
const check = (p, b) =>
  b >> 3 === (p >> 3) + 1 && Math.abs((p & 7) - (b & 7)) === 1;
const index = (p, w, b, t) =>
  ((((p >> 3) - 1) * 4 + (p & 7)) * 64 + w) * 128 + b * 2 + t;
const N = 24 * 8192,
  won = new Uint8Array(N),
  edges = [];
let count = 0;
for (const p of sq.filter((p) => p >= 8 && p < 56 && (p & 7) < 4))
  for (const w of sq)
    for (const b of sq)
      for (const t of [0, 1]) {
        const i = index(p, w, b, t);
        if (near(w, b) || w === p || b === p || (!t && check(p, b))) continue;
        const moves = [];
        if (t) {
          for (const k of adjacent[b])
            if (!near(k, w) && !check(p, k))
              moves.push(k === p ? -1 : index(p, w, k, 0));
          if (!moves.length && check(p, b)) won[i] = 1;
        } else {
          for (const k of adjacent[w])
            if (!near(k, b) && k !== p) moves.push(index(p, k, b, 1));
          if (p + 8 !== b && p + 8 !== w) {
            if (p >= 48) {
              // A safe queen or rook promotion wins. If the queen stalemates, the rook leaves an escape.
              if (!near(b, p + 8) || near(w, p + 8)) won[i] = 1;
            } else {
              moves.push(index(p + 8, w, b, 1));
              if (p < 16 && p + 16 !== w && p + 16 !== b)
                moves.push(index(p + 16, w, b, 1));
            }
          }
        }
        edges[i] = moves;
        count++;
      }
function wins(i) {
  const children = edges[i];
  return i % 2
    ? children.length > 0 && children.every((j) => won[j])
    : children.some((j) => won[j]);
}
let changes;
do {
  changes = 0;
  for (let i = N - 1; i >= 0; i--)
    if (edges[i] && !won[i] && wins(i)) {
      won[i] = 1;
      changes++;
    }
} while (changes);
const packed = new Uint8Array(N / 4);
let total = 0;
for (let i = 0; i < N; i++)
  if (edges[i]) {
    for (const child of edges[i]) assert(child === -1 || edges[child]);
    const p = 8 + 8 * Math.floor(i / 32768) + ((i >> 13) & 3),
      w = (i >> 7) & 63,
      b = (i >> 1) & 63;
    const terminal =
      i % 2
        ? !edges[i].length && check(p, b)
        : p >= 48 &&
          p + 8 !== b &&
          p + 8 !== w &&
          (!near(b, p + 8) || near(w, p + 8));
    assert.equal(!!won[i], !!(terminal || wins(i)));
    total += won[i];
    packed[i >> 2] |= (won[i] ? (i % 2 ? 3 : 2) : 1) << ((i & 3) * 2);
  }
assert.equal(total, 111282);
const file = "public/endgames/kpk-v1.bin";
if (process.argv.includes("--generate")) writeFileSync(file, packed);
assert.deepEqual(new Uint8Array(readFileSync(file)), packed);
console.log({ legal: count, wins: total, bytes: packed.length });
