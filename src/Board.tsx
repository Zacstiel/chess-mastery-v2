import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Chessboard } from "react-chessboard";
import { type Chess, type Square } from "chess.js";

export const themes = [
  { name: "Classic", dark: "#779562", light: "#eeeeda" },
  { name: "Wood", dark: "#ac7957", light: "#efd4ac" },
  { name: "Slate", dark: "#6a8496", light: "#dce5ec" },
];
type Props = {
  game: Chess;
  flipped: boolean;
  theme: number;
  locked?: boolean;
  pick?: (square: Square) => void;
  cue?: string;
  guide?: { from: string; to: string };
  onMove: (from: string, to: string, promotion?: string) => boolean;
};
export default function Board({
  game,
  flipped,
  theme,
  onMove,
  locked = false,
  pick,
  cue,
  guide,
}: Props) {
  const [press, setPress] = useState<Square>();
  const [invalid, reject] = useState<Square>();
  useEffect(() => {
    if (!invalid) return;
    const timer = setTimeout(() => reject(undefined), 320);
    return () => clearTimeout(timer);
  }, [invalid]);
  const [selection, select] = useState<Square>();
  const [focus, setFocus] = useState<Square>("e2");
  const [keyboard, setKeyboard] = useState(false);
  const [promotion, promote] = useState<{ from: string; to: string }>();
  const promotionDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = promotionDialog.current;
    if (!node) return;
    node.showModal();
    return () => node.close();
  }, [promotion]);
  const { dark, light } = themes[theme];
  useEffect(() => {
    select(undefined);
    promote(undefined);
  }, [game.fen(), flipped, locked]);
  const styles: Record<string, CSSProperties> = {};
  const last = game.history({ verbose: true }).at(-1);
  if (last)
    for (const square of [last.from, last.to])
      styles[square] = { backgroundColor: "#f4db3780" };
  if (game.isCheck()) {
    const king = game.findPiece({ type: "k", color: game.turn() })[0];
    styles[king] = { background: "radial-gradient(#f34a46,transparent 74%)" };
  }
  if (cue) styles[cue] = { boxShadow: "inset 0 0 0 4px #e69229" };
  const marked = press ?? selection;
  if (marked) {
    styles[marked] = {
      backgroundColor: "#f5cd45e0",
      boxShadow: "inset 0 0 0 3px #604007aa",
    };
    for (const move of game.moves({ square: marked, verbose: true })) {
      styles[move.to] = {
        backgroundImage: move.isCapture()
          ? "radial-gradient(transparent 57%,#142c20a8 58%)"
          : "radial-gradient(#142c208a 27%,transparent 29%)",
      };
    }
  }
  if (guide)
    for (const square of [guide.from, guide.to]) {
      styles[square] = {
        ...styles[square],
        boxShadow: "inset 0 0 0 4px #f6b445",
      };
    }
  if (invalid) styles[invalid] = { boxShadow: "inset 0 0 0 4px #d7352a" };
  if (keyboard)
    styles[focus] = { ...styles[focus], boxShadow: "inset 0 0 0 4px #1981eb" };
  function drop(from: string, to: string) {
    select(undefined);
    if (
      game
        .moves({ square: from as Square, verbose: true })
        .some((m) => m.to === to && m.promotion)
    ) {
      promote({ from, to });
      return false;
    }
    const accepted = onMove(from, to);
    if (
      !accepted &&
      !game
        .moves({ square: from as Square, verbose: true })
        .some((m) => m.to === to)
    )
      reject(to as Square);
    return accepted;
  }
  function click(square: Square) {
    if (pick) {
      pick(square);
      return;
    }
    if (locked || game.isGameOver()) return;
    if (game.get(square)?.color === game.turn())
      select(square === selection ? undefined : square);
    else if (selection) drop(selection, square);
  }
  return (
    <div
      className="board"
      role="group"
      aria-label={
        locked
          ? game.turn() === "w"
            ? "Position for White"
            : "Position for Black"
          : "Chessboard, " +
            focus +
            ". Use the arrow keys to navigate and Enter to select."
      }
      tabIndex={locked && !pick ? -1 : 0}
      onPointerDownCapture={(e) => {
        setKeyboard(false);
        if (
          !e.isPrimary ||
          e.button !== 0 ||
          locked ||
          pick ||
          promotion ||
          game.isGameOver()
        )
          return;
        const sq = (e.target as Element).closest<HTMLElement>("[data-square]")
          ?.dataset.square as Square | undefined;
        if (sq && game.get(sq)?.color === game.turn()) setPress(sq);
      }}
      onPointerUpCapture={() => setPress(undefined)}
      onPointerCancel={() => setPress(undefined)}
      onPointerLeave={() => setPress(undefined)}
      data-selected={marked}
      data-invalid={invalid}
      onBlur={() => setKeyboard(false)}
      onKeyDown={(e) => {
        if (promotion) return;
        const vectors: Record<string, number[]> = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, 1],
          ArrowDown: [0, -1],
        };
        const vector = vectors[e.key];
        if (!vector && !["Enter", " ", "Escape"].includes(e.key)) return;
        e.preventDefault();
        setKeyboard(true);
        if (vector) {
          const sign = flipped ? -1 : 1;
          const target =
            String.fromCharCode(focus.charCodeAt(0) + vector[0] * sign) +
            (Number(focus[1]) + vector[1] * sign);
          if (/^[a-h][1-8]$/.test(target)) setFocus(target as Square);
        } else if (e.key === "Escape") select(undefined);
        else click(focus);
      }}
    >
      <Chessboard
        options={{
          position: game.fen(),
          boardOrientation: flipped ? "black" : "white",
          animationDurationInMs: window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches
            ? 0
            : 190,
          darkSquareStyle: { backgroundColor: dark },
          lightSquareStyle: { backgroundColor: light },
          darkSquareNotationStyle: { color: light },
          lightSquareNotationStyle: { color: dark },
          alphaNotationStyle: {
            display: "var(--file-display, block)",
            fontSize: "clamp(10px, 1.1vw, 12px)",
            fontWeight: 700,
            right: 1,
            bottom: 0,
            lineHeight: 1,
          },
          numericNotationStyle: {
            fontSize: "clamp(10px, 1.1vw, 12px)",
            fontWeight: 700,
            left: 1,
            top: 1,
            lineHeight: 1,
          },
          squareStyles: styles,
          allowDrawingArrows: !guide && !locked,
          arrows: guide
            ? [
                {
                  startSquare: guide.from,
                  endSquare: guide.to,
                  color: "#eb8c17",
                },
              ]
            : undefined,
          clearArrowsOnClick: !guide,
          allowAutoScroll: false,
          dragActivationDistance: 5,
          canDragPiece: ({ square }) =>
            !locked &&
            !!square &&
            !game.isGameOver() &&
            game.get(square as Square)?.color === game.turn(),
          onPieceDrag: ({ square }) => {
            if (!locked) select(square as Square);
          },
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            !locked && targetSquare ? drop(sourceSquare, targetSquare) : false,
          onSquareClick: ({ square }) => click(square as Square),
        }}
      />
      {promotion && (
        <dialog
          ref={promotionDialog}
          className="promote"
          aria-label="Promote your pawn"
          onCancel={() => promote(undefined)}
        >
          <div>
            <strong>Promote your pawn</strong>
            {Object.entries({
              q: "Queen",
              r: "Rook",
              b: "Bishop",
              n: "Knight",
            }).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  onMove(promotion.from, promotion.to, key);
                  promote(undefined);
                }}
              >
                {label}
              </button>
            ))}
            <button onClick={() => promote(undefined)}>Cancel</button>
          </div>
        </dialog>
      )}
    </div>
  );
}
