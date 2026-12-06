// Download photo candidates for review (staging branch only, never main).
'use strict';
const fs = require('node:fs'); const path = require('node:path');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const EXT = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/webp': 'webp', 'image/png': 'png', 'image/avif': 'avif', 'image/gif': 'gif' };
const dir = __dirname; const queue = JSON.parse(fs.readFileSync(path.join(dir, 'queue.json'), 'utf8'));
const resFile = path.join(dir, 'result.json');
const result = fs.existsSync(resFile) ? JSON.parse(fs.readFileSync(resFile, 'utf8')) : {};
async function get(url, referer) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 30000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'image/avif,image/webp,image/jpeg,image/*;q=0.8', 'Accept-Language': 'en,tr;q=0.8', Referer: referer } });
    const type = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok) return { error: `${r.status}` };
    let ext = EXT[type];
    if (!ext) { const sig = buf.subarray(0, 12).toString('hex'); ext = sig.startsWith('ffd8') ? 'jpg' : sig.startsWith('89504e47') ? 'png' : sig.includes('57454250') ? 'webp' : null; }
    if (!ext) return { error: `not an image (${type || 'no type'})` };
    if (buf.length < 5000) return { error: `too small ${buf.length}` };
    return { buf, ext };
  } catch (e) { return { error: String(e.message || e) }; } finally { clearTimeout(t); }
}
async function one(c) {
  if (result[c.id] && result[c.id].ok) return;
  let got = await get(c.url, c.page);
  if (got.error) got = await get(c.url, new URL(c.url).origin + '/');
  if (got.error) { result[c.id] = { ok: false, error: got.error }; return; }
  const raw = path.join(dir, 'raw', `${c.file}.${got.ext}`); fs.mkdirSync(path.dirname(raw), { recursive: true }); fs.writeFileSync(raw, got.buf);
  result[c.id] = { ok: true, raw: path.relative(dir, raw), bytes: got.buf.length };
}
(async () => {
  const todo = [...queue]; const workers = Array.from({ length: 6 }, async () => { while (todo.length) { await one(todo.shift()); } });
  await Promise.all(workers);
  fs.writeFileSync(resFile, JSON.stringify(result, null, 1));
  const ok = Object.values(result).filter(r => r.ok).length; console.log('ok', ok, 'failed', Object.keys(result).length - ok);
})();
