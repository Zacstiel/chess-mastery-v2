# Training audit
Direct guest observation on chessreps.com/opening/london included depth selection, an alternative, retry, automatic replies, a complete line and Practice after unlock. A sample changed notes around 650 ms. A mobile note could hide the task in its own scroll area. Practice withheld the answer. Account sync, delayed intervals, premium play and later unlocking remain unverified.
The [catalog](https://www.chessreps.com/) and [London guide](https://www.chessreps.com/openings/london-system) separate discovery from theory. The [author guide](https://www.chessreps.com/course-author-guide) documents a single repertoire, notes on student decisions and branching by the opponent. [About](https://www.chessreps.com/about) describes FSRS and Lichess coverage. Chess Mentor source inspection found legal destinations, selection feedback, reduced motion and timed demos. Keep the v2 board and use only the interaction principles.

Current at de54b46 | Benchmark | Problem | Recommendation | Priority
---|---|---|---|---
Neutral Home routes to Curriculum | Direct playable course | Opening discovery costs taps | Offer Italian directly | P0
TrainingView locks played until next() | Automatic opponent | Six Continue taps for six White decisions | Advance on legal target | P0
Mobile explanation collapsed, five desktop headings | Contextual notes | Attention split | Explain the last change and one goal | P0
Alternative can earn recall credit | One retry | Quality and memory mixed | Separate both signals | P0
Session count across stages | Line progress | Long queue obscures goal | Count local decisions | P1
Review after advance | Practice hides answer | Risk of recognition by arrow | Withhold cues on tests | P1

No mandatory Check, Analyze or confirmation in current Learn. Preserve optional help. Local Chromium from daily Start after selecting Italian, mobile then desktop. CTA to square 390/347 ms, median pointerup to next feedback frame 29.5/24 ms, board width 366/560 px, shift 0. Single run, not phone hardware. Before images in external QA folder.

## Italian coverage
The anonymous Explorer request returned 401. Used the [Lichess CC0 database](https://database.lichess.org/) instead. First 16 MiB of standard/lichess_db_standard_rated_2025-01.pgn.zst (SHA-256 6420cf36861ef9b067e3e1af92126f3b9fef87931ef7425ec3aa91b723d6352d), intentional partial stream. Of 52,043 newline-terminated move records, 11,976 rated blitz/rapid games had both players rated 1000–1600 inclusive. Stripping clocks, comments, annotations and move numbers yielded 617 exact e4 e5 Nf3 Nc6 Bc4 prefixes with a reply. Nf6 208, Bc5 174, h6 115, d6 45, Nd4 31. The sample guided the branch order and h6 transfer test. It is a time-local convenience sample. Deeper branches are curated, with no percentages presented as population estimates. No usernames or games shipped.

## Italian pilot observation

Same local Chromium setup, daily Start to six White moves. A fresh user chose Skip to Home. The old unit required prior course selection. Measured pointer release to the first animation frame after the status changed. These are samples from an emulated browser, sensitive to host load, without network travel or physical touchscreen latency.

Metric | 390×844 before → pilot | 1366×768 before → pilot
---|---|---
Required non-board clicks after Start | 6 → 0 | 6 → 0
Time to playable board, ms | 390 → 492 | 347 → 515
Median feedback, ms | 29.5 → 23.5 | 24 → 23
Board width, px | 366 → 366 | 560 → 560
Board displacement, px | 0 → 0 | 0 → 0

The final run took longer to open the board. Avoid inferring a speedup in loading. Measured move feedback ranged from 13 to 92 ms on mobile and 17 to 42 ms on desktop. White could act again or see completion after a median 679.5 / 667.5 ms including the automatic reply. An earlier cold audio startup delayed first feedback by up to 274 ms in mobile emulation. The pilot now paints first. A separate probe recorded two running audio cues for e4 and e5.

- A–B. Skip to Home, Start, six White moves, zero clicks off board. Previous instructions stay in History. Feedback appears above the updated instruction. No board displacement across sampled frames.
- C–E. Legal alternatives, unverified moves and tactical errors return to the same board with zero recovery clicks. Five progressive hints, ending in a move. The Polerio test recorded Nxf7 as the first choice with two attempts and no independent credit after correction.
- F–H. Restart, reload during a reply, export, restore, first due recall after an 11-minute clock advance and stale-tab rejection. Learn records assisted exposure. Correcting an error does not rewrite the first answer.
- I–J. Prepare offline, disconnect, reopen the Italian chunk and resume. Reaching the same decision by different move orders reuses a single card. The transfer quiz starts from positions absent from Learn.
- Extra touch run through 96 White decisions across 19 paths, mixed drill, puzzle access, Practice, drag and history. No instruction overflow reported at 390×844. Reviewed the old and new boards, picker, alternative, defensive correction, completion and test on both screens.

Personal playtest should assess the pace of the reply, whether the change in d5 control is clear and whether a learner recognizes it again after a day and a week. Browser checks do not establish long-term learning gains. Authenticated ChessReps sync and retention remain unverified.
