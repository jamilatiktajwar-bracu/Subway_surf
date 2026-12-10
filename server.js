const http = require('node:http');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false });
const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
const schema = `CREATE TABLE IF NOT EXISTS leaderboard (
 id BIGSERIAL PRIMARY KEY,
 player_name VARCHAR(16) NOT NULL,
 distance INTEGER NOT NULL CHECK (distance >= 0 AND distance <= 10000000),
 coins INTEGER NOT NULL CHECK (coins >= 0 AND coins <= 1000000),
 world VARCHAR(32) NOT NULL DEFAULT 'DHAKA METRO',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS leaderboard_rank_idx ON leaderboard(distance DESC, coins DESC, created_at ASC);`;

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': allowedOrigin, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 4096) reject(new Error('Payload too large')); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}
let ready;
const postWindows = new Map();
async function init() { await pool.query(schema); }
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.url === '/health') return send(res, 200, { ok: true });
  if (req.url === '/api/leaderboard' && req.method === 'GET') {
    try { await (ready ||= init()); const q = await pool.query('SELECT player_name AS name, distance, coins, world, created_at FROM leaderboard ORDER BY distance DESC, coins DESC, created_at ASC LIMIT 100'); return send(res, 200, q.rows); }
    catch (e) { console.error(e); return send(res, 503, { error: 'Leaderboard unavailable' }); }
  }
  if (req.url === '/api/leaderboard' && req.method === 'POST') {
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const now = Date.now(), window = postWindows.get(ip) || { start: now, count: 0 };
    if (now - window.start > 60000) { window.start = now; window.count = 0; }
    window.count++; postWindows.set(ip, window);
    if (window.count > 10) return send(res, 429, { error: 'Too many score submissions; try again shortly' });
    try {
      await (ready ||= init());
      const body = await readBody(req);
      const name = String(body.name || 'Runner').replace(/[<>\\u0000-\\u001f]/g, '').trim().slice(0, 16) || 'Runner';
      const distance = Number(body.distance), coins = Number(body.coins);
      const world = ['DHAKA METRO', 'NEON CITY', 'NIGHT EXPRESS'].includes(body.world) ? body.world : 'DHAKA METRO';
      if (!Number.isSafeInteger(distance) || distance < 0 || distance > 10000000 || !Number.isSafeInteger(coins) || coins < 0 || coins > 1000000) return send(res, 400, { error: 'Invalid score' });
      const q = await pool.query('INSERT INTO leaderboard(player_name,distance,coins,world) VALUES($1,$2,$3,$4) RETURNING id', [name,distance,coins,world]);
      return send(res, 201, { ok: true, id: q.rows[0].id });
    } catch (e) { console.error(e); return send(res, 400, { error: 'Could not save score' }); }
  }
  return send(res, 404, { error: 'Not found' });
});
const port = Number(process.env.PORT || 3000);
server.listen(port, '0.0.0.0', () => console.log('Metro Dash leaderboard API listening on ' + port));
process.on('SIGTERM', async () => { server.close(); await pool.end(); });
