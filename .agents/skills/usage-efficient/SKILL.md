---
name: usage-efficient
description: Enforces strict token hygiene, selective file reading, multi-model delegation, script-based chess data generation, and compact checkpointing across Codex sessions.
---

# Usage-Efficient Development Rules

## 1. Context Hygiene
- Never read entire large files, `node_modules`, `dist`, lockfiles, or generated artifacts. Use `rg` and targeted line ranges only.
- Filter verbose terminal outputs; pipe or inspect only failing lines.
- Keep `docs/RESUME.md` under 100 lines and `docs/PROGRESS.md` concise.
- Cache research findings in `docs/product-research.md`; never re-research completed topics.
- Avoid unnecessary browser screenshots; capture only at visual QA checkpoints.

## 2. Model Routing & Subagent Delegation
Discover actual available models before delegating; never invent model names or pricing.
- **Strongest Model (Primary):** Architecture, `stockfish.wasm` Web Worker concurrency, FSRS/SM-2 scheduling math, blunder classification, complex debugging, final integration review.
- **Economical/Fast Model (Subagents):** Presentational React/Tailwind components with clear specs, basic unit tests, static Indonesian copy, data formatting, accessibility/mobile layout checks, isolated bug reproduction.
- **Delegation Guardrails:**
  - Max 2 concurrent subagents, narrowly scoped, fresh context, zero overlapping file ownership.
  - No delegation for trivial edits; no recursive agent spawning.
  - Always verify subagent output before integrating.

## 3. Zero-LLM Data Pipelines
- Never use an LLM to manually write long opening trees, FEN lists, or puzzle datasets.
- Write deterministic Node/Python scripts with `chess.js` to fetch, parse, validate, and output clean JSON.

## 4. Incremental Execution & Recovery
- Build in small vertical slices; run targeted tests per slice and full regression tests at phase milestones.
- If approaching usage limits: stop starting new features, stabilize current code, run tests, commit verified work, and record the exact next action in `docs/RESUME.md`.
