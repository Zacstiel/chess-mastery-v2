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

## Phase 4

- ts-fsrs 6.0.1 menggunakan FSRS-7 bawaan. Target retensi 90%, variasi acak interval dimatikan, langkah belajar dan belajar ulang 10 menit. Again untuk kesalahan, Hard untuk bantuan, Good untuk ingatan mandiri, Easy untuk jawaban cepat setelah dua keberhasilan cepat. Learn dan Guided tidak memajukan jadwal. Kuis punya kartu terpisah.
- Migrasi Dexie mempertahankan tenggat dan posisi sesi. Riwayat yang tersedia dipakai untuk membangun memori kartu. Learn pasif lama dan waktu respons yang tidak terekam tidak direka. Pemeriksaan revisi mencegah tab lama menimpa progres terbaru.
- Program awal 30 hari berfokus pada Opening recall. Pilihan lain mencakup Threat recognition dan Middlegame planning. Durasi sesi dan waktu respons menentukan kapasitas. Dua kegagalan dalam tiga upaya terakhir memicu latihan prasyarat. Mastery menggabungkan performa terkini (75%) dan retensi (25%). Confidence mengukur jumlah bukti hingga sepuluh upaya mandiri atau transfer.
- Penilaian mingguan memakai 15 posisi London unik. Hasil pertama dicatat terpisah dari recall. Posisi yang sudah dipakai tidak ditawarkan lagi sebagai posisi baru. Tambah bank tervalidasi bila diperlukan setelah habis.
- Dua sub-agent gpt-6-luna membantu komponen presentasi, teks Inggris dan tes dasar. Integrasi dan verifikasi dilakukan di repo utama.

## Phase 5

- Delapan course berisi sembilan unit. Course dikelompokkan berdasarkan warna dan nama, chapter mengikuti setup lawan. Setiap unit baru punya enam keputusan jalur utama, tiga keputusan deviasi, lima keputusan skenario, empat soal, dan satu posisi transfer. Learn, Guided dan Independent berbagi jalur utama. Mode tambahan §06 dan editor PGN ditunda sesuai rencana.
- Dexie mempertahankan kunci lama london-1 agar migrasi versi 5 atomik. Unit aktif, bookmark, dan sesi yang dijeda dipisah per unit. Placement, skill, program dan riwayat FSRS berlaku lintas course. Review jatuh tempo tetap muncul saat pindah course. Pilihan materi baru mengikuti unit aktif. Posisi dengan empat bidang FEN awal dan SAN target yang sama berbagi kartu langkah. Kuis memakai kunci terpisah.
- Papan, notasi, panah dan Coach mengikuti sisi yang dilatih. Evaluasi tersimpan dari perspektif Putih dan selisihnya dibalik untuk langkah Hitam. Alternatif hingga 65 cp diterima. Kredit kesesuaian strategi memakai daftar alternatif terkurasi.
- npm run validate memakai chess.js dan Stockfish 17.1 Lite satu thread. Depth 16 untuk jalur contoh dan respons, 13 untuk kandidat, 15 untuk pemeriksaan ulang dekat ambang. Cache lokal berdasarkan versi engine, FEN dan depth. Kandidat baru diperiksa lagi terhadap SAN anotasi, giliran, klaim serangan dan semua balasan sebelum publikasi. Evaluasi dibatasi kedalaman pencarian.
- Dua agen gpt-6-luna menangani katalog dan draf kurikulum berikut tes dasar. Agen utama menangani pipeline, pemeriksaan anotasi, integrasi dan QA. Riset pengguna dipakai kembali.

## Phase 6

