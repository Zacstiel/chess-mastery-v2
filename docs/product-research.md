# Riset produk dan blueprint UX

Catatan Phase 1 berdasarkan pengetahuan umum tentang produk. Studi Chessly dijadwalkan pada Phase 5, jika dibutuhkan, melalui serah terima browser dan aturan clean-room di §03.

| Produk | Pola yang berguna | Keputusan untuk Chess Mastery |
| --- | --- | --- |
| Chess.com | Game Review menghubungkan momen kritis dengan analisis dan kesempatan mencoba ulang | Minta pengguna memilih momen kritis sebelum melihat saran. Jadikan kesalahan yang relevan bahan review |
| Lichess | Analysis Board memudahkan eksplorasi variasi, dan puzzle per tema memusatkan latihan | Pertahankan papan sebagai fokus dan beri akses ke variasi serta latihan yang sesuai dengan motif kesalahan |
| Chessable | Latihan mengulang langkah dari posisi tertentu dan menguji ingatan repertoar | Terapkan recall aktif, lalu uji alasan langkah dan kemampuan menghadapi deviasi |
| Anki | Antrean review berdasarkan jadwal membantu menjaga retensi | Pisahkan jadwal recall posisi dikenal dari uji transfer. Catat jawaban mandiri dan jawaban dengan petunjuk secara terpisah |

## Blueprint alur Phase 3

1. **Placement.** Sajikan posisi interaktif dengan satu tugas per layar. Gunakan hasil untuk memilih titik mulai latihan. Tampilkan estimasi level latihan sebagai hasil sementara.
2. **Home.** Utamakan tombol **Start today's training**, alasan pemilihan latihan, dan pilihan durasi. Tampilkan progres yang sudah tercatat dan berikan jalur untuk melanjutkan sesi yang tersimpan.
3. **London System.** Tampilkan tujuan singkat dan demo, lalu tugas Guided, Independent, dan Deviation. Setelah pengguna menjawab, jelaskan tujuan langkah dan bedakan langkah repertoar dari alternatif yang valid.
4. **Scenario.** Sajikan satu posisi dengan tujuan konkret. Pertahankan posisi dan giliran saat pengguna berpindah layar. Tampilkan petunjuk Coach bertahap dan umpan balik dalam bahasa Inggris dengan variasi terverifikasi saat diperlukan.
5. **Review dan resume.** Akhiri sesi dengan kelemahan yang teramati dan jadwal review. Simpan posisi, kemajuan, dan status bantuan lokal. Saat dibuka kembali, tawarkan lanjut dari tugas terakhir yang tersimpan.

## Tata letak dan pemeriksaan

- Mobile memakai papan selebar ruang yang tersedia, instruksi singkat di atas, dan kontrol di bawah. Aksi utama, giliran, dan status langkah terlihat tanpa menggulir selama pengguna memilih langkah. Navigasi mobile menampilkan Home, Learn, Practice, dan More. Openings, Play, Analysis, dan Progress dapat diakses dari More setelah siap.
- Desktop menempatkan papan di sebelah panel instruksi, petunjuk, atau riwayat. Papan mendukung tap, drag, dan keyboard. Fokus terlihat jelas dan status petak terpilih dapat dibedakan lewat bentuk serta warna.
- Sediakan status saat engine memproses posisi atau gagal merespons. Langkah papan tetap bisa dipakai saat analisis berjalan. Beri opsi mencoba ulang ketika analisis gagal, dan beri tahu pengguna jika progres gagal disimpan.
- Verifikasi tampilan browser pada enam viewport §10. Cek overflow, target sentuh, kontras, dan visibilitas papan. Uji alur placement sampai resume dengan reload dan cek bahwa progres lokal benar-benar pulih.

---

# Chess Mastery — Curriculum & Pedagogical Content Research

Supplied by the user for the Phase 3 checkpoint. The sample lines below are research inputs. See the validation notes for the playable version.

Target audience: Improving club-level players (approximately 600–1600 Elo) who struggle with opening recall, positional understanding, and middlegame planning.

Primary objective: Teach players how to play positions, not merely memorize opening sequences.

## 1. Curriculum & Syllabus Architecture

Chessly's publicly available opening syllabi organize content around recognizable opponent setups, branching variations, guided exercises, strategic quizzes, and model games. Its teaching philosophy also emphasizes narrowing the repertoire to build deeper positional familiarity.

### Recommended curriculum structure

- Course: A complete opening repertoire.
- Chapter: A major opponent setup or pawn structure.
- Unit: A specific strategic problem or variation.
- Lesson: An annotated sequence with critical decisions.
- Scenario: Practical continuation into the middlegame.

Structure each chapter around:

- Core setup and strategic philosophy.
- Common opponent responses.
- Practical deviations and punishable mistakes.
- Typical tactical patterns.
- Middlegame plans and illustrative games.

### Line-pruning rules

- Default to 6–12 full moves per opening variation.
- Extend further only when necessary to resolve a concrete tactical problem.
- Prioritize frequently encountered club-level responses.
- Teach one reliable repertoire response before introducing alternatives.
- Merge transpositions into shared positions.
- Stop when the learner understands the resulting structure, piece placement, and next practical objective.

## 2. Explanation & Coaching Formula (How Moves Are Taught)

Chessly pairs instructional material with annotated positions and exercises that reinforce understanding.

For every critical move, use this original coaching formula:

| Component | Purpose |
| --- | --- |
| Purpose | Why are we playing this move? |
| Position | Which squares, pawns, or pieces matter? |
| Threat | What is the opponent attempting? |
| Mistake | What common error should we avoid? |
| Continuation | What is our next practical objective? |

