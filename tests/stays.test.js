const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const matter = require('gray-matter');
const homes = require('../_data/homes');
const rows = require('../_data/hotelBooking.json');
const partner = require('../_data/bookingPartner');
const photos = require('../_data/editorialPhotos.json');
const { bookingLink, licenceNo } = require('../lib/booking');
const hotels = fs.readdirSync('content/hotels').filter(f => f.endsWith('.md')).map(f => matter(fs.readFileSync('content/hotels/' + f, 'utf8')).data);

test('every holiday home has an Antalya permit number, a dated score and its own listing', () => {
  const all = homes.areas.flatMap(a => a.homes);
  assert.equal(all.length, homes.count);
  assert.equal(new Set(all.map(h => h.id)).size, all.length);
  assert.equal(new Set(all.map(h => h.permit)).size, all.length);
  for (const h of all) {
    assert.match(h.id, /^\d+$/, h.name); assert.match(h.permit, /^07-\d+$/, h.name); assert.match(h.read, /^\d{4}-\d{2}-\d{2}$/, h.name);
    assert.ok(h.rating >= 4.8 && h.rating <= 5 && h.reviews >= 30, h.name);
  }
  const ids = new Set(photos.map(p => p.id)); for (const a of homes.areas) assert.ok(ids.has(a.photo), a.photo);
});
test('hotel booking rows belong to one hotel each', () => {
  const slugs = new Set(hotels.map(h => h.slug));
  const urls = Object.values(rows).map(r => r.booking).filter(Boolean);
  assert.equal(new Set(urls).size, urls.length);
  for (const [slug, r] of Object.entries(rows)) {
    assert.ok(slugs.has(slug), slug);
    if (r.booking) assert.match(r.booking, /^https:\/\/www\.booking\.com\/hotel\/tr\/[a-z0-9-]+\.html$/, slug);
    if (r.licence) assert.match(r.licence, /^[\d-]+$/, slug);
  }
});
test('one account ID switches the partner links on, and nothing shows without it', () => {
  for (const h of hotels) if (!h.booking_url) assert.equal(bookingLink(h, { ...partner, id: '' }, rows), '', h.slug);
  const url = new URL(bookingLink({ slug: 'regnum-carya' }, { program: 'stay22', id: 'test id' }, rows));
  assert.equal(url.searchParams.get('aid'), 'test id');
  assert.equal(url.searchParams.get('link'), rows['regnum-carya'].booking);
  assert.equal(url.searchParams.get('campaign'), 'regnum_carya');
  assert.equal(new URL(bookingLink({ slug: 'regnum-carya' }, { program: 'awin', id: '1' }, rows)).searchParams.get('ued'), rows['regnum-carya'].booking);
  assert.equal(bookingLink({ slug: 'numa-port' }, { program: 'stay22', id: 'x' }, rows), '', 'no licence, no link');
  assert.equal(bookingLink({ slug: 'x', booking_url: 'https://example.com/' }, partner, rows), 'https://example.com/');
  assert.equal(licenceNo({ slug: 'regnum-carya' }, rows), rows['regnum-carya'].licence);
});
