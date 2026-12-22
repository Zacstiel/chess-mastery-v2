# Lanjutkan sesi

Pre-Phase 7 Hardening selesai pada branch `master`. Phase 7 belum dimulai; berhenti sampai ada instruksi baru.

1. Baca `AGENTS.md`, cek `git status` dan `git log -6`, lalu baca `.agents/skills/usage-efficient/SKILL.md` dan `docs/ROADMAP.md`. Baca `docs/MASTER_SPEC.md` secara selektif dengan `rg` (§09 dan §11 untuk Phase 7).
2. Di checkout baru jalankan `npm ci`. Gunakan `npm run dev` atau `npm run build` lalu `npm run preview` pada port 3000. Route tersedia: `/`, `/#train`, `/#openings`, dan `/#analysis`.
3. Skema Dexie tetap v1 (data latihan v6) dengan antrean write serial di `src/store.ts`. Backup lokal tervalidasi (Export/Import JSON + revival `Date` `ts-fsrs`) ada di `src/backup.ts` dan modal Settings (`src/main.tsx`).
4. Stockfish memakai singleton persistent worker (`src/engine.ts`) dengan runtime cache Workbox `CacheFirst` (`stockfish-engine`); `stockfish.wasm` tidak lagi masuk precache.
5. Data Phase 5–6 kini lazy-loaded per unit/modul dari `src/units/*.json`, `src/unit-skills.json`, dan `src/drills-*.json` (blunder menyimpan `safeSan`). Sumber generasi tetap di `scripts/london.mjs`, `scripts/transfer.mjs`, `scripts/academy.mjs`, `scripts/publish.mjs`, `scripts/train.mjs`, dan `scripts/publish-train.mjs`; jalankan `npm run validate` untuk validasi ulang penuh dan jangan edit JSON hasil secara manual.
6. Regresi memakai `npx tsc --noEmit`, `npm test` (15 file / 75 tes), `npm run build`, dan `npm run e2e` (10 skenario, memakai fallback `/usr/bin/chromium` atau `/usr/bin/google-chrome`).
7. Saat memulai Phase 7: verifikasi lisensi dataset puzzle terbuka sebelum ingestion, validasi seluruh solusi secara deterministik dengan `chess.js`, simpan pack offline & log puzzle di tabel Dexie terpisah dari record `progress` saat ini, dan jangan membengkakkan bundle awal.
