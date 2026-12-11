function createCanvasPage(drawFn, width = 1000, height = 1400) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  drawFn(ctx, width, height);
  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.92),
    width,
    height,
  };
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Build a 6-page illustrated interactive sample flipbook in memory.
 */
export function generateSamplePages() {
  const pages = [];

  // Page 1: Front Cover
  pages.push({
    id: 'sample-1',
    label: 'Cover · FolioFlip Edition',
    sourceType: 'sample',
    ...createCanvasPage((ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#18202c');
      grad.addColorStop(1, '#0d1118');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Gold hairline border
      ctx.strokeStyle = 'rgba(224, 164, 88, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(56, 56, w - 112, h - 112);

      // Decorative geometric sun & rings
      ctx.strokeStyle = 'rgba(224, 164, 88, 0.25)';
      ctx.lineWidth = 2;
      [190, 250, 310].forEach((r) => {
        ctx.beginPath();
        ctx.arc(w / 2, 540, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      const orb = ctx.createRadialGradient(w / 2, 520, 10, w / 2, 540, 145);
      orb.addColorStop(0, '#f3c683');
      orb.addColorStop(1, '#c57f33');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(w / 2, 540, 130, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e0a458';
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText('FOLIOFLIP · STUDIO SPECIMEN', 110, 150);

      ctx.fillStyle = '#f8f4ec';
      ctx.font = '700 84px Georgia, serif';
      ctx.fillText('The Art of', 110, 930);
      ctx.fillText('Digital Print', 110, 1025);

      ctx.fillStyle = '#b9c1cf';
      ctx.font = '400 28px system-ui, sans-serif';
      ctx.fillText('Drag any page corner or use the controls below', 110, 1120);

      ctx.fillStyle = 'rgba(224, 164, 88, 0.8)';
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText('INTERACTIVE FRONTEND FLIPBOOK · 06 PAGES', 110, h - 110);
    }),
  });

  // Page 2: Editorial Intro
  pages.push({
    id: 'sample-2',
    label: 'Page 2 · Introduction',
    sourceType: 'sample',
    ...createCanvasPage((ctx, w, h) => {
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#8b7e6d';
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText('CHAPTER 01 — INSTANT CONVERSION', 95, 110);

      ctx.fillStyle = '#1f1b18';
      ctx.font = '700 58px Georgia, serif';
      ctx.fillText('From Flat Files', 95, 220);
      ctx.fillText('to Tactile Pages', 95, 290);

      ctx.fillStyle = '#c57f33';
      ctx.fillRect(95, 330, 120, 5);

      ctx.fillStyle = '#3c352f';
      ctx.font = '400 28px Georgia, serif';
      let y = drawWrappedText(
        ctx,
        'Every PDF document, photograph, illustration, or markdown file you upload is processed right inside your browser with zero server uploads. High-DPI canvas rendering keeps typography razor sharp while preserving natural page proportions.',
        95,
        420,
        w - 190,
        46
      );

      // Pull quote box
      ctx.fillStyle = '#f0e9dc';
      ctx.fillRect(95, y + 50, w - 190, 250);
      ctx.fillStyle = '#c57f33';
      ctx.fillRect(95, y + 50, 8, 250);

      ctx.fillStyle = '#241e19';
      ctx.font = 'italic 32px Georgia, serif';
      drawWrappedText(
        ctx,
        '“Drag a corner gently to peek beneath, click the outer edge to turn, or export a standalone HTML file ready for any web host.”',
        135,
        y + 125,
        w - 270,
        48
      );

      ctx.fillStyle = '#8b7e6d';
      ctx.font = '500 20px system-ui, sans-serif';
      ctx.fillText('02', 95, h - 70);
    }),
  });

  // Page 3: Supported Formats Showcase
  pages.push({
    id: 'sample-3',
    label: 'Page 3 · Supported Formats',
    sourceType: 'sample',
    ...createCanvasPage((ctx, w, h) => {
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#8b7e6d';
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText('SUPPORTED FORMATS', 95, 110);

      const cards = [
        { tag: 'PDF', title: 'Multi-Page PDFs', desc: 'Automatically renders every page with selectable DPI scale (1.5x to 2.5x).' },
        { tag: 'IMG', title: 'PNG, JPG, WEBP & SVG', desc: 'Upload single images or batch-import galleries and reorder pages freely.' },
        { tag: 'DOC', title: 'TXT & Markdown', desc: 'Auto-paginates plain text and markdown notes onto clean editorial sheets.' },
        { tag: 'OUT', title: 'Standalone HTML', desc: 'Download a self-contained HTML flipbook you can share or embed anywhere.' },
      ];

      cards.forEach((card, i) => {
        const y = 190 + i * 265;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(95, y, w - 190, 225);
        ctx.strokeStyle = '#e5dccb';
        ctx.lineWidth = 2;
        ctx.strokeRect(95, y, w - 190, 225);

        ctx.fillStyle = '#18202c';
        ctx.fillRect(130, y + 36, 92, 46);
        ctx.fillStyle = '#e0a458';
        ctx.font = '700 22px system-ui, sans-serif';
        ctx.fillText(card.tag, 152, y + 67);

        ctx.fillStyle = '#1f1b18';
        ctx.font = '700 32px Georgia, serif';
        ctx.fillText(card.title, 245, y + 68);

        ctx.fillStyle = '#524940';
        ctx.font = '400 24px system-ui, sans-serif';
        drawWrappedText(ctx, card.desc, 130, y + 130, w - 260, 36);
      });

      ctx.fillStyle = '#8b7e6d';
      ctx.font = '500 20px system-ui, sans-serif';
      ctx.fillText('03', w - 125, h - 70);
    }),
  });

  // Page 4: Visual Gallery Spread Left
  pages.push({
    id: 'sample-4',
    label: 'Page 4 · Visual Plate',
    sourceType: 'sample',
    ...createCanvasPage((ctx, w, h) => {
      ctx.fillStyle = '#1c2430';
      ctx.fillRect(0, 0, w, h);

      // Abstract architectural illustration
      const sky = ctx.createLinearGradient(0, 140, 0, 880);
      sky.addColorStop(0, '#d98a4e');
      sky.addColorStop(1, '#313d52');
      ctx.fillStyle = sky;
      ctx.fillRect(90, 140, w - 180, 740);

      ctx.fillStyle = '#f8e6c8';
      ctx.beginPath();
      ctx.arc(w / 2, 460, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#141922';
      ctx.beginPath();
      ctx.moveTo(90, 880);
      ctx.lineTo(360, 560);
      ctx.lineTo(610, 880);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1e2736';
      ctx.beginPath();
      ctx.moveTo(390, 880);
      ctx.lineTo(690, 500);
      ctx.lineTo(w - 90, 880);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f4efe6';
      ctx.font = '700 44px Georgia, serif';
      ctx.fillText('Plate I — Horizon Study', 90, 995);

      ctx.fillStyle = '#aab4c4';
      ctx.font = '400 25px system-ui, sans-serif';
      drawWrappedText(
        ctx,
        'High-resolution artwork, photography portfolios, product catalogs, and lookbooks preserve crisp edge detail and rich tonal contrast.',
        90,
        1065,
        w - 180,
        40
      );

      ctx.fillStyle = '#e0a458';
      ctx.font = '500 20px system-ui, sans-serif';
      ctx.fillText('04', 90, h - 70);
    }),
  });

  // Page 5: Interactive Controls Guide
  pages.push({
    id: 'sample-5',
    label: 'Page 5 · Controls & Tips',
    sourceType: 'sample',
    ...createCanvasPage((ctx, w, h) => {
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#8b7e6d';
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText('STUDIO WORKFLOW', 95, 110);

      ctx.fillStyle = '#1f1b18';
      ctx.font = '700 54px Georgia, serif';
      ctx.fillText('Controls & Export', 95, 210);

      const tips = [
        ['Drag or Click Corners', 'Grab any page corner to curl it smoothly, or use Left/Right arrow keys.'],
        ['Organize & Rotate', 'Open the Pages drawer to reorder slides, rotate images 90°, or append files.'],
        ['Spread & Hardcover', 'Switch between 2-page book spread and single-page reader mode anytime.'],
        ['Export HTML / Code', 'Download a standalone HTML flipbook with all your pages bundled inside.'],
      ];

      tips.forEach(([head, body], idx) => {
        const y = 320 + idx * 215;
        ctx.fillStyle = '#c57f33';
        ctx.font = '700 28px system-ui, sans-serif';
        ctx.fillText(`0${idx + 1}.`, 95, y);

        ctx.fillStyle = '#1f1b18';
        ctx.font = '700 32px Georgia, serif';
        ctx.fillText(head, 165, y);

        ctx.fillStyle = '#4f463d';
        ctx.font = '400 24px system-ui, sans-serif';
        drawWrappedText(ctx, body, 165, y + 48, w - 260, 36);
      });

      ctx.fillStyle = '#8b7e6d';
      ctx.font = '500 20px system-ui, sans-serif';
      ctx.fillText('05', w - 125, h - 70);
    }),
  });

  // Page 6: Back Cover
  pages.push({
    id: 'sample-6',
    label: 'Back Cover',
    sourceType: 'sample',
    ...createCanvasPage((ctx, w, h) => {
      ctx.fillStyle = '#11161f';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(224, 164, 88, 0.4)';
      ctx.lineWidth = 3;
      ctx.strokeRect(56, 56, w - 112, h - 112);

      ctx.fillStyle = '#f8f4ec';
      ctx.font = '700 46px Georgia, serif';
      ctx.fillText('Ready to create yours?', 140, 560);

      ctx.fillStyle = '#aeb7c4';
      ctx.font = '400 26px system-ui, sans-serif';
      drawWrappedText(
        ctx,
        'Click "+ Upload Document" in the top bar to convert any PDF, PNG, JPG, or text document into your own interactive flipbook.',
        140,
        640,
        w - 280,
        42
      );

      ctx.fillStyle = '#e0a458';
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText('FOLIOFLIP · CLIENT-SIDE FLIPBOOK STUDIO', 140, h - 120);
    }),
  });

  return pages;
}
