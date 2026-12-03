/**
 * vart studio — app.js
 * - Mode Teka-Teki: urutan taktik beruntun, petak asal kuning + bayangan, titik legal, & floating badge
 * - Mode Ulasan Game: lencana klasifikasi di sudut petak (!!, ?, ??, x), panah hijau langkah terbaik, & kartu ulasan
 */
(function () {
  "use strict";

  const BOARD_THEMES = (window.VartPieces && window.VartPieces.BOARD_THEMES) || {
    walnut: { label: "Kenari", light: "#c9a679", dark: "#7a5233" },
    green:  { label: "Hijau",  light: "#eeeed2", dark: "#769656" }
  };

  const PIECE_SETS = {
    wikipedia: "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/{piece}.png",
    cburnett:  "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/{piece}.png",
    merida:    "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/{piece}.png",
    fantasy:   "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/{piece}.png"
  };

  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9 };

  let settings = {
    pieceSet: "gioco",
    boardTheme: "walnut",
    displayTheme: "theme-dark"
  };
  let tempSettings = {};
  let reviewAutoplayTimer = null;
  let doubleStepMode = false;
  let userArrows = [];
  let userCircles = [];
  let rightDragStartSq = null;
  let rightDragPoints = [];
  let rightDragActive = false;

  function isMobileViewport() {
    return (
      (window.matchMedia && window.matchMedia("(max-width: 820px)").matches) ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
    );
  }

  let activeMode = "puzzles";
  let board = null;
  const puzzleGame = new Chess();

  // State Teka-Teki
  let currentPuzzle = null;
  let pMoveIndex = 0;
  let playerColor = "w";
  let puzzleState = "idle";
  let pSelectedSquare = null;
  let pPendingPromo = null;
  let recentPuzzleIds = [];
  let pTimers = [];
  let pStreakCount = 0;

  // State Ulasan Game & Mode Kalkulasi
  let reviewAnalysis = null;
  let reviewCursor = -1;
  let reviewOrientation = "white";
  let isAnalyzingReview = false;
  let calcMode = false;
  let calcGame = null;
  let calcSelectedSquare = null;

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function setDisabled(id, disabled) {
    const el = document.getElementById(id);
    if (el) el.disabled = Boolean(disabled);
  }

  function clearPTimers() {
    pTimers.forEach(clearTimeout);
    pTimers = [];
  }

  function scheduleP(fn, ms) {
    const id = setTimeout(fn, ms);
    pTimers.push(id);
    return id;
  }

  function getPieceUrl() {
    if (window.VartPieces && typeof window.VartPieces.createPieceThemeFn === "function") {
      return window.VartPieces.createPieceThemeFn(settings.pieceSet);
    }
    return PIECE_SETS[settings.pieceSet] || PIECE_SETS.wikipedia;
  }

  function applyBoardStyles(lightColor, darkColor, texLight, texDark) {
    let styleEl = document.getElementById("board-custom-style");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "board-custom-style";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      #board-area {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        padding: 12px 20px;
        box-sizing: border-box;
      }
      #board-frame {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        max-width: min(82vh, 740px);
      }
      #board-stage {
        position: relative;
        flex: 1 1 auto;
        aspect-ratio: 1 / 1;
      }
      #chessboard {
        width: 100% !important;
        height: 100% !important;
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55);
        border-radius: 6px;
        overflow: visible;
      }
      #chessboard .board-b72b1 {
        border: none !important;
        border-radius: 6px;
        overflow: visible !important;
      }
      #chessboard .white-1e1d7 {
        background-color: ${lightColor} !important;
        background-image: ${texLight || "none"} !important;
        background-size: cover !important;
        box-shadow: none;
      }
      #chessboard .black-3c85d {
        background-color: ${darkColor} !important;
        background-image: ${texDark || "none"} !important;
        background-size: cover !important;
        box-shadow: none;
      }
      #chessboard .piece-417db {
        filter: drop-shadow(0 4px 5px rgba(0, 0, 0, 0.38));
        transition: transform 0.12s ease, filter 0.12s ease;
      }
      ${(() => {
        const f = (window.VartPieces && typeof window.VartPieces.getPieceCssFilters === "function")
          ? window.VartPieces.getPieceCssFilters(settings.pieceSet)
          : { wFilter: "", bFilter: "" };
        const wF = f.wFilter ? `${f.wFilter} drop-shadow(0 4px 5px rgba(0, 0, 0, 0.38))` : "drop-shadow(0 4px 5px rgba(0, 0, 0, 0.38))";
        const bF = f.bFilter ? `${f.bFilter} drop-shadow(0 4px 5px rgba(0, 0, 0, 0.42))` : "drop-shadow(0 4px 5px rgba(0, 0, 0, 0.42))";
        return `
          #chessboard .piece-417db[data-piece^="w"] { filter: ${wF}; }
          #chessboard .piece-417db[data-piece^="b"] { filter: ${bF}; }
        `;
      })()}
      #board-stage.calc-mode #chessboard .white-1e1d7 {
        background-color: #f5f5f0 !important;
        background-image: none !important;
      }
      #board-stage.calc-mode #chessboard .black-3c85d {
        background-color: #d8d8d0 !important;
        background-image: none !important;
      }
      .best-move-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid rgba(255,255,255,0.1);
        font-size: 12px;
      }
      .btn-try-best {
        padding: 4px 9px;
        border-radius: 6px;
        border: 1px solid rgba(129, 182, 76, 0.6);
        background: rgba(129, 182, 76, 0.16);
        color: #c5e3a4;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .btn-try-best:hover {
        background: rgba(129, 182, 76, 0.3);
      }
      #chessboard .square-55d63 {
        position: relative;
      }
      #chessboard .sq-origin-yellow {
        box-shadow: inset 0 0 0 9999px rgba(246, 246, 105, 0.62) !important;
      }
      #chessboard .sq-origin-yellow::before {
        content: "";
        position: absolute;
        inset: 14%;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.05) 75%, transparent 100%);
        filter: blur(2px);
        pointer-events: none;
        z-index: 2;
      }
      body .piece-417db.dragging,
      #chessboard .piece-417db:active {
        filter: drop-shadow(0 12px 14px rgba(0, 0, 0, 0.48)) !important;
        transform: scale(1.08);
        z-index: 999 !important;
      }
      #chessboard .sq-last-move {
        box-shadow: inset 0 0 0 9999px rgba(246, 224, 94, 0.52) !important;
      }
      #chessboard .sq-double-prev-red {
        box-shadow: inset 0 0 0 9999px rgba(224, 72, 68, 0.56) !important;
      }
      #chessboard .sq-hint {
        box-shadow: inset 0 0 0 9999px rgba(86, 164, 196, 0.55) !important;
      }
      #chessboard .sq-error {
        box-shadow: inset 0 0 0 9999px rgba(220, 68, 68, 0.55) !important;
      }
      #chessboard .sq-legal-dot::after {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        width: 30%;
        height: 30%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: rgba(15, 15, 15, 0.26);
        pointer-events: none;
        z-index: 6;
      }
      #chessboard .sq-legal-capture::after {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        width: 84%;
        height: 84%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        border: 5px solid rgba(15, 15, 15, 0.26);
        background: transparent;
        box-sizing: border-box;
        pointer-events: none;
        z-index: 6;
      }
      /* Lencana klasifikasi di sudut petak (Mode Ulasan Game ala Chess.com) */
      .vart-sq-badge {
        position: absolute;
        top: -7px;
        right: -7px;
        min-width: 26px;
        height: 26px;
        padding: 0 6px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 900;
        line-height: 26px;
        text-align: center;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.55);
        border: 2px solid rgba(255, 255, 255, 0.88);
        pointer-events: none;
        z-index: 30;
      }
      /* Overlay SVG panah rekomendasi langkah terbaik & panah klik kanan pengguna */
      #vart-arrow-overlay,
      #vart-user-arrow-overlay {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 22;
      }
      #vart-user-arrow-overlay {
        z-index: 24;
      }
      #review-double-step-btn.active {
        background: rgba(129, 182, 76, 0.25);
        border-color: #81b64c;
        color: #d9f5b8;
      }
      /* Floating badge mode Teka-Teki */
      #vart-tactic-badge {
        position: absolute;
        top: 14px;
        left: 14px;
        z-index: 40;
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 3px;
        padding: 7px 12px;
        border-radius: 10px;
        background: rgba(24, 24, 22, 0.92);
        border: 1px solid rgba(255, 214, 70, 0.45);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
        color: #fff;
        pointer-events: none;
        opacity: 0;
        transform: translateY(-6px) scale(0.96);
        transition: opacity 0.18s ease, transform 0.18s ease;
      }
      #vart-tactic-badge.show {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      #vart-tactic-badge .badge-sub {
        font-size: 11px;
        font-weight: 700;
        color: #ffd646;
      }
      #vart-tactic-badge .badge-main {
        font-size: 20px;
        font-weight: 800;
        line-height: 1.05;
        color: #ffbe1a;
      }
      #board-nav {
        display: flex;
        gap: 8px;
        margin-top: 10px;
        flex-wrap: wrap;
        justify-content: center;
      }
      #board-status {
        margin-top: 10px;
      }
      .review-move-list {
        display: flex;
        flex-direction: column;
        gap: 0;
        min-height: 240px;
        max-height: 380px;
        overflow-y: auto;
        overflow-x: hidden;
      }
      .review-pair-row {
        display: grid;
        grid-template-columns: 32px 1fr 1fr;
        align-items: center;
        padding: 2px 4px;
        border-radius: 4px;
      }
      .review-pair-row:nth-child(even) {
        background: rgba(255, 255, 255, 0.045);
      }
      .review-pair-num {
        font-size: 11.5px;
        color: #9e9b94;
        font-family: 'JetBrains Mono', monospace;
        text-align: right;
        padding-right: 8px;
      }
      .review-move-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 8px;
        border: none;
        border-radius: 4px;
        background: transparent;
        color: #eae6dd;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
      }
      .review-move-item:hover {
        background: rgba(255, 255, 255, 0.08);
      }
      .review-move-item.active {
        background: rgba(129, 182, 76, 0.28);
        color: #ffffff;
        outline: none;
      }
    `;
  }

  // -------------------------------------------------------------------------
  // OVERLAY PANAH & LENCANA KLASIFIKASI (MODE REVIEW)
  // -------------------------------------------------------------------------
  function ensureArrowOverlay() {
    const stage = document.getElementById("board-stage");
    if (!stage) return null;
    let svg = document.getElementById("vart-arrow-overlay");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("id", "vart-arrow-overlay");
      svg.setAttribute("viewBox", "0 0 800 800");
      stage.appendChild(svg);
    }
    return svg;
  }

  function clearReviewOverlays() {
    document.querySelectorAll(".vart-sq-badge").forEach((el) => el.remove());
    if (window.$) {
      $("#chessboard .square-55d63").css("background-image", "");
    }
    const svg = document.getElementById("vart-arrow-overlay");
    if (svg) svg.innerHTML = "";
  }

  function squareToCenter(sq, orientation) {
    const file = sq.charCodeAt(0) - 97; // 0..7 (a..h)
    const rank = parseInt(sq[1], 10) - 1; // 0..7 (1..8)
    const col = orientation === "black" ? 7 - file : file;
    const row = orientation === "black" ? rank : 7 - rank;
    return {
      x: col * 100 + 50,
      y: row * 100 + 50
    };
  }

  function ensureUserArrowOverlay() {
    const stage = document.getElementById("board-stage");
    if (!stage) return null;
    let svg = document.getElementById("vart-user-arrow-overlay");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("id", "vart-user-arrow-overlay");
      svg.setAttribute("viewBox", "0 0 800 800");
      svg.setAttribute("preserveAspectRatio", "none");
      stage.appendChild(svg);
    }
    const cb = document.getElementById("chessboard");
    if (cb && cb.offsetWidth > 0 && cb.offsetHeight > 0) {
      svg.style.left = `${cb.offsetLeft}px`;
      svg.style.top = `${cb.offsetTop}px`;
      svg.style.width = `${cb.offsetWidth}px`;
      svg.style.height = `${cb.offsetHeight}px`;
      svg.style.right = "auto";
      svg.style.bottom = "auto";
    }
    return svg;
  }

  function getActiveBoardOrientation() {
    if (activeMode === "review") return reviewOrientation;
    if (activeMode === "trainer" && window.trainerState) {
      return window.trainerState.playerColor === "b" ? "black" : "white";
    }
    if (activeMode === "openings" && window.openingPracticeState) {
      return window.openingPracticeState.playerSide === "b" ? "black" : "white";
    }
    return playerColor === "w" ? "white" : "black";
  }

  function buildArrowSvgMarkup(fromSq, toSq, orientation, strokeColor, fillColor) {
    const p1 = squareToCenter(fromSq, orientation);
    const p2 = squareToCenter(toSq, orientation);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    if (len < 10) return "";

    const ux = dx / len;
    const uy = dy / len;
    const startX = p1.x + ux * 22;
    const startY = p1.y + uy * 22;
    const tipX = p2.x - ux * 16;
    const tipY = p2.y - uy * 16;
    const headLen = 34;
    const headWidth = 24;

    const baseX = tipX - ux * headLen;
    const baseY = tipY - uy * headLen;
    const perpX = -uy;
    const perpY = ux;

    const leftX = baseX + perpX * headWidth;
    const leftY = baseY + perpY * headWidth;
    const rightX = baseX - perpX * headWidth;
    const rightY = baseY - perpY * headWidth;

    return `
      <line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}"
            x2="${baseX.toFixed(1)}" y2="${baseY.toFixed(1)}"
            stroke="${strokeColor}" stroke-width="18" stroke-linecap="round" />
      <polygon points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}"
               fill="${fillColor}" />
    `;
  }

  function getBoardPointAtClient(clientX, clientY, orientation) {
    const boardEl = document.getElementById("chessboard");
    if (!boardEl) return null;
    const rect = boardEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const rx = Math.max(0, Math.min(800, ((clientX - rect.left) / rect.width) * 800));
    const ry = Math.max(0, Math.min(800, ((clientY - rect.top) / rect.height) * 800));
    return orientation === "black"
      ? { x: 800 - rx, y: 800 - ry }
      : { x: rx, y: ry };
  }

  function rdpSimplifyPoints(pts, epsilon) {
    if (pts.length <= 2) return pts;
    const first = pts[0];
    const last = pts[pts.length - 1];
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const len = Math.hypot(dx, dy) || 1;
    let maxDist = 0;
    let idx = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = Math.abs(dy * pts[i].x - dx * pts[i].y + last.x * first.y - last.y * first.x) / len;
      if (d > maxDist) {
        maxDist = d;
        idx = i;
      }
    }
    if (maxDist > epsilon) {
      const left = rdpSimplifyPoints(pts.slice(0, idx + 1), epsilon);
      const right = rdpSimplifyPoints(pts.slice(idx), epsilon);
      return left.slice(0, -1).concat(right);
    }
    return [first, last];
  }

  function simplifySquaresPath(rawSquares) {
    const dedup = [];
    rawSquares.forEach((sq) => {
      if (sq && dedup[dedup.length - 1] !== sq) dedup.push(sq);
    });
    if (dedup.length <= 2) return dedup;

    const start = dedup[0];
    const end = dedup[dedup.length - 1];
    const f1 = start.charCodeAt(0) - 97;
    const r1 = parseInt(start[1], 10);
    const f2 = end.charCodeAt(0) - 97;
    const r2 = parseInt(end[1], 10);
    const df = f2 - f1;
    const dr = r2 - r1;

    // Langkah Kuda (L-shape): otomatis tekuk 90° rapi seperti Chess.com
    if ((Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1)) {
      const cornerA = Math.abs(dr) === 2
        ? String.fromCharCode(97 + f1) + r2
        : String.fromCharCode(97 + f2) + r1;
      const cornerB = Math.abs(dr) === 2
        ? String.fromCharCode(97 + f2) + r1
        : String.fromCharCode(97 + f1) + r2;
      const usedCorner = dedup.includes(cornerB) && !dedup.includes(cornerA) ? cornerB : cornerA;
      return [start, usedCorner, end];
    }

    const pts = dedup.map((sq, i) => ({ sq, ...squareToCenter(sq, "white"), i }));
    const simplified = rdpSimplifyPoints(pts, 55);
    return simplified.map((p) => p.sq);
  }

  function buildCleanCalculationArrowMarkup(squares, orientation, color = "#ffa800", opacity = 0.8) {
    const clean = simplifySquaresPath(squares);
    if (!clean || clean.length < 2) return "";
    const pts = clean.map((sq) => squareToCenter(sq, orientation));

    // Geser titik awal 20px ke arah segmen pertama agar rapi di pusat bidak
    const p0 = pts[0];
    const p1 = pts[1];
    const d0x = p1.x - p0.x;
    const d0y = p1.y - p0.y;
    const l0 = Math.hypot(d0x, d0y) || 1;
    const startPt = {
      x: p0.x + (d0x / l0) * 20,
      y: p0.y + (d0y / l0) * 20
    };

    // Ujung panah & pangkal segitiga kepala panah
    const last = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const tdx = last.x - prev.x;
    const tdy = last.y - prev.y;
    const tlen = Math.hypot(tdx, tdy) || 1;
    const ux = tdx / tlen;
    const uy = tdy / tlen;

    const tipX = last.x - ux * 12;
    const tipY = last.y - uy * 12;
    const headLen = 34;
    const headWidth = 25;
    const baseX = tipX - ux * headLen;
    const baseY = tipY - uy * headLen;
    const perpX = -uy;
    const perpY = ux;
    const leftX = baseX + perpX * headWidth;
    const leftY = baseY + perpY * headWidth;
    const rightX = baseX - perpX * headWidth;
    const rightY = baseY - perpY * headWidth;

    let d = `M ${startPt.x.toFixed(1)} ${startPt.y.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
    }
    d += ` L ${baseX.toFixed(1)} ${baseY.toFixed(1)}`;

    return `
      <g opacity="${opacity}">
        <path d="${d}" fill="none" stroke="${color}" stroke-width="19" stroke-linecap="butt" stroke-linejoin="round" />
        <polygon points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}"
                 fill="${color}" />
      </g>
    `;
  }

  function renderUserArrows(isPreview = false) {
    const svg = ensureUserArrowOverlay();
    if (!svg) return;
    const orient = getActiveBoardOrientation();
    let html = "";

    userCircles.forEach((sq) => {
      const c = squareToCenter(sq, orient);
      html += `<circle cx="${c.x}" cy="${c.y}" r="42" fill="none" stroke="#ffa800" stroke-width="7" opacity="0.8" />`;
    });

    userArrows.forEach((a) => {
      html += buildCleanCalculationArrowMarkup(a.squares, orient, "#ffa800", 0.8);
    });

    if (isPreview && rightDragActive && rightDragPoints.length >= 2) {
      html += buildCleanCalculationArrowMarkup(rightDragPoints, orient, "#ffa800", 0.8);
    }

    svg.innerHTML = html;
  }

  function clearUserArrows() {
    userArrows = [];
    userCircles = [];
    rightDragStartSq = null;
    rightDragPoints = [];
    rightDragActive = false;
    const svg = document.getElementById("vart-user-arrow-overlay");
    if (svg) svg.innerHTML = "";
  }

  function getSquareAtClientPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    const sqEl = el && el.closest ? el.closest(".square-55d63") : null;
    if (sqEl && sqEl.dataset && sqEl.dataset.square) return sqEl.dataset.square;

    const boardEl = document.getElementById("chessboard");
    if (!boardEl) return null;
    const rect = boardEl.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
    const col = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
    const row = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
    const orient = getActiveBoardOrientation();
    const file = orient === "black" ? 7 - col : col;
    const rank = orient === "black" ? row + 1 : 8 - row;
    return String.fromCharCode(97 + file) + rank;
  }

  function drawBestMoveArrow(fromSq, toSq, orientation) {
    const svg = ensureArrowOverlay();
    if (!svg || !fromSq || !toSq || fromSq === toSq) return;
    svg.innerHTML = buildArrowSvgMarkup(fromSq, toSq, orientation, "rgba(129, 182, 76, 0.88)", "rgba(129, 182, 76, 0.94)");
  }

  function renderMoveSquareBadge(toSq, classification) {
    if (!window.$ || !toSq || !classification) return;
    const sqEl = document.querySelector(`#chessboard .square-${toSq}`);
    if (!sqEl) return;

    const badge = document.createElement("span");
    badge.className = "vart-sq-badge";
    badge.style.backgroundColor = classification.badgeBg;
    badge.style.color = classification.badgeFg;
    badge.textContent = classification.symbol;
    sqEl.appendChild(badge);
  }

  function ensureTacticBadge() {
    const stage = document.getElementById("board-stage");
    if (!stage) return null;
    let badge = document.getElementById("vart-tactic-badge");
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "vart-tactic-badge";
      badge.innerHTML = `<span class="badge-sub"></span><span class="badge-main"></span>`;
      stage.appendChild(badge);
    }
    return badge;
  }

  function hideTacticBadge() {
    const badge = document.getElementById("vart-tactic-badge");
    if (badge) badge.classList.remove("show");
  }

  function showTacticBadge(subText, mainText, durationMs = 1350) {
    if (activeMode !== "puzzles") return;
    const badge = ensureTacticBadge();
    if (!badge) return;
    const subEl = badge.querySelector(".badge-sub");
    const mainEl = badge.querySelector(".badge-main");
    if (subEl) subEl.textContent = subText || "";
    if (mainEl) mainEl.textContent = mainText || "";
    badge.classList.add("show");
    scheduleP(() => {
      badge.classList.remove("show");
    }, durationMs);
  }

  function ensureBoard(fen, orient, animate = false) {
    const el = document.getElementById("chessboard");
    if (!el || typeof Chessboard === "undefined") return null;

    const targetFen = fen || puzzleGame.fen() || "start";
    const targetOrient = orient || (playerColor === "w" ? "white" : "black");

    if (!board) {
      board = Chessboard("chessboard", {
        draggable: !isMobileViewport(),
        position: targetFen,
        orientation: targetOrient,
        pieceTheme: getPieceUrl(),
        onDragStart: onPuzzleDragStart,
        onDrop: onPuzzleDrop,
        onSnapEnd: onPuzzleSnapEnd,
        moveSpeed: 150,
        snapbackSpeed: 120,
        snapSpeed: 60
      });
    } else {
      board.orientation(targetOrient);
      board.position(targetFen, animate);
    }

    ensureTacticBadge();
    ensureArrowOverlay();
    ensureUserArrowOverlay();
    if (typeof board.resize === "function") {
      board.resize();
    }
    return board;
  }

  function rebuildBoard() {
    if (!board) return;
    const currentFen =
      activeMode === "review" && reviewAnalysis
        ? getReviewFenAt(reviewCursor)
        : puzzleGame.fen();
    const orient =
      activeMode === "review"
        ? reviewOrientation
        : playerColor === "w" ? "white" : "black";

    board.destroy();
    board = null;
    ensureBoard(currentFen, orient, false);
    if (activeMode === "review" && reviewAnalysis) {
      goToReviewMove(reviewCursor);
    }
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem("vartStudioSettings") || "{}");
      settings.pieceSet = saved.pieceSet || "gioco";
      settings.boardTheme = saved.boardTheme || "walnut";
      settings.displayTheme = saved.displayTheme || "theme-dark";
    } catch (_) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem("vartStudioSettings", JSON.stringify(settings));
    } catch (_) {}
  }

  function applySettings() {
    document.body.className = document.body.className.replace(/\btheme-\S+/g, "").trim();
    const clsTheme = settings.displayTheme.startsWith("theme-")
      ? settings.displayTheme
      : "theme-" + settings.displayTheme;
    document.body.classList.add(clsTheme);

    const bt = BOARD_THEMES[settings.boardTheme] || BOARD_THEMES.green;
    document.documentElement.style.setProperty("--board-light", bt.light);
    document.documentElement.style.setProperty("--board-dark", bt.dark);
    applyBoardStyles(bt.light, bt.dark, bt.textureLight, bt.textureDark);
    rebuildBoard();
  }

  function setStatus(msg, type = "info") {
    const statusWrap = document.getElementById("board-status");
    if (statusWrap) statusWrap.className = "status-" + type;
    setText("status-text", msg);
  }

  function updateEvalBar(cpWhite) {
    const fill = document.getElementById("eval-fill");
    const topLbl = document.getElementById("eval-label-top");
    if (!fill || !topLbl) return;
    const clamped = Math.max(-1000, Math.min(1000, cpWhite || 0));
    const pct = Math.round(50 + (clamped / 1000) * 45);
    fill.style.height = `${pct}%`;
    fill.style.setProperty("--eval-pct", `${pct}%`);
    const pawns = (cpWhite || 0) / 100;
    topLbl.textContent = `${pawns >= 0 ? "+" : ""}${pawns.toFixed(1)}`;
  }

  // -------------------------------------------------------------------------
  // MODE REVIEW (ULASAN GAME) & MODE KALKULASI
  // -------------------------------------------------------------------------
  function enterCalcMode(customFen, bestMoveToPlay) {
    if (activeMode !== "review") return;
    const baseFen = customFen || getReviewFenAt(reviewCursor);
    calcMode = true;
    calcSelectedSquare = null;
    calcGame = new Chess(baseFen === "start" ? undefined : baseFen);

    document.getElementById("board-stage")?.classList.add("calc-mode");
    document.getElementById("calc-exit-btn")?.classList.remove("hidden");
    document.getElementById("calc-toggle-panel")?.classList.add("hidden");
    document.getElementById("calc-toggle-nav")?.classList.add("active");

    clearAllHighlights();
    clearReviewOverlays();

    if (bestMoveToPlay && bestMoveToPlay.from && bestMoveToPlay.to) {
      const mv = calcGame.move({
        from: bestMoveToPlay.from,
        to: bestMoveToPlay.to,
        promotion: "q"
      });
      if (mv) {
        ensureBoard(calcGame.fen(), reviewOrientation, true);
        highlightLastMove(mv.from, mv.to);
        if (window.VartSound) window.VartSound.playForMove(mv);
        setStatus(`Mode Kalkulasi: mencoba langkah terbaik ${mv.san}. Seret/klik bidak untuk eksplorasi.`, "info");
        return;
      }
    }

    ensureBoard(calcGame.fen(), reviewOrientation, false);
    setStatus("Mode Kalkulasi aktif — jalankan variasi langkah secara bebas.", "info");
  }

  function exitCalcMode(restoreReviewPosition = true) {
    if (!calcMode) return;
    calcMode = false;
    calcGame = null;
    calcSelectedSquare = null;
    document.getElementById("board-stage")?.classList.remove("calc-mode");
    document.getElementById("calc-exit-btn")?.classList.add("hidden");
    document.getElementById("calc-toggle-panel")?.classList.remove("hidden");
    document.getElementById("calc-toggle-nav")?.classList.remove("active");
    clearAllHighlights();

    if (restoreReviewPosition && activeMode === "review") {
      if (reviewAnalysis) {
        goToReviewMove(reviewCursor);
      } else {
        ensureBoard("start", reviewOrientation, false);
        setStatus("Keluar dari Mode Kalkulasi.", "info");
      }
    }
  }

  function previewBestMoveOnBoard(item) {
    if (!item || !item.fenBefore || !item.bestMove) return;
    if (calcMode) exitCalcMode(false);
    const tmp = new Chess(item.fenBefore);
    const mv = tmp.move({
      from: item.bestMove.from,
      to: item.bestMove.to,
      promotion: item.bestMove.promotion || "q"
    });
    if (!mv) return;
    clearAllHighlights();
    clearReviewOverlays();
    ensureBoard(tmp.fen(), reviewOrientation, true);
    highlightLastMove(mv.from, mv.to);
    drawBestMoveArrow(mv.from, mv.to, reviewOrientation);
    if (window.VartSound) window.VartSound.playForMove(mv);
    setStatus(`Pratinjau Langkah Terbaik: ${mv.san} (geser bidak jika ingin eksplorasi di Mode Kalkulasi).`, "info");
  }

  function getReviewFenAt(idx) {
    if (!reviewAnalysis || !Array.isArray(reviewAnalysis.moves) || !reviewAnalysis.moves.length) {
      return "start";
    }
    if (idx < 0) return reviewAnalysis.moves[0].fenBefore;
    const safeIdx = Math.min(idx, reviewAnalysis.moves.length - 1);
    return reviewAnalysis.moves[safeIdx].fenAfter;
  }

  function stopReviewAutoplay() {
    if (reviewAutoplayTimer) {
      clearInterval(reviewAutoplayTimer);
      reviewAutoplayTimer = null;
    }
    const btn = document.getElementById("review-autoplay-btn");
    if (btn) btn.innerHTML = "&#9654; Putar";
  }

  function highlightDoubleStepRed(prevItem, curItem) {
    if (!window.$ || !prevItem) return;
    [prevItem.from, prevItem.to].forEach((sq) => {
      if (!sq) return;
      if (curItem && (sq === curItem.from || sq === curItem.to)) return;
      $(`#chessboard .square-${sq}`).addClass("sq-double-prev-red");
    });
  }

  function stepReviewMoves(delta) {
    if (!reviewAnalysis || !Array.isArray(reviewAnalysis.moves) || !reviewAnalysis.moves.length) return;
    const steps = Math.abs(delta);
    const dir = delta >= 0 ? 1 : -1;
    goToReviewMove(reviewCursor + dir);
    if (steps >= 2) {
      const firstIdx = reviewCursor;
      setTimeout(() => {
        if (!reviewAnalysis || calcMode) return;
        const nextIdx = reviewCursor + dir;
        if (nextIdx >= -1 && nextIdx <= reviewAnalysis.moves.length - 1) {
          goToReviewMove(nextIdx);
          if (dir > 0 && firstIdx >= 0 && reviewCursor > 0) {
            highlightDoubleStepRed(reviewAnalysis.moves[firstIdx], reviewAnalysis.moves[reviewCursor]);
          } else if (dir < 0 && reviewCursor >= 1) {
            highlightDoubleStepRed(reviewAnalysis.moves[reviewCursor - 1], reviewAnalysis.moves[reviewCursor]);
          }
        }
      }, 220);
    }
  }

  function toggleReviewAutoplay() {
    if (!reviewAnalysis || !reviewAnalysis.moves.length) return;
    if (reviewAutoplayTimer) {
      stopReviewAutoplay();
      return;
    }
    showReviewStepsView();
    if (reviewCursor >= reviewAnalysis.moves.length - 1) {
      goToReviewMove(-1);
    }
    const btn = document.getElementById("review-autoplay-btn");
    if (btn) btn.innerHTML = "&#10074;&#10074; Jeda";
    reviewAutoplayTimer = setInterval(() => {
      if (!reviewAnalysis || reviewCursor >= reviewAnalysis.moves.length - 1) {
        stopReviewAutoplay();
        return;
      }
      stepReviewMoves(doubleStepMode ? 2 : 1);
    }, doubleStepMode ? 1150 : 900);
  }

  function goToReviewMove(idx) {
    if (!reviewAnalysis || !Array.isArray(reviewAnalysis.moves) || !reviewAnalysis.moves.length) {
      return;
    }
    if (calcMode) exitCalcMode(false);

    const maxIdx = reviewAnalysis.moves.length - 1;
    reviewCursor = Math.max(-1, Math.min(maxIdx, idx));

    const fen = getReviewFenAt(reviewCursor);
    ensureBoard(fen, reviewOrientation, true);
    clearAllHighlights();
    clearReviewOverlays();

    const listEl = document.getElementById("review-move-list");
    if (listEl) {
      listEl.querySelectorAll(".review-move-item").forEach((el, i) => {
        el.classList.toggle("active", i === reviewCursor);
        if (i === reviewCursor) {
          el.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      });
    }

    const coachDetail = document.getElementById("review-coach-detail");

    if (reviewCursor >= 0) {
      const item = reviewAnalysis.moves[reviewCursor];
      if (window.VartSound) window.VartSound.playForMove(item);
      if (item.classification && item.classification.sqTint && window.$) {
        $(`#chessboard .square-${item.from}, #chessboard .square-${item.to}`).css(
          "box-shadow",
          `inset 0 0 0 9999px ${item.classification.sqTint}`
        );
      } else {
        highlightLastMove(item.from, item.to);
      }
      renderMoveSquareBadge(item.to, item.classification);
      updateEvalBar(item.cpAfterWhite);

      // Tampilkan panah hijau SVG rekomendasi langkah terbaik di setiap langkah
      if (item.bestMove && item.bestMove.from && item.bestMove.to) {
        drawBestMoveArrow(item.bestMove.from, item.bestMove.to, reviewOrientation);
      }

      const pawns = (item.cpAfterWhite / 100).toFixed(2);
      const evalBadge = `${item.cpAfterWhite >= 0 ? "+" : ""}${pawns}`;
      const bestSanText = item.bestMove ? item.bestMove.san : item.san;

      if (coachDetail) {
        coachDetail.style.borderLeftColor = item.classification.badgeBg;
        coachDetail.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;color:${item.classification.badgeBg};">
              ${item.classification.symbol} ${item.san} — ${item.classification.label}
            </span>
            <span style="font-size:11px;padding:1px 6px;border-radius:4px;background:rgba(0,0,0,0.1);font-weight:700;">
              ${item.isMate ? "#" : evalBadge}
            </span>
          </div>
          <div>${item.comment}</div>
          <div class="best-move-row" style="border-top-color:rgba(0,0,0,0.1);">
            <span>&#127919; Langkah Terbaik: <strong style="color:#4b7a1f;">${bestSanText}</strong></span>
            ${item.bestMove ? `<button type="button" class="btn-try-best" style="color:#2d4f10;border-color:#81b64c;" id="try-best-move-btn">Lihat &amp; Coba</button>` : ""}
          </div>
        `;
        const tryBtn = document.getElementById("try-best-move-btn");
        if (tryBtn && item.bestMove) {
          tryBtn.addEventListener("click", () => {
            previewBestMoveOnBoard(item);
          });
        }
      }

      const sideLabel = item.color === "w" ? "Putih" : "Hitam";
      setStatus(
        `Langkah ${item.moveNumber}. ${sideLabel} memainkan ${item.san} (${item.classification.label})`,
        ["mistake", "blunder", "miss"].includes(item.classification.key) ? "error" : "info"
      );
    } else {
      updateEvalBar(0);
      if (coachDetail) {
        coachDetail.style.borderLeftColor = "#81b64c";
        coachDetail.textContent = "Posisi awal partai — gunakan tombol navigasi atau klik daftar langkah.";
      }
      setStatus("Posisi awal partai — gunakan tombol navigasi atau klik daftar langkah.", "info");
    }
  }

  async function runReviewAnalysis() {
    if (isAnalyzingReview) return;
    if (typeof window.analyzeGamePgn !== "function" || typeof window.renderReviewSummary !== "function") {
      setStatus("Modul review.js belum termuat.", "error");
      return;
    }

    const textarea = document.getElementById("pgn-textarea");
    const pgnText = (textarea && textarea.value || "").trim();
    if (!pgnText) {
      setStatus("Tempelkan PGN terlebih dahulu atau klik 'Muat Contoh'.", "error");
      return;
    }

    isAnalyzingReview = true;
    setDisabled("analyze-btn", true);
    setDisabled("load-sample-btn", true);

    const track = document.getElementById("analysis-progress-track");
    const bar = document.getElementById("analysis-progress");
    if (track) track.style.display = "block";
    if (bar) bar.style.width = "0%";

    setStatus("Menganalisis partai PGN...", "info");

    try {
      const result = await window.analyzeGamePgn(pgnText, {
        onProgress(pct, done, total) {
          if (bar) bar.style.width = `${pct}%`;
          setStatus(`Menganalisis langkah ${done}/${total} (${pct}%)...`, "info");
        }
      });

      reviewAnalysis = result;
      window.renderReviewSummary(result, (moveIdx) => {
        showReviewStepsView();
        goToReviewMove(moveIdx);
      });

      document.getElementById("review-toggle-steps-btn")?.classList.remove("hidden");
      goToReviewMove(0);
      setStatus(
        `Analisis selesai (${result.moves.length} langkah) — Putih ${result.whiteAccuracy}% | Hitam ${result.blackAccuracy}%`,
        "success"
      );
    } catch (err) {
      setStatus(`Gagal menganalisis PGN: ${err.message || err}`, "error");
    } finally {
      isAnalyzingReview = false;
      setDisabled("analyze-btn", false);
      setDisabled("load-sample-btn", false);
    }
  }

  function switchMode(mode) {
    activeMode = mode;
    document.body.dataset.activeMode = mode;
    if (mode !== "trainer") {
      clearTrainerKingBadges();
      hideTrainerGameOverModal();
    }
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
    document.querySelectorAll(".mode-panel").forEach((panel) => {
      panel.classList.toggle("hidden", panel.id !== `panel-${mode}`);
    });

    const boardNav = document.getElementById("board-nav");
    const evalBar = document.getElementById("eval-bar");
    document.getElementById("board-status")?.classList.remove("hidden");

    if (mode === "puzzles") {
      exitCalcMode(false);
      clearPTimers();
      clearReviewOverlays();
      if (boardNav) boardNav.classList.add("hidden");
      if (evalBar) evalBar.classList.add("hidden");
      setTimeout(() => {
        if (!currentPuzzle) {
          loadPuzzle(pickNextPuzzle());
        } else {
          ensureBoard(puzzleGame.fen(), playerColor === "w" ? "white" : "black", false);
        }
      }, 40);
    } else if (mode === "review") {
      clearPTimers();
      clearSelection();
      hideTacticBadge();
      if (boardNav) boardNav.classList.remove("hidden");
      if (evalBar) evalBar.classList.remove("hidden");

      const fen = calcMode && calcGame
        ? calcGame.fen()
        : (reviewAnalysis ? getReviewFenAt(reviewCursor) : "start");
      setTimeout(() => {
        ensureBoard(fen, reviewOrientation, false);
        if (reviewAnalysis && !calcMode) goToReviewMove(reviewCursor);
      }, 40);

      if (!reviewAnalysis && !calcMode) {
        updateEvalBar(0);
        setStatus("Mode Ulasan Game: klik 'Muat Contoh' lalu 'Analisis' (atau tempel PGN Anda).", "info");
      }
    } else if (mode === "trainer") {
      exitCalcMode(false);
      clearPTimers();
      clearSelection();
      hideTacticBadge();
      clearReviewOverlays();
      if (boardNav) boardNav.classList.add("hidden");
      if (evalBar) evalBar.classList.add("hidden");
      if (window.trainerState) {
        window.trainerState.onEngineStatus = updateTrainerEngineBadge;
      }
      if (typeof window.preloadTrainerEngine === "function") {
        window.preloadTrainerEngine();
      }

      setTimeout(() => {
        if (window.trainerState && window.trainerState.isActive && window.trainerState.game) {
          const orient = window.trainerState.playerColor === "w" ? "white" : "black";
          ensureBoard(window.trainerState.game.fen(), orient, false);
          window.trainerState.board = board;
          setStatus(window.getTrainerStatus ? window.getTrainerStatus() : "Permainan melawan pelatih aktif.", "info");
        } else {
          ensureBoard("start", "white", false);
          setStatus("Mode Lawan Pelatih: pilih sisi & rating Elo, lalu klik Mulai.", "info");
        }
      }, 40);
    } else if (mode === "openings") {
      exitCalcMode(false);
      clearPTimers();
      clearSelection();
      hideTacticBadge();
      clearReviewOverlays();
      if (boardNav) boardNav.classList.add("hidden");
      if (evalBar) evalBar.classList.add("hidden");
      renderOpeningTreeList();

      setTimeout(() => {
        if (window.openingPracticeState && window.openingPracticeState.isActive && window.openingPracticeState.practiceGame) {
          ensureBoard(window.openingPracticeState.practiceGame.fen(), "white", false);
          window.openingPracticeState.practiceBoard = board;
        } else {
          ensureBoard("start", "white", false);
        }
      }, 40);
      setStatus("Mode Belajar Opening: pilih pembukaan di sebelah kanan untuk melihat teori atau berlatih.", "info");
    } else {
      exitCalcMode(false);
      clearPTimers();
      hideTacticBadge();
      clearReviewOverlays();
      if (boardNav) boardNav.classList.add("hidden");
      if (evalBar) evalBar.classList.add("hidden");
    }
  }

  // -------------------------------------------------------------------------
  // MODE PUZZLES (TEKA-TEKI)
  // -------------------------------------------------------------------------
  function getPuzzlePool() {
    return Array.isArray(window.PUZZLES) ? window.PUZZLES : [];
  }

  function getFilteredPuzzles() {
    const diff = document.getElementById("filter-difficulty")?.value || "all";
    const theme = document.getElementById("filter-theme")?.value || "all";
    const length = document.getElementById("filter-length")?.value || "all";

    return getPuzzlePool().filter((p) => {
      let diffOk = true;
      if (diff === "easy") diffOk = p.rating <= 1200;
      else if (diff === "medium") diffOk = p.rating > 1200 && p.rating < 1800;
      else if (diff === "hard") diffOk = p.rating >= 1800;

      const themeOk = typeof window.matchesThemeFilter === "function"
        ? window.matchesThemeFilter(p.theme || p.phase, theme)
        : true;

      const lengthOk = length === "all" || (typeof window.getLengthCategory === "function"
        ? window.getLengthCategory(p.moves) === length
        : true);

      return diffOk && themeOk && lengthOk;
    });
  }

  function pickNextPuzzle() {
    const pool = getFilteredPuzzles();
    if (!pool.length) return null;

    const fresh = pool.filter((p) => !recentPuzzleIds.includes(p.id));
    const candidates = fresh.length ? fresh : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    recentPuzzleIds.push(chosen.id);
    if (recentPuzzleIds.length > 10) recentPuzzleIds = recentPuzzleIds.slice(-10);
    return chosen;
  }

  function updateProgressUI() {
    const bar = document.getElementById("puzzle-progress");
    if (!currentPuzzle) {
      setText("puzzle-progress-label", "—");
      if (bar) bar.style.width = "0%";
      return;
    }
    const totalSteps = Math.max(1, currentPuzzle.moves.length);
    const pct = puzzleState === "solved"
      ? 100
      : Math.min(90, Math.round((pMoveIndex / totalSteps) * 100));
    setText("puzzle-progress-label", puzzleState === "solved" ? "Terjawab" : "Teka-Teki");
    if (bar) bar.style.width = `${pct}%`;
  }

  function appendMoveChip(san, isPlayer) {
    const box = document.getElementById("puzzle-move-history");
    if (!box) return;
    const chip = document.createElement("span");
    chip.className = "move-chip" + (isPlayer ? " player-move" : "");
    chip.textContent = san;
    box.appendChild(chip);
  }

  function clearMoveIndicators() {
    if (!window.$) return;
    $("#chessboard .square-55d63").removeClass(
      "sq-origin-yellow sq-legal-dot sq-legal-capture sq-hint sq-error"
    );
  }

  function clearAllHighlights() {
    if (!window.$) return;
    $("#chessboard .square-55d63")
      .removeClass("sq-origin-yellow sq-legal-dot sq-legal-capture sq-hint sq-error sq-last-move sq-double-prev-red")
      .css("box-shadow", "");
  }

  function highlightLastMove(from, to) {
    if (!window.$) return;
    $("#chessboard .square-55d63").removeClass("sq-last-move");
    $(`#chessboard .square-${from}, #chessboard .square-${to}`).addClass("sq-last-move");
  }

  function flashError(from, to) {
    if (!window.$) return;
    const sqs = $(`#chessboard .square-${from}, #chessboard .square-${to}`);
    sqs.addClass("sq-error");
    scheduleP(() => sqs.removeClass("sq-error"), 450);
  }

  function clearSelection() {
    pSelectedSquare = null;
    clearMoveIndicators();
  }

  function showOriginAndTargets(sq, gameInst) {
    clearMoveIndicators();
    const g = gameInst || puzzleGame;
    if (!window.$ || !sq || !g) return;

    const legalMoves = g.moves({ square: sq, verbose: true });
    $(`#chessboard .square-${sq}`).addClass("sq-origin-yellow");
    if (!legalMoves.length) return;

    legalMoves.forEach((m) => {
      const targetPiece = g.get(m.to);
      if (targetPiece || m.flags.includes("e")) {
        $(`#chessboard .square-${m.to}`).addClass("sq-legal-capture");
      } else {
        $(`#chessboard .square-${m.to}`).addClass("sq-legal-dot");
      }
    });
  }

  function selectSquare(sq) {
    pSelectedSquare = sq;
    showOriginAndTargets(sq);
  }

  function openPromoModal(from, to) {
    pPendingPromo = { from, to };
    document.getElementById("promotion-modal")?.classList.remove("hidden");
  }

  function closePromoModal() {
    pPendingPromo = null;
    document.getElementById("promotion-modal")?.classList.add("hidden");
  }

  function execUci(uci, isPlayer) {
    if (!uci) return null;
    const mv = puzzleGame.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci.slice(4, 5) : undefined
    });
    if (!mv) return null;
    ensureBoard(puzzleGame.fen(), playerColor === "w" ? "white" : "black", false);
    highlightLastMove(mv.from, mv.to);
    appendMoveChip(mv.san, isPlayer);
    if (window.VartSound) window.VartSound.playForMove(mv);
    return mv;
  }

  function handleSolved() {
    puzzleState = "solved";
    if (window.VartSound) window.VartSound.playWin();
    clearSelection();
    updateProgressUI();
    showTacticBadge(
      pStreakCount >= 2 ? `Berturut-turut ${pStreakCount}` : "Tuntas",
      "+6"
    );
    setStatus("Terjawab! Rangkaian langkah tepat.", "success");
    setDisabled("next-puzzle-btn", false);
    setDisabled("hint-btn", true);
  }

  function handlePlayerMove(source, target, promo, isDrag = false) {
    if (puzzleState !== "playing" || puzzleGame.turn() !== playerColor) return "invalid";

    const legal = puzzleGame.moves({ square: source, verbose: true }).filter((m) => m.to === target);
    if (!legal.length) return "invalid";

    const isPromo = legal.some((m) => m.flags.includes("p"));
    if (isPromo && !promo) {
      openPromoModal(source, target);
      return "pending_promotion";
    }

    const mv = puzzleGame.move({
      from: source,
      to: target,
      promotion: isPromo ? promo : undefined
    });
    if (!mv) return "invalid";

    const playedUci = mv.from + mv.to + (mv.promotion || "");
    const expectedUci = currentPuzzle.moves[pMoveIndex];

    if (playedUci !== expectedUci) {
      puzzleGame.undo();
      pStreakCount = 0;
      clearSelection();
      flashError(source, target);
      if (window.VartSound) window.VartSound.playWrong();
      setStatus("Itu bukan langkah terbaik — coba lagi!", "error");
      return "invalid";
    }

    pStreakCount++;
    clearSelection();
    highlightLastMove(mv.from, mv.to);
    appendMoveChip(mv.san, true);
    if (window.VartSound) window.VartSound.playForMove(mv);
    if (!isDrag) {
      ensureBoard(puzzleGame.fen(), playerColor === "w" ? "white" : "black", false);
    }
    pMoveIndex++;
    updateProgressUI();

    const capturedVal = mv.captured ? (PIECE_VALUES[mv.captured] || 1) : 0;
    const isEndState = puzzleGame.in_checkmate() || pMoveIndex >= currentPuzzle.moves.length;

    if (!isEndState) {
      const subLabel = pStreakCount >= 2
        ? `Berturut-turut ${pStreakCount}`
        : (puzzleGame.in_check() ? "Skak" : "Bagus");
      const mainLabel = capturedVal > 0 ? `+${capturedVal}` : `+${Math.min(5, pStreakCount + 2)}`;
      showTacticBadge(subLabel, mainLabel, 1100);
    }

    if (isEndState) {
      handleSolved();
      return "valid";
    }

    puzzleState = "animating";
    setStatus("Lawan merespons...", "info");
    scheduleP(() => {
      const oppMove = execUci(currentPuzzle.moves[pMoveIndex], false);
      if (oppMove) {
        pMoveIndex++;
      }
      updateProgressUI();

      if (puzzleGame.game_over() || pMoveIndex >= currentPuzzle.moves.length) {
        handleSolved();
      } else {
        puzzleState = "playing";
        const tn = playerColor === "w" ? "Putih" : "Hitam";
        setStatus(`Giliran ${tn} — lanjutkan kombinasi!`, "info");
      }
    }, 340);

    return "valid";
  }

  function loadPuzzle(puzzle) {
    clearPTimers();
    closePromoModal();
    clearAllHighlights();
    clearReviewOverlays();
    hideTacticBadge();
    pSelectedSquare = null;
    pStreakCount = 0;

    if (!puzzle) {
      currentPuzzle = null;
      puzzleState = "idle";
      ensureBoard("start", "white", false);
      setStatus("Tidak ada puzzle untuk filter ini.", "error");
      return;
    }

    currentPuzzle = puzzle;
    pMoveIndex = 0;
    puzzleState = "animating";

    puzzleGame.load(puzzle.fen);
    const oppTurn = puzzleGame.turn();
    playerColor = oppTurn === "w" ? "b" : "w";

    ensureBoard(puzzleGame.fen(), playerColor === "w" ? "white" : "black", false);

    setText("puzzle-id-badge", `#${puzzle.id}`);
    setText("puzzle-phase-badge", typeof getPhaseLabel === "function" ? getPhaseLabel(puzzle.phase) : puzzle.phase);
    setText("puzzle-turn", playerColor === "w" ? "Putih" : "Hitam");
    setText("puzzle-rating", puzzle.rating);
    setText("puzzle-theme", "—");

    const hist = document.getElementById("puzzle-move-history");
    if (hist) hist.innerHTML = "";

    setDisabled("next-puzzle-btn", true);
    setDisabled("hint-btn", true);
    updateProgressUI();
    setStatus("Memulai posisi...", "info");

    scheduleP(() => {
      const firstMove = execUci(puzzle.moves[0], false);
      pMoveIndex = firstMove ? 1 : 0;
      puzzleState = "playing";
      setDisabled("hint-btn", false);
      updateProgressUI();
      const tn = playerColor === "w" ? "Putih" : "Hitam";
      setStatus(`Giliran ${tn} — temukan langkah terbaik!`, "info");
    }, 340);
  }

  let trainerSelectedSquare = null;
  let openingSelectedId = null;
  let openingSelectedSquare = null;

  function setCatCoachMood(mood, pillText) {
    const avatar = document.getElementById("cat-coach-avatar");
    const pill = document.getElementById("cat-coach-mood-pill");
    if (avatar) {
      avatar.classList.remove("mood-idle", "mood-thinking", "mood-alert", "mood-celebrate");
      avatar.classList.add(`mood-${mood || "idle"}`);
    }
    if (pill && pillText) {
      pill.textContent = pillText;
    }
  }

  function updateTrainerCoachUI() {
    if (!window.trainerState) return;
    const g = window.trainerState.game;

    // Sorot kuning kotak asal (yang ditinggalkan) & tujuan langkah terakhir (termasuk langkah musuh)
    if (g) {
      const hist = g.history({ verbose: true });
      if (hist.length > 0) {
        const lastMv = hist[hist.length - 1];
        highlightLastMove(lastMv.from, lastMv.to);
      }
    }

    // Perbarui ekspresi/animasi Kucing Pelatih
    if (window.trainerState.gameOver) {
      const won = g && g.in_checkmate() && g.turn() !== window.trainerState.playerColor;
      setCatCoachMood(won ? "celebrate" : "alert", won ? "Menang! 🐾" : "Selesai");
    } else if (g && g.in_check()) {
      setCatCoachMood("alert", "Skak!");
    } else if (window.trainerState.isThinking) {
      setCatCoachMood("thinking", "Berpikir…");
    } else if (window.trainerState.isActive) {
      setCatCoachMood("idle", "Fokus");
    } else {
      setCatCoachMood("idle", "Siap");
    }

    const notesEl = document.getElementById("coach-notes");
    if (notesEl) {
      const tip = window.trainerState.lastCoachFeedback
        || (typeof window.getPhaseCoachTip === "function" ? window.getPhaseCoachTip() : "");
      if (tip) notesEl.innerHTML = `<p>${tip}</p>`;
    }
    if (typeof window.getTrainerStatus === "function") {
      const st = window.getTrainerStatus();
      setStatus(st, window.trainerState.gameOver ? "success" : "info");
    }

    const startBtn = document.getElementById("trainer-start-btn");
    if (startBtn) {
      const running = !!(window.trainerState.isActive && !window.trainerState.gameOver);
      startBtn.disabled = running;
      startBtn.classList.toggle("trainer-btn-active-muted", running);
      startBtn.innerHTML = running ? "Sedang Berjalan" : "&#9654; Mulai";
    }
  }

  function clearTrainerKingBadges() {
    document.querySelectorAll("#chessboard .vart-sq-checkmate, #chessboard .vart-sq-winner, #chessboard .vart-sq-draw")
      .forEach((el) => el.classList.remove("vart-sq-checkmate", "vart-sq-winner", "vart-sq-draw"));
    document.querySelectorAll("#chessboard .vart-king-pill").forEach((el) => el.remove());
  }

  function hideTrainerGameOverModal() {
    document.getElementById("trainer-gameover-modal")?.classList.add("hidden");
    document.getElementById("trainer-go-cat-avatar")?.classList.remove("cat-talking");
    if (window.VartSound && typeof window.VartSound.stopNarration === "function") {
      window.VartSound.stopNarration();
    }
  }

  function findKingSquare(game, color) {
    if (!game) return null;
    const b = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (p && p.type === "k" && p.color === color) {
          return String.fromCharCode(97 + c) + (8 - r);
        }
      }
    }
    return null;
  }

  function renderTrainerKingBadges(result) {
    clearTrainerKingBadges();
    const g = window.trainerState && window.trainerState.game;
    if (!g) return;
    const wkSq = findKingSquare(g, "w");
    const bkSq = findKingSquare(g, "b");

    const addPill = (sq, sqCls, pillCls, label) => {
      if (!sq) return;
      const el = document.querySelector(`#chessboard .square-${sq}`);
      if (!el) return;
      el.classList.add(sqCls);
      const pill = document.createElement("span");
      pill.className = `vart-king-pill ${pillCls}`;
      pill.textContent = label;
      el.appendChild(pill);
    };

    if (result === "draw") {
      addPill(wkSq, "vart-sq-draw", "draw", "Seri");
      addPill(bkSq, "vart-sq-draw", "draw", "Seri");
      return;
    }

    const winnerColor = result === "white" ? "w" : "b";
    const loserColor = winnerColor === "w" ? "b" : "w";
    const winSq = winnerColor === "w" ? wkSq : bkSq;
    const loseSq = loserColor === "w" ? wkSq : bkSq;
    const loseLabel = g.in_checkmate() ? "Skakmat" : "Menyerah";

    addPill(loseSq, "vart-sq-checkmate", "checkmate", loseLabel);
    addPill(winSq, "vart-sq-winner", "winner", "Pemenang");
  }

  function computeQuickTrainerStats(game, pColor) {
    let good = 0;
    let best = 0;
    let great = 0;
    let totalPlayerMoves = 0;
    let accSum = 0;

    try {
      const history = game.history({ verbose: true });
      const sim = new Chess();
      const evalFn = typeof window.fallbackEvaluatePosition === "function"
        ? window.fallbackEvaluatePosition
        : null;

      history.forEach((mv) => {
        const beforeCp = evalFn ? evalFn(sim) : 0;
        sim.move(mv);
        if (mv.color === pColor) {
          totalPlayerMoves++;
          const afterCp = evalFn ? evalFn(sim) : 0;
          const sign = pColor === "w" ? 1 : -1;
          const gain = (afterCp - beforeCp) * sign;

          if (sim.in_checkmate() || gain >= 120) {
            best++;
            accSum += 99;
          } else if (gain >= 20 || sim.in_check() || mv.captured) {
            great++;
            accSum += 93;
          } else if (gain >= -45) {
            good++;
            accSum += 85;
          } else if (gain >= -120) {
            accSum += 66;
          } else {
            accSum += 35;
          }
        }
      });
    } catch (_) {}

    const accuracy = totalPlayerMoves > 0 ? Math.min(99.9, Math.max(40, accSum / totalPlayerMoves)).toFixed(1) : "90.0";
    return { good, best, great, accuracy, totalPlayerMoves };
  }

  function showTrainerGameOverModal(result) {
    if (!window.trainerState || !window.trainerState.game) return;
    const g = window.trainerState.game;
    const pColor = window.trainerState.playerColor || "w";
    const playerSideStr = pColor === "w" ? "white" : "black";
    const playerWon = result === playerSideStr;
    const isDraw = result === "draw";

    renderTrainerKingBadges(result);

    const trophyEl = document.getElementById("trainer-go-trophy");
    const titleEl = document.getElementById("trainer-go-title");
    const subEl = document.getElementById("trainer-go-subtitle");
    const coachEl = document.getElementById("trainer-go-coach-msg");
    const accEl = document.getElementById("trainer-go-accuracy");

    if (trophyEl) trophyEl.textContent = playerWon ? "🏆" : isDraw ? "🤝" : "⚔️";
    if (titleEl) {
      titleEl.textContent = playerWon ? "Anda menang!" : isDraw ? "Permainan Seri!" : "Anda kalah";
    }
    if (subEl) {
      if (g.in_checkmate()) subEl.textContent = "Dengan Skakmat";
      else if (g.in_stalemate()) subEl.textContent = "Dengan Pat (Stalemate)";
      else if (isDraw) subEl.textContent = "Dengan Remis";
      else subEl.textContent = playerWon ? "Lawan Menyerah" : "Dengan Menyerah";
    }
    const coachMsg = playerWon
      ? "Selamat! Anda telah menuntaskan permainan dengan langkah kunci yang tajam. Mari kita tinjau kembali permainan dan lihat langkah terbaik Anda."
      : isDraw
      ? "Permainan berakhir seimbang. Mari buka ulasan permainan untuk melihat di mana peluang kemenangan sempat terbuka."
      : "Pertarungan yang bagus, jangan menyerah. Mari bedah permainan di ulasan permainan untuk menemukan momen balik dan langkah terbaik Anda.";

    if (coachEl) {
      coachEl.textContent = coachMsg;
    }

    const stats = computeQuickTrainerStats(g, pColor);
    setText("tgo-stat-good", stats.good);
    setText("tgo-stat-best", stats.best);
    setText("tgo-stat-great", stats.great);
    if (accEl) {
      accEl.textContent = `Akurasi Estimasi Anda: ${stats.accuracy}% (${stats.totalPlayerMoves} langkah)`;
    }

    document.getElementById("trainer-gameover-modal")?.classList.remove("hidden");
    if (window.VartSound) {
      if (playerWon) window.VartSound.playWin();
      else if (!isDraw) window.VartSound.playLose();

      const spokenLead = playerWon
        ? (g.in_checkmate() ? "Anda menang dengan skakmat! " : "Anda menang! ")
        : isDraw
        ? "Permainan berakhir seri. "
        : (g.in_checkmate() ? "Anda kalah dengan skakmat. " : "Permainan selesai. ");

      const catAv = document.getElementById("trainer-go-cat-avatar");
      setTimeout(() => {
        if (document.getElementById("trainer-gameover-modal")?.classList.contains("hidden")) return;
        window.VartSound.speakNarration(
          spokenLead + coachMsg,
          () => catAv?.classList.add("cat-talking"),
          () => catAv?.classList.remove("cat-talking")
        );
      }, 480);
    }
  }

  function updateTrainerEngineBadge(status, name) {
    const badge = document.getElementById("trainer-engine-badge");
    if (!badge) return;
    badge.classList.remove("engine-verified", "engine-loading");
    if (status === "stockfish") {
      badge.textContent = "⚡ Stockfish Aktif";
      badge.title = `Engine terverifikasi: ${name || "Stockfish UCI"} (Web Worker)`;
      badge.classList.add("engine-verified");
    } else if (status === "loading") {
      badge.textContent = "Memuat Stockfish…";
      badge.title = "Menghubungkan ke mesin catur Stockfish (Web Worker)...";
      badge.classList.add("engine-loading");
    } else if (status === "fallback") {
      badge.textContent = "Mode Lokal";
      badge.title = "Stockfish CDN tidak terjangkau; memakai mesin lokal cepat";
    } else {
      badge.textContent = "Stockfish";
    }
  }

  function startTrainerSession() {
    if (typeof window.initTrainer !== "function") return;
    clearTrainerKingBadges();
    hideTrainerGameOverModal();
    if (window.VartSound) window.VartSound.playGameStart();

    let side = "white";
    document.querySelectorAll("[name='trainer-side']").forEach((r) => {
      if (r.checked) side = r.value;
    });
    if (side === "random") side = Math.random() < 0.5 ? "white" : "black";
    const playerSide = side === "black" ? "b" : "w";
    const level = parseInt(document.getElementById("trainer-level")?.value || "5", 10);

    ensureBoard("start", side, false);
    trainerSelectedSquare = null;
    if (window.trainerState) {
      window.trainerState.onEngineStatus = updateTrainerEngineBadge;
    }
    window.initTrainer(board, playerSide, level, () => {
      updateTrainerCoachUI();
    });
    if (window.trainerState) {
      window.trainerState.onUpdate = () => {
        updateTrainerCoachUI();
      };
      window.trainerState.onGameOver = (result) => {
        updateTrainerCoachUI();
        setTimeout(() => showTrainerGameOverModal(result), 260);
      if (window.trainerState.engineStatus && window.trainerState.engineStatus !== "idle") {
        updateTrainerEngineBadge(window.trainerState.engineStatus, window.trainerState.engineName);
      }
      };
    }
    updateTrainerCoachUI();
  }

  let openingSearchQuery = "";
  let openingCategoryFilter = "all";
  const openingThumbCache = new Map();

  function buildMiniOpeningThumbSvg(op) {
    if (openingThumbCache.has(op.id)) return openingThumbCache.get(op.id);
    const sim = new Chess();
    if (Array.isArray(op.moves)) {
      const lim = Math.min(op.moves.length, 8);
      for (let i = 0; i < lim; i++) {
        const uci = op.moves[i];
        sim.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : undefined });
      }
    }
    const grid = sim.board();
    const GLYPHS = {
      wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
      bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟"
    };
    let rects = "";
    let pieces = "";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const light = (r + c) % 2 === 0;
        rects += `<rect x="${c * 10}" y="${r * 10}" width="10" height="10" fill="${light ? "#d8ba92" : "#8b5c34"}"/>`;
        const p = grid[r][c];
        if (p) {
          const g = GLYPHS[p.color + p.type] || "";
          const fill = p.color === "w" ? "#ffffff" : "#181614";
          const stroke = p.color === "w" ? "#1e1c18" : "none";
          pieces += `<text x="${c * 10 + 5}" y="${r * 10 + 8.3}" text-anchor="middle" font-size="8.6" fill="${fill}" stroke="${stroke}" stroke-width="0.35" font-family="serif">${g}</text>`;
        }
      }
    }
    const svg = `<svg class="op-thumb-svg" viewBox="0 0 80 80" aria-hidden="true">${rects}${pieces}</svg>`;
    openingThumbCache.set(op.id, svg);
    return svg;
  }

  function renderOpeningTreeList() {
    const treeEl = document.getElementById("opening-tree");
    if (!treeEl || typeof window.flattenOpenings !== "function") return;
    const all = window.flattenOpenings();
    const q = (openingSearchQuery || "").trim().toLowerCase();
    const filtered = all.filter((op) => {
      if (openingCategoryFilter !== "all" && op.category !== openingCategoryFilter) return false;
      if (!q) return true;
      return (
        (op.name || "").toLowerCase().includes(q) ||
        (op.eco || "").toLowerCase().includes(q) ||
        (op.description || "").toLowerCase().includes(q) ||
        (op.sanLine || "").toLowerCase().includes(q)
      );
    });

    setText("opening-course-count", `${filtered.length} Kursus`);
    treeEl.innerHTML = "";

    if (!filtered.length) {
      treeEl.innerHTML = `<div style="font-size:12px;color:#9e9a90;text-align:center;padding:16px 8px;">Tidak ada kursus opening yang cocok.</div>`;
      return;
    }

    filtered.forEach((op) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "op-course-card" + (op.id === openingSelectedId ? " active" : "");
      card.dataset.opening = op.id;
      card.innerHTML = `
        <div class="op-thumb-wrap">
          ${buildMiniOpeningThumbSvg(op)}
          <span class="op-thumb-play"></span>
        </div>
        <div class="op-course-body">
          <div class="op-course-title">Pelajari ${op.name}</div>
          <div class="op-course-desc">${op.description || ""}</div>
          <div class="op-course-meta">
            <span class="op-course-eco">${op.eco || "ECO"}</span>
          </div>
        </div>
      `;
      card.addEventListener("click", () => selectOpeningDetail(op.id));
      treeEl.appendChild(card);
    });
  }

  let currentOpeningObj = null;
  let openingStepList = [];
  let openingStepIdx = -1;
  let openingAutoTimer = null;

  function stopOpeningAutoplay() {
    if (openingAutoTimer) {
      clearInterval(openingAutoTimer);
      openingAutoTimer = null;
    }
    const playBtn = document.getElementById("op-step-play");
    if (playBtn) {
      playBtn.classList.remove("playing");
      playBtn.innerHTML = "&#9654; Putar";
    }
  }

  function explainOpeningMove(mv, idx, op) {
    if (!mv) {
      return `<strong>${op.name}:</strong> Posisi awal. Klik <strong>▶ Putar</strong> atau <strong>▶</strong> untuk melihat setiap langkah dibedah satu per satu!`;
    }
    const side = mv.color === "w" ? "Putih" : "Hitam";
    const moveNum = Math.floor(idx / 2) + 1;
    const prefix = `<strong>${moveNum}${mv.color === "w" ? "." : "..."} ${mv.san}</strong> (${side}): `;

    if (mv.san === "O-O" || mv.san === "O-O-O") {
      return prefix + "Mengamankan Raja melalui rokade dan menghubungkan Benteng ke pusat permainan!";
    }
    if (mv.captured) {
      return prefix + `Menukar/memakan bidak di petak <strong>${mv.to}</strong> untuk membuka jalur serangan.`;
    }
    if (["e4", "d4", "c4", "e5", "d5", "c5"].includes(mv.to) && mv.piece === "p") {
      return prefix + `Mengklaim ruang pusat di <strong>${mv.to}</strong> dan membuka diagonal perwira.`;
    }
    if (mv.piece === "n") {
      return prefix + `Mengembangkan Kuda ke <strong>${mv.to}</strong> untuk mengontrol petak tengah dengan cepat.`;
    }
    if (mv.piece === "b") {
      return prefix + `Menempatkan Gajah di diagonal strategis menuju <strong>${mv.to}</strong> untuk menekan pertahanan lawan.`;
    }
    if (mv.piece === "q") {
      return prefix + `Menggerakkan Ratu ke <strong>${mv.to}</strong> untuk memberi ancaman langsung.`;
    }
    if (mv.piece === "r") {
      return prefix + `Mengaktifkan Benteng ke lajur terbuka di <strong>${mv.to}</strong>.`;
    }
    if (idx === openingStepList.length - 1 && op && Array.isArray(op.ideas) && op.ideas.length) {
      return prefix + `Menuntaskan formasi pembukaan! Ide utama: <em>${op.ideas[0]}</em>.`;
    }
    return prefix + `Langkah pengembangan rapi dari <strong>${mv.from}</strong> ke <strong>${mv.to}</strong>.`;
  }

  function goToOpeningStep(idx) {
    if (!currentOpeningObj || !openingStepList.length) return;
    const maxIdx = openingStepList.length - 1;
    openingStepIdx = Math.max(-1, Math.min(maxIdx, idx));

    const sim = new Chess();
    let lastMv = null;
    for (let i = 0; i <= openingStepIdx; i++) {
      lastMv = sim.move(openingStepList[i]);
    }

    ensureBoard(sim.fen(), "white", true);
    clearAllHighlights();
    clearReviewOverlays();
    if (lastMv) {
      highlightLastMove(lastMv.from, lastMv.to);
      drawBestMoveArrow(lastMv.from, lastMv.to, "white");
      if (window.VartSound) window.VartSound.playForMove(lastMv);
    }

    setText("opening-step-counter", `Langkah ${openingStepIdx + 1} / ${openingStepList.length}`);
    const explainEl = document.getElementById("opening-step-explain");
    if (explainEl) {
      explainEl.innerHTML = `<p>${explainOpeningMove(lastMv, openingStepIdx, currentOpeningObj)}</p>`;
    }

    document.querySelectorAll("#opening-move-pills .op-move-pill").forEach((el, i) => {
      el.classList.toggle("active", i === openingStepIdx);
    });
  }

  function toggleOpeningAutoplay() {
    if (!currentOpeningObj || !openingStepList.length) return;
    if (openingAutoTimer) {
      stopOpeningAutoplay();
      return;
    }
    if (openingStepIdx >= openingStepList.length - 1) {
      goToOpeningStep(-1);
    }
    const playBtn = document.getElementById("op-step-play");
    if (playBtn) {
      playBtn.classList.add("playing");
      playBtn.innerHTML = "&#10074;&#10074; Jeda";
    }
    openingAutoTimer = setInterval(() => {
      if (!currentOpeningObj || openingStepIdx >= openingStepList.length - 1) {
        stopOpeningAutoplay();
        return;
      }
      goToOpeningStep(openingStepIdx + 1);
    }, 1150);
  }

  function selectOpeningDetail(id) {
    if (typeof window.getOpeningById !== "function") return;
    const op = window.getOpeningById(id);
    if (!op) return;
    stopOpeningAutoplay();
    openingSelectedId = id;
    currentOpeningObj = op;
    document.querySelectorAll("#opening-tree .op-course-card, #opening-tree .opening-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.opening === id);
    });

    setText("opening-detail-name", op.name);
    setText("opening-detail-eco", op.eco || "");
    setText("opening-detail-moves", op.sanLine || "—");
    setText("opening-detail-desc", op.description || "");

    const ideasEl = document.getElementById("opening-detail-ideas");
    if (ideasEl) {
      ideasEl.innerHTML = (op.ideas || []).map((i) => `<div style="margin-top:4px;">&#8226; ${i}</div>`).join("");
    }
    setDisabled("practice-opening-btn", false);

    // Bangun daftar langkah step-by-step & render pill langkah yang bisa diklik
    openingStepList = [];
    const pillsWrap = document.getElementById("opening-move-pills");
    if (pillsWrap) pillsWrap.innerHTML = "";

    if (Array.isArray(op.moves) && op.moves.length) {
      const sim = new Chess();
      op.moves.forEach((uci, idx) => {
        const mv = sim.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci.slice(4) : undefined });
        if (mv) {
          openingStepList.push(mv);
          if (pillsWrap) {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className = "op-move-pill";
            const num = Math.floor(idx / 2) + 1;
            pill.textContent = mv.color === "w" ? `${num}. ${mv.san}` : `${num}... ${mv.san}`;
            pill.addEventListener("click", () => {
              stopOpeningAutoplay();
              goToOpeningStep(idx);
            });
            pillsWrap.appendChild(pill);
          }
        }
      });

      // Mulai dari posisi awal dan langsung putar animasi breakdown satu per satu!
      goToOpeningStep(-1);
      toggleOpeningAutoplay();
      if (window.matchMedia && window.matchMedia("(max-width: 720px)").matches) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  function clearOriginGhost() {
    document.querySelectorAll(".vart-ghost-piece").forEach((el) => el.remove());
  }

  function showOriginGhost(source, piece) {
    clearOriginGhost();
    const sqEl = document.querySelector(`#chessboard .square-${source}`);
    if (!sqEl || !piece) return;

    const themeFn = getPieceUrl();
    const src = typeof themeFn === "function"
      ? themeFn(piece)
      : String(themeFn).replace("{piece}", piece);

    const ghost = document.createElement("img");
    ghost.className = "vart-ghost-piece";
    ghost.src = src;
    ghost.alt = "";
    sqEl.appendChild(ghost);
  }

  function showReviewStepsView() {
    document.getElementById("review-summary-card")?.classList.add("hidden");
    document.getElementById("review-steps-wrap")?.classList.remove("hidden");
    if (window.matchMedia && window.matchMedia("(max-width: 720px)").matches) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function showReviewSummaryView() {
    document.getElementById("review-steps-wrap")?.classList.add("hidden");
    document.getElementById("review-summary-card")?.classList.remove("hidden");
  }

  function onPuzzleDragStart(source, piece) {
    if (isMobileViewport()) return false;
    if (activeMode === "review") {
      const g = (calcMode && calcGame)
        ? calcGame
        : new Chess(getReviewFenAt(reviewCursor) === "start" ? undefined : getReviewFenAt(reviewCursor));
      const turn = g.turn();
      if (turn === "w" && /^b/.test(piece)) return false;
      if (turn === "b" && /^w/.test(piece)) return false;
      calcSelectedSquare = source;
      showOriginAndTargets(source, g);
      showOriginGhost(source, piece);
      return true;
    }
    if (activeMode === "trainer" && window.trainerState && window.trainerState.isActive && !window.trainerState.gameOver && !window.trainerState.isThinking) {
      const g = window.trainerState.game;
      if (!g || g.turn() !== window.trainerState.playerColor) return false;
      if (window.trainerState.playerColor === "w" && /^b/.test(piece)) return false;
      if (window.trainerState.playerColor === "b" && /^w/.test(piece)) return false;
      trainerSelectedSquare = source;
      showOriginAndTargets(source, g);
      showOriginGhost(source, piece);
      return true;
    }
    if (activeMode === "openings" && window.openingPracticeState && window.openingPracticeState.isActive) {
      const g = window.openingPracticeState.practiceGame;
      if (!g || g.turn() !== window.openingPracticeState.playerSide) return false;
      if (window.openingPracticeState.playerSide === "w" && /^b/.test(piece)) return false;
      if (window.openingPracticeState.playerSide === "b" && /^w/.test(piece)) return false;
      openingSelectedSquare = source;
      showOriginAndTargets(source, g);
      showOriginGhost(source, piece);
      return true;
    }
    if (activeMode !== "puzzles") return false;
    if (puzzleState !== "playing") return false;
    if (puzzleGame.turn() !== playerColor) return false;
    if (playerColor === "w" && /^b/.test(piece)) return false;
    if (playerColor === "b" && /^w/.test(piece)) return false;

    pSelectedSquare = source;
    showOriginAndTargets(source, puzzleGame);
    showOriginGhost(source, piece);
    return true;
  }

  function onPuzzleDrop(source, target) {
    clearOriginGhost();
    if (source === target) return "snapback";
    clearMoveIndicators();
    if (activeMode === "review") {
      if (!calcMode || !calcGame) {
        const baseFen = getReviewFenAt(reviewCursor);
        const testGame = new Chess(baseFen === "start" ? undefined : baseFen);
        const testMv = testGame.move({ from: source, to: target, promotion: "q" });
        if (!testMv) return "snapback";

        const nextHist =
          reviewAnalysis && Array.isArray(reviewAnalysis.moves) && reviewCursor + 1 < reviewAnalysis.moves.length
            ? reviewAnalysis.moves[reviewCursor + 1]
            : null;
        if (nextHist && nextHist.from === testMv.from && nextHist.to === testMv.to) {
          calcSelectedSquare = null;
          setTimeout(() => goToReviewMove(reviewCursor + 1), 10);
          return undefined;
        }

        // Keluar dari skema riwayat -> langsung masuk Mode Kalkulasi!
        enterCalcMode(baseFen, { from: source, to: target });
        return undefined;
      }

      const mv = calcGame.move({ from: source, to: target, promotion: "q" });
      if (!mv) return "snapback";
      calcSelectedSquare = null;
      highlightLastMove(mv.from, mv.to);
      if (window.VartSound) window.VartSound.playForMove(mv);
      return undefined;
    }
    if (activeMode === "trainer" && window.trainerState && window.trainerState.isActive) {
      const res = window.handleTrainerPlayerMove(source, target, "q");
      if (res === "invalid") return "snapback";
      trainerSelectedSquare = null;
      setTimeout(updateTrainerCoachUI, 60);
      setTimeout(updateTrainerCoachUI, 520);
      return undefined;
    }
    if (activeMode === "openings" && window.openingPracticeState && window.openingPracticeState.isActive) {
      const res = window.handleOpeningMove(source, target, board);
      if (res === "wrong" || res === "inactive") return "snapback";
      openingSelectedSquare = null;
      return undefined;
    }
    if (activeMode !== "puzzles") return "snapback";
    const result = handlePlayerMove(source, target, undefined, true);
    if (result === "valid") return undefined;
    return "snapback";
  }

  function onPuzzleSnapEnd() {
    clearOriginGhost();
    if (activeMode === "review" && calcMode && calcGame && board) {
      board.position(calcGame.fen(), false);
      return;
    }
    if (activeMode === "trainer" && window.trainerState && window.trainerState.game && board) {
      board.position(window.trainerState.game.fen(), false);
      return;
    }
    if (activeMode === "openings" && window.openingPracticeState && window.openingPracticeState.practiceGame && board) {
      board.position(window.openingPracticeState.practiceGame.fen(), false);
      return;
    }
    if (activeMode === "puzzles" && puzzleState !== "animating" && board) {
      board.position(puzzleGame.fen(), false);
    }
  }

  function showHint() {
    if (!currentPuzzle || puzzleState !== "playing" || !window.$) return;
    const uci = currentPuzzle.moves[pMoveIndex];
    if (!uci) return;
    const from = uci.slice(0, 2);
    clearMoveIndicators();
    $(`#chessboard .square-${from}`).addClass("sq-origin-yellow sq-hint");
    setStatus(`Petunjuk: bidak di ${from.toUpperCase()}.`, "info");
  }

  // -------------------------------------------------------------------------
  // UPLOAD BANK PUZZLE (JSON / CSV)
  // -------------------------------------------------------------------------
  function parseUploadedPuzzleText(text, filename) {
    const isCsv = /\.csv$/i.test(filename || "") || (!text.trim().startsWith("[") && !text.trim().startsWith("{"));
    let items = [];

    if (!isCsv) {
      const parsed = JSON.parse(text);
      items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.puzzles) ? parsed.puzzles : []);
    } else {
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      for (const line of lines) {
        if (/^id,fen,moves/i.test(line)) continue;
        const cols = line.split(",");
        if (cols.length >= 3) {
          items.push({
            id: cols[0].trim(),
            fen: cols[1].trim(),
            moves: cols[2].trim().split(/\s+/).filter(Boolean),
            rating: Number(cols[3]) || 1200,
            phase: (cols[4] || "middlegame").trim()
          });
        }
      }
    }

    return items.filter((p) => {
      if (!p || !p.fen || !Array.isArray(p.moves) || p.moves.length < 2) return false;
      if (typeof Chess === "undefined") return true;
      try {
        const g = new Chess(p.fen);
        for (const uci of p.moves) {
          const mv = g.move({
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
    }).map((p, i) => ({
      id: p.id || `up_${i + 1}`,
      fen: p.fen,
      moves: p.moves,
      rating: Number(p.rating) || 1200,
      phase: p.phase || "middlegame"
    }));
  }

  // -------------------------------------------------------------------------
  // PENGATURAN & EVENT BINDING
  // -------------------------------------------------------------------------
  const BEGINNER_PIECE_TIPS = {
    king:   "<strong>Raja (King):</strong> Bidak terpenting! Bergerak 1 petak ke segala arah. Jika Raja terancam dan tak bisa menghindar, permainan berakhir (Skakmat).",
    queen:  "<strong>Ratu (Queen):</strong> Bidak terkuat! Bisa melangkah lurus (vertikal/horizontal) maupun diagonal sejauh mungkin tanpa melompati bidak lain.",
    rook:   "<strong>Benteng (Rook):</strong> Bergerak lurus ke atas, bawah, kiri, atau kanan sejauh petak kosong. Sangat kuat di baris/kolom terbuka!",
    bishop: "<strong>Gajah (Bishop):</strong> Meluncur diagonal sejauh mungkin. Setiap Gajah selalu berada di warna petak yang sama sepanjang permainan.",
    knight: "<strong>Kuda (Knight):</strong> Unik! Bergerak membentuk huruf 'L' (2 petak lurus + 1 petak menyamping) dan satu-satunya bidak yang bisa melompati bidak lain.",
    pawn:   "<strong>Pion (Pawn):</strong> Maju 1 petak ke depan (atau 2 petak di langkah awal), tetapi menangkap bidak lawan secara diagonal. Jika mencapai ujung, bisa promosi menjadi Ratu!"
  };

  function renderSettingsPreview(candidate) {
    const el = document.getElementById("settings-preview-board");
    if (!el) return;
    const cfg = candidate || settings;
    const bt = BOARD_THEMES[cfg.boardTheme] || BOARD_THEMES.green;
    const pieceThemeFn = (window.VartPieces && typeof window.VartPieces.createPieceThemeFn === "function")
      ? window.VartPieces.createPieceThemeFn(cfg.pieceSet)
      : PIECE_SETS.wikipedia;

    const cells = [
      { coord: "8", isLight: true,  piece: "bB" },
      { coord: "",  isLight: false, piece: "bQ" },
      { coord: "",  isLight: true,  piece: "bP" },
      { coord: "7", isLight: false, piece: null },
      { coord: "",  isLight: true,  piece: null },
      { coord: "",  isLight: false, piece: null },
      { coord: "6", isLight: true,  piece: "wN" },
      { coord: "",  isLight: false, piece: "wK" },
      { coord: "",  isLight: true,  piece: "wR" }
    ];

    const pieceFilters = (window.VartPieces && typeof window.VartPieces.getPieceCssFilters === "function")
      ? window.VartPieces.getPieceCssFilters(cfg.pieceSet)
      : { wFilter: "", bFilter: "" };

    el.innerHTML = cells.map((c) => {
      const bg = c.isLight ? bt.light : bt.dark;
      const tex = c.isLight ? (bt.textureLight || "none") : (bt.textureDark || "none");
      const fg = c.isLight ? bt.dark : bt.light;
      const src = c.piece
        ? (typeof pieceThemeFn === "function" ? pieceThemeFn(c.piece) : String(pieceThemeFn).replace("{piece}", c.piece))
        : "";
      const pf = c.piece && c.piece[0] === "w" ? pieceFilters.wFilter : pieceFilters.bFilter;
      const imgStyle = pf ? `style="filter:${pf} drop-shadow(0 3px 4px rgba(0,0,0,0.42));"` : "";
      return `
        <div class="preview-3x3-sq" style="background-color:${bg};background-image:${tex};background-size:cover;">
          ${c.coord ? `<span class="preview-3x3-coord" style="color:${fg}">${c.coord}</span>` : ""}
          ${src ? `<img src="${src}" alt="${c.piece}" ${imgStyle} />` : ""}
        </div>
      `;
    }).join("");
  }

  function applyPreviewSettings(candidate) {
    const prev = { ...settings };
    settings = { ...candidate };
    applySettings();
    renderSettingsPreview(candidate);
    settings = prev;
  }

  function renderPieceThumbnails() {
    document.querySelectorAll("[data-piece-thumb]").forEach((box) => {
      const key = box.getAttribute("data-piece-thumb");
      const fn = (window.VartPieces && typeof window.VartPieces.createPieceThemeFn === "function")
        ? window.VartPieces.createPieceThemeFn(key)
        : PIECE_SETS.wikipedia;
      const isBlackThumb = key.startsWith("wiki_") && key !== "wiki_ivory" && key !== "wiki_gold";
      const samplePiece = isBlackThumb ? "bN" : "wN";
      const src = typeof fn === "function" ? fn(samplePiece) : String(fn).replace("{piece}", samplePiece);
      const pfObj = (window.VartPieces && typeof window.VartPieces.getPieceCssFilters === "function")
        ? window.VartPieces.getPieceCssFilters(key)
        : { wFilter: "", bFilter: "" };
      const f = isBlackThumb ? pfObj.bFilter : pfObj.wFilter;
      const st = f ? `style="filter:${f} drop-shadow(0 2px 3px rgba(0,0,0,0.4));"` : "";
      box.innerHTML = `<img src="${src}" alt="${key}" ${st} />`;
    });
  }

  function openSettingsModal() {
    tempSettings = { ...settings };
    renderPieceThumbnails();
    document.querySelectorAll("[name='piece-set']").forEach((r) => {
      r.checked = r.value === settings.pieceSet;
    });
    document.querySelectorAll("[name='board-theme']").forEach((r) => {
      r.checked = r.value === settings.boardTheme;
    });
    document.querySelectorAll("[name='display-theme']").forEach((r) => {
      r.checked = r.value === settings.displayTheme;
    });
    if (window.VartSound && typeof window.VartSound.getElevenLabsConfig === "function") {
      const elCfg = window.VartSound.getElevenLabsConfig();
      const keyInput = document.getElementById("elevenlabs-api-key");
      const voiceInput = document.getElementById("elevenlabs-voice-id");
      const statusEl = document.getElementById("elevenlabs-test-status");
      if (keyInput) keyInput.value = elCfg.apiKey || "";
      if (voiceInput) voiceInput.value = elCfg.voiceId || "eESTQeTcGUli0jYysKtx";
      if (statusEl) statusEl.textContent = elCfg.apiKey ? "API Key aktif (Eleven v4)" : "";
    }
    renderSettingsPreview(settings);
    document.getElementById("settings-modal")?.classList.remove("hidden");
  }

  function closeSettingsModal(save) {
    if (save) {
      settings = { ...tempSettings };
      saveSettings();
      if (window.VartSound && typeof window.VartSound.setElevenLabsConfig === "function") {
        const keyInput = document.getElementById("elevenlabs-api-key");
        const voiceInput = document.getElementById("elevenlabs-voice-id");
        window.VartSound.setElevenLabsConfig({
          apiKey: keyInput ? keyInput.value : "",
          voiceId: voiceInput ? voiceInput.value : "eESTQeTcGUli0jYysKtx"
        });
      }
      applySettings();
    } else {
      applySettings();
    }
    document.getElementById("settings-modal")?.classList.add("hidden");
  }

  let wpDemoTimer = null;

  function dismissWelcome(targetMode) {
    if (wpDemoTimer) {
      clearInterval(wpDemoTimer);
      wpDemoTimer = null;
    }
    const ov = document.getElementById("welcome-overlay");
    if (ov) ov.classList.add("leaving");
    if (targetMode) switchMode(targetMode);
  }

  function initWelcomePieceShowcase() {
    const heroCard = document.querySelector(".welcome-card-hero");
    const boardEl = document.getElementById("wp-mini-board");
    const thumbEl = document.getElementById("wp-piece-thumb");
    const nameEl = document.getElementById("wp-piece-name");
    const valEl = document.getElementById("wp-piece-value");
    const capEl = document.getElementById("wp-stage-caption");
    const scorePill = document.getElementById("wp-score-pill");
    const scoreVal = document.getElementById("wp-score-val");
    const btnDemo = document.getElementById("wp-mode-demo");
    const btnPlay = document.getElementById("wp-mode-play");
    const btnClose = document.getElementById("wp-close-stage");
    const btnReset = document.getElementById("wp-reset-btn");

    if (!heroCard || !boardEl) return;

    const WIKI_BASE = "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/";
    const PIECE_META = {
      king: {
        code: "wK",
        name: "Raja (King)",
        value: "Bidak Utama • Tak Ternilai",
        start: [3, 3],
        demoSteps: [
          { pos: [3, 3], text: "Raja berdiri di tengah — dapat melangkah 1 petak ke 8 arah." },
          { pos: [2, 3], text: "Raja maju 1 petak ke depan dengan mantap." },
          { pos: [2, 4], text: "Raja bergeser 1 petak diagonal kanan atas." },
          { pos: [3, 5], text: "Raja melangkah diagonal ke kanan bawah." },
          { pos: [4, 4], text: "Raja menjaga ruang di sekitar pusat papan." }
        ]
      },
      queen: {
        code: "wQ",
        name: "Ratu (Queen)",
        value: "Bidak Terkuat • 9 Poin",
        start: [3, 3],
        demoSteps: [
          { pos: [3, 3], text: "Ratu menguasai garis lurus & diagonal sekaligus!" },
          { pos: [0, 3], text: "Ratu melesat vertikal penuh ke baris paling atas." },
          { pos: [3, 6], text: "Ratu menyapu diagonal panjang menuju tepi kanan." },
          { pos: [3, 1], text: "Ratu meluncur horizontal melintasi seluruh baris." },
          { pos: [5, 3], text: "Ratu kembali mengendalikan pusat papan." }
        ]
      },
      rook: {
        code: "wR",
        name: "Benteng (Rook)",
        value: "Perwira Berat • 5 Poin",
        start: [3, 3],
        demoSteps: [
          { pos: [3, 3], text: "Benteng bergerak lurus horizontal & vertikal sejauh petak kosong." },
          { pos: [0, 3], text: "Benteng naik lurus ke ujung lajur!" },
          { pos: [0, 6], text: "Benteng menyapu baris atas ke sudut kanan." },
          { pos: [5, 6], text: "Benteng turun cepat menguasai lajur terbuka." },
          { pos: [5, 1], text: "Benteng bergeser ke kiri menekan pertahanan lawan." }
        ]
      },
      bishop: {
        code: "wB",
        name: "Gajah (Bishop)",
        value: "Perwira Ringan • 3 Poin",
        start: [3, 3],
        demoSteps: [
          { pos: [3, 3], text: "Gajah meluncur bebas di jalur diagonal warna yang sama." },
          { pos: [0, 0], text: "Gajah menembus diagonal panjang ke sudut kiri atas!" },
          { pos: [6, 6], text: "Gajah menyapu diagonal utama dari ujung ke ujung." },
          { pos: [4, 4], text: "Gajah mundur ke petak strategis di tengah." },
          { pos: [1, 1], text: "Gajah terus mengancam secara diagonal." }
        ]
      },
      knight: {
        code: "wN",
        name: "Kuda (Knight)",
        value: "Perwira Ringan • 3 Poin (Bisa Melompat!)",
        start: [3, 3],
        demoSteps: [
          { pos: [3, 3], text: "Kuda bergerak huruf 'L' (2 petak + 1 belok) & bisa melompati bidak!" },
          { pos: [1, 4], text: "Lompatan L ke kanan atas!" },
          { pos: [2, 6], text: "Lompatan L tajam menuju sisi kanan papan." },
          { pos: [4, 5], text: "Kuda berbelok L ke bawah mengincar target." },
          { pos: [5, 3], text: "Lompatan L berikutnya mengontrol petak pusat." }
        ]
      },
      pawn: {
        code: "wP",
        name: "Pion (Pawn)",
        value: "Bidak Dasar • 1 Poin (Promosi di Ujung!)",
        start: [5, 3],
        demoSteps: [
          { pos: [5, 3], text: "Pion bergerak maju! Pada langkah awal boleh maju 2 petak." },
          { pos: [3, 3], text: "Pion melompat 2 petak ke depan dari posisi awal." },
          { pos: [2, 3], text: "Setelahnya pion melangkah 1 petak lurus ke depan." },
          { pos: [1, 4], text: "Pion memakan bidak lawan secara diagonal 1 petak!" },
          { pos: [0, 4], text: "Mencapai baris ujung — Pion siap promosi menjadi Ratu!" }
        ]
      }
    };

    let currentPiece = "king";
    let promotedPlayPiece = null;
    let currentMode = "demo"; // 'demo' | 'play'
    let playPos = [3, 3];
    let playTargets = [];
    let playScore = 0;
    let demoIdx = 0;
    let trailPos = null;
    const promoPickerEl = document.getElementById("wp-promo-picker");

    function getActivePlayPieceKey() {
      return (currentMode === "play" && promotedPlayPiece) ? promotedPlayPiece : currentPiece;
    }

    function hidePromoPicker() {
      promoPickerEl?.classList.add("hidden");
    }

    function samePos(a, b) {
      return a && b && a[0] === b[0] && a[1] === b[1];
    }

    function hasTargetAt(r, c) {
      return playTargets.some((t) => t[0] === r && t[1] === c);
    }

    function getLegalMoves7x7(pieceKey, pos, targets) {
      const [r, c] = pos;
      const moves = [];
      const inBounds = (nr, nc) => nr >= 0 && nr < 7 && nc >= 0 && nc < 7;
      const hasEnemy = (nr, nc) => targets.some((t) => t[0] === nr && t[1] === nc);

      if (pieceKey === "king") {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            if (inBounds(r + dr, c + dc)) moves.push([r + dr, c + dc]);
          }
        }
      } else if (pieceKey === "knight") {
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
          if (inBounds(r + dr, c + dc)) moves.push([r + dr, c + dc]);
        });
      } else if (pieceKey === "rook" || pieceKey === "bishop" || pieceKey === "queen") {
        const dirs = [];
        if (pieceKey !== "bishop") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        if (pieceKey !== "rook") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        dirs.forEach(([dr, dc]) => {
          let nr = r + dr, nc = c + dc;
          while (inBounds(nr, nc)) {
            moves.push([nr, nc]);
            if (hasEnemy(nr, nc)) break;
            nr += dr;
            nc += dc;
          }
        });
      } else if (pieceKey === "pawn") {
        if (inBounds(r - 1, c) && !hasEnemy(r - 1, c)) {
          moves.push([r - 1, c]);
          if (r === 5 && inBounds(r - 2, c) && !hasEnemy(r - 2, c)) {
            moves.push([r - 2, c]);
          }
        }
        [[-1, -1], [-1, 1]].forEach(([dr, dc]) => {
          if (inBounds(r + dr, c + dc) && hasEnemy(r + dr, c + dc)) {
            moves.push([r + dr, c + dc]);
          }
        });
      }
      return moves;
    }

    function spawnTargetsForPlay(pieceKey, pos) {
      if (pieceKey === "pawn") {
        return [[4, 2], [3, 4], [2, 2], [1, 3], [0, 4]];
      }
      const pool = [[1, 1], [1, 5], [5, 1], [5, 5], [0, 3], [3, 0], [3, 6], [6, 3], [2, 4], [4, 2]];
      return pool.filter((p) => !samePos(p, pos)).slice(0, 5);
    }

    function renderMiniBoard(activePos, targets, legalMoves, originPos, isHop) {
      const activeKey = getActivePlayPieceKey();
      const meta = PIECE_META[activeKey];
      boardEl.innerHTML = "";

      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const sq = document.createElement("div");
          const isLight = (r + c) % 2 === 0;
          sq.className = `wp-sq ${isLight ? "light" : "dark"}`;
          if (samePos([r, c], activePos)) sq.classList.add("wp-sq-origin");
          else if (samePos([r, c], originPos)) sq.classList.add("wp-sq-trail");

          const isTarget = targets.some((t) => t[0] === r && t[1] === c);
          const isLegal = legalMoves.some((m) => m[0] === r && m[1] === c);

          if (isTarget) {
            const tp = document.createElement("img");
            tp.className = "wp-target-piece";
            tp.src = WIKI_BASE + "bP.png";
            tp.alt = "";
            sq.appendChild(tp);
          }

          if (isLegal) {
            const marker = document.createElement("div");
            marker.className = isTarget ? "wp-capture-ring" : "wp-legal-dot";
            sq.appendChild(marker);
          }

          if (currentMode === "play" && isLegal) {
            sq.addEventListener("click", () => handlePlaySquareClick(r, c));
          }
          boardEl.appendChild(sq);
        }
      }

      const pieceImg = document.createElement("img");
      pieceImg.className = "wp-active-piece" + (currentMode === "play" ? " playable" : "") + (isHop ? " hopping" : "");
      pieceImg.src = WIKI_BASE + meta.code + ".png";
      pieceImg.alt = meta.name;
      pieceImg.draggable = false;
      const pct = 100 / 7;
      pieceImg.style.left = `${activePos[1] * pct}%`;
      pieceImg.style.top = `${activePos[0] * pct}%`;

      if (currentMode === "play") {
        pieceImg.addEventListener("pointerdown", (e) => {
          if (isMobileViewport()) return;
          if (e.button !== 0 || currentMode !== "play") return;
          e.preventDefault();
          const rect = boardEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const cellW = rect.width / 7;
          const cellH = rect.height / 7;
          const startX = e.clientX;
          const startY = e.clientY;
          let moved = false;
          let ghostEl = null;

          const originSqEl = boardEl.children[playPos[0] * 7 + playPos[1]];
          const legal = getLegalMoves7x7(getActivePlayPieceKey(), playPos, playTargets);

          const clearHover = () => {
            boardEl.querySelectorAll(".wp-sq-hover").forEach((el) => el.classList.remove("wp-sq-hover"));
          };

          const getCellAt = (cx, cy) => {
            const c = Math.floor((cx - rect.left) / cellW);
            const r = Math.floor((cy - rect.top) / cellH);
            if (r < 0 || r >= 7 || c < 0 || c >= 7) return null;
            return [r, c];
          };

          const onMove = (ev) => {
            if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 6) return;
            if (!moved) {
              moved = true;
              pieceImg.classList.add("dragging");
              if (originSqEl && !originSqEl.querySelector(".wp-ghost-piece")) {
                ghostEl = document.createElement("img");
                ghostEl.className = "wp-ghost-piece";
                ghostEl.src = WIKI_BASE + meta.code + ".png";
                ghostEl.alt = "";
                originSqEl.appendChild(ghostEl);
              }
            }
            const xPct = ((ev.clientX - rect.left - cellW / 2) / rect.width) * 100;
            const yPct = ((ev.clientY - rect.top - cellH / 2) / rect.height) * 100;
            pieceImg.style.left = `${xPct}%`;
            pieceImg.style.top = `${yPct}%`;

            clearHover();
            const cell = getCellAt(ev.clientX, ev.clientY);
            if (cell && legal.some((m) => m[0] === cell[0] && m[1] === cell[1])) {
              const targetSqEl = boardEl.children[cell[0] * 7 + cell[1]];
              if (targetSqEl) targetSqEl.classList.add("wp-sq-hover");
            }
          };

          const onUp = (ev) => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            clearHover();
            if (ghostEl) ghostEl.remove();
            pieceImg.classList.remove("dragging");

            if (!moved) return;
            const cell = getCellAt(ev.clientX, ev.clientY);
            if (cell && legal.some((m) => m[0] === cell[0] && m[1] === cell[1])) {
              handlePlaySquareClick(cell[0], cell[1], true);
            } else {
              pieceImg.style.left = `${playPos[1] * pct}%`;
              pieceImg.style.top = `${playPos[0] * pct}%`;
            }
          };

          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
        });
      }

      boardEl.appendChild(pieceImg);
    }

    function animateActivePieceTo(newPos, targets, legalMoves, originPos) {
      const pieceImg = boardEl.querySelector(".wp-active-piece");
      if (!pieceImg) {
        renderMiniBoard(newPos, targets, legalMoves, originPos, false);
        return;
      }
      renderMiniBoard(newPos, targets, legalMoves, originPos, true);
      const oldImg = boardEl.querySelector(".wp-active-piece");
      if (oldImg && originPos) {
        const pct = 100 / 7;
        oldImg.style.transition = "none";
        oldImg.style.left = `${originPos[1] * pct}%`;
        oldImg.style.top = `${originPos[0] * pct}%`;
        void oldImg.offsetWidth;
        oldImg.style.transition = "";
        oldImg.style.left = `${newPos[1] * pct}%`;
        oldImg.style.top = `${newPos[0] * pct}%`;
        setTimeout(() => oldImg.classList.remove("hopping"), 240);
      }
    }

    function handlePlaySquareClick(r, c, fromDrag = false) {
      if (currentMode !== "play") return;
      const prev = playPos.slice();
      playPos = [r, c];

      const activeKey = getActivePlayPieceKey();
      const hitIdx = playTargets.findIndex((t) => t[0] === r && t[1] === c);
      if (hitIdx >= 0) {
        playTargets.splice(hitIdx, 1);
        playScore++;
        if (window.VartSound) window.VartSound.playCapture();
        if (scoreVal) scoreVal.textContent = String(playScore);
        if (capEl) capEl.textContent = `Bagus! Bidak target tertangkap (+1). Total tangkapan: ${playScore}.`;
      } else {
        if (window.VartSound) window.VartSound.playMove();
        if (capEl) capEl.textContent = "Klik titik legal atau tahan & seret bidak untuk menangkap pion target!";
      }

      // Jika Pion mencapai baris paling atas (r === 0), tampilkan pilihan Promosi!
      if (activeKey === "pawn" && r === 0) {
        renderMiniBoard(playPos, playTargets, [], prev, false);
        if (capEl) capEl.textContent = "Pion mencapai ujung! Pilih bidak promosi (Ratu, Benteng, Gajah, atau Kuda)!";
        promoPickerEl?.classList.remove("hidden");
        return;
      }

      if (playTargets.length === 0) {
        if (activeKey === "pawn") playPos = [5, 3];
        playTargets = spawnTargetsForPlay(activeKey, playPos);
        if (capEl) capEl.textContent = `Hebat! Semua target bersih — target baru muncul!`;
      }

      const legal = getLegalMoves7x7(activeKey, playPos, playTargets);
      if (fromDrag) renderMiniBoard(playPos, playTargets, legal, prev, false);
      else animateActivePieceTo(playPos, playTargets, legal, prev);
    }

    function startDemoLoop() {
      hidePromoPicker();
      promotedPlayPiece = null;
      if (wpDemoTimer) {
        clearInterval(wpDemoTimer);
        wpDemoTimer = null;
      }
      const meta = PIECE_META[currentPiece];
      demoIdx = 0;
      trailPos = null;

      const step0 = meta.demoSteps[0];
      const demoTargets = currentPiece === "pawn" ? [[1, 4]] : [];
      const legal0 = getLegalMoves7x7(currentPiece, step0.pos, demoTargets);
      renderMiniBoard(step0.pos, demoTargets, legal0, null, false);
      if (capEl) capEl.textContent = step0.text;

      wpDemoTimer = setInterval(() => {
        if (currentMode !== "demo") return;
        const prevStep = meta.demoSteps[demoIdx];
        demoIdx = (demoIdx + 1) % meta.demoSteps.length;
        const curStep = meta.demoSteps[demoIdx];
        trailPos = prevStep.pos;
        const tgs = currentPiece === "pawn" && demoIdx < 3 ? [[1, 4]] : [];
        const legal = getLegalMoves7x7(currentPiece, curStep.pos, tgs);
        animateActivePieceTo(curStep.pos, tgs, legal, trailPos);
        if (capEl) capEl.textContent = curStep.text;
      }, 1650);
    }

    function startPlaySandbox() {
      hidePromoPicker();
      promotedPlayPiece = null;
      if (wpDemoTimer) {
        clearInterval(wpDemoTimer);
        wpDemoTimer = null;
      }
      const meta = PIECE_META[currentPiece];
      playPos = meta.start.slice();
      playTargets = spawnTargetsForPlay(currentPiece, playPos);
      const legal = getLegalMoves7x7(currentPiece, playPos, playTargets);
      renderMiniBoard(playPos, playTargets, legal, null, false);
      if (capEl) capEl.textContent = "Mode Interaktif: klik titik langkah legal atau tahan & seret bidak!";
    }

    document.querySelectorAll(".wp-promo-btn").forEach((pBtn) => {
      pBtn.addEventListener("click", () => {
        const chosen = pBtn.dataset.wpPromo;
        if (!chosen || !PIECE_META[chosen]) return;
        promotedPlayPiece = chosen;
        hidePromoPicker();
        if (playTargets.length === 0) {
          playTargets = spawnTargetsForPlay(chosen, playPos);
        }
        const legal = getLegalMoves7x7(chosen, playPos, playTargets);
        renderMiniBoard(playPos, playTargets, legal, null, true);
        if (capEl) capEl.textContent = `Promosi berhasil menjadi ${PIECE_META[chosen].name}! Lanjutkan bermain dengan bidak barumu!`;
      });
    });

    function openPieceShowcase(pieceKey) {
      if (!PIECE_META[pieceKey]) return;
      currentPiece = pieceKey;
      const meta = PIECE_META[pieceKey];

      if (thumbEl) thumbEl.src = WIKI_BASE + meta.code + ".png";
      if (nameEl) nameEl.textContent = meta.name;
      if (valEl) valEl.textContent = meta.value;

      heroCard.classList.add("piece-expanded");
      if (currentMode === "demo") {
        scorePill?.classList.add("hidden");
        startDemoLoop();
      } else {
        scorePill?.classList.remove("hidden");
        startPlaySandbox();
      }
    }

    document.querySelectorAll(".beginner-piece-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".beginner-piece-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const key = btn.dataset.pieceInfo || "king";
        const descEl = document.getElementById("beginner-piece-desc");
        if (descEl) descEl.innerHTML = BEGINNER_PIECE_TIPS[key] || "";
        openPieceShowcase(key);
      });
    });

    btnDemo?.addEventListener("click", () => {
      currentMode = "demo";
      btnDemo.classList.add("active");
      btnPlay?.classList.remove("active");
      scorePill?.classList.add("hidden");
      startDemoLoop();
    });

    btnPlay?.addEventListener("click", () => {
      currentMode = "play";
      btnPlay.classList.add("active");
      btnDemo?.classList.remove("active");
      scorePill?.classList.remove("hidden");
      startPlaySandbox();
    });

    btnReset?.addEventListener("click", () => {
      if (currentMode === "demo") startDemoLoop();
      else startPlaySandbox();
    });

    btnClose?.addEventListener("click", () => {
      if (wpDemoTimer) {
        clearInterval(wpDemoTimer);
        wpDemoTimer = null;
      }
      heroCard.classList.remove("piece-expanded");
    });
  }

  function bindEvents() {
    document.getElementById("welcome-start-btn")?.addEventListener("click", () => dismissWelcome("puzzles"));
    document.querySelectorAll(".logo-area, #mobile-top-brand").forEach((el) => {
      el.addEventListener("click", () => {
        stopReviewAutoplay();
        stopOpeningAutoplay();
        const ov = document.getElementById("welcome-overlay");
        if (ov) ov.classList.remove("leaving");
      });
    });
    document.querySelectorAll(".welcome-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => dismissWelcome(btn.dataset.welcomeMode || "puzzles"));
    });
    initWelcomePieceShowcase();

    // Post-Game Result Modal (Lawan Pelatih)
    document.getElementById("trainer-go-close")?.addEventListener("click", hideTrainerGameOverModal);
    document.getElementById("trainer-go-new-btn")?.addEventListener("click", () => {
      hideTrainerGameOverModal();
      startTrainerSession();
    });
    document.getElementById("trainer-go-rematch-btn")?.addEventListener("click", () => {
      hideTrainerGameOverModal();
      startTrainerSession();
    });
    document.getElementById("trainer-go-review-btn")?.addEventListener("click", () => {
      const pgn = window.trainerState && window.trainerState.game
        ? window.trainerState.game.pgn()
        : "";
      hideTrainerGameOverModal();
      clearTrainerKingBadges();
      switchMode("review");
      const ta = document.getElementById("pgn-textarea");
      if (ta && pgn) ta.value = pgn;
      setTimeout(() => {
        runReviewAnalysis().then(() => {
          if (reviewAnalysis) {
            showReviewStepsView();
            goToReviewMove(0);
          }
        });
      }, 60);
    });

    // Settings modal tabs
    document.querySelectorAll(".settings-tab-btn").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        document.querySelectorAll(".settings-tab-btn").forEach((b) => b.classList.remove("active"));
        tabBtn.classList.add("active");
        const target = tabBtn.dataset.settingsTab;
        ["board", "pieces", "display", "voice"].forEach((k) => {
          document.getElementById(`settings-pane-${k}`)?.classList.toggle("hidden", k !== target);
        });
      });
    });

    document.getElementById("elevenlabs-test-btn")?.addEventListener("click", () => {
      const keyInput = document.getElementById("elevenlabs-api-key");
      const voiceInput = document.getElementById("elevenlabs-voice-id");
      const statusEl = document.getElementById("elevenlabs-test-status");
      if (!window.VartSound || typeof window.VartSound.setElevenLabsConfig !== "function") return;
      const saved = window.VartSound.setElevenLabsConfig({
        apiKey: keyInput ? keyInput.value : "",
        voiceId: voiceInput ? voiceInput.value : "eESTQeTcGUli0jYysKtx"
      });
      const sample = "Mulailah dengan menguasai pusat papan, e4 atau d4 untuk Putih, e5 atau d5 untuk Hitam.";
      if (statusEl) statusEl.textContent = saved.apiKey ? "Menghubungkan Eleven v4 (Senandika)..." : "Memutar klip audio...";
      window.VartSound.speakNarration(
        sample,
        null,
        null,
        {
          clipId: saved.apiKey ? null : "opening_01",
          forceLive: !!saved.apiKey,
          onStatus: (_kind, msg) => {
            if (statusEl) statusEl.textContent = msg;
          }
        }
      );
    });

    // Review Summary <-> Steps & Quick Buttons
    document.getElementById("start-review-btn")?.addEventListener("click", () => {
      if (!reviewAnalysis) {
        const ta = document.getElementById("pgn-textarea");
        if (ta && !ta.value.trim()) ta.value = window.SAMPLE_PGN_OPERA || "";
        runReviewAnalysis().then(() => {
          if (reviewAnalysis) {
            showReviewStepsView();
            goToReviewMove(0);
          }
        });
      } else {
        showReviewStepsView();
        goToReviewMove(Math.max(0, reviewCursor));
      }
    });
    document.getElementById("review-toggle-steps-btn")?.addEventListener("click", () => {
      showReviewStepsView();
    });
    document.getElementById("back-to-summary-btn")?.addEventListener("click", () => {
      showReviewSummaryView();
    });
    document.getElementById("rev-best-btn")?.addEventListener("click", () => {
      if (reviewAnalysis && reviewCursor >= 0) {
        const item = reviewAnalysis.moves[reviewCursor];
        if (item && item.bestMove) previewBestMoveOnBoard(item);
      }
    });
    document.getElementById("rev-next-step-btn")?.addEventListener("click", () => {
      if (reviewAnalysis) goToReviewMove(reviewCursor + 1);
    });
    document.getElementById("op-step-start")?.addEventListener("click", () => {
      stopOpeningAutoplay();
      goToOpeningStep(-1);
    });
    document.getElementById("op-step-prev")?.addEventListener("click", () => {
      stopOpeningAutoplay();
      goToOpeningStep(openingStepIdx - 1);
    });
    document.getElementById("op-step-play")?.addEventListener("click", toggleOpeningAutoplay);
    document.getElementById("op-step-next")?.addEventListener("click", () => {
      stopOpeningAutoplay();
      goToOpeningStep(openingStepIdx + 1);
    });
    document.getElementById("opening-search-input")?.addEventListener("input", (e) => {
      openingSearchQuery = e.target.value || "";
      renderOpeningTreeList();
    });
    document.querySelectorAll("#opening-cat-pills .op-cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#opening-cat-pills .op-cat-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        openingCategoryFilter = btn.dataset.opCat || "all";
        renderOpeningTreeList();
      });
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.mode) switchMode(btn.dataset.mode);
      });
    });

    document.getElementById("open-settings")?.addEventListener("click", openSettingsModal);
    document.getElementById("close-settings")?.addEventListener("click", () => closeSettingsModal(false));
    document.getElementById("settings-cancel")?.addEventListener("click", () => closeSettingsModal(false));
    document.getElementById("settings-save")?.addEventListener("click", () => closeSettingsModal(true));

    document.querySelectorAll("[name='piece-set']").forEach((r) => {
      r.addEventListener("change", (e) => { tempSettings.pieceSet = e.target.value; applyPreviewSettings(tempSettings); });
    });
    document.querySelectorAll("[name='board-theme']").forEach((r) => {
      r.addEventListener("change", (e) => { tempSettings.boardTheme = e.target.value; applyPreviewSettings(tempSettings); });
    });
    document.querySelectorAll("[name='display-theme']").forEach((r) => {
      r.addEventListener("change", (e) => { tempSettings.displayTheme = e.target.value; applyPreviewSettings(tempSettings); });
    });

    // Trainer & Openings buttons (12-tier Elo 400–2800)
    const syncTrainerLevelLabel = (lv) => {
      const info = (window.TRAINER_LEVELS || []).find((l) => l.level === lv);
      setText("trainer-level-label", info ? `Elo ${info.elo} — ${info.name}` : `Level ${lv}`);
      setText("trainer-level-desc", info ? info.description : "");
      if (window.trainerState && info) {
        window.trainerState.currentLevel = info.level;
      }
    };
    const trainerLevelEl = document.getElementById("trainer-level");
    if (trainerLevelEl) {
      syncTrainerLevelLabel(parseInt(trainerLevelEl.value || "5", 10));
      trainerLevelEl.addEventListener("input", function () {
        syncTrainerLevelLabel(parseInt(this.value, 10));
      });
    }
    document.getElementById("trainer-start-btn")?.addEventListener("click", startTrainerSession);
    document.getElementById("trainer-resign-btn")?.addEventListener("click", () => {
      if (typeof window.resignTrainer === "function") window.resignTrainer();
      setStatus("Anda menyerah. Klik Mulai untuk permainan baru.", "error");
    });

    document.getElementById("practice-opening-btn")?.addEventListener("click", () => {
      if (!openingSelectedId || typeof window.startOpeningPractice !== "function") return;
      stopOpeningAutoplay();
      clearAllHighlights();
      clearReviewOverlays();
      ensureBoard("start", "white", false);
      if (window.VartSound) window.VartSound.playGameStart();
      window.startOpeningPractice(openingSelectedId, board, "w", (type, msg) => {
        setStatus(msg, type === "error" ? "error" : (type === "success" ? "success" : "info"));
      });
    });

    document.getElementById("apply-filters-btn")?.addEventListener("click", () => loadPuzzle(pickNextPuzzle()));
    document.getElementById("next-puzzle-btn")?.addEventListener("click", () => loadPuzzle(pickNextPuzzle()));
    document.getElementById("retry-btn")?.addEventListener("click", () => {
      if (currentPuzzle) loadPuzzle(currentPuzzle);
    });
    document.getElementById("hint-btn")?.addEventListener("click", showHint);

    document.getElementById("puzzle-upload-file")?.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const rawText = String(reader.result || "");
          const validItems = typeof window.importExternalPuzzles === "function"
            ? window.importExternalPuzzles(rawText, file.name)
            : parseUploadedPuzzleText(rawText, file.name);
          if (!validItems.length) {
            setText("upload-status", "Tidak ada puzzle valid");
            setStatus("File tidak memuat puzzle valid (cek FEN & moves UCI).", "error");
            return;
          }
          window.PUZZLES = validItems.concat(Array.isArray(window.PUZZLES) ? window.PUZZLES : []);
          recentPuzzleIds = [];
          setText("upload-status", `${file.name} (+${validItems.length} puzzle)`);
          loadPuzzle(validItems[0]);
        } catch (err) {
          setText("upload-status", "Format file gagal dibaca");
          setStatus(`Gagal membaca file: ${err.message || err}`, "error");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("load-sample-btn")?.addEventListener("click", () => {
      const ta = document.getElementById("pgn-textarea");
      if (ta) {
        ta.value = window.SAMPLE_PGN_OPERA || "";
        setStatus("Contoh partai (madly_conch8 vs Vartminz) dimuat. Klik 'Analisis'.", "info");
      }
    });
    document.getElementById("analyze-btn")?.addEventListener("click", runReviewAnalysis);

    document.getElementById("nav-start")?.addEventListener("click", () => { stopReviewAutoplay(); goToReviewMove(-1); });
    document.getElementById("nav-prev-2")?.addEventListener("click", () => { stopReviewAutoplay(); stepReviewMoves(-2); });
    document.getElementById("nav-prev")?.addEventListener("click", () => { stopReviewAutoplay(); stepReviewMoves(doubleStepMode ? -2 : -1); });
    document.getElementById("nav-next")?.addEventListener("click", () => { stopReviewAutoplay(); stepReviewMoves(doubleStepMode ? 2 : 1); });
    document.getElementById("nav-next-2")?.addEventListener("click", () => { stopReviewAutoplay(); stepReviewMoves(2); });
    document.getElementById("nav-end")?.addEventListener("click", () => {
      stopReviewAutoplay();
      if (reviewAnalysis && reviewAnalysis.moves.length) {
        goToReviewMove(reviewAnalysis.moves.length - 1);
      }
    });
    document.getElementById("review-autoplay-btn")?.addEventListener("click", toggleReviewAutoplay);
    document.getElementById("review-double-step-btn")?.addEventListener("click", function () {
      doubleStepMode = !doubleStepMode;
      this.classList.toggle("active", doubleStepMode);
      setStatus(
        doubleStepMode
          ? "Mode 2× Aktif — sekali tekan langsung menjalankan 2 langkah (Putih & Hitam)."
          : "Mode 1× Aktif — berjalan satu langkah per tekan.",
        "info"
      );
    });
    document.getElementById("flip-btn")?.addEventListener("click", () => {
      reviewOrientation = reviewOrientation === "white" ? "black" : "white";
      if (calcMode && calcGame) {
        ensureBoard(calcGame.fen(), reviewOrientation, false);
      } else {
        goToReviewMove(reviewCursor);
      }
    });

    // Interaksi Pelatih Kucing (klik kucing, tips, cek ancaman, saran langkah)
    const catAvatar = document.getElementById("cat-coach-avatar");
    const catNotes = document.getElementById("coach-notes");
    const purrCat = (msg, mood = "celebrate", pill = "Meow! 🐾", speakText = "", speakOpts = null) => {
      if (catAvatar) {
        catAvatar.classList.remove("cat-purr");
        void catAvatar.offsetWidth;
        catAvatar.classList.add("cat-purr");
        setTimeout(() => catAvatar.classList.remove("cat-purr"), 1150);
      }
      setCatCoachMood(mood, pill);
      if (catNotes && msg) {
        catNotes.innerHTML = `<p>${msg}</p>`;
      }
      if (speakText && window.VartSound && typeof window.VartSound.speakNarration === "function") {
        window.VartSound.speakNarration(
          speakText,
          () => catAvatar?.classList.add("cat-talking"),
          () => catAvatar?.classList.remove("cat-talking"),
          speakOpts || undefined
        );
      }
    };

    catAvatar?.addEventListener("click", () => {
      const tip = typeof window.getPhaseCoachTip === "function"
        ? window.getPhaseCoachTip()
        : "Meow! Kuasai petak pusat dan lindungi Rajamu dengan rokade!";
      purrCat(`<strong>Meow! 🐾</strong> ${tip}`, "celebrate", "Semangat!", tip);
    });

    document.getElementById("cat-btn-tip")?.addEventListener("click", () => {
      const tip = typeof window.getPhaseCoachTip === "function"
        ? window.getPhaseCoachTip()
        : "Kembangkan kuda dan gajah lebih awal sebelum menyerang!";
      purrCat(`<strong>Tips Kucing:</strong> ${tip}`, "idle", "Tips 🐾", tip);
    });

    document.getElementById("cat-btn-threat")?.addEventListener("click", () => {
      const g = window.trainerState && window.trainerState.game;
      if (!g) {
        const msg = "Klik Mulai dulu supaya aku bisa memindai ancaman di papan.";
        purrCat("Meow! Klik <strong>Mulai</strong> dulu supaya aku bisa memindai ancaman di papan.", "idle", "Siap", msg);
        return;
      }
      const hist = g.history({ verbose: true });
      const last = hist.length ? hist[hist.length - 1] : null;
      if (g.in_check()) {
        const msg = "Awas Skak! Rajamu sedang terancam, segera lindungi, blokir, atau pindahkan Raja!";
        purrCat("<strong>Awas Skak!</strong> Rajamu sedang terancam — segera lindungi, blokir, atau pindahkan Raja!", "alert", "Bahaya!", msg);
      } else if (last && last.captured) {
        const msg = `Waspada! Lawan baru saja memakan di ${last.to}. Periksa apakah ada bidak lain yang menggantung!`;
        purrCat(`<strong>Waspada!</strong> Lawan baru saja memakan di <strong>${last.to}</strong> (${last.san}). Periksa apakah ada bidak lain yang menggantung!`, "alert", "Waspada", msg, { fallbackClipId: "threat_capture" });
      } else if (last) {
        const msg = `Langkah terakhir dari ${last.from} ke ${last.to}. Perhatikan jalur baru yang terbuka!`;
        purrCat(`Langkah terakhir <strong>${last.san}</strong> (dari <strong>${last.from}</strong> ke <strong>${last.to}</strong>). Perhatikan jalur baru yang terbuka!`, "thinking", "Pantau", msg, { fallbackClipId: "threat_move" });
      } else {
        const msg = "Papan masih aman, fokus rebut pusat dan aktifkan perwira ringan!";
        purrCat("Papan masih aman — fokus rebut pusat dan aktifkan perwira ringan!", "idle", "Aman", msg);
      }
    });

    // Hanya klik kiri yang boleh menggerakkan bidak; klik kanan (di mana saja) & klik kiri ditahan di petak kosong menggambar panah hijau bebas (opacity 75%)
    const boardStage = document.getElementById("board-stage");
    if (boardStage) {
      let arrowDragButton = null;

      boardStage.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      }, true);

      // Blokir klik kanan/tengah di capture phase agar chessboard.js tidak pernah mengangkat atau menggerakkan bidak
      // (tidak memanggil preventDefault pada pointerdown agar mousedown klik kanan tetap selalu terpicu)
      boardStage.addEventListener("click", (e) => {
        if (e.button !== 0) {
          e.preventDefault();
          e.stopImmediatePropagation();
          e.stopPropagation();
        }
      }, true);

      boardStage.addEventListener("mousedown", (e) => {
        if (e.button !== 0) {
          e.preventDefault();
          e.stopImmediatePropagation();
          e.stopPropagation();
          if (e.button === 2) {
            arrowDragButton = 2;
            rightDragActive = true;
            rightDragStartSq = getSquareAtClientPoint(e.clientX, e.clientY);
            rightDragPoints = rightDragStartSq ? [rightDragStartSq] : [];
            renderUserArrows(true);
          }
          return;
        }

        // Klik kiri TIDAK memunculkan garis oren — hanya menggerakkan bidak atau membersihkan panah/lingkaran
        if (userArrows.length || userCircles.length) {
          clearUserArrows();
        }
      }, true);

      window.addEventListener("mousemove", (e) => {
        if (!rightDragActive) return;
        const sq = getSquareAtClientPoint(e.clientX, e.clientY);
        if (!sq) return;
        if (rightDragPoints[rightDragPoints.length - 1] !== sq) {
          rightDragPoints.push(sq);
          renderUserArrows(true);
        }
      }, true);

      window.addEventListener("mouseup", (e) => {
        if (!rightDragActive || e.button !== arrowDragButton) return;
        const endSq = getSquareAtClientPoint(e.clientX, e.clientY);
        if (endSq && rightDragPoints[rightDragPoints.length - 1] !== endSq) {
          rightDragPoints.push(endSq);
        }

        const btnUsed = arrowDragButton;
        const startSq = rightDragStartSq;
        const cleanSquares = simplifySquaresPath(rightDragPoints);
        arrowDragButton = null;
        rightDragActive = false;
        rightDragStartSq = null;
        rightDragPoints = [];

        if (cleanSquares.length < 2) {
          if (btnUsed === 0) {
            clearUserArrows();
            return;
          }
          if (btnUsed === 2 && activeMode === "review" && calcMode) {
            exitCalcMode(true);
            return;
          }
          if (startSq) {
            const idx = userCircles.indexOf(startSq);
            if (idx >= 0) userCircles.splice(idx, 1);
            else userCircles.push(startSq);
          }
        } else {
          const sig = cleanSquares.join(">");
          const existingIdx = userArrows.findIndex((a) => a.squares.join(">") === sig);
          if (existingIdx >= 0) userArrows.splice(existingIdx, 1);
          else userArrows.push({ squares: cleanSquares });
        }
        renderUserArrows(false);
      }, true);
    }

    document.getElementById("hamburger-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      document.getElementById("left-nav")?.classList.toggle("open");
    });

    // Khusus perangkat mobile/HP: ketuk di luar menu kiri untuk menutup tab kiri,
    // serta ketuk di mana saja (di luar bidak/langkah legal) untuk membatalkan Mode Kalkulasi
    const isMobileDevice = () =>
      window.matchMedia("(max-width: 820px)").matches ||
      window.matchMedia("(pointer: coarse)").matches;

    document.querySelectorAll("#left-nav .nav-btn, #left-nav .logo-area, #open-settings").forEach((el) => {
      el.addEventListener("click", () => {
        document.getElementById("left-nav")?.classList.remove("open");
      });
    });

    document.addEventListener("click", (e) => {
      const leftNav = document.getElementById("left-nav");
      const hamBtn = document.getElementById("hamburger-btn");
      if (leftNav && leftNav.classList.contains("open")) {
        if (!leftNav.contains(e.target) && !(hamBtn && hamBtn.contains(e.target))) {
          leftNav.classList.remove("open");
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }
    }, true);

    document.addEventListener("click", (e) => {
      if (!isMobileDevice()) return;
      if (activeMode !== "review" || !calcMode) return;
      const target = e.target;
      if (!target || !target.closest) return;
      if (target.closest("#left-nav") || target.closest("#hamburger-btn")) return;

      const sqEl = target.closest("#chessboard .square-55d63");
      if (sqEl) {
        const hasPiece = !!sqEl.querySelector(".piece-417db");
        const isLegal = sqEl.classList.contains("sq-legal-dot") || sqEl.classList.contains("sq-legal-capture");
        if (hasPiece || isLegal) return;
      }
      exitCalcMode(true);
    });

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;

      if (activeMode === "openings") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stopOpeningAutoplay();
          goToOpeningStep(openingStepIdx + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          stopOpeningAutoplay();
          goToOpeningStep(openingStepIdx - 1);
        }
        return;
      }

      if (activeMode !== "review") return;

      if (calcMode && calcGame) {
        if (e.key === "Escape") {
          e.preventDefault();
          exitCalcMode(true);
          return;
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          const undone = calcGame.undo();
          if (undone) {
            calcSelectedSquare = null;
            clearMoveIndicators();
            ensureBoard(calcGame.fen(), reviewOrientation, true);
          }
        }
        return;
      }

      if (!reviewAnalysis || !Array.isArray(reviewAnalysis.moves) || !reviewAnalysis.moves.length) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        stopReviewAutoplay();
        stepReviewMoves(doubleStepMode ? 2 : 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stopReviewAutoplay();
        stepReviewMoves(doubleStepMode ? -2 : -1);
      } else if (e.key === "Home") {
        e.preventDefault();
        stopReviewAutoplay();
        goToReviewMove(-1);
      } else if (e.key === "End") {
        e.preventDefault();
        stopReviewAutoplay();
        goToReviewMove(reviewAnalysis.moves.length - 1);
      }
    });

    if (window.$) {
      $("#chessboard").on("click", ".square-55d63", function () {
        if (activeMode === "review") {
          const sq = $(this).attr("data-square");
          if (!sq) return;
          const g = (calcMode && calcGame)
            ? calcGame
            : new Chess(getReviewFenAt(reviewCursor) === "start" ? undefined : getReviewFenAt(reviewCursor));

          if (calcSelectedSquare && calcSelectedSquare !== sq) {
            if (!calcMode || !calcGame) {
              const testMv = g.move({ from: calcSelectedSquare, to: sq, promotion: "q" });
              if (testMv) {
                const fromSq = calcSelectedSquare;
                calcSelectedSquare = null;
                clearMoveIndicators();
                const nextHist =
                  reviewAnalysis && Array.isArray(reviewAnalysis.moves) && reviewCursor + 1 < reviewAnalysis.moves.length
                    ? reviewAnalysis.moves[reviewCursor + 1]
                    : null;
                if (nextHist && nextHist.from === testMv.from && nextHist.to === testMv.to) {
                  goToReviewMove(reviewCursor + 1);
                } else {
                  enterCalcMode(getReviewFenAt(reviewCursor), { from: fromSq, to: sq });
                }
                return;
              }
            } else {
              const mv = calcGame.move({ from: calcSelectedSquare, to: sq, promotion: "q" });
              if (mv) {
                calcSelectedSquare = null;
                clearMoveIndicators();
                ensureBoard(calcGame.fen(), reviewOrientation, false);
                highlightLastMove(mv.from, mv.to);
                if (window.VartSound) window.VartSound.playForMove(mv);
                return;
              }
            }
          }

          const cp = g.get(sq);
          clearMoveIndicators();
          if (cp && cp.color === g.turn() && calcSelectedSquare !== sq) {
            calcSelectedSquare = sq;
            $(`#chessboard .square-${sq}`).addClass("sq-origin-yellow");
            g.moves({ square: sq, verbose: true }).forEach((m) => {
              $(`#chessboard .square-${m.to}`).addClass(g.get(m.to) ? "sq-legal-capture" : "sq-legal-dot");
            });
          } else {
            calcSelectedSquare = null;
          }
          return;
        }

        if (activeMode === "trainer" && window.trainerState && window.trainerState.isActive && !window.trainerState.gameOver && !window.trainerState.isThinking) {
          const g = window.trainerState.game;
          if (!g || g.turn() !== window.trainerState.playerColor) return;
          const sq = $(this).attr("data-square");
          if (!sq) return;
          if (trainerSelectedSquare && trainerSelectedSquare !== sq) {
            const res = window.handleTrainerPlayerMove(trainerSelectedSquare, sq, "q");
            if (res === "valid" || res === "gameover") {
              trainerSelectedSquare = null;
              clearMoveIndicators();
              setTimeout(updateTrainerCoachUI, 60);
              setTimeout(updateTrainerCoachUI, 520);
              return;
            }
          }
          const tp = g.get(sq);
          clearMoveIndicators();
          if (tp && tp.color === window.trainerState.playerColor && trainerSelectedSquare !== sq) {
            trainerSelectedSquare = sq;
            $(`#chessboard .square-${sq}`).addClass("sq-origin-yellow");
            g.moves({ square: sq, verbose: true }).forEach((m) => {
              $(`#chessboard .square-${m.to}`).addClass(g.get(m.to) ? "sq-legal-capture" : "sq-legal-dot");
            });
          } else {
            trainerSelectedSquare = null;
          }
          return;
        }

        if (activeMode === "openings" && window.openingPracticeState && window.openingPracticeState.isActive) {
          const g = window.openingPracticeState.practiceGame;
          if (!g || g.turn() !== window.openingPracticeState.playerSide) return;
          const sq = $(this).attr("data-square");
          if (!sq) return;
          if (openingSelectedSquare && openingSelectedSquare !== sq) {
            const res = window.handleOpeningMove(openingSelectedSquare, sq, board);
            if (res === "correct" || res === "complete") {
              openingSelectedSquare = null;
              clearMoveIndicators();
              return;
            }
          }
          const opPiece = g.get(sq);
          clearMoveIndicators();
          if (opPiece && opPiece.color === window.openingPracticeState.playerSide && openingSelectedSquare !== sq) {
            openingSelectedSquare = sq;
            $(`#chessboard .square-${sq}`).addClass("sq-origin-yellow");
            g.moves({ square: sq, verbose: true }).forEach((m) => {
              $(`#chessboard .square-${m.to}`).addClass(g.get(m.to) ? "sq-legal-capture" : "sq-legal-dot");
            });
          } else {
            openingSelectedSquare = null;
          }
          return;
        }

        if (activeMode !== "puzzles") return;
        if (puzzleState !== "playing" || puzzleGame.turn() !== playerColor) return;
        const sq = $(this).attr("data-square");
        if (!sq) return;

        if (pSelectedSquare && pSelectedSquare !== sq) {
          const res = handlePlayerMove(pSelectedSquare, sq, undefined, false);
          if (res === "valid" || res === "pending_promotion") return;
        }

        const piece = puzzleGame.get(sq);
        if (piece && piece.color === playerColor) {
          if (pSelectedSquare === sq) clearSelection();
          else selectSquare(sq);
        } else {
          clearSelection();
        }
      });
    }

    document.querySelectorAll(".promo-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!pPendingPromo) return;
        const { from, to } = pPendingPromo;
        const promo = btn.dataset.piece || "q";
        closePromoModal();
        handlePlayerMove(from, to, promo, false);
      });
    });

    window.addEventListener("resize", () => {
      if (board && typeof board.resize === "function") {
        board.resize();
        if (activeMode === "review" && reviewAnalysis && !calcMode) {
          goToReviewMove(reviewCursor);
        }
      }
    });
  }

  function initApp() {
    loadSettings();
    applySettings();
    bindEvents();
    switchMode("puzzles");
    loadPuzzle(pickNextPuzzle());

    // Hilangkan layar preloader setelah animasi pembuka selesai
    setTimeout(() => {
      document.getElementById("page-loader")?.classList.add("done");
    }, 950);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
