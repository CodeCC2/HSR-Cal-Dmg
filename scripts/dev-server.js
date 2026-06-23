const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8787;
const ROOT = path.join(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

async function proxyMihomo(uid, lang) {
  const response = await fetch(
    `https://api.mihomo.me/sr_info_parsed/${uid}?lang=${lang}`,
    {
      headers: {
        'User-Agent': 'HSR-Cal-Dmg/1.0 (github.com/CodeCC2/HSR-Cal-Dmg)',
      },
    },
  );

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON from upstream');
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Upstream error');
    error.status = response.status;
    throw error;
  }

  return data;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    });
    return res.end();
  }

  if (url.pathname === '/api/mihomo') {
    const uid = (url.searchParams.get('uid') || '').trim();
    const lang = url.searchParams.get('lang') === 'th' ? 'th' : 'en';

    if (!/^\d{5,12}$/.test(uid)) {
      return sendJson(res, 400, { error: 'UID ไม่ถูกต้อง' });
    }

    try {
      const data = await proxyMihomo(uid, lang);
      return sendJson(res, 200, data);
    } catch (error) {
      const status = error.status || 500;
      return sendJson(res, status, {
        error: status === 404 ? 'ไม่พบ UID นี้' : 'ไม่สามารถดึงข้อมูลได้',
      });
    }
  }

  let filePath = path.join(ROOT, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    return res.end('Not found');
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`HSR-Cal-Dmg dev server: http://localhost:${PORT}`);
});
