import { convertFilesToPages, rotatePageImage } from './converter.js';
import { FlipbookController } from './flipbook.js';
import { playPageFlipSound } from './sound.js';
import { generateSamplePages } from './sampleBook.js';
import { buildStandaloneHtml, downloadHtmlFile } from './exporter.js';

const state = {
  pages: [],
  docTitle: 'Untitled Flipbook',
  currentPage: 0,
  zoom: 1,
  singlePage: false,
  hardCover: true,
  soundEnabled: true,
  thumbsOpen: false,
};

// DOM references
const uploadView = document.getElementById('uploadView');
const readerView = document.getElementById('readerView');
const dropZone = document.getElementById('dropZone');
const mainFileInput = document.getElementById('mainFileInput');
const addFilesInput = document.getElementById('addFilesInput');
const appendFilesInput = document.getElementById('appendFilesInput');
const browseTriggerBtn = document.getElementById('browseTriggerBtn');
const heroSampleBtn = document.getElementById('heroSampleBtn');
const sampleBtn = document.getElementById('sampleBtn');
const brandHomeBtn = document.getElementById('brandHomeBtn');

const qualitySelect = document.getElementById('qualitySelect');
const bindingSelect = document.getElementById('bindingSelect');
const initialLayoutSelect = document.getElementById('initialLayoutSelect');

const docMetaPill = document.getElementById('docMetaPill');
const docTitleText = document.getElementById('docTitleText');
const docPagesCount = document.getElementById('docPagesCount');
const exportHtmlBtn = document.getElementById('exportHtmlBtn');
const codeModalBtn = document.getElementById('codeModalBtn');
const shareLinkBtn = document.getElementById('shareLinkBtn');

const bookStage = document.getElementById('bookStage');
const stageScroll = document.getElementById('stageScroll');
const stagePrevArrow = document.getElementById('stagePrevArrow');
const stageNextArrow = document.getElementById('stageNextArrow');
const firstPageBtn = document.getElementById('firstPageBtn');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const lastPageBtn = document.getElementById('lastPageBtn');
const pageJumpForm = document.getElementById('pageJumpForm');
const pageInput = document.getElementById('pageInput');
const pageTotalLabel = document.getElementById('pageTotalLabel');

const zoomOutBtn = document.getElementById('zoomOutBtn');
const zoomResetBtn = document.getElementById('zoomResetBtn');
const zoomInBtn = document.getElementById('zoomInBtn');
const toggleSpreadBtn = document.getElementById('toggleSpreadBtn');
const toggleCoverBtn = document.getElementById('toggleCoverBtn');
const toggleSoundBtn = document.getElementById('toggleSoundBtn');
const toggleThumbsBtn = document.getElementById('toggleThumbsBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');

const thumbsDrawer = document.getElementById('thumbsDrawer');
const thumbsList = document.getElementById('thumbsList');
const closeThumbsBtn = document.getElementById('closeThumbsBtn');

const progressOverlay = document.getElementById('progressOverlay');
const progressPreviewImg = document.getElementById('progressPreviewImg');
const progressTitle = document.getElementById('progressTitle');
const progressDetail = document.getElementById('progressDetail');
const progressFill = document.getElementById('progressFill');

const codeModal = document.getElementById('codeModal');
const codeOutputArea = document.getElementById('codeOutputArea');
const closeCodeModalBtn = document.getElementById('closeCodeModalBtn');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const modalDownloadBtn = document.getElementById('modalDownloadBtn');
const shareModal = document.getElementById('shareModal');
const closeShareModalBtn = document.getElementById('closeShareModalBtn');
const shareLocalInput = document.getElementById('shareLocalInput');
const copyLocalShareBtn = document.getElementById('copyLocalShareBtn');
const openShareLink = document.getElementById('openShareLink');
const shareLanField = document.getElementById('shareLanField');
const shareLanInput = document.getElementById('shareLanInput');
const copyLanShareBtn = document.getElementById('copyLanShareBtn');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3400);
}

const flipbook = new FlipbookController(bookStage, {
  onFlip(pageIndex) {
    const prev = state.currentPage;
    state.currentPage = pageIndex;
    if (prev !== pageIndex && state.soundEnabled) {
      playPageFlipSound();
    }
    syncNavUi();
  },
  onOrientation() {
    syncNavUi();
  },
});

