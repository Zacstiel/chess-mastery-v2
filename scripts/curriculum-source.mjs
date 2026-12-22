import { Chess } from "chess.js";

function fromMoves(moves) {
  const g = new Chess();
  for (const san of moves) {
    const m = g.move(san);
    if (!m) throw Error(`Illegal setup move "${san}" in ${moves.join(" ")}`);
  }
  return g.fen();
}

export const MODULES_SOURCE = [
  {
    code: "A",
    id: "module-a",
    title: "Fundamentals",
    lessons: [
      {
        id: "A1",
        module: "A",
        title: "Piece Value & Favorable Trades",
        objective:
          "Compare piece values (P=1, N/B=3, R=5, Q=9) and capture higher-value targets cleanly.",
        explanation:
          "Every trade is a simple balance sheet. Win material when a lower-value piece captures a higher-value target or an undefended piece, and avoid trading a queen or rook for less.",
        demo: {
          fen: "4k3/ppp2ppp/8/3r4/4B3/8/PPP2PPP/4K3 w - - 0 1",
          moves: ["Bxd5"],
          note: "White's bishop (3 points) wins the undefended black rook (5 points), deciding the game immediately.",
        },
        guided: {
          fen: "1n2k3/pp3ppp/2p5/3r4/2B5/8/PPP2PPP/4K2R w K - 0 1",
          prompt:
            "White to move. Win material cleanly by trading a minor piece for a higher-value target.",
          best: "Bxd5",
          hints: [
            "Look for an opponent heavy piece standing on an open diagonal.",
            "Compare the value of your bishop (3) against Black's rook (5).",
            "Check what your bishop on c4 attacks.",
          ],
          explanation:
            "Bxd5 wins the exchange cleanly: even after cxd5, White traded a 3-point bishop for a 5-point rook.",
          commonMistakes: [
            {
              san: "O-O",
              why: "Castling lets the rook on d5 escape to safety instead of winning the exchange.",
            },
          ],
        },
        independent: {
          fen: "r3k2r/ppp2ppp/2n5/3q4/2B5/2P5/PP3PPP/R2QK2R b KQkq - 0 1",
          prompt:
            "Black to move. Your queen is attacked by White's bishop—find the move that keeps material in your favor.",
          best: "Qxc4",
          hints: [
            "Don't retreat automatically—check whether the attacking piece is protected.",
            "Scan the c4 square carefully before moving your queen away.",
            "Look at what your queen on d5 can capture for free.",
          ],
          explanation:
            "Qxc4 captures the completely undefended bishop instead of retreating passively.",
          commonMistakes: [
            {
              san: "Qe5+",
              why: "Giving a check retreats the queen and misses that the bishop on c4 was undefended.",
            },
          ],
        },
        transfer: {
          fen: "2r3k1/pp3ppp/2n5/3b4/3Q4/2P2N2/PP3PPP/4R1K1 w - - 0 1",
          prompt:
            "White to move. Scan the center for a favorable capture that wins a full piece.",
          best: "Qxd5",
          hints: [
            "Check whether Black's minor piece in the center is defended.",
            "Count how many Black pieces guard the d5 square.",
            "Look at your queen on d4.",
          ],
          explanation:
            "Qxd5 wins the undefended bishop outright while keeping your queen central and active.",
          commonMistakes: [
            {
              san: "Rd1",
              why: "Moving the rook allows Black to save the undefended bishop on d5.",
            },
          ],
        },
      },
      {
        id: "A2",
        module: "A",
        title: "King Safety & Castling",
        objective:
          "Get the king out of the center early and protect vulnerable f7/f2 squares before attacking.",
        explanation:
          "An uncastled king in an open center invites checks, pins, and forks. Castle early to shelter your king behind intact pawns and connect your rooks.",
        demo: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"]),
          moves: ["O-O", "Nf6", "d3", "O-O"],
          note: "Both sides develop their kingside minor pieces and castle early, tucking the king safely behind three untouched pawns.",
        },
        guided: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "d3", "Nf6"]),
          prompt:
            "White to move. Both kingside minor pieces are out—secure your king now.",
          best: "O-O",
          hints: [
            "Your king is still in the center while the kingside is clear.",
            "Move your king to safety and activate your h1-rook in one turn.",
            "Use the kingside castling move.",
          ],
          explanation:
            "O-O tucks the king safely away and prepares to bring the rook to the center.",
          commonMistakes: [
            {
              san: "Bxf7+",
              why: "Sacrificing the bishop on f7 simply loses a minor piece for a pawn after Kxf7.",
            },
          ],
        },
        independent: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5"]),
          prompt:
            "Black to move. White aims two pieces at f7. Shut down the bishop's diagonal cleanly.",
          best: "d5",
          hints: [
            "White's bishop and knight both target the weak f7 pawn.",
            "Block the a2–g8 diagonal with a central pawn.",
            "Look at your d-pawn on the starting rank.",
          ],
          explanation:
            "d5 cuts off the c4-bishop immediately, defends f7, and fights for the center.",
          commonMistakes: [
            {
              san: "Bc5",
              why: "Ignoring the f7 threat lets White capture on f7 and ruin Black's king safety.",
            },
          ],
        },
        transfer: {
          fen: fromMoves([
            "e4",
            "e5",
            "Nf3",
            "Nc6",
            "Bc4",
            "Nf6",
            "d3",
            "Bc5",
            "Nc3",
            "d6",
          ]),
          prompt:
            "White to move. Finish developing your king safety before starting any flank play.",
          best: "O-O",
          hints: [
            "Check the safety of your king before launching an attack.",
            "Your kingside is clear and ready for shelter.",
            "Move your king toward the corner to connect your rooks.",
          ],
          explanation:
            "O-O keeps your king sheltered and lets you contest the center safely.",
          commonMistakes: [
            {
              san: "Bxf7+",
              why: "Giving up the bishop on f7 leaves White down a piece after Kxf7.",
            },
          ],
        },
      },
      {
        id: "A3",
        module: "A",
        title: "Center Control & Piece Activity",
        objective:
          "Fight for central squares and develop knights and bishops toward the center instead of pushing rim pawns.",
        explanation:
          "Pieces near the center control far more squares than pieces on the edge. Defend central pawns with developing moves so every turn improves your army.",
        demo: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6"]),
          moves: ["Bc4", "Nf6", "Nc3"],
          note: "White's minor pieces immediately influence d5 and e4, preparing castling and central control.",
        },
        guided: {
          fen: fromMoves(["e4", "e5", "Nf3"]),
          prompt:
            "Black to move. Defend the e5 pawn while developing a piece toward the center.",
          best: "Nc6",
          hints: [
            "White's knight attacks your e5 pawn.",
            "Defend e5 with a minor piece rather than a weakening pawn move.",
            "Develop your queenside knight.",
          ],
          explanation:
            "Nc6 protects e5 naturally and develops a knight toward the central squares d4 and e5.",
          commonMistakes: [
            {
              san: "f6",
              why: "Pushing the f-pawn weakens the e8–h5 diagonal and allows Nxe5! with a winning attack.",
            },
          ],
        },
        independent: {
          fen: fromMoves(["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5"]),
          prompt:
            "Black to move. Break the pin on your f6-knight and prepare kingside castling.",
          best: "Be7",
          hints: [
            "Your knight on f6 is pinned to your queen.",
            "Develop a kingside piece that shields the queen and clears the way to castle.",
            "Look at your dark-squared bishop on f8.",
          ],
          explanation:
            "Be7 unpins the f6-knight cleanly and prepares kingside castling.",
          commonMistakes: [
            {
              san: "Ne4",
              why: "Moving the pinned knight drops the queen on d8 to Bxd8.",
            },
          ],
        },
        transfer: {
          fen: fromMoves(["e4", "c5", "Nf3", "d6", "d4", "cxd4"]),
          prompt:
            "White to move. Recapture in the center with a piece that stays active and safe.",
          best: "Nxd4",
          hints: [
            "Recapture the central pawn on d4.",
            "Choose a minor piece rather than exposing your queen early.",
            "Use your kingside knight.",
          ],
          explanation:
            "Nxd4 centralizes the knight cleanly without giving Black free tempo against your queen.",
          commonMistakes: [
            {
              san: "e5",
              why: "Pushing e5 without recapturing on d4 immediately drops the e5 pawn to dxe5.",
            },
          ],
        },
      },
    ],
  },
  {
    code: "B",
    id: "module-b",
    title: "Board Vision",
    lessons: [
      {
        id: "B1",
        module: "B",
        title: "Spotting Undefended Pieces",
        objective:
          "Scan every piece on the board for loose, unprotected targets before choosing a quiet move.",
        explanation:
          "Loose pieces drop off! Build a quick habit of checking whether any opponent piece lacks a defender—and verifying your own pieces are guarded too.",
        demo: {
          fen: "r3k2r/ppp2ppp/1qn5/3n4/2B5/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 7",
          moves: ["Nxd5"],
          note: "Black's knight on d5 has no defender after the queen left d8. White captures it immediately with tempo against the queen.",
        },
        guided: {
          fen: "r2q1rk1/ppp2ppp/2n1b3/8/4n3/2N2N2/PPP1BPPP/R1BQ1RK1 w - - 0 9",
          prompt:
            "White to move. Spot the completely undefended Black piece in the center and capture it.",
          best: "Nxe4",
          hints: [
            "Check each Black minor piece to see whether anything defends it.",
            "Focus on the e4 square.",
            "Look at your knight on c3.",
          ],
          explanation:
            "Nxe4 wins the undefended knight cleanly for free.",
          commonMistakes: [
            {
              san: "Re1",
              why: "Developing the rook quietly gives Black time to rescue the hanging knight on e4.",
            },
          ],
        },
        independent: {
          fen: "r1b1k2r/ppp2ppp/2n5/3qp3/1bB5/2N2N2/PPP2PPP/R1BQ1RK1 b kq - 0 8",
          prompt:
            "Black to move. White just attacked your queen—scan White's pieces before retreating.",
          best: "Qxc4",
          hints: [
            "Check whether the piece attacking your queen has any defender.",
            "Look closely at the c4 square.",
            "Your queen on d5 can capture safely.",
          ],
          explanation:
            "Qxc4 wins White's unprotected light-squared bishop cleanly.",
          commonMistakes: [
            {
              san: "O-O",
              why: "Castling leaves your queen on d5 hanging to Bxd5!",
            },
          ],
        },
        transfer: {
          fen: "2rq1rk1/pp1n1ppp/4pn2/3p4/1b1P4/1QNBPN2/PP3PPP/2R2RK1 w - - 0 11",
          prompt:
            "White to move. Scan the queenside carefully—Black left a minor piece completely unguarded.",
          best: "Qxb4",
          hints: [
            "Inspect the b-file and the fourth rank.",
            "Check whether anything protects Black's dark-squared bishop.",
            "Look at your queen on b3.",
          ],
          explanation:
            "Qxb4 captures the undefended bishop on b4 immediately.",
          commonMistakes: [
            {
              san: "a3",
              why: "Kicking the bishop with a3 lets it retreat safely when it could be captured outright.",
            },
          ],
        },
      },
      {
        id: "B2",
        module: "B",
        title: "Counting Attackers & Defenders",
        objective:
          "Count all attackers and defenders on a contested square before capturing or retreating.",
        explanation:
          "Many club blunders come from miscounting a square by one piece. Count total attackers vs defenders—including long-range queens, rooks, and bishops.",
        demo: {
          fen: "r1bq1rk1/ppp2ppp/2n5/3np3/2B5/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 0 7",
          moves: ["Bxd5", "Ne7", "Bb3"],
          note: "White attacks d5 twice (c4-bishop and c3-knight) while only Black's queen defends it, so capturing wins a full knight.",
        },
        guided: {
          fen: "r1bq1rk1/ppp2ppp/2n5/3np3/2B5/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 0 7",
          prompt:
            "White to move. Count attackers versus defenders on d5 and win material.",
          best: "Bxd5",
          hints: [
            "How many White pieces attack d5, and how many Black pieces defend it?",
            "Two attackers beat one defender.",
            "Capture on d5 with your bishop or knight.",
          ],
          explanation:
            "Bxd5 (or Nxd5) wins a full piece because Black's queen is the only defender of d5.",
          commonMistakes: [
            {
              san: "d3",
              why: "Playing d3 passively gives Black time to save the under-defended knight on d5.",
            },
          ],
        },
        independent: {
          fen: "3r1rk1/ppp2ppp/2n5/8/3B4/8/PPP2PPP/3QR1K1 b - - 0 15",
          prompt:
            "Black to move. Count the pieces targeting the d4 square and win material.",
          best: "Nxd4",
          hints: [
            "Compare how many Black pieces attack d4 against how many White pieces protect it.",
            "Your knight and d8-rook both aim at d4 while only White's queen defends it.",
            "Capture with your knight on c6 first.",
          ],
          explanation:
            "Nxd4 wins the bishop cleanly because capturing back with the queen loses the queen to Rxd4.",
          commonMistakes: [
            {
              san: "Rfe8",
              why: "Moving the f8-rook misses winning the under-defended bishop on d4.",
            },
          ],
        },
        transfer: {
          fen: "3r2k1/pp3ppp/2n5/3b4/8/2N5/PP2QPPP/3R2K1 w - - 0 18",
          prompt:
            "White to move. Count attackers and defenders on d5 and win material cleanly.",
          best: "Rxd5",
          hints: [
            "Look down the d-file and check how many pieces attack d5.",
            "White attacks d5 twice while Black's rook is the sole defender—and notice Black's weak back rank.",
            "Capture on d5 with your rook (or knight).",
          ],
          explanation:
            "Rxd5 (or Nxd5) wins the bishop cleanly because Rxd5 runs straight into Qe8#!",
          commonMistakes: [
            {
              san: "h3",
              why: "A quiet pawn move lets Black save the under-defended bishop on d5.",
            },
          ],
        },
      },
      {
        id: "B3",
        module: "B",
        title: "Reading the Opponent's Threat First",
        objective:
          "Always ask 'What does my opponent threaten right now?' before pursuing your own plan.",
        explanation:
          "Tunnel vision loses winning games. Before making a move, scan your opponent's checks, mate threats, and attacks on your pieces.",
        demo: {
          fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
          moves: ["Nf6"],
          note: "White threatened Qxf7#. Developing Nf6 blocks the queen's attack on f7 while bringing a piece into the game.",
        },
        guided: {
          fen: "r1bqk1nr/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
          prompt:
            "Black to move. White threatens immediate checkmate on f7—stop the threat while attacking the queen.",
          best: "g6",
          hints: [
            "Check what White threatens on f7 on the very next move.",
            "Block the queen's attack along the fifth rank and f7 diagonal.",
            "Push a kingside pawn to chase White's queen.",
          ],
          explanation:
            "g6 stops Qxf7# immediately and forces the White queen to retreat.",
          commonMistakes: [
            {
              san: "Nf6",
              why: "Nf6 attacks the queen but leaves f7 undefended against Qxf7#!",
            },
          ],
        },
        independent: {
          fen: "6k1/5ppp/8/8/8/2B5/5PPP/4R1K1 b - - 0 1",
          prompt:
            "Black to move. White threatens immediate back-rank checkmate—create safe breathing room for your king.",
          best: "f6",
          hints: [
            "Look at White's rook on the open e-file and bishop on the long diagonal.",
            "Your king on g8 is trapped behind its own pawns—and Kf8 would walk into Bb4+!",
            "Push the f-pawn (or h-pawn) to open a safe escape square.",
          ],
          explanation:
            "Pushing f6 (or h6) creates luft so your king escapes Re8+ safely without running into Bb4+.",
          commonMistakes: [
            {
              san: "g5",
              why: "Pushing g5 fails to open an escape square on the 7th rank and allows Re8#!",
            },
          ],
        },
        transfer: {
          fen: "r2q1rk1/ppp2ppp/2n5/3p3Q/3P4/3B4/PPP2PPP/R4RK1 b - - 0 12",
          prompt:
            "Black to move. White has lined up a queen-and-bishop battery against your castled king—neutralize the mate threat.",
          best: "g6",
          hints: [
            "Look at where White's queen on h5 and bishop on d3 both point.",
            "Stopping Qxh7# is mandatory before doing anything else.",
            "Use a kingside pawn to block the battery or protect h7.",
          ],
          explanation:
            "g6 (or h6/f5) shuts down the Qxh7# mate threat immediately.",
          commonMistakes: [
            {
              san: "Qd6",
              why: "Developing the queen ignores the h7 battery and allows Qxh7#!",
            },
          ],
        },
      },
    ],
  },
  {
    code: "C",
    id: "module-c",
    title: "Tactical Mastery",
    lessons: [
      {
        id: "C1",
        module: "C",
        title: "Forks & Double Attacks",
        objective:
          "Spot forcing moves that attack two high-value targets at once—especially king-and-piece forks.",
        explanation:
          "A fork attacks two targets simultaneously so the opponent can only save one. Always scan knight jumps and queen checks for double attacks.",
        demo: {
          fen: "r3k3/ppp2ppp/8/1N6/8/8/PPP2PPP/4K3 w - - 0 1",
          moves: ["Nxc7+", "Kd7", "Nxa8"],
          note: "Nxc7+ checks the king and attacks the corner rook simultaneously, winning a full rook.",
        },
        guided: {
          fen: "r3k2r/ppp2ppp/8/1N6/8/8/PPP2PPP/4K2R w Kkq - 0 1",
          prompt:
            "White to move. Deliver a forcing knight fork that wins Black's rook.",
          best: "Nxc7+",
          hints: [
            "Look for a square where your knight can check the king and attack a rook.",
            "Check the c7 pawn in front of Black's king.",
            "Use your knight on b5.",
          ],
          explanation:
            "Nxc7+ forks the king on e8 and the rook on a8, winning the rook cleanly.",
          commonMistakes: [
            {
              san: "O-O",
              why: "Castling lets Black castle or defend c7, missing the decisive fork.",
            },
          ],
        },
        independent: {
          fen: "8/1q3pk1/6p1/8/n7/7P/5PP1/3Q2K1 w - - 0 1",
          prompt:
            "White to move. Use a queen check to attack Black's king and loose knight at the same time.",
          best: "Qd4+",
          hints: [
            "Black's knight on a4 is undefended.",
            "Find a check with your queen that also aims straight at a4.",
            "Look at squares along the d-file or a1–h8 diagonal.",
          ],
          explanation:
            "Qd4+ (or Qa1+) checks Black's king while attacking the undefended knight on a4, winning it next move.",
          commonMistakes: [
            {
              san: "g3",
              why: "Pushing g3 gives Black time to move the loose knight on a4 to safety.",
            },
          ],
        },
        transfer: {
          fen: "6k1/5ppp/8/8/3n4/8/5PPP/2Q3K1 b - - 0 1",
          prompt:
            "Black to move. Find the knight fork that wins White's queen.",
          best: "Ne2+",
          hints: [
            "Look for a knight check that attacks both White's king and queen.",
            "Scan squares two steps from g1 and c1.",
            "Look at your knight on d4.",
          ],
          explanation:
            "Ne2+ forks White's king on g1 and queen on c1, winning the queen decisively.",
          commonMistakes: [
            {
              san: "Kf8",
              why: "Moving the king passively misses the royal fork on e2.",
            },
          ],
        },
      },
      {
        id: "C2",
        module: "C",
        title: "Pins & Skewers",
        objective:
          "Exploit alignment along files, ranks, and diagonals to freeze pieces (pins) or force valuable pieces away (skewers).",
        explanation:
          "In a pin, the less valuable piece stands in front and cannot move without losing what stands behind it. In a skewer, the more valuable piece is in front and must step aside.",
        demo: {
          fen: "r3k3/ppp2ppp/8/4q3/8/7P/PPPQ1PP1/R4K2 w - - 0 1",
          moves: ["Re1", "Qxe1+", "Qxe1+"],
          note: "Re1 (supported by the king and queen) pins Black's queen to the king on the e-file, winning the queen for a rook.",
        },
        guided: {
          fen: "r3k3/ppp2ppp/8/4q3/8/7P/PPPQ1PP1/R4K2 w - - 0 1",
          prompt:
            "White to move. Pin Black's queen directly to the king on the e-file.",
          best: "Re1",
          hints: [
            "Black's king and queen stand on the same open file.",
            "Bring your rook to attack the queen from a protected square on the e-file.",
            "Look at your rook on a1.",
          ],
          explanation:
            "Re1 (protected by Kf1) pins Black's queen to the e8-king, winning the queen for a rook.",
          commonMistakes: [
            {
              san: "Rd1",
              why: "Putting the rook on the d-file misses the winning pin along the e-file.",
            },
          ],
        },
        independent: {
          fen: "6r1/5kp1/7p/8/8/8/4BPPP/6K1 w - - 0 1",
          prompt:
            "White to move. Deliver a diagonal skewer that wins Black's rook.",
          best: "Bc4+",
          hints: [
            "Notice that Black's king on f7 and rook on g8 share a light-squared diagonal.",
            "Give check along the a2–g8 diagonal.",
            "Look at your bishop on e2.",
          ],
          explanation:
            "Bc4+ skewers Black's king and rook on the a2–g8 diagonal, winning the rook on g8.",
          commonMistakes: [
            {
              san: "Kf1",
              why: "Moving the king lets Black unalign the king and rook.",
            },
          ],
        },
        transfer: {
          fen: "6k1/p3qppp/1p1b4/8/8/2N5/5QPP/6K1 b - - 0 1",
          prompt:
            "Black to move. Pin White's queen to the king along a dark-squared diagonal.",
          best: "Bc5",
          hints: [
            "White's queen and king sit on the same dark-squared diagonal (a7–g1).",
            "Place your bishop on a protected square along that diagonal.",
            "Look at your bishop on d6.",
          ],
          explanation:
            "Bc5 (protected by the b6-pawn) pins the queen on f2 to the king on g1, winning the queen for the bishop.",
          commonMistakes: [
            {
              san: "Kf8",
              why: "Moving the king allows White's queen to step off the a7–g1 diagonal.",
            },
          ],
        },
      },
      {
        id: "C3",
        module: "C",
        title: "Discovered Attacks & Deflection",
        objective:
          "Unleash hidden attacks by moving a blocker with tempo, or lure an overloaded defender away from its duty.",
        explanation:
          "A discovered attack creates two threats in one move when a front piece steps aside with check or a threat. Deflection forces a key defender off the square it must guard.",
        demo: {
          fen: "4k3/ppp2ppp/8/8/3q4/3B4/PPP2PPP/3R2K1 w - - 0 1",
          moves: ["Bb5+", "c6", "Rxd4"],
          note: "Bb5+ delivers check with the bishop while uncovering the d1-rook's attack on the d4-queen, winning the queen cleanly.",
        },
        guided: {
          fen: "4k3/ppp2ppp/8/8/3q4/3B4/PPP2PPP/3R2K1 w - - 0 1",
          prompt:
            "White to move. Move your front piece with check to uncover an attack on Black's queen.",
          best: "Bb5+",
          hints: [
            "Your rook on d1 is already aligned with Black's queen on d4.",
            "Move the blocking bishop with check so Black has no time to save the queen.",
            "Look at your bishop on d3.",
          ],
          explanation:
            "Bb5+ delivers check while uncovering the d1-rook's attack on the d4-queen, winning the queen cleanly.",
          commonMistakes: [
            {
              san: "Be2",
              why: "Uncovering the rook without check lets Black's queen escape safely.",
            },
          ],
        },
        independent: {
          fen: "3r2k1/5ppp/8/3q4/8/7P/5PP1/3QR1K1 w - - 0 1",
          prompt:
            "White to move. Black's rook on d8 is overloaded defending both the d5-queen and the back rank—exploit it!",
          best: "Qxd5",
          hints: [
            "Notice that Black's d8-rook is the only defender of both the d5-queen and the e8 square.",
            "Ask what happens if Black's rook leaves the back rank to recapture on d5.",
            "Capture directly on d5 with your queen.",
          ],
          explanation:
            "Qxd5! wins the queen outright because Rxd5 immediately allows Re8# back-rank checkmate.",
          commonMistakes: [
            {
              san: "Qe2",
              why: "Retreating the queen misses that Black's d8-rook cannot recapture on d5 without allowing Re8#.",
            },
          ],
        },
        transfer: {
          fen: "3r2k1/ppp2ppp/3b4/3Q4/8/8/PPP2PPP/4K2R b K - 0 1",
          prompt:
            "Black to move. Uncover your rook's attack on White's queen with a forcing check.",
          best: "Bb4+",
          hints: [
            "Your d8-rook lines up directly with White's queen on d5.",
            "Move the blocking piece with check so White cannot rescue the queen.",
            "Look at your bishop on d6.",
          ],
          explanation:
            "Bb4+ checks White's king while uncovering the d8-rook's attack on the d5-queen, winning the queen next move.",
          commonMistakes: [
            {
              san: "Be7",
              why: "Moving the bishop without check lets White's queen escape immediately.",
            },
          ],
        },
      },
    ],
  },
  {
    code: "D",
    id: "module-d",
    title: "Checkmating Patterns",
    lessons: [
      {
        id: "D1",
        module: "D",
        title: "Back-Rank & Corridor Mates",
        objective:
          "Recognize when a king is boxed in behind its own pawns and finish immediately on the back rank.",
        explanation:
          "When three castled pawns haven't moved, the king has no escape squares on the second rank. A rook or queen reaching the back rank delivers instant checkmate.",
        demo: {
          fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
          moves: ["Rd8#"],
          note: "Black's own pawns on f7, g7, and h7 seal every escape square, making Rd8# immediate checkmate.",
        },
        guided: {
          fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
          prompt:
            "White to move. Black's king is trapped behind its pawns—deliver checkmate in one.",
          best: "Re8#",
          hints: [
            "Look at the open file leading straight to Black's back rank.",
            "Black's pawns block all three escape squares on the seventh rank.",
            "Move your rook to the eighth rank.",
          ],
          explanation:
            "Re8# delivers classic back-rank checkmate.",
          commonMistakes: [
            {
              san: "Kf1",
              why: "A quiet king move misses immediate checkmate on the back rank.",
            },
          ],
        },
        independent: {
          fen: "6k1/5ppp/8/8/8/8/1Q3PPP/6K1 w - - 0 1",
          prompt:
            "White to move. Find the immediate back-rank checkmate with your queen.",
          best: "Qb8#",
          hints: [
            "Black's king cannot step to the seventh rank.",
            "Bring your queen onto the eighth rank.",
            "Look straight up the b-file.",
          ],
          explanation:
            "Qb8# seals the entire eighth rank for immediate checkmate.",
          commonMistakes: [
            {
              san: "Qe5",
              why: "Centralizing the queen misses immediate checkmate on the eighth rank.",
            },
          ],
        },
        transfer: {
          fen: "3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
          prompt:
            "Black to move. White's king has no luft—deliver checkmate in one.",
          best: "Rd1#",
          hints: [
            "White's own pawns trap the king on the first rank.",
            "Drop a heavy piece onto the back rank.",
            "Look straight down the d-file.",
          ],
          explanation:
            "Rd1# delivers immediate back-rank checkmate.",
          commonMistakes: [
            {
              san: "Kf8",
              why: "Moving the king misses immediate checkmate on the first rank.",
            },
          ],
        },
      },
      {
        id: "D2",
        module: "D",
        title: "Smothered & Supported Mates",
        objective:
          "Spot smothered knight mates and queen checkmates supported by a helper piece.",
        explanation:
          "A knight can jump over pieces to checkmate a king boxed in by its own army. Similarly, a queen right next to the enemy king is unstoppable when protected by a bishop, knight, or pawn.",
        demo: {
          fen: "6rk/6pp/8/6N1/8/8/5PPP/6K1 w - - 0 1",
          moves: ["Nf7#"],
          note: "Black's rook and pawns block every escape square around h8, so the knight delivers a pure smothered mate.",
        },
        guided: {
          fen: "6rk/6pp/8/4N3/8/8/5PPP/6K1 w - - 0 1",
          prompt:
            "White to move. Black's king is boxed in by its own pieces—deliver smothered checkmate.",
          best: "Nf7#",
          hints: [
            "Notice that Black's king on h8 has zero legal escape squares.",
            "A knight check cannot be blocked—only captured.",
            "Jump your knight from e5 toward the kingside.",
          ],
          explanation:
            "Nf7# delivers smothered checkmate because nothing can capture the knight or free the king.",
          commonMistakes: [
            {
              san: "Kf1",
              why: "Moving the king misses the immediate smothered mate.",
            },
          ],
        },
        independent: {
          fen: "2r3k1/5p1p/3q1BpQ/8/8/8/5PPP/6K1 w - - 0 1",
          prompt:
            "White to move. Combine your queen and bishop to deliver checkmate in one.",
          best: "Qg7#",
          hints: [
            "Your bishop on f6 already controls the g7 square and seals h8.",
            "Bring your queen right in front of Black's king where the bishop defends it.",
            "Look at your queen on h6.",
          ],
          explanation:
            "Qg7# is checkmate: the f6-bishop protects the queen and takes away every flight square.",
          commonMistakes: [
            {
              san: "h3",
              why: "Pushing a quiet pawn allows Black to capture the f6-bishop (Qxf6) and ruin your attack.",
            },
          ],
        },
        transfer: {
          fen: "6k1/5ppp/8/8/4n3/8/6PP/6RK b - - 0 1",
          prompt:
            "Black to move. White's king is hemmed into the corner—deliver smothered mate in one.",
          best: "Nf2#",
          hints: [
            "White's own rook and pawns box the h1-king into the corner.",
            "Find a knight check that nothing can capture.",
            "Look at your knight on e4.",
          ],
          explanation:
            "Nf2# delivers smothered checkmate in the corner.",
          commonMistakes: [
            {
              san: "Kf8",
              why: "Moving the king misses immediate smothered mate.",
            },
          ],
        },
      },
      {
        id: "D3",
        module: "D",
        title: "Forcing Mate in Two",
        objective:
          "Calculate two-move forcing sequences—including queen sacrifices that clear the way for checkmate.",
        explanation:
          "When every move is a check, your opponent's replies are strictly limited. Always calculate checks first—even bold queen sacrifices!",
        demo: {
          fen: "r3r1k1/5ppp/2Q5/8/8/8/5PPP/4R1K1 w - - 0 1",
          moves: ["Qxe8+", "Rxe8", "Rxe8#"],
          note: "Qxe8+ forces Black's rook to recapture on e8, leaving the back rank undefended against Rxe8#.",
        },
        guided: {
          fen: "r3r1k1/5ppp/2Q5/8/8/8/5PPP/4R1K1 w - - 0 1",
          prompt:
            "White to move. Sacrifice boldly with check to force checkmate in two moves.",
          best: "Qxe8+",
          hints: [
            "Start with the most forcing check available on the back rank.",
            "Black only has one legal reply if you capture on e8 with check.",
            "Look at your queen on c6.",
          ],
          explanation:
            "Qxe8+ forces Rxe8, and then Rxe8# finishes the game on the back rank.",
          commonMistakes: [
            {
              san: "h3",
              why: "Playing quietly allows Black to trade or defend the back rank instead of getting mated in two.",
            },
          ],
        },
        independent: {
          fen: "5r1k/6pp/7N/8/8/1Q6/5PPP/6K1 w - - 0 1",
          prompt:
            "White to move. Force a classic smothered checkmate in two moves!",
          best: "Qg8+",
          hints: [
            "Can you force Black's rook to block the king's last escape square?",
            "Your knight on h6 guards g8, so Black's king cannot capture there.",
            "Give check on the back rank with your queen.",
          ],
          explanation:
            "Qg8+ forces Rxg8 (since the knight protects g8), and then Nf7# is smothered checkmate.",
          commonMistakes: [
            {
              san: "Kf1",
              why: "Moving the king misses the forced two-move smothered mate.",
            },
          ],
        },
        transfer: {
          fen: "4r1k1/5ppp/8/8/8/2q5/5PPP/R3R1K1 b - - 0 1",
          prompt:
            "Black to move. Find the forcing check that delivers checkmate in two moves.",
          best: "Qxe1+",
          hints: [
            "White's king is trapped behind its pawns on the first rank.",
            "Sacrifice with check to drag White's defender into a pin/mate.",
            "Look at your queen on c3.",
          ],
          explanation:
            "Qxe1+ forces Rxe1, and then Rxe1# delivers back-rank checkmate.",
          commonMistakes: [
            {
              san: "Kf8",
              why: "Moving the king misses the forced back-rank mate in two.",
            },
          ],
        },
      },
    ],
  },
  {
    code: "E",
    id: "module-e",
    title: "Opening Principles",
    lessons: [
      {
        id: "E1",
        module: "E",
        title: "Rapid Development & Tempo",
        objective:
          "Develop fresh pieces swiftly, castle early, and punish opponents who neglect development.",
        explanation:
          "Opening principles are practical shortcuts: claim the center, bring out knights and bishops once, castle, and punish moves that waste time or weaken the king.",
        demo: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"]),
          moves: ["c3", "Nf6", "d4", "exd4", "cxd4"],
          note: "White builds a classic central pawn duo while gaining tempo against Black's bishop.",
        },
        guided: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6"]),
          prompt:
            "White to move. Your kingside is developed—choose the principled move that connects your rook and safeguards the king.",
          best: "O-O",
          hints: [
            "Don't panic about the e4 pawn—tactics protect it on the open e-file.",
            "Bring your king to safety and prepare Re1.",
            "Castle kingside.",
          ],
          explanation:
            "O-O is the main principled move of the Ruy Lopez: it secures the king and prepares Re1 with strong central play.",
          commonMistakes: [
            {
              san: "Nxe5",
              why: "Taking e5 immediately drops the knight to Nxe5.",
            },
          ],
        },
        independent: {
          fen: fromMoves(["e4", "e5", "Nf3", "f6"]),
          prompt:
            "Black weakened the king with f6 instead of developing! Punish this opening mistake immediately.",
          best: "Nxe5",
          hints: [
            "The f6 pawn leaves the e8–h5 diagonal wide open.",
            "Calculate what happens if Black captures your knight on e5—Qh5+ follows!",
            "Capture on e5 with your knight.",
          ],
          explanation:
            "Nxe5! punishes f6 immediately: if fxe5, Qh5+ wins the e5 pawn and rook or forces a crushing king hunt.",
          commonMistakes: [
            {
              san: "Ng1",
              why: "Retreating a developed knight wastes time and lets Black recover from f6.",
            },
          ],
        },
        transfer: {
          fen: fromMoves(["e4", "e5", "Nf3", "Nc6", "Bc4", "Nd4"]),
          prompt:
            "White to move. Black moved the same knight twice and offered the e5 pawn as a trap! Find the cleanest response.",
          best: "Nxd4",
          hints: [
            "Beware of grabbing e5—check what Qg5 would do to your g2 pawn and knight.",
            "Simply eliminate Black's active knight in the center.",
            "Capture on d4 with your knight.",
          ],
          explanation:
            "Nxd4 refutes the trap cleanly, leaving White ahead in development with a better structure after exd4.",
          commonMistakes: [
            {
              san: "Nxe5",
              why: "Falling for the trap allows Qg5!, attacking both g2 and the knight on e5.",
            },
          ],
        },
      },
      {
        id: "E2",
        module: "E",
        title: "Punishing Early Queen Raids",
        objective:
          "Defend cleanly without panicking and develop your own pieces with tempo against an early queen sortie.",
        explanation:
          "Bringing the queen out on moves 2–4 exposes it to attacks from minor pieces. Defend concrete threats first, then develop while chasing the queen.",
        demo: {
          fen: fromMoves(["e4", "e5", "Qh5", "Nc6", "Bc4", "g6", "Qf3", "Nf6"]),
          moves: ["Ne2", "Bg7"],
          note: "Black defended e5 and f7 calmly while developing knights and bishop—already standing completely comfortable.",
        },
        guided: {
          fen: fromMoves(["e4", "e5", "Qh5"]),
          prompt:
            "Black to move. White brought the queen out early attacking e5—defend e5 while developing a piece.",
          best: "Nc6",
          hints: [
            "Check what White's queen is attacking before chasing it.",
            "Pushing g6 right now would drop the e5 pawn with check!",
            "Defend e5 with your queenside knight.",
          ],
          explanation:
            "Nc6 protects e5 calmly and prepares to kick the queen safely with g6 or Nf6 next.",
          commonMistakes: [
            {
              san: "g6",
              why: "Kicking the queen immediately drops e5 with check (Qxe5+), forking your king and h8-rook!",
            },
          ],
        },
        independent: {
          fen: fromMoves([
            "e4",
            "e5",
            "Qh5",
            "Nc6",
            "Bc4",
            "g6",
            "Qf3",
            "Nf6",
            "Qb3",
          ]),
          prompt:
            "Black to move. White moved the queen three times to target f7! Counterattack with tempo.",
          best: "Nd4",
          hints: [
            "Look for an active knight jump that attacks White's queen and threatens c2.",
            "Your knight on c6 can leap right into the center.",
            "Check the d4 square.",
          ],
          explanation:
            "Nd4 attacks the b3-queen and threatens Nxc2+, seizing the initiative against White's premature queen raid.",
          commonMistakes: [
            {
              san: "b6",
              why: "Ignoring the attack on f7 allows Bxf7+ with a winning assault on Black's king.",
            },
          ],
        },
        transfer: {
          fen: fromMoves(["e4", "d5", "exd5", "Qxd5"]),
          prompt:
            "White to move. Black brought the queen to the center on move two—develop a piece with immediate tempo!",
          best: "Nc3",
          hints: [
            "Develop a minor piece toward the center while attacking Black's queen.",
            "Force the queen to move a second time on move three.",
            "Look at your queenside knight.",
          ],
          explanation:
            "Nc3 develops smoothly while forcing Black's queen to spend another tempo retreating.",
          commonMistakes: [
            {
              san: "Bb5+",
              why: "Checking on b5 drops the bishop immediately to Qxb5.",
            },
          ],
        },
      },
      {
        id: "E3",
        module: "E",
        title: "Connecting Opening to Middlegame",
        objective:
          "Complete minor-piece development, castle, and bring rooks toward central files to launch middlegame plans.",
        explanation:
          "The opening ends when your minor pieces are developed, your king is safe, and your rooks are connected. Avoid premature sacrifices before your pieces are ready.",
        demo: {
          fen: fromMoves([
            "d4",
            "d5",
            "c4",
            "e6",
            "Nc3",
            "Nf6",
            "Nf3",
            "Be7",
            "Bg5",
            "O-O",
            "e3",
            "Nbd7",
          ]),
          moves: ["Rc1", "c6", "Bd3"],
          note: "White completes development, places the rook on the semi-open c-file, and aims the bishop toward the kingside.",
        },
        guided: {
          fen: fromMoves([
            "e4",
            "e5",
            "Nf3",
            "Nc6",
            "Bc4",
            "Bc5",
            "c3",
            "Nf6",
            "d4",
            "exd4",
            "cxd4",
            "Bb4+",
          ]),
          prompt:
            "White to move. Block the check with a developing move so you keep your castling rights and center intact.",
          best: "Bd2",
          hints: [
            "Keep your right to castle and don't leave the d4 pawn undefended.",
            "Interpose a queenside minor piece to answer the check.",
            "Look at your dark-squared bishop or queenside knight.",
          ],
          explanation:
            "Bd2 (or Nc3) answers the check while developing a piece and protecting the center.",
          commonMistakes: [
            {
              san: "Nfd2",
              why: "Retreating the f3-knight removes a defender of d4 and allows Black to capture Nxd4!",
            },
          ],
        },
        independent: {
          fen: fromMoves([
            "d4",
            "Nf6",
            "c4",
            "e6",
            "Nc3",
            "Bb4",
            "e3",
            "O-O",
            "Bd3",
            "d5",
            "Nf3",
            "c5",
          ]),
          prompt:
            "White to move. Both sides are ready for the middlegame—complete your king safety cleanly.",
          best: "O-O",
          hints: [
            "Your kingside is fully developed while Black's king is already castled.",
            "Bring your king to safety and connect your rooks before opening the center.",
            "Castle kingside.",
          ],
          explanation:
            "O-O finishes development and connects White's rooks for the upcoming central battle.",
          commonMistakes: [
            {
              san: "Bxh7+",
              why: "Sacrificing the bishop on h7 has no follow-up and simply loses a piece after Kxh7.",
            },
          ],
        },
        transfer: {
          fen: fromMoves([
            "e4",
            "e5",
            "Nf3",
            "Nc6",
            "Bc4",
            "Bc5",
            "O-O",
            "Nf6",
            "d3",
            "d6",
            "c3",
            "O-O",
          ]),
          prompt:
            "White to move. Both kings are castled—choose a sound connecting move that prepares central or queenside development.",
          best: "Re1",
          hints: [
            "Avoid unsound sacrifices on f7 now that Black's king is safe.",
            "Improve a back-rank piece (rook or knight) or give your bishop a safe retreat.",
            "Look at your f1-rook, b1-knight, or c4-bishop.",
          ],
          explanation:
            "Re1 (or Nbd2 / Bb3 / h3) reinforces e4 and connects White's pieces smoothly into the middlegame.",
          commonMistakes: [
            {
              san: "Bxf7+",
              why: "Taking on f7 trades a bishop for a pawn and opens the f-file for Black's rook after Rxf7.",
            },
          ],
        },
      },
    ],
  },
  // =========================================================================
  // MODULE F: Positional Chess
  // =========================================================================
  {
    code: "F",
    id: "module-f",
    title: "Positional Chess",
    lessons: [
      {
        id: "F1",
        title: "Outposts & Strong Squares",
        objective:
          "Occupy and anchor permanent squares that enemy pawns can no longer attack—especially for your knights.",
        explanation:
          "An outpost is a central or advanced square (usually on the 4th–6th rank) that no enemy pawn can chase away. A knight anchored on an outpost radiates pressure across the board and often outweighs a passive bishop.",
        demo: {
          fen: "r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9",
          moves: ["Ne5", "Nxe5", "dxe5", "Nd7", "f4"],
          note: "Planting the knight on the e5 outpost forces Black to concede a strong central wedge and kingside attacking space.",
        },
        guided: {
          fen: "r4rk1/ppq1bppp/3p4/4p3/4P3/2N2P2/PPP3PP/R1BQR1K1 w - - 0 14",
          prompt:
            "White to move. Black's c-pawn is gone, leaving a permanent hole on d5. Plant your knight on the outpost with tempo.",
          best: "Nd5",
          hints: [
            "Look at the central square right in front of Black's d6-pawn.",
            "No Black pawn can attack that square—and jumping there hits both Black's queen and bishop.",
            "Leap your queenside knight into the center.",
          ],
          explanation:
            "Nd5 seizes an unassailable outpost while forking the queen on c7 and the bishop on e7.",
          commonMistakes: [
            {
              san: "Na4",
              why: "A knight on the rim gives up the dominant d5 hole and lets Black seize the initiative.",
            },
          ],
        },
        independent: {
          fen: "r2q1rk1/pp2bppp/3p1n2/4p1B1/4P3/2N5/PPP2PPP/R2QR1K1 w - - 0 13",
          prompt:
            "White to move. Eliminate the key defender of the d5 outpost before jumping in.",
          best: "Bxf6",
          hints: [
            "You want to occupy the d5 hole permanently, but one Black minor piece still guards it.",
            "Trading your dark-squared bishop removes that defender for good.",
            "Capture the knight on f6 first.",
          ],
          explanation:
            "Bxf6 removes the only Black knight guarding d5, preparing Nd5 with lasting positional control.",
          commonMistakes: [
            {
              san: "Nd5",
              why: "Jumping into d5 prematurely allows ...Nxd5, simultaneously trading knights and leaving your g5-bishop hanging!",
            },
          ],
        },
        transfer: {
          fen: "r4rk1/pp3ppp/2np1n2/4p3/2B1P3/P1P2N2/1P3PPP/R1BQR1K1 b - - 0 13",
          prompt:
            "Black to move. Fight for key queenside squares by harassing White's active light-squared bishop.",
          best: "Na5",
          hints: [
            "Notice White's active light-squared bishop on c4 and the squares around it.",
            "Attacking that bishop with tempo lets you fight for light-square control.",
            "Move your c6-knight to harass the bishop.",
          ],
          explanation:
            "Na5 gains time on the c4-bishop and contests the light squares while keeping Black's structure solid.",
          commonMistakes: [
            {
              san: "Nxe4",
              why: "Grabbing the e4-pawn runs straight into Rxe4 and loses a piece when d5 does not recover it cleanly.",
            },
          ],
        },
      },
      {
        id: "F2",
        title: "Pawn Structure & Weak Pawns",
        objective:
          "Blockade isolated pawns, keep your own pawn chains intact, and harvest backward pawns on open files.",
        explanation:
          "Pawns cannot move backward. When an opponent has an isolated or backward pawn on a half-open file, blockade the square directly in front of it so it stays immobile—then attack it repeatedly.",
        demo: {
          fen: "r2q1rk1/pp2bppp/2n1pn2/3p4/3P4/2N2NP1/PP2PPBP/R1BQ1RK1 w - - 0 10",
          moves: ["Ne5", "Nxe5", "dxe5", "Nd7", "Bf4"],
          note: "Healthy pawn chains restrict enemy pieces while isolated or backward pawns become long-term targets.",
        },
        guided: {
          fen: "2r2rk1/pp2bppp/4pn2/3p4/8/2N1PN2/PP3PPP/2RR2K1 w - - 0 15",
          prompt:
            "White to move. Black has an isolated pawn on d5. Place your knight on the ideal blockading square directly in front of it.",
          best: "Nd4",
          hints: [
            "The best blockader for an isolated pawn is a knight right in front of it.",
            "Stopping Black from ever pushing d4 locks the weakness in place.",
            "Hop your kingside knight to the fourth-rank central square.",
          ],
          explanation:
            "Nd4 blockades the isolated d5-pawn cleanly, preventing ...d4 and activating White's pieces around the fixed target.",
          commonMistakes: [
            {
              san: "Nxd5",
              why: "Capturing on d5 immediately loses a full piece to ...Nxd5 or ...exd5.",
            },
          ],
        },
        independent: {
          fen: "r1bqk2r/pp2bppp/4pn2/3p4/3P4/2n2N2/PP2BPPP/R1BQ1RK1 w kq - 0 10",
          prompt:
            "White to move. Black just captured on c3. Recapture toward the center to keep a healthy pawn chain.",
          best: "bxc3",
          hints: [
            "Black's knight sits on c3 attacking both your queen and your e2-bishop.",
            "Recapturing with a pawn pulls material toward the center and strengthens d4.",
            "Take the knight with your b-pawn.",
          ],
          explanation:
            "bxc3 keeps White's pawn structure connected toward the center and reinforces the d4-square.",
          commonMistakes: [
            {
              san: "Qd3",
              why: "Moving the queen without capturing the knight lets Black play ...Nxe2+ and win a full piece!",
            },
          ],
        },
        transfer: {
          fen: "2r2rk1/pp3ppp/3p1n2/4p3/4P3/2N2P2/PPP3PP/2KR3R w - - 0 16",
          prompt:
            "White to move. Black's backward d6-pawn sits undefended on the half-open d-file. Punish the structural weakness!",
          best: "Rxd6",
          hints: [
            "Look directly down the d-file at Black's backward pawn.",
            "Count the defenders on d6—Black forgot to protect it!",
            "Capture the backward pawn with your rook.",
          ],
          explanation:
            "Rxd6 harvests the backward d6-pawn cleanly and plants White's rook actively in Black's camp.",
          commonMistakes: [
            {
              san: "Rd2",
              why: "Slowly preparing to double lets Black defend d6 with ...Rfd8 and escape the structural punishment.",
            },
          ],
        },
      },
      {
        id: "F3",
        title: "Good vs Bad Bishops & Open Files",
        objective:
          "Seize open files with rooks, invade the 7th rank, and use active bishops on open diagonals.",
        explanation:
          "A bishop blocked by its own central pawns is a 'bad bishop'. Meanwhile, rooks need open files to shine—controlling the only open file often lets your rook invade the 7th rank and harvest enemy pawns.",
        demo: {
          fen: "2r2rk1/pp1b1ppp/3ppn2/8/4P3/1PN2P2/P1P3PP/2KR1B1R w - - 0 15",
          moves: ["Kb2", "Rfd8", "Rxd6", "Bc6", "Rxd8+", "Rxd8"],
          note: "An active rook on an open file targets enemy weaknesses and forces concessions.",
        },
        guided: {
          fen: "5rk1/pp2bppp/8/4p3/4P3/5P2/PPP1B1PP/3R2K1 w - - 0 22",
          prompt:
            "White to move. You control the only open file—invade the 7th rank to hit Black's bishop and b7-pawn at once!",
          best: "Rd7",
          hints: [
            "An open file is only the highway; the destination is the 7th rank.",
            "Invading the 7th rank creates a double attack against Black's bishop and queenside pawn.",
            "Push your rook deep down the d-file.",
          ],
          explanation:
            "Rd7 seizes the 7th rank with a double attack on e7 and b7, winning material or crippling Black's pieces.",
          commonMistakes: [
            {
              san: "a4",
              why: "Pushing flank pawns wastes time and lets Black contest the open d-file with ...Rd8!",
            },
          ],
        },
        independent: {
          fen: "2r3k1/pp3ppp/4p3/3pP3/3P4/1P6/P1B2PPP/2R3K1 w - - 0 22",
          prompt:
            "White to move. Your pawns sit on dark squares, making your c2-bishop a 'good bishop'—combine it with the open c-file!",
          best: "Bxh7+",
          hints: [
            "Look at your c1-rook lining up directly against Black's rook on the open c-file.",
            "Your good light-squared bishop can clear the file with a forcing check!",
            "Capture on h7 with check to win Black's rook on c8.",
          ],
          explanation:
            "Bxh7+! Kxh7 Rxc8 combines the active light-squared bishop with the open c-file to win a full rook!",
          commonMistakes: [
            {
              san: "Kf1",
              why: "Playing quietly misses the crushing discovered attack along the open c-file.",
            },
          ],
        },
        transfer: {
          fen: "2r3k1/pp2np1p/4p1p1/3pP3/3P4/1P3P2/P3B1PP/3R2K1 b - - 0 23",
          prompt:
            "Black to move. You control the open c-file—invade White's 2nd rank to attack both pawns and pieces!",
          best: "Rc2",
          hints: [
            "Drive your rook down the open c-file into White's camp.",
            "Invading the 2nd rank forks White's bishop and queenside pawn.",
            "Drop your rook onto the c2-square.",
          ],
          explanation:
            "Rc2 invades the 2nd rank along the open c-file, attacking both the e2-bishop and the a2-pawn.",
          commonMistakes: [
            {
              san: "Kf8",
              why: "Slow king moves give White time to cover the 2nd rank and neutralize your open-file advantage.",
            },
          ],
        },
      },
    ],
  },
  // =========================================================================
  // MODULE G: Middlegame Planning
  // =========================================================================
  {
    code: "G",
    id: "module-g",
    title: "Middlegame Planning",
    lessons: [
      {
        id: "G1",
        title: "Improving Your Worst Piece",
        objective:
          "Identify your least active piece in quiet middlegames and reroute it to a central square or open file.",
        explanation:
          "When no immediate tactic exists, ask one simple question: 'Which of my pieces is doing the least?' Improving your worst-placed piece—an idle rook or a knight on the rim—steadily builds an overwhelming advantage.",
        demo: {
          fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7",
          moves: ["Nbd2", "a6", "Bb3", "Ba7", "Re1", "h6", "Nf1"],
          note: "Classic Ruy/Italian knight maneuver: Nb1 -> d2 -> f1 -> g3 turns a sleeping piece into a kingside attacker.",
        },
        guided: {
          fen: "r2q1rk1/ppp1bppp/2np1n2/4p3/2B1P3/2NP1N2/PPP2PPP/R2Q1RK1 w - - 0 9",
          prompt:
            "White to move. Preserve your strong bishop or improve a back-rank piece—avoid unsound sacrifices.",
          best: "a3",
          hints: [
            "Look at your active bishop on c4 and check if Black threatens ...Na5 to trade it off.",
            "Preserve your strong light-squared bishop or bring a rook into the game.",
            "Create a safe retreat square on a2 for the bishop.",
          ],
          explanation:
            "a3 (or Re1 / h3) preserves White's strong c4-bishop against ...Na5 and prepares smooth middlegame play.",
          commonMistakes: [
            {
              san: "Bxf7+",
              why: "Sacrificing the bishop on f7 without follow-up simply loses a piece after ...Rxf7.",
            },
          ],
        },
        independent: {
          fen: "r2q1rk1/pp2bppp/3p1n2/n3p3/4P3/2NP1N2/PPP1BPPP/R1BQ1RK1 b - - 0 10",
          prompt:
            "Black to move. Your knight on a5 is stuck on the rim with no targets. Reroute it back toward the center.",
          best: "Nc6",
          hints: [
            "Which Black piece is stranded on the edge of the board?",
            "Bring that rim piece back to an active central square where it controls d4.",
            "Return the a5-knight to c6.",
          ],
          explanation:
            "Nc6 brings Black's worst piece back into the game, fighting for d4 and opening the a-file.",
          commonMistakes: [
            {
              san: "Nb3",
              why: "Jumping into b3 simply hangs the knight to axb3.",
            },
          ],
        },
        transfer: {
          fen: "r4rk1/pp2bppp/2np1q2/4p3/4P3/2NPBN2/PPP2PPP/R2Q1RK1 b - - 0 11",
          prompt:
            "Black to move. Your a8-rook is the last piece still sitting on its starting square. Activate it onto a central file.",
          best: "Rad8",
          hints: [
            "Scan your back rank for the piece that hasn't moved yet.",
            "Place it on a central file to support your d-pawn and prepare ...d5.",
            "Slide your queenside rook to the center.",
          ],
          explanation:
            "Rad8 (or Rfd8 / Rac8) brings the last idle rook into the center and completes Black's coordination.",
          commonMistakes: [
            {
              san: "Qxf3",
              why: "Sacrificing the queen for a knight has no follow-up and loses decisively after Qxf3.",
            },
          ],
        },
      },
      {
        id: "G2",
        title: "Timely Pawn Breaks",
        objective:
          "Use central pawn breaks (c4, d5, e5, c5) to open lines when your pieces are better mobilized.",
        explanation:
          "Closed positions stay stuck until a pawn break cracks them open. When you lead in development or the enemy king is still in the center, strike with a central pawn break to open files for your rooks and bishops.",
        demo: {
          fen: "rnbqkb1r/pp3ppp/2p1pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq - 0 5",
          moves: ["c5", "cxd5", "exd5", "Bg5", "Be7"],
          note: "The ...c5 pawn break immediately challenges White's d4-center and frees Black's pieces.",
        },
        guided: {
          fen: "r1bqk2r/ppp2ppp/2n2n2/3pp3/1b2P3/2NB1N2/PPPP1PPP/R1BQK2R w KQkq - 0 6",
          prompt:
            "White to move. Challenge Black's central e5-pawn right away with a sharp central capture before Black forks your minor pieces.",
          best: "exd5",
          hints: [
            "Black's king is still uncastled and the center is under tension.",
            "Open the central e-file and eliminate Black's ...dxe4 fork threat at the same time.",
            "Capture in the center with your e-pawn.",
          ],
          explanation:
            "exd5 opens the e-file while Black's king is still on e8, keeping White active and preventing ...dxe4.",
          commonMistakes: [
            {
              san: "a3",
              why: "Pushing a3 ignores the center—Black plays ...Bxc3 dxc3 dxe4, forking your bishop on d3 and knight on f3!",
            },
          ],
        },
        independent: {
          fen: "r1bqk2r/pp2bppp/2n1pn2/2pp4/3PP3/2P2N2/PP3PPP/R1BQKB1R w KQkq - 0 6",
          prompt:
            "White to move. Black just struck with ...c5 and attacks e4—resolve the central tension cleanly!",
          best: "exd5",
          hints: [
            "Notice your e4-pawn is attacked by Black's d5-pawn and has no pawn defending it.",
            "Opening or advancing the center resolves the tension and keeps your pieces coordinated.",
            "Capture on d5 (or push e5) with your e-pawn.",
          ],
          explanation:
            "exd5 (or e5) resolves the central tension cleanly without dropping the e4-pawn.",
          commonMistakes: [
            {
              san: "Bd3",
              why: "Developing passively to d3 ignores the threat to e4—Black plays ...dxe4, forking your bishop and knight!",
            },
          ],
        },
        transfer: {
          fen: "r1bq1rk1/pppnbppp/4pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 b - - 0 9",
          prompt:
            "Black to move. Your pieces are developed and your king is castled—strike at White's d4-center with a thematic pawn break.",
          best: "c5",
          hints: [
            "Without a pawn break, Black stays cramped behind the d5-pawn.",
            "Challenge White's d4-pawn with a flanking central pawn.",
            "Push the c-pawn two squares.",
          ],
          explanation:
            "c5 challenges White's central control and opens diagonals for Black's pieces.",
          commonMistakes: [
            {
              san: "Ne4",
              why: "Jumping to e4 right away allows Bxe4 dxe4 Nxe4, simply dropping a pawn.",
            },
          ],
        },
      },
      {
        id: "G3",
        title: "Prophylaxis & Simplifying Ahead",
        objective:
          "Stop the opponent's threat before pushing your own plan, and trade queens/pieces when ahead in material.",
        explanation:
          "Before moving, ask: 'What is my opponent threatening if it were their turn again?' Stopping their counterplay (prophylaxis) and trading off attacking pieces when you are ahead in material turns messy positions into effortless wins.",
        demo: {
          fen: "6k1/5ppp/8/8/3q4/3Q4/5PPP/3N2K1 w - - 0 30",
          moves: ["Qxd4", "Kf8", "Kf1", "Ke7", "Ke2"],
          note: "Ahead a full knight, trading queens eliminates every chance of perpetual check or tactical swindles.",
        },
        guided: {
          fen: "5rk1/5ppp/8/8/3q4/2NQ4/5PPP/6K1 w - - 0 28",
          prompt:
            "White to move. You are up a full knight, and Black's queen eyes your back rank. Simplify cleanly!",
          best: "Qxd4",
          hints: [
            "When you are ahead a full piece, keeping queens on only helps the defender.",
            "Look for a clean trade that removes Black's most dangerous attacker.",
            "Trade queens in the center.",
          ],
          explanation:
            "Qxd4 removes Black's queen, stops all counterplay, and leaves White an effortless extra-piece endgame.",
          commonMistakes: [
            {
              san: "Qa6",
              why: "Leaving queens on allows ...Qxc3, winning your knight for free!",
            },
          ],
        },
        independent: {
          fen: "4r1k1/5ppp/8/8/8/5N2/5PPP/4R1K1 w - - 0 28",
          prompt:
            "White to move. You are up a full knight, and Black's rook threatens back-rank tricks. Simplify cleanly.",
          best: "Rxe8+",
          hints: [
            "You are already a full piece ahead—don't leave Black's last rook active.",
            "Force a rook trade with check to enter a trivial king-and-knight endgame.",
            "Capture the rook on the back rank.",
          ],
          explanation:
            "Rxe8+ forces the rooks off the board and leaves White a completely winning extra-knight endgame.",
          commonMistakes: [
            {
              san: "Nd4",
              why: "Moving the knight without guarding the back rank allows ...Rxe1#—instant checkmate!",
            },
          ],
        },
        transfer: {
          fen: "3r2k1/5ppp/8/8/4b3/5P2/4R1PP/6K1 b - - 0 29",
          prompt:
            "Black to move. You are up a clean bishop, and White just attacked it with f3. Save the bishop cleanly!",
          best: "Bd3",
          hints: [
            "Your bishop is under attack—check safe retreats that also keep your pieces active.",
            "Retreating your bishop to an active square attacks White's rook and keeps full control.",
            "Step the bishop toward White's rook on the third rank.",
          ],
          explanation:
            "Bd3 (or Bc6 / Bf5 / Bb1) saves the extra bishop with tempo or control, keeping Black completely winning.",
          commonMistakes: [
            {
              san: "f5",
              why: "Trying to defend the bishop with a pawn allows fxe4 and simply drops your extra piece!",
            },
          ],
        },
      },
    ],
  },
  // =========================================================================
  // MODULE H: Calculation
  // =========================================================================
  {
    code: "H",
    id: "module-h",
    title: "Calculation",
    lessons: [
      {
        id: "H1",
        title: "Checks, Captures & Threats (CCT)",
        objective:
          "Always calculate forcing moves in strict order—Checks, then Captures, then Threats—before quiet moves.",
        explanation:
          "Forcing moves restrict your opponent's legal replies, making deep calculation much easier. Scan all checks first, then all captures, then direct threats so you never miss a tactical knockout.",
        demo: {
          fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
          moves: ["Nxe5", "Nxe5", "d4", "Bd6", "dxe5", "Bxe5"],
          note: "Checking forcing captures first uncovers tactical motifs like the center fork trick.",
        },
        guided: {
          fen: "r1b2rk1/ppp2ppp/2n5/3q4/8/3B1N2/PPP2PPP/R2Q1RK1 w - - 0 12",
          prompt:
            "White to move. Scan Checks first! One forcing check clears the d-file for a discovered attack on Black's queen.",
          best: "Bxh7+",
          hints: [
            "Start with Checks: your d3-bishop can capture a pawn next to Black's king with check.",
            "Notice that your queen on d1 lines up directly with Black's queen on d5 once the bishop moves.",
            "Deliver a discovered-attack check on the h7-pawn.",
          ],
          explanation:
            "Bxh7+! forces ...Kxh7 and leaves Black's queen undefended to Qxd5.",
          commonMistakes: [
            {
              san: "Be4",
              why: "Attacking the queen without check lets Black play ...Qxd1 and trade queens, missing the winning discovered check!",
            },
          ],
        },
        independent: {
          fen: "r3k2r/ppp2ppp/2n1b3/3q4/3P4/2N5/PPP2PPP/R2QR1K1 w kq - 0 13",
          prompt:
            "White to move. Check your forcing Captures—one capture wins material because Black's defender is pinned.",
          best: "Nxd5",
          hints: [
            "Black's queen on d5 is only guarded by one piece—and that piece is pinned to the king!",
            "Look along the e-file from your e1-rook to Black's e8-king.",
            "Capture the queen on d5 with your knight.",
          ],
          explanation:
            "Nxd5! wins the queen outright because the e6-bishop is pinned to Black's king on e8 by the e1-rook.",
          commonMistakes: [
            {
              san: "Re5",
              why: "Attacking the queen quietly lets Black capture Nxe5 and escape the pin with extra material.",
            },
          ],
        },
        transfer: {
          fen: "r2q1rk1/ppp2ppp/2n5/3p4/3P4/2PB1N2/PP3PPP/R2Q1RK1 b - - 0 12",
          prompt:
            "Black to move. Scan Checks, Captures, and Threats—there is no free capture, so choose a solid active move instead of a reckless blunder.",
          best: "Re8",
          hints: [
            "Verify whether any sacrifice works before playing it—none of White's pieces are hanging.",
            "When no forcing tactic wins, claim the open central file cleanly.",
            "Bring your f8-rook to the e-file.",
          ],
          explanation:
            "Re8 (or Qf6 / Qd6) claims the open e-file cleanly after confirming no forcing tactic exists.",
          commonMistakes: [
            {
              san: "Nxd4",
              why: "Grabbing the d4-pawn without counting defenders simply loses a full knight to cxd4 or Nxd4.",
            },
          ],
        },
      },
      {
        id: "H2",
        title: "Candidate Moves & Comparison",
        objective:
          "Identify 2–3 plausible candidate moves and compare the opponent's best reply to each before deciding.",
        explanation:
          "Strong calculators rarely grab the first move that looks good. List two or three candidate moves, check the opponent's sharpest reply against each, and pick the one with no hidden flaw.",
        demo: {
          fen: "3r2k1/pp3ppp/8/3n4/8/2N5/PP3PPP/3R2K1 w - - 0 22",
          moves: ["Rxd5", "Rxd5", "Nxd5"],
          note: "Comparing captures carefully ensures you keep maximum control without allowing counterplay.",
        },
        guided: {
          fen: "3r2k1/ppp2ppp/8/3b4/8/2N5/PPP2PPP/3R2K1 w - - 0 20",
          prompt:
            "White to move. Both your knight and rook can capture on d5—compare Black's reply to each and choose the winning capture!",
          best: "Nxd5",
          hints: [
            "Compare Black's reply after capturing with your knight versus capturing with your rook.",
            "Capturing with the knight keeps your rook pinning the d-file while threatening a royal fork on e7.",
            "Take the pinned bishop on d5 with your knight.",
          ],
          explanation:
            "Nxd5! keeps White's d1-rook active (threatening Ne7+ winning the rook too!), whereas quiet moves let Black escape.",
          commonMistakes: [
            {
              san: "Kf1",
              why: "Playing passively lets Black retreat the pinned bishop and escape completely.",
            },
          ],
        },
        independent: {
          fen: "2r3k1/5ppp/8/3n4/8/5N2/4QPPP/2R3K1 w - - 0 26",
          prompt:
            "White to move. Black's rook on c8 is undefended—compare capturing it right away versus forcing queen checks!",
          best: "Rxc8+",
          hints: [
            "Check both candidate moves: is Black's rook on c8 actually guarded?",
            "Capturing with check solves your own back-rank issue at the same time!",
            "Take the rook on the c-file.",
          ],
          explanation:
            "Rxc8+ wins a full rook with check, leaving Black zero time for back-rank counterplay.",
          commonMistakes: [
            {
              san: "Qe8+",
              why: "Throwing the queen to e8 just hands it away for free to ...Rxe8!",
            },
          ],
        },
        transfer: {
          fen: "2r3k1/pp3ppp/4r3/3q4/3P4/3B4/PP3PPP/2R1R1K1 b - - 0 20",
          prompt:
            "Black to move. Compare grabbing the a2-pawn versus trading on c1—watch out for White's back-rank threat!",
          best: "Rxc1",
          hints: [
            "Look at White's rooks on c1 and e1 before grabbing any pawn.",
            "Trading a pair of rooks neutralizes White's pressure along the c-file cleanly.",
            "Capture the rook on c1.",
          ],
          explanation:
            "Rxc1 keeps Black completely safe after Rxc1, whereas grabbing the a2-pawn walks straight into Rxc8+!",
          commonMistakes: [
            {
              san: "Qxa2",
              why: "Being greedy on a2 leaves the c8-rook undefended and walks into Rxc8+ checkmate!",
            },
          ],
        },
      },
      {
        id: "H3",
        title: "Zwischenzug (In-Between Moves)",
        objective:
          "Before automatically recapturing, check for a stronger in-between check or threat that wins extra material.",
        explanation:
          "A Zwischenzug ('in-between move') interrupts an expected recapture sequence with a forcing check or bigger threat. Always pause before making an 'automatic' recapture!",
        demo: {
          fen: "r2qk2r/ppp2ppp/2n5/3np3/2B5/5N2/PPP2PPP/R1BQ1RK1 w kq - 0 10",
          moves: ["Bxd5", "Qxd5", "Qxd5"],
          note: "Never recapture on autopilot—always check whether an intermediate check or capture wins more.",
        },
        guided: {
          fen: "3r2k1/ppp2pp1/7p/8/3q4/7P/PPP2PP1/3QR1K1 w - - 0 21",
          prompt:
            "White to move. Black just captured on d4 with the queen. Don't recapture on autopilot—find the winning in-between check!",
          best: "Re8+",
          hints: [
            "Before recapturing the queen on d4, look at Black's back rank!",
            "An in-between rook check deflects Black's rook away from defending the queen.",
            "Give check on the eighth rank with your rook.",
          ],
          explanation:
            "Re8+! forces ...Rxe8, leaving Black's queen on d4 completely undefended so Qxd4 wins a queen for a rook!",
          commonMistakes: [
            {
              san: "Qxd4",
              why: "Recapturing automatically trades queens evenly after ...Rxd4 and misses winning Black's queen!",
            },
          ],
        },
        independent: {
          fen: "r4rk1/ppp2ppp/8/3b4/3Q4/8/PPP2PPP/R3R1K1 w - - 0 18",
          prompt:
            "White to move. Verify before playing a flashy in-between move—is Black's back rank truly undefended, or is the bishop the clean win?",
          best: "Qxd5",
          hints: [
            "Count the attackers and defenders on d5 and check whether Black's f8-rook is already protected.",
            "Black's a8-rook guards f8, so capturing the undefended bishop is the clean win.",
            "Capture the loose bishop in the center.",
          ],
          explanation:
            "Qxd5 wins a full bishop cleanly because a8 defends f8 (so Re8 would blunder the rook—always verify before playing a Zwischenzug!).",
          commonMistakes: [
            {
              san: "Re8",
              why: "Playing Re8 without checking defenders allows ...Raxe8, dropping your rook immediately!",
            },
          ],
        },
        transfer: {
          fen: "4r1k1/ppp2ppp/8/8/3Q4/8/PPP2PPP/3rR1K1 b - - 0 22",
          prompt:
            "Black to move. White's queen sits on d4, but look at White's back rank—play the decisive in-between check!",
          best: "Rdxe1#",
          hints: [
            "Notice White's king has no luft on g1.",
            "Capturing White's rook on e1 comes with check—it delivers immediate checkmate!",
            "Take the rook on e1 with either rook.",
          ],
          explanation:
            "Rdxe1# (or Rexe1#) delivers immediate back-rank checkmate instead of walking into Rxe8# after ...Rxd4.",
          commonMistakes: [
            {
              san: "Rxd4",
              why: "Grabbing the queen first allows White to answer with Rxe8#—checkmating you on the back rank!",
            },
          ],
        },
      },
    ],
  },
  // =========================================================================
  // MODULE I: Endgame Mastery
  // =========================================================================
  {
    code: "I",
    id: "module-i",
    title: "Endgame Mastery",
    lessons: [
      {
        id: "I1",
        title: "Opposition & Key Squares",
        objective:
          "Lead with your king onto key squares in front of your pawn, and use direct opposition to win or hold draws.",
        explanation:
          "In King + Pawn vs King endgames, pushing the pawn prematurely lets the defending king blockade and force stalemate. Keep your king in front of the pawn and use opposition—facing the enemy king two squares away—to force them aside.",
        demo: {
          fen: "8/4k3/8/4K3/4P3/8/8/8 w - - 0 1",
          moves: ["Kd5", "Kd7", "e5", "Ke7", "e6", "Ke8", "Kd6"],
          note: "Outflanking with the king before pushing the pawn guarantees control of the promotion path.",
        },
        guided: {
          fen: "8/3k4/8/4K3/3P4/8/8/8 w - - 0 1",
          prompt:
            "White to move. Keep your king in front of the d-pawn to seize the key squares—don't push the pawn prematurely!",
          best: "Kd5",
          hints: [
            "Pushing the pawn immediately lets Black's king step in front and hold a draw.",
            "Step your king directly in front of your own pawn to seize the key squares.",
            "Move your king onto the d-file on the 5th rank.",
          ],
          explanation:
            "Kd5 keeps the king leading the pawn and wins cleanly; d5? allows ...Ke7 with a theoretical draw.",
          commonMistakes: [
            {
              san: "d5",
              why: "Pushing the pawn too early lets Black play ...Ke7 and hold the draw by opposition!",
            },
          ],
        },
        independent: {
          fen: "8/3k4/8/3PK3/8/8/8/8 b - - 0 1",
          prompt:
            "Black to move. White threatens Ke6 to win. Step directly in front of White's king to seize direct opposition and hold the draw!",
          best: "Ke7",
          hints: [
            "To hold K+P vs K, face the enemy king with exactly one square between you.",
            "If you step to the side, White's king marches to e6 and escorts the pawn home.",
            "Step your king directly opposite White's king on the e-file.",
          ],
          explanation:
            "Ke7! takes direct opposition and secures the draw after d6+ Kd7 Kd5 Kd8.",
          commonMistakes: [
            {
              san: "Kc7",
              why: "Stepping away from the e-file allows Ke6, letting White control the key squares and promote.",
            },
          ],
        },
        transfer: {
          fen: "8/2k5/8/3K4/2P5/8/8/8 w - - 0 1",
          prompt:
            "White to move. Keep your king in front of the c-pawn to guarantee promotion instead of pushing prematurely.",
          best: "Kc5",
          hints: [
            "Just like the center pawn, pushing your pawn onto the 5th rank too early throws away the win.",
            "Step your king onto the c-file ahead of the pawn to seize the key squares.",
            "Move your king to the c5-square.",
          ],
          explanation:
            "Kc5 keeps the king leading the pawn and forces Black's king back into a lost position.",
          commonMistakes: [
            {
              san: "c5",
              why: "Pushing c5 prematurely allows ...Kd7, locking in a drawn position.",
            },
          ],
        },
      },
      {
        id: "I2",
        title: "Rule of the Square & Passed Pawns",
        objective:
          "Use the Rule of the Square to judge pawn races instantly, and execute pawn breakthroughs to create unstoppable passers.",
        explanation:
          "Draw an imaginary diagonal from a passed pawn to its promotion rank to form a square. If the defending king can step inside that square on its turn, it catches the pawn; if not, the pawn promotes untouched.",
        demo: {
          fen: "8/5ppp/8/5PPP/8/8/1k6/6K1 w - - 0 1",
          moves: ["g6", "fxg6", "h6", "gxh6", "f6"],
          note: "Classic 3-on-3 pawn breakthrough: sacrificing two pawns creates an unstoppable passed pawn outside the enemy king's square.",
        },
        guided: {
          fen: "8/8/8/p7/8/5K2/8/7k w - - 0 1",
          prompt:
            "White to move. Black's a5-pawn is sprinting toward a1. Use the Rule of the Square—step inside the pawn's square right now!",
          best: "Ke3",
          hints: [
            "The a5-pawn is 4 squares from a1, so its square stretches from a5 to e5 to e1.",
            "Step your king onto the e-file to enter the pawn's square before it runs away.",
            "Move your king toward the a-pawn along the e-file.",
          ],
          explanation:
            "Ke3 (or Ke4 / Ke2) steps inside the a5-pawn's square, guaranteeing White catches it for a draw.",
          commonMistakes: [
            {
              san: "Kg4",
              why: "Stepping away from the square lets Black push ...a4-a3-a2-a1=Q completely uncatchable!",
            },
          ],
        },
        independent: {
          fen: "8/8/8/7P/3k4/8/8/6K1 w - - 0 1",
          prompt:
            "White to move. Black's king on d4 is one step from catching your h-pawn—push immediately to shrink the square!",
          best: "h6",
          hints: [
            "Right now Black's king is threatening ...Ke5 to step inside the square.",
            "Pushing your pawn immediately shrinks the square out of Black's reach.",
            "Advance your passed h-pawn right away.",
          ],
          explanation:
            "h6! shrinks the square to f6–h8; Black's king on d4 can no longer step inside in time.",
          commonMistakes: [
            {
              san: "Kf2",
              why: "Wasting a tempo with your king lets Black play ...Ke5-f6 and catch the h-pawn for a draw!",
            },
          ],
        },
        transfer: {
          fen: "8/ppp5/8/PPP5/8/8/6k1/1K6 w - - 0 1",
          prompt:
            "White to move. Black's king is far away on g2—unleash the classic 3-on-3 pawn breakthrough!",
          best: "b6",
          hints: [
            "Pushing one edge pawn lets Black block the whole structure.",
            "Sacrifice the middle pawn first to split Black's pawns apart.",
            "Advance the central pawn of your three-pawn cluster.",
          ],
          explanation:
            "b6! breaks through regardless of how Black recaptures: ...axb6 c6 or ...cxb6 a6 creates an unstoppable passer.",
          commonMistakes: [
            {
              san: "a6",
              why: "Pushing the wing pawn first allows ...b6 and lets Black's king run back in time to stop everything.",
            },
          ],
        },
      },
      {
        id: "I3",
        title: "Active Rooks Behind Passed Pawns",
        objective:
          "Apply Tarrasch's Rule and the Philidor cutoff: keep rooks active behind passed pawns and cut off the enemy king.",
        explanation:
          "In rook endgames, activity is everything. Place your rook behind passed pawns—yours to push them forward, your opponent's to restrain them—and use your rook to cut off the opposing king along a rank or file.",
        demo: {
          fen: "1K6/1P6/8/8/8/3k4/8/2R3r1 w - - 0 1",
          moves: ["Rd1+", "Kc2", "Rxg1"],
          note: "Active rooks create decisive tactical and positional threats that passive rooks cannot match.",
        },
        guided: {
          fen: "6k1/8/6K1/5P2/8/8/8/4R1r1 w - - 0 1",
          prompt:
            "White to move. Before pushing your pawn, stay alert to active rook tactics along the back rank!",
          best: "Rxg1",
          hints: [
            "Look along the first rank before anything else!",
            "Black left a rook completely undefended on the back rank.",
            "Capture Black's rook along the first rank.",
          ],
          explanation:
            "Rxg1 wins Black's rook immediately and leaves a trivially winning rook-and-pawn endgame.",
          commonMistakes: [
            {
              san: "Kf6",
              why: "Ignoring the undefended rook lets Black trade or activate ...Rxe1 and lose your winning edge.",
            },
          ],
        },
        independent: {
          fen: "r7/P7/1K6/8/8/8/8/5k2 w - - 0 1",
          prompt:
            "White to move. Black's rook sits passively in front of your passed a7-pawn. Punish the passive rook right now!",
          best: "Kb7",
          hints: [
            "A rook trapped in front of a 7th-rank pawn has no room to maneuver.",
            "Attack the trapped rook with your king so it must abandon the promotion square.",
            "Step your king onto the seventh rank next to the rook.",
          ],
          explanation:
            "Kb7! attacks the passive rook on a8; once it moves off the promotion square, a8=Q wins!",
          commonMistakes: [
            {
              san: "Kc6",
              why: "Walking away from the rook lets Black play ...Rxa7 and win easily with a full rook!",
            },
          ],
        },
        transfer: {
          fen: "4k3/8/8/4PK2/8/8/R7/7r b - - 0 1",
          prompt:
            "Black to move. White's king and passed e-pawn are marching up the board. Use the Philidor 6th-rank cutoff to hold the draw!",
          best: "Rh6",
          hints: [
            "Do not let White's king step onto the 6th rank in front of the pawn.",
            "Use your rook to cut off White's king along the 6th rank (Philidor Defense).",
            "Lift your rook to the 6th rank.",
          ],
          explanation:
            "Rh6! applies the classic Philidor Defense, cutting off White's king on the 6th rank and preparing checks from behind once White pushes e6.",
          commonMistakes: [
            {
              san: "Rh8",
              why: "Retreating passively onto the back rank lets White play Ra8+ and win your rook or promote effortlessly!",
            },
          ],
        },
      },
    ],
  },
  // =========================================================================
  // MODULE J: Competitive Play
  // =========================================================================
  {
    code: "J",
    id: "module-j",
    title: "Competitive Play",
    lessons: [
      {
        id: "J1",
        title: "Converting a Material Advantage",
        objective:
          "Close out won games calmly by shutting down counterplay and trading into a clean, risk-free endgame.",
        explanation:
          "Many club games are lost from completely winning positions due to carelessness. When you are ahead in material, keep your king safe, refuse risky complications, and trade down cleanly.",
        demo: {
          fen: "4r1k1/5ppp/8/8/8/2N5/5PPP/3R2K1 w - - 0 30",
          moves: ["Kf1", "Kf8", "Re1", "Rxe1+", "Kxe1"],
          note: "Making luft first and then offering a rook trade converts an extra piece with zero drama.",
        },
        guided: {
          fen: "3r2k1/5ppp/8/8/8/2B5/5PPP/3R2K1 w - - 0 30",
          prompt:
            "White to move. You are up a full bishop—finish the game cleanly by trading the last pair of rooks!",
          best: "Rxd8+",
          hints: [
            "Your extra bishop wins effortlessly once the rooks disappear.",
            "Trading rooks with check leaves Black zero back-rank tricks.",
            "Capture the rook on d8.",
          ],
          explanation:
            "Rxd8+ trades off Black's only active piece, leaving a completely safe, winning bishop-up endgame.",
          commonMistakes: [
            {
              san: "Be5",
              why: "Leaving the d1-rook undefended lets Black play ...Rxd1#—back-rank checkmate in one!",
            },
          ],
        },
        independent: {
          fen: "6k1/5pp1/4q2p/8/8/4Q3/4BPPP/6K1 w - - 0 32",
          prompt:
            "White to move. You are up a clean bishop. Trade queens immediately to extinguish every trick!",
          best: "Qxe6",
          hints: [
            "With queens still on the board, Black can fish for perpetual checks or forks.",
            "Simplify immediately into a bishop-up pawn endgame.",
            "Capture Black's queen on e6.",
          ],
          explanation:
            "Qxe6 fxe6 leaves White up a clean bishop with zero counterplay for Black.",
          commonMistakes: [
            {
              san: "Qa3",
              why: "Walking away from the e-file hangs your extra bishop on e2 to ...Qxe2!",
            },
          ],
        },
        transfer: {
          fen: "6k1/5ppp/8/2b5/4r3/8/5PPP/4R1K1 b - - 0 31",
          prompt:
            "Black to move. You are up a full bishop and White threatens your rook. Close out the game cleanly!",
          best: "Rxe1#",
          hints: [
            "You are already a full bishop ahead—remove White's only remaining piece.",
            "Capturing on e1 comes with check and ends the game immediately.",
            "Capture White's rook on e1.",
          ],
          explanation:
            "Rxe1# delivers immediate back-rank checkmate, finishing the game on the spot.",
          commonMistakes: [
            {
              san: "Rd4",
              why: "Moving the rook passively misses immediate mate and lets White play Re8+ Bf8 with needless resistance.",
            },
          ],
        },
      },
      {
        id: "J2",
        title: "Defending Difficult Positions",
        objective:
          "Stay resourceful when down material—look for perpetual checks, active counterplay, and stalemate tricks.",
        explanation:
          "Even in tough positions, never give up mentally. Look for forcing checks that force a draw by perpetual check, create stalemate traps, or neutralize the opponent's mating threat accurately.",
        demo: {
          fen: "6k1/5p1p/6p1/6Q1/8/8/r3qPPP/6K1 w - - 0 35",
          moves: ["Qd8+", "Kg7", "Qd4+", "Kg8", "Qd8+"],
          note: "Always scan for forcing checks before resigning a tough endgame.",
        },
        guided: {
          fen: "6k1/6p1/7p/5Q2/8/5pp1/r3q2P/7K w - - 0 40",
          prompt:
            "White to move. You are down a full rook and Black threatens mate—find the forcing perpetual check that saves the game!",
          best: "Qc8+",
          hints: [
            "Black's king is exposed on the kingside with no pieces nearby to block checks.",
            "Keep checking along the back rank and diagonal—never give Black a free turn to mate you!",
            "Check on the eighth rank along the a6–f1 or c8–h3 diagonal.",
          ],
          explanation:
            "Qc8+! Kh7 Qf5+ forces a perpetual check draw, saving half a point from a lost position.",
          commonMistakes: [
            {
              san: "h3",
              why: "Making a quiet move allows ...Qf1+ and ...Qh1#—losing on the spot!",
            },
          ],
        },
        independent: {
          fen: "7k/6R1/8/8/8/8/5q2/7K w - - 0 45",
          prompt:
            "White to move. You are down a queen for a rook, and your king has no legal moves! Find the rook sacrifice that forces stalemate!",
          best: "Rg8+",
          hints: [
            "Notice that your king on h1 has zero legal squares.",
            "If you can get rid of your rook with check, capturing it creates instant stalemate!",
            "Sacrifice your rook with check on the back rank.",
          ],
          explanation:
            "Rg8+! forces ...Kxg8 stalemate, or if Black declines with ...Kh7, Rh8+! keeps chasing the king forever!",
          commonMistakes: [
            {
              san: "Rg2",
              why: "Blocking passively lets Black trade queens or win cleanly with ...Qh4+ / ...Qf1+!",
            },
          ],
        },
        transfer: {
          fen: "r4rk1/ppp2ppp/2n5/3q4/6Q1/2B5/PPP2PPP/R3R1K1 b - - 0 16",
          prompt:
            "Black to move. White's queen and bishop aim directly at g7 for mate in one! Block the diagonal without creating dark-square holes.",
          best: "f6",
          hints: [
            "Spot White's immediate checkmate threat on the g7-square.",
            "Block the long a1–h8 diagonal solidly without weakening the dark squares around your king.",
            "Push your f-pawn one square.",
          ],
          explanation:
            "f6 cleanly shuts down the c3-bishop's diagonal and stops Qxg7# without creating dark-square weaknesses around Black's king.",
          commonMistakes: [
            {
              san: "Rad8",
              why: "Ignoring the mate threat on g7 walks straight into Qxg7# checkmate!",
            },
          ],
        },
      },
      {
        id: "J3",
        title: "Practical Decisions & Avoiding Hope Chess",
        objective:
          "Reject 'hope chess' traps that rely on the opponent blundering, and choose sound practical moves after checking their best reply.",
        explanation:
          "Hope chess means playing a flawed move and hoping your opponent overlooks the refutation. Always test your intended move against your opponent's best reply first—especially when time is tight.",
        demo: {
          fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
          moves: ["Nf6", "Qb3", "Nd4", "Bxf7+", "Ke7"],
          note: "Against a 'hope chess' Scholar's Mate attempt, calm development (...Nf6) refutes the threat and leaves the early queen exposed.",
        },
        guided: {
          fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
          prompt:
            "Black to move. White is playing 'hope chess', threatening Qxf7#. Defend the threat calmly with a developing move!",
          best: "Nf6",
          hints: [
            "Don't panic and push pawns in front of your king unnecessarily.",
            "Block the f-file while developing a minor piece toward the center.",
            "Develop your kingside knight.",
          ],
          explanation:
            "Nf6 cleanly blocks the f7 threat, develops a piece, and leaves White's queen awkwardly placed on f3.",
          commonMistakes: [
            {
              san: "Bc5",
              why: "Ignoring White's direct threat walks straight into Qxf7# checkmate!",
            },
          ],
        },
        independent: {
          fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
          prompt:
            "White to move. Don't play a hope-chess lunge hoping Black blunders f7—choose a sound practical developing move!",
          best: "O-O",
          hints: [
            "Black is already developed and ready to answer any premature attack.",
            "Prioritize king safety and central control over one-move tricks.",
            "Castle kingside or build the center calmly.",
          ],
          explanation:
            "O-O (or d3 / c3) secures your king and keeps a flexible, practical position without risking an unsound attack.",
          commonMistakes: [
            {
              san: "Bxf7+",
              why: "Giving up the bishop on f7 hoping Black blunders fails immediately after ...Kxf7, leaving White down a full piece.",
            },
          ],
        },
        transfer: {
          fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
          prompt:
            "White to move. Your knight and bishop are developed—play a principled move instead of an unsound sacrifice.",
          best: "d3",
          hints: [
            "Keep your pieces coordinated and protect e4 while opening diagonals.",
            "A calm central pawn move or castling keeps a reliable edge without gambling.",
            "Support the e4-pawn or castle kingside.",
          ],
          explanation:
            "d3 (or O-O / Nc3 / d4 / Ng5) builds a solid practical position, whereas throwing the bishop away on f7 loses material.",
          commonMistakes: [
            {
              san: "Bxf7+",
              why: "Sacrificing the bishop on f7 without follow-up simply loses a piece after ...Kxf7.",
            },
          ],
        },
      },
    ],
  },
];
