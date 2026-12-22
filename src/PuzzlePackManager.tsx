import { Check, Download, RefreshCw, Trash2, WifiOff } from "lucide-react";
import { themeLabel } from "./puzzles";
import type {
  InstalledPuzzlePack,
  PackManifest,
  PuzzlePackMeta,
} from "./puzzleTypes";

export type PuzzlePackManagerProps = {
  manifest: PackManifest | null;
  manifestLoading: boolean;
  manifestError: string | null;
  installed: InstalledPuzzlePack[];
  busyPackId: string | null;
  error: string | null;
  onRetryManifest: () => void;
  onDownload: (meta: PuzzlePackMeta) => void;
  onRemove: (packId: string) => void;
};

type PackRow = {
  pack: PuzzlePackMeta | InstalledPuzzlePack;
  meta: PuzzlePackMeta | null;
  installedPack: InstalledPuzzlePack | null;
};

export default function PuzzlePackManager({
  manifest,
  manifestLoading,
  manifestError,
  installed,
  busyPackId,
  error,
  onRetryManifest,
  onDownload,
  onRemove,
}: PuzzlePackManagerProps) {
  const catalogPacks = manifest?.packs ?? [];
  const installedById = new Map(installed.map((pack) => [pack.id, pack]));
  const catalogIds = new Set(catalogPacks.map((pack) => pack.id));

  const rows: PackRow[] = [
    ...catalogPacks.map((meta) => ({
      pack: meta,
      meta,
      installedPack: installedById.get(meta.id) ?? null,
    })),
    ...installed
      .filter((pack) => !catalogIds.has(pack.id))
      .map((inst) => ({
        pack: inst,
        meta: null,
        installedPack: inst,
      })),
  ];

  return (
    <section className="packs-manager" aria-label="Puzzle packs">
      {error && (
        <div className="puzzles-alert" role="alert">
          <WifiOff size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {manifestError && (
        <div className="puzzles-alert" role="alert">
          <span>{manifestError}</span>
          <button
            type="button"
            className="puzzles-btn puzzles-btn--secondary puzzles-alert__retry"
            onClick={onRetryManifest}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {manifestLoading && !manifest && !installed.length && (
        <p className="puzzles-status" role="status">
          Loading puzzle packs…
        </p>
      )}

      {rows.length > 0 && (
        <div className="packs-grid">
          {rows.map(({ pack, meta, installedPack }) => {
            const isInstalled = installedPack !== null;
            const display = installedPack ?? pack;

            return (
              <article key={display.id} className="pack-card">
                <div className="pack-card__top">
                  <h3>{display.title}</h3>
                  <span className="pack-card__rating">
                    {display.ratingRange[0]}–{display.ratingRange[1]}
                  </span>
                </div>

                <p className="pack-card__desc">{display.description}</p>

                <p className="pack-card__meta">
                  {display.count} puzzles · {(display.bytes / 1024).toFixed(1)} KB
                </p>

                {display.themes.length > 0 && (
                  <div className="pack-card__themes">
                    {display.themes.slice(0, 4).map((theme) => (
                      <span key={theme} className="pack-tag">
                        {themeLabel(theme)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pack-card__actions">
                  {isInstalled ? (
                    <>
                      <span className="pack-status">
                        <Check size={14} aria-hidden="true" />
                        Offline ready
                      </span>
                      <button
                        type="button"
                        className="puzzles-btn puzzles-btn--secondary"
                        aria-label={`Remove ${display.title}`}
                        disabled={busyPackId === display.id}
                        onClick={() => onRemove(display.id)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </>
                  ) : (
                    meta && (
                      <button
                        type="button"
                        className="puzzles-btn puzzles-btn--primary"
                        aria-label={`Download ${meta.title}`}
                        disabled={busyPackId !== null}
                        onClick={() => onDownload(meta)}
                      >
                        <Download size={15} aria-hidden="true" />
                        <span>
                          {busyPackId === meta.id ? "Downloading…" : "Download"}
                        </span>
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="packs-attribution">
        Puzzles from the Lichess Open Puzzle Database (CC0 1.0 Public Domain).
      </p>
    </section>
  );
}
