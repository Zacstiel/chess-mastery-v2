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
];
