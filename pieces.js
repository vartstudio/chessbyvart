/**
 * vart studio — pieces.js
 * 1. 20 Gaya Bidak Catur Tajam & Beragam (bekerja penuh secara lokal/offline)
 * 2. 12 Tema Papan Organik (serat kayu feTurbulence, marmer, batu, felt — sambungan rapi)
 */
"use strict";

(function () {
  const WIKIPEDIA_URL =
    "https://cdn.jsdelivr.net/gh/oakmac/chessboardjs@v1.0.0/website/img/chesspieces/wikipedia/{piece}.png";

  const PIECE_STYLES = {
    cburnett:  { w1: "#ffffff", w2: "#dcd7cc", ws: "#23211e", b1: "#4a4742", b2: "#1b1917", bs: "#0d0c0b", aw: "#c9c2b2", ab: "#7a756c" },
    merida:    { w1: "#f7f1e1", w2: "#d8c9a8", ws: "#2d2418", b1: "#5b4432", b2: "#261b12", bs: "#140d08", aw: "#b8a37e", ab: "#9b7a5a" },
    fantasy:   { w1: "#fff8e1", w2: "#e8c872", ws: "#4a360c", b1: "#3d4659", b2: "#161c29", bs: "#0b0e16", aw: "#c4962c", ab: "#7888a8" },
    wood:      { w1: "#f4dbb8", w2: "#cfa46e", ws: "#3b2310", b1: "#734625", b2: "#3b200d", bs: "#1a0c04", aw: "#b0824a", ab: "#a8744d" },
    glass:     { w1: "#f0f9ff", w2: "#bae6fd", ws: "#0c4a6e", b1: "#334155", b2: "#0f172a", bs: "#020617", aw: "#7dd3fc", ab: "#64748b" },
    graphite:  { w1: "#f1f5f9", w2: "#cbd5e1", ws: "#1e293b", b1: "#3f3f46", b2: "#18181b", bs: "#09090b", aw: "#94a3b8", ab: "#71717a" },
    emerald:   { w1: "#f4f9f1", w2: "#cfe0c3", ws: "#1a3314", b1: "#2d523a", b2: "#13291b", bs: "#08140c", aw: "#8fb37b", ab: "#669c79" },
    marble:    { w1: "#faf8f5", w2: "#ded9ce", ws: "#33302c", b1: "#525860", b2: "#22262b", bs: "#0f1114", aw: "#bfb8aa", ab: "#848c96" },
    bronze:    { w1: "#fde6c4", w2: "#d49454", ws: "#4a270b", b1: "#6b3e26", b2: "#2e180c", bs: "#170a04", aw: "#b57438", ab: "#9c6344" },
    ocean:     { w1: "#ecfeff", w2: "#a5f3fc", ws: "#164e63", b1: "#1e4d6b", b2: "#0c2538", bs: "#05131f", aw: "#22d3ee", ab: "#38bdf8" },
    crimson:   { w1: "#fff1f2", w2: "#fecdd3", ws: "#6b1224", b1: "#7f1d1d", b2: "#3b0a0a", bs: "#1c0404", aw: "#fb7185", ab: "#b91c1c" },
    gold:      { w1: "#fef9c3", w2: "#eab308", ws: "#713f12", b1: "#44403c", b2: "#1c1917", bs: "#0c0a09", aw: "#ca8a04", ab: "#a8a29e" },
    ivory:     { w1: "#fdfbf0", w2: "#e8dfc2", ws: "#3b3222", b1: "#4d3e2c", b2: "#211911", bs: "#0f0b07", aw: "#c9bc96", ab: "#826b50" },
    neon:      { w1: "#111827", w2: "#1f2937", ws: "#22d3ee", b1: "#0f172a", b2: "#020617", bs: "#f59e0b", aw: "#67e8f9", ab: "#fbbf24" },
    sketch:    { w1: "#ffffff", w2: "#f3f4f6", ws: "#111827", b1: "#6b7280", b2: "#374151", bs: "#111827", aw: "#9ca3af", ab: "#d1d5db" },
    vintage:   { w1: "#f5ebd6", w2: "#cbb68d", ws: "#3d2e18", b1: "#6b5438", b2: "#362817", bs: "#1a130b", aw: "#a68e63", ab: "#8f7553" },
    pearl:     { w1: "#ffffff", w2: "#e2e8f0", ws: "#475569", b1: "#334155", b2: "#0f172a", bs: "#020617", aw: "#cbd5e1", ab: "#94a3b8" },
    amber:     { w1: "#fff7ed", w2: "#fed7aa", ws: "#7c2d12", b1: "#78350f", b2: "#451a03", bs: "#1c0a00", aw: "#fb923c", ab: "#b45309" }
  };

  function getPixelSvgMarkup(type, isWhite) {
    const fill = isWhite ? "#f8f4e8" : "#2b2927";
    const shade = isWhite ? "#cfc7b4" : "#141312";
    const stroke = isWhite ? "#2b2927" : "#000000";
    const grids = {
      P: `<rect x="18" y="10" width="9" height="9" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="16" y="19" width="13" height="8" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="12" y="27" width="21" height="9" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>`,
      R: `<rect x="12" y="9" width="5" height="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="20" y="9" width="5" height="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="28" y="9" width="5" height="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="12" y="14" width="21" height="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="15" y="20" width="15" height="10" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="11" y="30" width="23" height="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`,
      N: `<rect x="16" y="9" width="14" height="7" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="13" y="16" width="18" height="7" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="18" y="23" width="13" height="7" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="12" y="30" width="22" height="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`,
      B: `<rect x="20" y="7" width="5" height="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="16" y="12" width="13" height="10" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="14" y="22" width="17" height="8" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="11" y="30" width="23" height="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`,
      Q: `<rect x="10" y="10" width="4" height="5" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="20.5" y="8" width="4" height="6" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="31" y="10" width="4" height="5" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="11" y="15" width="23" height="15" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="11" y="30" width="23" height="6" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>`,
      K: `<rect x="20.5" y="6" width="4" height="8" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="17.5" y="8.5" width="10" height="3.5" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="12" y="14" width="21" height="16" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="11" y="30" width="23" height="6" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>`
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" shape-rendering="crispEdges">${grids[type] || grids.P}</svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function getMinimalSvgMarkup(type, isWhite) {
    const fill = isWhite ? "#f8fafc" : "#1e293b";
    const stroke = isWhite ? "#0f172a" : "#94a3b8";
    const shapes = {
      P: `<circle cx="22.5" cy="14" r="5.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <path d="M14 35l4-13h9l4 13z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`,
      R: `<rect x="13" y="11" width="19" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <rect x="16" y="18" width="13" height="12" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <rect x="12" y="30" width="21" height="6" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`,
      N: `<path d="M14 35l3-14-4-3 7-8 10 3 2 22z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`,
      B: `<circle cx="22.5" cy="9.5" r="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <path d="M16 35l6.5-21 6.5 21z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`,
      Q: `<polygon points="10,14 17,24 22.5,11 28,24 35,14 31,35 14,35" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`,
      K: `<path d="M22.5 7v8M18.5 11h8" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="13" y="16" width="19" height="19" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">${shapes[type] || shapes.P}</svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function getPieceSvgMarkup(type, isWhite, styleKey) {
    if (styleKey === "pixel") return getPixelSvgMarkup(type, isWhite);
    if (styleKey === "minimal") return getMinimalSvgMarkup(type, isWhite);

    const s = PIECE_STYLES[styleKey] || PIECE_STYLES.cburnett;
    const f1 = isWhite ? s.w1 : s.b1;
    const f2 = isWhite ? s.w2 : s.b2;
    const stroke = isWhite ? s.ws : s.bs;
    const accent = isWhite ? s.aw : s.ab;
    const gradId = `g_${styleKey}_${isWhite ? "w" : "b"}_${type}`;

    const shapes = {
      P: `<path d="M22.5 9c-2.2 0-4 1.8-4 4 0 .9.3 1.7.8 2.4-2 .9-3.3 2.9-3.3 5.1 0 2 1 3.8 2.6 4.8-3.1 1.3-5.6 4.7-5.6 10.2h19c0-5.5-2.5-8.9-5.6-10.2 1.6-1 2.6-2.8 2.6-4.8 0-2.2-1.3-4.2-3.3-5.1.5-.7.8-1.5.8-2.4 0-2.2-1.8-4-4-4z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M15.5 32.5h14" stroke="${accent}" stroke-width="1.4" stroke-linecap="round"/>`,
      R: `<path d="M12 10h4v3h3v-3h7v3h3v-3h4v6l-3 2v11l3 3.5V36H12v-3.5l3-3.5V18l-3-2v-6z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M15 18h15M15 29h15M13 33.5h19" stroke="${accent}" stroke-width="1.3" stroke-linecap="round"/>`,
      N: `<path d="M22 10c4.5 0 9.5 3.5 10.5 11 .6 4.5-.5 9.5-1.5 14H13c0-3.5 2-5.5 4.5-7.5 1.8-1.4 3.5-2.5 3.5-4.5-1.5.8-3.8 1.5-5.5 1-1.5-.5-2.2-1.8-1.5-3.2 1-2.2 3.2-4.8 4.8-6.5L17 11l2.5 1.5C20.3 10.9 21.1 10 22 10z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="19" cy="16.5" r="1.3" fill="${stroke}"/>
          <path d="M14.5 32.5h15.5" stroke="${accent}" stroke-width="1.4" stroke-linecap="round"/>`,
      B: `<path d="M22.5 7.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM17 16c0-2.5 2.5-4.5 5.5-4.5S28 13.5 28 16c0 2.8-2.2 4.8-2.2 7.5 0 2 1.2 3.2 2.2 4.5H17c1-1.3 2.2-2.5 2.2-4.5C19.2 20.8 17 18.8 17 16zm-4 16.5c3-1.8 6.3-2.5 9.5-2.5s6.5.7 9.5 2.5v3H13v-3z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M22.5 15.5v5M20 18h5" stroke="${accent}" stroke-width="1.5" stroke-linecap="round"/>`,
      Q: `<path d="M9 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7-3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm6.5-1.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm6.5 1.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM10.5 18.5l4.5 9 2.5-11 5 11 5-11 2.5 11 4.5-9-3 14.5H13.5l-3-14.5z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
          <rect x="12.5" y="33" width="20" height="3.2" rx="1.2" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.4"/>`,
      K: `<path d="M22.5 6v6M19.5 8.5h6M16 15.5c0-2.8 3-4.5 6.5-4.5s6.5 1.7 6.5 4.5c0 2.4-1.5 4.2-3 5.5v3h-7v-3c-1.5-1.3-3-3.1-3-5.5z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M11.5 25c0-3 3.5-5 7-4 1.5.5 2.5 1.6 4 3 1.5-1.4 2.5-2.5 4-3 3.5-1 7 1 7 4 0 3.5-2.5 6.2-4.5 8H16c-2-1.8-4.5-4.5-4.5-8z" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="13" y="33" width="19" height="3.2" rx="1.2" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1.4"/>`
    };

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
      <defs>
        <linearGradient id="${gradId}" x1="15%" y1="10%" x2="85%" y2="95%">
          <stop offset="0%" stop-color="${f1}"/>
          <stop offset="100%" stop-color="${f2}"/>
        </linearGradient>
      </defs>
      <g>${shapes[type] || shapes.P}</g>
    </svg>`;

    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  // Injeksi SVG Filter untuk efek ukiran 3D & serat kayu langsung pada bidak Wikipedia
  function ensurePieceSvgFilters() {
    if (typeof document === "undefined" || document.getElementById("vart-piece-svg-filters")) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("id", "vart-piece-svg-filters");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;pointer-events:none;overflow:hidden;";
    svg.innerHTML = `
      <defs>
        <filter id="wiki-carved-relief" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="blur"/>
          <feDiffuseLighting in="blur" surfaceScale="2.4" diffuseConstant="1.15" lighting-color="#ffffff" result="light">
            <feDistantLight azimuth="225" elevation="56"/>
          </feDiffuseLighting>
          <feComposite in="light" in2="SourceAlpha" operator="in" result="litAlpha"/>
          <feBlend in="SourceGraphic" in2="litAlpha" mode="multiply" result="shaded"/>
          <feComposite in="shaded" in2="SourceAlpha" operator="in"/>
        </filter>
        <filter id="wiki-wood-carved" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.22" numOctaves="3" seed="9" result="grain"/>
          <feColorMatrix in="grain" type="saturate" values="0" result="monoGrain"/>
          <feBlend in="SourceGraphic" in2="monoGrain" mode="soft-light" result="woodBase"/>
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="blur"/>
          <feDiffuseLighting in="blur" surfaceScale="2.2" diffuseConstant="1.15" lighting-color="#fff4e0" result="light">
            <feDistantLight azimuth="225" elevation="54"/>
          </feDiffuseLighting>
          <feBlend in="woodBase" in2="light" mode="multiply" result="litWood"/>
          <feComposite in="litWood" in2="SourceAlpha" operator="in"/>
        </filter>
      </defs>
    `;
    const mount = () => {
      if (document.body && !document.getElementById("vart-piece-svg-filters")) {
        document.body.appendChild(svg);
      }
    };
    if (document.body) mount();
    else document.addEventListener("DOMContentLoaded", mount);
  }
  ensurePieceSvgFilters();

  const WIKI_VARIANTS = {
    wikipedia:         { label: "Wiki Klasik",     wFilter: "", bFilter: "" },
    wiki_carved:       { label: "Wiki Ukiran",     wFilter: "contrast(1.16) brightness(0.98) drop-shadow(1px 2px 1px rgba(0,0,0,0.48)) drop-shadow(-1px -1px 0px rgba(255,255,255,0.42))", bFilter: "brightness(1.22) contrast(1.18) drop-shadow(1px 2px 1px rgba(0,0,0,0.65)) drop-shadow(-1px -1px 0px rgba(255,255,255,0.22))" },
    wiki_wood:         { label: "Wiki Kayu",       wFilter: "sepia(0.62) saturate(1.55) hue-rotate(-6deg) contrast(1.10) drop-shadow(1px 2px 1px rgba(45,20,5,0.5))", bFilter: "sepia(0.95) saturate(1.95) hue-rotate(-14deg) brightness(1.42) contrast(1.14) drop-shadow(1px 2px 1px rgba(25,10,2,0.65))" },
    wiki_walnut:       { label: "Wiki Kenari",     wFilter: "sepia(0.45) saturate(1.30) brightness(1.00) contrast(1.12) drop-shadow(1px 2px 1px rgba(40,20,8,0.45))", bFilter: "sepia(0.90) saturate(1.60) hue-rotate(-12deg) brightness(1.32) contrast(1.15) drop-shadow(1px 2px 1px rgba(20,10,4,0.62))" },
    wiki_marble_carved:{ label: "Wiki Marmer",     wFilter: "contrast(1.14) brightness(1.02) drop-shadow(1px 2px 1px rgba(0,0,0,0.42)) drop-shadow(-1px -1px 0px rgba(255,255,255,0.55))", bFilter: "brightness(1.38) contrast(1.12) drop-shadow(1px 2px 1px rgba(0,0,0,0.58)) drop-shadow(-1px -1px 0px rgba(255,255,255,0.24))" },
    wiki_ivory:        { label: "Wiki Gading",     wFilter: "sepia(0.38) saturate(1.2) brightness(1.02)", bFilter: "sepia(0.85) hue-rotate(-12deg) saturate(1.6) brightness(1.38)" },
    wiki_gold:         { label: "Wiki Emas",       wFilter: "sepia(0.88) saturate(2.4) hue-rotate(6deg) contrast(1.10) drop-shadow(1px 2px 1px rgba(60,35,0,0.5))", bFilter: "contrast(1.16) brightness(1.14) drop-shadow(1px 2px 1px rgba(0,0,0,0.55))" },
    wiki_emerald:      { label: "Wiki Zamrud",     wFilter: "sepia(0.22) hue-rotate(70deg) brightness(1.02)", bFilter: "sepia(0.9) hue-rotate(92deg) saturate(1.85) brightness(1.28)" },
    wiki_ocean:        { label: "Wiki Samudra",    wFilter: "sepia(0.35) hue-rotate(165deg) saturate(1.6)", bFilter: "sepia(0.9) hue-rotate(175deg) saturate(2.1) brightness(1.26)" },
    wiki_crimson:      { label: "Wiki Rubi",       wFilter: "sepia(0.25) hue-rotate(310deg) saturate(1.3)", bFilter: "sepia(0.9) hue-rotate(318deg) saturate(2.2) brightness(1.24)" },
    wiki_royal:        { label: "Wiki Kerajaan",   wFilter: "sepia(0.28) hue-rotate(230deg) saturate(1.4)", bFilter: "sepia(0.9) hue-rotate(235deg) saturate(2.0) brightness(1.30)" },
    wiki_bronze:       { label: "Wiki Perunggu",   wFilter: "sepia(0.68) saturate(1.55) hue-rotate(-12deg) contrast(1.12)", bFilter: "sepia(0.88) saturate(1.85) hue-rotate(-15deg) brightness(1.36) contrast(1.14)" },
    wiki_silver:       { label: "Wiki Perak",      wFilter: "contrast(1.12) brightness(1.04)", bFilter: "brightness(1.45) contrast(0.95)" },
    wiki_neon:         { label: "Wiki Neon",       wFilter: "drop-shadow(0 0 5px rgba(34,211,238,0.8))", bFilter: "drop-shadow(0 0 5px rgba(245,158,11,0.8))" }
  };

  function createPieceThemeFn(pieceSetKey) {
    if (!pieceSetKey || pieceSetKey === "wikipedia" || WIKI_VARIANTS[pieceSetKey]) {
      return WIKIPEDIA_URL;
    }
    return function (piece) {
      const isWhite = piece[0] === "w";
      const type = piece[1];
      return getPieceSvgMarkup(type, isWhite, pieceSetKey);
    };
  }

  function getPieceCssFilters(pieceSetKey) {
    return WIKI_VARIANTS[pieceSetKey] || { wFilter: "", bFilter: "" };
  }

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

  window.VartPieces = {
    createPieceThemeFn,
    getPieceCssFilters,
    getPieceSvgMarkup,
    WIKI_VARIANTS,
    BOARD_THEMES
  };
})();
