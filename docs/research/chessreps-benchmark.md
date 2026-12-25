# ChessReps dan rancangan course Chess Mastery

Laporan produk dan spesifikasi pengembangan • 25 Desember 2026

**Keputusan yang disarankan** — Uji satu unit London dari langkah pertama sampai pemain bisa menghadapi perubahan urutan langkah tanpa bantuan. Tunda perluasan katalog sampai hasil tes tertunda bisa diukur.

## Ringkasan untuk tim produk

**Pertahankan ritme membaca posisi, membuat langkah, lalu melihat akibatnya.** Di dua giliran yang diamati, pemain mengatur tempo dengan menggerakkan buah. Sistem mengambil alih giliran lawan dan memperbarui catatan. Pengguna tidak perlu mengonfirmasi bahwa ia sudah membaca penjelasan.

### Catatan uji langsung · [London System, Learn #1](https://www.chessreps.com/opening/london)

Satu sesi publik tanpa login. Pengamatan dimulai dari tautan langsung. Satu drag dihitung sebagai satu langkah papan. Kolom terakhir menghitung klik di luar papan yang benar-benar dilakukan pada tahap itu.

| Tahap | Yang terlihat | Klik |
|---|---|---:|
| Masuk | Essentials 30 jalur sudah dipilih. Full Mastery memuat 64 jalur. Saya menekan Start with Essentials. | 1 |
| Sengaja memainkan 1.e4 | Catatan berubah menjadi penilaian yang menerima kualitas langkah dan menyarankan d4. Tersedia Try again dan Undo. | 0 |
| Memulihkan posisi | Saya memilih Try again dan pengantar awal kembali. Belum diuji apakah ada pintasan lain. | 1 |
| Memainkan 1.d4 | Respons Hitam berjalan otomatis. Catatan berikutnya membahas hubungan bishop c1, petak f4 dan kontrol e5. | 0 |
| Memainkan 2.Bf4 | Status giliran Hitam terlihat sementara, lalu catatan menjelaskan konsekuensi ...Nc6 bagi pion c dan rencana ...e5. | 0 |

**Kesimpulan pengukuran** — Tiga drag dan dua klik di luar papan, termasuk satu percobaan menyimpang dan pemulihannya. Dua langkah sesuai target tidak memerlukan Check atau Next. Angka ini tidak mencakup akhir jalur, perpindahan ke jalur kedua, atau pengalaman di ponsel.

Pada awal sesi, Practice menunjukkan syarat satu jalur, Puzzles dan Arena dua, Drill dan Time tiga. Ini adalah status kunci yang terlihat. Pembukaan mode sesudah syarat terpenuhi belum diuji. Di desktop, papan berada di kiri dan catatan di kanan. Pengantar cukup panjang dan bisa digulir. Tombol Hint dan riwayat tersedia tanpa harus dipakai.

### Mengapa penjelasannya bisa terasa mudah dipahami

Catatan pertama memberi gambaran tujuan opening. Catatan berikutnya menghubungkan satu langkah dengan satu petak penting. Setelah balasan Hitam, fokus beralih ke rencana lawan. Urutan ini memberi pemain alasan untuk melihat kembali papan setelah setiap langkah. Penulis bisa meniru cara berpikir tersebut dengan pertanyaan sederhana. Jika langkah terakhir lawan diganti, bagian mana dari penjelasan yang harus ikut berubah? Jika tidak ada yang berubah, periksa apakah catatannya terlalu umum.

**Contoh tulisan baru untuk posisi setelah ...Nc6 dengan pion hitam masih di c7** — “The knight on c6 blocks the c-pawn. Black may look for another way to challenge the center. Which central square does that knight attack alongside d4?” Jawaban penulis adalah e5. Gunakan pertanyaan ini saat review. Dalam latihan menggerakkan buah, tampilkan hanya tugas yang bisa dijawab lewat papan.

## 1. Apa yang bisa diverifikasi

