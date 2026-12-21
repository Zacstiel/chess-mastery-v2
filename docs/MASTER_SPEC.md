# CHESS MASTERY — MASTER SPECIFICATION
> **Read selectively.** Use `rg` or section headers (`## §XX`) to read only sections relevant to the active phase. Never load this entire file into context at once.

## §01. Identity, Constraints & Greenfield Rule
- **Working Name:** Chess Mastery (personal, local-first PWA).
- **Primary Language:** Use natural English and standard chess terminology throughout the UI, curriculum, and Coach. Keep chat and user reports in concise Bahasa Indonesia.
- **Greenfield:** Build in a fresh repo. Never modify or delete the user's previous chess project. Brief inspection of the old project is allowed only to avoid past mistakes; reuse code only if independently justified.
- **Zero-Cost Operation (Rp0/month):** No paid AI APIs, no paid DB/hosting, no mandatory cloud accounts. Core features must work offline once cached.
- **Honesty & Quality Floor:** No fake buttons, no dummy stats, no unverified chess content marked verified, no fabricated AI explanations.

## §02. User Profile & Core Goal
- **Goal:** Improve real playing strength—not just streaks/points. Fix "weird/directionless" play (post-opening plans, threat detection, piece improvement, exchanges, calculation, deviations, converting wins, blunder prevention).
- **Priority Openings (Both Sides — Deep Coverage First):**
  1. **White:** London System (solid `1.d4`), Italian Game (classical open `1.e4` for tactical & center fundamentals), English Opening (flexible `1.c4`).
  2. **Black:** Caro-Kann (vs `1.e4`), coherent defense vs `1.d4`, practical responses vs London, `1.c4`, and `1.Nf3`.
- **Assessment:** Never assume Elo. Estimate training level separately from FIDE/Chess.com/Lichess via adaptive interactive placement.

## §03. Product Research & Authorized Chessly Access
- **Efficient Research:** Rely on established knowledge for Chess.com, Lichess, Chessable, ChessTempo, Anki, and Duolingo. Do NOT waste tokens browsing all of them.
- **Chessly Clean-Room Study:** When ready to refine Opening Academy UX/flows (typically Phase 5), pause and request a secure browser handoff for the user's Chessly account.
  - **Strict Rules:** Never ask for passwords/OTP/cookies in chat. Never scrape/bulk-download/copy proprietary content, videos, or visual identity. Extract UX patterns and pedagogical flows only. Save concise notes to `docs/product-research.md`.

## §04. Technical Architecture & Engine
- **Stack (Evaluated Candidates):** TypeScript, React, Vite (PWA), `chess.js`, customizable chessboard (tap + drag, arrows, highlights, promotion, sounds, dark/light, keyboard), `stockfish.wasm` in Web Workers, IndexedDB (`Dexie`), Service Workers.
- **Engine Rules:** Non-blocking Web Worker, request queue & cancellation, position caching, progressive analysis, low-resource mobile mode, graceful crash/failure recovery. Respect Stockfish GPL/open-source license obligations.
- **Content Validation Pipeline:** Every FEN, PGN, move sequence, checkmate claim, and eval orientation MUST be validated deterministically via `chess.js` + engine scripts before entering production data. Separate unverified vs verified content.

## §05. Adaptive Learning Engine & Daily Director
- **Homepage Priority:** Must answer what to practice today, why, current weaknesses, real progress, and offer one primary CTA: **"Start today's training"** (5, 10, 15, 30, 45, 60, 90 min, or custom).
- **Prerequisite Skill Graph:** Track mastery, confidence, independent vs assisted accuracy, response time, recent failures, retention, next review, and transfer performance.
- **Spaced Repetition:** Use open, testable scheduling (evaluate FSRS or SM-2). Differentiate pattern recall vs transfer to unfamiliar positions. Trigger prerequisite fallback on repeated failures.
- **Long-Term Plans:** 7 / 30 / 90-day goal-based plans + weekly unseen-position reassessments.

## §06. Curriculum & Opening Academy
- **Complete Academy (Modules A–J):** A. Fundamentals, B. Board Vision, C. Tactical Mastery, D. Checkmating Patterns, E. Opening Principles, F. Positional Chess, G. Middlegame, H. Calculation, I. Endgame, J. Competitive Play.
  - *Lesson structure:* Objective -> Prereq -> Short explanation -> Interactive demo -> Guided -> Independent -> Common mistakes -> Transfer exercise -> Review.
- **Opening Academy (Deep before Broad):** Start deep on the Priority Openings (§02) before expanding the full catalog (Ruy Lopez, QG, Sicilian, QGD, KID, etc.).
  - *Required per course:* Purpose, move orders, piece placement, pawn breaks, deviations, traps, middlegame/endgame transitions, model games.
  - *Training Modes:* Learn, Guided, Memory, Random Response, Deviation, Punish the Mistake, Repertoire Survival, Play from Opening, Reverse Perspective, Middlegame Transition, Spaced Repetition, Personal Repertoire Editor (PGN import/export, transpositions).
  - *Smart Grading:* Distinguish Repertoire Move vs Valid Alternative vs Playable vs Inaccuracy vs Blunder. Never mark valid alternatives as blunders.

