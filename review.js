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
        whiteElo: parseInt(headers.WhiteElo || "0", 10) || 0,
        blackElo: parseInt(headers.BlackElo || "0", 10) || 0,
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
      const staticVal = evaluateStaticWhite(chess);
      return {
        evalWhite: staticVal,
        secondEvalWhite: staticVal,
        legalCount: 0,
        bestMove: null
      };
    }

    const pieceCount = (fen.split(" ")[0].match(/[pnbrqkPNBRQK]/g) || []).length;
    const moves = orderMoves(chess.moves({ verbose: true }));
    const effectiveDepth = (pieceCount <= 18 || moves.length <= 22) ? Math.max(depth, 3) : depth;

    const maximizingWhite = chess.turn() === "w";
    let bestMv = moves[0];
    let bestScore = maximizingWhite ? -Infinity : Infinity;
    let secondScore = maximizingWhite ? -Infinity : Infinity;

    for (let i = 0; i < moves.length; i += 1) {
      chess.move(moves[i]);
      const score = alphabeta(chess, effectiveDepth - 1, -Infinity, Infinity, !maximizingWhite);
      chess.undo();
      if (maximizingWhite ? score > bestScore : score < bestScore) {
        secondScore = bestScore;
        bestScore = score;
        bestMv = moves[i];
      } else if (maximizingWhite ? score > secondScore : score < secondScore) {
        secondScore = score;
      }
    }

    if (!Number.isFinite(secondScore)) secondScore = bestScore;

    return {
      evalWhite: bestScore,
      secondEvalWhite: secondScore,
      legalCount: moves.length,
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
  // SISTEM WIN-PROBABILITY / EXPECTED POINTS ALA CHESS.COM (CAPS2)
  // =========================================================
  function cpToWinPct(cp) {
    if (cp >= 9000) return 100;
    if (cp <= -9000) return 0;
    return 100 / (1 + Math.exp(-0.00368208 * cp));
  }

  function wpLossToMoveAccuracy(wpLoss) {
    if (wpLoss <= 0.05) return 100;
    const raw = 103.1668 * Math.exp(-0.04354 * wpLoss) - 3.1669;
    return Math.max(0, Math.min(100, raw));
  }

  function isBookMovePrefix(uciHistory) {
    if (!uciHistory || !uciHistory.length || uciHistory.length > 8) return false;
    // Cocokkan dengan database opening yang tersedia
    if (typeof window.flattenOpenings === "function") {
      const ops = window.flattenOpenings();
      for (let i = 0; i < ops.length; i++) {
        const m = ops[i].moves;
        if (Array.isArray(m) && m.length >= uciHistory.length) {
          let match = true;
          for (let j = 0; j < uciHistory.length; j++) {
            if (m[j] !== uciHistory[j]) { match = false; break; }
          }
          if (match) return true;
        }
      }
    }
    // Pembukaan standar 2-3 ply pertama (mis. 1.d4 Nc6 2.Nf3, 1.e4 e6 2.Nf3 d5)
    if (uciHistory.length <= 3) {
      const firstOk = ["e2e4","d2d4","c2c4","g1f3","f2f4","b2b3","g2g3"].includes(uciHistory[0]);
      if (!firstOk) return false;
      if (uciHistory.length === 1) return true;
      const secondOk = ["e7e5","c7c5","e7e6","c7c6","d7d5","d7d6","g8f6","b8c6","g7g6","f7f5"].includes(uciHistory[1]);
      if (!secondOk) return false;
      return true;
    }
    return false;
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

  function classifyMove(mv, bestBefore, cpAfterWhite, uciPrefix) {
    const isWhite = mv.color === "w";
    const bestForMover = isWhite ? bestBefore.evalWhite : -bestBefore.evalWhite;
    const secondForMover = isWhite ? bestBefore.secondEvalWhite : -bestBefore.secondEvalWhite;
    const playedForMover = isWhite ? cpAfterWhite : -cpAfterWhite;
    const cpLoss = Math.max(0, bestForMover - playedForMover);

    const wpBest = cpToWinPct(bestForMover);
    const wpSecond = bestBefore.legalCount > 1 ? cpToWinPct(secondForMover) : wpBest;
    const wpPlayed = cpToWinPct(playedForMover);
    const wpLoss = Math.max(0, wpBest - wpPlayed);
    const moveAcc = wpLossToMoveAccuracy(wpLoss);

    const isExactBest = !!(bestBefore.bestMove && bestBefore.bestMove.uci === mv.uci);
    const bestSan = bestBefore.bestMove ? bestBefore.bestMove.san : mv.san;
    const evalStr = formatEvalPawns(cpAfterWhite);
    const dropStr = (cpLoss / 100).toFixed(2);
    const wpGapToSecond = Math.max(0, wpBest - wpSecond);

    // Hormati NAG eksplisit dari PGN bila tersedia ($3=!!, $1=!, $6=?!, $2=?, $4=??)
    if (mv.nag === "$3" || (isExactBest && wpLoss <= 1.2 && wpBest <= 85 && isTacticalSacrifice(mv, bestForMover, playedForMover))) {
      return {
        classification: CLASSIFICATIONS.brilliant,
        cpLoss: Math.min(cpLoss, 10),
        wpLoss: 0,
        moveAcc: 100,
        wpGapToSecond,
        comment: `Pengorbanan taktis yang brilian (${evalStr})! Menyerahkan materi demi serangan atau ancaman skakmat yang menentukan.`
      };
    }

    if (mv.nag === "$4") {
      return {
        classification: CLASSIFICATIONS.blunder,
        cpLoss: Math.max(cpLoss, 250),
        wpLoss: Math.max(wpLoss, 24),
        moveAcc: Math.min(moveAcc, 32),
        wpGapToSecond,
        comment: `Kesalahan fatal (${evalStr}) yang langsung merugikan posisi. Langkah terbaik seharusnya ${bestSan}.`
      };
    }

    if (mv.nag === "$2") {
      return {
        classification: CLASSIFICATIONS.mistake,
        cpLoss: Math.max(cpLoss, 140),
        wpLoss: Math.max(wpLoss, 14),
        moveAcc: Math.min(moveAcc, 55),
        wpGapToSecond,
        comment: `Kesalahan yang memberi peluang besar bagi lawan (${evalStr}). Pertimbangkan ${bestSan}.`
      };
    }

    if (mv.nag === "$6") {
      return {
        classification: CLASSIFICATIONS.inaccuracy,
        cpLoss: Math.max(cpLoss, 65),
        wpLoss: Math.max(wpLoss, 8),
        moveAcc: Math.min(moveAcc, 72),
        wpGapToSecond,
        comment: `Kurang akurat (${evalStr}). Pilihan yang lebih kuat adalah ${bestSan}.`
      };
    }

    if (mv.nag === "$1") {
      return {
        classification: CLASSIFICATIONS.great,
        cpLoss: Math.min(cpLoss, 15),
        wpLoss: 0,
        moveAcc: 100,
        wpGapToSecond,
        comment: `Langkah bagus (${evalStr}) yang mempertahankan tekanan dan kendali permainan.`
      };
    }

    // Buku: harus cocok prefix pembukaan & tidak langsung kehilangan peluang menang (mis. 2...e5? tidak jadi Buku!)
    if (isBookMovePrefix(uciPrefix) && wpLoss <= 3.8) {
      return {
        classification: CLASSIFICATIONS.book,
        cpLoss: 0,
        wpLoss: 0,
        moveAcc: 100,
        wpGapToSecond,
        comment: `Langkah teori pembukaan standar (${evalStr}) untuk mengembangkan bidak dan menguasai pusat.`
      };
    }

    // Bagus / Great (!): satu-satunya langkah kuat (langkah terbaik jauh lebih unggul dari pilihan ke-2)
    if (
      (mv.isMate || isExactBest || wpLoss <= 1.2) &&
      bestBefore.legalCount >= 2 &&
      wpGapToSecond >= 11.5 &&
      (wpBest >= 42 || mv.isMate)
    ) {
      return {
        classification: CLASSIFICATIONS.great,
        cpLoss,
        wpLoss,
        moveAcc: 100,
        wpGapToSecond,
        comment: mv.isMate
          ? `Skakmat! Langkah penentu yang tak terbendung!`
          : `Langkah bagus (${evalStr})! Satu-satunya langkah kunci yang mengubah atau menjaga keunggulan.`
      };
    }

    if (mv.isMate || isExactBest || wpLoss <= 0.7) {
      return {
        classification: CLASSIFICATIONS.best,
        cpLoss,
        wpLoss,
        moveAcc: Math.max(moveAcc, 98),
        wpGapToSecond,
        comment: mv.isMate
          ? `Skakmat! Mengakhiri permainan dengan presisi penuh.`
          : `Langkah terbaik (${evalStr}) sesuai rekomendasi analisis.`
      };
    }

    if (wpLoss <= 3.2) {
      return {
        classification: CLASSIFICATIONS.excellent,
        cpLoss,
        wpLoss,
        moveAcc,
        wpGapToSecond,
        comment: `Langkah sangat baik (${evalStr}) yang menjaga posisi tetap solid. Pilihan mesin: ${bestSan}.`
      };
    }

    if (wpLoss <= 6.8) {
      return {
        classification: CLASSIFICATIONS.good,
        cpLoss,
        wpLoss,
        moveAcc,
        wpGapToSecond,
        comment: `Langkah baik (${evalStr}). Alternatif terkuat adalah ${bestSan}.`
      };
    }

    if (wpLoss <= 11.5) {
      return {
        classification: CLASSIFICATIONS.inaccuracy,
        cpLoss,
        wpLoss,
        moveAcc,
        wpGapToSecond,
        comment: `Tidak akurat (-${dropStr} pion). Langkah yang lebih presisi adalah ${bestSan}.`
      };
    }

    // Terlewat (Miss ×): melewatkan peluang menang/taktik besar saat unggul, tanpa jatuh ke posisi kalah telak
    if (wpBest >= 74 && wpPlayed <= 60 && wpPlayed >= 32 && wpLoss >= 14) {
      return {
        classification: CLASSIFICATIONS.miss,
        cpLoss,
        wpLoss,
        moveAcc,
        wpGapToSecond,
        comment: `Terlewat! Melewatkan taktik/peluang kemenangan besar dengan ${bestSan}.`
      };
    }

    if (wpLoss <= 20.5) {
      return {
        classification: CLASSIFICATIONS.mistake,
        cpLoss,
        wpLoss,
        moveAcc,
        wpGapToSecond,
        comment: `Kesalahan (-${dropStr} pion). Pilihan yang lebih kuat adalah ${bestSan}.`
      };
    }

    return {
      classification: CLASSIFICATIONS.blunder,
      cpLoss,
      wpLoss,
      moveAcc,
      wpGapToSecond,
      comment: `Blunder (-${dropStr} pion, evaluasi ${evalStr}). Seharusnya memainkan ${bestSan}.`
    };
  }

  function calculateAccuracy(moveAccList) {
    if (!moveAccList.length) return 0;
    const avg = moveAccList.reduce((s, v) => s + v, 0) / moveAccList.length;
    return Math.max(10, Math.min(99.9, Number(avg.toFixed(1))));
  }

  function estimateGameRating(acc, pgnElo) {
    const base = pgnElo >= 300 && pgnElo <= 3000 ? pgnElo : 1100;
    const raw = pgnElo >= 300
      ? base + (acc - 68) * 16
      : acc * 21 - 450;
    return Math.max(400, Math.min(2800, Math.round(raw / 50) * 50));
  }

  function accuracyToPhaseGrade(accList) {
    if (!accList || !accList.length) return null;
    const avg = accList.reduce((s, v) => s + v, 0) / accList.length;
    if (avg >= 93) return CLASSIFICATIONS.best;
    if (avg >= 84) return CLASSIFICATIONS.excellent;
    if (avg >= 74) return CLASSIFICATIONS.good;
    if (avg >= 62) return CLASSIFICATIONS.inaccuracy;
    if (avg >= 48) return CLASSIFICATIONS.mistake;
    return CLASSIFICATIONS.blunder;
  }

  function computePhaseGrades(analyzedMoves) {
    const buckets = {
      w: { opening: [], tactics: [], strategy: [], endgame: [] },
      b: { opening: [], tactics: [], strategy: [], endgame: [] }
    };
    const total = analyzedMoves.length;

    analyzedMoves.forEach((m, idx) => {
      const side = m.color === "w" ? "w" : "b";
      const pieceCount = (m.fenBefore.split(" ")[0].match(/[pnbrqPNBRQ]/g) || []).length;
      const acc = typeof m.moveAcc === "number" ? m.moveAcc : 80;

      if (idx < 18) {
        buckets[side].opening.push(acc);
      }
      if (m.captured || m.isCheck || m.isMate || (m.wpGapToSecond || 0) >= 8 || (m.wpLoss || 0) >= 12) {
        buckets[side].tactics.push(acc);
      }
      if (idx >= 10 && pieceCount > 8) {
        buckets[side].strategy.push(acc);
      }
      if (pieceCount <= 10 || (total >= 36 && idx >= Math.floor(total * 0.72))) {
        buckets[side].endgame.push(acc);
      }
    });

    const finalize = (b) => ({
      opening: accuracyToPhaseGrade(b.opening),
      tactics: accuracyToPhaseGrade(b.tactics.length ? b.tactics : b.strategy),
      strategy: accuracyToPhaseGrade(b.strategy.length ? b.strategy : b.opening),
      endgame: accuracyToPhaseGrade(b.endgame)
    });

    return {
      white: finalize(buckets.w),
      black: finalize(buckets.b)
    };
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

    const whiteAccs = [];
    const blackAccs = [];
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
    const uciPrefix = [];
    let sliceStart = performance.now();
    for (let i = 0; i < total; i += 1) {
      const mv = parsed.moves[i];
      uciPrefix.push(mv.uci);
      const beforeRes = getEval(mv.fenBefore);
      const afterRes = getEval(mv.fenAfter);
      const verdict = classifyMove(mv, beforeRes, afterRes.evalWhite, uciPrefix);

      const k = verdict.classification.key;
      if (mv.color === "w") {
        whiteAccs.push(verdict.moveAcc);
        if (countsWhite[k] !== undefined) countsWhite[k] += 1;
      } else {
        blackAccs.push(verdict.moveAcc);
        if (countsBlack[k] !== undefined) countsBlack[k] += 1;
      }

      analyzedMoves.push({
        ...mv,
        cpBeforeWhite: beforeRes.evalWhite,
        cpAfterWhite: afterRes.evalWhite,
        bestMove: beforeRes.bestMove,
        classification: verdict.classification,
        cpLoss: verdict.cpLoss,
        wpLoss: verdict.wpLoss,
        moveAcc: verdict.moveAcc,
        wpGapToSecond: verdict.wpGapToSecond,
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

    const whiteAcc = calculateAccuracy(whiteAccs);
    const blackAcc = calculateAccuracy(blackAccs);
    const phaseGrades = computePhaseGrades(analyzedMoves);

    return {
      headers: parsed.headers,
      moves: analyzedMoves,
      whiteAccuracy: whiteAcc,
      blackAccuracy: blackAcc,
      whiteEstRating: estimateGameRating(whiteAcc, parsed.headers.whiteElo),
      blackEstRating: estimateGameRating(blackAcc, parsed.headers.blackElo),
      countsWhite,
      countsBlack,
      phaseGrades
    };
  }

  // =========================================================
  // RENDERING RINGKASAN, SPARKLINE & DAFTAR LANGKAH
  // =========================================================
  function formatSanWithGlyph(san, color) {
    const mapW = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘" };
    const mapB = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞" };
    const map = color === "w" ? mapW : mapB;
    if (san && map[san[0]]) {
      return `${map[san[0]]}${san.slice(1)}`;
    }
    return san;
  }

  function renderSparkline(result, onSelectMoveIdx) {
    const container = document.getElementById("review-sparkline");
    if (!container || !result.moves.length) return;

    const w = 280;
    const h = 58;
    const n = result.moves.length;
    const points = result.moves.map((m, idx) => {
      const x = n === 1 ? w / 2 : (idx / (n - 1)) * (w - 8) + 4;
      const wpWhite = cpToWinPct(m.cpAfterWhite);
      const y = h - 4 - (wpWhite / 100) * (h - 8);
      return { x, y, idx, color: m.classification.badgeBg, key: m.classification.key, san: m.san };
    });

    const pathD = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

    const areaWhiteD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${h} L ${points[0].x.toFixed(1)} ${h} Z`;

    const notableKeys = new Set(["brilliant", "great", "book", "mistake", "miss", "blunder"]);
    const dotsHtml = points
      .filter((p) => notableKeys.has(p.key))
      .map(
        (p) =>
          `<circle class="spark-dot" data-idx="${p.idx}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="${p.color}" stroke="#1c1a17" stroke-width="0.9" style="cursor:pointer"><title>${p.san}</title></circle>`
      )
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" class="sparkline-svg" aria-label="Grafik evaluasi langkah">
        <rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="#3a3733" />
        <path d="${areaWhiteD}" fill="#f0eee9" />
        <line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="rgba(130,130,130,0.45)" stroke-width="1" />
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

    // Render 4 baris penilaian fase (Pembukaan, Taktik, Strategi, Permainan Akhir)
    const renderPhaseCell = (id, clsObj) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (!clsObj) {
        el.innerHTML = "&#8212;";
        return;
      }
      el.innerHTML = `<span class="phase-badge-circle" title="${clsObj.label}" style="background:${clsObj.badgeBg};color:${clsObj.badgeFg};">${clsObj.symbol}</span>`;
    };
    const pg = result.phaseGrades || { white: {}, black: {} };
    ["opening", "tactics", "strategy", "endgame"].forEach((ph) => {
      renderPhaseCell(`phase-w-${ph}`, pg.white ? pg.white[ph] : null);
      renderPhaseCell(`phase-b-${ph}`, pg.black ? pg.black[ph] : null);
    });

    const summaryCoach = document.getElementById("review-summary-coach");
    if (summaryCoach) {
      const winner = result.whiteAccuracy >= result.blackAccuracy ? (result.headers?.white || "Putih") : (result.headers?.black || "Hitam");
      summaryCoach.textContent = (cw.brilliant || 0) + (cb.brilliant || 0) > 0
        ? `Luar biasa! Terdapat langkah brilian pada partai ini — ${winner} tampil sangat presisi.`
        : `Analisis selesai! ${winner} bermain lebih akurat dalam partai ini.`;
    }
    document.getElementById("panel-review")?.classList.add("has-analysis");
    if (window.matchMedia && window.matchMedia("(max-width: 720px)").matches) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const engBadge = document.getElementById("engine-badge");
    if (engBadge) engBadge.textContent = "Analisis Lokal";

    renderSparkline(result, onSelectMoveIdx);

    // Render 2-kolom daftar langkah bersih ala Chess.com (ikon bidak + sorotan langkah kunci)
    const listEl = document.getElementById("review-move-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    const highlightTextKeys = new Set(["brilliant", "great", "book", "inaccuracy", "mistake", "miss", "blunder"]);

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
        btn.title = `${m.san} — ${m.classification.label}`;
        const textColor = highlightTextKeys.has(m.classification.key) ? m.classification.badgeBg : "#eae6dd";
        btn.innerHTML = `
          <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;font-size:10px;font-weight:800;background:${m.classification.badgeBg};color:${m.classification.badgeFg};flex-shrink:0;" title="${m.classification.label}">${m.classification.symbol}</span>
          <strong style="color:${textColor};">${formatSanWithGlyph(m.san, m.color)}</strong>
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
