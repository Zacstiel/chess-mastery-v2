# Progres

- Setup dan Phase 0–1 selesai pada 694af81.
- Phase 2 selesai. Papan analisis interaktif, tema dan suara, Stockfish lokal, navigasi langkah, ekspor PGN, sesi Dexie dan cache PWA tersedia.
- TypeScript dan build produksi lulus. Enam tes unit dan empat skenario Playwright lulus, termasuk promosi, pemulihan worker, HTTP tanpa SharedArrayBuffer, serta muat ulang sesi dan engine offline di localhost.
- QA visual Chromium 390×844 dan 1366×768 lulus. Papan dan aksi utama terlihat tanpa scroll. HP diuji melalui emulasi sentuh. Audit enam ukuran dijadwalkan Phase 11.
- Bahasa produk beralih ke Inggris. Pada HP, koordinat file berada di bawah papan dan mengikuti orientasi serta lebar papan.

## Phase 3

- Checkpoint menggunakan dokumen riset dari pengguna. Unit London berbahasa Inggris mencakup placement adaptif, Home, Learn, Guided, Independent, Deviation, skenario tujuh keputusan, kuis, Coach dan review lokal.
- Validasi chess.js dan Stockfish lulus untuk 18 posisi latihan dan 694 pilihan langkah. Skenario memakai Ne5 sebelum e4 untuk menghindari masalah taktis pada d4.
- Build dan pemeriksaan TypeScript, 14 tes unit, serta 5 skenario Playwright lulus. Alur mencakup alternatif valid, kesalahan, lima petunjuk, reload, kuis dan review jatuh tempo.
- QA visual Chromium 390×844 dan 1366×768 selesai. Review pengguna selesai.

## Phase 4

- Learn mewajibkan langkah di papan sebelum penjelasan dan Continue. Enam tahap di Home dapat dibuka ulang dengan progres masing-masing. Sesi harian bisa dilanjutkan terpisah.
- FSRS lokal, antrean Review, program 7/30/90 hari, tujuh skill, latihan prasyarat, dan penilaian posisi baru mingguan tersedia. Detail berada di Review, Plan, dan Skills.
- Validasi chess.js dan Stockfish mencakup 18 posisi unit serta 15 posisi transfer, total 1.309 pilihan langkah. QA Chromium 390×844 dan 1366×768 mencakup Home, Learn dan ketiga panel.
- TypeScript, build PWA, 23 tes unit dan 6 skenario Playwright lulus, termasuk migrasi, jadwal, input sentuh, reload dan resume. Review pengguna selesai.

## Phase 5

- Skills tidak lagi memotong Next review. Home tetap menampilkan satu unit aktif dan tautan Openings. Katalog memuat empat unit Putih dan lima unit Hitam.
- Putih mencakup dua unit London, Italian Pianissimo dan English Reversed Sicilian. Hitam mencakup Caro-Kann Advance, QGD Orthodox, anti-London, respons English dan Réti.
- Kesembilan unit mendukung enam tahap, Coach, FSRS, skill, bookmark dan Daily Director. Validasi chess.js dan Stockfish lulus untuk 153 posisi latihan termasuk 23 posisi transfer unik dan 5.348 pilihan legal.
- TypeScript, build PWA, 49 tes Vitest dan 8 tes Playwright lulus. QA Chromium 390×844 (emulasi sentuh) dan 1366×768 mencakup Home, Skills, Openings, Learn kedua warna, Coach, Scenario, Quiz dan Review. Berhenti setelah Phase 5.

## Phase 6

- Learn membedakan penghitung tahap dan sesi. Teks Caro-Kann sudah memakai “development idea” dan dilindungi tes browser.
- Train memuat 40 latihan dalam lima modul. Delapan skenario memiliki lima keputusan per skenario. Thinking, Blunder, Positional dan Calculation masing-masing memuat delapan latihan. Hints, FSRS, skill dan Daily Director terintegrasi.
- chess.js dan Stockfish memvalidasi 72 keputusan baru dan 2.559 pilihan legal. TypeScript, build PWA, 62 tes Vitest dan 10 tes Playwright lulus. QA visual Chromium pada 390×844 dan 1366×768 mencakup Home, Train, Scenario, Thinking dan Calculation.
- Berhenti setelah Phase 6.

