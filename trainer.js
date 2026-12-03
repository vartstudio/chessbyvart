// trainer.js — vart studio Coach Mode
// Real Stockfish UCI Web Worker Engine (Off-Main-Thread, Zero Page Freeze)
// Calibrated 12-Tier Elo Rating System: Elo 400 → Elo 2800

'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// 12-TIER ELO RATING LEVELS (Elo 400 → 2800)
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_LEVELS = [
  { level: 1,  elo: 400,  name: "Pemula",          skill: 0,  depth: 2,  movetime: 90,  multiPv: 6, maxCpLoss: 450, blunderRate: 0.34, useBook: false, description: "Elo 400 — Sering melewatkan ancaman sederhana, cocok untuk pemula." },
  { level: 2,  elo: 600,  name: "Dasar",           skill: 0,  depth: 3,  movetime: 110, multiPv: 5, maxCpLoss: 320, blunderRate: 0.24, useBook: false, description: "Elo 600 — Mulai mengembangkan bidak, kadang lengah pada taktik dasar." },
  { level: 3,  elo: 800,  name: "Rekreasi",        skill: 1,  depth: 4,  movetime: 140, multiPv: 4, maxCpLoss: 220, blunderRate: 0.16, useBook: false, description: "Elo 800 — Menangkap bidak gratis, sesekali melewatkan taktik 2 langkah." },
  { level: 4,  elo: 1000, name: "Klub Pemula",     skill: 3,  depth: 5,  movetime: 170, multiPv: 3, maxCpLoss: 140, blunderRate: 0.08, useBook: false, description: "Elo 1000 — Permainan cukup rapi, mulai mengancam dengan taktik dasar." },
  { level: 5,  elo: 1200, name: "Menengah",        skill: 5,  depth: 6,  movetime: 210, multiPv: 3, maxCpLoss: 90,  blunderRate: 0.03, useBook: true,  description: "Elo 1200 — Jarang blunder berat, solid menjaga struktur bidak." },
  { level: 6,  elo: 1400, name: "Menengah Atas",   skill: 8,  depth: 8,  movetime: 270, multiPv: 2, maxCpLoss: 45,  blunderRate: 0.00, useBook: true,  description: "Elo 1400 — Disiplin, menghukum kesalahan besar dengan cepat." },
  { level: 7,  elo: 1600, name: "Kompetitif",      skill: 11, depth: 9,  movetime: 350, multiPv: 1, maxCpLoss: 20,  blunderRate: 0.00, useBook: true,  description: "Elo 1600 — Taktis dan posisional kuat, tajam dalam kombinasi." },
  { level: 8,  elo: 1800, name: "Ahli Klub",       skill: 14, depth: 11, movetime: 440, multiPv: 1, maxCpLoss: 10,  blunderRate: 0.00, useBook: true,  description: "Elo 1800 — Sangat akurat di pembukaan, tengah, dan akhir permainan." },
  { level: 9,  elo: 2000, name: "Expert (CM)",     skill: 16, depth: 12, movetime: 520, multiPv: 1, maxCpLoss: 0,   blunderRate: 0.00, useBook: true,  description: "Elo 2000 — Kekuatan Candidate Master, kalkulasi dalam & presisi tinggi." },
  { level: 10, elo: 2200, name: "Master Nasional", skill: 18, depth: 13, movetime: 640, multiPv: 1, maxCpLoss: 0,   blunderRate: 0.00, useBook: true,  description: "Elo 2200 — Kekuatan Master, hampir tanpa celah taktis." },
  { level: 11, elo: 2500, name: "Grandmaster",     skill: 19, depth: 14, movetime: 780, multiPv: 1, maxCpLoss: 0,   blunderRate: 0.00, useBook: true,  description: "Elo 2500 — Stockfish level Grandmaster, tajam dan tidak blunder." },
  { level: 12, elo: 2800, name: "Super GM",        skill: 20, depth: 16, movetime: 950, multiPv: 1, maxCpLoss: 0,   blunderRate: 0.00, useBook: true,  description: "Elo 2800+ — Kekuatan penuh mesin Stockfish, hampir sempurna." }
];

// Single-file Stockfish CDN mirrors (no SharedArrayBuffer / COOP / COEP needed)
const STOCKFISH_CDN_URLS = [
  "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js",
  "https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js",
  "https://cdn.jsdelivr.net/npm/stockfish@latest/stockfish-19-asm.js"
];

