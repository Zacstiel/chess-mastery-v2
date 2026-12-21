# Riset produk dan blueprint UX

Catatan Phase 1 berdasarkan pengetahuan umum tentang produk. Studi Chessly dijadwalkan pada Phase 5, jika dibutuhkan, melalui serah terima browser dan aturan clean-room di §03.

| Produk | Pola yang berguna | Keputusan untuk Chess Mastery |
| --- | --- | --- |
| Chess.com | Game Review menghubungkan momen kritis dengan analisis dan kesempatan mencoba ulang | Minta pengguna memilih momen kritis sebelum melihat saran. Jadikan kesalahan yang relevan bahan review |
| Lichess | Analysis Board memudahkan eksplorasi variasi, dan puzzle per tema memusatkan latihan | Pertahankan papan sebagai fokus dan beri akses ke variasi serta latihan yang sesuai dengan motif kesalahan |
| Chessable | Latihan mengulang langkah dari posisi tertentu dan menguji ingatan repertoar | Terapkan recall aktif, lalu uji alasan langkah dan kemampuan menghadapi deviasi |
| Anki | Antrean review berdasarkan jadwal membantu menjaga retensi | Pisahkan jadwal recall posisi dikenal dari uji transfer. Catat jawaban mandiri dan jawaban dengan petunjuk secara terpisah |

## Blueprint alur Phase 3

1. **Placement.** Sajikan posisi interaktif dengan satu tugas per layar. Gunakan hasil untuk memilih titik mulai latihan. Tampilkan estimasi level latihan sebagai hasil sementara.
2. **Beranda.** Utamakan tombol **Mulai latihan hari ini**, alasan pemilihan latihan, dan pilihan durasi. Tampilkan progres yang sudah tercatat dan berikan jalur untuk melanjutkan sesi yang tersimpan.
3. **London System.** Tampilkan tujuan singkat dan demo, lalu tugas Guided, Independent, dan Deviation. Setelah pengguna menjawab, jelaskan tujuan langkah dan bedakan langkah repertoar dari alternatif yang valid.
4. **Scenario.** Sajikan satu posisi dengan tujuan konkret. Pertahankan posisi dan giliran saat pengguna berpindah layar. Tampilkan petunjuk Coach bertahap dan umpan balik dalam Bahasa Indonesia dengan variasi terverifikasi saat diperlukan.
5. **Review dan resume.** Akhiri sesi dengan kelemahan yang teramati dan jadwal review. Simpan posisi, kemajuan, dan status bantuan lokal. Saat dibuka kembali, tawarkan lanjut dari tugas terakhir yang tersimpan.

## Tata letak dan pemeriksaan

- Mobile memakai papan selebar ruang yang tersedia, instruksi singkat di atas, dan kontrol di bawah. Aksi utama, giliran, dan status langkah terlihat tanpa menggulir selama pengguna memilih langkah. Navigasi mobile menampilkan Beranda, Belajar, Latihan, dan Lainnya. Opening, Bermain, Analisis, dan Progres dapat diakses dari Lainnya setelah siap.
- Desktop menempatkan papan di sebelah panel instruksi, petunjuk, atau riwayat. Papan mendukung tap, drag, dan keyboard. Fokus terlihat jelas dan status petak terpilih dapat dibedakan lewat bentuk serta warna.
- Sediakan status saat engine memproses posisi atau gagal merespons. Langkah papan tetap bisa dipakai saat analisis berjalan. Beri opsi mencoba ulang ketika analisis gagal, dan beri tahu pengguna jika progres gagal disimpan.
- Verifikasi tampilan browser pada enam viewport §10. Cek overflow, target sentuh, kontras, dan visibilitas papan. Uji alur placement sampai resume dengan reload dan cek bahwa progres lokal benar-benar pulih.
