import { Chess, type Move, type Square } from "chess.js";
const worth = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const name = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
export function tactic(g: Chess, m: Move) {
  if (g.isCheckmate())
    return { motif: "Checkmate", text: m.san + " ends the game." };
  const victim = m.captured;
  if (victim && !m.isEnPassant() && !g.isAttacked(m.to, g.turn()))
    return {
      motif: "Loose piece",
      text:
        m.san +
        " takes the " +
        name[victim] +
        " on " +
        m.to +
        " without an immediate recapture.",
    };
  const hits = g
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color === g.turn() &&
        worth[p.type] >= 3 &&
        g.attackers(p.square, m.color).includes(m.to),
    );
  if (m.piece === "n" && hits.length >= 2)
    return {
      motif: "Knight fork",
      text:
        m.san + " attacks " + hits.map((p) => p!.square).join(" and ") + ".",
    };
  if ("brq".includes(m.piece)) {
    for (const p of hits) {
      const [x, y] = [m.to.charCodeAt(0), +m.to[1]],
        dx = Math.sign(p!.square.charCodeAt(0) - x),
        dy = Math.sign(+p!.square[1] - y);
      for (
        let a = p!.square.charCodeAt(0) + dx, b = +p!.square[1] + dy;
        a >= 97 && a <= 104 && b > 0 && b < 9;
        a += dx, b += dy
      ) {
        const sq = (String.fromCharCode(a) + b) as Square,
          q = g.get(sq);
        if (!q) continue;
        if (q.color === p!.color && (q.type === "k" || p!.type === "k"))
          return {
            motif: q.type === "k" ? "Pin" : "Skewer",
            text:
              m.san +
              " lines up the " +
              name[p!.type] +
              " on " +
              p!.square +
              " and the " +
              name[q.type] +
              " on " +
              sq +
              ".",
          };
        break;
      }
    }
  }
  if (victim)
    return {
      motif: "Material",
      text:
        m.san +
        " captures a " +
        name[victim] +
        ". Count the recaptures before committing.",
    };
  if (g.isCheck())
    return {
      motif: "Missed threat",
      text: m.san + " gives check. Look for forcing replies first.",
    };
  return {
    motif: "Position",
    text:
      m.san +
      " brings the " +
      name[m.piece] +
      " to " +
      m.to +
      ". Compare the continuation on the board.",
  };
}
export function explain(fen: string, line: string[]) {
  const g = new Chess(fen);
  for (const san of line) {
    const note = tactic(g, g.move(san, { strict: true }));
    if (note.motif !== "Position") return note;
  }
  const start = new Chess(fen);
  return line.length
    ? tactic(start, start.move(line[0]))
    : { motif: "Position", text: "The game has ended." };
}

// Describe only concrete resources on the original board.
export function resource(fen: string, best: string, played: string) {
  const board = new Chess(fen),
    m = board.move(best);
  board.undo();
  const actual = board.move(played);
  board.undo();
  if (m.captured && !actual.captured)
    return {
      motif: "Missed capture",
      text:
        best +
        " takes the " +
        name[m.captured] +
        ". Check captures before choosing a quiet move.",
    };
  if (
    m.from !== actual.from &&
    board.isAttacked(m.from, m.color === "w" ? "b" : "w")
  ) {
    board.move(best);
    if (!board.isAttacked(m.to, board.turn()))
      return {
        motif: "Missed defense",
        text:
          "The " +
          name[m.piece] +
          " on " +
          m.from +
          " is under attack. " +
          best +
          " moves it out of danger.",
      };
  }
  return null;
}