function syncNavUi() {
  const total = state.pages.length;
  const currentHuman = total === 0 ? 0 : state.currentPage + 1;

  pageInput.max = String(Math.max(1, total));
  pageInput.value = String(currentHuman);
  pageTotalLabel.textContent = `/ ${total}`;

  docTitleText.textContent = state.docTitle;
  docPagesCount.textContent = `${total} ${total === 1 ? 'page' : 'pages'}`;

  const atStart = state.currentPage <= 0;
  const atEnd = state.currentPage >= total - 1;
  stagePrevArrow.disabled = atStart;
  prevPageBtn.disabled = atStart;
  firstPageBtn.disabled = atStart;
  stageNextArrow.disabled = atEnd;
  nextPageBtn.disabled = atEnd;
  lastPageBtn.disabled = atEnd;

  zoomResetBtn.textContent = `${Math.round(state.zoom * 100)}%`;
  toggleSpreadBtn.textContent = state.singlePage ? 'Single Page' : '2-Page Spread';
  toggleSpreadBtn.classList.toggle('is-active', !state.singlePage);
  toggleCoverBtn.classList.toggle('is-active', state.hardCover);
  toggleSoundBtn.classList.toggle('is-active', state.soundEnabled);
  toggleThumbsBtn.classList.toggle('is-active', state.thumbsOpen);

  // Highlight active thumbnail
  thumbsList.querySelectorAll('.thumb-card').forEach((card, idx) => {
    card.classList.toggle('is-current', idx === state.currentPage);
  });
}

function renderThumbnails() {
  thumbsList.innerHTML = '';
  state.pages.forEach((page, idx) => {
    const card = document.createElement('div');
    card.className = `thumb-card ${idx === state.currentPage ? 'is-current' : ''}`;

    const img = document.createElement('img');
    img.className = 'thumb-card__img';
    img.src = page.dataUrl;
    img.alt = page.label || `Page ${idx + 1}`;
    img.loading = 'lazy';

    const bar = document.createElement('div');
    bar.className = 'thumb-card__bar';
    const num = document.createElement('span');
    num.textContent = `#${idx + 1}`;

    const ops = document.createElement('div');
    ops.className = 'thumb-card__ops';

    const leftBtn = document.createElement('button');
    leftBtn.className = 'thumb-op';
    leftBtn.title = 'Move page earlier';
    leftBtn.textContent = '←';
    leftBtn.disabled = idx === 0;
    leftBtn.onclick = (e) => {
      e.stopPropagation();
      movePage(idx, idx - 1);
    };

    const rightBtn = document.createElement('button');
    rightBtn.className = 'thumb-op';
    rightBtn.title = 'Move page later';
    rightBtn.textContent = '→';
    rightBtn.disabled = idx === state.pages.length - 1;
    rightBtn.onclick = (e) => {
      e.stopPropagation();
      movePage(idx, idx + 1);
    };

    const rotBtn = document.createElement('button');
    rotBtn.className = 'thumb-op';
    rotBtn.title = 'Rotate 90° clockwise';
    rotBtn.textContent = '↻';
    rotBtn.onclick = async (e) => {
      e.stopPropagation();
      state.pages[idx] = await rotatePageImage(state.pages[idx]);
      mountBook(state.currentPage);
    };

    const delBtn = document.createElement('button');
    delBtn.className = 'thumb-op thumb-op--danger';
    delBtn.title = 'Remove page';
    delBtn.textContent = '✕';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.pages.length <= 1) {
        showToast('A flipbook needs at least 1 page.');
        return;
      }
      state.pages.splice(idx, 1);
      const nextTarget = Math.min(state.currentPage, state.pages.length - 1);
      mountBook(nextTarget);
    };

    ops.append(leftBtn, rightBtn, rotBtn, delBtn);
    bar.append(num, ops);
    card.append(img, bar);

    card.onclick = () => {
      flipbook.flipTo(idx);
    };

    thumbsList.appendChild(card);
  });
}

function movePage(fromIdx, toIdx) {
  if (toIdx < 0 || toIdx >= state.pages.length) return;
  const [item] = state.pages.splice(fromIdx, 1);
  state.pages.splice(toIdx, 0, item);
  mountBook(toIdx);
}

