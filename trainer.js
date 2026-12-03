// trainer.js — vart studio Coach Mode
// Chess Trainer / Bot Mode (Async Time-Sliced Iterative Deepening + MVV-LVA + Quiescence)

'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// TRAINER LEVELS
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_LEVELS = [
  { level: 1, name: "Pemula",          depth: 1, maxCpLoss: 480, timeMs: 120, useBook: false, useQuiesce: false, description: "Membuat banyak kesalahan, cocok untuk pemula." },
  { level: 2, name: "Dasar",           depth: 1, maxCpLoss: 300, timeMs: 150, useBook: false, useQuiesce: false, description: "Sesekali melewatkan ancaman sederhana." },
  { level: 3, name: "Menengah Bawah",  depth: 2, maxCpLoss: 200, timeMs: 220, useBook: false, useQuiesce: false, description: "Bermain cukup solid, kadang melewatkan taktik." },
  { level: 4, name: "Menengah",        depth: 2, maxCpLoss: 110, timeMs: 280, useBook: false, useQuiesce: true,  description: "Jarang membuat kesalahan besar." },
  { level: 5, name: "Menengah Atas",   depth: 3, maxCpLoss:  60, timeMs: 420, useBook: true,  useQuiesce: true,  description: "Bermain solid, sesekali melewatkan kombinasi dalam." },
  { level: 6, name: "Lanjut",          depth: 3, maxCpLoss:  30, timeMs: 520, useBook: true,  useQuiesce: true,  description: "Bermain hampir optimal dalam kebanyakan posisi." },
  { level: 7, name: "Expert",          depth: 4, maxCpLoss:  15, timeMs: 680, useBook: true,  useQuiesce: true,  description: "Mendekati permainan mesin, sangat kuat." },
  { level: 8, name: "Grandmaster",     depth: 4, maxCpLoss:   0, timeMs: 900, useBook: true,  useQuiesce: true,  description: "Memainkan langkah terbaik hampir setiap saat." }
];

// ─────────────────────────────────────────────────────────────────────────────
// CURATED OPENING BOOK (instant GM-level responses for early plies on Lv 5–8)
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_OPENING_BOOK = {
  // Initial position (White)
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -": ["e4", "d4", "Nf3", "c4"],
  // Replies to 1.e4
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -": ["e5", "c5", "e6", "c6"],
  // Replies to 1.d4
  "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -": ["d5", "Nf6", "e6"],
  // Replies to 1.Nf3
  "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq -": ["d5", "Nf6", "c5"],
  // Replies to 1.c4
  "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq -": ["e5", "Nf6", "c5"],
  // 1.e4 e5
  "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -": ["Nf3", "Bc4", "Nc3"],
  "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -": ["Nc6", "Nf6"],
  "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -": ["Bb5", "Bc4", "d4"],
  "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -": ["Bc5", "Nf6"],
  "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -": ["a6", "Nf6"],
  // 1.e4 c5
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -": ["Nf3", "Nc3"],
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -": ["d6", "Nc6", "e6"],
  // 1.d4 d5
  "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -": ["c4", "Nf3", "Bf4"],
  "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -": ["e6", "c6"],
  // 1.d4 Nf6
  "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -": ["c4", "Nf3", "Bf4"],
  "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -": ["e6", "g6"],
  "rnbqkb1r/pppppppp/5n2/8/3P4/5N2/PPP1PPPP/RNBQKB1R b KQkq -": ["d5", "e6", "g6"],
  "r1bqkb1r/pppppppp/2n2n2/8/3P4/5NP1/PPP1PP1P/RNBQKB1R b KQkq -": ["d5", "e6", "d6"]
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
  isActive:     false,
  playerColor:  'w',
  currentLevel: 3,
  game:         null,
  board:        null,       // set externally via initTrainer
  moveCount:    0,
  playerMoves:  [],
  botMoves:     [],
  isThinking:   false,
  gameOver:     false,
  onGameOver:   null,       // optional callback(result) set by app.js
  onUpdate:     null        // optional callback() set by app.js
};