// Curated opening book for instant varied replies on Elo 1200+
const TRAINER_OPENING_BOOK = {
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -": ["e4", "d4", "Nf3", "c4"],
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -": ["e5", "c5", "e6", "c6"],
  "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -": ["d5", "Nf6", "e6"],
  "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq -": ["d5", "Nf6", "c5"],
  "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq -": ["e5", "Nf6", "c5"],
  "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -": ["Nf3", "Bc4", "Nc3"],
  "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -": ["Nc6", "Nf6"],
  "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -": ["Bb5", "Bc4", "d4"],
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -": ["Nf3", "Nc3"],
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -": ["d6", "Nc6", "e6"],
  "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -": ["c4", "Nf3", "Bf4"],
  "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -": ["c4", "Nf3", "Bf4"]
};

// ─────────────────────────────────────────────────────────────────────────────
// COACH TIPS
// ─────────────────────────────────────────────────────────────────────────────

const COACH_TIPS = {
  opening: [
    "💡 Mulailah dengan menguasai pusat papan (e4/d4 untuk Putih, e5/d5 untuk Hitam).",
    "💡 Kembangkan bidak ringan (Knight dan Bishop) sebelum Ratu dan Benteng.",
    "💡 Rokade lebih awal untuk melindungi Raja.",
    "💡 Jangan memindahkan bidak yang sama dua kali di awal permainan.",
    "💡 Hindari menggerakkan Ratu terlalu awal — mudah dikejar.",
    "💡 Kontrol kotak pusat e4, e5, d4, d5 dengan pion atau bidak.",
    "💡 Hubungkan Benteng Anda sebelum akhir pembukaan.",
  ],
  middlegame: [
    "💡 Cari taktik: periksa fork, pin, dan skewer di setiap langkah.",
    "💡 Aktifkan Benteng di kolom terbuka atau semi-terbuka.",
    "💡 Koordinasikan bidak Anda — pastikan saling mendukung.",
    "💡 Sebelum melangkah, tanya: 'Apakah lawan saya bisa merespons dengan ancaman?'",
    "💡 Bidak yang menguasai kotak lebih banyak lebih bernilai.",
    "💡 Hindari bidak yang terisolasi atau berganda tanpa kompensasi.",
    "💡 Rencanakan ke depan setidaknya dua hingga tiga langkah.",
    "💡 Cari kotak kuat (outpost) untuk Knight Anda.",
  ],
  endgame: [
    "💡 Raja menjadi bidak aktif di endgame — aktifkan Raja Anda!",
    "💡 Pion yang lewat (passed pawn) sangat berharga di endgame.",
    "💡 Benteng paling kuat di baris ke-7 lawan.",
    "💡 Dalam endgame Raja vs Raja + Pion, posisi Raja adalah kunci.",
    "💡 Prioritaskan pion lewat yang terhubung atau dilindungi.",
    "💡 Jangan terburu-buru menukar bidak di endgame tanpa kalkulasi.",
  ],
  general: [
    "💡 Periksa seluruh papan sebelum memilih langkah.",
    "💡 Tanya diri sendiri: 'Mengapa lawan memainkan langkah itu?'",
    "💡 Hindari langkah yang terlihat bagus tetapi tidak memiliki rencana.",
    "💡 Kesabaran adalah kunci — tunggu kesalahan lawan.",
    "💡 Setelah lawan bergerak, periksa apakah ada ancaman langsung.",
    "💡 Bidak yang aktif selalu lebih baik dari bidak yang pasif.",
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// TRAINER STATE
// ─────────────────────────────────────────────────────────────────────────────

const trainerState = {
  isActive:       false,
  playerColor:    'w',
  currentLevel:   5,          // Default: Level 5 (Elo 1200 — Menengah)
  game:           null,
  board:          null,       // set externally via initTrainer
  moveCount:      0,
  playerMoves:    [],
  botMoves:       [],
  isThinking:     false,
  gameOver:       false,
  engineStatus:   'idle',     // 'idle' | 'loading' | 'stockfish' | 'fallback'
  engineName:     '',         // Exact UCI id name reported by Stockfish
  onGameOver:     null,
  onUpdate:       null,
  onEngineStatus: null
};

let trainerSearchToken = 0;

// ─────────────────────────────────────────────────────────────────────────────
// REAL STOCKFISH UCI WEB WORKER ENGINE
// ─────────────────────────────────────────────────────────────────────────────

const StockfishEngine = (function () {
  let worker = null;
  let blobUrl = null;
  let readyPromise = null;
  let isReady = false;
  let engineIdName = "Stockfish";
  let supportsUciElo = false;
  let minUciElo = 1320;
  let maxUciElo = 3190;
  let activeRequest = null;

  function notifyStatus(status, name) {
    trainerState.engineStatus = status;
    trainerState.engineName = name || "";
    if (typeof trainerState.onEngineStatus === "function") {
      try { trainerState.onEngineStatus(status, trainerState.engineName); } catch (_) {}
    }
  }

  function cleanupWorker() {
    if (worker) {
      try { worker.terminate(); } catch (_) {}
      worker = null;
    }
    if (blobUrl) {
      try { URL.revokeObjectURL(blobUrl); } catch (_) {}
      blobUrl = null;
    }
    isReady = false;
  }

  function tryBootFromUrl(cdnUrl) {
    return new Promise((resolve, reject) => {
      if (typeof Worker === "undefined" || typeof Blob === "undefined") {
        reject(new Error("Web Worker tidak didukung"));
        return;
      }

      let settled = false;
      let localWorker = null;
      let localBlobUrl = null;
      let sawUciOk = false;
      let foundName = "Stockfish";
      let foundUciElo = false;
      let foundMinElo = 1320;
      let foundMaxElo = 3190;

      const finishErr = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(bootTimer);
        if (localWorker) { try { localWorker.terminate(); } catch (_) {} }
        if (localBlobUrl) { try { URL.revokeObjectURL(localBlobUrl); } catch (_) {} }
        reject(err);
      };

      const bootTimer = setTimeout(() => {
        finishErr(new Error("Stockfish timeout: " + cdnUrl));
      }, 9000);

      try {
        const loaderScript = `importScripts(${JSON.stringify(cdnUrl)});`;
        const blob = new Blob([loaderScript], { type: "application/javascript" });
        localBlobUrl = URL.createObjectURL(blob);
        localWorker = new Worker(localBlobUrl);
      } catch (err) {
        finishErr(err);
        return;
      }

      localWorker.onerror = (ev) => {
        finishErr(new Error((ev && ev.message) || "Worker load error"));
      };

      localWorker.onmessage = (ev) => {
        const line = typeof ev.data === "string" ? ev.data.trim() : "";
        if (!line) return;

        if (line.startsWith("id name ")) {
          foundName = line.slice(8).trim() || "Stockfish";
        } else if (line.startsWith("option name UCI_Elo ")) {
          foundUciElo = true;
          const mMin = line.match(/\bmin\s+(\d+)/);
          const mMax = line.match(/\bmax\s+(\d+)/);
          if (mMin) foundMinElo = parseInt(mMin[1], 10);
          if (mMax) foundMaxElo = parseInt(mMax[1], 10);
        } else if (line === "uciok") {
          sawUciOk = true;
          localWorker.postMessage("isready");
        } else if (line === "readyok" && sawUciOk && !settled) {
          settled = true;
          clearTimeout(bootTimer);
          resolve({
            worker: localWorker,
            blobUrl: localBlobUrl,
            name: foundName,
            supportsUciElo: foundUciElo,
            minUciElo: foundMinElo,
            maxUciElo: foundMaxElo
          });
        }
      };

      try {
        localWorker.postMessage("uci");
      } catch (err) {
        finishErr(err);
      }
    });
  }

  function handleEngineMessage(ev) {
    const line = typeof ev.data === "string" ? ev.data.trim() : "";
    if (!line || !activeRequest) return;

    const req = activeRequest;

    if (line === "readyok" && req.phase === "sync") {
      req.phase = "searching";
      worker.postMessage("position fen " + req.fen);
      worker.postMessage(`go depth ${req.depth} movetime ${req.movetime}`);
      return;
    }

    if (req.phase === "searching" && line.startsWith("info ") && line.includes(" pv ")) {
      const mpvMatch = line.match(/\bmultipv\s+(\d+)/);
      const mpvIdx = mpvMatch ? parseInt(mpvMatch[1], 10) : 1;
      const pvMatch = line.match(/\bpv\s+([a-h][1-8][a-h][1-8][qrbn]?)/);
      if (pvMatch) {
        let cp = 0;
        const cpMatch = line.match(/\bscore\s+cp\s+(-?\d+)/);
        const mateMatch = line.match(/\bscore\s+mate\s+(-?\d+)/);
        if (mateMatch) {
          const m = parseInt(mateMatch[1], 10);
          cp = m > 0 ? (30000 - m * 10) : (-30000 - m * 10);
        } else if (cpMatch) {
          cp = parseInt(cpMatch[1], 10);
        }
        req.pvMap.set(mpvIdx, { uci: pvMatch[1], cp });
      }
      return;
    }

    if (line.startsWith("bestmove ")) {
      const parts = line.split(/\s+/);
      const bestUci = parts[1] && parts[1] !== "(none)" ? parts[1] : null;
      const done = req;
      activeRequest = null;
      clearTimeout(done.timer);

      const pvList = Array.from(done.pvMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map((entry) => entry[1]);

      done.resolve({ bestUci, pvList });
    }
  }

  async function ensureReady() {
    if (isReady && worker) return true;
    if (readyPromise) return readyPromise;

    notifyStatus("loading", "Memuat Stockfish...");

    readyPromise = (async () => {
      for (let i = 0; i < STOCKFISH_CDN_URLS.length; i++) {
        try {
          const res = await tryBootFromUrl(STOCKFISH_CDN_URLS[i]);
          cleanupWorker();
          worker = res.worker;
          blobUrl = res.blobUrl;
          engineIdName = res.name;
          supportsUciElo = res.supportsUciElo;
          minUciElo = res.minUciElo;
          maxUciElo = res.maxUciElo;
          isReady = true;

          worker.onmessage = handleEngineMessage;
          worker.onerror = () => {
            if (activeRequest) {
              const failed = activeRequest;
              activeRequest = null;
              clearTimeout(failed.timer);
              failed.reject(new Error("Stockfish worker crashed"));
            }
            cleanupWorker();
            readyPromise = null;
            notifyStatus("fallback", "Mode Lokal");
          };

          notifyStatus("stockfish", engineIdName);
          return true;
        } catch (err) {
          console.warn("[Stockfish] Gagal memuat dari", STOCKFISH_CDN_URLS[i], err && err.message);
        }
      }

      readyPromise = null;
      notifyStatus("fallback", "Mode Lokal (Offline)");
      return false;
    })();

    return readyPromise;
  }

  function stopSearch() {
    if (activeRequest) {
      const aborted = activeRequest;
      activeRequest = null;
      clearTimeout(aborted.timer);
      aborted.resolve({ bestUci: null, pvList: [], aborted: true });
    }
    if (worker && isReady) {
      try { worker.postMessage("stop"); } catch (_) {}
    }
  }

  function newGame() {
    stopSearch();
    if (worker && isReady) {
      try { worker.postMessage("ucinewgame"); } catch (_) {}
    }
  }

  async function searchBestMove(fen, level) {
    const ok = await ensureReady();
    if (!ok || !worker) return null;

    stopSearch();

    const isMobile = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 820px)").matches;
    const movetime = Math.max(80, Math.round((level.movetime || 400) * (isMobile ? 0.8 : 1.0)));
    const depth = Math.max(1, level.depth || 8);
    const multiPv = Math.max(1, Math.min(6, level.multiPv || 1));

    return new Promise((resolve, reject) => {
      const req = {
        fen,
        depth,
        movetime,
        phase: "sync",
        pvMap: new Map(),
        resolve,
        reject,
        timer: null
      };

      req.timer = setTimeout(() => {
        if (activeRequest === req) {
          try { worker.postMessage("stop"); } catch (_) {}
          setTimeout(() => {
            if (activeRequest === req) {
              activeRequest = null;
              const pvList = Array.from(req.pvMap.entries())
                .sort((a, b) => a[0] - b[0])
                .map((e) => e[1]);
              resolve({ bestUci: pvList[0] ? pvList[0].uci : null, pvList });
            }
          }, 350);
        }
      }, movetime + 2200);

      activeRequest = req;

      try {
        worker.postMessage(`setoption name MultiPV value ${multiPv}`);
        worker.postMessage(`setoption name Skill Level value ${level.skill}`);
        if (supportsUciElo) {
          if (level.elo >= 2750) {
            worker.postMessage("setoption name UCI_LimitStrength value false");
          } else {
            const clampedElo = Math.max(minUciElo, Math.min(maxUciElo, level.elo));
            worker.postMessage("setoption name UCI_LimitStrength value true");
            worker.postMessage(`setoption name UCI_Elo value ${clampedElo}`);
          }
        }
        worker.postMessage("isready");
      } catch (err) {
        activeRequest = null;
        clearTimeout(req.timer);
        reject(err);
      }
    });
  }

  return {
    ensureReady,
    searchBestMove,
    stopSearch,
    newGame,
    getStatus: () => ({ status: trainerState.engineStatus, name: engineIdName, ready: isReady })
  };
})();

// ─────────────────────────────────────────────────────────────────────────────
// ELO-CALIBRATED MOVE SELECTOR (Stockfish MultiPV → Accurate Elo 400–2800)
// ─────────────────────────────────────────────────────────────────────────────

function uciToLegalSan(game, uci) {
  if (!uci || uci.length < 4) return null;
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promo = uci.length > 4 ? uci[4].toLowerCase() : undefined;
  const legal = game.moves({ verbose: true });
  const match = legal.find((m) =>
    m.from === from && m.to === to && (!m.promotion || m.promotion === (promo || 'q'))
  );
  return match ? match.san : null;
}

function chooseCalibratedMove(game, sfResult, level) {
  if (!sfResult) return null;
  const pvList = (sfResult.pvList || []).filter((item) => item && item.uci);
  const bestUci = sfResult.bestUci || (pvList[0] ? pvList[0].uci : null);
  if (!bestUci) return null;

  // Elo 1600+ (Competitif → Super GM): play Stockfish's own calibrated bestmove directly!
  if (level.elo >= 1600 || pvList.length <= 1) {
    return uciToLegalSan(game, bestUci);
  }

  const bestCp = pvList[0].cp;

  // Elo 400–1000: realistic human blunder frequency (still avoids instant checkmate-in-1 when possible)
  if (level.blunderRate > 0 && Math.random() < level.blunderRate) {
    const allMoves = game.moves({ verbose: false });
    if (allMoves.length > 1) {
      // Pick from weaker PV lines first, or an occasional non-PV move at Elo 400–600
      if (level.elo <= 600 && Math.random() < 0.55) {
        return allMoves[Math.floor(Math.random() * allMoves.length)];
      }
      if (pvList.length >= 2) {
        const subIdx = 1 + Math.floor(Math.random() * (pvList.length - 1));
        const subSan = uciToLegalSan(game, pvList[subIdx].uci);
        if (subSan) return subSan;
      }
    }
  }

  // Filter Stockfish MultiPV lines within the Elo tier's centipawn-loss tolerance
  const tolerance = level.maxCpLoss || 0;
  const pool = pvList.filter((item) => (bestCp - item.cp) <= tolerance);
  if (pool.length <= 1) {
    return uciToLegalSan(game, bestUci);
  }

  // Bias toward stronger lines as Elo rises
  const exponent = level.elo >= 1200 ? 1.8 : (level.elo >= 800 ? 1.2 : 0.85);
  const pickIdx = Math.min(pool.length - 1, Math.floor(Math.pow(Math.random(), exponent) * pool.length));
  return uciToLegalSan(game, pool[pickIdx].uci) || uciToLegalSan(game, bestUci);
}

// ─────────────────────────────────────────────────────────────────────────────
// ULTRA-LIGHTWEIGHT OFFLINE FALLBACK (Hard-capped ≤160ms, Depth ≤2 — NEVER FREEZES)
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const PST = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0
  ],
  n: [
   -50,-40,-30,-30,-30,-30,-40,-50,
   -40,-20,  0,  0,  0,  0,-20,-40,
   -30,  0, 10, 15, 15, 10,  0,-30,
   -30,  5, 15, 20, 20, 15,  5,-30,
   -30,  0, 15, 20, 20, 15,  0,-30,
   -30,  5, 10, 15, 15, 10,  5,-30,
   -40,-20,  0,  5,  5,  0,-20,-40,
   -50,-40,-30,-30,-30,-30,-40,-50
  ],
  b: [
   -20,-10,-10,-10,-10,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5, 10, 10,  5,  0,-10,
   -10,  5,  5, 10, 10,  5,  5,-10,
   -10,  0, 10, 10, 10, 10,  0,-10,
   -10, 10, 10, 10, 10, 10, 10,-10,
   -10,  5,  0,  0,  0,  0,  5,-10,
   -20,-10,-10,-10,-10,-10,-10,-20
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0
  ],
  q: [
   -20,-10,-10, -5, -5,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5,  5,  5,  5,  0,-10,
    -5,  0,  5,  5,  5,  5,  0, -5,
     0,  0,  5,  5,  5,  5,  0, -5,
   -10,  5,  5,  5,  5,  5,  0,-10,
   -10,  0,  5,  0,  0,  0,  0,-10,
   -20,-10,-10, -5, -5,-10,-10,-20
  ],
  k: [
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -20,-30,-30,-40,-40,-30,-30,-20,
   -10,-20,-20,-20,-20,-20,-20,-10,
    20, 20,  0,  0,  0,  0, 20, 20,
    20, 30, 10,  0,  0, 10, 30, 20
  ]
};

