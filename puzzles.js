/**
 * vart studio — puzzles.js
 * Bank data teka-teki taktis (Pembukaan, Tengah Permainan, & Akhir Permainan hidup)
 * Konvensi: moves[0] adalah langkah pembuka lawan yang dijalankan otomatis,
 *            moves[1], moves[3], ... adalah langkah taktis yang ditebak pemain.
 * Mendukung impor eksternal JSON & CSV (termasuk format lichess_db_puzzle.csv).
 */
"use strict";

(function () {
  const THEME_LABELS = {
    fork: "Garpuan",
    pin: "Paku (Pin)",
    skewer: "Tusukan (Skewer)",
    deflection: "Pengalihan",
    discoveredAttack: "Serangan Tersembunyi",
    mateIn1: "Mat dalam 1",
    mateIn2: "Mat dalam 2",
    mateIn3: "Mat dalam 3",
    hangingPiece: "Menangkap Bidak",
    endgame: "Duel Endgame"
  };

  const PHASE_LABELS = {
    opening: "Pembukaan",
    middlegame: "Tengah Permainan",
    endgame: "Akhir Permainan"
  };

  const RAW_PUZZLES = [
    // --- PEMBUKAAN (OPENING) ---
    {
      id: "op01", rating: 860, phase: "opening", theme: "fork",
      fen: "r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
      moves: ["c3e4", "d7d5"]
    },
    {
      id: "op02", rating: 980, phase: "opening", theme: "fork",
      fen: "r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 5",
      moves: ["f6d5", "g5f7", "e8f7", "d1f3"]
    },
    {
      id: "op03", rating: 1080, phase: "opening", theme: "mateIn2",
      fen: "rn1qkbnr/ppp2ppp/3p4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 0 4",
      moves: ["g7g6", "f3e5", "g4d1", "c4f7", "e8e7", "c3d5"]
    },
    {
      id: "op04", rating: 1120, phase: "opening", theme: "fork",
      fen: "r1bqk2r/ppp2ppp/3p1n2/2b1p1B1/1nB1P3/3P1N2/PPP2PPP/R2QK2R w KQkq - 0 7",
      moves: ["d1e2", "b4c2", "e1d1", "c2a1"]
    },
    {
      id: "op05", rating: 1160, phase: "opening", theme: "hangingPiece",
      fen: "rnbqkbnr/pppp2pp/5p2/4N3/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 0 3",
      moves: ["f6e5", "d1h5", "g7g6", "h5e5", "d8e7", "e5h8"]
    },
    {
      id: "op06", rating: 1190, phase: "opening", theme: "mateIn1",
      fen: "r1bqkbnr/pp1npppp/2p5/8/3PN3/8/PPP1QPPP/R1B1KBNR b KQkq - 2 5",
      moves: ["g8f6", "e4d6"]
    },
    {
      id: "op07", rating: 1240, phase: "opening", theme: "pin",
      fen: "r3k2r/pppqbppp/2np4/8/2BP4/2N5/PPP2PPP/R1B1R1K1 b kq - 0 1",
      moves: ["h7h6", "c3d5", "e8g8", "d5e7", "d7e7", "e1e7"]
    },
    {
      id: "op08", rating: 1290, phase: "opening", theme: "discoveredAttack",
      fen: "rnbqkb1r/pppp1ppp/8/4N3/4n3/8/PPPPQPPP/RNB1KB1R b KQkq - 1 4",
      moves: ["e4f6", "e5c6", "f8e7", "c6d8"]
    },
    {
      id: "op09", rating: 1360, phase: "opening", theme: "pin",
      fen: "r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 6",
      moves: ["c3d5", "f6d5", "g5d8", "f8b4", "d1d2", "b4d2", "e1d2", "e8d8"]
    },
    {
      id: "op10", rating: 1480, phase: "opening", theme: "hangingPiece",
      fen: "rnbqkb1r/ppp2ppp/3p1n2/4p3/4P3/2P2N2/PP1P1PPP/R1BQKB1R b KQkq - 0 1",
      moves: ["f6e4", "d1a4", "c8d7", "a4e4"]
    },

    // --- TENGAH PERMAINAN (MIDDLEGAME) ---
    {
      id: "mg01", rating: 880, phase: "middlegame", theme: "mateIn1",
      fen: "6k1/5ppp/8/8/8/7P/Pr3PP1/3R2K1 b - - 0 1",
      moves: ["b2a2", "d1d8"]
    },
    {
      id: "mg02", rating: 920, phase: "middlegame", theme: "hangingPiece",
      fen: "r4rk1/pp2qppp/2p2n2/2bp4/8/P2PB3/1PP2PPP/1R1Q1RK1 b - - 0 1",
      moves: ["e7a3", "e3c5"]
    },
    {
      id: "mg03", rating: 960, phase: "middlegame", theme: "mateIn1",
      fen: "6k1/5ppp/8/8/8/3q4/5PPP/R5K1 w - - 0 1",
      moves: ["a1a7", "d3d1"]
    },
    {
      id: "mg04", rating: 1030, phase: "middlegame", theme: "fork",
      fen: "4kr2/3pbppp/N3P3/5q2/8/8/5PPP/6K1 b - - 0 1",
      moves: ["f5e6", "a6c7", "e8d8", "c7e6"]
    },
    {
      id: "mg05", rating: 1090, phase: "middlegame", theme: "mateIn1",
      fen: "6k1/1b3ppp/2q5/8/8/5N2/5PPP/3Q2K1 w - - 0 1",
      moves: ["f3e5", "c6g2"]
    },
    {
      id: "mg06", rating: 1170, phase: "middlegame", theme: "mateIn3",
      fen: "rnbq1rk1/pp3ppp/2p1p3/3pP3/3P4/2NB1N2/PPP2PPP/R1BQ1RK1 b - - 0 1",
      moves: ["b8d7", "d3h7", "g8h7", "f3g5", "h7g8", "d1h5"]
    },
    {
      id: "mg07", rating: 1280, phase: "middlegame", theme: "skewer",
      fen: "3r4/pb2kp1p/1q6/3p4/3P4/1P3N1R/P4PPP/3Q2K1 b - - 0 1",
      moves: ["e7f6", "h3h6", "f6e7", "h6b6"]
    },
    {
      id: "mg08", rating: 1320, phase: "middlegame", theme: "discoveredAttack",
      fen: "2r3rk/5p1p/8/8/5Pn1/8/PP5P/2Q3K1 w - - 0 1",
      moves: ["c1d1", "g4e3", "g1h1", "e3d1"]
    },
    {
      id: "mg09", rating: 1360, phase: "middlegame", theme: "fork",
      fen: "r2q1rk1/ppp2ppp/1b1p4/8/3P2n1/2N5/PPP3PP/R1BQ1R1K w - - 0 1",
      moves: ["f1e1", "g4f2", "h1g1", "f2d1"]
    },
    {
      id: "mg10", rating: 1390, phase: "middlegame", theme: "mateIn2",
      fen: "r6k/pp2Nppp/8/q7/8/3QR3/PP3PPP/6K1 b - - 0 1",
      moves: ["a8e8", "d3h7", "h8h7", "e3h3"]
    },
    {
      id: "mg11", rating: 1410, phase: "middlegame", theme: "pin",
      fen: "3rr1k1/pp3ppp/2p5/2q5/6n1/3PB3/PPP2PPP/3QR1K1 w - - 0 1",
      moves: ["e3g5", "g4f2", "g5e3", "f2d1"]
    },
    {
      id: "mg12", rating: 1430, phase: "middlegame", theme: "deflection",
      fen: "2r3k1/pp2qppp/2p5/5n2/1Q6/P7/1PP2PPP/3R2K1 b - - 0 1",
      moves: ["c8d8", "b4e7", "f5e7", "d1d8"]
    },
    {
      id: "mg13", rating: 1450, phase: "middlegame", theme: "deflection",
      fen: "3rr1k1/ppq2ppp/8/8/8/8/PPQ1BPPP/5K2 w - - 0 1",
      moves: ["c2d1", "e8e2", "f1e2", "d8d1"]
    },
    {
      id: "mg14", rating: 1470, phase: "middlegame", theme: "skewer",
      fen: "r2qrbk1/pp3p1p/2p5/3p4/8/5N2/P2Q1PPP/R4RK1 w - - 0 1",
      moves: ["d2d4", "f8g7", "d4e3", "g7a1"]
    },
    {
      id: "mg15", rating: 1500, phase: "middlegame", theme: "discoveredAttack",
      fen: "r2q1rk1/ppp2ppp/2n5/3P4/8/3B4/PPP2PPP/R2Q1RK1 b - - 0 1",
      moves: ["d8d5", "d3h7", "g8h7", "d1d5"]
    },
    {
      id: "mg16", rating: 1520, phase: "middlegame", theme: "deflection",
      fen: "2r3k1/pp3ppp/5q2/4Q3/3P4/2N5/PP3PPP/3R2K1 b - - 0 1",
      moves: ["c8d8", "e5f6", "g7f6", "d1d8"]
    },
    {
      id: "mg17", rating: 1560, phase: "middlegame", theme: "mateIn2",
      fen: "r4r1k/pp4pp/7N/8/8/1Q6/PP3PPP/3R2K1 b - - 0 1",
      moves: ["a8d8", "b3g8", "f8g8", "h6f7"]
    },
    {
      id: "mg18", rating: 1590, phase: "middlegame", theme: "deflection",
      fen: "3r2k1/bp2qppp/p7/8/8/8/PP3PPP/2RR1QK1 b - - 0 1",
      moves: ["a7c5", "c1c5", "e7c5", "d1d8", "c5f8", "d8f8"]
    },
    {
      id: "mg19", rating: 1640, phase: "middlegame", theme: "mateIn2",
      fen: "r5k1/ppq2p2/2p5/8/6N1/B5R1/PP3PPP/6K1 b - - 0 1",
      moves: ["c7f4", "g4f6", "g8h8", "g3g8"]
    },
    {
      id: "mg20", rating: 1670, phase: "middlegame", theme: "discoveredAttack",
      fen: "r4r1k/pp1q1p1p/2p5/8/3R4/6P1/PB3P1P/6K1 b - - 0 1",
      moves: ["d7f5", "d4f4", "h8g8", "f4f5"]
    },
    {
      id: "mg21", rating: 1700, phase: "middlegame", theme: "mateIn2",
      fen: "2kr3r/pp1n1ppp/2p1q3/8/5B2/5Q2/PPP2PPP/3R1BK1 b - - 0 1",
      moves: ["e6g4", "f3c6", "b7c6", "f1a6"]
    },
    {
      id: "mg22", rating: 1740, phase: "middlegame", theme: "mateIn3",
      fen: "4r1k1/pp3ppp/bq6/2b5/8/R1Q5/PP3PPP/5RK1 w - - 0 1",
      moves: ["b2b3", "c5f2", "f1f2", "e8e1", "f2f1", "e1f1"]
    },
    {
      id: "mg23", rating: 1780, phase: "middlegame", theme: "mateIn2",
      fen: "3r2k1/pb3ppp/8/8/7q/2N5/PPQ2PPP/3R1R1K w - - 0 1",
      moves: ["h2h3", "h4h3", "h1g1", "h3g2"]
    },
    {
      id: "mg24", rating: 1850, phase: "middlegame", theme: "fork",
      fen: "r4r1k/pp1q1ppp/2p5/8/4N3/8/PPPQ1PPP/5KR1 b - - 0 1",
      moves: ["h8g8", "e4f6", "g8h8", "f6d7"]
    },
    {
      id: "mg25", rating: 1920, phase: "middlegame", theme: "mateIn2",
      fen: "4k2r/p2n1ppp/2p1q3/6B1/8/1Q6/PP3PPP/2KR4 b k - 0 1",
      moves: ["e6g4", "b3b8", "d7b8", "d1d8"]
    },
    {
      id: "mg26", rating: 1960, phase: "middlegame", theme: "mateIn3",
      fen: "2rr2k1/pp1q1ppp/8/8/8/8/PPQR1PPP/3R2K1 b - - 0 1",
      moves: ["d7b5", "c2c8", "d8c8", "d2d8", "c8d8", "d1d8"]
    },
    {
      id: "mg27", rating: 1990, phase: "middlegame", theme: "mateIn2",
      fen: "3r2k1/pp3ppp/8/3q4/8/3Q1BPb/PPP2P1P/6K1 w - - 0 1",
      moves: ["d3c4", "d8d1", "f3d1", "d5g2"]
    },
    {
      id: "mg28", rating: 2050, phase: "middlegame", theme: "mateIn3",
      fen: "5rk1/pp3pp1/3q2P1/8/2Q5/8/PP1P1PP1/6KR b - - 0 1",
      moves: ["d6d2", "h1h8", "g8h8", "c4h4", "h8g8", "h4h7"]
    },
    {
      id: "mg29", rating: 2140, phase: "middlegame", theme: "mateIn3",
      fen: "rq3rk1/ppp2ppp/5n2/6B1/8/5R2/PPPQ1PPP/R5K1 b - - 0 1",
      moves: ["a8d8", "g5f6", "g7f6", "f3g3", "g8h8", "d2h6", "f8g8", "h6f6", "g8g7", "f6g7"]
    },

    // --- DUEL AKHIR PERMAINAN (LIVELY ENDGAME) ---
    {
      id: "eg01", rating: 1140, phase: "endgame", theme: "skewer",
      fen: "6r1/pp3k2/8/8/8/P7/1PB2PPP/6K1 b - - 0 1",
      moves: ["f7e6", "c2b3", "e6d6", "b3g8"]
    },
    {
      id: "eg02", rating: 1170, phase: "endgame", theme: "endgame",
      fen: "8/p4pkp/6p1/2n5/P7/RBP3P1/3r1PKP/8 w - - 0 1",
      moves: ["a3a7", "c5b3"]
    },
    {
      id: "eg03", rating: 1210, phase: "endgame", theme: "discoveredAttack",
      fen: "r6k/p4p1p/8/8/3R4/8/PB3PPP/6K1 b - - 0 1",
      moves: ["a8a6", "d4d6", "h8g8", "d6a6"]
    },
    {
      id: "eg04", rating: 1260, phase: "endgame", theme: "pin",
      fen: "2k5/ppp2ppp/3n4/8/4P3/8/5PPP/3R2K1 b - - 0 1",
      moves: ["c8d8", "e4e5", "d8e7", "e5d6"]
    },
    {
      id: "eg05", rating: 1550, phase: "endgame", theme: "deflection",
      fen: "1r6/RP6/6k1/7p/7P/8/5K2/8 b - - 0 1",
      moves: ["g6f6", "a7a8", "b8a8", "b7a8q"]
    },
    {
      id: "eg06", rating: 1690, phase: "endgame", theme: "pin",
      fen: "7k/p4r1p/1p6/4P3/2B2K2/8/P6P/8 b - - 0 1",
      moves: ["h8g8", "e5e6", "g8f8", "e6f7"]
    },
    {
      id: "eg07", rating: 1790, phase: "endgame", theme: "skewer",
      fen: "6Q1/pp5p/6k1/8/8/6PP/5P1K/q7 b - - 0 1",
      moves: ["g6f6", "g8h8", "f6g5", "h8a1"]
    },
    {
      id: "eg08", rating: 1840, phase: "endgame", theme: "fork",
      fen: "8/ppq1Ppkp/8/8/3r4/5P2/7P/4R2K b - - 0 1",
      moves: ["d4d2", "e7e8n", "g7h6", "e8c7"]
    }
  ];

  function countPiecesInFen(fen) {
    const placement = String(fen || "").split(" ")[0] || "";
    let count = 0;
    for (let i = 0; i < placement.length; i += 1) {
      if (/[pnbrqkPNBRQK]/.test(placement[i])) count += 1;
    }
    return count;
  }

  function getLengthCategory(moves) {
    if (!Array.isArray(moves)) return "short";
    const playerSteps = Math.floor(moves.length / 2);
    if (playerSteps <= 2) return "short";
    if (playerSteps <= 4) return "medium";
    return "long";
  }

  function getThemeLabel(theme) {
    if (!theme) return "Taktik";
    if (THEME_LABELS[theme]) return THEME_LABELS[theme];
    const tokens = String(theme).split(/[\s,|;]+/);
    for (const key of Object.keys(THEME_LABELS)) {
      if (tokens.includes(key)) return THEME_LABELS[key];
    }
    return theme;
  }

  function getPhaseLabel(phase) {
    return PHASE_LABELS[phase] || phase || "—";
  }

  function matchesThemeFilter(puzzleTheme, filterValue) {
    if (!filterValue || filterValue === "all") return true;
    const raw = String(puzzleTheme || "").toLowerCase();
    const target = filterValue.toLowerCase();
    if (raw === target) return true;
    if (target === "endgame") return raw.includes("endgame");
    return raw.split(/[\s,|;]+/).includes(target);
  }

  function isValidPuzzleSequence(puzzle) {
    if (!puzzle || !puzzle.fen || !Array.isArray(puzzle.moves) || puzzle.moves.length < 2) {
      return false;
    }
    if (typeof Chess === "undefined") return true;
    try {
      const testGame = new Chess(puzzle.fen);
      for (const uci of puzzle.moves) {
        if (!uci || uci.length < 4) return false;
        const mv = testGame.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci.slice(4, 5) : undefined
        });
        if (!mv) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function splitCsvRow(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i += 1; }
        else inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  /**
   * Mengimpor bank puzzle eksternal (JSON atau CSV termasuk format lichess_db_puzzle.csv).
   * Menyaring posisi sepi bidak (< 6 bidak) & panjang langkah tidak valid sebelum validasi Chess.js.
   */
  function importExternalPuzzles(text, filename, options = {}) {
    const minRating = options.minRating || 400;
    const maxRating = options.maxRating || 3200;
    const minPieces = options.minPieces || 6;
    const minUciMoves = options.minUciMoves || 2;

    const trimmed = String(text || "").trim();
    const isCsv = /\.csv$/i.test(filename || "") || (!trimmed.startsWith("[") && !trimmed.startsWith("{"));
    let rawItems = [];

    if (!isCsv) {
      const parsed = JSON.parse(trimmed);
      rawItems = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.puzzles) ? parsed.puzzles : []);
    } else {
      const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length === 0) return [];

      const headerCols = splitCsvRow(lines[0]).map((c) => c.toLowerCase());
      const hasHeader = headerCols.includes("fen") && headerCols.includes("moves");
      const startRow = hasHeader ? 1 : 0;

      for (let i = startRow; i < lines.length; i += 1) {
        const cols = splitCsvRow(lines[i]);
        if (hasHeader) {
          const obj = {};
          headerCols.forEach((h, idx) => { obj[h] = cols[idx] || ""; });
          rawItems.push({
            id: obj.id || obj.puzzleid || `ext_${i}`,
            fen: obj.fen,
            moves: String(obj.moves || "").split(/\s+/).filter(Boolean),
            rating: Number(obj.rating) || 1200,
            theme: obj.theme || obj.themes || "middlegame",
            phase: obj.phase || (String(obj.themes || "").includes("opening") ? "opening" : (String(obj.themes || "").includes("endgame") ? "endgame" : "middlegame"))
          });
        } else if (cols.length >= 3) {
          rawItems.push({
            id: cols[0],
            fen: cols[1],
            moves: cols[2].split(/\s+/).filter(Boolean),
            rating: Number(cols[3]) || 1200,
            phase: cols[4] || "middlegame",
            theme: cols[5] || "middlegame"
          });
        }
      }
    }

    return rawItems
      .map((item, idx) => ({
        id: String(item.id || `up_${idx + 1}`),
        fen: String(item.fen || "").trim(),
        moves: Array.isArray(item.moves) ? item.moves : String(item.moves || "").trim().split(/\s+/).filter(Boolean),
        rating: Number(item.rating) || 1200,
        theme: String(item.theme || item.themes || "middlegame"),
        phase: item.phase || "middlegame"
      }))
      .filter((p) =>
        p.rating >= minRating &&
        p.rating <= maxRating &&
        p.moves.length >= minUciMoves &&
        countPiecesInFen(p.fen) >= minPieces &&
        isValidPuzzleSequence(p)
      );
  }

  const BUILTIN_PUZZLES = RAW_PUZZLES.filter(isValidPuzzleSequence).map((p) => ({
    id: p.id,
    rating: p.rating,
    phase: p.phase,
    theme: p.theme,
    fen: p.fen,
    moves: p.moves
  }));

  const lichessPool = Array.isArray(window.LICHESS_PUZZLES)
    ? window.LICHESS_PUZZLES.filter(
        (p) => p && p.fen && Array.isArray(p.moves) && p.moves.length >= 2
      )
    : [];

  const PUZZLES = BUILTIN_PUZZLES.concat(lichessPool);

  window.PUZZLES = PUZZLES;
  window.PHASE_LABELS = PHASE_LABELS;
  window.THEME_LABELS = THEME_LABELS;
  window.getLengthCategory = getLengthCategory;
  window.getThemeLabel = getThemeLabel;
  window.getPhaseLabel = getPhaseLabel;
  window.matchesThemeFilter = matchesThemeFilter;
  window.importExternalPuzzles = importExternalPuzzles;

  window.VartPuzzleLib = {
    PUZZLES,
    PHASE_LABELS,
    THEME_LABELS,
    getLengthCategory,
    getThemeLabel,
    getPhaseLabel,
    matchesThemeFilter,
    importExternalPuzzles
  };
})();
