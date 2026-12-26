const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const matter = require('gray-matter');
const core = require('../js/ta-core');
const { slugify } = require('../lib/content');
const ai = require('../lib/trip-ai');
const weather = require('../lib/weather');
const { toolFor } = require('../lib/explore');
const photos = require('../_data/editorialPhotos.json');

const rows = fs.readdirSync('content/things-to-do').filter(f => f.endsWith('.md')).map(f => matter(fs.readFileSync('content/things-to-do/' + f, 'utf8')).data)
  .map(d => ({ id: slugify(d.title), t: d.title, la: Number(d.map_lat) || null, ln: Number(d.map_lng) || null, c: d.category, d: d.district_slug }));
const closed = id => core.FACTS[id] && core.FACTS[id][6] && core.FACTS[id][6].off;

test('drive times match the published road distances', () => {
  assert.equal(core.leg('city', 'kas').km, 187); // KGM table, quoted in the Kaş day-trip post
  assert.ok(core.leg('airport', 'belek').min < 45 && core.leg('city', 'kas').min > 170);
  assert.equal(core.leg('side', 'alanya').km, core.leg('alanya', 'side').km);
});
test('every plan uses each open place once and ends at a sensible hour', () => {
  for (const base of [...Object.keys(core.BASES), ...Object.keys(core.ROADTRIPS)]) for (const who of ['couple', 'family']) for (const month of [1, 7]) {
    const p = core.plan({ days: 7, base, who, month, likes: ['beach', 'history'] }, rows), stops = p.days.flatMap(d => d.stops);
    assert.equal(p.days.length, 7); assert.equal(new Set(stops).size, stops.length, base);
    assert.ok(stops.length >= 5 && !stops.some(closed), base);
    for (const d of p.days) assert.ok(core.schedule(d.stops.map(s => p.facts[s]), d.start, d.end).ends <= 21 * 60, `${base} ${d.title}`);
  }
});
test('beach stays get a beach day near the bed in summer, not in winter', () => {
  const titles = month => core.plan({ days: 3, base: 'side', who: 'family', month, likes: ['beach'] }, rows).days.map(d => d.title);
  assert.ok(titles(7).includes('A beach day in Side')); assert.ok(!titles(1).includes('A beach day in Side'));
});
test('the planner reads plain sentences', () => {
  const p = core.parse('5 days in Side with two kids in June, beaches and easy days, no car', rows);
  assert.deepEqual([p.days, p.base, p.who, p.month, p.pace, p.car], [5, 'side', 'family', 6, 'easy', false]);
  assert.ok(p.likes.includes('beach'));
});
test('a shared link brings back the same plan', () => {
  const p = core.plan({ days: 3, base: 'kas', month: 9, likes: ['beach'] }, rows), back = core.fromQuery('?' + core.toQuery(p.q, p.days));
  assert.deepEqual(back.stops, p.days.map(d => d.stops)); assert.equal(back.q.base, 'kas');
});
test('AI answers are limited to places in the guide, and the AI is off by default', () => {
  assert.equal(require('../_data/features').aiPlanner, false);
  const places = rows.map(r => ({ ...r, x: '' })), sys = ai.system(places);
  for (const r of rows) assert.equal(sys.includes(`\n${r.id} |`), !closed(r.id), r.id);
  const plan = ai.check({ base: 'side', month: 6, who: 'family', pace: 'easy', car: true, reply: 'Only €10 at https://x.example', days: [{ title: '<b>One</b>', stops: ['made-up', 'side-ancient-city', 'side-ancient-city'] }, { title: 'Two', stops: ['kaputas-beach', 'manavgat-waterfall'] }] }, places);
  assert.deepEqual(plan.days[0].stops, ['side-ancient-city']); assert.ok(!/[<>]/.test(plan.days[0].title));
  assert.equal(plan.days[1].stops.length, 1); assert.ok(!/€|https/.test(plan.reply));
  assert.equal(ai.check({ base: 'side', days: [{ title: 'x', stops: ['nope'] }] }, places), null);
  assert.equal(ai.request({ text: ' ' }, places), null);
  assert.ok(ai.request({ text: 'x'.repeat(5000), settings: { base: 'evil', days: 99 } }, places).length < 700);
});
test('the AI function refuses to run while the switch is off', async () => {
  const { default: handler } = await import('../netlify/functions/trip-plan.mjs');
  const r = await handler(new Request('https://travel-antalya.com/api/trip-plan', { method: 'POST', body: '{"text":"3 days"}' }));
  assert.equal(r.status, 503);
});
test('forecast summary keeps local days, highs and lows', () => {
  const step = (time, t, code) => ({ time, data: { instant: { details: { air_temperature: t, wind_speed: 3 } }, next_1_hours: { summary: { symbol_code: code } }, next_6_hours: { summary: { symbol_code: code }, details: {} } } });
  const w = weather.summarise({ properties: { meta: { updated_at: 'x' }, timeseries: [step('2026-12-24T09:00:00Z', 15, 'fair_day'), step('2026-12-24T20:00:00Z', 9, 'clearsky_night'), step('2026-12-24T21:30:00Z', 8, 'rain'), step('2026-12-25T09:00:00Z', 14, 'rain')] } });
  assert.deepEqual(w.days.map(d => [d.date, d.high, d.low, d.symbol]), [['2026-12-24', 15, 9, 'fair_day'], ['2026-12-25', 14, 8, 'rain']]);
});
test('forecast adds up rain once and keeps the strongest wind', () => {
  const at = (time, t, wind, one, six) => ({ time, data: { instant: { details: { air_temperature: t, wind_speed: wind } }, ...(one === undefined ? {} : { next_1_hours: { summary: { symbol_code: 'rain' }, details: { precipitation_amount: one } } }), next_6_hours: { summary: { symbol_code: 'rain' }, details: { precipitation_amount: six } } } });
  const w = weather.summarise({ properties: { meta: { updated_at: 'x' }, timeseries: [at('2026-12-24T08:00:00Z', 12, 4, 1.2, 9), at('2026-12-24T09:00:00Z', 13, 9, 0.8, 9), at('2026-12-25T09:00:00Z', 14, 6, undefined, 5.5), at('2026-12-25T15:00:00Z', 11, 3, undefined, 2)] } });
  assert.deepEqual(w.days.map(d => [d.rain, d.wind]), [[2, 9], [7.5, 6]]);
});
test('every resort weather page has a place the forecast knows', () => {
  const matter = require('gray-matter');
  for (const lang of ['en', 'de']) for (const f of fs.readdirSync(`content/weather/${lang}`).filter(n => n.endsWith('.md'))) assert.ok(weather.PLACES[matter(fs.readFileSync(`content/weather/${lang}/${f}`, 'utf8')).data.place], f);
});
test('destination guides cover all districts and point at real pages', () => {
  const matter = require('gray-matter'), { slugify } = require('../lib/content');
  const guides = fs.readdirSync('content/destinations').filter(n => n.endsWith('.md')).map(f => matter(fs.readFileSync('content/destinations/' + f, 'utf8')).data);
  for (const d of require('../_data/destinations.json')) assert.ok(guides.some(g => g.slug === d.slug), d.slug);
  const things = new Set(fs.readdirSync('content/things-to-do').filter(n => n.endsWith('.md')).map(f => slugify(matter(fs.readFileSync('content/things-to-do/' + f, 'utf8')).data.title)));
  const ids = new Set(photos.map(p => p.id));
  for (const g of guides) {
    for (const s of g.see) assert.ok(things.has(s), `${g.slug}: ${s}`);
    assert.ok(ids.has(g.photo_id) && g.inline_photos.every(i => ids.has(i)), g.slug);
    assert.ok(!g.node || core.NODES[g.node], g.slug); assert.ok(g.faq.length >= 3, g.slug);
    assert.ok(g.seo_title.length <= 60 && g.seo_description.length <= 160, g.slug);
  }
});
test('beaches and areas point at real pages, photos and road nodes', () => {
  const ids = new Set(photos.map(p => p.id)), beaches = require('../_data/beaches'), areas = require('../_data/stayAreas');
  for (const b of beaches) { assert.ok(core.NODES[b.node], b.id); assert.ok(b.photo ? ids.has(b.photo) : rows.some(r => r.id === b.thing), b.id); assert.ok(b.la > 36 && b.la < 37.2 && b.ln > 29.2 && b.ln < 32.6, b.id); }
  for (const a of areas) { assert.ok(core.BASES[a.id], a.id); assert.ok(ids.has(a.photo), a.id); assert.equal(Object.keys(a.s).length, 12); }
  for (const f of fs.readdirSync('content/blog').filter(n => n.endsWith('.md'))) { const t = toolFor(f.replace('.md', '')); if (t) assert.ok(ids.has(t.photo), f); }
});