- Home mempertahankan satu unit aktif. Tautan Train membuka /#train setelah placement. Learn manual menghitung langkah tahap, sedangkan sesi harian menghitung seluruh antrean.
- Versi 6 adalah versi data latihan di Dexie. Skema database tetap. Migrasi mempertahankan progres opening, FSRS dan rencana. Setiap modul memiliki bookmark manual sendiri. Skenario menyimpan satu kartu per keputusan dan kalkulasi satu kartu per variasi.
- Daily Director mendahulukan review jatuh tempo sebelum transfer mingguan. Saat tidak ada review, hingga 40% anggaran sesi dialokasikan ke latihan baru menurut tujuan, skill lemah dan pola kesalahan. Skenario baru harus muat utuh. Prompt Thinking berkurang setelah dua dan empat hasil mandiri yang bersih.
- Calculation memakai dua ketukan per langkah pada papan statis atau SAN. Bandingkan replay setelah submit. Stockfish lokal memeriksa variasi lain untuk kedua sisi pada depth 18. Jika engine gagal, variasi tersebut tidak dinilai. Ambang alternatif 65 cp. Kredit alternatif skenario berlaku pada keputusan itu, lalu latihan kembali ke jalur contoh.
- Pipeline chess.js dan Stockfish 17.1 Lite memakai depth 16 untuk jalur contoh, 18 untuk Blunder dan Calculation, 13 untuk kandidat dan 15 di dekat ambang. Skrip publikasi memeriksa posisi unik, kesinambungan, notasi, serangan dan kecocokan anotasi. Evaluasi terbatas pada kedalaman tersebut.
- Dua agen gpt-6-luna menangani tampilan hub, draf copy dan tes dasar. Arsitektur, materi tervalidasi, integrasi dan QA ditangani agen utama.

## Pre-Phase 7 Hardening

- Skema Dexie tetap versi 1 (data latihan versi 6); tabel puzzle pack terpisah menunggu Phase 7. Semua penulisan `commitTraining` dan `restoreBackupData` diserialkan lewat `createWriteQueue`, sementara input `Type SAN` di-debounce 350 ms dan countdown skenario berwaktu disimpan di memori sampai timeout/move/leave/`visibilitychange`.
- Stockfish berjalan lewat satu singleton Dedicated Worker persisten (`searchPosition` dengan pembatalan `stop`, tanpa `Clear Hash` antar-ply) dan cache `/engine/*` dipindahkan dari precache Workbox ke `runtimeCaching` `CacheFirst` (`stockfish-engine`, dihangatkan non-blocking setelah `readyok`).
- Data Phase 5 dipecah ke `src/units/<id>.json` plus indeks ringan `src/unit-skills.json`; data Phase 6 memakai `drillIndex` statis dan dynamic `import()` per modul (`{ with: { type: "json" } }`). `drills-blunder.json` menyimpan `safeSan` tervalidasi sehingga `blunder.ts` bebas dari impor `lessons`.
- `variation.ts` memakai parser SAN toleran (`0-0`, `o-o-o`, `bxf7+`, kehilangan `+`, pembedaan `bxc5`/`Bxc5`) dengan `VariationError` bertipe `syntax` vs `illegal` sehingga salah ketik sintaks tidak memicu `Rating.Again`. `parseInfo()` menangani `mate 0` tanpa `pv` dan fallback `bound`.
- Backup lokal (`src/backup.ts`) mengekspor/mengimpor `session` dan `training` dengan validasi struktur, `replay()`, batas `minutes` `1..240`, migrasi otomatis, dan pemulihan instance `Date` untuk kartu `ts-fsrs`. Dua sub-agent ringan mengerjakan `Details.tsx`/`details.css` dan `src/backup.test.ts`; agen utama memegang persistensi, engine, PWA cache, lazy-load, backup, QA, dan dokumentasi.

## Phase 7

