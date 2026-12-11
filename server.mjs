import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLISHED_DIR = path.join(__dirname, 'published');
const MAX_BODY_BYTES = 60 * 1024 * 1024; // 60 MB

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

function getLanIpv4() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function makeBookId(title = 'flipbook') {
  const slug = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 28) || 'flipbook';
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${slug}-${suffix}`;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Flipbook payload exceeds 60 MB limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });

    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  const reqPath = reqUrl.pathname;

  // API: Publish flipbook to get a shareable URL
  if (req.method === 'POST' && reqPath === '/api/publish') {
    try {
      const payload = await readJsonBody(req);
      if (!payload || !Array.isArray(payload.pages) || payload.pages.length === 0) {
        sendJson(res, 400, { error: 'No flipbook pages provided.' });
        return;
      }

      fs.mkdirSync(PUBLISHED_DIR, { recursive: true });
      const id = makeBookId(payload.title);
      const record = {
        id,
        title: String(payload.title || 'Shared Flipbook').slice(0, 140),
        hardCover: Boolean(payload.hardCover),
        singlePage: Boolean(payload.singlePage),
        createdAt: new Date().toISOString(),
        pages: payload.pages.map((p, idx) => ({
          id: p.id || `page-${idx + 1}`,
          dataUrl: p.dataUrl,
          width: Number(p.width) || 1000,
          height: Number(p.height) || 1400,
          label: p.label || `Page ${idx + 1}`,
          sourceType: p.sourceType || 'shared',
        })),
      };

      fs.writeFileSync(path.join(PUBLISHED_DIR, `${id}.json`), JSON.stringify(record), 'utf8');

      const lanIp = getLanIpv4();
      const sharePath = `/?book=${encodeURIComponent(id)}`;
      const localUrl = `http://127.0.0.1:${PORT}${sharePath}`;
      const networkUrl = lanIp ? `http://${lanIp}:${PORT}${sharePath}` : null;

      sendJson(res, 200, {
        id,
        sharePath,
        localUrl,
        networkUrl,
      });
    } catch (err) {
      sendJson(res, 500, { error: err?.message || 'Failed to publish flipbook.' });
    }
    return;
  }

  // API: Fetch a published flipbook by id
  if (req.method === 'GET' && reqPath.startsWith('/api/books/')) {
    const rawId = decodeURIComponent(reqPath.slice('/api/books/'.length)).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!rawId) {
      sendJson(res, 400, { error: 'Invalid book ID.' });
      return;
    }
    const bookFile = path.join(PUBLISHED_DIR, `${rawId}.json`);
    if (!fs.existsSync(bookFile)) {
      sendJson(res, 404, { error: 'Shared flipbook not found.' });
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    fs.createReadStream(bookFile).pipe(res);
    return;
  }

  // Direct shortcut for KGS Industry Guide Handbook flipbook
  if ((req.method === 'GET' || req.method === 'HEAD') && (reqPath === '/handbook' || reqPath === '/handbook/')) {
    const handbookPath = path.join(__dirname, 'KGS-INDUSTRY-GUIDE-HANDBOOK.html');
    if (fs.existsSync(handbookPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        fs.createReadStream(handbookPath).pipe(res);
      }
      return;
    }
  }

  // Static files
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(__dirname, safePath === '/' || safePath === '\\' ? 'index.html' : safePath);

  if (!filePath.startsWith(__dirname) || filePath.startsWith(PUBLISHED_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  const lanIp = getLanIpv4();
  console.log(`FolioFlip Studio running at http://127.0.0.1:${PORT}`);
  if (lanIp) {
    console.log(`Network Share URL: http://${lanIp}:${PORT}`);
  }
});
