# Lanjutkan sesi

Phase 9 berjalan. P9.4 selesai. Lanjutkan P9.5 sesuai rencana. Uji, commit dan push setiap checkpoint.

1. Baca AGENTS.md dan cek git status, git fetch origin, git log -6 serta kesesuaian HEAD dengan origin/master. Baca .agents/skills/usage-efficient/SKILL.md dan docs/ROADMAP.md. Ambil hanya bagian MASTER_SPEC yang relevan dengan rg.
2. Di checkout baru jalankan npm ci. Gunakan npm run dev atau npm run build lalu npm run preview. Rute /#train, /#openings, /#puzzles dan /#analysis tetap tersedia.
3. Buka /#review dari Train atau Analysis. Paste atau upload PGN, pilih sisi, tandai momen penting atau tekan Skip to analysis. Buka kembali dari Game history untuk melanjutkan analisis. /#review?mode=mistakes menampilkan kartu jatuh tempo. Retry your mistakes membuka kesalahan partai aktif.
4. src/review/ berisi parser, penyimpanan, analisis, Coach, UI dan Mistake Lab. Gunakan searchPosition di src/engine.ts untuk menjaga satu worker. Dexie versi 3 menambah empat tabel. Backup schemaVersion 3 tetap menerima v1/v2. Jangan ubah progres pengguna atau commit PGN pribadi.
5. Regresi memakai npm test, npm run validate, npm run validate:puzzles, npm run validate:review, npm run build (termasuk tsc --noEmit) dan npm run e2e. Atur REVIEW_QA ke direktori di luar repo untuk screenshot 390×844 dan 1366×768. Cek precache dan cache runtime engine serta Review.
6. Jika Phase 9 disetujui, baca §09 dan §11 untuk Sparring & Endgame Lab. Impor API dan FEN mandiri tetap ditunda.