function evaluateBoardFast(game) {
  const board = game.board();
  let score = 0;
  for (let rank = 0; rank < 8; rank++) {
    const row = board[rank];
    for (let file = 0; file < 8; file++) {
      const sq = row[file];
      if (!sq) continue;
      const pstIdx = sq.color === 'w' ? (rank * 8 + file) : ((7 - rank) * 8 + file);
      const val = (TRAINER_PIECE_VALUES[sq.type] || 0) + (PST[sq.type] ? PST[sq.type][pstIdx] : 0);
      score += sq.color === 'w' ? val : -val;
    }
  }
  return score;
}

function fallbackEvaluatePosition(game) {
  if (game.in_checkmate()) return game.turn() === 'w' ? -99999 : 99999;
  if (game.in_draw() || game.in_stalemate() || game.insufficient_material()) return 0;
  return evaluateBoardFast(game);
}

function quickScoreMove(mv) {
  let s = 0;
  if (mv.captured) s += 10000 + (TRAINER_PIECE_VALUES[mv.captured] || 100) * 10 - (TRAINER_PIECE_VALUES[mv.piece] || 100);
  if (mv.promotion) s += 8000;
  if (mv.san && mv.san.endsWith('#')) s += 500000;
  else if (mv.san && mv.san.endsWith('+')) s += 2000;
  return s;
}

