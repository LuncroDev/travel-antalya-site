const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const guides = require('../_data/guides');
const photos = require('../_data/editorialPhotos.json');
const nav = require('../_data/nav');
const core = require('../js/ta-core');
const { stay } = require('../js/stay-days');
const { guideSchema } = require('../lib/guides');
const { toolFor } = require('../lib/explore');
const ids = new Set(photos.map(p => p.id));

test('every practical guide has sources, a date, a photo and search text of the right length', () => {
  assert.equal(guides.list.length, 3);
  for (const g of guides.list) {
    assert.ok(g.sources.length >= 8 && g.sources.every(s => /^https:\/\//.test(s.url) && s.label), g.url);
    assert.match(g.checked, /^\d{4}-\d{2}-\d{2}$/); assert.ok(ids.has(g.photo), g.photo);
    assert.ok(g.seo_title.length <= 60 && g.seo_description.length <= 155, g.url);
    assert.equal(guideSchema(g)['@graph'].length, 3);
    assert.ok(JSON.stringify(nav).includes(g.url), 'menu ' + g.url);
    assert.ok(fs.readFileSync('_includes/base.njk', 'utf8').includes(`href="${g.url}"`), 'footer ' + g.url);
  }
  for (const b of guides.stay.bases) assert.ok(ids.has(b.photo), b.photo);
});
test('airport guide covers every stay area with times from the road graph', () => {
  const a = guides.airport.areas;
  assert.deepEqual(a.map(x => x.id), ['city', 'konyaalti', 'lara', 'belek', 'side', 'alanya', 'kemer', 'kas']);
  for (const x of a) { assert.ok(core.NODES[x.node]); assert.equal(x.min, core.leg('airport', x.node).min); assert.ok(x.pick && x.bus && x.busShort && x.late); }
  assert.equal(a[0].taxiText, 'about 700 TL'); assert.match(a[3].taxiText, /^about 1,750 to 2,450 TL$/);
  assert.equal(toolFor('antalya-tram-guide').href, '/airport-to-hotel/');
  assert.match(toolFor('gazipasa-alanya-airport-guide').href, /distances/);
});
test('accessible guide only shows ticks it can name', () => {
  const g = guides.accessible;
  for (const b of g.beaches) assert.ok(b.has.length && b.has.every(x => x.label), b.name);
  assert.equal(g.beaches.filter(b => b.t.includes('s')).length, 5);
  for (const r of [...g.hotels, ...g.sights]) for (const m of r[0].matchAll(/href="\/([^/]+)\/([^/]+)\/"/g)) assert.ok(fs.readdirSync('content/' + m[1]).some(f => f === m[2] + '.md'), m[2]);
});
test('stay counter follows 90 days in any 180', () => {
  assert.deepEqual(stay('2027-01-01', 90, []), { days: 90, last: '2027-03-31' });
  assert.equal(stay('2027-01-01', 60, []).days, 60);
  assert.deepEqual(stay('2027-01-01', 90, [['2026-11-01', '2026-11-30']]), { days: 60, last: '2027-03-01' });
  assert.equal(stay('2027-01-01', 90, [['2026-10-03', '2026-12-31']]).days, 0);
  assert.equal(stay('2027-07-01', 90, [['2026-10-03', '2026-12-31']]).days, 90);
  assert.equal(stay('', 90, []), null);
});