## Pre-Phase 7 Hardening

- Commit `df9ea3e` memperbaiki antrean serial `save()` dan debounce/state in-memory (`Type SAN`, timer skenario), empat bug `Calculation` (sinkronisasi `Tap board ↔ Type SAN` + notasi bernomor, validasi warna & legalitas promosi, forgiving SAN tanpa penalti FSRS untuk salah sintaks, fallback `assess()`/`parseInfo()` untuk forced mate & `mate 0`), spoiler Check 7 `Thinking Process`, pengecualian tahap `Guided` dari `mastery`, label transposisi lintas-course dan backfill `cardKey` migrasi v4, pemindahan CSS `.train-link`, tombol dismiss sesi/review yang diparkir, serta perbaikan minor `DrillView`.
- Commit `83187d7` menghadirkan persistent singleton Stockfish worker (`searchPosition` dengan antrean `stop` tanpa `Clear Hash` antar-ply), `CacheFirst` runtime caching PWA untuk `/engine/*` (`stockfish-engine`), lazy-load JSON per unit/modul (`src/units/*.json`, `src/unit-skills.json`), dan `safeSan` tervalidasi pada `drills-blunder.json` untuk memutus ketergantungan `blunder.ts → lessons`.
- Commit 3 menambahkan tombol interaktif `Show refutation` pada kesalahan (`Mistake`/`Blunder`) di `TrainingView` dan `DrillView`, ringkasan `Recurring pattern` dari `riskProfile()` di `Skills`, input inline pengganti `window.prompt()`, `<title>` dinamis, serta backup lokal `Export / Import JSON` tervalidasi dengan pemulihan `Date` `ts-fsrs`.
- Seluruh pemeriksaan lulus (`tsc --noEmit`, `npm run validate`, Vitest 15 file / 75 tes, `vite build`, Playwright E2E 10/10, serta QA visual Chromium `390×844` dan `1366×768` tanpa overflow horizontal). Siap lanjut ke Phase 7.

## Phase 7

- Commit `5f5c846` menambahkan pipeline ingestion & validasi deterministik (`scripts/ingest-puzzles.mjs`, `scripts/validate-puzzles.mjs`, `npm run validate:puzzles`) berbasis dataset **Lichess Open Puzzle Database (CC0 1.0)** via mirror GitHub CC0 (`mcognetta/lichess-combined-puzzle-game-db`, file mentah di `/tmp` tidak di-commit). Terverifikasi 280 puzzle unik (rating 600–1600, 17 ditolak Stockfish `MultiPV 2` depth 12/14) dalam 5 pack unduhan offline (`public/packs/*.json`, total ~122,5 KB) + `LICENSE.txt` dan `manifest.json`, dikecualikan dari precache Workbox (`globIgnores: ["engine/stockfish.*", "packs/**"]`).
- Commit `7f3afe8` meningkatkan Dexie ke skema `version(2)` dengan 4 tabel terpisah (`puzzlePacks`, `puzzles`, `puzzleProfile`, `puzzleLogs`) tanpa mengubah tabel v1, menambahkan engine adaptif murni (`src/puzzles.ts`) termasuk auto-accept segala langkah skakmat legal, mode **Survival** 3 nyawa, pemetaan kelemahan `riskProfile()` (`director.puzzleFocus()`), store unduhan atomik + cek SHA-256 (`src/puzzleStore.ts`), serta kompatibilitas Export/Import backup `schemaVersion: 2` (menerima backup v1 & v2).
- Commit 3 menghadirkan rute lazy `/#puzzles` (`PuzzlesView.tsx`, `PuzzlePackManager.tsx`, `puzzles.css` — chunk terpisah `20.79 kB` JS / `8.88 kB` CSS), kartu **Tactical Puzzles** di bawah 5 modul `TrainHub` (`.train-module__puzzles-btn`), tautan *weak-theme* di drawer `Skills`, serta `e2e/puzzles.spec.ts` (unduh pack, error offline saat unduh, reload offline Dexie, solve dengan Hint, dan mode Survival).
- QA visual Chromium `390×844` dan `1366×768` menemukan dan memperbaiki override tinggi/padding `header.puzzles-head`, tinggi/lebar `aside.puzzles-side`, susunan vertikal `.puzzles-turn`, serta kerapatan mode/stat mobile sehingga papan 8×8 dan kontrol tampil utuh tanpa scroll horizontal. Seluruh verifikasi lulus (`tsc --noEmit`, `npm run validate`, `npm run validate:puzzles`, Vitest 17 file / 94 tes, `vite build`, precache `52 entries / 1199.71 KiB`, Playwright E2E 12/12). Siap masuk Phase 8.