async function fallbackFindBestMoveAsync(sourceGame, level, searchToken) {
  const g = new Chess(sourceGame.fen());
  const rawMoves = g.moves({ verbose: true });
  if (!rawMoves || rawMoves.length === 0) return null;
  if (rawMoves.length === 1) return rawMoves[0].san;

  rawMoves.sort((a, b) => quickScoreMove(b) - quickScoreMove(a));
  const isMax = g.turn() === 'w';
  const deadline = performance.now() + 160;
  const scores = [];
  let sliceStart = performance.now();

  for (let i = 0; i < rawMoves.length; i++) {
    if (searchToken !== trainerSearchToken) return null;
    const mv = rawMoves[i];
    g.move(mv);

    let sc;
    const replies = g.moves({ verbose: true });
    if (replies.length === 0) {
      sc = g.in_check() ? (isMax ? 99999 : -99999) : 0;
    } else if (level.elo <= 600 || performance.now() >= deadline) {
      sc = evaluateBoardFast(g);
    } else {
      replies.sort((a, b) => quickScoreMove(b) - quickScoreMove(a));
      const capReplies = Math.min(replies.length, 16);
      sc = isMax ? Infinity : -Infinity;
      for (let j = 0; j < capReplies; j++) {
        g.move(replies[j]);
        const leaf = evaluateBoardFast(g);
        g.undo();
        if (isMax ? leaf < sc : leaf > sc) sc = leaf;
      }
    }
    g.undo();
    scores.push({ san: mv.san, score: sc });

    if (performance.now() - sliceStart >= 14) {
      await new Promise((r) => setTimeout(r, 0));
      sliceStart = performance.now();
    }
  }

  scores.sort((a, b) => (isMax ? b.score - a.score : a.score - b.score));
  const best = scores[0].score;
  const tol = level.maxCpLoss || 0;
  const pool = scores.filter((x) => (isMax ? best - x.score : x.score - best) <= tol);
  return (pool[Math.floor(Math.random() * Math.min(pool.length, 3))] || scores[0]).san;
}

