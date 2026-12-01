# vart studio

Platform latihan taktik dan ulasan permainan catur modern berbasis web yang berjalan secara lokal menggunakan **vanilla HTML, CSS, dan JavaScript** tanpa *build tools* atau *bundler*.

## Fitur Utama

### 1. Mode Teka-Teki (Puzzles)
- **48 Puzzle Bawaan Terverifikasi**: Mencakup fase **Pembukaan** (*opening*), **Tengah Permainan** (*middlegame*), dan **Akhir Permainan** (*endgame*), termasuk kombinasi panjang (4 hingga 10 setengah langkah / *plies*).
- **Beragam Tema Taktik**: *Skakmat (Mate)*, *Garpuan (Fork)*, *Paku (Pin)*, *Tusukan (Skewer)*, *Pengalihan (Deflection)*, *Serangan Terbuka (Discovered Attack)*, dan *Menangkap Bidak (Capture)*.
- **Filter Ganda & Acak Tanpa Batas**: Filter berdasarkan tingkat kesulitan (*Mudah < 1200*, *Menengah 1200–1600*, *Sulit > 1600*) dan tema taktik, dengan riwayat acak anti-pengulangan beruntun.
- **Muat Data Eksternal (Upload JSON / CSV)**: Mendukung impor file `.json` atau `.csv` (termasuk format puzzle Lichess `PuzzleId,FEN,Moves,Rating,Themes`) dengan validasi otomatis melalui `chess.js`.
- **Interaksi Lengkap**: *Drag-and-drop*, *klik-ke-klik*, modal promosi pion, *Petunjuk (Hint)*, *Ulangi Puzzle*, dan penghitung *Streak*.

### 2. Mode Ulasan Game (Game Review — Gratis)
- **Input PGN Fleksibel**: Tempel notasi PGN dari Chess.com / Lichess atau daftar langkah standar, atau klik **Muat Contoh PGN** (*Morphy's Opera Game*).
- **Navigasi Langkah & Evaluation Bar**: Telusuri permainan langkah demi langkah (*Pertama*, *Mundur*, *Maju*, *Terakhir*, tombol panah keyboard, atau klik langsung pada daftar langkah) dengan *evaluation bar* real-time.
- **Mesin Analisis Ganda**: Menggunakan **Stockfish (Web Worker)** melalui CDN jika tersedia, serta **Evaluator Cadangan (Fallback Engine)** lokal berbasis `chess.js` (*Alpha-Beta + Quiescence Search*) agar tetap berfungsi andal saat dibuka melalui `file://` atau koneksi terbatas.
- **Klasifikasi Kualitas Langkah & Akurasi**: Menilai setiap langkah Putih dan Hitam ke dalam 6 kategori (**Brilian**, **Terbaik**, **Sangat Bagus**, **Bagus**, **Terlewat**, dan **Kesalahan**) beserta ringkasan persentase akurasi dan alasan evaluasi.

## Cara Menjalankan Secara Lokal

1. Pastikan perangkat terhubung ke internet untuk memuat aset library CDN (`jQuery`, `chess.js`, `chessboard.js`, dan gambar bidak catur).
2. Buka `index.html` langsung di browser, **atau** jalankan menggunakan ekstensi *Live Server* (VS Code) agar Web Worker Stockfish dapat berjalan optimal.

## Struktur Kode

- `index.html` — Antarmuka *vart studio* dengan navigasi tab (*Teka-Teki* & *Ulasan Game*), papan catur, panel kontrol, dan dependensi CDN.
- `style.css` — Tema gelap modern yang bersih dan fokus pada papan catur, warna papan klasik hijau-krem, serta badge warna untuk setiap klasifikasi langkah.
- `puzzles.js` — Bank data 48 puzzle bawaan (`BUILTIN_PUZZLES`), pemetaan label tema/fase, serta fungsi validator & importer file eksternal JSON/CSV (`importExternalPuzzles`).
- `review.js` — Parser PGN (`parsePgnGame`), adaptor Stockfish Web Worker (`StockfishBridge`), evaluator cadangan lokal (`fallbackEvaluatePosition`), klasifikasi kualitas langkah (`classifyAnalyzedMove`), dan kalkulator akurasi (`calculateAccuracy`).
- `app.js` — Pengendali utama antarmuka dan state untuk kedua mode (*Teka-Teki* dan *Ulasan Game*).
- `README.md` — Dokumentasi fitur, cara penggunaan, struktur kode, dan lisensi MIT.

## Lisensi (MIT License)

```text
MIT License

Copyright (c) 2026 vart studio Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
