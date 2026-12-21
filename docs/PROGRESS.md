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
- QA visual Chromium 390×844 dan 1366×768 selesai. Berhenti untuk review pengguna sebelum Phase 4.