function mountBook(startPage = 0) {
  uploadView.classList.add('hidden');
  readerView.classList.remove('hidden');
  docMetaPill.classList.remove('hidden');
  exportHtmlBtn.classList.remove('hidden');
  codeModalBtn.classList.remove('hidden');
  shareLinkBtn.classList.remove('hidden');

  state.currentPage = Math.max(0, Math.min(startPage, state.pages.length - 1));
  flipbook.mount(state.pages, {
    startPage: state.currentPage,
    showCover: state.hardCover,
    singlePage: state.singlePage,
    zoom: state.zoom,
  });

  renderThumbnails();
  syncNavUi();
}

function showUploadHome() {
  flipbook.destroy();
  readerView.classList.add('hidden');
  uploadView.classList.remove('hidden');
  docMetaPill.classList.add('hidden');
  exportHtmlBtn.classList.add('hidden');
  codeModalBtn.classList.add('hidden');
  shareLinkBtn.classList.add('hidden');
  if (window.location.search.includes('book=')) {
    window.history.replaceState(null, '', '/');
  }
}

async function handleFiles(fileList, { append = false } = {}) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const scale = parseFloat(qualitySelect.value) || 2;
  if (!append) {
    state.hardCover = bindingSelect.value === 'hard';
    state.singlePage = initialLayoutSelect.value === 'single';
    state.zoom = 1;
  }

  progressOverlay.classList.remove('hidden');
  progressFill.style.width = '8%';
  progressTitle.textContent = 'Reading uploaded files…';
  progressDetail.textContent = files.map((f) => f.name).join(', ');
  progressPreviewImg.removeAttribute('src');

  try {
    const { pages, skipped } = await convertFilesToPages(files, {
      scale,
      onProgress({ fileName, current, total, previewUrl }) {
        const pct = Math.max(8, Math.round((current / Math.max(1, total)) * 100));
        progressFill.style.width = `${pct}%`;
        progressTitle.textContent = `Converting page ${current} of ${total} (${pct}%)`;
        progressDetail.textContent = fileName;
        if (previewUrl) {
          progressPreviewImg.src = previewUrl;
        }
      },
    });

    if (pages.length === 0) {
      showToast(
        skipped.length > 0
          ? `Unsupported format (${skipped.join(', ')}). Upload PDF, PNG, JPG, WEBP, SVG, TXT, or MD.`
          : 'No convertible pages found.'
      );
      return;
    }

    if (append && state.pages.length > 0) {
      const insertStart = state.pages.length;
      state.pages.push(...pages);
      mountBook(insertStart);
      showToast(`Added ${pages.length} page${pages.length === 1 ? '' : 's'} to your flipbook.`);
    } else {
      state.pages = pages;
      state.docTitle =
        files.length === 1
          ? files[0].name.replace(/\.[^/.]+$/, '')
          : `${files.length} Files Collection`;
      mountBook(0);
      showToast(`Converted ${pages.length} page${pages.length === 1 ? '' : 's'} into a 3D flipbook.`);
    }

    if (skipped.length > 0) {
      showToast(`Skipped unsupported file(s): ${skipped.join(', ')}`);
    }
  } catch (err) {
    console.error(err);
    showToast(`Conversion error: ${err?.message || 'Unable to process file.'}`);
  } finally {
    progressOverlay.classList.add('hidden');
    mainFileInput.value = '';
    addFilesInput.value = '';
    appendFilesInput.value = '';
  }
}

function loadSampleBook() {
  state.pages = generateSamplePages();
  state.docTitle = 'The Art of Digital Print (Sample)';
  state.hardCover = true;
  state.singlePage = false;
  state.zoom = 1;
  mountBook(0);
  showToast('Loaded 6-page interactive sample flipbook.');
}

// Event Wiring: File Uploads & Drag-and-Drop
browseTriggerBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  mainFileInput.click();
});

dropZone.addEventListener('click', () => mainFileInput.click());
dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    mainFileInput.click();
  }
});

['dragenter', 'dragover'].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.add('is-dragover');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.remove('is-dragover');
  });
});

dropZone.addEventListener('drop', (e) => {
  if (e.dataTransfer?.files?.length) {
    handleFiles(e.dataTransfer.files, { append: false });
  }
});

