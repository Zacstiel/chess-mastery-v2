# Lanjutkan sesi

Pilot Italian Game P10.5 berjalan di atas P11.8 (`de54b46`). Semua checkpoint pilot hanya lokal. Tunggu evaluasi pengguna. Jangan push, deploy, merge atau memperluas kursus.

- Baca `docs/next-session-handoff.md`, `docs/phase-10-5-progress.md` dan bagian pilot di `docs/DECISIONS.md`. Gunakan `/#italian` pada preview build produksi.

- Awali dengan `git status -sb`, `git fetch origin`, `git log -8 --oneline`, protokol AGENTS.md, dan bagian spesifikasi yang relevan saja. Perintah lokal dan regresi ada di README.md.
- Navigasi utama Home, Play, Train, Analyze. Pengguna baru dapat melewati quick check, masuk Play, atau memilih pembukaan sendiri. Sesi lama tetap dapat dilanjutkan.
- Dexie dan JSON v5. Backup v1–v4 dapat diimpor. Backup v5 wajib memuat curriculum. Tidak ada migrasi Phase 11.
- Produksi di HTTPS atau localhost. Settings → Prepare for offline mengunduh aset runtime untuk worker aktif. Paket puzzle opsional. Periksa lagi setelah update atau pembersihan cache.
- Lihat docs/PROGRESS.md untuk hasil QA dan docs/DECISIONS.md untuk batas precache serta perilaku update. Verifikasi Android memakai emulasi Chromium. Tampilan launcher perangkat fisik belum diperiksa.