Example coaching annotation:

> Develop the bishop outside the pawn chain before playing e3. This preserves its activity and establishes control over e5. Your next objective is to reinforce the center and complete kingside development.

Use concise, position-specific explanations rather than unexplained engine evaluations.

### Move classification

- Repertoire move: The recommended continuation.
- Valid alternative: A sound move with a different strategic approach; explain the trade-off without marking it wrong.
- Inaccuracy: A playable move that unnecessarily compromises the position.
- Mistake: A move that creates a significant tactical or positional problem.
- Blunder: A move that permits a decisive tactical or material loss.

## 3. Active Learning & Retention Content Design

Chessly publicly documents guided drills, comprehension quizzes, and randomized cross-chapter practice.

Chess Mastery should extend this into five complementary training modes:

| Mode | Content design |
| --- | --- |
| Learn | Annotated variations with strategic explanations. |
| Guided Drill | Reconstruct moves using contextual coaching. |
| Independent Recall | Recall moves without prompts. |
| Deviation | Respond to unfamiliar opponent moves using principles. |
| Quiz/Review | Solve critical positions, identify threats, and explain plans. |

### Five-level progressive hints

Example: identifying a central break in the London.

- Strategic cue: Improve your central influence.
- Positional cue: Challenge Black's pawn on d5.
- Piece cue: Consider advancing your e-pawn.
- Destination cue: Examine e4.
- Solution: Play e4; explain why it works now.

Schedule reviews after 1, 3, 7, 14, and 30 days, shortening intervals after failures. Track unassisted recall separately from assisted completion.

## 4. Bridging Opening to Middlegame (Fixing "Directionless Play")

Every opening unit should end with a 5–10 move playable scenario beginning at a realistic opening endpoint.

Scenario requirements:

- Identify the opponent's immediate threat.
- Evaluate pawn structure, king safety, and poorly placed pieces.
- Choose a strategic objective.
- Execute a concrete plan against plausible resistance.
- Reassess when the opponent changes the position.

Include central pawn breaks, kingside attacks, queenside expansion, prophylaxis, and piece improvement.

Evaluate strategic coherence alongside tactical accuracy. Accept multiple sound continuations instead of forcing a single engine principal variation.

## 5. Phase 3 Content Blueprint: London System (Unit 1 + 1 Scenario)

### Unit 1 — Building a Flexible London Setup

Learning objective: Establish a stable center, develop efficiently, and recognize when automatic London development becomes inappropriate.

Core repertoire:

1. d4 d5 2. Bf4 Nf6 3. e3 e6
4. Nf3 c5 5. c3 Nc6 6. Nbd2 Be7
7. Bd3 O-O 8. O-O

Critical teaching points:

- Bf4: Develop outside the pawn chain.
- c3: Reinforce d4 against central pressure.
- Nbd2: Support future central expansion.
- Bd3: Develop toward the kingside.
- Castling: Secure the king before initiating active play.

Practical deviation — Early queen pressure:

1. d4 d5 2. Bf4 Nf6 3. e3 c5
4. c3 Qb6 5. Qb3 Qxb3 6. axb3

Teach recognition of pressure on b2, the queen-exchange option, and exploiting the open a-file. Explain that ...Qb6 is a legitimate challenge, not a blunder.

### Scenario 1 — Preparing the Central Break

Starting position: Main variation after 8...b6.

Objective: Open the center after completing development.

| Move | Critical decision |
| --- | --- |
| 9. Re1 Bb7 | Prepare central expansion. |
| 10. e4 dxe4 | Initiate the pawn break. |
| 11. Nxe4 Nxe4 | Calculate central exchanges. |
| 12. Bxe4 Rc8 | Maintain active piece placement. |
| 13. dxc5 Bxc5 | Resolve central tension. |
| 14. Qc2 | Coordinate pressure toward h7. |

Mastery criterion: Execute the plan without hints and explain when an e4 break is appropriate versus premature.

Implementation note: Public Chessly materials establish the observed educational patterns. The depth limits, coaching formula, hint ladder, review schedule, repertoire, and scenario above are original design recommendations, not extracted proprietary lessons. Validate all sample continuations and alternative moves with chess.js and Stockfish before publication.

## Phase 3 validation notes

The user supplied the research for this checkpoint. No authenticated Chessly session was used.

- The playable London unit follows the proposed main line and early queen pressure branch. After Qb3, Black can play ...c4. The illustrative exchange ...Qxb3 gives White doubled b-pawns and a half-open a-file, with a black pawn still on a7.
- In the proposed scenario, after 9.Re1 Bb7, Stockfish 17.1 Lite at depth 16 evaluated 10.e4 as a drop from +0.32 to −1.11 from White’s perspective. The reply 10...cxd4 exploits the tension. Later in the draft, 11...Nxe4 misses ...cxd4, and 14.Qc2 overlooks Bxh7+.
- The revised scenario starts at the same position after 8...b6. White trades a knight, pushes the d-pawn with tempo, then challenges d5 once the d4 target is gone.

```text
9. Ne5 Nxe5 10. dxe5 Nd7 11. e4 d4 12. Rc1 f6
13. exf6 Bxf6 14. Nf3 e5 15. Bg3
```

Run `npm run validate` to regenerate the training data from strict SAN. The script checks model positions at depth 16, alternative positions at depth 13 with a deeper pass at 15 near the grading boundary, legal replies and specific attacks. Engine scores are finite-depth estimates.
