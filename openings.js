// openings.js — vart studio Chess Platform
// Comprehensive Chess.com-style Opening Courses Catalog (46 Courses) & Practice Trainer

'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// OPENINGS COURSES DATABASE (46 Lengkap Ala Chess.com)
// ─────────────────────────────────────────────────────────────────────────────

const OPENINGS_DB = [
  // ── 1.e4 KLASIK ─────────────────────────────────────────────────────────────
  {
    id: "italian_game",
    name: "Italian Game (Giuoco Piano & Two Knights)",
    eco: "C50-C59",
    category: "e4",
    duration: "24 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","c2c3","g8f6","d2d4","e5d4","c3d4","c5b4"],
    sanLine: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+",
    description: "Pelajari ide utama Italian Game, tekanan ke petak f7, dan perebutan pusat dengan c3-d4 untuk kedua pihak.",
    ideas: ["Arahkan Gajah c4 ke petak lemah f7", "Bangun pusat kokoh dengan c3 dan d4", "Rokade cepat sebelum membuka pusat"],
    children: []
  },
  {
    id: "ruy_lopez_main",
    name: "Ruy Lopez (Main Line & Morphy Defense)",
    eco: "C60-C99",
    category: "e4",
    duration: "28 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","g8f6","e1g1","f8e7","f1e1","b7b5","a4b3","d7d6"],
    sanLine: "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6",
    description: "Pembukaan paling klasik dan strategis di tingkat Grandmaster — menekan Kuda c6 dan pusat e5.",
    ideas: ["Tekan Kuda c6 yang menjaga pion e5", "Siapkan manuver c3-d4 dan Nbd2-f1-g3", "Hitam membalas dengan a6-b5 dan Na5"],
    children: []
  },
  {
    id: "ruy_lopez_tricky",
    name: "Ruy Lopez Tricky Systems (Schliemann, Exchange & Open)",
    eco: "C63-C80",
    category: "e4",
    duration: "19 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","g1f3","b8c6","f1b5","f7f5","b1c3","f5e4","c3e4","d7d5","f3e5","d5e4"],
    sanLine: "1. e4 e5 2. Nf3 Nc6 3. Bb5 f5 4. Nc3 fxe4 5. Nxe4 d5 6. Nxe5 dxe4",
    description: "Kuasai tiga variasi tajam Ruy Lopez: Schliemann (3...f5), Exchange Variation, dan Open Variation.",
    ideas: ["Hadapi serangan balik tajam 3...f5", "Hukum kelemahan struktur pion di Exchange", "Manfaatkan keunggulan perkembangan di garis terbuka"],
    children: []
  },
  {
    id: "scotch_game",
    name: "The Scotch Game",
    eco: "C45",
    category: "e4",
    duration: "22 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","g1f3","b8c6","d2d4","e5d4","f3d4","g8f6","d4c6","b7c6","e4e5","d8e7"],
    sanLine: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 5. Nxc6 bxc6 6. e5 Qe7",
    description: "Buka pusat sejak langkah ke-3 dengan 3.d4 untuk menciptakan permainan taktis yang dinamis dan tak seimbang.",
    ideas: ["Rebut ruang pusat lebih awal dengan d4", "Gunakan keunggulan struktur pion setelah Nxc6", "Hitam mengandalkan perkembangan cepat dan pasangan gajah"],
    children: []
  },
  {
    id: "vienna_bishop",
    name: "Vienna Game & Bishop's Opening",
    eco: "C25-C29",
    category: "e4",
    duration: "25 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","b1c3","g8f6","f2f4","d7d5","f4e5","f6e4","g1f3","f8e7","d2d4","e8g8"],
    sanLine: "1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Nf3 Be7 6. d4 O-O",
    description: "Pelajari urutan langkah dan ide serangan tajam sayap raja pada Vienna Game dan Bishop's Opening.",
    ideas: ["Buka lajur f dengan f2-f4", "Kontrol petak d5 dengan Nc3", "Hitam wajib membalas di pusat dengan ...d5"],
    children: []
  },
  {
    id: "petroff_defense",
    name: "The Petroff Defense",
    eco: "C42-C43",
    category: "e4",
    duration: "34 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","g1f3","g8f6","f3e5","d7d6","e5f3","f6e4","d2d4","d6d5","f1d3","f8d6"],
    sanLine: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. d4 d5 6. Bd3 Bd6",
    description: "Salah satu pertahanan paling solid melawan 1.e4 — langsung menyerang balik pion e4 Putih.",
    ideas: ["Usir Kuda e5 dengan ...d6 sebelum memakan e4", "Amankan struktur simetris yang kokoh", "Putih menekan lewat perkembangan cepat c4 dan Re1"],
    children: []
  },
  {
    id: "four_knights",
    name: "The Four Knights Game",
    eco: "C47-C49",
    category: "e4",
    duration: "17 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","g1f3","b8c6","b1c3","g8f6","f1b5","f8b4","e1g1","e8g8","d2d3","d7d6"],
    sanLine: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 Bb4 5. O-O O-O 6. d3 d6",
    description: "Pembukaan simetris penuh prinsip dasar catur dengan rencana strategis yang jelas bagi Putih maupun Hitam.",
    ideas: ["Kembangkan keempat Kuda ke petak pusat", "Pecah simetri lewat Bg5 atau d4 pada momen tepat", "Waspadai jebakan pin di lajur e"],
    children: []
  },
  {
    id: "kings_gambit",
    name: "The King's Gambit",
    eco: "C30-C39",
    category: "e4",
    duration: "27 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","f2f4","e5f4","g1f3","g7g5","f1c4","f8g7","e1g1","d7d6","d2d4"],
    sanLine: "1. e4 e5 2. f4 exf4 3. Nf3 g5 4. Bc4 Bg7 5. O-O d6 6. d4",
    description: "Gambit legendaris era romantik: korbankan pion f4 demi pusat penuh, lajur f terbuka, dan serangan cepat!",
    ideas: ["Buka lajur f untuk Benteng setelah rokade", "Hancurkan pusat Hitam dengan d4 dan Bc4", "Hitam bertahan dengan ...g5 atau counter ...d5"],
    children: []
  },
  {
    id: "center_danish",
    name: "Center Game & Danish Gambit",
    eco: "C21-C22",
    category: "e4",
    duration: "18 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e5","d2d4","e5d4","c2c3","d4c3","f1c4","c3b2","c1b2","d7d6","g1f3"],
    sanLine: "1. e4 e5 2. d4 exd4 3. c3 dxc3 4. Bc4 cxb2 5. Bxb2 d6 6. Nf3",
    description: "Korbankan satu hingga dua pion untuk menempatkan dua Gajah mematikan yang membidik langsung Raja lawan.",
    ideas: ["Pasangan Gajah Bc4 dan Bb2 menguasai diagonal panjang", "Serang sebelum lawan sempat rokade", "Hitam dapat mengembalikan pion dengan ...d5 untuk menetralkan"],
    children: []
  },
  {
    id: "french_3nc3",
    name: "French Defense with 3.Nc3",
    eco: "C11-C19",
    category: "e4",
    duration: "22 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e6","d2d4","d7d5","b1c3","g8f6","c1g5","f8e7","e4e5","f6d7","g5e7","d8e7"],
    sanLine: "1. e4 e5? 1. e4 e6 2. d4 d5 3. Nc3 Nf6 4. Bg5 Be7 5. e5 Nfd7 6. Bxe7 Qxe7".replace("1. e4 e5? ", ""),
    description: "Garis utama Pertahanan Prancis melawan 3.Nc3 (Classical & Winawer) yang penuh pertempuran struktur pion.",
    ideas: ["Putih merebut ruang dengan e4-e5 dan f4", "Hitam meruntuhkan rantai pion dengan ...c5 dan ...f6", "Aktifkan Gajah petak terang c8 Hitam"],
    children: []
  },
  {
    id: "french_tarrasch_advance",
    name: "French Tarrasch & Advance Variations",
    eco: "C02-C09",
    category: "e4",
    duration: "26 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","e7e6","d2d4","d7d5","b1d2","g8f6","e4e5","f6d7","f1d3","c7c5","c2c3","b8c6"],
    sanLine: "1. e4 e6 2. d4 d5 3. Nd2 Nf6 4. e5 Nfd7 5. Bd3 c5 6. c3 Nc6",
    description: "Pelajari rencana kokoh Putih di French Tarrasch (3.Nd2) dan dorongan ruang di Advance Variation (3.e5).",
    ideas: ["Pertahankan pangkal rantai pion d4 dengan c3", "Hitam menekan d4 lewat ...c5, ...Nc6, dan ...Qb6", "Putih menyiapkan serangan sayap raja"],
    children: []
  },
  {
    id: "caro_kann",
    name: "The Caro-Kann Defense",
    eco: "B10-B19",
    category: "e4",
    duration: "30 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c6","d2d4","d7d5","b1c3","d5e4","c3e4","c8f5","e4g3","f5g6","h2h4","h7h6"],
    sanLine: "1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 5. Ng3 Bg6 6. h4 h6",
    description: "Pertahanan super solid yang mengeluarkan Gajah c8 ke f5 sebelum menutup dengan ...e6.",
    ideas: ["Keluarkan Gajah terang ke f5 sebelum ...e6", "Struktur pion Hitam sangat kuat untuk endgame", "Putih mengejar ruang dengan h4-h5"],
    children: []
  },
  {
    id: "scandinavian_defense",
    name: "The Scandinavian Defense",
    eco: "B01",
    category: "e4",
    duration: "24 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","d7d5","e4d5","d8d5","b1c3","d5a5","d2d4","g8f6","g1f3","c7c6","f1c4","c8f5"],
    sanLine: "1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 c6 6. Bc4 Bf5",
    description: "Langsung menantang pion e4 di langkah pertama untuk memaksa struktur terbuka dan permainan praktis.",
    ideas: ["Tarik Ratu dengan aman ke a5 setelah Nc3", "Kembangkan Bf5 sebelum ...e6 seperti Caro-Kann", "Putih memanfaatkan tempo pengembangan atas Ratu Hitam"],
    children: []
  },
  {
    id: "pirc_modern",
    name: "Pirc Defense & Modern Defense",
    eco: "B06-B09",
    category: "e4",
    duration: "36 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","d7d6","d2d4","g8f6","b1c3","g7g6","f2f4","f8g7","g1f3","e8g8","f1d3","b8a6"],
    sanLine: "1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 O-O 6. Bd3 Na6",
    description: "Pertahanan hipermodern fleksibel: biarkan Putih membangun pusat besar lalu serang dari samping!",
    ideas: ["Fianchetto Gajah g7 mengintai diagonal panjang", "Serang balik pusat Putih dengan ...c5 atau ...e5", "Putih bisa bermain agresif dengan Austrian Attack (f4)"],
    children: []
  },
  {
    id: "alekhine_defense",
    name: "Alekhine's Defense",
    eco: "B02-B05",
    category: "e4",
    duration: "33 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","g8f6","e4e5","f6d5","d2d4","d7d6","g1f3","c8g4","f1e2","e7e6","e1g1","f8e7"],
    sanLine: "1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 Bg4 5. Be2 e6 6. O-O Be7",
    description: "Pancing pion-pion Putih maju terlalu jauh dengan 1...Nf6, lalu runtuhkan pusatnya yang rentan.",
    ideas: ["Pancing e5 dan c4 agar pusat Putih melebar", "Runtuhkan pusat dengan ...d6, ...dxe5, dan ...c5", "Putih menjaga kendali ruang tanpa overextend"],
    children: []
  },

  // ── SISILIA (SICILIAN) ──────────────────────────────────────────────────────
  {
    id: "sicilian_najdorf",
    name: "Sicilian Najdorf",
    eco: "B90-B99",
    category: "sicilian",
    duration: "10 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","a7a6","c1e3","e7e5","d4b3"],
    sanLine: "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e5 7. Nb3",
    description: "Raja segala variasi Sisilia (favorit Fischer & Kasparov): 5...a6 mengontrol b5 dan menyiapkan serangan tajam.",
    ideas: ["5...a6 mencegah Bb5 dan Nb5 sambil menyiapkan ...e5 atau ...b5", "Putih bisa melancarkan English Attack (Be3, f3, Qd2)", "Pertarungan sengit di kedua sayap"],
    children: []
  },
  {
    id: "sicilian_rossolimo",
    name: "Sicilian Rossolimo & Moscow Variations",
    eco: "B30-B52",
    category: "sicilian",
    duration: "22 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","g1f3","b8c6","f1b5","g7g6","e1g1","f8g7","f1e1","e7e5","b5c6","d7c6"],
    sanLine: "1. e4 c5 2. Nf3 Nc6 3. Bb5 g6 4. O-O Bg7 5. Re1 e5 6. Bxc6 dxc6",
    description: "3.Bb5 menjadi senjata modern favorit Grandmaster melawan Sisilia — menghindari teori rumit Open Sicilian.",
    ideas: ["Rusak struktur pion Hitam dengan Bxc6", "Kontrol petak terang dan pusat secara posisional", "Hitam mengandalkan pasangan gajah untuk counterplay"],
    children: []
  },
  {
    id: "sicilian_alapin",
    name: "Sicilian Alapin Variation (2.c3)",
    eco: "B22",
    category: "sicilian",
    duration: "17 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","c2c3","g8f6","e4e5","f6d5","d2d4","c5d4","g1f3","b8c6","c3d4","d7d6"],
    sanLine: "1. e4 c5 2. c3 Nf6 3. e5 Nd5 4. d4 cxd4 5. Nf3 Nc6 6. cxd4 d6",
    description: "Anti-Sisilia praktis dan kuat: 2.c3 membangun pusat pion penuh e4+d4 tanpa harus menghafal ratusan teori.",
    ideas: ["Bangun pusat ideal d4-e4 dengan dukungan c3", "Hitam merespons aktif dengan 2...Nf6 atau 2...d5", "Ciptakan permainan terbuka dengan keunggulan ruang"],
    children: []
  },
  {
    id: "closed_sicilian",
    name: "The Closed Sicilian",
    eco: "B23-B26",
    category: "sicilian",
    duration: "19 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","b1c3","b8c6","g2g3","g7g6","f1g2","f8g7","d2d3","d7d6","f2f4","e7e6"],
    sanLine: "1. e4 c5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. d3 d6 6. f4 e6",
    description: "Pendekatan strategis yang tenang namun menyimpan serangan sayap raja mematikan lewat f4-f5.",
    ideas: ["Fianchetto Bg2 dan bangun serangan f4-f5", "Hindari pertukaran awal di d4", "Hitam menyerang balik di sayap menteri dengan ...Rb8 dan ...b5"],
    children: []
  },
  {
    id: "sicilian_sveshnikov",
    name: "Sicilian Sveshnikov",
    eco: "B33",
    category: "sicilian",
    duration: "15 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","g1f3","b8c6","d2d4","c5d4","f3d4","g8f6","b1c3","e7e5","d4b5","d7d6","c1g5","a7a6","b5a3"],
    sanLine: "1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 e5 6. Ndb5 d6 7. Bg5 a6 8. Na3",
    description: "Andalan Magnus Carlsen! Hitam rela memberi lubang d5 demi aktivitas perwira luar biasa dan dorongan ...f5.",
    ideas: ["Dorong ...e5 mengusir Kuda Putih ke tepi (a3)", "Putih berusaha menguasai petak d5 secara permanen", "Hitam membalas dinamis dengan ...b5 dan ...f5"],
    children: []
  },
  {
    id: "sicilian_dragon",
    name: "Sicilian Dragon",
    eco: "B70-B79",
    category: "sicilian",
    duration: "13 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","g7g6","c1e3","f8g7","f2f3","e8g8","d1d2","b8c6"],
    sanLine: "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 7. f3 O-O 8. Qd2 Nc6",
    description: "Salah satu pembukaan paling tajam di catur! Rokade berlawanan arah memicu balapan skakmat yang mendebarkan.",
    ideas: ["Gajah Naga di g7 mengincar sayap menteri Putih", "Putih meluncurkan Yugoslav Attack (h4-h5 dan Bh6)", "Hitam membalas di lajur c dengan ...Rc8 dan pengorbanan ...Rxc3"],
    children: []
  },
  {
    id: "sicilian_2e6",
    name: "Sicilian with 2...e6 (Taimanov & Kan)",
    eco: "B40-B49",
    category: "sicilian",
    duration: "22 menit",
    challenges: "10 Tantangan",
    moves: ["e2e4","c7c5","g1f3","e7e6","d2d4","c5d4","f3d4","b8c6","b1c3","d8c7","f1e2","a7a6"],
    sanLine: "1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 Nc6 5. Nc3 Qc7 6. Be2 a6",
    description: "Variasi Sisilia 2...e6 yang sangat fleksibel — kokoh terhadap serangan dini dan penuh rencana balik.",
    ideas: ["Ratu di c7 mengontrol lajur c dan petak e5", "Struktur ...e6 + ...a6 + ...b5 sangat liat", "Putih dapat menekan ruang dengan Be3, f4, dan Qf3"],
    children: []
  },

  // ── 1.d4 QUEEN'S GAMBIT & SISTEM SOLID ──────────────────────────────────────
  {
    id: "qgd_main",
    name: "Queen's Gambit Declined (QGD)",
    eco: "D30-D69",
    category: "d4",
    duration: "24 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","e7e6","b1c3","g8f6","c1g5","f8e7","e2e3","e8g8","g1f3","b8d7"],
    sanLine: "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7",
    description: "Fondasi klasik catur posisional: Hitam mempertahankan pusat d5 dengan ...e6 secara kokoh.",
    ideas: ["Putih menekan pusat d5 dengan Bg5, Nc3, dan Rc1", "Hitam membebaskan posisi dengan ...c5 atau ...e5", "Struktur solid dengan peluang jangka panjang"],
    children: []
  },
  {
    id: "qgd_exchange",
    name: "Queen's Gambit Exchange Variation",
    eco: "D35-D36",
    category: "d4",
    duration: "28 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","e7e6","b1c3","g8f6","c4d5","e6d5","c1g5","f8e7","e2e3","c7c6","f1d3","b8d7","d1c2"],
    sanLine: "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. cxd5 exd5 5. Bg5 Be7 6. e3 c6 7. Bd3 Nbd7 8. Qc2",
    description: "Kuasai struktur Carlsbad (minority attack b4-b5) serta strategi Tarrasch & Semi-Tarrasch.",
    ideas: ["Luncurkan Minority Attack (b4-b5) di sayap menteri", "Bisa juga membangun serangan pusat lewat Nge2 dan f3-e4", "Hitam mencari counterplay di sayap raja"],
    children: []
  },
  {
    id: "qga_main",
    name: "Queen's Gambit Accepted (QGA)",
    eco: "D20-D29",
    category: "d4",
    duration: "19 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","d5c4","g1f3","g8f6","e2e3","e7e6","f1c4","c7c5","e1g1","a7a6"],
    sanLine: "1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 4. e3 e6 5. Bxc4 c5 6. O-O a6",
    description: "Hitam menerima pion c4 bukan untuk mempertahankannya, melainkan untuk membuka posisi dan menyerang pusat dengan ...c5.",
    ideas: ["Jangan serakah menjaga pion c4 — segera balas dengan ...c5!", "Putih mendapat pusat kuat setelah 3.e4 atau 3.Nf3", "Hitam mengincar ekspansi cepat ...b5 dan ...Bb7"],
    children: []
  },
  {
    id: "qg_bf4",
    name: "Queen's Gambit Bf4 Variation",
    eco: "D37",
    category: "d4",
    duration: "19 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","e7e6","b1c3","g8f6","g1f3","f8e7","c1f4","e8g8","e2e3","c7c5"],
    sanLine: "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 Be7 5. Bf4 O-O 6. e3 c5",
    description: "Alternatif modern yang sangat populer bagi Putih: mengembangkan Gajah ke f4 untuk mengontrol diagonal h2-b8.",
    ideas: ["Gajah f4 mengawasi petak c7 dan e5 secara aktif", "Hitam menantang pusat lewat 6...c5, 6...Nbd7, atau 6...b6", "Permainan strategis yang bersih dan tajam"],
    children: []
  },
  {
    id: "qg_cambridge_springs",
    name: "Queen's Gambit Cambridge Springs & Orthodox",
    eco: "D52-D63",
    category: "d4",
    duration: "23 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","e7e6","b1c3","g8f6","c1g5","b8d7","e2e3","c7c6","g1f3","d8a5"],
    sanLine: "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. e3 c6 6. Nf3 Qa5",
    description: "Pertahanan taktis yang telah dimainkan para Juara Dunia selama seabad! 6...Qa5 mem-pin Nc3 dan mengancam ...Ne4.",
    ideas: ["6...Qa5 melepaskan pin pada Nf6 dan mengincar Nc3 + Bg5", "Ancaman klasik ...Ne4 dan ...Bb4 sangat berbahaya", "Putih merespons tepat dengan Nd2 atau cxd5"],
    children: []
  },
  {
    id: "slav_defense",
    name: "The Slav Defense",
    eco: "D10-D19",
    category: "d4",
    duration: "31 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","c7c6","g1f3","g8f6","b1c3","d5c4","a2a4","c8f5","e2e3","e7e6"],
    sanLine: "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 dxc4 5. a4 Bf5 6. e3 e6",
    description: "Salah satu pertahanan terkuat melawan Queen's Gambit — menjaga d5 sambil membebaskan Gajah c8 ke f5!",
    ideas: ["Keluarkan Gajah c8 ke f5 sebelum ...e6", "5.a4 mencegah Hitam mempertahankan pion c4 dengan ...b5", "Struktur pion kokoh dan penuh taktik"],
    children: []
  },
  {
    id: "semi_slav",
    name: "The Semi-Slav Defense",
    eco: "D43-D49",
    category: "d4",
    duration: "14 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c2c4","c7c6","g1f3","g8f6","b1c3","e7e6","e2e3","b8d7","f1d3","d5c4","d3c4","b7b5"],
    sanLine: "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 e6 5. e3 Nbd7 6. Bd3 dxc4 7. Bxc4 b5",
    description: "Segitiga pion c6-d5-e6 yang menggabungkan kekokohan Slav dengan ledakan taktis Meran (...dxc4 lalu ...b5).",
    ideas: ["Bangun benteng segitiga c6-d5-e6", "Lepaskan ketegangan dengan ...dxc4 lalu ...b5-b4", "Putih bisa memilih jalur super tajam 5.Bg5 (Botvinnik/Moscow)"],
    children: []
  },
  {
    id: "london_colle",
    name: "London System & Colle System",
    eco: "D02-D05",
    category: "d4",
    duration: "30 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","d7d5","c1f4","g8f6","e2e3","e7e6","g1f3","c7c5","c2c3","b8c6","b1d2","f8d6"],
    sanLine: "1. d4 d5 2. Bf4 Nf6 3. e3 e6 4. Nf3 c5 5. c3 Nc6 6. Nbd2 Bd6",
    description: "Sistem pembukaan paling populer dan mudah dikuasai! Struktur piramida d4-e3-c3 sangat solid melawan apa pun.",
    ideas: ["Keluarkan Gajah ke f4 sebelum menutup dengan e3", "Tanamkan Kuda di petak kuat e5", "Colle System menyiapkan dorongan pusat e3-e4"],
    children: []
  },
  {
    id: "catalan_opening",
    name: "The Catalan Opening",
    eco: "E00-E09",
    category: "d4",
    duration: "21 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","e7e6","g2g3","d7d5","f1g2","f8e7","g1f3","e8g8","e1g1","d5c4"],
    sanLine: "1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O dxc4",
    description: "Senjata favorit para Juara Dunia modern! Gajah g2 menekan diagonal panjang h1-a8 sepanjang permainan.",
    ideas: ["Gajah Catalan di g2 mendominasi diagonal panjang", "Putih sering mengorbankan pion c4 demi tekanan posisional kuat", "Hitam berjuang menyelesaikan perkembangan sayap menteri"],
    children: []
  },
  {
    id: "trompowsky_torre",
    name: "Trompowsky & Torre Attack",
    eco: "A45-A48",
    category: "d4",
    duration: "33 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c1g5","f6e4","g5f4","c7c5","f2f3","d8a5","c2c3","e4f6","d4d5"],
    sanLine: "1. d4 Nf6 2. Bg5 Ne4 3. Bf4 c5 4. f3 Qa5+ 5. c3 Nf6 6. d5",
    description: "Kejutkan pemain 1...Nf6 sejak langkah kedua dengan 2.Bg5 — langsung merusak rencana pertahanan India lawan!",
    ideas: ["Ancam merusak struktur pion Hitam lewat Bxf6", "Keluar dari jalur teori utama sejak langkah ke-2", "Torre Attack menjaga struktur solid dengan e3, c3, dan Nbd2"],
    children: []
  },

  // ── PERTAHANAN INDIA (INDIAN DEFENSES) ──────────────────────────────────────
  {
    id: "kings_indian_defense",
    name: "King's Indian Defense (KID)",
    eco: "E60-E99",
    category: "indian",
    duration: "19 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","g1f3","e8g8","f1e2","e7e5","e1g1","b8c6"],
    sanLine: "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. O-O Nc6",
    description: "Pertahanan paling ambisius melawan 1.d4 — Hitam melancarkan serangan badai pion (...f5-f4-g5) langsung ke Raja Putih!",
    ideas: ["Biarkan Putih menutup pusat dengan d5 lalu serang sayap raja dengan ...f5", "Putih membalas di sayap menteri lewat c4-c5", "Gajah g7 menjadi senjata utama Hitam"],
    children: []
  },
  {
    id: "nimzo_indian",
    name: "Nimzo-Indian Defense",
    eco: "E20-E59",
    category: "indian",
    duration: "20 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","e7e6","b1c3","f8b4","e2e3","e8g8","f1d3","d7d5","g1f3","c7c5"],
    sanLine: "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. e3 O-O 5. Bd3 d5 6. Nf3 c5",
    description: "Salah satu pertahanan paling kaya strategi: 3...Bb4 mem-pin Nc3, mengontrol e4, dan mengancam pion dobel c3.",
    ideas: ["Kendalikan petak e4 dengan pin 3...Bb4", "Rela menukar Gajah demi merusak struktur pion c Putih", "Putih mengandalkan pasangan gajah dan pusat kuat"],
    children: []
  },
  {
    id: "grunfeld_defense",
    name: "The Grunfeld Defense",
    eco: "D80-D99",
    category: "indian",
    duration: "23 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","g7g6","b1c3","d7d5","c4d5","f6d5","e2e4","d5c3","b2c3","f8g7"],
    sanLine: "1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. cxd5 Nxd5 5. e4 Nxc3 6. bxc3 Bg7",
    description: "Pertahanan super dinamis! Hitam membiarkan pusat e4-d4 milik Putih lalu menggempur d4 dengan Bg7 dan ...c5.",
    ideas: ["Serang pusat d4 Putih menggunakan ...Bg7, ...c5, dan ...Nc6", "Unggul mayoritas pion sayap menteri di endgame", "Putih mencoba menggulung pusat dengan e5 atau serangan sayap raja"],
    children: []
  },
  {
    id: "queens_indian",
    name: "The Queen's Indian Defense",
    eco: "E12-E19",
    category: "indian",
    duration: "17 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","e7e6","g1f3","b7b6","g2g3","c8a6","b2b3","f8b4","c1d2","b4e7"],
    sanLine: "1. d4 Nf6 2. c4 e6 3. Nf3 b6 4. g3 Ba6 5. b3 Bb4+ 6. Bd2 Be7",
    description: "Pasangan serasi Nimzo-Indian melawan 3.Nf3: fianchetto Gajah b7/a6 mengontrol petak terang pusat e4.",
    ideas: ["Kuasai petak e4 lewat Bb7 dan Nf6", "4...Ba6 langsung menekan pion c4 Putih", "Permainan posisional mendalam penuh manuver halus"],
    children: []
  },
  {
    id: "bogo_indian",
    name: "The Bogo-Indian Defense",
    eco: "E11",
    category: "indian",
    duration: "24 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","e7e6","g1f3","f8b4","c1d2","d8e7","g2g3","b8c6","f1g2","b4d2","b1d2"],
    sanLine: "1. d4 Nf6 2. c4 e6 3. Nf3 Bb4+ 4. Bd2 Qe7 5. g3 Nc6 6. Bg2 Bxd2+ 7. Nbxd2",
    description: "3...Bb4+ memaksa Putih menentukan posisi perwiranya lebih awal dan membuka permainan strategis yang fleksibel.",
    ideas: ["Tukar Gajah petak gelap agar pion Hitam aman di petak gelap", "Siapkan dorongan pusat ...e5 atau ...d5", "Sangat praktis dipasangkan dengan Nimzo-Indian"],
    children: []
  },
  {
    id: "benoni_defense",
    name: "The Benoni Defense",
    eco: "A60-A79",
    category: "indian",
    duration: "24 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","c7c5","d4d5","e7e6","b1c3","e6d5","c4d5","d7d6","e2e4","g7g6"],
    sanLine: "1. d4 Nf6 2. c4 c5 3. d5 e6 4. Nc3 exd5 5. cxd5 d6 6. e4 g6",
    description: "Ciptakan ketidakseimbangan asimetris sejak langkah ke-3: mayoritas sayap menteri Hitam melawan pusat e4-d5 Putih!",
    ideas: ["Aktifkan Gajah g7 dan dorong ...b7-b5 di sayap menteri", "Manfaatkan petak e5 untuk Kuda dan Benteng e8", "Putih menekan lewat dorongan pusat e4-e5"],
    children: []
  },
  {
    id: "benko_gambit",
    name: "The Benko Gambit",
    eco: "A57-A59",
    category: "indian",
    duration: "29 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","c7c5","d4d5","b7b5","c4b5","a7a6","b5a6","c8a6","b1c3","d7d6"],
    sanLine: "1. d4 Nf6 2. c4 c5 3. d5 b5 4. cxb5 a6 5. bxa6 Bxa6 6. Nc3 d6",
    description: "Gambit posisional unik: korbankan pion b5/a6 demi tekanan abadi di lajur a dan b hingga akhir permainan!",
    ideas: ["Gunakan lajur terbuka a dan b dengan Benteng + Gajah g7", "Tekanan jangka panjang bahkan sampai endgame", "Putih harus konsolidasi dan memanfaatkan pion ekstra"],
    children: []
  },
  {
    id: "budapest_defense",
    name: "The Budapest Defense",
    eco: "A51-A52",
    category: "indian",
    duration: "22 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","e7e5","d4e5","f6g4","c1f4","b8c6","g1f3","f8b4","b1d2","d8e7"],
    sanLine: "1. d4 Nf6 2. c4 e5 3. dxe5 Ng4 4. Bf4 Nc6 5. Nf3 Bb4+ 6. Nbd2 Qe7",
    description: "Serangan kejutan tajam 2...e5 melawan 1.d4 — penuh jebakan taktis cepat bagi pemain agresif!",
    ideas: ["Rebut kembali pion e5 dengan tekanan Ng4, Nc6, dan Qe7", "Waspadai jebakan skakmat smothered ...Nd3#", "Putih mendapat posisi nyaman dengan perkembangan rapi"],
    children: []
  },
  {
    id: "old_indian_defense",
    name: "The Old Indian Defense",
    eco: "A53-A55",
    category: "indian",
    duration: "21 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","d7d6","b1c3","b8d7","e2e4","e7e5","g1f3","f8e7","f1e2","e8g8"],
    sanLine: "1. d4 Nf6 2. c4 d6 3. Nc3 Nbd7 4. e4 e5 5. Nf3 Be7 6. Be2 O-O",
    description: "Alternatif solid King's Indian tanpa fianchetto: Hitam menempatkan Gajah di e7 dan mendobrak pusat lewat ...e5.",
    ideas: ["Dorong ...e5 untuk mengamankan ruang pusat", "Struktur sangat solid tanpa kelemahan di g6", "Siapkan manuver ...c6 dan ...a6-...b5"],
    children: []
  },
  {
    id: "black_knights_tango",
    name: "Indian Defenses & Black Knights' Tango",
    eco: "A50",
    category: "indian",
    duration: "20 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","g8f6","c2c4","b8c6","g1f3","e7e6","b1c3","f8b4","c1g5","h7h6","g5h4"],
    sanLine: "1. d4 Nf6 2. c4 Nc6 3. Nf3 e6 4. Nc3 Bb4 5. Bg5 h6 6. Bh4",
    description: "Kejutkan lawan dengan 2...Nc6! Dua Kuda Hitam menari lincah mengincar petak e5 dan merusak rencana d4 Putih.",
    ideas: ["Fleksibel beralih ke Nimzo-Indian atau struktur ...e5", "Pancing d4-d5 lalu serang balik pusat Putih", "Cocok untuk pemain kreatif yang menyukai posisi tak biasa"],
    children: []
  },

  // ── PEMBUKAAN SAYAP (FLANK & DUTCH) ─────────────────────────────────────────
  {
    id: "english_opening",
    name: "The English Opening (1.c4)",
    eco: "A10-A39",
    category: "flank",
    duration: "125 menit",
    challenges: "10 Tantangan",
    moves: ["c2c4","e7e5","b1c3","g8f6","g1f3","b8c6","g2g3","f8b4","f1g2","e8g8","e1g1"],
    sanLine: "1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. g3 Bb4 5. Bg2 O-O 6. O-O",
    description: "Pembukaan sayap elit yang mengontrol d5 dari samping dan sering bermain seperti Sisilia terbalik dengan tempo ekstra!",
    ideas: ["Kuasai petak d5 dengan c4, Nc3, dan Bg2", "Sangat fleksibel berpindah ke struktur d4 atau Sicilian terbalik", "Ekspansi sayap menteri lewat Rb1 dan b4"],
    children: []
  },
  {
    id: "kia_reti",
    name: "King's Indian Attack & Reti Opening",
    eco: "A04-A09",
    category: "flank",
    duration: "144 menit",
    challenges: "10 Tantangan",
    moves: ["g1f3","d7d5","g2g3","g8f6","f1g2","e7e6","e1g1","f8e7","d2d3","e8g8","b1d2","c7c5"],
    sanLine: "1. Nf3 d5 2. g3 Nf6 3. Bg2 e6 4. O-O Be7 5. d3 O-O 6. Nbd2 c5",
    description: "Sistem universal super fleksibel: 1.Nf3, g3, Bg2, O-O, d3 — bisa dimainkan melawan hampir semua respons Hitam!",
    ideas: ["Bangun formasi King's Indian dengan tempo lebih", "Serang sayap raja lewat e4-e5, Re1, Nf1-h2-g4", "Reti Opening menggempur pusat Hitam dengan c4"],
    children: []
  },
  {
    id: "dutch_defense",
    name: "The Dutch Defense (1.d4 f5)",
    eco: "A80-A99",
    category: "flank",
    duration: "141 menit",
    challenges: "10 Tantangan",
    moves: ["d2d4","f7f5","g2g3","g8f6","f1g2","e7e6","g1f3","f8e7","e1g1","e8g8","c2c4","d7d6"],
    sanLine: "1. d4 f5 2. g3 Nf6 3. Bg2 e6 4. Nf3 Be7 5. O-O O-O 6. c4 d6",
    description: "Langsung rebut kendali petak e4 dengan 1...f5! Tersedia variasi Stonewall, Leningrad, dan Classical Dutch.",
    ideas: ["Kendalikan petak e4 sejak langkah pertama", "Bangun serangan sayap raja lewat ...Qe8-h5 dan ...Rf6", "Putih menekan diagonal lemah a2-g8 dan petak e5"],
    children: []
  },
  {
    id: "flank_openings",
    name: "The Flank Openings (Bird's & Larsen's)",
    eco: "A01-A03",
    category: "flank",
    duration: "13 menit",
    challenges: "10 Tantangan",
    moves: ["f2f4","d7d5","g1f3","g8f6","e2e3","g7g6","b2b3","f8g7","c1b2","e8g8","f1e2"],
    sanLine: "1. f4 d5 2. Nf3 Nf6 3. e3 g6 4. b3 Bg7 5. Bb2 O-O 6. Be2",
    description: "Pelajari variasi utama pembukaan sayap unik seperti Bird's Opening (1.f4) dan Nimzo-Larsen Attack (1.b3).",
    ideas: ["Kuasai petak pusat e5 dari sisi papan dengan f4 dan Bb2", "Sering mengejutkan lawan yang hanya hafal 1.e4/1.d4", "Hitam membalas tegas dengan penguasaan pusat ...d5 dan ...c5"],
    children: []
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// PRACTICE STATE
// ─────────────────────────────────────────────────────────────────────────────

const openingPracticeState = {
  currentOpeningId: null,
  currentMoveIdx: 0,
  practiceGame: null,
  practiceBoard: null,   // set by app.js
  isActive: false,
  playerSide: 'w',
  feedbackCallback: null // optional callback(type, message)
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

function getOpeningById(id) {
  function search(arr) {
    for (const o of arr) {
      if (o.id === id) return o;
      if (o.children && o.children.length > 0) {
        const found = search(o.children);
        if (found) return found;
      }
    }
    return null;
  }
  return search(OPENINGS_DB);
}

function flattenOpenings() {
  const result = [];
  function walk(arr, depth) {
    for (const o of arr) {
      result.push({ ...o, children: undefined, depth: depth || 0 });
      if (o.children && o.children.length > 0) {
        walk(o.children, (depth || 0) + 1);
      }
    }
  }
  walk(OPENINGS_DB, 0);
  return result;
}

function getOpeningTree() {
  return OPENINGS_DB;
}

function uciToMove(uci) {
  if (!uci || uci.length < 4) return null;
  return {
    from: uci.slice(0, 2),
    to:   uci.slice(2, 4),
    promotion: uci.length === 5 ? uci[4] : undefined
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PRACTICE SESSION FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

function startOpeningPractice(openingId, board, playerSide, feedbackCb) {
  const opening = getOpeningById(openingId);
  if (!opening) {
    console.warn('[openings] Opening not found:', openingId);
    return null;
  }

  openingPracticeState.currentOpeningId = openingId;
  openingPracticeState.currentMoveIdx   = 0;
  openingPracticeState.practiceBoard    = board;
  openingPracticeState.isActive         = true;
  openingPracticeState.playerSide       = playerSide || 'w';
  openingPracticeState.feedbackCallback = feedbackCb || null;

  if (typeof Chess !== 'undefined') {
    openingPracticeState.practiceGame = new Chess();
  } else {
    console.error('[openings] Chess.js not loaded.');
    return null;
  }

  board.orientation(playerSide === 'b' ? 'black' : 'white');
  board.position('start', false);

  if (playerSide === 'b' && opening.moves.length > 0) {
    _playOpeningMove(opening.moves[0]);
    openingPracticeState.currentMoveIdx = 1;
  }

  return opening;
}

function handleOpeningMove(source, target, board) {
  if (!openingPracticeState.isActive) return 'inactive';

  const opening = getOpeningById(openingPracticeState.currentOpeningId);
  if (!opening) return 'inactive';

  const moveUCI = source + target;
  const expectedUCI = opening.moves[openingPracticeState.currentMoveIdx];

  if (!expectedUCI) {
    openingPracticeState.isActive = false;
    _sendFeedback('complete', `✅ Selesai! Anda telah mempelajari semua langkah ${opening.name}.`);
    return 'complete';
  }

  const isPlayerTurn = _isPlayerTurn();
  if (!isPlayerTurn) return 'inactive';

  if (moveUCI === expectedUCI || _movesMatch(moveUCI, expectedUCI)) {
    _playOpeningMove(moveUCI);
    openingPracticeState.currentMoveIdx++;
    _sendFeedback('correct', `✔ Benar! (${moveUCI})`);

    const nextIdx = openingPracticeState.currentMoveIdx;
    const nextExpected = opening.moves[nextIdx];
    if (nextExpected && !_isPlayerTurn()) {
      setTimeout(() => {
        _playOpeningMove(nextExpected);
        openingPracticeState.currentMoveIdx++;

        if (openingPracticeState.currentMoveIdx >= opening.moves.length) {
          openingPracticeState.isActive = false;
          if (window.VartSound) window.VartSound.playWin();
          _sendFeedback('complete', `✅ Selesai! Anda telah mempelajari semua langkah ${opening.name}.`);
        }
      }, 400);
    }

    if (openingPracticeState.currentMoveIdx >= opening.moves.length) {
      openingPracticeState.isActive = false;
      if (window.VartSound) window.VartSound.playWin();
      _sendFeedback('complete', `✅ Selesai! Anda telah mempelajari semua langkah ${opening.name}.`);
      return 'complete';
    }

    return 'correct';
  } else {
    if (window.VartSound) window.VartSound.playWrong();
    _sendFeedback('wrong', `✗ Salah. Langkah yang diharapkan: ${expectedUCI}. Coba lagi!`);
    if (openingPracticeState.practiceBoard) {
      openingPracticeState.practiceBoard.position(
        openingPracticeState.practiceGame.fen(), false
      );
    }
    return 'wrong';
  }
}

function stopOpeningPractice() {
  openingPracticeState.isActive = false;
  openingPracticeState.currentOpeningId = null;
  openingPracticeState.currentMoveIdx = 0;
  openingPracticeState.practiceGame = null;
}

function getOpeningPracticeProgress() {
  if (!openingPracticeState.isActive) return null;
  const opening = getOpeningById(openingPracticeState.currentOpeningId);
  if (!opening) return null;
  const total   = opening.moves.length;
  const moveIdx = openingPracticeState.currentMoveIdx;
  return {
    moveIdx,
    total,
    percent: total > 0 ? Math.round((moveIdx / total) * 100) : 0
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PRIVATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function _playOpeningMove(uci) {
  const game  = openingPracticeState.practiceGame;
  const board = openingPracticeState.practiceBoard;
  if (!game || !uci) return false;

  const mv = uciToMove(uci);
  if (!mv) return false;

  const result = game.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' });
  if (!result) {
    console.warn('[openings] Illegal move in practice:', uci, game.fen());
    return false;
  }

  if (board) {
    board.position(game.fen(), false);
  }
  if (window.VartSound) window.VartSound.playForMove(result);
  return true;
}

function _isPlayerTurn() {
  const game  = openingPracticeState.practiceGame;
  const side  = openingPracticeState.playerSide;
  if (!game) return false;
  return game.turn() === side;
}

function _movesMatch(a, b) {
  const norm = s => s.length === 5 ? s : s + '';
  return norm(a).toLowerCase() === norm(b).toLowerCase();
}

function _sendFeedback(type, message) {
  if (typeof openingPracticeState.feedbackCallback === 'function') {
    openingPracticeState.feedbackCallback(type, message);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTS (browser globals – consumed by app.js)
// ─────────────────────────────────────────────────────────────────────────────

window.OPENINGS_DB                = OPENINGS_DB;
window.openingPracticeState       = openingPracticeState;
window.getOpeningById             = getOpeningById;
window.flattenOpenings            = flattenOpenings;
window.getOpeningTree             = getOpeningTree;
window.startOpeningPractice       = startOpeningPractice;
window.handleOpeningMove          = handleOpeningMove;
window.stopOpeningPractice        = stopOpeningPractice;
window.getOpeningPracticeProgress = getOpeningPracticeProgress;
window.uciToMove                  = uciToMove;