## Phase 8

- P8.1–P8.3 menambahkan impor PGN multi-partai, tabel Dexie v3, backup v3 dan analisis Stockfish lokal yang dapat dijeda. Posisi dengan satu langkah legal mewarisi evaluasi kelanjutannya.
- P8.4–P8.5 mencakup penandaan mandiri atau Skip to analysis, grafik, Coach, preview jalur, Mistake Lab, hint bertingkat, FSRS dan profil motif. Kartu dipisahkan dari partai agar tetap tersedia saat riwayat dihapus.
- P8.6 mencakup regresi migrasi v2, backup v1/v2/v3, muat ulang offline, latihan harian dan pemeriksaan anggaran build. Chunk Review 25,08 kB JS dimuat saat dibutuhkan. Entry 229,08 kB (+0,48 kB), store 103,36 kB dan precache 1.186,62 KiB, turun dari 1.199,71 KiB.
- TypeScript, build PWA, 108 tes unit, validasi opening/trainer, 280 puzzle dan validate:review lulus. Stockfish dan chess.js memeriksa orientasi kedua sisi, satu-satunya langkah legal serta empat skakmat langsung. Uji tambahan pada emulasi HP menggunakan partai 40 langkah dari sisi Hitam untuk memeriksa penandaan, cancel, reload dan resume.
- Seluruh 15 tes Playwright lulus. QA Chromium pada 390×844 (emulasi sentuh) dan 1366×768 mencakup Home, impor, self-review, Coach dengan refutasi dan Mistake Lab. Tidak ada overflow horizontal dan CTA Home terlihat utuh. Berhenti di Phase 8.

## Phase 9

- P9.1 · Isolate bot UCI settings and fix review chips and evaluation rail.
- P9.2 · Persist matches and endgame cards with Dexie v4 and backward-compatible backups.
- P9.3 · Add five bounded bot presets, adaptive sparring, clocks and takebacks.
- P9.4 · Connect progressive sparring hints and replayable PGN handoff to Game Review.
- P9.5 · Generate exact offline KPK bitbase and verify sixteen endgame exercises.
- P9.6 · Connect playable Endgame Lab to local WDL, FSRS and daily practice.
- P9.7 · Jam dan papan sparring terlihat utuh, warna serta nomor langkah mengikuti posisi awal. Perkuat pemulihan worker, validasi backup dan uji migrasi v2/v3 ke v4.
- Lulus TypeScript, build produksi, 121 tes unit, 20 tes Playwright, validasi opening/trainer, 280 puzzle, Review dan 16 endgame dengan chess.js serta Stockfish. Resume offline diuji sesudah cache aktif.
- QA Chromium 390×844 (emulasi sentuh) dan 1366×768 mencakup Self-Review, mainline dengan eval bar, setup, sparring dan Endgame Lab dengan hint. Chip aktif konsisten, papan terlihat utuh, tanpa overflow horizontal.
- Precache 1.194,78 KiB, entry 230,46 kB, store 104,31 kB. KPK tidak masuk precache. Rata-rata 0,017 ms per lookup pada 6.000 pencarian dengan emulasi CPU Chromium 4× lebih lambat. Belum diuji di HP fisik. Berhenti di Phase 9.

