# Course authoring
Branch on Black responses. Write one decision per position and repertoire context. Explain the changed constraint, its practical consequence and the next objective in natural English. Keep targets hidden during recall. Stop at a useful plan or after resolving a tactic. Separate tested alternatives from unknown legal moves. Verify legal transitions, SAN and engine evidence before publishing. Hold transfer prompts out of Learn.

## Italian source
Author branches as shared arrays of [White SAN plus optional Black SAN, coach, strategic question, positional hint]. Set offset for hidden prefixes and use a distinct tactics scope for the optional repertoire. A position key retains castling and legal en passant. Store move history separately. The compiler rejects repeated positions, conflicting targets, missing notes and unsafe targets. Keep all test positions outside Learn. Do not reuse keys when changing repertoire targets without explicitly migrating memory.

Run `node scripts/italian.mjs --publish` after editing the source, review the diff and run `npm run validate:italian`. The report in docs/research/italian-evidence.json records searches by ID. Stockfish 17.1 Lite single thread, hash 16 MiB, three PVs, White perspective, 200k nodes per position or 1M for critical lines and alternative checks. Scores compare the best evaluation before and after a move. Use only curated graded exceptions. Never infer a mistake from missing data.

## Teaching the Italian

Start with a question the board can answer. Which pawn needs protecting? What did the knight stop defending? In the positional repertoire, 4.d3 protects e4 and keeps the center flexible. In the optional attack, 4.Ng5 tests whether the player can calculate Black’s reply. After 5...Nxd5 the student should see the fork on f7 and the follow-up check. After 5...Na5 the bishop is attacked and the d5 target has disappeared. Present both boards before treating the pattern as learned.

The compiler checks all 14 graded exceptions separately. At the recorded node budget the local cutoffs for loss in centipawns are at most 65 for Valid Alternative, 66–124 for Inaccuracy, 125–299 for Mistake and 300 or more for Blunder. These are pilot authoring thresholds. They only apply to explicitly annotated moves. Test the concrete idea on the board in addition to reviewing the engine scores. For example, verify both fork targets, the check and the three attackers on d5.
