export type PuzzleItem = {
  id: string;
  fen: string;
  startFen: string;
  moves: string[];
  rating: number;
  themes: string[];
  primaryTheme: string;
  hint: string;
  explanation: string;
  gameUrl?: string;
};

export type PuzzlePackMeta = {
  id: string;
  version: number;
  title: string;
  description: string;
  ratingRange: [number, number];
  themes: string[];
  count: number;
  bytes: number;
  checksum: string;
  url: string;
};

export type PackManifest = {
  version: number;
  license: string;
  source: string;
  generatedAt: string;
  packs: PuzzlePackMeta[];
};

export type PuzzlePackData = {
  id: string;
  version: number;
  title: string;
  description: string;
  ratingRange: [number, number];
  themes: string[];
  license: string;
  source: string;
  checksum: string;
  puzzles: PuzzleItem[];
};

export type InstalledPuzzlePack = {
  id: string;
  version: number;
  title: string;
  description: string;
  ratingRange: [number, number];
  themes: string[];
  count: number;
  bytes: number;
  checksum: string;
  downloadedAt: number;
};

export type StoredPuzzle = PuzzleItem & {
  packId: string;
};

export type ThemeStat = {
  seen: number;
  solved: number;
  failed: number;
  lastAt: number;
};

export type PuzzleProfile = {
  id: "main";
  rating: number;
  rd: number;
  solved: number;
  failed: number;
  streak: number;
  bestStreak: number;
  survivalBest: number;
  themeStats: Record<string, ThemeStat>;
  updatedAt: number;
};

export type PuzzleOutcome = "clean" | "assisted" | "failed";

export type PuzzleLogEntry = {
  id?: number;
  puzzleId: string;
  packId: string;
  themes: string[];
  outcome: PuzzleOutcome;
  ratingBefore: number;
  ratingAfter: number;
  puzzleRating: number;
  at: number;
};

export type PuzzleBackupData = {
  profile: PuzzleProfile;
  logs: PuzzleLogEntry[];
  installedPackIds: string[];
};

export type PuzzleMode = "adaptive" | "weak" | "theme" | "survival";

export type WeakThemeFocus = {
  theme: string;
  label: string;
  reason: string;
  score: number;
};

export type SurvivalState = {
  active: boolean;
  step: number;
  solved: number;
  strikes: number;
  maxStrikes: number;
  usedIds: string[];
};
