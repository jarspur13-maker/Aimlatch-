const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const events = {
  visits: 0,
  interests: 0,
  recent: []
};

const index = fs.readFileSync(
  path.join(__dirname, 'index.html')
);

function send(res, status, type, body) {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function authorized(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Basic ')) return false;

  try {
    const password = Buffer.from(
      h.slice(6), 'base64'
    ).toString().split(':').slice(1).join(':');

    return password === ADMIN_PASSWORD && !!ADMIN_PASSWORD;
  } catch {
    return false;
  }
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    return send(res, 200, 'text/html; charset=utf-8', index);
  }

  if (req.method === 'POST' && req.url === '/api/view') {
    events.visits++;
    return send(res, 204, 'text/plain', '');
  }

  if (req.method === 'POST' && req.url === '/api/interest') {
    events.interests++;
    events.recent.unshift(new Date().toISOString());
    events.recent = events.recent.slice(0, 30);
    return send(res, 200, 'application/json', JSON.stringify({ ok: true }));
  }

  if (req.method === 'GET' && req.url === '/admin') {
    if (!authorized(req)) {
      res.writeHead(401, {
        'WWW-Authenticate': 'Basic realm="Aimlatch admin"',
        'Cache-Control': 'no-store'
      });
      return res.end('Přístup pouze pro správce.');
    }

    const html = `<!doctype html>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <title>Aimlatch admin</title>
    <body style="background:#101114;color:#eee;font:18px Arial;padding:24px">
    <h1 style="color:#bcfa39">Aimlatch – administrace</h1>
    <p>Návštěvy od posledního restartu: <b>${events.visits}</b></p>
    <p>Projevené zájmy: <b>${events.interests}</b></p>
    <h2>Posledních zájmů</h2>
    <ul>${events.recent.map(x => `<li>${x}</li>`).join('')}</ul>
    <p><small>Statistiky se při restartu serveru smažou. Nejde o objednávky.</small></p>
    </body>`;

    return send(res, 200, 'text/html; charset=utf-8', html);
  }

  send(res, 404, 'text/plain; charset=utf-8', 'Nenalezeno');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Aimlatch listening on ${PORT}`);
});
