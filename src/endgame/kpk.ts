import type { Chess } from "chess.js";
export async function load() {
  const response = await fetch("/endgames/kpk-v1.bin");
  if (!response.ok) throw Error("Missing bitbase");
  const data = new Uint8Array(await response.arrayBuffer());
  if (data.length !== 49152) throw Error("Invalid bitbase");
  return data;
}
export function lookup(g: Chess, data: Uint8Array) {
  const pieces = g
    .board()
    .flat()
    .filter((p) => p !== null);
  const pawn = pieces.find((p) => p.type === "p");
  if (!pawn || pieces.length !== 3) throw Error("Expected KPK");
  const mask =
    (pawn.color === "b" ? 56 : 0) ^ (pawn.square.charCodeAt(0) > 100 ? 7 : 0);
  const square = (s: string) => ((+s[1] - 1) * 8 + s.charCodeAt(0) - 97) ^ mask;
  const p = square(pawn.square),
    w = square(g.findPiece({ type: "k", color: pawn.color })[0]),
    b = square(
      g.findPiece({ type: "k", color: pawn.color === "w" ? "b" : "w" })[0],
    );
  const i =
    ((((p >> 3) - 1) * 4 + (p & 7)) * 64 + w) * 128 +
    b * 2 +
    Number(pawn.color !== g.turn());
  const code = (data[i >> 2] >> ((i & 3) * 2)) & 3;
  if (!code) throw Error("Illegal KPK");
  return code === 1 ? "draw" : pawn.color;
}
