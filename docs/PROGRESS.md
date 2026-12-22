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
