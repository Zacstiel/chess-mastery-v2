# Lanjutkan sesi

Phase 6 selesai. Berhenti sampai ada instruksi baru. Phase 7 belum dimulai.

1. Di /workspace/chess-mastery-v2 baca AGENTS.md, cek git status dan git log -8, lalu baca .agents/skills/usage-efficient/SKILL.md dan docs/ROADMAP.md. Baca MASTER_SPEC secara selektif dengan rg.
2. Di checkout baru jalankan npm ci. Gunakan npm run dev atau npm run build lalu npm run preview pada port 3000. Setelah placement buka /#train, /#openings atau /#analysis. Gunakan profil browser baru untuk mulai dari nol.
3. Data latihan versi 6 di Dexie menjaga progres Phase 4–5. Bookmark manual per modul terpisah dari sesi harian. Lihat src/training.ts, src/drills.ts, src/director.ts dan src/variation.ts.
4. Sumber latihan ada di scripts/train.mjs dan scripts/drill-source.mjs. Jalankan npm run validate untuk memeriksa ulang seluruh bank dengan chess.js dan Stockfish. Periksa diff data produksi, orientasi, klaim taktik dan anotasi. Jangan edit JSON hasil secara manual. Cache engine lokal dapat dibangun ulang.
5. Regresi memakai npm test, npm run build (termasuk tsc --noEmit) dan npm run e2e. Atur TRAIN_QA ke folder tujuan screenshot lima layar pada 390×844 dan 1366×768.
6. Setelah mendapat instruksi Phase 7, baca §09 dan §11. Verifikasi lisensi dataset puzzle sebelum ingestion, validasi solusi dan rancang paket offline terpisah dari bundle awal.
