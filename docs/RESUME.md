# Lanjutkan sesi

Phase 5 selesai. Berhenti di sini sampai ada instruksi berikutnya. Phase 6 belum dimulai.

1. Di /workspace/chess-mastery-v2 baca AGENTS.md, cek git status dan git log -4, lalu baca .agents/skills/usage-efficient/SKILL.md dan docs/ROADMAP.md. Baca MASTER_SPEC secara selektif dengan rg.
2. Pada checkout baru jalankan npm ci. Gunakan npm run dev atau npm run build lalu npm run preview pada port 3000. Setelah placement, buka Openings dari kartu unit di Home atau /#openings. Papan analisis tetap di /#analysis.
3. Progres Dexie versi 5 melanjutkan London lama, menyimpan unit aktif dan bookmark terpisah serta review global. Gunakan profil browser baru untuk pengujian dari awal. Bank transfer berisi 23 posisi unik, hanya diambil dari unit aktif atau yang pernah dipelajari.
4. Sumber kandidat baru ada di scripts/academy.mjs dan anotasi di scripts/white-ideas.mjs serta scripts/black-ideas.mjs. Jalankan npm run validate setelah perubahan materi. Periksa diff hasil, terutama orientasi Hitam dan kecocokan anotasi. Cache lokal di node_modules/.cache dapat dibangun ulang. Jangan edit data produksi secara manual.
5. Regresi memakai npm test, npx tsc --noEmit, npm run build dan npm run e2e. Set QA_DIR ke folder tujuan bila perlu screenshot Playwright. QA saat ini 390×844 dan 1366×768.
6. Setelah arahan untuk Phase 6, baca §07, §08 dan §11. Rencanakan latihan skenario, proses berpikir, pencegahan blunder, posisi dan kalkulasi menggunakan infrastruktur papan, Coach dan FSRS yang ada.
