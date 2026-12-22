import type { Check } from "./scan";
import type { Drill } from "./drills";
// Each contrast addresses a practical decision at the displayed position.
const plans = [
  [
    "Challenge the central pawn",
    "Expand on the rook file",
    "With your king safe, e4 challenges d5. Opening the center gives your pieces a role in the fight.",
  ],
  [
    "Resolve the tension on d5",
    "Move the rook off the c-file",
    "Trading the c-pawn gives your rook a future on the c-file once the knight moves. After the knight recaptures, reassess the bishop exchange.",
  ],
  [
    "Use a central square with tempo",
    "Trade your fianchetto bishop immediately",
    "Ne4 uses a square supported by d3 and attacks the bishop on f6. The bishop on g2 stays active.",
  ],
  [
    "Contest d4 with a bishop",
    "Move a rook pawn far from the center",
    "The bishop on b6 can reach c5 and cover d4. White cannot advance the d-pawn without accounting for that control.",
  ],
  [
    "Reroute the blocked knight",
    "Trade away the advanced e-pawn first",
    "The knight on d2 has little space. Through f1 it can reach g3 while the center stays closed.",
  ],
  [
    "Develop toward the center",
    "Push a rook pawn before developing",
    "The knight on g1 can attack e5 from f3. That gives Black a problem to solve while you prepare castling.",
  ],
  [
    "Recover the central pawn with a piece",
    "Leave the advanced pawn alone",
    "Nxd4 restores material without changing your e-pawn structure. Compare the squares available to your knight after the trade.",
  ],
  [
    "Exchange the central knight",
    "Retreat and give up central influence",
    "Trading on d5 removes the knight attacking e3. After the bishop takes back, reconsider the open c-file.",
  ],
];
export function strategy(d: Drill): Check[] {
  if (d.module !== "positional") return [];
  const [right, wrong, why] = plans[d.n];
  return [{ prompt: "Which plan fits the position?", right, wrong, why }];
}