- Dataset puzzle bersumber dari Lichess Open Puzzle Database berlisensi **CC0 1.0 Universal** (diambil sementara ke `/tmp` lewat mirror CC0 GitHub `mcognetta/lichess-combined-puzzle-game-db` karena `database.lichess.org` diblokir firewall sandbox). Pipeline mendukung CSV/CSV.ZST dan NDJSON/NDJSON.BZ2 dengan validasi `chess.js` dan Stockfish 17.1 Lite `MultiPV 2` (depth 12, naik ke 14 pada margin `100..180 cp`; cache lokal di `node_modules/.cache/mastery-puzzle-sf-v1`).
- Lima pack tematik offline disimpan di `public/packs/` dan diabaikan oleh Workbox `globIgnores` agar tidak membengkakkan precache atau entry chunk. Unduhan pack memverifikasi skema + SHA-256 sebelum membuka IndexedDB, lalu menyimpan `puzzlePacks` dan seluruh `puzzles` dalam satu transaksi Dexie `rw` atomik; kegagalan/offline tidak merusak data lokal.
- Skema Dexie naik ke `version(2)` (tabel v1 tetap utuh) dengan 4 tabel terpisah: `puzzlePacks`, `puzzles` (`id,packId,rating,*themes`), `puzzleProfile`, dan `puzzleLogs` (dibatasi 500 entri). Backup lokal naik ke `schemaVersion: 2` dengan blok `puzzles` opsional (`profile`, `logs`, `installedPackIds` tanpa array mentah) dan tetap menerima impor v1.
- Rating puzzle lokal (Elo/Glicko-lite, terpisah dari FIDE/Lichess/Chess.com) terkalibrasi dari placement (`750..1250`), memakai RD decay (`>= 65`), dan tidak memberi kenaikan rating pada solve berbantuan hint. Solver otomatis menerima setiap langkah legal yang langsung `isCheckmate()` meski berbeda dari `Moves[i]`.
- Home dijaga tetap bersih; akses puzzle ditempatkan di kartu **Tactical Puzzles** paling bawah di `TrainHub` (`.train-module__puzzles-btn` agar selektor E2E lama tetap utuh) dan tautan *weak-theme* satu baris di drawer `Skills` (`Details.tsx`). Tiga sub-agent `flash` mengerjakan `src/puzzles.test.ts`, `src/PuzzlePackManager.tsx` + `src/puzzles.css`, dan `e2e/puzzles.spec.ts`; agen utama memegang pipeline, Dexie v2, engine, `PuzzlesView`, integrasi, Visual QA, perbaikan CSS, dan push.


## Phase 8 — Game Review & Mistake Lab

- Impor lokal saja. Batas 2 MB, 100 partai dan 1.000 ply per partai. Simpan metadata terpilih, FEN awal dan SAN jalur utama yang diputar ulang dengan chess.js. Abaikan komentar, anotasi waktu, skor eksternal dan cabang variasi. FEN dari SetUp didukung. Impor API dan FEN mandiri ditunda.
- Review menggunakan antrean searchPosition di singleton Stockfish. Pencarian mundur memungkinkan satu-satunya langkah legal mewarisi skor posisi selanjutnya. Posisi terminal tidak memerlukan engine. Target depth 12 dengan movetime 350 ms, kemudian depth 14 dengan 850 ms untuk pasangan posisi kritis. Depth aktual bergantung pada perangkat. AbortSignal menghentikan pencarian. Simpan setiap posisi agar pekerjaan selesai dapat digunakan kembali saat resume.
- Nilai grafik dari perspektif Putih. Klasifikasi memakai kehilangan cp dari sisi yang bergerak dan penurunan peluang lokal. Pilihan engine, posisi paksa atau selisih ≤10 cp diberi Best. Ambang Inaccuracy, Mistake dan Blunder mulai 50, 100 dan 200 cp, dikoreksi untuk posisi jenuh dan mate. Peluang memakai fungsi logistik dengan skala 285 cp. Local Accuracy adalah rata-rata 100 × exp(−5 × penurunan peluang) tanpa penalti untuk pilihan utama. ACPL membatasi kerugian pada 1.000 cp per langkah. Angka ini bersifat lokal dan bergantung pada pencarian terbatas.
- Tabel Dexie v3 menambah reviewGames, reviewPositions, mistakeCards dan mistakeAttempts. Export v3 menyertakan riwayat dan tanggal FSRS. Import v1/v2 menjaga tabel review. Validasi sebelum transaksi restore. Hapus partai mempertahankan kartu latihan. Arsip lokal bisa berisi nama pemain, jangan commit backup pengguna.
- Mistake dan Blunder dari sisi pemain masuk Lab otomatis setelah selesai. Kunci empat bidang pertama FEN mencegah duplikasi. Langkah skakmat langsung selalu diterima. Alternatif lain diuji pada depth 14, toleransi 65 cp. Gagal verifikasi tidak memberi nilai. FSRS merekam clean, assisted atau failed. Sesi harian dapat mendahulukan hingga tiga kartu personal saat tidak ada review utama jatuh tempo atau sesi yang dijeda. Motif yang belum terselesaikan memperkaya Skills dan rekomendasi puzzle.
- Halaman Review dan font Latin Extended masuk runtime cache saat diperlukan. Muat halaman dan engine terlebih dahulu selagi online untuk latihan offline. Home tetap tanpa tombol baru. UI panel dan tes parser dibantu dua agen gpt-6-luna dengan file terpisah. Integrasi, engine, migrasi dan QA oleh agen utama.

