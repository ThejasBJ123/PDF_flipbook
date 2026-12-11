import { PAGE_FLIP_RUNTIME } from './pageFlipRuntime.js';
import { COMPANY_NAME, GUIDE_TITLE, COMPANY_LOGO_DATA_URL } from './brandConfig.js';

/**
 * Build a self-contained single-file HTML flipbook containing all converted pages
 * with full StPageFlip 3D corner-curl physics, startup percentage loader,
 * Kaizentrix Global Solutions branding, mobile + desktop side arrows, and zoom controls.
 */
export function buildStandaloneHtml(pages, title = GUIDE_TITLE) {
  const safeTitle = String(title).replace(/[<>&"]/g, (ch) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
  }[ch]));

  const serializedPages = JSON.stringify(
    pages.map((p, idx) => ({
      src: p.dataUrl,
      width: p.width,
      height: p.height,
      label: p.label || `Page ${idx + 1}`,
    }))
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${safeTitle} — ${COMPANY_NAME}</title>
  <style>
    :root {
      --bg: radial-gradient(circle at 50% 42%, #232836 0%, #0d0f14 78%);
      --surface: rgba(23, 27, 36, 0.9);
      --surface-solid: #181c25;
      --border: rgba(255, 255, 255, 0.12);
      --border-strong: rgba(255, 255, 255, 0.2);
      --text: #f4f1ea;
      --muted: #9ea7b6;
      --accent: #e0a458;
      --accent-strong: #f0b96e;
      --accent-ink: #141210;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    html, body {
      height: 100%;
      width: 100%;
      overflow: hidden;
      background: #0d0f14;
      background-image: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    /* Instant First-Paint Startup Loader */
    .startup-loader {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: #0d0f14;
      background-image: var(--bg);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      transition: opacity 0.32s ease, visibility 0.32s ease;
    }
    .startup-loader.is-done {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
    .loader-card {
      width: 100%;
      max-width: 340px;
      background: rgba(23, 27, 36, 0.92);
      border: 1px solid var(--border-strong);
      border-radius: 20px;
      padding: 26px 24px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
    }
    .loader-logo {
      width: 140px;
      height: auto;
      margin: 0 auto 14px;
      background: #ffffff;
      padding: 8px 12px;
      border-radius: 12px;
      display: block;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      animation: pulseBook 1.8s ease-in-out infinite;
    }
    .loader-company {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 4px;
    }
    @keyframes pulseBook {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.06); }
    }
    .loader-title {
      font-size: 14px;
      font-weight: 650;
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .loader-pct {
      font-size: 32px;
      font-weight: 800;
      color: var(--accent);
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      margin: 6px 0 10px;
    }
    .loader-sub {
      font-size: 12px;
      color: var(--muted);
      margin-bottom: 14px;
    }
    .loader-track {
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      overflow: hidden;
    }
    .loader-fill {
      width: 4%;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--accent), var(--accent-strong));
      transition: width 0.14s ease-out;
    }

    .app {
      height: 100dvh;
      width: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      padding-bottom: env(safe-area-inset-bottom, 0px);
    }

    /* Header */
    header {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 18px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      backdrop-filter: blur(12px);
      z-index: 20;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .brand-logo {
      height: 36px;
      width: auto;
      max-width: 84px;
      background: #ffffff;
      padding: 3px 6px;
      border-radius: 8px;
      object-fit: contain;
      display: block;
      flex-shrink: 0;
    }
    .brand-copy {
      display: flex;
      flex-direction: column;
      min-width: 0;
      line-height: 1.15;
    }
    .brand-company {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.03em;
      color: var(--accent);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    header h1 {
      font-size: 15px;
      font-weight: 650;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .header-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .badge {
      font-size: 12px;
      font-weight: 600;
      color: var(--accent);
      background: rgba(224, 164, 88, 0.14);
      border: 1px solid rgba(224, 164, 88, 0.3);
      padding: 4px 10px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .hint-pill {
      font-size: 12px;
      color: var(--muted);
    }

    /* Main Stage */
    .stage {
      flex: 1 1 auto;
      min-height: 0;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px 68px 82px;
      overflow: auto;
      -webkit-overflow-scrolling: touch;
    }
    .stage.is-zoomed {
      align-items: flex-start;
      justify-content: flex-start;
      padding: 18px 24px 96px;
    }
    .book-stage {
      margin: auto;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translateZ(0);
      will-change: transform;
    }
    .flipbook-host {
      width: 100%;
      height: 100%;
    }
    .book-page {
      background: #ffffff;
      overflow: hidden;
      user-select: none;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(0, 0, 0, 0.08);
      will-change: transform;
    }
    .book-page img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      background: #ffffff;
      pointer-events: none;
    }
    .book-page__spine {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 28px;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .book-page.--left .book-page__spine {
      right: 0;
      opacity: 1;
      background: linear-gradient(to left, rgba(0, 0, 0, 0.24), rgba(0, 0, 0, 0.05) 45%, transparent);
    }
    .book-page.--right .book-page__spine {
      left: 0;
      opacity: 1;
      background: linear-gradient(to right, rgba(0, 0, 0, 0.24), rgba(0, 0, 0, 0.05) 45%, transparent);
    }

    /* Side Navigation Arrows (Desktop & Mobile) */
    .side-nav {
      position: fixed;
      top: 50%;
      transform: translateY(-50%);
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid var(--border-strong);
      background: rgba(23, 27, 36, 0.84);
      color: var(--text);
      display: grid;
      place-items: center;
      cursor: pointer;
      z-index: 22;
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      transition: transform 0.16s ease, background 0.16s ease, color 0.16s ease, opacity 0.16s ease;
    }
    .side-nav:hover:not(:disabled) {
      background: var(--accent);
      color: var(--accent-ink);
      border-color: var(--accent);
      transform: translateY(-50%) scale(1.06);
    }
    .side-nav:active:not(:disabled) {
      transform: translateY(-50%) scale(0.95);
    }
    .side-nav:disabled { opacity: 0.22; cursor: not-allowed; }
    .side-nav.prev { left: 16px; }
    .side-nav.next { right: 16px; }

    /* Bottom Dock */
    .controls {
      position: fixed;
      bottom: max(14px, env(safe-area-inset-bottom, 14px));
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 6px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      padding: 6px 12px;
      border-radius: 16px;
      backdrop-filter: blur(16px);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
      z-index: 25;
      max-width: calc(100vw - 20px);
    }
    .ctrl-btn {
      height: 36px;
      min-width: 36px;
      padding: 0 11px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: rgba(255, 255, 255, 0.06);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
    }
    .ctrl-btn:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.14);
      border-color: var(--border-strong);
    }
    .ctrl-btn:active:not(:disabled) {
      transform: scale(0.95);
    }
    .ctrl-btn.is-active {
      background: rgba(224, 164, 88, 0.2);
      color: var(--accent);
      border-color: rgba(224, 164, 88, 0.45);
    }
    .ctrl-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .sep {
      width: 1px;
      height: 20px;
      background: var(--border);
      flex-shrink: 0;
    }
    .page-jump {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      color: var(--muted);
      padding: 0 4px;
      white-space: nowrap;
    }
    .page-jump input {
      width: 42px;
      height: 30px;
      border-radius: 8px;
      border: 1px solid var(--border-strong);
      background: rgba(0, 0, 0, 0.35);
      color: var(--text);
      text-align: center;
      font-size: 13px;
      font-weight: 600;
      outline: none;
    }
    .page-jump input:focus { border-color: var(--accent); }

    /* Pages Drawer */
    .drawer {
      position: fixed;
      inset: 0;
      background: rgba(8, 10, 14, 0.72);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 40;
      transition: opacity 0.2s ease;
    }
    .drawer.hidden { display: none; }
    .drawer-card {
      width: 100%;
      max-width: 760px;
      max-height: 82dvh;
      background: var(--surface-solid);
      border: 1px solid var(--border-strong);
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 28px 70px rgba(0, 0, 0, 0.65);
    }
    .drawer-head {
      padding: 14px 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .drawer-head h2 { font-size: 15px; font-weight: 650; }
    .drawer-grid {
      padding: 14px;
      overflow-y: auto;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 12px;
    }
    .thumb {
      background: rgba(255, 255, 255, 0.04);
      border: 1.5px solid var(--border);
      border-radius: 10px;
      padding: 6px;
      cursor: pointer;
      text-align: center;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .thumb:hover { transform: translateY(-1px); }
    .thumb.is-current {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px rgba(224, 164, 88, 0.25);
    }
    .thumb img {
      width: 100%;
      aspect-ratio: 3 / 4;
      object-fit: contain;
      background: #fff;
      border-radius: 6px;
      display: block;
      margin-bottom: 5px;
    }
    .thumb span { font-size: 11.5px; color: var(--muted); font-weight: 600; }

    /* Mobile Responsive Overrides */
    @media (max-width: 820px) {
      header { padding: 8px 12px; }
      .brand-logo { height: 28px; padding: 2px 5px; }
      .brand-company { font-size: 10px; }
      header h1 { font-size: 13px; }
      .hint-pill { display: none; }
      .stage { padding: 8px 46px 118px; }
      .side-nav {
        width: 38px;
        height: 38px;
        background: rgba(20, 24, 33, 0.86);
      }
      .side-nav.prev { left: 6px; }
      .side-nav.next { right: 6px; }
      .controls {
        left: 10px;
        right: 10px;
        bottom: max(12px, env(safe-area-inset-bottom, 12px));
        transform: none;
        max-width: none;
        flex-wrap: wrap;
        justify-content: center;
        padding: 6px 8px;
        gap: 6px 8px;
        border-radius: 14px;
      }
      .ctrl-btn {
        height: 36px;
        min-width: 34px;
        padding: 0 9px;
        font-size: 12.5px;
      }
      .sep { display: none; }
      .desktop-only { display: none !important; }
      .page-jump span.lbl { display: none; }
      .drawer-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        padding: 10px;
      }
    }
  </style>
</head>
<body>
  <!-- First-paint Startup Loader -->
  <div class="startup-loader" id="startupLoader" role="status" aria-live="polite">
    <div class="loader-card">
      <img class="loader-logo" src="${COMPANY_LOGO_DATA_URL}" alt="${COMPANY_NAME} logo" />
      <div class="loader-company">${COMPANY_NAME}</div>
      <div class="loader-title">${safeTitle}</div>
      <div class="loader-pct" id="loaderPct">0%</div>
      <div class="loader-sub" id="loaderSub">Loading flipbook pages…</div>
      <div class="loader-track">
        <div class="loader-fill" id="loaderFill"></div>
      </div>
    </div>
  </div>

  <div class="app">
    <header>
      <div class="brand">
        <img class="brand-logo" src="${COMPANY_LOGO_DATA_URL}" alt="${COMPANY_NAME} logo" />
        <div class="brand-copy">
          <span class="brand-company">${COMPANY_NAME}</span>
          <h1 title="${safeTitle}">${safeTitle}</h1>
        </div>
      </div>
      <div class="header-meta">
        <span class="hint-pill">Drag any corner or swipe to flip pages</span>
        <span class="badge" id="meta">${pages.length} ${pages.length === 1 ? 'page' : 'pages'}</span>
      </div>
    </header>

    <main class="stage" id="stage">
      <button class="side-nav prev" id="sidePrevBtn" aria-label="Previous page">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <div class="book-stage" id="bookStage"></div>
      <button class="side-nav next" id="sideNextBtn" aria-label="Next page">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </main>

    <nav class="controls" aria-label="Flipbook navigation">
      <button class="ctrl-btn desktop-only" id="firstBtn" title="First page">«</button>
      <button class="ctrl-btn" id="prevBtn" aria-label="Previous page">‹</button>

      <form class="page-jump" id="jumpForm">
        <span class="lbl">Page</span>
        <input id="pageInput" type="number" min="1" value="1" aria-label="Page number" />
        <span id="totalLbl">/ ${pages.length}</span>
      </form>

      <button class="ctrl-btn" id="nextBtn" aria-label="Next page">›</button>
      <button class="ctrl-btn desktop-only" id="lastBtn" title="Last page">»</button>

      <div class="sep"></div>

      <button class="ctrl-btn" id="zoomOutBtn" title="Zoom out" aria-label="Zoom out">−</button>
      <button class="ctrl-btn" id="zoomResetBtn" title="Reset zoom">100%</button>
      <button class="ctrl-btn" id="zoomInBtn" title="Zoom in" aria-label="Zoom in">+</button>
      <button class="ctrl-btn desktop-only" id="modeBtn" title="Toggle Single / 2-Page Spread">2-Page</button>
      <button class="ctrl-btn is-active" id="soundBtn" title="Toggle page flip sound" aria-label="Toggle sound">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
        </svg>
      </button>
      <button class="ctrl-btn" id="thumbsBtn" title="View all pages">Pages</button>
      <button class="ctrl-btn" id="fsBtn" title="Fullscreen" aria-label="Toggle fullscreen">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
        </svg>
      </button>
    </nav>
  </div>

  <div class="drawer hidden" id="drawer" role="dialog" aria-modal="true" aria-label="All Pages">
    <div class="drawer-card">
      <div class="drawer-head">
        <h2>All Pages (${pages.length})</h2>
        <button class="ctrl-btn" id="closeDrawerBtn">Close</button>
      </div>
      <div class="drawer-grid" id="drawerGrid"></div>
    </div>
  </div>

  <script>
    (function () {
      var pctEl = document.getElementById('loaderPct');
      var fillEl = document.getElementById('loaderFill');
      var pct = 5;
      window.__setLoaderPct = function (nextPct, text) {
        pct = Math.max(pct, Math.min(100, Math.round(nextPct)));
        if (pctEl) pctEl.textContent = pct + '%';
        if (fillEl) fillEl.style.width = pct + '%';
        if (text) {
          var sub = document.getElementById('loaderSub');
          if (sub) sub.textContent = text;
        }
      };
      window.__setLoaderPct(12, 'Preparing flipbook engine…');
    })();
  </script>
  <script>${PAGE_FLIP_RUNTIME}</script>
  <script>
    window.__setLoaderPct && window.__setLoaderPct(28, 'Decoding pages…');
    const PAGES = ${serializedPages};
    let singlePage = window.innerWidth <= 820;
    let currentIndex = 0;
    let zoom = 1;
    let soundOn = true;
    let pageFlip = null;
    let audioCtx = null;

    const startupLoader = document.getElementById('startupLoader');
    const stage = document.getElementById('stage');
    const bookStage = document.getElementById('bookStage');
    const meta = document.getElementById('meta');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const sidePrevBtn = document.getElementById('sidePrevBtn');
    const sideNextBtn = document.getElementById('sideNextBtn');
    const firstBtn = document.getElementById('firstBtn');
    const lastBtn = document.getElementById('lastBtn');
    const pageInput = document.getElementById('pageInput');
    const totalLbl = document.getElementById('totalLbl');
    const jumpForm = document.getElementById('jumpForm');
    const zoomOutBtn = document.getElementById('zoomOutBtn');
    const zoomResetBtn = document.getElementById('zoomResetBtn');
    const zoomInBtn = document.getElementById('zoomInBtn');
    const modeBtn = document.getElementById('modeBtn');
    const soundBtn = document.getElementById('soundBtn');
    const thumbsBtn = document.getElementById('thumbsBtn');
    const drawer = document.getElementById('drawer');
    const drawerGrid = document.getElementById('drawerGrid');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');

    function playFlipSound() {
      if (!soundOn) return;
      try {
        if (!audioCtx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) audioCtx = new Ctx();
        }
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const duration = 0.18;
        const frames = Math.floor(audioCtx.sampleRate * duration);
        const buffer = audioCtx.createBuffer(1, frames, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < frames; i++) {
          const t = i / frames;
          data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * Math.pow(1 - t, 0.7) * 0.24;
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150, audioCtx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(2350, audioCtx.currentTime + 0.12);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.38, audioCtx.currentTime + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        noise.start();
      } catch {}
    }

    function syncUi() {
      pageInput.max = String(PAGES.length);
      pageInput.value = String(currentIndex + 1);
      totalLbl.textContent = '/ ' + PAGES.length;
      meta.textContent = PAGES.length + (PAGES.length === 1 ? ' page' : ' pages');

      const atStart = currentIndex <= 0;
      const atEnd = currentIndex >= PAGES.length - 1;
      prevBtn.disabled = atStart;
      sidePrevBtn.disabled = atStart;
      firstBtn.disabled = atStart;
      nextBtn.disabled = atEnd;
      sideNextBtn.disabled = atEnd;
      lastBtn.disabled = atEnd;

      modeBtn.textContent = singlePage ? '1-Page' : '2-Page';
      modeBtn.classList.toggle('is-active', !singlePage);
      zoomResetBtn.textContent = Math.round(zoom * 100) + '%';
      zoomResetBtn.classList.toggle('is-active', zoom !== 1);
      zoomOutBtn.disabled = zoom <= 0.8;
      zoomInBtn.disabled = zoom >= 2.2;
      soundBtn.classList.toggle('is-active', soundOn);

      drawerGrid.querySelectorAll('.thumb').forEach((el, idx) => {
        el.classList.toggle('is-current', idx === currentIndex);
      });
    }

    function preloadPagesWithProgress() {
      let done = 0;
      const total = Math.max(1, PAGES.length);
      const tasks = PAGES.map((p) => {
        return new Promise((resolve) => {
          const img = new Image();
          img.src = p.src;
          const finish = () => {
            done++;
            const pct = 30 + (done / total) * 65;
            window.__setLoaderPct && window.__setLoaderPct(pct, 'Loading page ' + done + ' of ' + total + '…');
            resolve();
          };
          if (typeof img.decode === 'function') {
            img.decode().then(finish).catch(finish);
          } else {
            img.onload = finish;
            img.onerror = finish;
          }
        });
      });
      return Promise.all(tasks);
    }

    function mountFlipbook(startPage, onReady) {
      if (pageFlip) {
        try { pageFlip.destroy(); } catch {}
        pageFlip = null;
      }
      bookStage.innerHTML = '';

      const first = PAGES[0] || { width: 1000, height: 1400 };
      const aspect = Math.max(0.45, Math.min(2.2, first.width / first.height));
      const baseHeight = 680;
      const baseWidth = Math.round(baseHeight * aspect);

      const isMobile = window.innerWidth <= 820;
      const forceSingle = singlePage || PAGES.length === 1 || isMobile;

      const stageRect = stage.getBoundingClientRect();
      const padH = isMobile ? 114 : 98;
      const padW = isMobile ? 92 : 138;
      const availH = Math.max(260, (stageRect.height || window.innerHeight - 130) - padH) * zoom;
      const availW = Math.max(220, (stageRect.width || window.innerWidth - 40) - padW) * zoom;

      stage.classList.toggle('is-zoomed', zoom > 1);

      let targetW;
      if (forceSingle) {
        const hFit = Math.min(availH, 760 * zoom);
        targetW = Math.round(Math.min(hFit * aspect, availW, 740 * zoom));
      } else {
        const hFit = Math.min(availH, 740 * zoom);
        targetW = Math.round(Math.min(hFit * aspect * 2, availW, 1340 * zoom));
      }

      bookStage.style.width = Math.max(220, targetW) + 'px';
      bookStage.style.height = Math.max(260, Math.round(availH)) + 'px';

      const host = document.createElement('div');
      host.className = 'flipbook-host';
      bookStage.appendChild(host);

      const pageElements = PAGES.map((p, idx) => {
        const el = document.createElement('div');
        const isHard = !forceSingle && (idx === 0 || idx === PAGES.length - 1);
        el.className = 'book-page';
        if (isHard) el.dataset.density = 'hard';
        const img = document.createElement('img');
        img.src = p.src;
        img.alt = p.label;
        img.draggable = false;
        const spine = document.createElement('div');
        spine.className = 'book-page__spine';
        el.appendChild(img);
        el.appendChild(spine);
        return el;
      });

      const minSingleWidth = forceSingle
        ? Math.max(200, Math.round(targetW * 0.7))
        : Math.min(240, Math.round(targetW * 0.35));

      pageFlip = new window.St.PageFlip(host, {
        width: baseWidth,
        height: baseHeight,
        size: 'stretch',
        minWidth: minSingleWidth,
        maxWidth: 1600,
        minHeight: 240,
        maxHeight: 2000,
        maxShadowOpacity: 0.38,
        showCover: !forceSingle,
        mobileScrollSupport: false,
        usePortrait: true,
        swipeDistance: 22,
        flippingTime: 560,
        startPage: Math.max(0, Math.min(startPage, PAGES.length - 1)),
        drawShadow: true,
        showPageCorners: true,
      });

      pageFlip.loadFromHTML(pageElements);

      pageFlip.on('init', (e) => {
        currentIndex = e.data.page || 0;
        syncUi();
        if (onReady) onReady();
      });

      pageFlip.on('flip', (e) => {
        const prevIdx = currentIndex;
        currentIndex = e.data;
        if (prevIdx !== currentIndex) playFlipSound();
        syncUi();
      });
    }

    function buildDrawer() {
      drawerGrid.innerHTML = '';
      PAGES.forEach((p, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'thumb' + (idx === currentIndex ? ' is-current' : '');
        card.innerHTML = '<img loading="lazy" src="' + p.src + '" alt="' + p.label + '"/><span>Page ' + (idx + 1) + '</span>';
        card.onclick = () => {
          drawer.classList.add('hidden');
          if (pageFlip) pageFlip.turnToPage(idx);
        };
        drawerGrid.appendChild(card);
      });
    }

    prevBtn.onclick = () => pageFlip && currentIndex > 0 && pageFlip.flipPrev('top');
    sidePrevBtn.onclick = () => pageFlip && currentIndex > 0 && pageFlip.flipPrev('top');
    nextBtn.onclick = () => pageFlip && currentIndex < PAGES.length - 1 && pageFlip.flipNext('top');
    sideNextBtn.onclick = () => pageFlip && currentIndex < PAGES.length - 1 && pageFlip.flipNext('top');
    firstBtn.onclick = () => pageFlip && pageFlip.turnToPage(0);
    lastBtn.onclick = () => pageFlip && pageFlip.turnToPage(PAGES.length - 1);

    jumpForm.onsubmit = (e) => {
      e.preventDefault();
      const val = parseInt(pageInput.value, 10);
      if (!Number.isNaN(val) && pageFlip) {
        pageFlip.turnToPage(Math.max(0, Math.min(val - 1, PAGES.length - 1)));
      }
      pageInput.blur();
    };

    function applyZoom(nextZoom) {
      zoom = Math.max(0.8, Math.min(2.2, Number(nextZoom.toFixed(2))));
      mountFlipbook(currentIndex);
    }

    zoomOutBtn.onclick = () => applyZoom(zoom - 0.2);
    zoomResetBtn.onclick = () => applyZoom(1);
    zoomInBtn.onclick = () => applyZoom(zoom + 0.2);

    modeBtn.onclick = () => {
      singlePage = !singlePage;
      mountFlipbook(currentIndex);
    };

    soundBtn.onclick = () => {
      soundOn = !soundOn;
      syncUi();
    };

    thumbsBtn.onclick = () => {
      buildDrawer();
      drawer.classList.remove('hidden');
    };
    closeDrawerBtn.onclick = () => drawer.classList.add('hidden');
    drawer.onclick = (e) => { if (e.target === drawer) drawer.classList.add('hidden'); };

    document.getElementById('fsBtn').onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    };

    window.addEventListener('keydown', (e) => {
      if (document.activeElement === pageInput) return;
      if (e.key === 'ArrowRight' && pageFlip && currentIndex < PAGES.length - 1) pageFlip.flipNext('top');
      if (e.key === 'ArrowLeft' && pageFlip && currentIndex > 0) pageFlip.flipPrev('top');
      if (e.key === 'Escape') drawer.classList.add('hidden');
    });

    let lastWidth = window.innerWidth;
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (Math.abs(window.innerWidth - lastWidth) < 20) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        singlePage = window.innerWidth <= 820 ? true : singlePage;
        mountFlipbook(currentIndex);
      }, 200);
    });

    preloadPagesWithProgress().then(() => {
      buildDrawer();
      mountFlipbook(0, () => {
        window.__setLoaderPct && window.__setLoaderPct(100, 'Ready!');
        setTimeout(() => startupLoader.classList.add('is-done'), 160);
      });
    });
  </script>
</body>
</html>`;
}

export function downloadHtmlFile(htmlContent, filename = 'flipbook.html') {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
