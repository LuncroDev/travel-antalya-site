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
  for (const f of fs.readdirSync('content/blog').filter(n => n.endsWith('.md'))) { const t = toolFor(f.replace('.md', '')); if (t) assert.ok(ids.has(t.photo) && (!t.photo2 || ids.has(t.photo2)), f); }
});
test('Antalya clock: time zones, summer time and the length of the day', () => {
  const T = require('../js/ta-time'), jan = new Date('2027-01-15T12:00:00Z'), jul = new Date('2027-07-15T12:00:00Z');
  assert.deepEqual(['Europe/London', 'Europe/Berlin', 'Europe/Moscow', 'Asia/Kolkata', 'America/New_York'].map(z => [T.gap(z, jan), T.gap(z, jul)]), [[-180, -120], [-120, -60], [0, 0], [150, 150], [-480, -420]]);
  assert.equal(T.clock(-60), '23:00'); assert.equal(T.span(-150, 'en'), '2 hours 30 minutes'); assert.equal(T.span(60, 'de'), '1 Stunde'); assert.deepEqual([60, 120, 300, 1260].map(m => T.span(m, 'ru')), ['1 час', '2 часа', '5 часов', '21 час']);
  // Same times as the table in our sunrise article, which was checked against two other calculators.
  const min = t => t.split(':')[0] * 60 + Number(t.split(':')[1]), table = fs.readFileSync('content/blog/sunrise-sunset-daylight-hours-antalya.md', 'utf8').matchAll(/^\| (\d+) (\w{3}) 2027 \| [\d:]+ \| ([\d:]+) \| [\d:]+ \| ([\d:]+) \|/gm);
  let rows = 0; for (const [, d, m, rise, set] of table) { const s = T.sun(2027, 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m) / 3 + 1, Number(d)); assert.ok(Math.abs(s.rise - min(rise)) <= 1 && Math.abs(s.set - min(set)) <= 1, `${d} ${m}: ${T.clock(s.rise)} ${T.clock(s.set)}`); rows++; }
  assert.equal(rows, 24);
  const { pages } = require('../_data/timeHub');
  assert.deepEqual(pages.map(p => p.lang), ['en', 'de', 'ru']);
  for (const p of pages) { assert.equal(p.months.length, 12); assert.ok(p.rows.length >= 9 && p.faq.length === 5); assert.ok(p.title.length <= 60 && p.description.length <= 160, p.lang); }
  assert.deepEqual(pages.map(p => [p.cities[0].name, p.rows[0].winter]), [['London', '3 hours behind'], ['Berlin', '2 Stunden früher'], ['Москва', 'Одинаковое время']]);
});
test('month picker: the months fit the wish, and every month has its article', () => {
  const { score } = require('../js/month-picker'), { months, likes } = require('../_data/monthPicker');
  const best = (...wants) => months.map((m, i) => [score(m, wants), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3).map(x => months[x[1]].name);
  assert.ok(best('swim').includes('August')); assert.ok(!best('hike').some(m => ['June', 'July', 'August', 'September'].includes(m)));
  assert.equal(best('swim', 'ruins')[0], 'October'); assert.ok(best('cheap', 'quiet').some(m => ['January', 'February', 'December'].includes(m)));
  for (const m of months) { for (const [k] of likes) assert.ok(m.fit[k] >= 0 && m.fit[k] <= 100, `${m.name} ${k}`); assert.ok(fs.existsSync(`content${m.href.slice(0, -1)}.md`), m.href); }
});
test('trip cost: the parts add up and follow the choices', () => {
  const { sum } = require('../js/trip-cost'), { prices, bases } = require('../_data/tripCost');
  const q = { adults: 2, kids: 0, nights: 7, month: 5, base: 'city', eat: 'simple', ride: 'bus', sights: 3, hotel: 0 }, c = sum(q, prices);
  assert.ok(Math.abs(c.total - (c.hotel + c.food + c.air + c.around + c.sights)) < 1e-9); assert.equal(c.sights, 66); assert.equal(c.hotel, 0);
  assert.equal(sum({ ...q, eat: 'allin' }, prices).food, 0); assert.equal(sum({ ...q, ride: 'none' }, prices).around, 0); assert.equal(sum({ ...q, ride: 'car' }, prices).air, 0); assert.equal(sum({ ...q, hotel: 90 }, prices).hotel, 630);
  assert.ok(sum({ ...q, eat: 'comfy' }, prices).total > c.total && sum({ ...q, nights: 14 }, prices).total > c.total && sum({ ...q, ride: 'taxi' }, prices).around > c.around);
  for (const b of bases) for (const ride of ['none', 'bus', 'taxi', 'car']) for (const kids of [0, 3]) { const x = sum({ ...q, base: b.id, ride, kids }, prices); assert.ok(Object.values(x).every(Number.isFinite), `${b.id} ${ride}`); }
});
test('golf finder: limits per club, and per course at Antalya Golf Club', () => {
  const { check } = require('../js/golf-finder'), { clubs } = require('../_data/golfHub'), limits = slug => clubs.find(c => c.slug === slug).limits;
  assert.equal(check(limits('carya-golf-club'), 36, 1), 'yes'); assert.equal(check(limits('carya-golf-club'), 37, 1), 'no');
  assert.equal(check(limits('antalya-golf-club'), 24, 1), 'yes'); assert.equal(check(limits('antalya-golf-club'), 26, 1), 'Pasha'); assert.equal(check(limits('antalya-golf-club'), 30, 1), 'no'); assert.equal(check(limits('antalya-golf-club'), 30, 2), 'Pasha');
  assert.equal(clubs.length, fs.readdirSync('content/golf').filter(f => f.endsWith('.md')).length);
});
test('harbour picture: light follows the sun, boats stay on the sea', () => {
  const H = require('../js/harbour');
  for (let s = -200; s <= 200; s += 7) { const w = H.weights(s); assert.ok(Math.abs(w[0] + w[1] + w[2] - 1) < 1e-9 && w.every(x => x >= 0 && x <= 1), String(s)); }
  assert.deepEqual(H.weights(120), [1, 0, 0]); assert.deepEqual(H.weights(-120), [0, 0, 1]); assert.ok(H.weights(-24)[1] > .9);
  assert.ok(Math.abs(H.moon(Date.UTC(2026, 11, 24, 1, 28)) - .5) < .02, 'full moon on 24 December 2026');
  for (const way of H.WAYS) { assert.ok(H.BOATS[way.boat], way.boat); for (let t = 0; t < way.secs; t += 3) { const p = H.where(way, t); if (p) assert.ok(p.y > 336 && p.y < 560 && p.scale > 0 && p.scale < 1, `${way.boat} ${t}`); } assert.ok(H.where(way, 0), 'every boat is out when the page opens'); }
  const html = fs.readFileSync('time-in-antalya.njk', 'utf8'); for (const f of ['day-1400', 'day-860', 'dusk-1400', 'dusk-860', 'night-1400', 'night-860', 'mask', 'ships']) assert.ok(fs.statSync(`images/harbour/${f}.webp`).size < 300000, f);
  // The photo is CC BY-SA: author, licence and what we changed stand on /photography/, which every footer links to.
  const ph = photos.find(p => p.id === 'kaleici-marina'); assert.equal(ph.author + ' ' + ph.license, 'REHBER0770 CC BY-SA 4.0'); assert.match(ph.changes, /harbour picture.*same licence/);
});
test('photos in the trip cost and golf tools exist', () => {
  const ids = new Set(photos.map(p => p.id)), { bases, eating } = require('../_data/tripCost'), { clubs } = require('../_data/golfHub');
  for (const b of bases) assert.ok(ids.has(b.photo) && b.alt, b.id); for (const e of eating) assert.ok(fs.existsSync(e.photo.slice(1)) && e.alt, e.id);
  for (const c of clubs) { assert.ok(fs.existsSync(`images/clubs/${c.slug}.webp`), c.slug); assert.ok(c.tip, c.slug); }
});
test('the tables in the Turkey weather articles match the official averages', () => {
  const N = require('../_data/turkeyNormals.json'), months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], n = s => Number(s.replace('−', '-').replace(/[^\d-]/g, '')), r = x => Math.sign(x) * Math.round(Math.abs(x)) || 0;
  months.forEach((month, m) => {
    const text = fs.readFileSync(`content/blog/turkey-weather-in-${month}.md`, 'utf8');
    for (const p of N.places) {
      const row = text.split('\n').find(l => l.startsWith(`| ${p.name} |`)); assert.ok(row, month + ' ' + p.name);
      assert.deepEqual(row.split('|').slice(2, 6).map(n), [p.high, p.low, p.wet, p.rain].map(x => r(x[m])), month + ' ' + p.name);
    }
    // The month before, this month and the month after, side by side.
    const three = [(m + 11) % 12, m, (m + 1) % 12], cells = label => text.split('\n').find(l => l.startsWith(`| ${label} |`)).split('|').slice(2, 5).map(x => x.trim());
    for (const [label, name] of [['Antalya', 'Antalya'], ['Bodrum', 'Bodrum'], ['Istanbul', 'Istanbul'], ['Cappadocia', 'Cappadocia (Nevşehir)']]) assert.deepEqual(cells(label + ' by day').map(n), three.map(i => r(N.places.find(p => p.name === name).high[i])), month + ' ' + label);
    assert.deepEqual(cells('Mediterranean Sea'), three.map(i => N.sea.mediterranean[i].toFixed(1) + '°C'), month + ' sea');
  });
});
