const test = require('node:test');
const assert = require('node:assert/strict');
const health = require('../_data/health');
const rows = require('../_data/healthFacilities.json');
const photos = require('../_data/editorialPhotos.json');
const core = require('../js/ta-core');
const { healthRows, healthSchema } = require('../lib/health');

const words = s => s.replace(/<[^>]+>/g, ' ');
test('health pages stay on the information side of the promotion rules', () => {
  const text = words(JSON.stringify(health.pages) + JSON.stringify(health.hub));
  // no prices, no named doctors, no ranking claims
  assert.ok(!/[€$£₺]\s?\d|\d\s?(euro|lira|usd|gbp|tl)\b/i.test(text), 'no prices');
  assert.ok(!/\b(Dr|Prof|Op)\.\s?[A-ZÇĞİÖŞÜ]/.test(text), 'no named doctors');
  assert.ok(!/\b(top-rated|leading clinic|world-class|safest clinic|guaranteed results)\b/i.test(text), 'no praise');
  for (const h of rows.filter(r => r.kind === 'private')) assert.ok(!text.includes(h.name), `guide text singles out ${h.name}`);
});
test('every health page has sources, a date, a photo and search text of the right length', () => {
  const ids = new Set(photos.map(p => p.id));
  assert.ok(ids.has(health.hospitals.photo));
  for (const p of health.pages) {
    assert.ok(p.sources.length >= 6 && p.sources.every(s => /^https:\/\//.test(s.url)), p.slug);
    assert.match(p.checked, /^\d{4}-\d{2}-\d{2}$/); assert.ok(ids.has(p.photo), p.photo);
    assert.ok(p.seo_title.length <= 60 && p.seo_description.length <= 155, p.slug);
    assert.equal(p.related.length, 3); assert.equal(p.glance.length, 4);
    for (const b of p.blocks) { if (b.photo) assert.ok(ids.has(b.photo), b.photo); for (const i of b.items || []) if (i.photo) assert.ok(ids.has(i.photo), i.photo); }
    assert.equal(healthSchema('https://travel-antalya.com/x/', { ...p, article: true })['@graph'].length, 3);
  }
});
test('hospital list is alphabetical, sourced and never pins an unconfirmed door as exact', () => {
  assert.ok(rows.length > 50);
  const fold = s => core.fold(s), group = rows.map(r => [r.kind === 'clinic', fold(r.name)]);
  for (let i = 1; i < group.length; i++) assert.ok(group[i - 1][0] < group[i][0] || (group[i - 1][0] === group[i][0] && group[i - 1][1] <= group[i][1]), rows[i].name);
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  for (const r of rows) {
    assert.ok(r.address && r.source_urls.length && r.last_checked, r.id);
    assert.ok(!r.node || core.NODES[r.node], r.id);
    if (r.lat) assert.ok(r.lat > 36 && r.lat < 37.4 && r.lng > 29.2 && r.lng < 32.7, r.id); else assert.equal(r.exact, false);
    if (r.emergency24) assert.ok(r.emergency_source, r.id);
    if (r.phone) assert.match(r.phone, /^(\+90 [\d ]{12,}|444 [\d ]{4,})$/, r.id);
  }
  assert.equal(healthRows(rows).length, rows.length);
});