let trainerSearchToken = 0;

// ─────────────────────────────────────────────────────────────────────────────
// PIECE VALUES (centipawns) & PIECE-SQUARE TABLES
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

// Piece-square tables (White perspective, index 0 = a8, index 63 = h1)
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
  ],
  kEnd: [
   -50,-40,-30,-20,-20,-30,-40,-50,
   -30,-20,-10,  0,  0,-10,-20,-30,
   -30,-10, 20, 30, 30, 20,-10,-30,
   -30,-10, 30, 40, 40, 30,-10,-30,
   -30,-10, 30, 40, 40, 30,-10,-30,
   -30,-10, 20, 30, 30, 20,-10,-30,
   -30,-30,  0,  0,  0,  0,-30,-30,
   -50,-30,-30,-30,-30,-30,-30,-50
  ]
};

const CENTER_SQUARES = new Set(["d4", "e4", "d5", "e5"]);
const SEARCH_ABORT = Symbol("SEARCH_ABORT");

// ─────────────────────────────────────────────────────────────────────────────
// FAST STATIC EVALUATOR (Zero move generation at leaf nodes!)
// ─────────────────────────────────────────────────────────────────────────────

function evaluateBoardFast(game) {
  const board = game.board();
  let score = 0;
  let wBishops = 0;
  let bBishops = 0;
  let nonPawnMaterial = 0;
  let wKingIdx = 60;
  let bKingIdx = 4;

  for (let rank = 0; rank < 8; rank++) {
    const row = board[rank];
    for (let file = 0; file < 8; file++) {
      const sq = row[file];
      if (!sq) continue;

      const type  = sq.type;
      const color = sq.color;
      const pstIdx = color === 'w'
        ? rank * 8 + file
        : (7 - rank) * 8 + file;

      if (type === 'k') {
        if (color === 'w') wKingIdx = pstIdx;
        else bKingIdx = pstIdx;
        score += color === 'w' ? 20000 : -20000;
        continue;
      }

      if (type === 'b') {
        if (color === 'w') wBishops++;
        else bBishops++;
      }
      if (type !== 'p') {
        nonPawnMaterial += TRAINER_PIECE_VALUES[type] || 0;
      }

      const val = (TRAINER_PIECE_VALUES[type] || 0) + (PST[type] ? PST[type][pstIdx] : 0);
      score += color === 'w' ? val : -val;
    }
  }

  // Endgame vs middlegame King table
  const kTable = nonPawnMaterial <= 2600 ? PST.kEnd : PST.k;
  score += kTable[wKingIdx] - kTable[bKingIdx];

  // Bishop pair bonus
  if (wBishops >= 2) score += 30;
  if (bBishops >= 2) score -= 30;

  return score;
}

function fallbackEvaluatePosition(game) {
  if (game.in_checkmate()) {
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.in_draw() || game.in_stalemate() || game.insufficient_material()) {
    return 0;
  }
  return evaluateBoardFast(game);
}

// ─────────────────────────────────────────────────────────────────────────────
// MVV-LVA MOVE ORDERING + QUIESCENCE + TIME-BUDGETED ALPHA-BETA
// ─────────────────────────────────────────────────────────────────────────────

function scoreMoveOrder(mv, pvSan) {
  if (pvSan && mv.san === pvSan) return 1000000;
  let s = 0;
  if (mv.captured) {
    const victim = TRAINER_PIECE_VALUES[mv.captured] || 100;
    const attacker = TRAINER_PIECE_VALUES[mv.piece] || 100;
    s += 10000 + victim * 10 - attacker;
  }
  if (mv.promotion) {
    s += 8000 + (TRAINER_PIECE_VALUES[mv.promotion] || 900);
  }
  if (mv.san) {
    if (mv.san.endsWith('#')) s += 500000;
    else if (mv.san.endsWith('+')) s += 2400;
    else if (mv.san === 'O-O' || mv.san === 'O-O-O') s += 420;
  }
  if (CENTER_SQUARES.has(mv.to)) s += 110;
  return s;
}

