export const drillCopy: Record<
  string,
  {
    title: string;
    description: string;
    items: { title: string; goal: string; cue: string; mistake: string }[];
  }
> = {
  scenario: {
    title: "Scenario Academy",
    description:
      "Practice choosing plans across realistic stretches of a game.",
    items: [
      {
        title: "Opening Problems",
        goal: "Reach a playable middlegame with sound development.",
        cue: "Develop with purpose and contest the center.",
        mistake: "Chasing pawns while pieces remain undeveloped.",
      },
      {
        title: "Threat Recognition",
        goal: "Spot and answer the opponent’s immediate idea.",
        cue: "Name the threat before choosing your move.",
        mistake: "Making a natural move that allows a forcing reply.",
      },
      {
        title: "Defending Difficult Positions",
        goal: "Create resistance and improve your worst placed piece.",
        cue: "Look for checks, exchanges, and counterplay.",
        mistake: "Passive waiting that gives the opponent a free hand.",
      },
      {
        title: "Converting Wins",
        goal: "Turn an advantage into a stable, simpler position.",
        cue: "Reduce counterplay before collecting material.",
        mistake: "Rushing for more material and reopening the game.",
      },
      {
        title: "Positional Decisions",
        goal: "Improve your pieces and target lasting weaknesses.",
        cue: "Compare the worst piece on each side.",
        mistake: "Starting an attack without improving the position.",
      },
      {
        title: "Attacking",
        goal: "Build an attack with enough pieces and a clear target.",
        cue: "Bring another piece before opening lines.",
        mistake: "Launching pawns while your own king is exposed.",
      },
      {
        title: "Time Pressure",
        goal: "Choose safe, practical moves when time is short.",
        cue: "Check forcing replies, then prefer a clear move.",
        mistake: "Spending the clock searching for perfection.",
      },
      {
        title: "Realistic Uncertainty",
        goal: "Choose a useful plan when no tactic decides the position.",
        cue: "Improve a piece, secure a weakness, or limit theirs.",
        mistake: "Forcing an attack when quiet progress is available.",
      },
    ],
  },
  thinking: {
    title: "Thinking Process",
    description: "Build a repeatable scan before every move.",
    items: [
      {
        title: "Opponent’s Last Move",
        goal: "Understand what changed on the board.",
        cue: "What line, square, or piece did that move affect?",
        mistake: "Treating the move as routine without checking its purpose.",
      },
      {
        title: "Threats",
        goal: "Identify what the opponent can do next.",
        cue: "Look first for checks, captures, and direct threats.",
        mistake: "Continuing your plan while a threat is unanswered.",
      },
      {
        title: "King Safety",
        goal: "Keep both kings’ exposure in view.",
        cue: "Check open lines, attacking pieces, and escape squares.",
        mistake: "Opening your king’s cover without a concrete reason.",
      },
      {
        title: "Hanging Pieces",
        goal: "Notice undefended or overloaded material.",
        cue: "Which pieces can be captured, and what recaptures?",
        mistake: "Assuming a defended piece has enough defenders.",
      },
      {
        title: "Checks, Captures, Threats",
        goal: "Find forcing candidate moves for both sides.",
        cue: "List the forcing moves before quiet ideas.",
        mistake: "Ignoring a forcing reply in your calculation.",
      },
      {
        title: "Candidate Moves",
        goal: "Compare a small set of purposeful options.",
        cue: "Include a safe move and a positional improvement.",
        mistake: "Choosing the first plausible move without comparison.",
      },
      {
        title: "Opponent’s Best Reply",
        goal: "Test your choice against the strongest response.",
        cue: "Assume the opponent sees your idea.",
        mistake: "Calculating only the reply you hope to face.",
      },
      {
        title: "Blunder Check",
        goal: "Confirm your move leaves no simple tactic.",
        cue: "After your move, scan checks, captures, and threats again.",
        mistake: "Moving instantly after finding an attractive line.",
      },
    ],
  },
  blunder: {
    title: "Blunder Prevention",
    description:
      "Recognize recurring tactical oversights before they cost material.",
    items: [
      {
        title: "Loose Piece: Spot",
        goal: "Find pieces that are attacked or undefended.",
        cue: "Count attackers and defenders on every loose piece.",
        mistake: "Looking only at the piece you plan to move.",
      },
      {
        title: "Loose Piece: Secure",
        goal: "Protect, move, or exchange the vulnerable piece.",
        cue: "Check whether a simple capture wins material.",
        mistake: "Adding a defender when it creates a stronger tactic.",
      },
      {
        title: "Fork: Spot",
        goal: "Recognize a single move attacking two targets.",
        cue: "Inspect knight checks and jumps near valuable pieces.",
        mistake: "Counting only the first target of a check.",
      },
      {
        title: "Fork: Prevent",
        goal: "Keep valuable targets from sharing fork squares.",
        cue: "Map the opponent’s checking and fork squares.",
        mistake: "Allowing a forcing fork while pursuing a side threat.",
      },
      {
        title: "Missed Threat: Spot",
        goal: "See the opponent’s intended follow-up.",
        cue: "Ask what their last move attacks or prepares.",
        mistake: "Responding to the move’s appearance instead of its threat.",
      },
      {
        title: "Missed Threat: Answer",
        goal: "Choose a move that neutralises the threat safely.",
        cue: "Remove the target, defend it, or create a stronger threat.",
        mistake: "Making a threat that can simply be ignored.",
      },
      {
        title: "Premature Attack: Assess",
        goal: "Check whether your attack has enough support.",
        cue: "Count attacking pieces and identify the target.",
        mistake: "Confusing activity with a real, sustainable attack.",
      },
      {
        title: "Premature Attack: Prepare",
        goal: "Improve coordination before committing.",
        cue: "Bring another piece or secure your king first.",
        mistake: "Opening lines before your pieces are ready.",
      },
    ],
  },
  positional: {
    title: "Positional Decisions",
    description:
      "Practice strategic choices where plans and piece quality matter.",
    items: [
      {
        title: "Pawn Breaks: Find",
        goal: "Identify the pawn push that changes the position.",
        cue: "Check which files or diagonals open after the break.",
        mistake: "Pushing before your pieces can use the opened lines.",
      },
      {
        title: "Pawn Breaks: Prepare",
        goal: "Support a break with better coordination.",
        cue: "Improve control of the key square first.",
        mistake: "Creating a weak pawn or square with no follow-up.",
      },
      {
        title: "Weak Squares: Identify",
        goal: "Find squares the opponent cannot easily defend.",
        cue: "Look for holes left by pawn advances.",
        mistake: "Calling a square weak without a route to occupy it.",
      },
      {
        title: "Weak Squares: Occupy",
        goal: "Place a piece on a lasting outpost.",
        cue: "Secure the square, then route a piece toward it.",
        mistake: "Trading the piece that controls your outpost.",
      },
      {
        title: "Passive Pieces: Diagnose",
        goal: "Locate the piece contributing least to the position.",
        cue: "Compare its scope with the opponent’s active pieces.",
        mistake: "Starting a new plan while one piece remains trapped.",
      },
      {
        title: "Passive Pieces: Improve",
        goal: "Find a route to a more useful square.",
        cue: "Use a quiet manoeuvre if it improves coordination.",
        mistake: "Moving the piece repeatedly without a clear destination.",
      },
      {
        title: "Exchanges: Evaluate",
        goal: "Judge a trade by the resulting position.",
        cue: "Ask whose piece, structure, or king benefits.",
        mistake: "Exchanging automatically because a trade is available.",
      },
      {
        title: "Exchanges: Choose",
        goal: "Trade the right pieces for your plan.",
        cue: "Keep your best piece and remove their most effective one.",
        mistake: "Simplifying into an endgame with a lasting weakness.",
      },
    ],
  },
  calculation: {
    title: "Calculation & Visualization",
    description:
      "Calculate forcing lines and hold the resulting positions in mind.",
    items: [
      {
        title: "Two-Ply: Checks",
        goal: "Calculate a move and the opponent’s reply.",
        cue: "Start with forcing checks and name the reply.",
        mistake: "Stopping at the check without evaluating the reply.",
      },
      {
        title: "Two-Ply: Captures",
        goal: "See the recapture and resulting material balance.",
        cue: "Calculate the most natural recapture.",
        mistake: "Counting the first capture as a free gain.",
      },
      {
        title: "Two-Ply: Threats",
        goal: "Test a threat against the opponent’s best defense.",
        cue: "Ask whether they can answer with a forcing move.",
        mistake: "Assuming the opponent must defend passively.",
      },
      {
        title: "Three-Ply: Forcing Line",
        goal: "Follow a forcing sequence through your next decision.",
        cue: "Track checks, captures, and threats at each turn.",
        mistake: "Losing track of whose turn it is.",
      },
      {
        title: "Three-Ply: Recapture",
        goal: "Evaluate a capture sequence after the recapture.",
        cue: "Compare the final material and king safety.",
        mistake: "Stopping before the last meaningful recapture.",
      },
      {
        title: "Three-Ply: Defense",
        goal: "Find a line that survives the opponent’s best defense.",
        cue: "Choose their strongest reply at each branch.",
        mistake: "Following a cooperative line.",
      },
      {
        title: "Five-Ply: Tactic",
        goal: "Calculate a longer forcing combination accurately.",
        cue: "Visualise each position before extending the line.",
        mistake: "Continuing a variation after its premise changes.",
      },
      {
        title: "Five-Ply: Quiet Move",
        goal: "See a quiet move’s tactical purpose and reply.",
        cue: "Name the threat created and the strongest answer.",
        mistake: "Rejecting a quiet move because it is not forcing.",
      },
    ],
  },
};

export const checklist: string[] = [
  "What changed with the opponent’s last move?",
  "What are they threatening?",
  "Is either king in danger?",
  "Which pieces are loose or overloaded?",
  "What are the checks, captures, and threats?",
  "Which candidate moves deserve comparison?",
  "What is the opponent’s strongest reply?",
  "After my move, am I leaving a simple blunder?",
];
