import data from "./transfer.json" with { type: "json" };
import { notes } from "./notes";

const goals: Record<string, string> = {
  x1: "Support d4 and free the bishop on f1.",
  x2: "Develop the kingside knight and add a defender to d4.",
  x3: "Develop the f1 bishop before resolving the bishop tension.",
  x4: "Cover b2 with the queen while keeping it off the b-file.",
  x5: "Preserve the f4 bishop along its current diagonal.",
  x6: "Resolve the c5 tension before Black captures the bishop.",
  x7: "Challenge d5 with the c-pawn while Black prepares a fianchetto.",
  x8: "Reinforce the d-pawn and prepare to castle.",
  x9: "Take on c5 while the h5 knight targets f4.",
  x10: "Bring the queen off the back rank to support the bishop on f4.",
  x11: "Place the queen behind the e-pawn before opening the center.",
  x12: "Retreat from the c-pawn and keep the bishop behind e4.",
  x13: "Remove the advanced pawn before it disrupts the queenside.",
  x14: "Resolve the tension on d4 now that the knight has recaptured.",
  x15: "Recover the pawn on c3 and keep the rook on c1.",
};
export const transfers = Object.keys(data);
for (const [id, item] of Object.entries(data)) {
  const answer = (item.choices as Record<string, { reply: string }>)[item.san];
  notes[id] = [
    goals[id],
    "The move connects " + item.from + " and " + item.to + ".",
    "Black can respond with " + answer.reply + ".",
    "Check what changed after " +
      item.moves.at(-1) +
      " before following a familiar sequence.",
    "After " + answer.reply + ", check captures and threats again.",
    "Compare the center with the position you practiced.",
    "Look at the consequences of " + item.moves.at(-1) + ".",
    "Consider the piece on " + item.from + ".",
  ];
}
export default data;
