import { useEffect, useRef } from "react";
import { ListOrdered } from "lucide-react";
import "./history.css";

type HistoryProps = {
  moves: string[];
  cursor: number;
  onJump: (ply: number) => void;
};

export default function History({ moves, cursor, onJump }: HistoryProps) {
  const currentRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [cursor, moves.length]);

  if (moves.length === 0) {
    return (
      <section className="move-history" aria-label="Riwayat langkah">
        <div className="move-history__empty">
          <ListOrdered
            aria-hidden="true"
            className="move-history__empty-icon"
          />
          <p className="move-history__empty-title">Belum ada langkah</p>
          <p className="move-history__empty-copy">
            Gerakkan bidak untuk memulai.
          </p>
        </div>
      </section>
    );
  }

  const rows = Array.from(
    { length: Math.ceil(moves.length / 2) },
    (_, index) => index,
  );

  return (
    <section className="move-history" aria-label="Riwayat langkah">
      <div className="move-history__table-head" aria-hidden="true">
        <span>No.</span>
        <span>Putih</span>
        <span>Hitam</span>
      </div>
      <div className="move-history__scroll">
        <table className="move-history__table">
          <tbody>
            {rows.map((row) => {
              const whitePly = row * 2 + 1;
              const blackPly = whitePly + 1;
              const white = moves[whitePly - 1];
              const black = moves[blackPly - 1];
              return (
                <tr key={row}>
                  <th scope="row" className="move-history__number">
                    {row + 1}.
                  </th>
                  <td>
                    <button
                      ref={cursor === whitePly ? currentRef : null}
                      className={`move-history__move${cursor === whitePly ? " is-current" : ""}`}
                      type="button"
                      aria-current={cursor === whitePly ? "step" : undefined}
                      onClick={() => onJump(whitePly)}
                    >
                      {white}
                    </button>
                  </td>
                  <td>
                    {black ? (
                      <button
                        ref={cursor === blackPly ? currentRef : null}
                        className={`move-history__move${cursor === blackPly ? " is-current" : ""}`}
                        type="button"
                        aria-current={cursor === blackPly ? "step" : undefined}
                        onClick={() => onJump(blackPly)}
                      >
                        {black}
                      </button>
                    ) : (
                      <span
                        className="move-history__empty-cell"
                        aria-hidden="true"
                      >
                        —
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
