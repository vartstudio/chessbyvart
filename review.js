/**
 * vart studio — review.js
 * - Mengurai PGN lengkap termasuk anotasi NAG ($1, $2, $3, $4, $6) & cabang/variasi ((...))
 * - Contoh bawaan: madly_conch8 vs Vartminz
 * - Evaluator Alpha-Beta + Quiescence Search berbasis chess.js
 * - Klasifikasi 8 lencana (!!, !, ★, ✓, ?!, ?, ×, ??), langkah terbaik di setiap langkah,
 *   akurasi Putih & Hitam, ringkasan statistik, & evaluation sparkline interaktif.
 */
(function () {
  "use strict";

  const SAMPLE_PGN_OPERA = `[Event "Live Chess"]
[Site "Chess.com"]
[Date "2026.11.28"]
[Round "-"]
[White "madly_conch8"]
[Black "Vartminz"]
[Result "1-0"]
[ECO "C00"]
[WhiteElo "785"]
[BlackElo "777"]
[Termination "madly_conch8 won by checkmate"]

1. e4 e6 2. Nf3 d5 3. Bd3 dxe4 4. Bxe4 Nc6 5. d4 Nf6 6. Bxc6+ bxc6 7. O-O Bd6 8.
Re1 O-O 9. c4 Re8 10. c5 Bxh2+ 11. Nxh2 Nd5 12. Nc3 Qf6 13. Ne4 Qg6 14. Ng4 (14.
Nc3) 14... f5 $2 15. Ngf6+ Nxf6 (15... gxf6) 16. Nxf6+ Qxf6 $6 17. Bf4 Rd8 $2 18.
Bxc7 Rxd4 $1 19. Qf3 e5 $4 (19... Rd5) 20. Bxe5 $1 Qh4 21. Bxd4 Qxd4 22. Re8+ Kf7 23.
Rae1 Be6 24. R1xe6 $3 Rxe8 25. Qxf5+ $1 Kg8 $2 (25... Qf6 26. Rxf6+ $1 gxf6) 26. Rxe8#
1-0`;

  const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 0
  };

  const CLASSIFICATIONS = {
    brilliant:  { key: "brilliant",  label: "Brilian",        symbol: "!!", badgeBg: "#1baca6", badgeFg: "#ffffff", sqTint: "rgba(27, 172, 166, 0.42)" },
    great:      { key: "great",      label: "Bagus",          symbol: "!",  badgeBg: "#5c8bb0", badgeFg: "#ffffff", sqTint: "rgba(92, 139, 176, 0.38)" },
    book:       { key: "book",       label: "Buku",           symbol: "📖", badgeBg: "#a88865", badgeFg: "#ffffff", sqTint: "rgba(168, 136, 101, 0.34)" },
    best:       { key: "best",       label: "Terbaik",        symbol: "★",  badgeBg: "#81b64c", badgeFg: "#ffffff", sqTint: "rgba(129, 182, 76, 0.36)" },
    excellent:  { key: "excellent",  label: "Sangat Baik",    symbol: "👍", badgeBg: "#96bc4b", badgeFg: "#ffffff", sqTint: "rgba(150, 188, 75, 0.32)" },
    good:       { key: "good",       label: "Baik",           symbol: "✓",  badgeBg: "#8ea85b", badgeFg: "#ffffff", sqTint: "rgba(142, 168, 91, 0.28)" },
    inaccuracy: { key: "inaccuracy", label: "Tidak Akurat",   symbol: "?!", badgeBg: "#f0c15c", badgeFg: "#1e1e1c", sqTint: "rgba(240, 193, 92, 0.36)" },
    mistake:    { key: "mistake",    label: "Kesalahan",      symbol: "?",  badgeBg: "#e69d1b", badgeFg: "#1e1e1c", sqTint: "rgba(230, 157, 27, 0.40)" },
    miss:       { key: "miss",       label: "Terlewat",       symbol: "×",  badgeBg: "#ff7769", badgeFg: "#ffffff", sqTint: "rgba(255, 119, 105, 0.40)" },
    blunder:    { key: "blunder",    label: "Blunder",        symbol: "??", badgeBg: "#ca3431", badgeFg: "#ffffff", sqTint: "rgba(202, 52, 49, 0.44)" }
  };

  // Piece-Square Tables (perspektif Putih, baris 0 = rank 8)
  const PST = {
    p: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5,  5, 10, 27, 27, 10,  5,  5],
      [0,  0,  0, 24, 24,  0,  0,  0],
      [5, -5,-10,  0,  0,-10, -5,  5],
      [5, 10, 10,-22,-22, 10, 10,  5],
      [0,  0,  0,  0,  0,  0,  0,  0]
    ],
    n: [
      [-50,-40,-30,-30,-30,-30,-40,-50],
      [-40,-20,  0,  0,  0,  0,-20,-40],
      [-30,  0, 10, 15, 15, 10,  0,-30],
      [-30,  5, 15, 20, 20, 15,  5,-30],
      [-30,  0, 15, 20, 20, 15,  0,-30],
      [-30,  5, 10, 15, 15, 10,  5,-30],
      [-40,-20,  0,  5,  5,  0,-20,-40],
      [-50,-40,-30,-30,-30,-30,-40,-50]
    ],
    b: [
      [-20,-10,-10,-10,-10,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  8, 12, 12,  8,  0,-10],
      [-10,  5,  5, 12, 12,  5,  5,-10],
      [-10,  0, 10, 12, 12, 10,  0,-10],
      [-10, 10, 10, 10, 10, 10, 10,-10],
      [-10,  5,  0,  0,  0,  0,  5,-10],
      [-20,-10,-10,-10,-10,-10,-10,-20]
    ],
    r: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [8, 12, 12, 12, 12, 12, 12,  8],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [0,  0,  0,  6,  6,  0,  0,  0]
    ],
    q: [
      [-20,-10,-10, -5, -5,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  5,  5,  5,  5,  0,-10],
      [-5,   0,  5,  5,  5,  5,  0, -5],
      [0,    0,  5,  5,  5,  5,  0, -5],
      [-10,  5,  5,  5,  5,  5,  0,-10],
      [-10,  0,  5,  0,  0,  0,  0,-10],
      [-20,-10,-10, -5, -5,-10,-10,-20]
    ],
    k: [
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-20,-30,-30,-40,-40,-30,-30,-20],
      [-10,-20,-20,-20,-20,-20,-20,-10],
      [20,  20,  0,  0,  0,  0, 20, 20],
      [20,  30, 10,  0,  0, 10, 30, 20]
    ]
  };

  /**
   * Mengurai PGN lengkap termasuk header [...], komentar {...}, variasi (...), dan NAG ($1..$6).
   * Mengembalikan { headers, moves: [{ san, nag, ... }] }.
   */
  function parsePgnWithAnnotations(pgnText) {
    const raw = String(pgnText || "").replace(/\r\n/g, "\n").trim();
    if (!raw) throw new Error("PGN kosong.");

    const headers = {};
    const headerRegex = /^\s*\[([A-Za-z0-9_]+)\s+"([^"]*)"\]\s*$/gm;
    let match;
    while ((match = headerRegex.exec(raw)) !== null) {
      headers[match[1]] = match[2];
    }

    // Ambil bagian tubuh (di luar header)
    let body = raw
      .split("\n")
      .filter((line) => !line.trim().startsWith("["))
      .join(" ");

    // Hapus komentar {...}
    body = body.replace(/\{[^}]*\}/g, " ");

    // Hapus cabang variasi (...) secara iteratif agar variasi bersarang bersih
    let prev;
    do {
      prev = body;
      body = body.replace(/\([^()]*\)/g, " ");
    } while (body !== prev);

    // Tokenisasi dan simpan NAG ($1, $2, $3, $4, $6, dll.) ke langkah sebelumnya
    const tokens = body
      .replace(/\d+\.(\.\.)?/g, " ")
      .replace(/\b(1-0|0-1|1\/2-1\/2|\*)\b/g, " ")
      .split(/\s+/)
      .filter(Boolean);

    if (!tokens.length) {
      throw new Error("Tidak ada langkah valid ditemukan pada PGN.");
    }

    const chess = new Chess();
    if (headers.FEN) {
      chess.load(headers.FEN);
    }

    const parsedMoves = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i];
      if (/^\$\d+$/.test(tok)) {
        if (parsedMoves.length > 0) {
          parsedMoves[parsedMoves.length - 1].nag = tok;
        }
        continue;
      }

      // Bersihkan simbol akhiran opsional (!, ?, +#, dll. sudah ditangani chess.js kecuali ?!/!!)
      const cleanTok = tok.replace(/[!?]+$/, "");
      const inlineNag = tok.endsWith("!!") ? "$3"
        : tok.endsWith("??") ? "$4"
        : tok.endsWith("?!") ? "$6"
        : tok.endsWith("!") ? "$1"
        : tok.endsWith("?") ? "$2"
        : null;

      const fenBefore = chess.fen();
      const mv = chess.move(cleanTok, { sloppy: true });
      if (!mv) {
        throw new Error(`Langkah tidak valid pada token "${tok}".`);
      }
      const fenAfter = chess.fen();

      parsedMoves.push({
        plyIndex: parsedMoves.length,
        moveNumber: Math.floor(parsedMoves.length / 2) + 1,
        color: mv.color,
        san: mv.san,
        uci: mv.from + mv.to + (mv.promotion || ""),
        from: mv.from,
        to: mv.to,
        captured: mv.captured || null,
        promotion: mv.promotion || null,
        flags: mv.flags,
        isMate: chess.in_checkmate(),
        isCheck: chess.in_check(),
        nag: inlineNag,
        fenBefore,
        fenAfter
      });
    }

    return {
      headers: {
        white: headers.White || "Putih",
        black: headers.Black || "Hitam",
        event: headers.Event || "Permainan Lokal",
        result: headers.Result || "*"
      },
      moves: parsedMoves
    };
  }

  // =========================================================
  // EVALUATOR POSISI (ALPHA-BETA + QUIESCENCE SEARCH)
  // =========================================================
  function evaluateStaticWhite(chess) {
    if (chess.in_checkmate()) {
      return chess.turn() === "w" ? -10000 : 10000;
    }
    if (chess.in_draw() || chess.in_stalemate() || chess.in_threefold_repetition()) {
      return 0;
    }

    const board = chess.board();
    let score = 0;

    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (!p) continue;
        const base = PIECE_VALUES[p.type] || 0;
        const pstRow = p.color === "w" ? r : 7 - r;
        const pos = PST[p.type] ? PST[p.type][pstRow][c] : 0;
        const total = base + pos;
        score += p.color === "w" ? total : -total;
      }
    }

    if (chess.in_check()) {
      score += chess.turn() === "w" ? -35 : 35;
    }
    return score;
  }

  function getMaterialBalanceWhite(chess) {
    const board = chess.board();
    let mat = 0;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (!p || p.type === "k") continue;
        mat += (p.color === "w" ? 1 : -1) * (PIECE_VALUES[p.type] || 0);
      }
    }
    return mat;
  }

  function orderMoves(moves) {
    return moves.sort((a, b) => {
      const scoreA =
        (a.captured ? PIECE_VALUES[a.captured] * 10 - PIECE_VALUES[a.piece] : 0) +
        (a.promotion ? 800 : 0) +
        (a.san.includes("+") ? 60 : 0);
      const scoreB =
        (b.captured ? PIECE_VALUES[b.captured] * 10 - PIECE_VALUES[b.piece] : 0) +
        (b.promotion ? 800 : 0) +
        (b.san.includes("+") ? 60 : 0);
      return scoreB - scoreA;
    });
  }

  function quiescence(chess, alpha, beta, maximizingWhite, qDepth) {
    const standPat = evaluateStaticWhite(chess);
    if (qDepth <= 0 || chess.game_over()) return standPat;

    const captures = orderMoves(
      chess.moves({ verbose: true }).filter((m) => m.captured || m.promotion)
    );

    if (maximizingWhite) {
      if (standPat >= beta) return beta;
      if (alpha < standPat) alpha = standPat;
      for (let i = 0; i < captures.length; i += 1) {
        chess.move(captures[i]);
        const s = quiescence(chess, alpha, beta, false, qDepth - 1);
        chess.undo();
        if (s >= beta) return beta;
        if (s > alpha) alpha = s;
      }
      return alpha;
    } else {
      if (standPat <= alpha) return alpha;
      if (beta > standPat) beta = standPat;
      for (let i = 0; i < captures.length; i += 1) {
        chess.move(captures[i]);
        const s = quiescence(chess, alpha, beta, true, qDepth - 1);
        chess.undo();
        if (s <= alpha) return alpha;
        if (s < beta) beta = s;
      }
      return beta;
    }
  }

  function alphabeta(chess, depth, alpha, beta, maximizingWhite) {
    if (chess.game_over()) {
      if (chess.in_checkmate()) {
        return maximizingWhite ? -10000 - depth * 20 : 10000 + depth * 20;
      }
      return 0;
    }
    if (depth <= 0) {
      return quiescence(chess, alpha, beta, maximizingWhite, 2);
    }

    const moves = orderMoves(chess.moves({ verbose: true }));
    if (maximizingWhite) {
      let maxEval = -Infinity;
      for (let i = 0; i < moves.length; i += 1) {
        chess.move(moves[i]);
        const v = alphabeta(chess, depth - 1, alpha, beta, false);
        chess.undo();
        if (v > maxEval) maxEval = v;
        if (v > alpha) alpha = v;
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < moves.length; i += 1) {
        chess.move(moves[i]);
        const v = alphabeta(chess, depth - 1, alpha, beta, true);
        chess.undo();
        if (v < minEval) minEval = v;
        if (v < beta) beta = v;
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  function evaluatePosition(fen, depth = 2) {
    const chess = new Chess(fen);
    if (chess.game_over()) {
      return {
        evalWhite: evaluateStaticWhite(chess),
        bestMove: null
      };
    }

    // Gunakan kedalaman adaptif (depth 3 saat bidak lebih sedikit / langkah lebih sempit)
    const pieceCount = (fen.split(" ")[0].match(/[pnbrqkPNBRQK]/g) || []).length;
    const effectiveDepth = pieceCount <= 16 ? Math.max(depth, 3) : depth;

    const maximizingWhite = chess.turn() === "w";
    const moves = orderMoves(chess.moves({ verbose: true }));
    let bestMv = moves[0];
    let bestScore = maximizingWhite ? -Infinity : Infinity;

    for (let i = 0; i < moves.length; i += 1) {
      chess.move(moves[i]);
      const score = alphabeta(chess, effectiveDepth - 1, -Infinity, Infinity, !maximizingWhite);
      chess.undo();
      if (maximizingWhite ? score > bestScore : score < bestScore) {
        bestScore = score;
        bestMv = moves[i];
      }
    }

    return {
      evalWhite: bestScore,
      bestMove: bestMv
        ? {
            from: bestMv.from,
            to: bestMv.to,
            san: bestMv.san,
            uci: bestMv.from + bestMv.to + (bestMv.promotion || "")
          }
        : null
    };
  }

  // =========================================================
  // KLASIFIKASI LANGKAH & KOMENTAR PELATIH
  // =========================================================
  function isSquareDefendedBy(chessAfter, sq, defenderColor) {
    try {
      const tmp = new Chess(chessAfter.fen());
      const oppColor = defenderColor === "w" ? "b" : "w";
      tmp.remove(sq);
      tmp.put({ type: "p", color: oppColor }, sq);
      const parts = tmp.fen().split(" ");
      parts[1] = defenderColor;
      parts[3] = "-";
      const probe = new Chess(parts.join(" "));
      return probe.moves({ verbose: true }).some((m) => m.to === sq);
    } catch (_) {
      return true;
    }
  }

  function isTacticalSacrifice(mv, bestForMover, playedForMover) {
    if (mv.plyIndex < 10 || playedForMover < -40) return false;
    // Tidak memberi Brilian jika posisi sudah menang mutlak (> +4.2 pion)
    if (bestForMover > 420) return false;

    const before = new Chess(mv.fenBefore);
    // Menutup skak bukan pengorbanan brilian
    if (before.in_check()) return false;

    const after = new Chess(mv.fenAfter);
    const matDiff = (getMaterialBalanceWhite(after) - getMaterialBalanceWhite(before)) * (mv.color === "w" ? 1 : -1);

    const movedPiece = after.get(mv.to);
    if (!movedPiece || movedPiece.type === "p" || movedPiece.type === "k") return false;
    const movedVal = PIECE_VALUES[movedPiece.type];
    const capVal = mv.captured ? PIECE_VALUES[mv.captured] : 0;

    const oppAttackers = after.moves({ verbose: true }).filter((m) => m.to === mv.to);
    if (oppAttackers.length === 0) {
      return matDiff <= -200;
    }

    const minOppAttackerVal = Math.min(...oppAttackers.map((m) => PIECE_VALUES[m.piece] || 100));
    const defended = isSquareDefendedBy(after, mv.to, mv.color);

    // Pengorbanan sejati: bidak tidak dijaga & bernilai lebih tinggi dari yang dimakan,
    // atau diserang bidak lawan yang jauh lebih murah (mis. Benteng/Menteri diserang Pion/Perwira Ringan)
    if (!defended && movedVal > capVal + 120) return true;
    if (minOppAttackerVal + 120 < movedVal && movedVal > capVal + 120) return true;
    return matDiff <= -200;
  }

  function formatEvalPawns(cpWhite) {
    if (Math.abs(cpWhite) >= 9000) return cpWhite > 0 ? "+M" : "-M";
    const p = cpWhite / 100;
    return `${p >= 0 ? "+" : ""}${p.toFixed(2)}`;
  }

  function classifyMove(mv, bestBefore, cpAfterWhite) {
    const isWhite = mv.color === "w";
    const bestForMover = isWhite ? bestBefore.evalWhite : -bestBefore.evalWhite;
    const playedForMover = isWhite ? cpAfterWhite : -cpAfterWhite;
    const cpLoss = Math.max(0, bestForMover - playedForMover);
    const isExactBest = bestBefore.bestMove && bestBefore.bestMove.uci === mv.uci;
    const bestSan = bestBefore.bestMove ? bestBefore.bestMove.san : mv.san;
    const evalStr = formatEvalPawns(cpAfterWhite);
    const dropStr = (cpLoss / 100).toFixed(2);

    // Hormati NAG eksplisit dari PGN bila tersedia ($3=!!, $1=!, $6=?!, $2=?, $4=??)
    if (mv.nag === "$3" || (cpLoss <= 15 && isExactBest && isTacticalSacrifice(mv, bestForMover, playedForMover))) {
      return {
        classification: CLASSIFICATIONS.brilliant,
        cpLoss: Math.min(cpLoss, 15),
        comment: `Pengorbanan taktis yang brilian (${evalStr})! Menyerahkan materi demi serangan atau ancaman skakmat yang menentukan.`
      };
    }

    if (mv.nag === "$4") {
      return {
        classification: CLASSIFICATIONS.blunder,
        cpLoss: Math.max(cpLoss, 250),
        comment: `Kesalahan fatal (${evalStr}) yang langsung merugikan posisi. Langkah terbaik seharusnya ${bestSan}.`
      };
    }

    if (mv.nag === "$2") {
      return {
        classification: CLASSIFICATIONS.mistake,
        cpLoss: Math.max(cpLoss, 140),
        comment: `Kesalahan yang memberi peluang besar bagi lawan (${evalStr}). Pertimbangkan ${bestSan}.`
      };
    }

    if (mv.nag === "$6") {
      return {
        classification: CLASSIFICATIONS.inaccuracy,
        cpLoss: Math.max(cpLoss, 65),
        comment: `Kurang akurat (${evalStr}). Pilihan yang lebih kuat adalah ${bestSan}.`
      };
    }

    if (mv.nag === "$1") {
      return {
        classification: CLASSIFICATIONS.great,
        cpLoss: Math.min(cpLoss, 20),
        comment: `Langkah hebat (${evalStr}) yang mempertahankan tekanan dan kendali permainan.`
      };
    }

    if (mv.plyIndex < 4 && cpLoss <= 55) {
      return {
        classification: CLASSIFICATIONS.book,
        cpLoss: 0,
        comment: `Langkah teori pembukaan standar (${evalStr}) untuk mengembangkan bidak dan menguasai pusat.`
      };
    }

    if (mv.isMate || isExactBest || cpLoss <= 15) {
      return {
        classification: CLASSIFICATIONS.best,
        cpLoss,
        comment: mv.isMate
          ? `Skakmat! Mengakhiri permainan dengan presisi penuh.`
          : `Langkah terbaik (${evalStr}) sesuai rekomendasi analisis.`
      };
    }

    if (cpLoss <= 45) {
      return {
        classification: CLASSIFICATIONS.excellent,
        cpLoss,
        comment: `Langkah sangat baik (${evalStr}) yang menjaga tekanan. Pilihan mesin: ${bestSan}.`
      };
    }

    if (cpLoss <= 95) {
      return {
        classification: CLASSIFICATIONS.good,
        cpLoss,
        comment: `Langkah baik (${evalStr}). Alternatif terkuat adalah ${bestSan}.`
      };
    }

    if (cpLoss <= 165) {
      return {
        classification: CLASSIFICATIONS.inaccuracy,
        cpLoss,
        comment: `Kurang akurat (-${dropStr} pion). Langkah terbaik adalah ${bestSan}.`
      };
    }

    if (bestForMover >= 320 && playedForMover < 150) {
      return {
        classification: CLASSIFICATIONS.miss,
        cpLoss,
        comment: `Terlewat! Melewatkan taktik/keunggulan besar dengan ${bestSan}.`
      };
    }

    if (cpLoss <= 280) {
      return {
        classification: CLASSIFICATIONS.mistake,
        cpLoss,
        comment: `Kesalahan (-${dropStr} pion). Pilihan yang lebih aman adalah ${bestSan}.`
      };
    }

    return {
      classification: CLASSIFICATIONS.blunder,
      cpLoss,
      comment: `Kesalahan fatal (-${dropStr} pion, evaluasi ${evalStr}). Seharusnya memainkan ${bestSan}.`
    };
  }

  function calculateAccuracy(losses) {
    if (!losses.length) return 0;
    const avg = losses.reduce((s, v) => s + Math.min(v, 500), 0) / losses.length;
    const acc = 103.1668 * Math.exp(-0.04354 * (avg / 10)) - 3.1669;
    return Math.max(10, Math.min(99.9, Number(acc.toFixed(1))));
  }

  async function analyzeGamePgn(pgnText, options = {}) {
    const parsed = parsePgnWithAnnotations(pgnText);
    const total = parsed.moves.length;
    const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;

    const evalCache = new Map();
    function getEval(fen) {
      if (!evalCache.has(fen)) {
        evalCache.set(fen, evaluatePosition(fen, 2));
      }
      return evalCache.get(fen);
    }

    const whiteLosses = [];
    const blackLosses = [];
    const countsWhite = { brilliant: 0, great: 0, book: 0, best: 0, excellent: 0, good: 0, inaccuracy: 0, mistake: 0, miss: 0, blunder: 0 };
    const countsBlack = { brilliant: 0, great: 0, book: 0, best: 0, excellent: 0, good: 0, inaccuracy: 0, mistake: 0, miss: 0, blunder: 0 };

    const yieldFast = () => new Promise((resolve) => {
      if (!document.hidden && typeof MessageChannel !== "undefined") {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => resolve();
        ch.port2.postMessage(null);
      } else {
        setTimeout(resolve, 0);
      }
    });

    const analyzedMoves = [];
    let sliceStart = performance.now();
    for (let i = 0; i < total; i += 1) {
      const mv = parsed.moves[i];
      const beforeRes = getEval(mv.fenBefore);
      const afterRes = getEval(mv.fenAfter);
      const verdict = classifyMove(mv, beforeRes, afterRes.evalWhite);

      const k = verdict.classification.key;
      if (mv.color === "w") {
        whiteLosses.push(verdict.cpLoss);
        if (countsWhite[k] !== undefined) countsWhite[k] += 1;
      } else {
        blackLosses.push(verdict.cpLoss);
        if (countsBlack[k] !== undefined) countsBlack[k] += 1;
      }

      analyzedMoves.push({
        ...mv,
        cpBeforeWhite: beforeRes.evalWhite,
        cpAfterWhite: afterRes.evalWhite,
        bestMove: beforeRes.bestMove,
        classification: verdict.classification,
        cpLoss: verdict.cpLoss,
        comment: verdict.comment
      });

      if (onProgress) {
        const pct = Math.round(((i + 1) / total) * 100);
        onProgress(pct, i + 1, total);
      }

      // Saat tab aktif: yield tiap ~18ms agar UI responsif.
      // Saat tab diminimize/pindah tab (document.hidden): proses batch 450ms agar analisis tetap jalan cepat di latar belakang!
      const budgetMs = document.hidden ? 450 : 18;
      if (performance.now() - sliceStart >= budgetMs) {
        await yieldFast();
        sliceStart = performance.now();
      }
    }

    const whiteAcc = calculateAccuracy(whiteLosses);
    const blackAcc = calculateAccuracy(blackLosses);
    const estElo = (acc) => Math.max(400, Math.min(2600, Math.round((acc * 22 - 450) / 50) * 50));

    return {
      headers: parsed.headers,
      moves: analyzedMoves,
      whiteAccuracy: whiteAcc,
      blackAccuracy: blackAcc,
      whiteEstRating: estElo(whiteAcc),
      blackEstRating: estElo(blackAcc),
      countsWhite,
      countsBlack
    };
  }

  // =========================================================
  // RENDERING RINGKASAN, SPARKLINE & DAFTAR LANGKAH
  // =========================================================
  function renderSparkline(result, onSelectMoveIdx) {
    const container = document.getElementById("review-sparkline");
    if (!container || !result.moves.length) return;

    const w = 280;
    const h = 58;
    const n = result.moves.length;
    const points = result.moves.map((m, idx) => {
      const x = n === 1 ? w / 2 : (idx / (n - 1)) * (w - 12) + 6;
      const clamped = Math.max(-800, Math.min(800, m.cpAfterWhite));
      const y = h / 2 - (clamped / 800) * (h / 2 - 6);
      return { x, y, idx, color: m.classification.badgeBg, san: m.san };
    });

    const pathD = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

    const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${h / 2} L ${points[0].x.toFixed(1)} ${h / 2} Z`;

    const dotsHtml = points
      .map(
        (p) =>
          `<circle class="spark-dot" data-idx="${p.idx}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="${p.color}" style="cursor:pointer"><title>${p.san}</title></circle>`
      )
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" class="sparkline-svg" aria-label="Grafik evaluasi langkah">
        <line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="rgba(255,255,255,0.16)" stroke-dasharray="3 3" />
        <path d="${areaD}" fill="rgba(129, 182, 76, 0.18)" />
        <path d="${pathD}" fill="none" stroke="#81b64c" stroke-width="1.8" />
        ${dotsHtml}
      </svg>
    `;

    container.querySelectorAll(".spark-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = parseInt(dot.getAttribute("data-idx"), 10);
        if (!Number.isNaN(idx) && typeof onSelectMoveIdx === "function") {
          onSelectMoveIdx(idx);
        }
      });
    });
  }

  function renderReviewSummary(result, onSelectMoveIdx) {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set("review-white-name", result.headers?.white || "Putih");
    set("review-black-name", result.headers?.black || "Hitam");
    set("white-accuracy", `${result.whiteAccuracy}`);
    set("black-accuracy", `${result.blackAccuracy}`);
    set("est-rating-white", result.whiteEstRating || "—");
    set("est-rating-black", result.blackEstRating || "—");

    const cw = result.countsWhite || {};
    const cb = result.countsBlack || {};
    ["brilliant", "great", "book", "best", "excellent", "good", "inaccuracy", "mistake", "miss", "blunder"].forEach((k) => {
      set(`cnt-w-${k}`, cw[k] || 0);
      set(`cnt-b-${k}`, cb[k] || 0);
    });

    const summaryCoach = document.getElementById("review-summary-coach");
    if (summaryCoach) {
      const winner = result.whiteAccuracy >= result.blackAccuracy ? (result.headers?.white || "Putih") : (result.headers?.black || "Hitam");
      summaryCoach.textContent = (cw.brilliant || 0) + (cb.brilliant || 0) > 0
        ? `Luar biasa! Terdapat langkah brilian pada partai ini — ${winner} tampil sangat presisi.`
        : `Analisis selesai! ${winner} bermain lebih akurat dalam partai ini.`;
    }

    const engBadge = document.getElementById("engine-badge");
    if (engBadge) engBadge.textContent = "Analisis Lokal";

    renderSparkline(result, onSelectMoveIdx);

    // Render 2-kolom daftar langkah ala Chess.com
    const listEl = document.getElementById("review-move-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    for (let i = 0; i < result.moves.length; i += 2) {
      const wMove = result.moves[i];
      const bMove = result.moves[i + 1];
      const row = document.createElement("div");
      row.className = "review-pair-row";

      const numSpan = document.createElement("span");
      numSpan.className = "review-pair-num";
      numSpan.textContent = `${wMove.moveNumber}.`;
      row.appendChild(numSpan);

      const makeBtn = (m, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "review-move-item";
        btn.dataset.moveIdx = idx;
        btn.innerHTML = `
          <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;font-size:10px;font-weight:800;background:${m.classification.badgeBg};color:${m.classification.badgeFg};flex-shrink:0;">${m.classification.symbol}</span>
          <strong>${m.san}</strong>
        `;
        btn.addEventListener("click", () => {
          if (typeof onSelectMoveIdx === "function") onSelectMoveIdx(idx);
        });
        return btn;
      };

      row.appendChild(makeBtn(wMove, i));
      if (bMove) {
        row.appendChild(makeBtn(bMove, i + 1));
      } else {
        row.appendChild(document.createElement("span"));
      }
      listEl.appendChild(row);
    }
  }

  window.SAMPLE_PGN_OPERA = SAMPLE_PGN_OPERA;
  window.CLASSIFICATIONS = CLASSIFICATIONS;
  window.analyzeGamePgn = analyzeGamePgn;
  window.renderReviewSummary = renderReviewSummary;
})();