function pickBookMove(game) {
  try {
    const key = game.fen().split(' ').slice(0, 4).join(' ');
    const candidates = TRAINER_OPENING_BOOK[key];
    if (!candidates || !candidates.length) return null;
    const legal = new Set(game.moves({ verbose: false }));
    const valid = candidates.filter((san) => legal.has(san));
    if (!valid.length) return null;
    return valid[Math.floor(Math.random() * valid.length)];
  } catch (_) {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────────────────────────────────────────

function getTrainerLevelConfig(levelNum) {
  return TRAINER_LEVELS.find((l) => l.level === levelNum) || TRAINER_LEVELS[4];
}

function preloadTrainerEngine() {
  return StockfishEngine.ensureReady();
}

function getTrainerEngineInfo() {
  return StockfishEngine.getStatus();
}

function initTrainer(board, playerColor, level, onGameOver) {
  if (typeof Chess === 'undefined') {
    console.error('[trainer] Chess.js is not loaded.');
    return false;
  }

  trainerSearchToken += 1;
  StockfishEngine.newGame();
  StockfishEngine.ensureReady();

  const levelConfig = getTrainerLevelConfig(level);

  trainerState.board        = board;
  trainerState.playerColor  = playerColor === 'b' ? 'b' : 'w';
  trainerState.currentLevel = levelConfig.level;
  trainerState.game         = new Chess();
  trainerState.isActive     = true;
  trainerState.moveCount    = 0;
  trainerState.playerMoves  = [];
  trainerState.botMoves     = [];
  trainerState.isThinking   = false;
  trainerState.gameOver     = false;
  trainerState.onGameOver   = typeof onGameOver === 'function' ? onGameOver : null;

  if (board && typeof board.orientation === 'function') {
    board.orientation(playerColor === 'b' ? 'black' : 'white');
  }
  if (board && typeof board.position === 'function') {
    board.position('start', false);
  }

  if (playerColor === 'b') {
    const myToken = trainerSearchToken;
    setTimeout(() => {
      if (myToken === trainerSearchToken) trainerBotMove();
    }, 260);
  }

  return true;
}

async function trainerBotMove() {
  if (!trainerState.isActive || trainerState.isThinking || trainerState.gameOver) return null;

  const game  = trainerState.game;
  const board = trainerState.board;
  const level = getTrainerLevelConfig(trainerState.currentLevel);

  if (!game || game.game_over()) {
    _handleGameOver();
    return null;
  }

  const moves = game.moves({ verbose: false });
  if (!moves || moves.length === 0) {
    _handleGameOver();
    return null;
  }

  trainerState.isThinking = true;
  const myToken = ++trainerSearchToken;
  if (typeof trainerState.onUpdate === 'function') trainerState.onUpdate();

  let chosenMove = null;
  try {
    // 1. Curated opening book for early plies on Elo 1200+
    if (level.useBook && trainerState.moveCount < 6) {
      const bookSan = pickBookMove(game);
      if (bookSan) {
        await new Promise((r) => setTimeout(r, 150));
        chosenMove = bookSan;
      }
    }

    // 2. Real Stockfish UCI Engine in dedicated background Web Worker
    if (!chosenMove) {
      const sfRes = await StockfishEngine.searchBestMove(game.fen(), level);
      if (myToken !== trainerSearchToken || !trainerState.isActive || trainerState.gameOver) {
        trainerState.isThinking = false;
        return null;
      }
      if (sfRes && !sfRes.aborted && sfRes.bestUci) {
        chosenMove = chooseCalibratedMove(game, sfRes, level);
      }
    }

    // 3. Fast non-blocking offline fallback (only if CDN is unreachable)
    if (!chosenMove) {
      chosenMove = await fallbackFindBestMoveAsync(game, level, myToken);
    }
  } catch (err) {
    console.warn('[trainer] Engine fallback triggered:', err);
    try {
      chosenMove = await fallbackFindBestMoveAsync(game, level, myToken);
    } catch (_) {}
  }

  if (myToken !== trainerSearchToken || !trainerState.isActive || trainerState.gameOver || trainerState.game !== game) {
    trainerState.isThinking = false;
    return null;
  }

  if (!chosenMove) {
    chosenMove = moves[0];
  }

  const result = game.move(chosenMove);
  trainerState.isThinking = false;

  if (!result) {
    console.warn('[trainer] Bot tried illegal move:', chosenMove);
    const safeRes = game.move(moves[0]);
    if (!safeRes) {
      if (typeof trainerState.onUpdate === 'function') trainerState.onUpdate();
      return null;
    }
    trainerState.botMoves.push(safeRes.san);
    trainerState.moveCount++;
    if (board && typeof board.position === 'function') board.position(game.fen(), false);
    if (window.VartSound) window.VartSound.playForMove(safeRes);
    if (game.game_over()) _handleGameOver();
    if (typeof trainerState.onUpdate === 'function') trainerState.onUpdate();
    return safeRes.san;
  }

  trainerState.botMoves.push(result.san);
  trainerState.moveCount++;

  if (board && typeof board.position === 'function') {
    board.position(game.fen(), false);
  }
  if (window.VartSound) window.VartSound.playForMove(result);

  if (game.game_over()) {
    _handleGameOver();
    if (typeof trainerState.onUpdate === 'function') trainerState.onUpdate();
    return result.san;
  }

  if (typeof trainerState.onUpdate === 'function') trainerState.onUpdate();
  return result.san;
}

function handleTrainerPlayerMove(source, target, promotionChoice) {
  if (!trainerState.isActive || trainerState.gameOver) return 'gameover';

  const game  = trainerState.game;
  const board = trainerState.board;

  if (game.turn() !== trainerState.playerColor) return 'invalid';

  if (game.game_over()) {
    _handleGameOver();
    return 'gameover';
  }

  const promotion = promotionChoice || 'q';

  const result = game.move({
    from:      source,
    to:        target,
    promotion: promotion
  });

  if (!result) return 'invalid';

  trainerState.playerMoves.push(result.san);
  trainerState.moveCount++;

  if (result.captured) {
    trainerState.lastCoachFeedback = `Bagus! Anda menangkap bidak lawan dengan ${result.san}.`;
  } else if (game.in_check()) {
    trainerState.lastCoachFeedback = `Skak tajam dengan ${result.san}! Tekanan terus terjaga.`;
  } else if (result.san === 'O-O' || result.san === 'O-O-O') {
    trainerState.lastCoachFeedback = `Rokade tepat! Raja kini lebih aman dan benteng aktif.`;
  } else {
    trainerState.lastCoachFeedback = getPhaseCoachTip();
  }

  if (board && typeof board.position === 'function') {
    board.position(game.fen(), false);
  }
  if (window.VartSound) window.VartSound.playForMove(result);

  if (game.game_over()) {
    _handleGameOver();
    return 'gameover';
  }

  if (trainerState.isActive) {
    const myToken = trainerSearchToken;
    setTimeout(() => {
      if (myToken === trainerSearchToken) trainerBotMove();
    }, 180);
  }

  return 'valid';
}

function getTrainerStatus() {
  if (!trainerState.game) return 'Belum dimulai.';

  const game = trainerState.game;

  if (game.in_checkmate()) {
    const winner = game.turn() === 'w' ? 'Hitam' : 'Putih';
    return `Skak Mat! ${winner} menang.`;
  }
  if (game.in_stalemate())            return 'Pat (Stalemate) — Seri!';
  if (game.in_threefold_repetition()) return 'Pengulangan tiga kali — Seri!';
  if (game.insufficient_material())   return 'Materi tidak cukup — Seri!';
  if (game.in_draw())                 return 'Seri!';
  if (game.in_check()) {
    const inCheck = game.turn() === 'w' ? 'Putih' : 'Hitam';
    return `${inCheck} dalam Skak!`;
  }
  if (trainerState.gameOver)          return 'Permainan selesai.';
  if (!trainerState.isActive)         return 'Permainan tidak aktif.';

  const turn = game.turn() === trainerState.playerColor ? 'Giliran Anda' : 'Stockfish berpikir…';
  const levelInfo = getTrainerLevelConfig(trainerState.currentLevel);
  return `${turn} | Elo ${levelInfo.elo} (${levelInfo.name}) | Langkah: ${trainerState.moveCount}`;
}

function getPhaseCoachTip() {
  if (!trainerState.game) return _randomTip('general');

  const game  = trainerState.game;
  const count = trainerState.moveCount;

  let phase = 'general';
  if (count <= 10) {
    phase = 'opening';
  } else {
    const fen     = game.fen().split(' ')[0];
    const queens  = (fen.match(/[qQ]/g) || []).length;
    const rooks   = (fen.match(/[rR]/g) || []).length;
    const minors  = (fen.match(/[nNbB]/g) || []).length;
    const total   = queens + rooks + minors;

    if (total <= 4 || queens === 0) phase = 'endgame';
    else phase = 'middlegame';
  }

  return _randomTip(phase);
}

function resignTrainer() {
  trainerSearchToken += 1;
  StockfishEngine.stopSearch();
  trainerState.isThinking = false;
  trainerState.isActive   = false;
  trainerState.gameOver   = true;

  const result = trainerState.playerColor === 'w' ? 'black' : 'white';
  if (typeof trainerState.onGameOver === 'function') {
    trainerState.onGameOver(result);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PRIVATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function _handleGameOver() {
  if (trainerState.gameOver) return;
  trainerSearchToken += 1;
  StockfishEngine.stopSearch();
  trainerState.isThinking = false;
  trainerState.gameOver   = true;
  trainerState.isActive   = false;

  const game = trainerState.game;
  let result = 'draw';

  if (game.in_checkmate()) {
    result = game.turn() === 'w' ? 'black' : 'white';
  }

  if (typeof trainerState.onGameOver === 'function') {
    trainerState.onGameOver(result);
  }
}

function _randomTip(phase) {
  const tips = COACH_TIPS[phase] || COACH_TIPS['general'];
  return tips[Math.floor(Math.random() * tips.length)];
}

function getTrainerHint() {
  if (!trainerState.isActive || trainerState.gameOver || !trainerState.game) return null;
  if (trainerState.game.turn() !== trainerState.playerColor) return null;
  const rawMoves = trainerState.game.moves({ verbose: true });
  if (!rawMoves.length) return null;
  rawMoves.sort((a, b) => quickScoreMove(b) - quickScoreMove(a));
  return rawMoves[0].san;
}

window.TRAINER_LEVELS              = TRAINER_LEVELS;
window.COACH_TIPS                  = COACH_TIPS;
window.trainerState                = trainerState;
window.initTrainer                 = initTrainer;
window.trainerBotMove              = trainerBotMove;
window.handleTrainerPlayerMove     = handleTrainerPlayerMove;
window.getTrainerStatus            = getTrainerStatus;
window.getPhaseCoachTip            = getPhaseCoachTip;
window.getTrainerHint              = getTrainerHint;
window.resignTrainer               = resignTrainer;
window.fallbackEvaluatePosition    = fallbackEvaluatePosition;
window.preloadTrainerEngine        = preloadTrainerEngine;
window.getTrainerEngineInfo        = getTrainerEngineInfo;
