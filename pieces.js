/**
 * vart studio — pieces.js
 * 1. 24 Model Bidak Catur Beraneka Ragam (Siluet & Gaya Seni Berbeda: Gioco Tekstur,
 *    Staunty 3D, Maestro 3D, Governor, Merida, California, Dubrovny, Fresca, Alpha,
 *    Cardinal, Companion, Fantasi, Kartun Kuda, 8-Bit Pixel, Leipzig, Tatiana,
 *    Ukiran Kayu, Spasial, Kosal, Pirouetti, Riohacha, Kapur Arsir, Wiki Klasik, Wiki Kayu)
 * 2. 12 Tema Papan Organik (serat kayu feTurbulence, marmer, batu, felt — sambungan rapi)
 * 3. Mesin Suara Akustik Catur ala Chess.com (Web Audio API: Move, Capture, Check, Castle, Start, Win)
 */
"use strict";

(function () {
  const WIKIPEDIA_URL =
    "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/{piece}.png";
  const LICHESS_PIECE_BASE =
    "https://cdn.jsdelivr.net/gh/lichess-org/lila@master/public/piece/";

  // 20+ Model Bidak Asli dengan Siluet & Gaya Seni yang Benar-Benar Berbeda (Open-Source Lichess Lila)
  const LICHESS_PIECE_SETS = {
    gioco:       "Gioco Tekstur",
    staunty:     "Staunty 3D",
    maestro:     "Maestro 3D",
    governor:    "Governor Ukir",
    merida:      "Merida",
    california:  "California",
    dubrovny:    "Dubrovny",
    fresca:      "Fresca Neo",
    alpha:       "Alpha Modern",
    cardinal:    "Cardinal",
    companion:   "Companion",
    fantasy:     "Fantasi",
    horsey:      "Kartun Kuda",
    pixel:       "8-Bit Pixel",
    leipzig:     "Leipzig Antik",
    tatiana:     "Tatiana Arsir",
    reillycraig: "Ukiran Kayu",
    spatial:     "Spasial 3D",
    kosal:       "Kosal Minimal",
    pirouetti:   "Pirouetti",
    riohacha:    "Riohacha"
  };

  // Varian Wikipedia Klasik & Kayu
  const WIKI_VARIANTS = {
    wikipedia: { label: "Wiki Klasik", wFilter: "", bFilter: "" },
    wiki_wood: {
      label: "Wiki Kayu",
      wFilter: "sepia(0.62) saturate(1.55) hue-rotate(-6deg) contrast(1.10) drop-shadow(1px 2px 1px rgba(45,20,5,0.5))",
      bFilter: "sepia(0.95) saturate(1.95) hue-rotate(-14deg) brightness(1.42) contrast(1.14) drop-shadow(1px 2px 1px rgba(25,10,2,0.65))"
    }
  };

  // Custom Offline SVG Bidak Bertekstur Kapur/Arsir (seperti detail King/Queen bergerigi & bertekstur)
  function getTexturedGrainSvgMarkup(type, isWhite) {
    const f1 = isWhite ? "#fcfaf5" : "#6b6a67";
    const f2 = isWhite ? "#ded8cc" : "#302f2d";
    const stroke = "#0d0c0b";
    const innerShade = isWhite ? "rgba(60,55,48,0.22)" : "rgba(0,0,0,0.45)";
    const gid = `tg_${isWhite ? "w" : "b"}_${type}`;
    const nid = `tn_${isWhite ? "w" : "b"}_${type}`;

    const shapes = {
      P: `<path d="M22.5 9.5c-2.5 0-4.4 1.9-4.4 4.3 0 1 .4 1.9 1 2.6-2.1 1-3.5 3-3.5 5.4 0 2.1 1.1 4 2.8 5-3.4 1.4-6 4.9-6 10.7h20.2c0-5.8-2.6-9.3-6-10.7 1.7-1 2.8-2.9 2.8-5 0-2.4-1.4-4.4-3.5-5.4.6-.7 1-1.6 1-2.6 0-2.4-1.9-4.3-4.4-4.3z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M14 34.5c2.8-1 14.2-1 17 0" fill="none" stroke="${stroke}" stroke-width="1.5"/>`,
      R: `<path d="M11 9.5h4.5v3.5h3.5V9.5h7v3.5h3.5V9.5H34v6.5l-3.2 2.4v10.6l3.2 4V37H11v-4l3.2-4V18.4L11 16V9.5z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M14.2 18.4h16.6M14.2 29h16.6M12.5 33.8h20" fill="none" stroke="${stroke}" stroke-width="1.4"/>`,
      N: `<path d="M22 9.5c5.2 0 10.4 4 11.4 12 .7 5-.6 10.5-1.8 15.5H12.2c0-4 2.2-6.2 5-8.4 2-1.6 3.6-2.8 3.6-4.8-1.6.9-4 1.6-6 1.1-1.7-.5-2.5-2-1.7-3.6 1.2-2.5 3.6-5.2 5.4-7l-1.8-3.6 2.9 1.6c.8-1.6 1.6-2.8 2.4-2.8z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="19" cy="17" r="1.5" fill="${stroke}"/>
          <path d="M13.5 34.5c4-1 13-1 17 0" fill="none" stroke="${stroke}" stroke-width="1.5"/>`,
      B: `<circle cx="22.5" cy="8.5" r="2.6" fill="url(#${gid})" stroke="${stroke}" stroke-width="1.8"/>
          <path d="M16.5 16.5c0-3 2.8-5.2 6-5.2s6 2.2 6 5.2c0 3.2-2.4 5.4-2.4 8.2 0 2 1.2 3.3 2.4 4.6H16.5c1.2-1.3 2.4-2.6 2.4-4.6 0-2.8-2.4-5-2.4-8.2z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12 33c3.4-1.8 7-2.6 10.5-2.6s7.1.8 10.5 2.6v3.8H12V33z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M22.5 15.5v5.5M19.8 18.2h5.4" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>`,
      Q: `<circle cx="7" cy="14" r="2.7" fill="url(#${gid})" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="14.2" cy="10.5" r="2.7" fill="url(#${gid})" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="22.5" cy="9" r="2.8" fill="url(#${gid})" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="30.8" cy="10.5" r="2.7" fill="url(#${gid})" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="38" cy="14" r="2.7" fill="url(#${gid})" stroke="${stroke}" stroke-width="1.8"/>
          <path d="M8.5 16.5L13 30h19l4.5-13.5-7 10.5-7-15-7 15-7-10.5z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12.5 30c3.2-1.8 6.6-1.8 10-0.2 3.4-1.6 6.8-1.6 10 0.2l1.2 6.8c-6.8 2-15.6 2-22.4 0L12.5 30z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12.8 33.6c5.8-1.5 13.6-1.5 19.4 0" fill="none" stroke="${stroke}" stroke-width="1.5"/>`,
      K: `<path d="M22.5 5.5v7.5M19 8.8h7" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M22.5 14c-2.2 0-3.8 2.2-3.4 5.2.3 2.4 1.8 4.4 3.4 5.8 1.6-1.4 3.1-3.4 3.4-5.8.4-3-1.2-5.2-3.4-5.2z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12 29.5c-4.5-3.2-5.8-9.2-2.2-12.8 3.2-3.2 8.8-2.2 12.7 3.8 3.9-6 9.5-7 12.7-3.8 3.6 3.6 2.3 9.6-2.2 12.8H12z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12 29.5h21l1.4 7.2c-7.2 2.2-16.6 2.2-23.8 0L12 29.5z" fill="url(#${gid})" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12.2 33.4c6.2-1.5 14.4-1.5 20.6 0" fill="none" stroke="${stroke}" stroke-width="1.5"/>`
    };

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
      <defs>
        <linearGradient id="${gid}" x1="15%" y1="10%" x2="85%" y2="95%">
          <stop offset="0%" stop-color="${f1}"/>
          <stop offset="100%" stop-color="${f2}"/>
        </linearGradient>
        <filter id="${nid}" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="5" result="noise"/>
          <feColorMatrix type="saturate" values="0" in="noise" result="gray"/>
          <feComponentTransfer in="gray" result="softNoise">
            <feFuncA type="linear" slope="0.24"/>
          </feComponentTransfer>
          <feComposite in="softNoise" in2="SourceAlpha" operator="in" result="clipped"/>
          <feBlend in="SourceGraphic" in2="clipped" mode="multiply"/>
        </filter>
      </defs>
      <g filter="url(#${nid})">${shapes[type] || shapes.P}</g>
      <ellipse cx="22.5" cy="38.2" rx="11.5" ry="1.8" fill="${innerShade}"/>
    </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function createPieceThemeFn(pieceSetKey) {
    if (!pieceSetKey || pieceSetKey === "cburnett") {
      return `${LICHESS_PIECE_BASE}cburnett/{piece}.svg`;
    }
    if (pieceSetKey === "textured_sketch") {
      return function (piece) {
        return getTexturedGrainSvgMarkup(piece[1], piece[0] === "w");
      };
    }
    if (LICHESS_PIECE_SETS[pieceSetKey]) {
      return `${LICHESS_PIECE_BASE}${pieceSetKey}/{piece}.svg`;
    }
    if (WIKI_VARIANTS[pieceSetKey]) {
      return WIKIPEDIA_URL;
    }
    // Fallback untuk saved settings lama
    return `${LICHESS_PIECE_BASE}gioco/{piece}.svg`;
  }

  function getPieceCssFilters(pieceSetKey) {
    return WIKI_VARIANTS[pieceSetKey] || { wFilter: "", bFilter: "" };
  }

  // ── 12 TEMA PAPAN ORGANIK ───────────────────────────────────────────────────
  function makeOrganicTexture(baseFreqX, baseFreqY, octaves, opacity, seed) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">
      <filter id="t${seed}">
        <feTurbulence type="fractalNoise" baseFrequency="${baseFreqX} ${baseFreqY}" numOctaves="${octaves}" seed="${seed}" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#t${seed})" opacity="${opacity}" />
    </svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }

  const WOOD_TEX_LIGHT = makeOrganicTexture("0.014", "0.17", 3, "0.14", 11);
  const WOOD_TEX_DARK  = makeOrganicTexture("0.014", "0.17", 3, "0.22", 17);
  const MARBLE_TEX     = makeOrganicTexture("0.028", "0.028", 4, "0.16", 23);
  const FELT_TEX       = makeOrganicTexture("0.32",  "0.32",  2, "0.07", 31);

  const BOARD_THEMES = {
    walnut:   { label: "Kenari",    light: "#c9a679", dark: "#7a5233", textureLight: WOOD_TEX_LIGHT, textureDark: WOOD_TEX_DARK },
    wood:     { label: "Ek Emas",   light: "#e7c99d", dark: "#a87447", textureLight: WOOD_TEX_LIGHT, textureDark: WOOD_TEX_DARK },
    mahogany: { label: "Mahoni",    light: "#d9b08c", dark: "#6e3424", textureLight: WOOD_TEX_LIGHT, textureDark: WOOD_TEX_DARK },
    green:    { label: "Hijau",     light: "#eeeed2", dark: "#769656", textureLight: FELT_TEX,       textureDark: FELT_TEX },
    marble:   { label: "Marmer",    light: "#ebe7df", dark: "#5b636b", textureLight: MARBLE_TEX,     textureDark: MARBLE_TEX },
    emerald:  { label: "Zamrud",    light: "#dfe8dc", dark: "#2e5c45", textureLight: MARBLE_TEX,     textureDark: MARBLE_TEX },
    blue:     { label: "Samudra",   light: "#dee3e6", dark: "#637f91", textureLight: FELT_TEX,       textureDark: FELT_TEX },
    gray:     { label: "Batu Abu",  light: "#d9d9d9", dark: "#787878", textureLight: MARBLE_TEX,     textureDark: MARBLE_TEX },
    dark:     { label: "Grafit",    light: "#595653", dark: "#32302e", textureLight: MARBLE_TEX,     textureDark: MARBLE_TEX },
    coral:    { label: "Terakota",  light: "#f2c6b1", dark: "#bd6048", textureLight: FELT_TEX,       textureDark: FELT_TEX },
    parchment:{ label: "Klasik",    light: "#f3ebd3", dark: "#9e8863", textureLight: MARBLE_TEX,     textureDark: MARBLE_TEX },
    royal:    { label: "Kerajaan",  light: "#e8e2f0", dark: "#584478", textureLight: FELT_TEX,       textureDark: FELT_TEX }
  };

  // ── MESIN SUARA KAYU CATUR ASLI + NARATOR PRIA INDONESIA (WEB AUDIO & SPEECH) ──
  const VartSound = (function () {
    let ctx = null;
    let masterBus = null;
    let woodNoiseBuf = null;
    let enabled = true;
    let narrationAudio = null;
    let narrationAudioUnlocked = false;
    let activeNarrationToken = 0;
    const missingAudioClips = new Set();
    const elevenLabsBlobCache = new Map();

    // Konfigurasi default ElevenLabs (Model Eleven v4, Suara Senandika, Stability 80%, Similarity 60%, Clone Strength 0%)
    const ELEVENLABS_STORAGE_KEY = "vartStudioElevenLabs";
    const ELEVENLABS_CACHE_NAME = "vart-elevenlabs-v4-senandika";
    const ELEVENLABS_DEFAULTS = {
      modelId: "eleven_v4",
      voiceId: "eESTQeTcGUli0jYysKtx", // Senandika - Young, Confident and Clear
      voiceName: "Senandika - Young, Confident and Clear",
      languageCode: "id",
      stability: 0.8,
      similarityBoost: 0.6,
      cloneStrength: 0.0,
      outputFormat: "mp3_44100_128"
    };

    function getElevenLabsConfig() {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(ELEVENLABS_STORAGE_KEY) || "{}") || {};
      } catch (_) {}
      return {
        enabled: saved.enabled !== false,
        apiKey: typeof saved.apiKey === "string" ? saved.apiKey.trim() : "",
        voiceId: (typeof saved.voiceId === "string" && saved.voiceId.trim()) ? saved.voiceId.trim() : ELEVENLABS_DEFAULTS.voiceId,
        proxyUrl: typeof saved.proxyUrl === "string" ? saved.proxyUrl.trim() : "",
        modelId: ELEVENLABS_DEFAULTS.modelId,
        stability: ELEVENLABS_DEFAULTS.stability,
        similarityBoost: ELEVENLABS_DEFAULTS.similarityBoost,
        cloneStrength: ELEVENLABS_DEFAULTS.cloneStrength
      };
    }

    function setElevenLabsConfig(partial) {
      const current = getElevenLabsConfig();
      const next = {
        enabled: partial && typeof partial.enabled === "boolean" ? partial.enabled : current.enabled,
        apiKey: partial && typeof partial.apiKey === "string" ? partial.apiKey.trim() : current.apiKey,
        voiceId: (partial && typeof partial.voiceId === "string" && partial.voiceId.trim())
          ? partial.voiceId.trim()
          : current.voiceId,
        proxyUrl: partial && typeof partial.proxyUrl === "string" ? partial.proxyUrl.trim() : current.proxyUrl
      };
      try {
        localStorage.setItem(ELEVENLABS_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return getElevenLabsConfig();
    }

    function clearElevenLabsCache() {
      elevenLabsBlobCache.forEach((url) => {
        try { URL.revokeObjectURL(url); } catch (_) {}
      });
      elevenLabsBlobCache.clear();
      try {
        if (typeof caches !== "undefined") {
          caches.delete(ELEVENLABS_CACHE_NAME).catch(() => {});
        }
      } catch (_) {}
    }

    // Peta teks narasi ke file MP3 ElevenLabs (model eleven_v4, suara Senandika)
    // Simpan file MP3 di folder: audio/coach/<id>.mp3
    const NARRATION_CLIP_ENTRIES = [
      ["opening_01", "Mulailah dengan menguasai pusat papan (e4/d4 untuk Putih, e5/d5 untuk Hitam)."],
      ["opening_02", "Kembangkan bidak ringan (Knight dan Bishop) sebelum Ratu dan Benteng."],
      ["opening_03", "Rokade lebih awal untuk melindungi Raja."],
      ["opening_04", "Jangan memindahkan bidak yang sama dua kali di awal permainan."],
      ["opening_05", "Hindari menggerakkan Ratu terlalu awal — mudah dikejar."],
      ["opening_06", "Kontrol kotak pusat e4, e5, d4, d5 dengan pion atau bidak."],
      ["opening_07", "Hubungkan Benteng Anda sebelum akhir pembukaan."],
      ["middlegame_01", "Cari taktik: periksa fork, pin, dan skewer di setiap langkah."],
      ["middlegame_02", "Aktifkan Benteng di kolom terbuka atau semi-terbuka."],
      ["middlegame_03", "Koordinasikan bidak Anda — pastikan saling mendukung."],
      ["middlegame_04", "Sebelum melangkah, tanya: 'Apakah lawan saya bisa merespons dengan ancaman?'"],
      ["middlegame_05", "Bidak yang menguasai kotak lebih banyak lebih bernilai."],
      ["middlegame_06", "Hindari bidak yang terisolasi atau berganda tanpa kompensasi."],
      ["middlegame_07", "Rencanakan ke depan setidaknya dua hingga tiga langkah."],
      ["middlegame_08", "Cari kotak kuat (outpost) untuk Knight Anda."],
      ["endgame_01", "Raja menjadi bidak aktif di endgame — aktifkan Raja Anda!"],
      ["endgame_02", "Pion yang lewat (passed pawn) sangat berharga di endgame."],
      ["endgame_03", "Benteng paling kuat di baris ke-7 lawan."],
      ["endgame_04", "Dalam endgame Raja vs Raja + Pion, posisi Raja adalah kunci."],
      ["endgame_05", "Prioritaskan pion lewat yang terhubung atau dilindungi."],
      ["endgame_06", "Jangan terburu-buru menukar bidak di endgame tanpa kalkulasi."],
      ["general_01", "Periksa seluruh papan sebelum memilih langkah."],
      ["general_02", "Tanya diri sendiri: 'Mengapa lawan memainkan langkah itu?'"],
      ["general_03", "Hindari langkah yang terlihat bagus tetapi tidak memiliki rencana."],
      ["general_04", "Kesabaran adalah kunci — tunggu kesalahan lawan."],
      ["general_05", "Setelah lawan bergerak, periksa apakah ada ancaman langsung."],
      ["general_06", "Bidak yang aktif selalu lebih baik dari bidak yang pasif."],
      ["go_win_checkmate", "Anda menang dengan skakmat! Selamat! Anda telah menuntaskan permainan dengan langkah kunci yang tajam. Mari kita tinjau kembali permainan dan lihat langkah terbaik Anda."],
      ["go_win", "Anda menang! Selamat! Anda telah menuntaskan permainan dengan langkah kunci yang tajam. Mari kita tinjau kembali permainan dan lihat langkah terbaik Anda."],
      ["go_draw", "Permainan berakhir seri. Permainan berakhir seimbang. Mari buka ulasan permainan untuk melihat di mana peluang kemenangan sempat terbuka."],
      ["go_lose_checkmate", "Anda kalah dengan skakmat. Pertarungan yang bagus, jangan menyerah. Mari bedah permainan di ulasan permainan untuk menemukan momen balik dan langkah terbaik Anda."],
      ["go_lose", "Permainan selesai. Pertarungan yang bagus, jangan menyerah. Mari bedah permainan di ulasan permainan untuk menemukan momen balik dan langkah terbaik Anda."],
      ["threat_not_started", "Klik Mulai dulu supaya aku bisa memindai ancaman di papan."],
      ["threat_check", "Awas Skak! Rajamu sedang terancam, segera lindungi, blokir, atau pindahkan Raja!"],
      ["threat_safe", "Papan masih aman, fokus rebut pusat dan aktifkan perwira ringan!"],
      ["threat_capture", "Waspada! Lawan baru saja memakan bidakmu. Periksa apakah ada bidak lain yang menggantung!"],
      ["threat_move", "Perhatikan langkah terakhir lawan dan jalur baru yang terbuka di papan!"],
      ["fallback_tip_1", "Kuasai petak pusat dan lindungi Rajamu dengan rokade!"],
      ["fallback_tip_2", "Kembangkan kuda dan gajah lebih awal sebelum menyerang!"]
    ];

    function normalizeNarrationKey(text) {
      return String(text || "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
        .replace(/^(Meow!|Tips Kucing:)\s*/i, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    }

    const NARRATION_CLIP_MAP = new Map(
      NARRATION_CLIP_ENTRIES.map(([id, text]) => [normalizeNarrationKey(text), id])
    );

    function getNarrationAudio() {
      if (typeof window === "undefined" || typeof Audio === "undefined") return null;
      if (!narrationAudio) {
        narrationAudio = new Audio();
        narrationAudio.preload = "auto";
        narrationAudio.playsInline = true;
      }
      return narrationAudio;
    }

    function unlockNarrationAudio() {
      if (narrationAudioUnlocked) return;
      const a = getNarrationAudio();
      if (!a) return;
      narrationAudioUnlocked = true;
      try {
        // WAV hening 44-byte untuk membuka kunci autoplay audio di iOS Safari & Android Chrome
        a.muted = true;
        a.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
        const p = a.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            a.pause();
            a.currentTime = 0;
            a.muted = false;
            a.removeAttribute("src");
          }).catch(() => {
            a.muted = false;
            a.removeAttribute("src");
          });
        } else {
          a.muted = false;
        }
      } catch (_) {
        a.muted = false;
      }
    }

    function getCtx() {
      if (!enabled) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 12;
        comp.ratio.value = 4;
        comp.attack.value = 0.002;
        comp.release.value = 0.08;
        const gain = ctx.createGain();
        gain.gain.value = 1.65; // Volume ketukan kayu tegas & jelas
        gain.connect(comp);
        comp.connect(ctx.destination);
        masterBus = gain;
      }
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      if (!woodNoiseBuf) {
        const len = Math.floor(ctx.sampleRate * 0.12);
        woodNoiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = woodNoiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          // Envelope impuls tajam seperti benturan kayu keras
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.011));
        }
      }
      return ctx;
    }

    if (typeof window !== "undefined") {
      const unlock = () => {
        try { getCtx(); } catch (_) {}
        try { unlockNarrationAudio(); } catch (_) {}
      };
      window.addEventListener("pointerdown", unlock, { once: true, passive: true });
      window.addEventListener("touchstart", unlock, { once: true, passive: true });
      window.addEventListener("keydown", unlock, { once: true, passive: true });
    }

    // Sintesis akustik ketukan bidak kayu Staunton asli di atas papan kayu ("tuk")
    function playRealWoodTuk(c, startTime, vol, bodyFreqStart, bodyFreqEnd, cavityFreq, tapFreq, dur) {
      // 1. Resonansi bodi papan kayu (low-mid thud padat)
      const bodyOsc = c.createOscillator();
      bodyOsc.type = "sine";
      bodyOsc.frequency.setValueAtTime(bodyFreqStart, startTime);
      bodyOsc.frequency.exponentialRampToValueAtTime(bodyFreqEnd, startTime + dur);
      const bodyGain = c.createGain();
      bodyGain.gain.setValueAtTime(vol * 0.92, startTime);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(masterBus);
      bodyOsc.start(startTime);
      bodyOsc.stop(startTime + dur + 0.015);

      // 2. Resonansi rongga kayu ("tuk" khas kayu keras)
      const cavNoise = c.createBufferSource();
      cavNoise.buffer = woodNoiseBuf;
      const cavBp = c.createBiquadFilter();
      cavBp.type = "bandpass";
      cavBp.frequency.setValueAtTime(cavityFreq, startTime);
      cavBp.Q.setValueAtTime(3.4, startTime);
      const cavGain = c.createGain();
      cavGain.gain.setValueAtTime(vol * 1.15, startTime);
      cavGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur * 0.72);
      cavNoise.connect(cavBp);
      cavBp.connect(cavGain);
      cavGain.connect(masterBus);
      cavNoise.start(startTime);
      cavNoise.stop(startTime + dur);

      // 3. Sentuhan permukaan alas bidak (crisp attack singkat)
      const tapNoise = c.createBufferSource();
      tapNoise.buffer = woodNoiseBuf;
      const tapBp = c.createBiquadFilter();
      tapBp.type = "bandpass";
      tapBp.frequency.setValueAtTime(tapFreq, startTime);
      tapBp.Q.setValueAtTime(1.8, startTime);
      const tapGain = c.createGain();
      tapGain.gain.setValueAtTime(vol * 0.55, startTime);
      tapGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.018);
      tapNoise.connect(tapBp);
      tapBp.connect(tapGain);
      tapGain.connect(masterBus);
      tapNoise.start(startTime);
      tapNoise.stop(startTime + 0.025);
    }

    // Nada piano/akustik hangat dewasa (dengan low-pass agar tidak bunyi beep sintetis)
    function playWarmPianoNote(c, startTime, freq, dur, vol) {
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(freq * 3.2, startTime);
      lp.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.4), startTime + dur);

      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol, startTime + 0.009);
      g.gain.exponentialRampToValueAtTime(vol * 0.38, startTime + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

      const o1 = c.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(freq, startTime);
      const o2 = c.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 2, startTime);
      const o2g = c.createGain();
      o2g.gain.value = 0.24;

      o1.connect(lp);
      o2.connect(o2g);
      o2g.connect(lp);
      lp.connect(g);
      g.connect(masterBus);

      o1.start(startTime);
      o2.start(startTime);
      o1.stop(startTime + dur + 0.03);
      o2.stop(startTime + dur + 0.03);
    }

    // 1. Melangkah biasa: suara ketukan kayu asli "tuk" yang tegas dan jelas
    function playMove(scale = 1) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      playRealWoodTuk(c, now, 0.92 * scale, 195, 72, 560, 1480, 0.052);
    }

    // 2. Memakan bidak: benturan kayu-ke-kayu + ketukan mantap "tuk-tak" lebih lantang
    function playCapture() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      // Gesekan/benturan bidak lawan terlebih dahulu
      playRealWoodTuk(c, now, 0.78, 320, 130, 1280, 2550, 0.028);
      // Hentakan bidak sendiri mendarat kuat di papan kayu
      playRealWoodTuk(c, now + 0.022, 1.05, 220, 64, 520, 1650, 0.068);
    }

    // 3. Rokade: "tuk-tuk" dua ketukan kayu asli
    function playCastle() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      playRealWoodTuk(c, now, 0.88, 190, 70, 540, 1420, 0.050);
      playRealWoodTuk(c, now + 0.095, 0.76, 215, 82, 620, 1580, 0.048);
    }

    // 4. Skak: ketukan kayu tegas + resonansi dalam singkat
    function playCheck() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      playRealWoodTuk(c, now, 0.96, 245, 78, 780, 1950, 0.058);
      playRealWoodTuk(c, now + 0.032, 0.55, 420, 180, 1450, 2600, 0.034);
    }

    // 5. Mulai Game: ketukan papan hangat + akor pendek berwibawa
    function playGameStart() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      playRealWoodTuk(c, now, 0.55, 190, 75, 560, 1400, 0.045);
      playWarmPianoNote(c, now + 0.02, 293.66, 0.32, 0.24); // D4
      playWarmPianoNote(c, now + 0.11, 440.00, 0.45, 0.26); // A4
    }

    // 6. Menang / Skakmat: akor kemenangan piano/orkestra dewasa & megah (bukan bunyi mainan)
    function playWin() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      // Akor C Mayor megah yang hangat & berwibawa (C3 - G3 - C4 - E4 - G4)
      playWarmPianoNote(c, now + 0.00, 130.81, 0.95, 0.26); // C3 bass
      playWarmPianoNote(c, now + 0.04, 196.00, 0.90, 0.22); // G3
      playWarmPianoNote(c, now + 0.08, 261.63, 0.95, 0.24); // C4
      playWarmPianoNote(c, now + 0.16, 329.63, 1.05, 0.24); // E4
      playWarmPianoNote(c, now + 0.24, 392.00, 1.15, 0.26); // G4
      playWarmPianoNote(c, now + 0.34, 523.25, 1.25, 0.22); // C5
    }

    // 7. Salah langkah / Kalah
    function playWrong() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      playRealWoodTuk(c, now, 0.72, 130, 58, 340, 680, 0.065);
    }

    function playLose() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      playWarmPianoNote(c, now + 0.00, 261.63, 0.42, 0.22); // C4
      playWarmPianoNote(c, now + 0.18, 220.00, 0.52, 0.22); // A3
      playWarmPianoNote(c, now + 0.36, 174.61, 0.75, 0.24); // F3
    }

    // Narasi Suara Laki-laki Berbahasa Indonesia
    // Prioritas utama: file MP3 ElevenLabs (eleven_v4 - Senandika) agar konsisten di Handphone & Windows
    // Fallback otomatis: Web Speech API terkalibrasi khusus Android/iOS (HP) dan Windows
    function stopNarration() {
      activeNarrationToken += 1;
      try {
        if (narrationAudio) {
          narrationAudio.onplay = null;
          narrationAudio.onended = null;
          narrationAudio.onerror = null;
          narrationAudio.pause();
          narrationAudio.currentTime = 0;
        }
      } catch (_) {}
      try {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function detectDevicePlatform() {
      if (typeof navigator === "undefined") return "windows";
      const ua = navigator.userAgent || "";
      if (/android/i.test(ua)) return "android";
      if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
      return "windows";
    }

    function cleanTextForSpeech(text) {
      return String(text || "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
        .replace(/([a-h][1-8])\/([a-h][1-8])/gi, "$1 atau $2")
        .replace(/\s+/g, " ")
        .trim();
    }

    function pickIndonesianMaleVoice() {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;

      const idVoices = voices.filter((v) => /^id\b/i.test(v.lang) || /indones/i.test(v.name));
      if (!idVoices.length) return null;

      // Jangan anggap Damayanti/Gadis/Siti sebagai suara pria
      const femaleRe = /gadis|damayanti|siti|female|wanita|perempuan/i;
      const explicitMaleRe = /ardi|andika|male|pria|id-id-x-idd|id-id-x-dfz/i;

      const maleMatch = idVoices.find((v) => explicitMaleRe.test(v.name) && !femaleRe.test(v.name));
      if (maleMatch) return maleMatch;

      const nonFemale = idVoices.find((v) => !femaleRe.test(v.name));
      return nonFemale || idVoices[0];
    }

    function speakWithWebSpeechFallback(text, onStart, onEnd, token) {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        if (typeof onEnd === "function") onEnd();
        return;
      }
      const spokenText = cleanTextForSpeech(text);
      if (!spokenText) {
        if (typeof onEnd === "function") onEnd();
        return;
      }
      try {
        window.speechSynthesis.cancel();
        let started = false;
        const runSpeak = () => {
          if (started || token !== activeNarrationToken) return;
          started = true;
          const utter = new SpeechSynthesisUtterance(spokenText);
          utter.lang = "id-ID";
          const voice = pickIndonesianMaleVoice();
          const platform = detectDevicePlatform();
          const isExplicitMale = !!(voice && /ardi|andika|male|pria|id-id-x-idd|id-id-x-dfz/i.test(voice.name));

          if (voice) utter.voice = voice;

          // Kalibrasi pitch & tempo agar konsisten antara Handphone (Android/iOS) dan Windows
          if (platform === "android") {
            utter.pitch = isExplicitMale ? 0.95 : 0.78;
            utter.rate = 0.95;
          } else if (platform === "ios") {
            utter.pitch = isExplicitMale ? 0.95 : 0.78;
            utter.rate = 0.93;
          } else {
            utter.pitch = isExplicitMale ? 0.96 : 0.80;
            utter.rate = 0.97;
          }

          utter.volume = 1.0;
          utter.onstart = () => {
            if (token === activeNarrationToken && typeof onStart === "function") onStart();
          };
          utter.onend = () => {
            if (token === activeNarrationToken && typeof onEnd === "function") onEnd();
          };
          utter.onerror = () => {
            if (token === activeNarrationToken && typeof onEnd === "function") onEnd();
          };
          window.speechSynthesis.speak(utter);
        };

        const loaded = window.speechSynthesis.getVoices();
        if (loaded && loaded.length > 0) {
          runSpeak();
        } else {
          window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.onvoiceschanged = null;
            runSpeak();
          };
          setTimeout(runSpeak, 200);
        }
      } catch (_) {
        if (typeof onEnd === "function") onEnd();
      }
    }

    function playAudioElementSource(src, token, onStart, onEnd, onFail) {
      const audio = getNarrationAudio();
      if (!audio) {
        if (typeof onFail === "function") onFail(new Error("Audio element unavailable"));
        return;
      }
      let failed = false;
      const failOnce = (err) => {
        if (failed || token !== activeNarrationToken) return;
        failed = true;
        if (typeof onFail === "function") onFail(err);
      };

      audio.onplay = () => {
        if (token === activeNarrationToken && typeof onStart === "function") onStart();
      };
      audio.onended = () => {
        if (token === activeNarrationToken && typeof onEnd === "function") onEnd();
      };
      audio.onerror = () => failOnce(new Error("Audio load error"));

      try {
        audio.muted = false;
        audio.volume = 1.0;
        audio.src = src;
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch((err) => {
            if (err && err.name === "NotAllowedError") {
              if (token === activeNarrationToken && typeof onEnd === "function") onEnd();
              return;
            }
            failOnce(err);
          });
        }
      } catch (err) {
        failOnce(err);
      }
    }

    async function fetchElevenLabsAudioUrl(spokenText, cfg) {
      const voiceId = cfg.voiceId || ELEVENLABS_DEFAULTS.voiceId;
      const cacheKey = `${voiceId}|${ELEVENLABS_DEFAULTS.modelId}|0.8|0.6|0.0|${spokenText}`;
      if (elevenLabsBlobCache.has(cacheKey)) {
        return elevenLabsBlobCache.get(cacheKey);
      }

      const cacheReqUrl = `https://vart-cache.local/elevenlabs/${encodeURIComponent(cacheKey)}`;
      try {
        if (typeof caches !== "undefined") {
          const cache = await caches.open(ELEVENLABS_CACHE_NAME);
          const hit = await cache.match(cacheReqUrl);
          if (hit) {
            const blob = await hit.blob();
            const objUrl = URL.createObjectURL(blob);
            elevenLabsBlobCache.set(cacheKey, objUrl);
            return objUrl;
          }
        }
      } catch (_) {}

      let resp;
      if (cfg.proxyUrl) {
        resp = await fetch(cfg.proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "audio/mpeg" },
          body: JSON.stringify({
            text: spokenText,
            voice_id: voiceId,
            model_id: ELEVENLABS_DEFAULTS.modelId,
            language_code: ELEVENLABS_DEFAULTS.languageCode,
            output_format: ELEVENLABS_DEFAULTS.outputFormat,
            voice_settings: {
              stability: ELEVENLABS_DEFAULTS.stability,
              similarity_boost: ELEVENLABS_DEFAULTS.similarityBoost,
              clone_strength: ELEVENLABS_DEFAULTS.cloneStrength
            }
          })
        });
      } else {
        const ttsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=${ELEVENLABS_DEFAULTS.outputFormat}`;
        resp = await fetch(ttsUrl, {
          method: "POST",
          headers: {
            "xi-api-key": cfg.apiKey,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg"
          },
          body: JSON.stringify({
            text: spokenText,
            model_id: ELEVENLABS_DEFAULTS.modelId,
            language_code: ELEVENLABS_DEFAULTS.languageCode,
            voice_settings: {
              stability: ELEVENLABS_DEFAULTS.stability,
              similarity_boost: ELEVENLABS_DEFAULTS.similarityBoost,
              clone_strength: ELEVENLABS_DEFAULTS.cloneStrength
            }
          })
        });
      }

      if (!resp || !resp.ok) {
        let detail = resp ? `HTTP ${resp.status}` : "Network error";
        try {
          const errJson = await resp.json();
          if (errJson && errJson.detail) {
            detail = typeof errJson.detail === "string"
              ? errJson.detail
              : (errJson.detail.message || detail);
          }
        } catch (_) {}
        throw new Error(detail);
      }

      const blob = await resp.blob();
      try {
        if (typeof caches !== "undefined") {
          const cache = await caches.open(ELEVENLABS_CACHE_NAME);
          await cache.put(cacheReqUrl, new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
        }
      } catch (_) {}

      const objUrl = URL.createObjectURL(blob);
      elevenLabsBlobCache.set(cacheKey, objUrl);
      return objUrl;
    }

    function speakNarration(text, onStart, onEnd, options) {
      if (!enabled || !text) return;
      stopNarration();
      const token = activeNarrationToken;
      unlockNarrationAudio();

      const cfg = getElevenLabsConfig();
      const hasLiveElevenLabs = !!(cfg.enabled && (cfg.apiKey || cfg.proxyUrl));
      const explicitId = options && options.clipId ? String(options.clipId) : null;
      const fallbackClipId = options && options.fallbackClipId ? String(options.fallbackClipId) : null;
      const forceLive = !!(options && options.forceLive);
      const onStatus = options && typeof options.onStatus === "function" ? options.onStatus : null;
      const exactClipId = explicitId || NARRATION_CLIP_MAP.get(normalizeNarrationKey(text)) || null;

      const tryWebSpeech = () => {
        if (token !== activeNarrationToken) return;
        if (onStatus) onStatus("fallback", "Memutar suara bawaan perangkat (fallback)");
        speakWithWebSpeechFallback(text, onStart, onEnd, token);
      };

      const tryStaticClip = (cid, onMissing) => {
        if (!cid || missingAudioClips.has(cid)) {
          onMissing();
          return;
        }
        playAudioElementSource(
          `audio/coach/${cid}.mp3`,
          token,
          () => {
            if (onStatus) onStatus("static", "Memutar audio ElevenLabs v4 (Senandika)");
            if (typeof onStart === "function") onStart();
          },
          onEnd,
          () => {
            missingAudioClips.add(cid);
            onMissing();
          }
        );
      };

      const tryLiveElevenLabs = (onFail) => {
        if (!hasLiveElevenLabs) {
          onFail(new Error("API Key ElevenLabs belum diatur"));
          return;
        }
        const spokenText = cleanTextForSpeech(text);
        if (!spokenText) {
          if (typeof onEnd === "function") onEnd();
          return;
        }
        if (onStatus) onStatus("loading", "Menghubungkan ke ElevenLabs v4 (Senandika)...");
        fetchElevenLabsAudioUrl(spokenText, cfg)
          .then((objUrl) => {
            if (token !== activeNarrationToken) return;
            playAudioElementSource(
              objUrl,
              token,
              () => {
                if (onStatus) onStatus("live", "Memutar ElevenLabs v4 — Senandika (80 / 60 / 0)");
                if (typeof onStart === "function") onStart();
              },
              onEnd,
              (err) => onFail(err)
            );
          })
          .catch((err) => {
            if (token !== activeNarrationToken) return;
            onFail(err);
          });
      };

      // Prioritas 1: File MP3 ElevenLabs statis (audio/coach/<id>.mp3) jika bukan tes live paksa
      if (!forceLive && exactClipId && !missingAudioClips.has(exactClipId)) {
        tryStaticClip(exactClipId, () => {
          tryLiveElevenLabs(() => tryWebSpeech());
        });
        return;
      }

      // Prioritas 2: ElevenLabs v4 Live API / Proxy (Senandika, 80 / 60 / 0)
      if (hasLiveElevenLabs) {
        tryLiveElevenLabs((err) => {
          if (onStatus) onStatus("error", `ElevenLabs gagal (${err && err.message ? err.message : "CORS/jaringan"})`);
          if (!forceLive && fallbackClipId) {
            tryStaticClip(fallbackClipId, tryWebSpeech);
          } else {
            tryWebSpeech();
          }
        });
        return;
      }

      // Prioritas 3: Klip statis cadangan (mis. untuk pesan ancaman dinamis tanpa API key)
      if (!forceLive && fallbackClipId && !missingAudioClips.has(fallbackClipId)) {
        tryStaticClip(fallbackClipId, tryWebSpeech);
        return;
      }

      // Prioritas 4: Web Speech terkalibrasi (Android / iOS / Windows)
      tryWebSpeech();
    }

    // Pilih suara otomatis berdasarkan objek langkah chess.js
    function playForMove(mv) {
      if (!mv) {
        playMove();
        return;
      }
      const san = String(mv.san || "");
      const flags = String(mv.flags || "");
      if (san.includes("#")) {
        playCapture();
        return;
      }
      if (san.includes("+")) {
        playCheck();
        return;
      }
      if (san === "O-O" || san === "O-O-O" || flags.includes("k") || flags.includes("q")) {
        playCastle();
        return;
      }
      if (mv.captured || san.includes("x")) {
        playCapture();
        return;
      }
      playMove();
    }

    return {
      get enabled() { return enabled; },
      set enabled(v) { enabled = !!v; if (!enabled) stopNarration(); },
      playMove,
      playCapture,
      playCastle,
      playCheck,
      playGameStart,
      playWin,
      playLose,
      playWrong,
      playForMove,
      speakNarration,
      stopNarration,
      getElevenLabsConfig,
      setElevenLabsConfig,
      clearElevenLabsCache,
      ELEVENLABS_DEFAULTS
    };
  })();

  window.VartSound = VartSound;
  window.VartPieces = {
    createPieceThemeFn,
    getPieceCssFilters,
    getTexturedGrainSvgMarkup,
    LICHESS_PIECE_SETS,
    WIKI_VARIANTS,
    BOARD_THEMES
  };
})();