## Phase 9 — Sparring & Endgame Lab

- Train membuka /#play dan /#endgame secara lazy. Home tetap ringkas. Dua agen gpt-6-luna membantu tampilan, CSS dan tes UI terpisah. Integrasi, validasi, penyimpanan dan QA akhir oleh agen utama.
- Lima profil sekitar 600–1600 merupakan perkiraan kesulitan latihan. Stockfish lokal mencari hingga empat kandidat dengan batas kedalaman, waktu dan kehilangan evaluasi sesuai profil. Adaptive menyesuaikan satu tingkat setelah minimal tiga partai Adaptive tanpa bantuan, memakai maksimal lima hasil terakhir. Hint dan takeback menandai partai berbantuan.
- Pencarian khusus mengunci antrean hingga blok finally mengembalikan Skill Level 20 dan MultiPV 1 serta menerima readyok. Worker gagal atau macet dibuang agar opsi bot tidak bocor ke Review. Jam menggunakan waktu monoton dan dijeda saat tab disembunyikan. PGN sparring diputar ulang sebelum masuk Review.
- Tanpa probe daring. Generator retrograde K+P vs K menghasilkan 165.676 posisi legal setelah normalisasi. Data dua bit per entri (48 KiB) dan evaluator hanya diminta untuk latihan pion. Modul baru, katalog, engine dan data WDL memakai cache runtime. Akses dahulu saat online dengan service worker aktif.
- Skakmat wajib untuk latihan menteri dan benteng tunggal. K+P vs K dinilai dari WDL lokal dan hasil promosi. Empat latihan benteng memakai sasaran posisi terverifikasi atau hasil akhir yang pasti. Batas langkah tanpa bukti hasil pada cabang kompleks memberi Unverified dan tidak mengubah FSRS. Dua keberhasilan mandiri di hari berbeda menandai penguasaan.
- Dexie v4 menambah sparringGames, sparringProfile, endgameProgress, endgameAttempts dan endgameSessions. Backup v4 memeriksa legalitas, jam, identitas latihan dan tanggal FSRS. Impor v1–v3 mempertahankan tabel Phase 9.

## Phase 10 — Perluasan Kurikulum (Batch 1 & 2: Modul A–E)

