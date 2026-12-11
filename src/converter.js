import * as pdfjsLib from '../vendor/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.mjs', import.meta.url).href;

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg']);
const TEXT_EXTENSIONS = new Set(['txt', 'md', 'markdown', 'csv', 'log', 'json']);

let pageIdCounter = 1;
function nextPageId() {
  return `page-${Date.now()}-${pageIdCounter++}`;
}

function getExtension(filename = '') {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

export function classifyFile(file) {
  const ext = getExtension(file.name);
  if (file.type === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (file.type.startsWith('image/') || IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (file.type.startsWith('text/') || TEXT_EXTENSIONS.has(ext)) return 'text';
  return 'unsupported';
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image file.'));
    img.src = src;
  });
}

function canvasToDataUrl(canvas, format = 'image/jpeg', quality = 0.92) {
  return canvas.toDataURL(format, quality);
}

/**
 * Convert a PDF file into an array of high-DPI rendered page objects.
 */
async function convertPdfFile(file, { scale = 2, onProgress }) {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pages = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));

    // Paint crisp white paper base before rendering PDF page
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl = canvasToDataUrl(canvas, 'image/jpeg', 0.92);

    pages.push({
      id: nextPageId(),
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      label: `${file.name} · p.${pageNum}`,
      sourceType: 'pdf',
    });

    if (onProgress) {
      onProgress({
        stage: 'pdf',
        fileName: file.name,
        current: pageNum,
        total: pdf.numPages,
        previewUrl: dataUrl,
      });
    }
  }

  return pages;
}

/**
 * Convert an image file (PNG, JPG, WEBP, GIF, SVG, BMP) into a normalized flipbook page.
 */
async function convertImageFile(file, { maxDimension = 2000 }) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    let targetW = img.naturalWidth || 1200;
    let targetH = img.naturalHeight || 1600;

    if (targetW > maxDimension || targetH > maxDimension) {
      const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    canvas.width = Math.max(1, targetW);
    canvas.height = Math.max(1, targetH);

    // Fill paper background for transparent PNG/SVG assets
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvasToDataUrl(canvas, 'image/jpeg', 0.93);
    return {
      id: nextPageId(),
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      label: file.name,
      sourceType: 'image',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Paginate plain text or markdown documents onto editorial book pages.
 */
async function convertTextFile(file, { onProgress }) {
  const rawText = await file.text();
  const pageW = 1240;
  const pageH = 1754;
  const marginX = 110;
  const marginTop = 130;
  const marginBottom = 120;
  const maxWidth = pageW - marginX * 2;
  const lineHeight = 36;
  const font = '22px Georgia, "Times New Roman", serif';

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  mCtx.font = font;

  const lines = [];
  const paragraphs = rawText.replace(/\r\n/g, '\n').split('\n');

  for (const para of paragraphs) {
    if (para.trim() === '') {
      lines.push('');
      continue;
    }
    const words = para.split(/(\s+)/);
    let currentLine = '';
    for (const token of words) {
      const candidate = currentLine + token;
      if (mCtx.measureText(candidate).width > maxWidth && currentLine.trim() !== '') {
        lines.push(currentLine.trimEnd());
        currentLine = token.trimStart();
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine.trim() !== '') {
      lines.push(currentLine.trimEnd());
    }
  }

  const linesPerPage = Math.max(1, Math.floor((pageH - marginTop - marginBottom) / lineHeight));
  const totalPages = Math.max(1, Math.ceil(lines.length / linesPerPage));
  const pages = [];

  for (let p = 0; p < totalPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = pageW;
    canvas.height = pageH;
    const ctx = canvas.getContext('2d', { alpha: false });

    // Warm ivory paper stock
    ctx.fillStyle = '#fcfaf5';
    ctx.fillRect(0, 0, pageW, pageH);

    // Subtle header rule
    ctx.strokeStyle = '#e6dfd3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginX, 86);
    ctx.lineTo(pageW - marginX, 86);
    ctx.stroke();

    ctx.fillStyle = '#8b8174';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(file.name, marginX, 72);

    // Body text
    ctx.fillStyle = '#24201c';
    ctx.font = font;
    const slice = lines.slice(p * linesPerPage, (p + 1) * linesPerPage);
    slice.forEach((line, idx) => {
      ctx.fillText(line, marginX, marginTop + idx * lineHeight);
    });

    // Page number footer
    ctx.fillStyle = '#8b8174';
    ctx.font = '18px system-ui, -apple-system, sans-serif';
    const footer = `${p + 1} / ${totalPages}`;
    const footerW = ctx.measureText(footer).width;
    ctx.fillText(footer, (pageW - footerW) / 2, pageH - 54);

    const dataUrl = canvasToDataUrl(canvas, 'image/jpeg', 0.92);
    pages.push({
      id: nextPageId(),
      dataUrl,
      width: pageW,
      height: pageH,
      label: `${file.name} · p.${p + 1}`,
      sourceType: 'text',
    });

    if (onProgress) {
      onProgress({
        stage: 'text',
        fileName: file.name,
        current: p + 1,
        total: totalPages,
        previewUrl: dataUrl,
      });
    }
  }

  return pages;
}

/**
 * Rotate a converted page image by 90 degrees clockwise.
 */
export async function rotatePageImage(pageItem) {
  const img = await loadImageElement(pageItem.dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalHeight;
  canvas.height = img.naturalWidth;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  return {
    ...pageItem,
    dataUrl: canvasToDataUrl(canvas, 'image/jpeg', 0.92),
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * Convert a batch of uploaded files (PDF, images, text/markdown) into ordered flipbook pages.
 */
export async function convertFilesToPages(fileList, { scale = 2, onProgress } = {}) {
  const files = Array.from(fileList || []);
  const allPages = [];
  const skipped = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const kind = classifyFile(file);

    if (kind === 'pdf') {
      const pdfPages = await convertPdfFile(file, { scale, onProgress });
      allPages.push(...pdfPages);
    } else if (kind === 'image') {
      const imgPage = await convertImageFile(file, { maxDimension: Math.round(1000 * scale) });
      allPages.push(imgPage);
      if (onProgress) {
        onProgress({
          stage: 'image',
          fileName: file.name,
          current: i + 1,
          total: files.length,
          previewUrl: imgPage.dataUrl,
        });
      }
    } else if (kind === 'text') {
      const textPages = await convertTextFile(file, { onProgress });
      allPages.push(...textPages);
    } else {
      skipped.push(file.name);
    }
  }

  return { pages: allPages, skipped };
}
