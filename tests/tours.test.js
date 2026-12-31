const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const tours = require('../_data/tours');
const photos = require('../_data/editorialPhotos.json');
const nav = require('../_data/nav');
const { slugify } = require('../lib/content');
const { isTourWinter, toursForPost, tourForPlace, tourSchema } = require('../lib/tours');
const ids = new Set(photos.map(p => p.id));
const posts = new Set(fs.readdirSync('content/blog').filter(f => f.endsWith('.md')).map(f => (fs.readFileSync('content/blog/' + f, 'utf8').match(/^slug: *["']?([^"'\n]+)/m) || [, f.slice(0, -3)])[1]));
const sights = new Set(fs.readdirSync('content/things-to-do').filter(f => f.endsWith('.md')).map(f => slugify(fs.readFileSync('content/things-to-do/' + f, 'utf8').match(/^title: *["']?([^"\n]+?)["']?$/m)[1])));
const cards = tours.kinds.flatMap(k => k.cards.map(c => ({ ...c, kind: k.slug })));

test('eight kinds of tour, each with a photo, search text and calm cards', () => {
  assert.equal(tours.kinds.length, 8);
  assert.equal(new Set(tours.kinds.map(k => k.slug)).size, 8); assert.equal(new Set(tours.kinds.map(k => k.photo)).size, 8);
  for (const k of tours.kinds) {
    assert.ok(ids.has(k.photo), k.photo); assert.match(k.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(k.seo_title.length <= 60 && k.seo_description.length <= 160, k.slug);
    assert.ok(k.cards.length >= 4 && k.tips.length === 3 && k.read.length === 3, k.slug);
    for (const s of k.read) assert.ok(posts.has(s), s);
    assert.equal(new Set(k.cards.map(c => c.id)).size, k.cards.length, k.slug);
    assert.equal(tourSchema('https://travel-antalya.com/tours/x/', k)['@graph'][0].mainEntity.itemListElement.length, k.cards.length);
  }
  for (const c of cards) {
    assert.ok(c.offers.length >= 1 && c.offers.length <= 4, c.id); assert.ok(c.text.length <= 150 && c.where && c.time && c.season, c.id);
    assert.ok(posts.has(c.read), c.read);
    if (c.photo) assert.ok(c.photo.startsWith('place:') ? sights.has(c.photo.slice(6)) : ids.has(c.photo), c.photo);
  }
});
test('every company is a registered agency or runs its own boat, centre or site, and links to its own page', () => {
  const used = new Set();
  for (const c of cards) for (const o of c.offers) {
    const co = tours.companies[o.by]; assert.ok(co, o.by); used.add(o.by);
    assert.match(o.url, /^https:\/\//); assert.ok(new URL(o.url).hostname.replace(/^www\./, '') === co.site, o.url);
    assert.doesNotMatch(o.url, /[?&](?:aid|aff|partner|ref|utm_)/i);
    if (o.price) assert.match(o.price, /\d/, o.url);
  }
  for (const [id, co] of Object.entries(tours.companies)) { assert.ok(used.has(id), id + ' is not used'); assert.ok(Number.isInteger(co.licence) !== Boolean(co.runs), id); }
  assert.equal(tours.companyCount, new Set([...used].map(id => tours.companies[id].licence || id)).size); assert.equal(tours.tourCount, cards.length);
});
test('nothing on the tours pages ranks or praises a company', () => {
  assert.doesNotMatch(JSON.stringify(tours.kinds), /most popular|best[- ]?(?:seller|company|rated)|top[- ]rated|\d(?:\.\d)? stars|we recommend|number one|guaranteed/i);
});
test('articles and sights lead to matching tours, and the menus lead to the section', () => {
  assert.ok(toursForPost(tours, 'green-canyon-boat-trip').some(t => t.href === '/tours/boat-trips/#green-canyon'));
  for (const [sight, target] of Object.entries(tours.places)) { assert.ok(sights.has(sight), sight); assert.ok(tourForPlace(tours, sight), target); }
  assert.equal(tourForPlace(tours, 'nowhere'), null);
  assert.ok(JSON.stringify(nav).includes('"/tours/"')); assert.ok(fs.readFileSync('_includes/base.njk', 'utf8').includes('href="/tours/"'));
});
test('the winter list shows from November to March', () => {
  assert.ok(isTourWinter(null, '2027-01-02') && isTourWinter(null, '2027-11-02')); assert.ok(!isTourWinter(null, '2027-04-01'));
  assert.ok(tours.winter.length >= 8);
});