Kajian ini menggunakan katalog, uji langsung awal trainer London di browser desktop, panduan penulis, dan dokumentasi publik. Mode premium, sinkronisasi, kesalahan taktis yang terbukti, dan implementasi internal belum diuji langsung. Penjelasan efektivitas di bawah merupakan analisis desain. Belum ada data hasil belajar pengguna yang diperiksa.

| Bukti publik | Implikasi untuk desain |
|---|---|
| [Katalog](https://www.chessreps.com/) menampilkan penulis, gambaran gaya dan jumlah jalur. London punya 64 jalur, Italian 122. [Katalog komunitas](https://www.chessreps.com/community) terpisah. | Tampilkan siapa yang menyusun materi dan jenis posisi yang akan dipelajari. Jumlah jalur hanya menunjukkan volume. |
| [Panduan penulis](https://www.chessreps.com/course-author-guide) menetapkan satu akar PGN, satu pilihan murid per posisi dan cabang dari respons lawan. Sistem menghasilkan jalur yang dimainkan satu per satu. | Penulis mengatur kompleksitas di editor. Pemain cukup memperhatikan keputusan di papan. |
| [Tentang ChessReps](https://www.chessreps.com/about) menyebut penulis bergelar memilih variasi dan menulis catatan. Data Lichess dipakai untuk mencari respons yang terlewat. | Pisahkan pekerjaan memilih rencana, mengukur frekuensi dan memeriksa taktik. Masing-masing menjawab pertanyaan berbeda. |
| [Trainer London](https://www.chessreps.com/opening/london) membuka jalur pertama dengan pengantar GM Mitrabha Guha, gambaran susunan buah dan tugas pertama. [Panduan London](https://www.chessreps.com/openings/london-system) menyediakan pembahasan variasi dan jebakan. | Beri orientasi singkat sebelum langkah pertama. Simpan teori panjang di halaman yang bisa dibuka saat diperlukan. |

### Cara penulis menentukan kedalaman

Panduan menyarankan sekitar 30–50 jalur dan biasanya 12–15 langkah. Penulis boleh berhenti lebih cepat ketika posisi sudah nyaman dimainkan atau melanjutkan sampai taktik selesai. Respons buruk yang populer tetap mendapat cabang. Respons langka layak masuk bila ada ancaman konkret. Angka tersebut pedoman editorial, bukan syarat kelulusan.

Catatan ditempel pada giliran murid. Penulis melihat posisi setelah langkah lawan, lalu menjelaskan perubahan, respons dan alasannya. Ini mengurangi kebutuhan pemain untuk mengingat paragraf yang dibaca beberapa langkah sebelumnya. Risiko utamanya adalah pemain bisa mengikuti instruksi tanpa membaca papan. Tes tertunda perlu menyembunyikan instruksi tersebut.

### Mengapa satu course bisa menghasilkan banyak latihan

Menurut [dokumentasi mode](https://www.chessreps.com/about) dan [panduan mengingat opening](https://www.chessreps.com/openings/how-to-memorize-chess-openings), tiap mode mengubah tugas pemain.

| Mode | Mekanisme publik | Yang perlu diuji di Chess Mastery |
|---|---|---|
| Learn | Pemain menjalankan langkah dengan catatan penulis. Lawan otomatis. | Apakah pemain bisa menyebut tujuan langkah? |
| Practice | Jalur dijadwalkan ulang lewat FSRS tanpa petunjuk awal. | Bisakah pemain mengingatnya besok? |
| Drill | Jalur yang dipelajari diacak. Kesalahan pertama menghentikan streak. | Apakah pemain membedakan cabang yang mirip? |
| Time Trials | Waktu awal 60 detik, tempo meningkat dan jalur bersih memberi tambahan waktu. | Apakah kecepatan meningkat tanpa mengorbankan akurasi? |
| Puzzles | Kesalahan lawan dari permainan Lichess menjadi soal taktik. | Bisakah pemain mengenali kesempatan yang muncul di luar hafalan? |
| Arena | Respons diambil dari permainan sekitar rating Arena. Engine menilai posisi akhir. Rating terpisah per course. | Apakah pemain tetap bisa bermain saat lawan menyimpang? |

Katalog menyebut Arena terbuka setelah dua jalur dengan rating awal 950. Angka ini khusus produk. Jangan tampilkan sebagai prediksi rating kompetitif. Puzzles dan Arena membutuhkan data tambahan di luar PGN penulis.

## 2. Desain yang diusulkan untuk Chess Mastery

Seluruh bagian berikut adalah usulan independen. Gunakan materi orisinal. Pertahankan antarmuka dan coach dalam bahasa Inggris sesuai arah proyek. Verifikasi kondisi repositori sebelum implementasi.

### Sesi harian

1. Dari Home, tekan **Start today's training**. Jika ada sesi tertunda, tawarkan **Resume** dan **From start**. Mengulang papan tidak menghapus riwayat.
2. Dahulukan review jatuh tempo. Jika antrean kosong, mulai keputusan baru. Pengguna baru langsung bermain sebagai Putih dari posisi awal London.
3. Learn memperlihatkan tujuan. Guided meminta langkah dengan bantuan bertahap. Drill mengacak cabang. Quiz menghilangkan bantuan dan menyisipkan posisi yang belum pernah dilihat. Review menjadwalkan keputusan yang perlu diulang.
4. Setelah langkah benar, jalankan respons otomatis. Biarkan catatan penting tetap terlihat sampai pemain bergerak. Jangan menutupnya dengan timer. Jangan memunculkan tombol analisis setiap giliran.
5. Tutup sesi dengan satu kesalahan penting, satu kesempatan mencoba lagi dan jadwal berikutnya. Bedakan keberhasilan setelah bantuan dari jawaban mandiri.

Pada ponsel, pertahankan papan di tempat yang sama saat catatan berganti. Sediakan tap dan drag, label giliran, undo untuk eksplorasi, serta teks pendamping untuk warna dan panah. Jaga tombol Hint dan Retry tetap terjangkau. Pada desktop, letakkan catatan dan riwayat di samping papan.

### Contoh unit orisinal — London, kapan rencana perlu berubah?

**Tujuan** — Pemain mengenali kapan bishop c1 bisa keluar dan kapan tekanan ke pusat atau b2 memerlukan perhatian. Berikut rancangan untuk penulis. Semua variasi dan klaim taktis masih harus melewati validasi sebelum rilis.

| Latihan | Posisi atau pemicu | Tugas |
|---|---|---|
| A. Susunan dasar | 1.d4 d5 | Temukan 2.Bf4 dan jelaskan pengaruh e3 terhadap diagonal bishop c1. |
| B. Urutan berbeda | 1.d4 Nf6 2.Bf4 d5 dibandingkan dengan 1.d4 d5 2.Bf4 Nf6 | Kenali posisi yang sama. Berikan kredit sekali untuk keputusan berikutnya. |
| C. Tekanan pusat | 1.d4 d5 2.Bf4 c5 | Identifikasi pion yang diserang. Penulis memilih satu respons setelah validasi. |
| D. Perubahan sasaran | 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nf3 Qb6 | Tunjuk sasaran queen sebelum memilih respons. Periksa b2 dan tekanan ke d4. Jangan menyatakan pion pasti hilang. |
| E. Transfer | Posisi baru dengan struktur serupa, dipisahkan dari bank latihan | Minta pemain memilih rencana dan memainkan tiga keputusan lanjutan. |

**Contoh coach untuk A** — Tampilkan satu bagian sesuai fase, hindari menumpuk semua teks sekaligus.

- Observe — “Black has matched your pawn in the center.”
- Goal — “Develop your dark-squared bishop before closing its diagonal.”
- Move — “Play Bf4.”
- Reason — “With the bishop outside, e3 can support d4 without blocking it on c1.”
- Check — “If you played e3 first, which bishop would lose its route to f4?”

Lima bantuan untuk A, dari ringan ke eksplisit — “Which piece might get blocked?” → “Look at your queenside bishop.” → “Trace the diagonal from c1.” → sorot c1 dan f4 → tampilkan panah dan Bf4. Pada kuis, nilai upaya pertama sebelum membuka bantuan.

Jika pemain memilih Nf3, jangan otomatis menyebutnya blunder. Setelah alternatif disetujui penulis, jelaskan perbedaan urutan langkah dan tawarkan kembali ke target. Jika sudah mencapai posisi yang sama, sambungkan ke latihan yang sesuai.

## 3. Spesifikasi untuk developer

### Produksi dan pemeriksaan konten

1. Tentukan warna, sasaran rating, kontrol waktu dan rencana akhir. Gunakan data berlisensi yang sesuai. Catat asal, tanggal snapshot, filter dan jumlah sampel.
2. Mulai dari satu PGN orisinal bercabang. Gunakan parser yang mempertahankan variasi bersarang dan komentar. Replay setiap cabang dengan chess.js dari posisi induknya. Gagalkan build bila giliran salah, langkah ilegal atau target murid bertentangan.
3. Bangun graf posisi. Simpan jalur asli untuk konteks penjelasan. Kunci posisi mencakup susunan buah, giliran, hak rokade dan en passant yang legal. Simpan riwayat langkah terpisah untuk aturan pengulangan. Batasi panjang traversal agar siklus tidak menghasilkan jalur tanpa akhir.
4. Hitung prioritas kekosongan, lalu tambahkan cabang yang paling sering ditemui. Tinjau ancaman berbahaya secara manual meski frekuensinya kecil.
5. Jalankan Stockfish saat build dengan versi, batas node, MultiPV dan sisi evaluasi tercatat. Uji target, alternatif, balasan terbaik lawan dan setiap klaim hukuman. Pisahkan skor mate dari centipawn. Tandai hasil tidak stabil untuk pemeriksaan lebih dalam. Engine tidak menentukan apakah penjelasan mudah dipahami.
6. Penulis kedua memeriksa catatan dari perspektif murid. Uji jalur lewat tampilan pemain, termasuk orientasi Hitam. Terbitkan paket berversi hanya setelah pemeriksaan lulus.

### Mengukur cabang yang hilang

ChessReps menandai respons dengan frekuensi lokal minimal 1% yang belum dijawab. Posisi yang lebih sering dicapai berbobot lebih tinggi. Skor publik berupa poin tanpa batas atas. Lihat [penjelasan metode](https://www.chessreps.com/about). Rumus berikut khusus prototipe kita.

**Prioritas = peluang mencapai posisi × frekuensi respons pada posisi tersebut.** Asumsikan murid mengikuti repertoire. Jika posisi A tercapai 60% dan responsnya 8%, dampaknya 4,8% dari sesi. Posisi B tercapai 5% dan responsnya 40%, dampaknya 2%. Kerjakan A dahulu. Gabungkan jalur transposisi tanpa menghitung permainan yang sama dua kali. Tandai sampel tipis sebagai belum cukup data.

Untuk metrik produk, gunakan persentase permainan uji yang tetap memiliki respons sampai batas langkah tertentu atau sampai titik akhir yang telah ditinjau. Hitung satu kegagalan pertama per permainan. Laporkan ukuran sampel, kedalaman dan proporsi permainan yang berakhir terlalu dini secara terpisah. Pisahkan cakupan materi dari penguasaan pengguna.

### Kontrak data dan perilaku

| Entitas | Bidang minimum |
|---|---|
| Course | id, revision, side, rootFen, audience, sourceManifest |
| Position | positionKey, fen, outgoingMoves, terminalPlan |
| Decision | id, positionKey, repertoireId, targetUci, allowedAlternatives, coach, hints, conceptId |
| Line | id, orderedEdges, objective, difficulty, endCondition |
| Evidence | decisionId, engineVersion, nodeBudget, evaluationPov, candidates, principalVariations, reviewer |
| Attempt | eventId, sessionId, decisionId, revision, mode, firstMove, hintLevel, elapsedMs, outcome, timestamp |

Gunakan UCI untuk identitas langkah dan SAN untuk tampilan. Buat ID keputusan stabil lintas revisi teks. Bila target berubah, migrasikan progres secara eksplisit. Hindari menggabungkan dua repertoire berbeda hanya karena posisinya sama.

| Hasil | Reaksi | Efek pada progres |
|---|---|---|
| Ilegal | Pertahankan posisi dan beri petunjuk aturan. | Catat terpisah dari kesalahan hafalan. |
| Target | Lanjut otomatis. | Beri kredit mandiri hanya untuk upaya pertama tanpa bantuan. |
| Valid Alternative | Jelaskan perbedaan. Sambungkan bila transposisi dikenal atau tawarkan Try again. | Catat kualitas catur terpisah dari ingatan target. |
| Kesalahan terverifikasi | Tunjukkan satu konsekuensi konkret lalu kembalikan posisi. | Jadwalkan ulang sesuai kebijakan review. |
| Legal belum dinilai | Jelaskan bahwa langkah belum dibahas. | Hindari label blunder dan penalti kualitas catur. |

Gunakan FSRS yang sudah ada. Untuk pilot, jadwalkan keputusan kritis dengan identitas stabil dan susun kembali menjadi jalur saat latihan. Jangan membuat kartu duplikat untuk awalan yang sama. Bila sistem lama menjadwalkan per jalur, ukur per keputusan terlebih dahulu tanpa mengganti jadwal produksi. Simpan event dan pembaruan kartu dalam satu transaksi idempoten.

### Batas teknis proyek

Pertahankan modul v2, Dexie dan backup v5, isolasi Stockfish WASM serta validasi lokal. Audit skema sebelum menambah store. Jika perubahan skema diperlukan, ajukan migrasi terpisah. Paket course dan engine dimuat sesuai kebutuhan lewat CacheFirst dengan aset berversi. Pertahankan precache ≤ 1,25 MiB. Tampilkan status siap offline setelah semua aset wajib tersedia. Saat engine gagal, latihan terkurasi tetap berfungsi. Abaikan respons worker dari posisi lama.

### Urutan pengerjaan dan kriteria lulus

| Tahap | Hasil yang harus bisa didemokan |
|---|---|
| 1. Pilot | Satu unit London, 6–8 jalur orisinal, satu transposisi, satu alternatif, satu kesalahan dengan konsekuensi terverifikasi. Bisa mulai dari awal dan melanjutkan setelah reload. |
| 2. Retensi | Review terjadwal, drill acak, tes tanpa bantuan dan ringkasan keputusan lemah. Retry atau reload tidak menggandakan kredit. |
| 3. Transfer | Soal penyimpangan dan simulasi lawan dari data tersaring. Jika sampel kosong, gunakan cabang kurasi dengan label yang jelas. |
| 4. Ekspansi | Tambahkan satu repertoire Hitam untuk menguji orientasi dan giliran, lalu English. Pertimbangkan timer dan peringkat setelah manfaat latihan terukur. |

**Pengujian wajib** — Unit test PGN bersarang, transposisi, rokade, en passant, konflik target, deduplikasi review dan invalidasi revisi. E2E dari pengguna baru sampai sesi kedua, mode pesawat setelah unduhan, restart, restore backup v5, worker timeout serta input ganda selama animasi. Jalankan seluruh regresi lama. Periksa visual pada 390×844 dan 1366×768.

**Evaluasi pilot** — Catat jumlah jawaban benar mandiri dibagi semua keputusan tes pada hari 1 dan 7, proporsi pengguna yang kembali, keberhasilan posisi baru, ketergantungan hint dan waktu sampai langkah pertama. Pisahkan pengguna yang tidak kembali dari pengguna yang menjawab salah. Untuk penggunaan pribadi, tampilkan jumlah soal bersama persentase dan bandingkan kelompok posisi dengan kesulitan serupa. Jika hafalan membaik tetapi posisi baru tetap gagal, tambah latihan membedakan ancaman sebelum menambah jalur.

**Batas pekerjaan** — Ini spesifikasi untuk ditinjau. Tidak ada perubahan repositori, pengujian engine, penyalinan course atau klaim bahwa rancangan telah lolos uji.


## 4. Skenario penerimaan untuk pengembang dan QA

Ini adalah target Chess Mastery yang dapat diuji. Gunakan data latihan buatan sendiri. Rekam kondisi awal, event papan, perubahan catatan dan hasil penyimpanan untuk tiap kasus.

| ID | Tindakan | Syarat lulus |
|---|---|---|
| UX01 | Pengguna baru menekan Start today's training. | Papan awal siap dimainkan. Level dasar telah dipilih dan dapat diubah tanpa menghapus progres. |
| UX02 | Jalankan satu jalur sampai selesai dengan semua target benar. | Nol klik wajib di luar papan sejak papan siap sampai ringkasan. Satu balasan per giliran lawan. Tidak ada balasan setelah posisi akhir. |
| UX03 | Mainkan e4 saat target d4 pada posisi awal. | Jika e4 sudah dikurasi sebagai alternatif, akui kualitasnya, sebut target dan sediakan pemulihan satu tindakan. Jangan kurangi skor kualitas. |
| UX04 | Lakukan retry lalu mainkan target. | Posisi, giliran dan catatan sesuai. Selesaikan latihan dengan status dibantu. Hasil pertama tetap tersimpan. |
| UX05 | Masukkan langkah kedua saat lawan bergerak, kemudian restart. | Tidak ada langkah rangkap. Balasan sesi lama tidak muncul setelah restart. |
| UX06 | Bandingkan catatan satu baris dan satu paragraf pada kedua viewport. | Papan tidak berpindah saat catatan berubah. Pemain bisa melihat tugas dan seluruh papan tanpa menggulir halaman. |
| UX07 | Mulai kuis dari posisi yang sudah pernah dipelajari. | Tidak ada bocoran dari teks, panah atau sorotan target. Petunjuk yang diminta tercatat sebelum penilaian. |
| UX08 | Matikan koneksi setelah paket siap, lalu tutup dan buka aplikasi di tengah jalur. | Sesi kembali ke keputusan terakhir yang belum terjawab. Tidak ada kredit ganda dan tidak perlu menunggu engine. |

### Cara memutuskan apakah pilot berhasil

Bandingkan build lama dan pilot dengan dua kelompok posisi setara. Tukar urutan pengujian pada sesi berikutnya agar pengalaman sebelumnya tidak selalu menguntungkan pilot. Catat klik wajib per jalur, klik bantuan sukarela dan klik pemulihan secara terpisah. Timer dimulai saat papan siap, sehingga waktu unduh tidak dianggap waktu berpikir. Simpan juga waktu dari Home sampai papan siap.

Hari pertama, mainkan dua jalur dan satu variasi pembanding. Keesokan harinya, tes tanpa petunjuk. Pada hari ketujuh, tambahkan posisi yang belum pernah dilatih. Tanyakan alasan setelah keputusan dibuat agar pertanyaan tidak membocorkan jawaban. Beri satu poin jika pemain mengenali perubahan posisi dan satu poin jika rencananya menanggapi perubahan itu. Pisahkan skor alasan dari kecocokan langkah.

**Keputusan rilis** — Perbaiki alur jika UX02 gagal. Jika klik berkurang tetapi jawaban mandiri memburuk, tinjau apakah coach terlalu cepat memberi jawaban. Jika jawaban hafalan bagus tetapi alasan lemah, tambah posisi pembanding. Pada sampel pribadi yang kecil, tampilkan hasil per posisi dan ulangi pengamatan sebelum menyimpulkan tren.

### Instruksi awal untuk Codex

Audit read-only alur Home sampai akhir satu latihan di checkout aktual. Petakan setiap klik wajib ke komponen dan event yang memicunya. Bedakan kontrol opsional dari penghalang kemajuan. Laporkan hasil terhadap UX01–UX08, termasuk bagian yang belum diuji. Prioritaskan perubahan minimum pada satu unit London. Pertahankan pengujian dan batas teknis yang sudah ada. Jangan menyimpulkan seluruh Phase 11 perlu ditunda hanya dari benchmark ini.
