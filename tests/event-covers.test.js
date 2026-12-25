'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const matter = require('gray-matter');
const { KINDS, coverKind, coverText, coverSize, coverDate, assignCovers, eventCover, coverArt } = require('../lib/event-covers');
const { eventPhoto } = require('../lib/ui');
const art = fs.readFileSync('images/covers/event-art.svg', 'utf8'), css = fs.readFileSync('css/site.css', 'utf8');
const events = fs.readdirSync('content/events').filter(f => f.endsWith('.md')).map(f => matter(fs.readFileSync('content/events/' + f, 'utf8')).data)
  .sort((a, b) => String(a.start_date).localeCompare(String(b.start_date)));

test('every kind of cover has its drawings and colours', () => {
  for (const [kind, [arts, tones]] of Object.entries(KINDS)) {
    for (const a of arts) assert.ok(art.includes(`<symbol id="${a}"`), `${kind}: ${a}`);
    for (const t of tones) assert.ok(t === 'blue' || css.includes(`.ev-cover[data-tone="${t}"]`), `${kind}: ${t}`);
  }
  assert.match(coverArt('tent'), /^\/images\/covers\/event-art\.svg\?v=[0-9a-f]{8}#tent$/);
});
test('the drawing follows the title first, then the category', () => {
  const kind = (title, category) => coverKind({ title, category });
  assert.equal(kind('Büyük Afrika Sirki', 'Family'), 'circus');
  assert.equal(kind('U.S. Kids Golf Antalya Turkish Open 2027', 'Sports'), 'golf');
  assert.equal(kind('World Ballet Gala', 'Ballet & music'), 'dance');
  assert.equal(kind('Dantel (Lace)', 'Theatre'), 'theatre');
  assert.equal(kind('Turan Şengül in concert', 'Concerts'), 'music');
  assert.equal(kind('Something new', 'A category nobody has used'), 'other');
  assert.equal(coverKind({}), 'other');
});
test('long names split into a title and a smaller line, and the longest word always fits', () => {
  assert.deepEqual(coverText('Dantel (Lace)'), { main: 'Dantel', sub: 'Lace' });
  assert.deepEqual(coverText('Baturay Özdemir: MASKARA'), { main: 'Baturay Özdemir', sub: 'MASKARA' });
  assert.deepEqual(coverText('Büyük Afrika Sirki'), { main: 'Büyük Afrika Sirki', sub: '' });
  for (const e of events) {
    const { main } = coverText(e.title), size = coverSize(main), longest = Math.max(...main.split(/[\s-]+/).map(w => w.length));
    assert.ok(main && size >= 5 && size * longest * 0.62 <= 88, e.title);
  }
});
test('events next to each other without a photo never share a colour', () => {
  assignCovers(events, d => !!eventPhoto(d));
  const bare = events.filter(d => !eventPhoto(d)).map(eventCover);
  assert.ok(bare.length);
  bare.forEach((c, i) => { if (i) assert.notEqual(c.tone, bare[i - 1].tone, c.main); });
});
test('the page top shows a date only when it is settled', () => {
  assert.deepEqual(coverDate({ start_date: '2026-12-27', date_verified: true }), { day: '27', month: 'Dec', year: '2026' });
  assert.deepEqual(coverDate({ start_date: '2027-01-12', end_date: '2027-01-15', date_verified: true }), { day: '12–15', month: 'Jan', year: '2027' });
  assert.deepEqual(coverDate({ start_date: '2027-01-30', end_date: '2027-02-02', date_verified: true }), { day: '30', month: 'Jan – 2 Feb', year: '2027' });
  assert.deepEqual(coverDate({ start_date: '2027-01-12', date_verified: false }), {});
});
