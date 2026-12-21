# AGENTS.md — Chess Mastery

## Project Identity
- **App:** Chess Mastery — greenfield, zero-cost (Rp0/month), local-first PWA chess training platform.
- **Language:** UI & Coach in Bahasa Indonesia (standard English chess terms with clear Indonesian explanations). Communicate with the user in concise Bahasa Indonesia.
- **Isolation:** Never modify, overwrite, or delete the user's previous chess project.

## Session Start Protocol (MANDATORY)
At the start of every session:
1. Read `docs/RESUME.md` (if it exists) and check `git status`.
2. Read `.agents/skills/usage-efficient/SKILL.md`.
3. Read ONLY the relevant sections of `docs/MASTER_SPEC.md` using `rg` or line ranges. Never dump the full spec into context.
4. Selectively load installed skills (`master-learning-tutor`, `antislop-*`, etc.) only for the active phase.

## Non-Negotiable Engineering Rules
- **Chess Correctness:** Every FEN, PGN, move sequence, checkmate claim, and eval orientation MUST be validated deterministically with `chess.js` scripts before saving to production data. Never hallucinate moves or mark unverified content as verified.
- **Zero Paid Dependencies:** No paid AI APIs, paid DBs, or mandatory cloud accounts. Stockfish must run locally in non-blocking Web Workers (`stockfish.wasm`).
- **UI/UX Floor:** Mobile-first, calm, board-dominant, anti-slop (no generic AI gradients, glassmorphism clutter, emoji navigation, fake stats, or dead buttons). Verify rendered UI on mobile (`390x844`) and desktop (`1366x768`) before marking UI tasks done.
- **Security:** Never ask for or store passwords, cookies, OTPs, or tokens in chat or repo files.

## Checkpoint & Handoff Protocol
After every meaningful unit of work (and before ending a session):
1. Run targeted tests and `tsc --noEmit` / build checks. Never suppress failing tests.
2. Create small, coherent local Git commits (do not push remotely without permission).
3. Keep `docs/PROGRESS.md`, `docs/DECISIONS.md`, and `docs/RESUME.md` concise and up to date.