function orderMoves(moves, pvSan) {
  if (moves.length <= 1) return moves;
  const scored = moves.map((mv) => ({ mv, s: scoreMoveOrder(mv, pvSan) }));
  scored.sort((a, b) => b.s - a.s);
  return scored.map((x) => x.mv);
}

function quiesce(game, alpha, beta, isMaximising, qDepth, ctx) {
  ctx.nodes++;
  if ((ctx.nodes & 127) === 0 && performance.now() >= ctx.deadline) {
    throw SEARCH_ABORT;
  }

  const standPat = evaluateBoardFast(game);
  if (qDepth <= 0) return standPat;

  if (isMaximising) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;
  }

  const allMoves = game.moves({ verbose: true });
  if (allMoves.length === 0) {
    return game.in_check() ? (isMaximising ? -99000 : 99000) : 0;
  }

  const tactical = [];
  for (let i = 0; i < allMoves.length; i++) {
    const m = allMoves[i];
    if (m.captured || m.promotion) tactical.push(m);
  }
  if (tactical.length === 0) return standPat;

  const ordered = orderMoves(tactical, null);
  if (isMaximising) {
    for (let i = 0; i < ordered.length; i++) {
      game.move(ordered[i]);
      const score = quiesce(game, alpha, beta, false, qDepth - 1, ctx);
      game.undo();
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  } else {
    for (let i = 0; i < ordered.length; i++) {
      game.move(ordered[i]);
      const score = quiesce(game, alpha, beta, true, qDepth - 1, ctx);
      game.undo();
      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
    return beta;
  }
}

function alphaBeta(game, depth, alpha, beta, isMaximising, ctx) {
  ctx.nodes++;
  if ((ctx.nodes & 127) === 0 && performance.now() >= ctx.deadline) {
    throw SEARCH_ABORT;
  }

  if (depth <= 0) {
    return ctx.useQuiesce
      ? quiesce(game, alpha, beta, isMaximising, 2, ctx)
      : evaluateBoardFast(game);
  }

  const rawMoves = game.moves({ verbose: true });
  if (rawMoves.length === 0) {
    if (game.in_check()) {
      return isMaximising ? (-99000 - depth) : (99000 + depth);
    }
    return 0;
  }

  if (game.in_threefold_repetition() || game.insufficient_material()) {
    return 0;
  }

  const moves = orderMoves(rawMoves, null);

  if (isMaximising) {
    let best = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      game.move(moves[i]);
      const score = alphaBeta(game, depth - 1, alpha, beta, false, ctx);
      game.undo();
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < moves.length; i++) {
      game.move(moves[i]);
      const score = alphaBeta(game, depth - 1, alpha, beta, true, ctx);
      game.undo();
      if (score < best) best = score;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function yieldToMainThread() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function pickBookMove(game) {
  try {
    const fenParts = game.fen().split(' ');
    const key = fenParts.slice(0, 4).join(' ');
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

function selectMoveForLevel(scoredMoves, isMaximising, level) {
  if (!scoredMoves || !scoredMoves.length) return null;
  scoredMoves.sort((a, b) => (isMaximising ? b.score - a.score : a.score - b.score));

  const bestScore = scoredMoves[0].score;
  if (!level || level.maxCpLoss <= 0) {
    // Grandmaster: pick top move (or tie-break among moves within 3cp)
    const topTies = scoredMoves.filter((m) => Math.abs(m.score - bestScore) <= 3);
    return topTies[Math.floor(Math.random() * topTies.length)].san;
  }

  // Filter moves within the level's cp-loss tolerance so bot never hangs queen randomly at Expert/Lanjut
  const tolerance = level.maxCpLoss;
  const pool = scoredMoves.filter((m) => {
    const diff = isMaximising ? (bestScore - m.score) : (m.score - bestScore);
    return diff <= tolerance;
  });

  if (pool.length <= 1) return scoredMoves[0].san;

  // Higher levels strongly favor near-best moves; lower levels spread out more
  if (level.level >= 6) {
    return pool[Math.floor(Math.random() * Math.min(pool.length, 2))].san;
  }
  if (level.level >= 4) {
    const idx = Math.floor(Math.pow(Math.random(), 1.6) * Math.min(pool.length, 4));
    return pool[idx].san;
  }
  return pool[Math.floor(Math.random() * Math.min(pool.length, 6))].san;
}

async function findBestMoveAsync(sourceGame, level, searchToken) {
  // Clone game so board/user state is completely isolated while thinking asynchronously
  const searchGame = new Chess(sourceGame.fen());
  const rawMoves = searchGame.moves({ verbose: true });
  if (!rawMoves || rawMoves.length === 0) return null;
  if (rawMoves.length === 1) return rawMoves[0].san;

  // Opening book reply for Level 5–8 in first few moves
  if (level.useBook && trainerState.moveCount < 8) {
    const bookSan = pickBookMove(searchGame);
    if (bookSan) {
      await new Promise((r) => setTimeout(r, 120));
      return bookSan;
    }
  }

  const isMaximising = searchGame.turn() === 'w';
  const isMobile = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 820px)').matches;
  const budgetMs = isMobile ? Math.round((level.timeMs || 500) * 0.72) : (level.timeMs || 650);
  const startTime = performance.now();
  const deadline = startTime + budgetMs;

  let orderedRoot = orderMoves(rawMoves, null);
  let lastCompletedScores = null;
  let pvSan = orderedRoot[0].san;

  const targetDepth = Math.max(1, Math.min(4, level.depth || 2));

  for (let currentDepth = 1; currentDepth <= targetDepth; currentDepth++) {
    if (searchToken !== trainerSearchToken || !trainerState.isActive || trainerState.gameOver) {
      return null;
    }
    if (currentDepth > 1 && performance.now() >= deadline) {
      break;
    }

    orderedRoot = orderMoves(orderedRoot, pvSan);
    const depthScores = [];
    let alpha = -Infinity;
    let beta = Infinity;
    let aborted = false;
    let sliceStart = performance.now();

    const ctx = {
      deadline: currentDepth === 1 ? (startTime + Math.max(budgetMs, 250)) : deadline,
      nodes: 0,
      useQuiesce: !!level.useQuiesce && currentDepth >= 2
    };

    for (let i = 0; i < orderedRoot.length; i++) {
      if (searchToken !== trainerSearchToken || !trainerState.isActive || trainerState.gameOver) {
        return null;
      }

      const mv = orderedRoot[i];
      searchGame.move(mv);
      let score;
      try {
        score = alphaBeta(searchGame, currentDepth - 1, alpha, beta, !isMaximising, ctx);
      } catch (err) {
        searchGame.undo();
        if (err === SEARCH_ABORT) {
          aborted = true;
          break;
        }
        throw err;
      }
      searchGame.undo();

      depthScores.push({ san: mv.san, score });

      // Update root alpha-beta window ONLY for exact best-move search (Lv 7–8) so Lv 1–6 still gets full move scores
      if (level.maxCpLoss <= 15) {
        if (isMaximising) {
          if (score > alpha) alpha = score - (level.maxCpLoss || 0);
        } else {
          if (score < beta) beta = score + (level.maxCpLoss || 0);
        }
      }

      // Yield frequently so browser UI & animations stay 60fps and never freeze
      if (performance.now() - sliceStart >= 18) {
        await yieldToMainThread();
        sliceStart = performance.now();
        if (currentDepth > 1 && performance.now() >= deadline) {
          aborted = true;
          break;
        }
      }
    }

    if (!aborted && depthScores.length === orderedRoot.length) {
      lastCompletedScores = depthScores.slice();
      depthScores.sort((a, b) => (isMaximising ? b.score - a.score : a.score - b.score));
      pvSan = depthScores[0].san;

      // Early exit on forced mate found
      if (Math.abs(depthScores[0].score) >= 90000) {
        break;
      }
    } else if (depthScores.length > 0 && !lastCompletedScores) {
      lastCompletedScores = depthScores;
    }

    await yieldToMainThread();
  }

  return selectMoveForLevel(lastCompletedScores, isMaximising, level) || rawMoves[0].san;
}

// Fast synchronous helper (used by getTrainerHint, capped tightly so it never blocks)
function findBestMove(game, depth) {
  const rawMoves = game.moves({ verbose: true });
  if (!rawMoves || rawMoves.length === 0) return null;

  const isMaximising = game.turn() === 'w';
  const ordered = orderMoves(rawMoves, null);
  const ctx = {
    deadline: performance.now() + 180,
    nodes: 0,
    useQuiesce: false
  };

  let bestScore = isMaximising ? -Infinity : Infinity;
  let bestMove = ordered[0].san;
  let alpha = -Infinity;
  let beta = Infinity;
  const safeDepth = Math.max(1, Math.min(2, depth || 2));

  for (let i = 0; i < ordered.length; i++) {
    const mv = ordered[i];
    game.move(mv);
    let score;
    try {
      score = alphaBeta(game, safeDepth - 1, alpha, beta, !isMaximising, ctx);
    } catch (err) {
      game.undo();
      if (err === SEARCH_ABORT) break;
      throw err;
    }
    game.undo();

    if (isMaximising ? score > bestScore : score < bestScore) {
      bestScore = score;
      bestMove = mv.san;
    }
    if (isMaximising) alpha = Math.max(alpha, bestScore);
    else beta = Math.min(beta, bestScore);
  }

  return bestMove;
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────────────────────────────────────────

function initTrainer(board, playerColor, level, onGameOver) {
  if (typeof Chess === 'undefined') {
    console.error('[trainer] Chess.js is not loaded.');
    return false;
  }

  trainerSearchToken += 1;
  const levelConfig = TRAINER_LEVELS.find(l => l.level === level) || TRAINER_LEVELS[2];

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
  const level = TRAINER_LEVELS.find(l => l.level === trainerState.currentLevel) || TRAINER_LEVELS[2];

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
    chosenMove = await findBestMoveAsync(game, level, myToken);
  } catch (err) {
    console.warn('[trainer] Bot search error:', err);
  }

  // Abort cleanly if user resigned, restarted, or left mid-search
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
    if (typeof trainerState.onUpdate === 'function') trainerState.onUpdate();
    return null;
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

  // Evaluasi cepat langkah pemain untuk komentar pelatih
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
    }, 220);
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

  const turn = game.turn() === trainerState.playerColor ? 'Giliran Anda' : 'Bot sedang berpikir…';
  const levelInfo = TRAINER_LEVELS.find(l => l.level === trainerState.currentLevel);
  return `${turn} | Level: ${levelInfo ? levelInfo.name : '?'} | Langkah: ${trainerState.moveCount}`;
}

function getPhaseCoachTip() {
  if (!trainerState.game) {
    return _randomTip('general');
  }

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

    if (total <= 4 || queens === 0) {
      phase = 'endgame';
    } else {
      phase = 'middlegame';
    }
  }

  return _randomTip(phase);
}

function resignTrainer() {
  trainerSearchToken += 1;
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

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTS (browser globals – consumed by app.js)
// ─────────────────────────────────────────────────────────────────────────────

function getTrainerHint() {
  if (!trainerState.isActive || trainerState.gameOver || !trainerState.game) return null;
  if (trainerState.game.turn() !== trainerState.playerColor) return null;
  const best = findBestMove(trainerState.game, 2);
  return best || null;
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
