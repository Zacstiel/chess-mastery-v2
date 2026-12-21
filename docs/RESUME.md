# Lanjutkan sesi

Phase 3 selesai. Berhenti di sini untuk review visual dan mobile pengguna. Phase 4 menunggu persetujuan.

1. Di /workspace/chess-mastery-v2, baca AGENTS.md, cek git status dan git log -1, lalu baca .agents/skills/usage-efficient/SKILL.md. Baca MASTER_SPEC secara selektif sesuai tugas berikutnya.
2. Riset dari pengguna dan hasil validasi ada di docs/product-research.md. Checkpoint Chessly sudah dipenuhi lewat materi yang diberikan pengguna.
3. Jalankan npm ci pada checkout baru. Gunakan npm run dev untuk pengembangan, atau npm run build lalu npm run preview pada port 3000. Latihan dibuka di / dan papan bebas di /#analysis.
4. Untuk review dari awal, gunakan profil browser baru. Dexie melanjutkan progres yang tersimpan di browser. Alur mencakup Placement → Home → Learn → Guided → Independent → Deviation → Scenario → Quiz → Review.
5. Setelah perubahan materi, jalankan npm run validate dan tinjau perbedaan hasil. Untuk regresi jalankan npm test, npm run build, dan npm run e2e. QA visual saat ini hanya 390×844 dan 1366×768. Audit lengkap pada Phase 11.