## Phase 10 — Batch 1 & 2 (Modul A–E)

- Commit `9ba6da8`: perbaikan audit minor (`enqueueDbWrite` pada `handoff.ts` dan `Review.tsx`, fallback `san || moves[0]` di `endgame/judge.ts`, `cacheableResponse: { statuses: [0, 200] }` pada aturan runtime cache `play-endgame`, `game-review`, `extended-font`, dan `curriculum`), upgrade Dexie ke `version(5)` (`curriculumProgress`, `curriculumAttempts`), backup `schemaVersion: 5` (kompatibel impor v1–v4), serta katalog ramping A–J (`src/modules/catalog.ts`) dengan graf prasyarat adaptif yang mengakui progres eksisting (Placement, Opening Academy, Puzzles, Endgame Lab, Sparring, Game Review).
- Commit `b382bc1`: engine pelajaran murni (`src/modules/engine.ts`, auto-accept segala langkah skakmat legal, feedback *common mistake* + refutasi, FSRS tanpa penalti tahap `Guided`, dan mode **Test out** langsung ke Transfer), rute lazy `/#curriculum` (`Curriculum.tsx`, `CatalogUI.tsx`, `curriculum.css`), kartu `Academy Curriculum` di `TrainHub.tsx` (Home tetap bersih), dan 14 unit test (`src/modules/curriculum.test.ts`).
- Commit `16293ab`: generator & validator deterministik (`scripts/curriculum.mjs`, `scripts/curriculum-source.mjs`, `npm run validate:curriculum`) memakai `chess.js` + Stockfish 17.1 Lite untuk **Modul A–E** (5 modul × 3 pelajaran = 15 pelajaran lengkap, 15 demo, 45 latihan terverifikasi dengan FEN unik, alternatif valid ≤65 cp, hint bebas spoiler, dan balasan refutasi terverifikasi) di `src/modules/data/module-{a..e}.json` yang di-lazy-load dinamis via `src/modules/loader.ts` + tes integritas `src/modules/modules.test.ts`.
- Commit 4 (`cc83766`): `e2e/curriculum.spec.ts` (390×844 & 1366×768: kredit Placement, alur penuh A1 + common mistake/refutasi + hint, Test out skakmat D1, dan reload offline Dexie + runtime cache), pembaruan uji migrasi Dexie v2/v3/v4 → v5 di `e2e/review.spec.ts`, poles label `Solved`, serta QA visual Chromium 390×844 & 1366×768 tanpa overflow horizontal.

## Phase 10 — Batch 3 (Modul F–J, Integrasi Director/Skills & QA Akhir — SELESAI)

