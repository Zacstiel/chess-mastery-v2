# Lanjutkan sesi

Setup dan Phase 0–1 selesai di `/workspace/chess-mastery-v2`. Repo berisi dokumentasi dan konfigurasi Git. Phase 2 dimulai setelah instruksi pengguna.

1. Jalankan `git status --short --branch` dari root repo dan baca `.agents/skills/usage-efficient/SKILL.md`. Gunakan `rg -n '^## §(04|10|11|12)\.' docs/MASTER_SPEC.md` untuk menemukan bagian fondasi, UI, roadmap, dan tes. Baca bagian tersebut saja, lalu lihat blueprint di `docs/product-research.md`.
2. Setelah Phase 2 diizinkan, mulai dengan membuat scaffold React + TypeScript + Vite di root repo sambil mempertahankan dokumen yang ada. Muat skill yang relevan dan tinjau panduan Cloud Runtime untuk pemasangan package.
3. Sambungkan papan ke chess.js sebagai sumber aturan. Verifikasi langkah legal dan ilegal, promosi, input sentuh dan keyboard, serta fixture FEN/PGN yang dipakai.
4. Tambahkan Stockfish WASM di Web Worker dengan antrean, pembatalan, batas sumber daya, dan pemulihan. Pastikan hasil lama tidak menimpa posisi baru dan orientasi eval benar. Tambahkan Dexie dengan skema berversi dan uji pemulihan sesi setelah reload.
5. Verifikasi shell di browser pada viewport §10. Jalankan tes terarah, `tsc --noEmit`, dan build. Perbarui dokumen checkpoint dan buat commit lokal. Ikuti batas fase yang diberikan pengguna. Setelah alur Phase 3 selesai, berhenti untuk review visual dan mobile.
