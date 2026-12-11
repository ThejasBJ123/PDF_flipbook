import { PageFlip } from '../vendor/page-flip.module.js';

export class FlipbookController {
  constructor(stageContainer, callbacks = {}) {
    this.stageContainer = stageContainer;
    this.callbacks = callbacks;
    this.pageFlip = null;
    this.hostEl = null;
    this.currentPage = 0;
    this.totalPages = 0;
    this.baseWidth = 400;
    this.baseHeight = 560;
  }

  destroy() {
    if (this.pageFlip) {
      try {
        this.pageFlip.destroy();
      } catch {
        // Ignore cleanup errors if element was already detached
      }
      this.pageFlip = null;
    }
    this.stageContainer.innerHTML = '';
    this.hostEl = null;
  }

  /**
   * Initialize or rebuild the 3D PageFlip instance from converted pages.
   */
  mount(pages, options = {}) {
    const {
      startPage = 0,
      showCover = true,
      singlePage = false,
      zoom = 1,
      flippingTime = 750,
    } = options;

    this.destroy();
    if (!pages || pages.length === 0) return;

    this.totalPages = pages.length;

    const first = pages[0];
    const aspect = Math.max(0.45, Math.min(2.2, (first.width || 1000) / (first.height || 1400)));
    const baseHeight = 680;
    const baseWidth = Math.round(baseHeight * aspect);

    // Measure stageScroll (parent of zoomSpacer) so base book fills available viewport at 1x
    const scrollEl = this.stageContainer.closest('.stage-scroll') || this.stageContainer.parentElement;
    const stageRect = scrollEl
      ? scrollEl.getBoundingClientRect()
      : { width: window.innerWidth - 64, height: window.innerHeight - 190 };

    const availH = Math.max(280, (stageRect.height || 620) - 24);
    const availW = Math.max(240, (stageRect.width || 960) - 24);

    const forceSingle = singlePage || pages.length === 1 || window.innerWidth <= 820;
    let targetBookWidth;
    if (forceSingle) {
      const hFit = Math.min(availH, 760);
      const wFromH = hFit * aspect;
      targetBookWidth = Math.round(Math.min(wFromH, availW, 740));
    } else {
      const hFit = Math.min(availH, 740);
      const twoPageWFromH = hFit * aspect * 2;
      targetBookWidth = Math.round(Math.min(twoPageWFromH, availW, 1360));
    }

    this.baseWidth = Math.max(240, targetBookWidth);
    this.baseHeight = Math.max(280, Math.round(availH));

    this.stageContainer.style.width = `${this.baseWidth}px`;
    this.stageContainer.style.height = `${this.baseHeight}px`;

    this.hostEl = document.createElement('div');
    this.hostEl.className = 'flipbook-host';
    this.stageContainer.appendChild(this.hostEl);

    const pageElements = pages.map((page, idx) => {
      const el = document.createElement('div');
      const isHard = showCover && (idx === 0 || idx === pages.length - 1);
      el.className = `book-page ${isHard ? 'book-page--hard' : 'book-page--soft'}`;
      if (isHard) {
        el.dataset.density = 'hard';
      }

      const img = document.createElement('img');
      img.src = page.dataUrl;
      img.alt = page.label || `Page ${idx + 1}`;
      img.draggable = false;

      const spineShade = document.createElement('div');
      spineShade.className = 'book-page__spine';

      el.appendChild(img);
      el.appendChild(spineShade);
      return el;
    });

    const minSingleWidth = forceSingle
      ? Math.max(220, Math.round(this.baseWidth * 0.7))
      : Math.min(260, Math.round(this.baseWidth * 0.35));

    this.pageFlip = new PageFlip(this.hostEl, {
      width: baseWidth,
      height: baseHeight,
      size: 'stretch',
      minWidth: minSingleWidth,
      maxWidth: 1600,
      minHeight: 280,
      maxHeight: 2000,
      maxShadowOpacity: 0.38,
      showCover: showCover && !forceSingle,
      mobileScrollSupport: false,
      usePortrait: true,
      swipeDistance: 22,
      flippingTime: 560,
      startPage: Math.max(0, Math.min(startPage, pages.length - 1)),
      drawShadow: true,
      showPageCorners: true,
    });

    this.pageFlip.loadFromHTML(pageElements);

    this.pageFlip.on('init', (e) => {
      this.currentPage = e.data.page || 0;
      this.callbacks.onFlip?.(this.currentPage, this.getOrientation());
    });

    this.pageFlip.on('flip', (e) => {
      this.currentPage = e.data;
      this.callbacks.onFlip?.(this.currentPage, this.getOrientation());
    });

    this.pageFlip.on('changeOrientation', (e) => {
      this.callbacks.onOrientation?.(e.data);
    });
  }

  getOrientation() {
    try {
      return this.pageFlip ? this.pageFlip.getOrientation() : 'landscape';
    } catch {
      return 'landscape';
    }
  }

  flipNext() {
    if (!this.pageFlip) return;
    if (this.currentPage < this.totalPages - 1) {
      this.pageFlip.flipNext('top');
    }
  }

  flipPrev() {
    if (!this.pageFlip) return;
    if (this.currentPage > 0) {
      this.pageFlip.flipPrev('top');
    }
  }

  flipTo(index) {
    if (!this.pageFlip) return;
    const clamped = Math.max(0, Math.min(index, this.totalPages - 1));
    this.pageFlip.turnToPage(clamped);
    this.currentPage = clamped;
    this.callbacks.onFlip?.(clamped, this.getOrientation());
  }

  updateLayout() {
    if (this.pageFlip) {
      try {
        this.pageFlip.update();
      } catch {
        // Ignore if not yet initialized
      }
    }
  }
}