- Commit 5 (`69a29b6`): menambahkan **Modul F (Positional Chess)**, **G (Middlegame Planning)**, **H (Calculation)**, **I (Endgame Mastery)**, dan **J (Competitive Play)** ke `scripts/curriculum-source.mjs` serta menghasilkan `src/modules/data/module-{f..j}.json` (15 pelajaran baru, 15 demo, 45 latihan baru; total **10 modul, 30 pelajaran, 90 latihan unik terverifikasi `chess.js` + Stockfish 17.1 Lite** lewat `npm run validate:curriculum`). Mengaktifkan seluruh F–J (`status: "ready"`) + lazy dynamic import di `src/modules/loader.ts`, menambahkan kredit prasyarat adaptif dari trainer Phase 6 (`positionalDone`, `scenarioOrThinkingDone`, `calculationDone`), dan memperluas `modules.test.ts` (90 latihan A–J) + `curriculum.test.ts`.
- Commit 6: mengintegrasikan **Curriculum (A–J)** ke `Daily Director` (`curriculumDailyCue()` di `src/director.ts`, prioritas review kurikulum FSRS jatuh tempo pada Home `TrainingView.tsx` tanpa menambah tombol di Home), deep-link `?module=X&review=1&lesson=Y` langsung ke tahap Transfer/Review di `Curriculum.tsx`, serta ringkasan progres `Curriculum (A–J)` + tombol rekomendasi 1-baris di drawer `Skills` (`Details.tsx`).
- QA visual Chromium `390×844` dan `1366×768` mencakup Home (cue review kurikulum), drawer `Skills`, hub Curriculum A–J, dan pelajaran Modul F1; ditemukan & diperbaiki label header `Modules ready` → `Completed` serta penyembunyian kartu statistik hub saat berada di dalam pelajaran agar papan 8×8 muat 100% di atas lipatan layar mobile `390×844` tanpa overflow horizontal.
- Regresi penuh lulus: `tsc --noEmit`, Vitest **28 file / 140 tes**, `validate`, `validate:puzzles`, `validate:review`, `validate:endgames`, `validate:curriculum`, `vite build` (`index` `230.94 kB` / `73.55 kB` gzip, `TrainingView` `40.40 kB`, lazy `Curriculum` `16.22 kB` JS / `9.03 kB` CSS, `module-a..j` `6.44–8.15 kB`, precache **`63 entries / 1.207,21 KiB`** ≤ 1,25 MiB), dan Playwright E2E **25/25 lulus** (termasuk Modul F1 + offline reload + `Skills` drawer + `Daily Director` routing). **Phase 10 selesai**, siap estafet ke **Phase 11**.



## Phase 11 — Polish & PWA

- P11.1 · Reject incomplete v5 archives and enforce the precache budget.
- P11.2 · Add direct Play and four primary routes with grouped training tools.
- P11.3 · Make placement optional and let learners choose their opening.
- P11.4 · Improve touch feedback and fit analysis and placement on short screens.
- P11.5 · Prepare and verify offline runtime assets and optional puzzle packs.
- P11.6 · Ship full-bleed knight icons, deferred PWA updates and accessible recovery.
- P11.7 · Verify responsive screens and legacy restores, fix focus and board sizing.
- P11.8 · Dokumentasi instalasi, backup, pembaruan, dan persiapan offline selesai di README.md. Phase 11 selesai.
- Lulus TypeScript, build produksi, 141 tes unit (28 file), kelima perintah validasi konten dan 39 tes Playwright, termasuk restore v1–v5, penolakan v5 tidak lengkap, update tertunda dan buka ulang offline di tab baru.
- QA Chromium mencakup sembilan layar × enam viewport (360×800, 390×844, 412×915, 768×1024, 1366×768, 1920×1080). Simulasi 360×680 dan 390×720 memakai inset bawah 24 px. Ikon lolos pemeriksaan opasitas dan zona aman. Launcher Android fisik belum diuji.
- Precache Workbox 68 entri, 1.240,79 KiB dari batas 1.280 KiB. Sebanyak 26 aset runtime terverifikasi terpisah dari precache. Entry 235,39 kB (75,20 kB gzip).

## Pilot Italian Game · P10.5 setelah P11.8

- Masuk melalui `/#italian`, Home atau Openings. Delapan jalur posisi, enam jalur taktis opsional dan lima tes transfer. Langkah Hitam otomatis, hint bertingkat, koreksi langsung, FSRS dan pemulihan sesi tersedia.
- Validasi chess.js dan Stockfish untuk 53 keputusan unik, 14 alternatif dan 132 pencarian. Bukti di `docs/research/italian-evidence.json`.
- Build produksi dan TypeScript lulus. 151 tes unit, 46 tes Playwright dan semua validator lulus. Uji sentuh tambahan menuntaskan 96 keputusan. QA Chromium 390×844 dan 1366×768 mencatat nol klik di luar papan pada jalur benar dan saat mengulang langkah keliru.
- Precache Workbox 69 entri, 1.246,62 KiB dari batas 1.280 KiB. Modul Italian dimuat terpisah dan masuk Prepare for offline. Evaluasi pengguna berikutnya. Semua checkpoint hanya lokal.
