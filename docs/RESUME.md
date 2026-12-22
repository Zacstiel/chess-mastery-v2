# Lanjutkan sesi

Phase 9 selesai. Berhenti di P9.7 dan tunggu arahan pengguna. Tidak ada fase berikutnya yang dijalankan otomatis.

1. Baca AGENTS.md, cek git status, git fetch origin, git log -7 dan bandingkan HEAD dengan origin/master. Baca .agents/skills/usage-efficient/SKILL.md, docs/PROGRESS.md dan docs/ROADMAP.md. Gunakan rg untuk bagian MASTER_SPEC yang relevan.
2. Checkout baru memakai npm ci. Jalankan npm run dev atau npm run build lalu npm run preview. Train membuka /#play dan /#endgame. Buka modul, jalankan engine dan coba latihan pion dengan service worker aktif sebelum menguji offline.
3. src/play mengelola setup, jam, preset dan handoff PGN ke /#review. src/engine.ts memakai satu worker. Pertahankan reset UCI dan uji abort. src/endgame memuat katalog, penilaian dan evaluator KPK lokal. Jangan memakai API tablebase eksternal.
4. Tabel Dexie v4 dan backup v4 mendukung impor v1–v3. Jangan commit arsip atau PGN pribadi. Jaga indeks posisi stabil karena terhubung ke progres dan sesi yang dijeda.
5. Regresi memakai npm test, npm run validate, npm run validate:puzzles, npm run validate:review, npm run validate:endgames, npm run build (termasuk tsc --noEmit) lalu npm run e2e. Untuk 10 screenshot, set PLAY_QA ke direktori di luar repo. Batas precache 1,20 MiB.