## §07. Scenario, Thinking, Blunder & Calculation Trainers
- **Scenario Academy (Multi-move 5–20 moves, includes quiet/preventative best moves):**
  1. Opening Problems, 2. Threat Recognition, 3. Defending Difficult Positions, 4. Converting Wins, 5. Positional Decisions, 6. Attacking, 7. Time Pressure, 8. Realistic Uncertainty (no forced tactic exists).
- **Thinking Process Trainer:** Structured pre-move checklist (opponent's last move -> threats -> king safety -> hanging pieces -> CCT -> candidates -> opponent's best reply -> blunder check). Gradually fade prompts.
- **Blunder Prevention:** Track recurring error profile (hanging pieces, knight forks, missed threats, premature attacks, etc.) and auto-weight drills.
- **Calculation & Visualization:** Lock board until variation is entered, compare predicted vs actual position, coordinate/blindfold drills.
- **Positional Trainer:** Curated explanations for strategic positions where engine score alone is insufficient.

## §08. Free Personal Coach (English)
- **Architecture:** Deterministic rules + Stockfish PV + tactical motif detection (hanging piece, fork, pin, skewer, missed mate, eval drop above 150cp) + curated lesson templates. Zero paid LLM dependency.
- **Behavior:** Natural English, 5-level progressive hints (guiding question -> highlight area -> concept -> candidates -> solution). If a nuanced move cannot be explained reliably, show concrete verified variation and admit uncertainty—never hallucinate prose.

## §09. Puzzles, Game Review, Sparring & Endgame Lab
- **Puzzles:** Scalable ingestion pipeline using open datasets (e.g., Lichess puzzle DB, verify license). Downloadable offline packs (never bloat initial bundle). Adaptive rating, themes, survival, weak-theme focus.
- **Game Review & Personal Mistake Lab:** PGN/FEN/public API import, eval bar/graph, transparent move classification, post-game workflow (user marks critical moments first -> compare -> interactive retry -> convert to spaced-repetition Mistake Lab).
- **Computer Sparring:** Plausible weak-to-strong bot profiles (not absurd random moves), custom positions/openings/clocks, sparring objectives.
- **Endgame Lab:** Fundamental mates, opposition, Lucena/Philidor, conversion, saving draws (holding a theoretical draw = pass). Optional tablebase when online, local fallback offline.

## §10. UI/UX Standards (Anti-Slop, Mobile-First)
- **Aesthetic:** Focused, calm, premium, intentional. Board visually dominant; zero unnecessary scrolling during a move.
- **Strict Bans:** Generic AI gradients, glassmorphism everywhere, decorative clutter, fake feeds, emoji navigation, bloated dashboard cards, non-functional menus.
- **Navigation:** Home, Learn, Openings, Practice, Play, Analysis, Progress (adapted cleanly for mobile—do not cram 7 items into one tiny bottom bar).
- **Visual QA:** Verify via real browser screenshots on `360x800`, `390x844`, `412x915`, `768x1024`, `1366x768`, `1920x1080` (check overflow, touch targets, contrast, board visibility).

## §11. 11-Phase Roadmap & Hard Stop
- **Phase 0:** Isolated repo, skills discovery, Git, `ROADMAP.md`, `PROGRESS.md`, `DECISIONS.md`, `RESUME.md`.
- **Phase 1:** Concise product research (`docs/product-research.md`) + UX blueprint.
- **Phase 2:** Functional foundation (Board, `chess.js`, Stockfish Worker, Dexie, responsive shell, tests).
- **Phase 3 (VERTICAL SLICE + HARD STOP):** Complete polished loop: Placement Assessment -> Home ("Start today's training") -> London System (Learn, Guided, Independent, Deviation) -> 1 Scenario -> English Coach feedback -> Dexie persistence + Review scheduling -> Resume. **STOP HERE FOR USER VISUAL & MOBILE REVIEW.**
- **Phase 4–11 (Post-Approval):** 4. Adaptive Engine/FSRS -> 5. Opening Academy (Italian, English, Black + optional Chessly UX handoff) -> 6. Scenario/Thinking/Blunder/Positional/Calc -> 7. Puzzle Pipeline -> 8. Game Review & Mistake Lab -> 9. Sparring & Endgame Lab -> 10. Curriculum Expansion -> 11. Polish, PWA Offline & Full Regression QA.

## §12. Testing & Checkpoint Files
- **Mandatory Docs:** `AGENTS.md`, `docs/ROADMAP.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/RESUME.md`.
- **Tests:** Unit (chess rules, SM-2/FSRS, eval orientation), Integration (persistence, offline, worker failure), E2E (complete user journeys). Never suppress failing tests.
