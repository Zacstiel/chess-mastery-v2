# Keputusan

- Repo greenfield berada di `/workspace/chess-mastery-v2`, terpisah dari folder `/workspace/Chess Mastery`.
- Fondasi yang akan dievaluasi pada Phase 2 memakai React, Vite, TypeScript, chess.js, Stockfish WASM dalam Web Worker, dan Dexie. Validasi data catur dan orientasi evaluasi harus deterministik. Tetapkan cara distribusi sesuai lisensi Stockfish sebelum menyertakannya.
- UI, kurikulum, dan Coach memakai bahasa Inggris alami dengan istilah catur standar. Komunikasi dan laporan kepada pengguna tetap dalam bahasa Indonesia ringkas. Detail algoritme review diputuskan ketika diperlukan.
- Skill berbasis file yang ditemukan di `~/.codex/skills/builtins/` meliputi `spreadsheets`, `presentations`, `pdf`, dan `documents`. Skill repo yang ditambahkan adalah `usage-efficient`.
- Katalog cloud sesi juga menyediakan `master-learning-tutor`, `antislop`, `antislop-code`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, `antislop-pixel`, `antislop-ui`, serta `cloud-environment-runtime` dan `cloud-desktop`. Muat sesuai fase.
- Model override yang dilaporkan oleh alat sesi: `gpt-6.3-astra`, `gpt-6.2-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`, `gpt-5.5`, dan `gpt-5.6-luna`. Model induk menjadi default untuk delegasi. Temukan ulang opsi saat dibutuhkan. Setup memakai satu agen.

## Phase 2

- React, Vite, TypeScript, react-chessboard dan chess.js. Riwayat SAN dan indeks langkah membentuk posisi yang dipulihkan. Cabang baru mengganti lanjutan dari posisi yang dipilih.
- Stockfish.js 17.1 Lite single-threaded dalam Dedicated Worker menggunakan hash 16 MiB. Hanya posisi terbaru diproses, hasil disimpan untuk 64 FEN, skor ditampilkan dari sisi Putih. Vite menyalin JS, WASM dan GPL dari versi di lockfile. Tautan lisensi dan sumber tersedia di Pengaturan.
- Dexie versi 1 menyimpan sesi papan dan preferensi. Tabel latihan disiapkan untuk Phase 3. Service worker memerlukan HTTPS atau localhost. Papan dan engine dapat berjalan lewat HTTP lokal.
- Pengguna memajukan checkpoint Chessly ke akhir Phase 2 dan membatasi QA Phase 2–3 ke 390×844 serta 1366×768. Audit lengkap pada Phase 11.
- Dua sub-agent gpt-6-luna menangani daftar langkah, aturan sesi dan tes dasar. Integrasi dan verifikasi dilakukan agen utama.

## Phase 3

- Riset dari pengguna menjadi dasar studi satu unit. Hasil validasi dan koreksi skenario tercatat di product-research.md.
- Aplikasi membuka latihan di / dan mempertahankan papan bebas di /#analysis. Posisi latihan dan balasan engine disiapkan lewat npm run validate. Coach berjalan lokal.
- Penilaian memakai selisih evaluasi dalam centipawn dari sudut Putih. Alternatif hingga 65 cp diterima. Batas awal Inaccuracy, Mistake, dan Blunder adalah 66, 125, dan 300 cp. Alternatif mendapat kredit dan latihan berikutnya kembali ke jalur contoh. Kecocokan strategi dinilai terpisah.
- Dexie menyimpan satu rekaman progres unit berisi posisi sesi, jawaban, bantuan, hasil dan jadwal. Interval 1/3/7/14/30 hari, mundur satu tingkat saat dibantu, ulang 10 menit setelah salah. Target durasi menjadi pengingat waktu.
- Dua sub-agent gpt-6-luna mengerjakan draf anotasi, tampilan Coach, penjadwalan dan tes. Anotasi diperiksa dan dikoreksi sebelum integrasi.
