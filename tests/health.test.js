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

// German and Russian versions. _data/healthI18n.js already stops on a missing block, item or source.
const i18n = require('../_data/healthI18n');
const numbers = value => new Set((words(JSON.stringify(value)).replace(/https?:[^"\s]+/g, ' ').match(/\d[\d.,\u00a0 ]*\d|\d/g) || [])
  .flatMap(x => /^\d{1,3}([., \u00a0]\d{3})+$/.test(x) ? [x.replace(/\D/g, '')] : x.split(/\D+/)).filter(Boolean));
// Numbers that exist only for German or Russian readers: § 52 SGB V, form T/A 11, 48 hours (gesund.bund.de), the ministry's phone line, the SGK's 10 days, 15 minutes of washing a bite (gesundheit.gv.at, Роспотребнадзор).
const LOCAL = new Set(['52', '11', '48', '10', '15', '90', '850', '288', '38']);
for (const lang of ['de', 'ru']) {
  test(`${lang} health pages carry the same numbers and keep to the same rules`, () => {
    const t = i18n[lang], textOnly = o => ({ ...o, photo: '', href: '', js: '' });
    const check = (what, a, b) => {
      const A = numbers(a), B = numbers(b);
      for (const n of A) assert.ok(B.has(n), `${lang} ${what}: ${n} is missing`);
      for (const n of B) assert.ok(A.has(n) || LOCAL.has(n), `${lang} ${what}: ${n} is not on the English page`);
    };
    health.pages.forEach((p, i) => {
      const q = t.pages[i]; assert.equal(q.slug, p.slug);
      p.blocks.forEach((b, j) => check(`${p.slug}: ${b.h || b.title}`, textOnly(b), textOnly(q.blocks[j])));
      for (const k of ['lead', 'glance', 'ask', 'flags', 'faq']) check(`${p.slug} ${k}`, p[k], q[k]);
      assert.ok(q.sources.length >= 6 && q.sources.every(s => /^https:\/\/[\x21-\x7e]+$/.test(s.url)), p.slug);
    });
    check('hub', health.hub.faq, t.hub.faq); check('hospitals', health.hospitals.faq, t.hospitals.faq); check('finder', textOnly(health.ui.finder), textOnly(t.ui.finder));
    for (const p of [...t.pages, t.hub, t.hospitals]) assert.ok(p.seo_title.length <= 60 && p.seo_description.length <= 155, `${p.path} search text too long`);
    const { photos: alts, ...ui } = t.ui, text = words(JSON.stringify([t.pages.map(p => ({ ...p, ui: 0, sources: 0 })), t.hub.faq, t.hospitals.faq, ui]));
    assert.ok(!/[€$£₺₽]\s?\d|\d\s?(€|₺|₽|euro|eur|lira|tl|руб|евро|лир)/i.test(text), 'no prices');
    assert.ok(!/\b(Dr|Prof|Op)\.\s?[A-ZÇĞİÖŞÜ]|(Д-р|Проф)\.\s?[А-Я]/.test(text), 'no named doctors');
    for (const h of rows.filter(r => r.kind === 'private')) assert.ok(!text.includes(h.name), `guide text singles out ${h.name}`);
    // every link inside the texts stays in the language unless the page exists only in English
    for (const m of JSON.stringify([t.pages.map(p => ({ ...p, ui: 0 })), t.hub, t.hospitals]).matchAll(/href=\\"(\/[^"\\]*)/g)) assert.ok(m[1].startsWith(`/${lang}/`) || ['/distances/', '/where-to-stay/'].includes(m[1]), m[1]);
  });
  test(`${lang} hospital list has every hospital, its own names and the same facts`, () => {
    const list = i18n[lang].facilities; assert.equal(list.length, rows.length);
    for (const h of list) { const e = rows.find(r => r.id === h.id); for (const k of ['tr', 'address', 'phone', 'website', 'emergency24', 'intl', 'exact', 'lat', 'lng', 'kind']) assert.equal(h[k], e[k], h.id); assert.notEqual(h.label, e.label, h.id); if (e.note) assert.notEqual(h.note, e.note, h.id); }
    const byName = new Intl.Collator(lang), group = list.map(h => h.kind === 'clinic');
    for (let i = 1; i < list.length; i++) assert.ok(group[i - 1] < group[i] || (group[i - 1] === group[i] && byName.compare(list[i - 1].name, list[i].name) <= 0), list[i].name);
  });
}