// Allow dropping files anywhere on the page while reader is active
document.body.addEventListener('dragover', (e) => e.preventDefault());
document.body.addEventListener('drop', (e) => {
  if (e.target.closest('#dropZone')) return;
  e.preventDefault();
  if (e.dataTransfer?.files?.length) {
    handleFiles(e.dataTransfer.files, { append: false });
  }
});

mainFileInput.addEventListener('change', (e) => handleFiles(e.target.files, { append: false }));
addFilesInput.addEventListener('change', (e) => handleFiles(e.target.files, { append: false }));
appendFilesInput.addEventListener('change', (e) => handleFiles(e.target.files, { append: true }));

heroSampleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  loadSampleBook();
});
sampleBtn.addEventListener('click', loadSampleBook);
brandHomeBtn.addEventListener('click', showUploadHome);

docTitleText.addEventListener('click', () => {
  if (state.pages.length === 0) return;
  const nextTitle = window.prompt('Rename flipbook title:', state.docTitle);
  if (nextTitle && nextTitle.trim()) {
    state.docTitle = nextTitle.trim();
    syncNavUi();
    showToast(`Renamed flipbook to "${state.docTitle}".`);
  }
});

// Backdrop switcher
document.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    document.body.dataset.backdrop = btn.dataset.bg;
  });
});

// Navigation controls
stagePrevArrow.addEventListener('click', () => flipbook.flipPrev());
stageNextArrow.addEventListener('click', () => flipbook.flipNext());
prevPageBtn.addEventListener('click', () => flipbook.flipPrev());
nextPageBtn.addEventListener('click', () => flipbook.flipNext());
firstPageBtn.addEventListener('click', () => flipbook.flipTo(0));
lastPageBtn.addEventListener('click', () => flipbook.flipTo(state.pages.length - 1));

pageJumpForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const target = parseInt(pageInput.value, 10);
  if (!Number.isNaN(target)) {
    flipbook.flipTo(target - 1);
  }
});

// Zoom controls
function applyZoom(nextZoom) {
  state.zoom = Math.max(0.7, Math.min(2.2, Number(nextZoom.toFixed(2))));
  stageScroll.classList.toggle('is-zoomed', state.zoom > 1);
  mountBook(state.currentPage);
}

zoomOutBtn.addEventListener('click', () => applyZoom(state.zoom - 0.2));
zoomInBtn.addEventListener('click', () => applyZoom(state.zoom + 0.2));
zoomResetBtn.addEventListener('click', () => applyZoom(1));

// Mode toggles
toggleSpreadBtn.addEventListener('click', () => {
  state.singlePage = !state.singlePage;
  mountBook(state.currentPage);
});

toggleCoverBtn.addEventListener('click', () => {
  state.hardCover = !state.hardCover;
  mountBook(state.currentPage);
});

toggleSoundBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  syncNavUi();
});

toggleThumbsBtn.addEventListener('click', () => {
  state.thumbsOpen = !state.thumbsOpen;
  thumbsDrawer.classList.toggle('hidden', !state.thumbsOpen);
  syncNavUi();
});

closeThumbsBtn.addEventListener('click', () => {
  state.thumbsOpen = false;
  thumbsDrawer.classList.add('hidden');
  syncNavUi();
});

fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// Export & Code modal
function getSafeFilename() {
  return (
    state.docTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'flipbook'
  ) + '-flipbook.html';
}

exportHtmlBtn.addEventListener('click', () => {
  if (state.pages.length === 0) return;
  const html = buildStandaloneHtml(state.pages, state.docTitle);
  downloadHtmlFile(html, getSafeFilename());
  showToast('Downloaded standalone flipbook HTML file.');
});

codeModalBtn.addEventListener('click', () => {
  if (state.pages.length === 0) return;
  codeOutputArea.value = buildStandaloneHtml(state.pages, state.docTitle);
  codeModal.classList.remove('hidden');
});

closeCodeModalBtn.addEventListener('click', () => codeModal.classList.add('hidden'));
codeModal.addEventListener('click', (e) => {
  if (e.target === codeModal) codeModal.classList.add('hidden');
});

copyCodeBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(codeOutputArea.value);
    showToast('Copied standalone HTML code to clipboard.');
  } catch {
    codeOutputArea.select();
    document.execCommand('copy');
    showToast('Copied standalone HTML code.');
  }
});

modalDownloadBtn.addEventListener('click', () => {
  downloadHtmlFile(codeOutputArea.value, getSafeFilename());
  showToast('Downloaded standalone flipbook HTML file.');
});

// Share Link creation & modal
async function copyTextValue(text, label) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback ignored if clipboard denied
  }
  showToast(label);
}

shareLinkBtn.addEventListener('click', async () => {
  if (state.pages.length === 0) return;
  const origLabel = shareLinkBtn.innerHTML;
  shareLinkBtn.disabled = true;
  shareLinkBtn.textContent = 'Creating Link…';

  try {
    const res = await fetch('/api/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: state.docTitle,
        hardCover: state.hardCover,
        singlePage: state.singlePage,
        pages: state.pages,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not create share link.');
    }

    const directUrl = `${window.location.origin}${data.sharePath}`;
    shareLocalInput.value = directUrl;
    openShareLink.href = directUrl;

    const isLocalHost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
    if (isLocalHost && data.networkUrl) {
      shareLanInput.value = data.networkUrl;
      shareLanField.classList.remove('hidden');
    } else {
      shareLanField.classList.add('hidden');
    }

    window.history.replaceState(null, '', data.sharePath);
    shareModal.classList.remove('hidden');
  } catch (err) {
    showToast(err?.message || 'Share link requires the FolioFlip server.');
  } finally {
    shareLinkBtn.disabled = false;
    shareLinkBtn.innerHTML = origLabel;
  }
});

closeShareModalBtn.addEventListener('click', () => shareModal.classList.add('hidden'));
shareModal.addEventListener('click', (e) => {
  if (e.target === shareModal) shareModal.classList.add('hidden');
});
copyLocalShareBtn.addEventListener('click', () =>
  copyTextValue(shareLocalInput.value, 'Copied shareable link to clipboard.')
);
copyLanShareBtn.addEventListener('click', () =>
  copyTextValue(shareLanInput.value, 'Copied Wi-Fi/network share link to clipboard.')
);

// Load shared flipbook if ?book=<id> is in the URL
async function loadBookFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('book');
  if (!bookId) return;

  progressOverlay.classList.remove('hidden');
  progressFill.style.width = '10%';
  progressTitle.textContent = 'Loading Flipbook… 10%';
  progressDetail.textContent = 'Fetching shared pages';

  try {
    const res = await fetch(`/api/books/${encodeURIComponent(bookId)}`);
    if (!res.ok) {
      showToast('Shared flipbook link not found or expired.');
      return;
    }
    progressFill.style.width = '60%';
    progressTitle.textContent = 'Loading Flipbook… 60%';
    const book = await res.json();
    if (Array.isArray(book.pages) && book.pages.length > 0) {
      progressFill.style.width = '90%';
      progressTitle.textContent = 'Preparing pages… 90%';
      state.pages = book.pages;
      state.docTitle = book.title || 'Shared Flipbook';
      state.hardCover = book.hardCover !== false;
      state.singlePage = Boolean(book.singlePage);
      state.zoom = 1;
      mountBook(0);
      progressFill.style.width = '100%';
      progressTitle.textContent = 'Ready! 100%';
    }
  } catch {
    showToast('Unable to load shared flipbook.');
  } finally {
    progressOverlay.classList.add('hidden');
  }
}

loadBookFromUrl();

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (readerView.classList.contains('hidden')) return;
  if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    return;
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    flipbook.flipNext();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    flipbook.flipPrev();
  } else if (e.key === 'Escape') {
    if (!codeModal.classList.contains('hidden')) codeModal.classList.add('hidden');
    if (!shareModal.classList.contains('hidden')) shareModal.classList.add('hidden');
  }
});

// Responsive resize debounced remount (ignore vertical-only mobile address bar jitter)
let lastResizeWidth = window.innerWidth;
let resizeTimer = null;
window.addEventListener('resize', () => {
  if (readerView.classList.contains('hidden') || state.pages.length === 0) return;
  if (Math.abs(window.innerWidth - lastResizeWidth) < 20) return;
  lastResizeWidth = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    mountBook(state.currentPage);
  }, 200);
});