- Direktori kurikulum diletakkan di `src/modules/` (terpisah dari `src/curriculum.ts` Opening Academy agar bebas ambiguitas impor). Katalog metadata A–J (`src/modules/catalog.ts`) disimpan ramping tanpa data papan, sementara isi pelajaran penuh dipecah per modul ke `src/modules/data/module-{a..e}.json` dengan dynamic `import(..., { with: { type: "json" } })`.
- Workbox `globIgnores` mengecualikan `assets/Curriculum*-*.{js,css}` dan `assets/module-*` lalu melayaninya melalui `runtimeCaching` `CacheFirst` (`curriculum`, `cacheableResponse: { statuses: [0, 200] }`) agar precache tetap di `1.198,83 KiB` (≤ 1,25 MiB). `play-endgame`, `game-review`, dan `extended-font` turut diberi `cacheableResponse: { statuses: [0, 200] }`.
- Skema Dexie naik ke `version(5)` dengan 2 tabel terpisah (`curriculumProgress: "id,module,dueAt"`, `curriculumAttempts: "id,lessonId,at"`) tanpa menyentuh tabel v1–v4; backup naik ke `schemaVersion: 5` dengan validasi penuh & revival `Date` FSRS serta kompatibilitas mundur impor v1–v4. Perbaikan audit minor: `enqueueDbWrite` membungkus penulisan `reviewGames` di `handoff.ts` dan `Review.tsx`, dan `endgame/judge.ts` memakai fallback `|| moves[0]`.
- Graf prasyarat A–J bersifat adaptif: otomatis memberi kredit dari progres Placement, Opening Academy, Puzzles, Endgame Lab, Sparring, dan Game Review, serta selalu menyediakan tombol `Test out` (langsung uji Transfer). Tahap `Guided` tidak memajukan/menghukum FSRS, hint level 1–2 bebas spoiler SAN, dan `evaluateCurriculumMove()` otomatis menerima setiap langkah skakmat legal (`isCheckmate()`).
- Validasi konten (`scripts/curriculum.mjs`) memverifikasi setiap FEN unik, legalitas demo, langkah terbaik, alternatif otomatis ≤65 cp, hint bebas spoiler, kerugian common mistake ≥90 cp, serta balasan refutasi memakai `chess.js` dan Stockfish 17.1 Lite (cache di `node_modules/.cache/mastery-curriculum-v1`). Tiga sub-agent `flash` mengerjakan `CatalogUI.tsx` + `curriculum.css`, `src/modules/curriculum.test.ts`, dan `e2e/curriculum.spec.ts`; agen utama memegang arsitektur, Dexie/backup v5, generator/validator Stockfish, `Curriculum.tsx`, QA visual, dan push.

## Phase 10 — Batch 3 (Modul F–J & Integrasi Director/Skills)

- Modul F–J melengkapi seluruh 10 modul kurikulum (`module-{f..j}.json`, 6,4–8,2 kB per chunk lazy) tanpa menaikkan skema Dexie/backup (tetap Dexie v5 / backup v5) dan otomatis tercakup aturan `globIgnores: ["assets/module-*"]` + `runtimeCaching` `CacheFirst` (`curriculum`), menjaga precache di `1.207,21 KiB` (≤ 1,25 MiB) dengan entry `index` tetap `230,94 kB`.
- Kredit prasyarat adaptif diperluas ke trainer Phase 6 lewat pembacaan `training.log` + `drillIndex` di `src/modules/store.ts`: `positionalDone >= 4` (F), `scenarioOrThinkingDone >= 4` (G), dan `calculationDone >= 4` (H), sejajar dengan kredit Placement (A/B), Puzzles (C/D), Opening Academy (E), Endgame Lab (I), serta Sparring & Game Review (J). Opsi `Test out` aktif pada seluruh 10 modul.
- Integrasi `Daily Director` memakai helper murni terpisah `curriculumDailyCue()` di `src/director.ts` agar struktur balik `daily()` dan seluruh tes eksisting tetap utuh. Di Home (`TrainingView.tsx`), review kurikulum FSRS jatuh tempo tampil sebagai alasan 1 baris dan mengarahkan `Start Today's Training` ke `#curriculum?module=X&review=1&lesson=Y` (setelah prioritas Opening review, Mistake Lab, dan Endgame Lab) tanpa menambah tombol di Home. Drawer `Skills` (`Details.tsx`) menampilkan progres `Curriculum (A–J)` dan CTA 1 baris.
- Pada `Curriculum.tsx`, parameter `?review=1&lesson=Y` melompat langsung ke tahap `Transfer` dan mencatat percobaan dengan stage `"review"`, sementara kartu statistik hub (`Completed`, `Due reviews`) disembunyikan di dalam runner pelajaran agar papan catur 8×8 muat utuh di atas lipatan layar `390×844`. Dua sub-agent `flash` membantu unit test `director.test.ts` dan ekstensi E2E `e2e/curriculum.spec.ts`.



