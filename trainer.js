// trainer.js — vart studio Coach Mode
// Chess Trainer / Bot Mode

'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// TRAINER LEVELS
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_LEVELS = [
  { level: 1, name: "Pemula",          depth: 1, maxCpLoss: 500, description: "Membuat banyak kesalahan, cocok untuk pemula." },
  { level: 2, name: "Dasar",           depth: 1, maxCpLoss: 350, description: "Sesekali melewatkan ancaman sederhana." },
  { level: 3, name: "Menengah Bawah",  depth: 2, maxCpLoss: 250, description: "Bermain cukup solid, kadang melewatkan taktik." },
  { level: 4, name: "Menengah",        depth: 2, maxCpLoss: 150, description: "Jarang membuat kesalahan besar." },
  { level: 5, name: "Menengah Atas",   depth: 3, maxCpLoss:  80, description: "Bermain solid, sesekali melewatkan kombinasi dalam." },
  { level: 6, name: "Lanjut",          depth: 3, maxCpLoss:  40, description: "Bermain hampir optimal dalam kebanyakan posisi." },
  { level: 7, name: "Expert",          depth: 4, maxCpLoss:  15, description: "Mendekati permainan mesin, sangat kuat." },
  { level: 8, name: "Grandmaster",     depth: 4, maxCpLoss:   0, description: "Memainkan langkah terbaik hampir setiap saat." }
];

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
  onGameOver:   null        // optional callback(result) set by app.js
};

// ─────────────────────────────────────────────────────────────────────────────
// PIECE VALUES (centipawns) — used by fallback evaluator
// ─────────────────────────────────────────────────────────────────────────────

const TRAINER_PIECE_VALUES =
  typeof PIECE_VALUES !== 'undefined'
    ? PIECE_VALUES
    : { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

// Piece-square tables (from White's perspective, rank 0 = rank 1)
// Source: simplified evaluation function (Tomasz Michniewski)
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

// ─────────────────────────────────────────────────────────────────────────────
// POSITION EVALUATOR (fallback – no external engine required)
// ─────────────────────────────────────────────────────────────────────────────

function fallbackEvaluatePosition(game) {
  if (game.in_checkmate()) {
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.in_draw() || game.in_stalemate() || game.insufficient_material()) {
    return 0;
  }

  const board = game.board();
  let score = 0;

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const sq = board[rank][file];
      if (!sq) continue;

      const type  = sq.type;
      const color = sq.color;
      const pstIdx = color === 'w'
        ? rank * 8 + file
        : (7 - rank) * 8 + file;

      const pieceValue = (TRAINER_PIECE_VALUES[type] || 0) + (PST[type] ? PST[type][pstIdx] : 0);
      score += color === 'w' ? pieceValue : -pieceValue;
    }
  }

  return score;
}

function minimax(game, depth, alpha, beta, isMaximising) {
  if (depth === 0 || game.game_over()) {
    return fallbackEvaluatePosition(game);
  }

  const moves = game.moves({ verbose: false });

  if (isMaximising) {
    let best = -Infinity;
    for (const mv of moves) {
      game.move(mv);
      best = Math.max(best, minimax(game, depth - 1, alpha, beta, false));
      game.undo();
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const mv of moves) {
      game.move(mv);
      best = Math.min(best, minimax(game, depth - 1, alpha, beta, true));
      game.undo();
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function findBestMove(game, depth) {
  const moves = game.moves({ verbose: false });
  if (!moves || moves.length === 0) return null;

  const isMaximising = game.turn() === 'w';
  let bestScore = isMaximising ? -Infinity : Infinity;
  let bestMove  = null;

  for (const mv of moves) {
    game.move(mv);
    const score = minimax(game, depth - 1, -Infinity, Infinity, !isMaximising);
    game.undo();

    if (isMaximising ? score > bestScore : score < bestScore) {
      bestScore = score;
      bestMove  = mv;
    }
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
    setTimeout(() => trainerBotMove(), 300);
  }

  return true;
}

function trainerBotMove() {
  if (!trainerState.isActive || trainerState.isThinking || trainerState.gameOver) return null;

  const game   = trainerState.game;
  const board  = trainerState.board;
  const level  = TRAINER_LEVELS.find(l => l.level === trainerState.currentLevel) || TRAINER_LEVELS[2];

  if (game.game_over()) {
    _handleGameOver();
    return null;
  }

  trainerState.isThinking = true;

  const moves = game.moves({ verbose: false });
  if (!moves || moves.length === 0) {
    trainerState.isThinking = false;
    _handleGameOver();
    return null;
  }

  let chosenMove = null;

  if (level.maxCpLoss > 0) {
    const randomThreshold = Math.min(0.9, level.maxCpLoss / 600);
    if (Math.random() < randomThreshold) {
      chosenMove = moves[Math.floor(Math.random() * moves.length)];
    }
  }

  if (!chosenMove) {
    chosenMove = findBestMove(game, level.depth);
  }

  if (!chosenMove) {
    chosenMove = moves[0];
  }

  const result = game.move(chosenMove);
  trainerState.isThinking = false;

  if (!result) {
    console.warn('[trainer] Bot tried illegal move:', chosenMove);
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
    setTimeout(() => trainerBotMove(), 400);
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
  if (game.in_stalemate())          return 'Pat (Stalemate) — Seri!';
  if (game.in_threefold_repetition()) return 'Pengulangan tiga kali — Seri!';
  if (game.insufficient_material()) return 'Materi tidak cukup — Seri!';
  if (game.in_draw())               return 'Seri!';
  if (game.in_check()) {
    const inCheck = game.turn() === 'w' ? 'Putih' : 'Hitam';
    return `${inCheck} dalam Skak!`;
  }
  if (trainerState.gameOver)       return 'Permainan selesai.';
  if (!trainerState.isActive)      return 'Permainan tidak aktif.';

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
  trainerState.gameOver = false;
  trainerState.isActive = false;
  trainerState.gameOver = true;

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
  trainerState.gameOver = true;
  trainerState.isActive = false;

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