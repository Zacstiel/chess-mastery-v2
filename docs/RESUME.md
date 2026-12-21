# Lanjutkan sesi

Phase 4 selesai. Berhenti di sini. Phase 5 belum dimulai.

1. Di /workspace/chess-mastery-v2, baca AGENTS.md, cek git status dan git log -2, lalu baca .agents/skills/usage-efficient/SKILL.md serta docs/ROADMAP.md. Gunakan rg atau rentang baris untuk bagian MASTER_SPEC terkait saja.
2. Pada checkout baru jalankan npm ci. Jalankan npm run dev atau npm run build lalu npm run preview pada port 3000. Latihan di / dan papan bebas di /#analysis.
3. Progres versi 4 tersimpan lokal di Dexie. Gunakan profil browser terpisah untuk menguji dari awal. Home menyediakan enam tahap, Review, Plan, dan Skills. Jadwal FSRS, asumsi migrasi dan batas 15 posisi mingguan ada di docs/DECISIONS.md.
4. Setelah instruksi pengguna untuk Phase 5, baca §02, §03, §04, §06 dan §11 serta docs/product-research.md. Rancang perluasan Opening Academy untuk Italian, English dan repertoar Hitam prioritas, termasuk Caro-Kann. Pertahankan progres London saat menambahkan identitas kursus dan unit. Riset Chessly dari pengguna sudah tersedia.
5. Untuk perubahan materi jalankan npm run validate dan periksa kesesuaian anotasi serta hasil engine. Regresi memakai npm test, npx tsc --noEmit, npm run build, dan npm run e2e. QA visual hanya 390×844 dan 1366×768 sampai audit lengkap Phase 11.