## Phase 11 — Navigasi, data, dan PWA

- Home, Play, Train, Analyze menjadi empat tujuan utama. Quick check dapat dilewati dan dilanjutkan. Penanda opsional `welcome` dan `unitPending` memisahkan pengguna baru dari sesi lama tanpa migrasi. London tetap dapat dipilih, tanpa menentukan pembukaan pengguna baru. Dua agen gpt-6-luna membantu komponen navigasi dan sambutan.
- Pertahankan react-chessboard. Umpan balik pointer muncul saat disentuh, eksekusi langkah tetap mengikuti input legal. Gunakan tinggi dinamis dan inset bawah untuk perangkat pendek. Kembalikan fokus ke pemicu setelah dialog ditutup.
- Dexie dan JSON tetap v5. Tolak arsip v5 tanpa `curriculum` sebelum transaksi penggantian data. Pertahankan jalur impor v1–v4.
- Workbox membatasi precache pada 1.280 KiB. Inventaris dari worker terpasang memakai pola URL yang sama dengan CacheFirst. Periksa ukuran dan SHA-256 aset statis lokal, unduh berurutan, simpan hasil selesai bila dibatalkan. Paket puzzle opsional masuk IndexedDB. Status siap diperiksa ulang saat Settings dibuka.
- Pembaruan menunggu persetujuan di luar permainan dan dialog. Update now menunggu antrean tulis, meminta aktivasi worker dan memuat ulang tab peminta. Later menunda pembaruan.
- Logo kuda putih berlatar penuh #174d39 mengikuti arah visual Chess Mentor. Sumber `public/mark.svg` dan generator `node scripts/icons.mjs` menghasilkan favicon 48, Apple 180 serta any dan maskable 192/512. Generator memeriksa opasitas dan radius aman 40% pada maskable.

## P10.5 · Italian Game

- Pilot White dimuat terpisah di `/#italian`. Home tanpa unit dapat memulai Italian. Pengguna dengan unit aktif punya jalan masuk tersendiri sehingga pilihan lamanya tetap berlaku. Pilihan kedalaman hanya memfilter daftar.
- Gunakan satu target per posisi dan konteks. Posisi yang dicapai lewat urutan berbeda memakai kartu sama. Latihan opsional Ng5 punya konteks terpisah agar d3 dan Ng5 tidak berebut target. Alternatif yang valid berbeda dari ingatan tepat. Langkah legal tanpa bukti tetap Unverified Alternative.
- Catat jawaban pertama, jumlah percobaan, hint, durasi dan bantuan. Learn dan Guided menjadwalkan recall pertama setelah 10 menit. Review jatuh tempo memutakhirkan FSRS sekali. Enam keputusan pertama memakai identitas kartu Italian lama. Kemajuan tambahan berada di training.italian opsional dalam Dexie dan JSON v5. Impor v1–v4 tetap tersedia.
- Simpan posisi berikut sebelum animasi balasan selesai. Periksa revisi dalam transaksi Dexie untuk mencegah tab lama menimpa progres. Sinkronisasi hanya di penyimpanan origin yang sama. Gunakan backup untuk pindah perangkat.
- Kompilasi chess.js dan Stockfish saat authoring. Antarmuka membaca hasil terverifikasi secara lokal. Sampel Lichess yang terbatas membantu memilih cabang awal. Variasi lanjut dikurasi. Uji transfer memakai lima skenario yang posisinya terpisah dari pelajaran.
