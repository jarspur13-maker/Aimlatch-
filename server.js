
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ROOT = __dirname;
const MAX_BODY_BYTES = 2048;

const events = {
  visits: 0,
  interests: 0,
  byThickness: {
    '0,6 mm': 0,
    '0,8 mm': 0,
    '1,0 mm': 0
  },
  recent: []
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8'
};

function send(res, status, type, body) {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY'
  });
  res.end(body);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function authorized(req) {
  if (!ADMIN_PASSWORD) return false;

  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;

  try {
    const decoded = Buffer.from(
      header.slice(6),
      'base64'
    ).toString('utf8');

    const separator = decoded.indexOf(':');

    return separator >= 0 &&
      decoded.slice(separator + 1) === ADMIN_PASSWORD;
  } catch {
    return false;
  }
}

function adminPage() {
  const recentRows = events.recent.map(item =>
    `<tr><td>${escapeHtml(item.time)}</td><td>${escapeHtml(item.thickness)}</td></tr>`
  ).join('');

  const thicknessRows = Object.entries(events.byThickness).map(
    ([name, count]) =>
      `<tr><td>${escapeHtml(name)}</td><td>${count}</td></tr>`
  ).join('');

  return `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Aimlatch – administrace</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#090c09;color:#f4f7f1;font:16px/1.5 system-ui,Arial;padding:24px}
.wrap{max-width:900px;margin:auto}
h1{color:#c5ff39}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.card{background:#151c14;border:1px solid #33402e;border-radius:14px;padding:20px}
.num{font-size:36px;font-weight:900;color:#c5ff39}
table{width:100%;border-collapse:collapse;margin-top:12px}
td,th{text-align:left;padding:10px;border-bottom:1px solid #34402f}
small,.muted{color:#9eaa98}
.top{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
a{color:#c5ff39}
@media(max-width:600px){.grid{grid-template-columns:1fr}body{padding:16px}}
</style>
</head>
<body>
<main class="wrap">
<div class="top">
<h1>AIMLATCH / ADMIN</h1>
<a href="/">Otevřít web ↗</a>
</div>

<div class="grid">
<section class="card">
<div class="muted">Zobrazení stránky</div>
<div class="num">${events.visits}</div>
</section>
<section class="card">
<div class="muted">Nezávazné zájmy celkem</div>
<div class="num">${events.interests}</div>
</section>
</div>

<section class="card" style="margin-top:14px">
<h2>Zájem podle tloušťky</h2>
<table>
<thead><tr><th>Varianta</th><th>Počet</th></tr></thead>
<tbody>${thicknessRows}</tbody>
</table>
</section>

<section class="card" style="margin-top:14px">
<h2>Posledních 30 zájmů</h2>
<table>
<thead><tr><th>Čas (UTC)</th><th>Tloušťka</th></tr></thead>
<tbody>${recentRows || '<tr><td colspan="2">Zatím žádné zájmy.</td></tr>'}</tbody>
</table>
</section>

<p class="muted">
<small>
Jde o anonymní počty, ne o objednávky.
Statistiky jsou pouze v paměti serveru a po restartu
nebo novém nasazení se vynulují.
</small>
</p>
</main>
</body>
</html>`;
}

function readJson(req, res, callback) {
  let body = '';
  let tooLarge = false;

  req.on('data', chunk => {
    if (tooLarge) return;

    body += chunk.toString('utf8');

    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
      tooLarge = true;
      send(res, 413, 'application/json; charset=utf-8',
        JSON.stringify({ ok: false, error: 'body_too_large' }));
      req.destroy();
    }
  });

  req.on('end', () => {
    if (tooLarge) return;

    try {
      callback(body ? JSON.parse(body) : {});
    } catch {
      send(res, 400, 'application/json; charset=utf-8',
        JSON.stringify({ ok: false, error: 'invalid_json' }));
    }
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(
    req.url,
    `http://${req.headers.host || 'localhost'}`
  );

  if (req.method === 'GET' && url.pathname === '/') {
    const file = path.join(ROOT, 'index.html');

    if (!fs.existsSync(file)) {
      return send(res, 500, 'text/plain; charset=utf-8', 'Chybí index.html');
    }

    return send(res, 200, MIME['.html'], fs.readFileSync(file));
  }

  if (req.method === 'GET' && url.pathname === '/aimlatch-hero.png') {
    const file = path.join(ROOT, 'aimlatch-hero.png');

    if (!fs.existsSync(file)) {
      return send(res, 404, 'text/plain; charset=utf-8', 'Obrázek nenalezen');
    }

    return send(res, 200, MIME['.png'], fs.readFileSync(file));
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    return send(res, 200, 'application/json; charset=utf-8',
      JSON.stringify({ ok: true }));
  }

  if (req.method === 'POST' && url.pathname === '/api/view') {
    events.visits++;
    return send(res, 204, 'text/plain; charset=utf-8', '');
  }

  if (req.method === 'POST' && url.pathname === '/api/interest') {
    return readJson(req, res, data => {
      const allowed = ['0,6 mm', '0,8 mm', '1,0 mm'];

      if (!data || !allowed.includes(data.thickness)) {
        return send(res, 400, 'application/json; charset=utf-8',
          JSON.stringify({ ok: false, error: 'invalid_thickness' }));
      }

      const thickness = data.thickness;

      events.interests++;
      events.byThickness[thickness]++;

      events.recent.unshift({
        time: new Date().toISOString().replace('T', ' ').replace('Z', ''),
        thickness
      });

      events.recent = events.recent.slice(0, 30);

      return send(res, 200, 'application/json; charset=utf-8',
        JSON.stringify({ ok: true }));
    });
  }

  if (req.method === 'GET' && url.pathname === '/admin') {
    if (!authorized(req)) {
      res.writeHead(401, {
        'WWW-Authenticate': 'Basic realm="Aimlatch admin"',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });

      return res.end('Přístup pouze pro správce.');
    }

    return send(res, 200, 'text/html; charset=utf-8', adminPage());
  }

  return send(res, 404, 'text/plain; charset=utf-8', 'Nenalezeno');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Aimlatch listening on ${PORT}`);
});
