export const first = {
  id: "foundation",
  title: "The Italian foundation",
  depth: "essentials",
  goal: "Develop with tempo and prepare d4.",
  moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O".split(" "),
  plan: "Both kings are safe. Your c-pawn now supports d4. Count the attackers on e4 before moving its defender from d3.",
  notes: [
    "Play e4. Your pawn controls d5 and clears the diagonal from f1 for your bishop.",
    "Black has matched your center. Play Nf3 to attack e5 while clearing a square for castling.",
    "The knight on c6 protects e5. Play Bc4 to aim at f7 and cover d5 instead of trading in the center.",
    "Black’s bishop looks down the diagonal to f2. Play d3 to defend e4 and give your c1 bishop a way out.",
    "The knight on f6 attacks e4, but d3 covers it. Castle now with O-O before the center opens.",
    "Black has reinforced e5 with d6. Play c3 so a pawn can recapture on d4 when you challenge the center.",
  ],
};
export const questions = [
  [
    "Which central push frees the bishop on f1?",
    "Look at the pawn in front of your king.",
  ],
  ["Can you develop with an attack?", "The e5 pawn is undefended."],
  [
    "How can you add pressure without trading?",
    "Look along the diagonal leading to f7.",
  ],
  [
    "Which central pawn may need protection soon?",
    "Make room for the c1 bishop as you defend e4.",
  ],
  [
    "Is the attack on e4 an emergency?",
    "Your d-pawn covers e4. Prioritize king safety.",
  ],
  ["How will you recapture if the center opens?", "Add pawn support to d4."],
];
