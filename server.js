const http = require('node:http');

// Free, database-free leaderboard. Scores live in memory and reset when the
// service restarts or its free instance sleeps/redeploys.
const scores = [];
const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
const postWindows = new Map();

function send(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': allowedOrigin,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    'cache-control': 'no-store'
  });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 4096) { reject(new Error('Payload too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.url === '/health') return send(res, 200, { ok: true, storage: 'temporary-memory' });

  if (req.url === '/api/leaderboard' && req.method === 'GET') {
    return send(res, 200, scores.slice(0, 100));
  }

  if (req.url === '/api/leaderboard' && req.method === 'POST') {
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const window = postWindows.get(ip) || { start: now, count: 0 };
    if (now - window.start > 60000) { window.start = now; window.count = 0; }
    window.count++;
    postWindows.set(ip, window);
    if (window.count > 10) return send(res, 429, { error: 'Too many score submissions; try again shortly' });

    try {
      const body = await readBody(req);
      const name = String(body.name || 'Runner').replace(/[<>\\u0000-\\u001f]/g, '').trim().slice(0, 16) || 'Runner';
      const distance = Number(body.distance);
      const coins = Number(body.coins);
      const world = ['DHAKA METRO', 'NEON CITY', 'NIGHT EXPRESS'].includes(body.world) ? body.world : 'DHAKA METRO';
      if (!Number.isSafeInteger(distance) || distance < 0 || distance > 10000000 ||
          !Number.isSafeInteger(coins) || coins < 0 || coins > 1000000) {
        return send(res, 400, { error: 'Invalid score' });
      }
      scores.push({ name, distance, coins, world, created_at: new Date().toISOString() });
      scores.sort((a, b) => b.distance - a.distance || b.coins - a.coins || a.created_at.localeCompare(b.created_at));
      if (scores.length > 500) scores.length = 500;
      return send(res, 201, { ok: true });
    } catch {
      return send(res, 400, { error: 'Could not save score' });
    }
  }
  return send(res, 404, { error: 'Not found' });
});

const port = Number(process.env.PORT || 3000);
server.listen(port, '0.0.0.0', () => console.log('Temporary leaderboard API listening on ' + port));
