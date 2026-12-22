export type CurriculumUnit = {
  course: string;
  chapter: string;
  title: string;
  objective: string;
  plan: string;
  mistake: string;
  threat: string;
  quiz: [string, string, string, string, number, string][];
};

export const curriculum: Record<string, CurriculumUnit> = {
  london2: {
    course: "London System",
    chapter: "Facing the kingside fianchetto",
    title: "Challenge the fianchetto setup",
    objective:
      "Meet a kingside fianchetto with flexible development, sound central control, and a timely decision about the center.",
    plan: "Develop with purpose and keep the center supported. Watch how Black's bishop and central pawns affect your setup, and choose a central break only when your pieces can support it. If the center stays closed, improve your pieces and prepare a useful pawn lever.",
    mistake:
      "Launching a pawn storm automatically because Black has castled kingside can weaken your own king and leave the center unattended.",
    threat:
      "Before advancing a central pawn, check whether Black can capture it or use the opened lines to activate the fianchetto bishop against your king.",
    quiz: [
      [
        "What should guide your choice of central break against a fianchetto?",
        "Whether your pieces support it and what lines it opens",
        "The fact that Black castled kingside",
        "A desire to trade every central pawn",
        0,
        "A break is useful when it is backed by development and its resulting lines favor your position.",
      ],
      [
        "What is a sound first response to a kingside fianchetto?",
        "Start a flank attack regardless of the center",
        "Develop and maintain central control",
        "Move the same piece repeatedly",
        1,
        "A stable center and purposeful development give you options on either wing.",
      ],
      [
        "Why can an automatic kingside pawn storm backfire?",
        "It always traps your own bishop",
        "It forces an immediate queen trade",
        "It can weaken your king while the center remains unresolved",
        2,
        "Flank advances create weaknesses and should be weighed against central tension and king safety.",
      ],
      [
        "If the center is closed and no break is ready, what is a useful plan?",
        "Open the position with any pawn push",
        "Improve pieces and prepare a well-supported pawn lever",
        "Exchange your active pieces for passive ones",
        1,
        "Piece improvement can prepare a favorable break instead of forcing one prematurely.",
      ],
    ],
  },
  italian: {
    course: "Italian Game",
    chapter: "Giuoco Pianissimo",
    title: "Build before breaking",
    objective:
      "Recognize the quiet Italian structure and improve your pieces before choosing a central or kingside plan.",
    plan: "Keep the center sound, complete development, and coordinate your rooks. Improve a less active piece, then assess whether a central break or kingside expansion is supported. Preserve tension when exchanging would help the opponent.",
    mistake:
      "Treating the quiet setup as a signal to attack immediately can leave undeveloped pieces and create targets around your king.",
    threat:
      "Check for a central pawn break that opens lines against your king or leaves a pawn unsupported before committing to expansion.",
    quiz: [
      [
        "What is the defining practical idea of a quiet Italian setup?",
        "Trade queens at the first chance",
        "Advance every kingside pawn quickly",
        "Improve coordination before choosing a break",
        2,
        "The slower structure rewards piece improvement and preparation rather than an automatic attack.",
      ],
      [
        "When is a central break best prepared?",
        "After development and coordination make the resulting lines favorable",
        "Before considering king safety",
        "Whenever the opponent has moved a pawn",
        0,
        "A break changes the position, so evaluate who benefits from the opened files and diagonals.",
      ],
      [
        "Why might you preserve central tension?",
        "Pawns cannot be exchanged in the Italian",
        "An immediate exchange may release the opponent's position",
        "It guarantees a winning attack",
        1,
        "Keeping tension can restrict the opponent and preserve choices for your own pieces.",
      ],
      [
        "What should you review before expanding on the kingside?",
        "Only the number of pawns on that wing",
        "Whether your opponent has castled",
        "Piece readiness and central stability",
        2,
        "A flank plan works best when the center will not open against your king.",
      ],
    ],
  },
  english: {
    course: "English Opening",
    chapter: "Reversed Sicilian structures",
    title: "Use the extra tempo well",
    objective:
      "Understand how English positions can resemble a Sicilian with colors reversed while preserving their flexible character.",
    plan: "Control central squares from the flank, develop smoothly, and identify the opponent's central pawn structure. Decide whether to challenge it directly, maintain a flexible setup, or use a file for piece activity. Compare plans by the resulting structure, not by copying a Sicilian move order.",
    mistake:
      "Copying a familiar Sicilian plan without accounting for colors, move order, and the extra tempo can misplace your pieces.",
    threat:
      "Before committing to a flank plan, check whether the opponent can occupy the center with tempo or open lines toward your king.",
    quiz: [
      [
        "What does 'Reversed Sicilian' describe in the English Opening?",
        "A forced Sicilian move order for both sides",
        "A related structure with colors reversed",
        "A position where neither side can castle",
        1,
        "The comparison is strategic, while colors and move order change the concrete plans.",
      ],
      [
        "How should the extra tempo influence your play?",
        "Assume any Sicilian plan works unchanged",
        "Spend it repeating a move",
        "Use it to coordinate, while still checking the position's needs",
        2,
        "A tempo is useful only when it supports development and a sound plan.",
      ],
      [
        "What is a reliable way to choose an English plan?",
        "Study the central structure and the activity it permits",
        "Choose a plan based on the opening name alone",
        "Push a flank pawn before developing",
        0,
        "English positions are flexible, so plans depend on the actual pawn structure.",
      ],
      [
        "What should you watch for before a flank expansion?",
        "Whether your opponent has moved a rook pawn",
        "A central occupation or break that gains time",
        "A guaranteed exchange of queens",
        1,
        "Central counterplay can punish a slow flank plan or expose your king.",
      ],
    ],
  },
  caro: {
    course: "Caro-Kann Defense",
    chapter: "Advance Variation: ...Bf5",
    title: "Develop outside the pawn chain",
    objective:
      "Use the ...Bf5 development idea to reduce the light-squared bishop's usual restriction while challenging White's space.",
    plan: "Develop the light-squared bishop before the pawn structure closes its route, then support a timely challenge to White's center. Finish development and keep an eye on kingside space. Choose exchanges that reduce White's central grip without giving up useful activity.",
    mistake:
      "Playing passively behind the pawn chain can leave White comfortable space and make the bishop's early development count for little.",
    threat:
      "Check whether White can gain time on your bishop or use a central advance to restrict your pieces before you complete development.",
    quiz: [
      [
        "What is the strategic point of developing the bishop to f5 in the Advance?",
        "Force an immediate queen exchange",
        "Prevent White from castling",
        "Develop it before the pawn chain restricts its route",
        2,
        "The bishop gets outside the pawn chain while development remains flexible.",
      ],
      [
        "How should Black respond to White's space advantage?",
        "Avoid all pawn breaks",
        "Prepare a supported challenge to the center",
        "Trade every developed piece",
        1,
        "Central counterplay helps prevent White from using space freely.",
      ],
      [
        "What is a common cost of passive play here?",
        "White keeps comfortable space while Black's bishop development loses impact",
        "Black automatically loses a rook",
        "The center becomes closed by rule",
        0,
        "The ...Bf5 idea is most useful when followed by active, coordinated play.",
      ],
      [
        "What should you check after placing the bishop on f5?",
        "Whether the bishop attacks the enemy king directly",
        "Whether all pawns are protected forever",
        "Whether White can gain time or restrict your development",
        2,
        "The bishop is developed, but it can still become a target or be curtailed by central play.",
      ],
    ],
  },
  qgd: {
    course: "Queen's Gambit Declined",
    chapter: "Orthodox Defense",
    title: "Hold the center and free your pieces",
    objective:
      "Understand the Orthodox Defense's central solidity and the development challenge of the light-squared bishop.",
    plan: "Maintain a sound central structure, develop the kingside pieces, and plan how the light-squared bishop will become active. Watch for a favorable central exchange or break that releases your position. Coordinate before seeking counterplay on the queenside.",
    mistake:
      "Keeping the center rigid without arranging useful development can leave Black cramped and the light-squared bishop passive.",
    threat:
      "Before a central exchange, check whether the resulting open file or isolated pawn gives White targets and active piece squares.",
    quiz: [
      [
        "What is a recurring development concern for Black in the Orthodox Defense?",
        "Developing the queen before every other piece",
        "Finding an effective role for the light-squared bishop",
        "Avoiding kingside development",
        1,
        "The bishop can be constrained by the central structure and needs a deliberate plan.",
      ],
      [
        "What should a central release aim to achieve?",
        "Free Black's pieces without creating lasting weaknesses",
        "Open every file regardless of king safety",
        "Trade the bishop for a pawn automatically",
        0,
        "A break or exchange should improve piece activity and leave a sound structure.",
      ],
      [
        "Why can a rigid center become a problem?",
        "It prevents either side from castling",
        "It guarantees a passed pawn",
        "It may restrict Black's pieces if development is not arranged",
        2,
        "Solid pawns help only when the pieces can develop and coordinate behind them.",
      ],
      [
        "What should you assess before exchanging central pawns?",
        "Only which side moved first",
        "The resulting files, targets, and useful squares",
        "Whether the exchange is symmetrical",
        1,
        "The structure after the exchange matters more than the exchange itself.",
      ],
    ],
  },
  anti: {
    course: "Against the London",
    chapter: "Black's ...c5 challenge",
    title: "Question White's center early",
    objective:
      "Use ...c5 as a timely central challenge against the London while staying alert to tactical and structural consequences.",
    plan: "Develop and contest the center before White settles into a comfortable setup. Use ...c5 when it is supported and check how White can capture or maintain tension. After the central decision, complete development and target any exposed pawn rather than making repeated threats with one piece.",
    mistake:
      "Playing ...c5 mechanically without checking the capture options can leave Black with a weak pawn or lose time to a well-prepared response.",
    threat:
      "Before ...c5, look for White's central capture, pressure on the c-pawn, and any tactical reply that opens lines against your king.",
    quiz: [
      [
        "What is the main strategic purpose of ...c5 against the London?",
        "Force White to exchange queens",
        "Win a bishop immediately",
        "Challenge White's central control",
        2,
        "The pawn break questions White's center and can create useful counterplay.",
      ],
      [
        "What should you check before playing ...c5?",
        "Whether White has already attacked your king",
        "Whether the pawn is supported and how White can respond",
        "Whether the move attacks a rook",
        1,
        "A central challenge should be sound tactically and fit your development.",
      ],
      [
        "After the center changes, what is a useful next priority?",
        "Complete development and identify lasting targets",
        "Keep moving the same piece to renew pressure",
        "Begin a flank attack regardless of the position",
        0,
        "Central exchanges create new structures, so improve coordination and evaluate targets.",
      ],
      [
        "Why can an automatic ...c5 be a mistake?",
        "The move always blocks Black's bishop",
        "It forces Black to castle queenside",
        "White may capture or pressure the pawn and gain time",
        2,
        "The break's consequences depend on support, timing, and White's available responses.",
      ],
    ],
  },
  englishblack: {
    course: "Against the English",
    chapter: "Black's ...e5 system",
    title: "Claim central space with care",
    objective:
      "Use ...e5 to establish a direct central presence against 1.c4 and understand the development trade-offs it creates.",
    plan: "Support the central space you claim and develop pieces to useful squares. Consider how White may challenge the center with a flank or central break. Keep the king safe and avoid advancing further until your pieces can defend the resulting squares.",
    mistake:
      "Treating ...e5 as a complete plan can leave central squares weak if Black neglects development and the opponent's counterbreaks.",
    threat:
      "Check whether White can undermine the e-pawn or use the space behind it to establish an outpost before you commit further.",
    quiz: [
      [
        "What does ...e5 aim to do against the English?",
        "Force White to exchange the c-pawn",
        "Establish a direct claim in the center",
        "Prevent all flank play",
        1,
        "The move stakes central space, which must then be supported and maintained.",
      ],
      [
        "What should Black do after claiming space with ...e5?",
        "Stop developing to protect every square",
        "Push the same pawn repeatedly",
        "Develop and prepare for White's counterbreaks",
        2,
        "Central space is valuable when the pieces can defend it and respond to challenges.",
      ],
      [
        "What can happen if Black neglects development?",
        "The center becomes permanently locked",
        "Central squares may become weak and White can gain useful activity",
        "White is forced to trade queens",
        1,
        "An advanced pawn can become a target if its supporting pieces are not ready.",
      ],
      [
        "Before making another central advance, what should you inspect?",
        "White's undermining breaks and the squares they leave behind",
        "Only the distance to the enemy king",
        "Whether your rook has moved twice",
        0,
        "Further advances should account for exchanges and weak squares in the resulting structure.",
      ],
    ],
  },
  reti: {
    course: "Against the Réti",
    chapter: "Black's ...d5 setup",
    title: "Take a central share",
    objective:
      "Meet 1.Nf3 with ...d5 as a flexible central claim while remaining ready for transpositions into familiar structures.",
    plan: "Claim central space, develop without overcommitting, and watch how White combines the knight move with c-pawn or g-pawn plans. Choose a structure that fits your development and king safety. Be prepared to transpose rather than force one opening label.",
    mistake:
      "Assuming 1.Nf3 defines a fixed opening can lead to a premature setup that does not fit White's next central choices.",
    threat:
      "Check whether White can support a central pawn advance or switch to a flank structure that makes your chosen setup awkward.",
    quiz: [
      [
        "What does ...d5 provide against 1.Nf3?",
        "A direct but flexible claim in the center",
        "A forced queen trade",
        "A guarantee of a closed position",
        0,
        "Black occupies central space while retaining choices about the resulting structure.",
      ],
      [
        "Why should Black remain flexible after ...d5?",
        "The knight must retreat immediately",
        "Black cannot develop the bishops",
        "White can still choose different pawn structures",
        2,
        "The move order does not yet reveal which familiar opening structure will arise.",
      ],
      [
        "What should guide Black's choice of setup?",
        "The opening name alone",
        "White's central plans, development, and king safety",
        "A desire to move pawns on both wings",
        1,
        "A sound setup responds to the position rather than forcing a label.",
      ],
      [
        "What is the danger of committing too early?",
        "It guarantees an isolated pawn",
        "It prevents castling for both sides",
        "Your setup may fit poorly against White's next central choice",
        2,
        "Keeping options open helps meet the flexible move order effectively.",
      ],
    ],
  },
};
