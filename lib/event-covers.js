'use strict';
// Drawn covers for events that have no photo of their own, or whose photo fails to load.
// The drawing follows the kind of event, and neighbours in the calendar get another colour.
// Drawings: images/covers/event-art.svg. Colours and layout: "Event covers" in css/site.css.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const { eventDate, eventStatus } = require('./events');

const SPRITE = '/images/covers/event-art.svg';
const version = crypto.createHash('sha1').update(fs.readFileSync(path.join(__dirname, '..', SPRITE))).digest('hex').slice(0, 8);

// kind: [drawings, colours]
const KINDS = {
  theatre: [['masks', 'curtain', 'stage'], ['wine', 'navy', 'sand', 'teal', 'plum']],
  comedy: [['mic', 'laugh'], ['sun', 'coral', 'blue', 'plum']],
  music: [['guitar', 'vinyl', 'beat'], ['navy', 'coral', 'plum', 'blue', 'sun']],
  classical: [['violin', 'piano'], ['teal', 'sand', 'navy', 'plum']],
  dance: [['dance'], ['blue', 'plum', 'sky']],
  circus: [['tent'], ['coral', 'sky', 'blue']],
  family: [['balloons', 'puppet'], ['sky', 'sun', 'plum', 'coral']],
  sport: [['ball', 'cup'], ['teal', 'blue', 'coral']],
  golf: [['golf'], ['teal', 'sky']],
  culture: [['columns', 'frame'], ['sky', 'navy', 'teal']],
  festival: [['fireworks'], ['plum', 'navy', 'coral']],
  night: [['disco'], ['navy', 'plum', 'coral']],
  talk: [['talk'], ['blue', 'plum', 'teal']],
  fair: [['fair'], ['blue', 'wine', 'teal']],
  food: [['food'], ['teal', 'coral', 'sun']],
  film: [['film'], ['navy', 'sun', 'wine']],
  book: [['book'], ['sand', 'sky', 'teal']],
  other: [['ticket'], ['blue', 'coral', 'sand', 'teal']]
};
const fold = value => String(value || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
// What the title says beats the category: a circus listed under Family gets a tent.
const BY_TITLE = [
  ['circus', /\bsirk|\bcircus/], ['golf', /\bgolf/], ['dance', /\bbale|\bballet|\bdans\b|\bdance/], ['film', /\bfilm|\bsinema|\bcinema/],
  ['book', /\bkitap|\bbook fair/], ['food', /\bfood|\bgastro|\bgida|\blezzet|\bwine\b|\bstreet food/], ['classical', /\bsenfoni|\bsymphon|\bpiano|\bpiyano|\bopera|\boda muzigi/]
];
const BY_CATEGORY = [
  ['theatre', /theat|tiyatro|musical/], ['comedy', /comedy|stand-?up/], ['classical', /ballet|classical|opera/], ['music', /concert|music/], ['festival', /festival/],
  ['family', /family|kids|child/], ['sport', /sport|run|race/], ['culture', /cultur|exhibit|art|museum/], ['night', /night|party/],
  ['talk', /conference|talk|summit|workshop/], ['fair', /fair|expo|market/], ['food', /food|gastro/], ['film', /film|cinema/], ['golf', /golf/]
];
function coverKind(data = {}) {
  const title = fold(data.title), category = fold(data.category);
  return (BY_TITLE.find(([, re]) => re.test(title)) || BY_CATEGORY.find(([, re]) => re.test(category)) || ['other'])[0];
}

// "Dantel (Lace)" -> Dantel + Lace; "Hayrettin: Kaos" -> Hayrettin + Kaos.
function coverText(title = '') {
  let main = String(title).trim(), sub = '';
  const note = main.match(/^(.{3,}?)\s*\(([^()]*)\)\s*$/);
  if (note) { main = note[1]; sub = note[2]; }
  const split = main.match(/^(.{4,}?)(?::\s+|\s+[–—]\s+)(.{3,})$/);
  if (split) { main = split[1]; sub = split[2]; }
  return { main, sub };
}
// Letter size as a share of the cover's width: by length, and never so big that the longest word breaks.
function coverSize(text) {
  const n = text.length, word = Math.max(1, ...text.split(/[\s-]+/).map(w => w.length));
  const wanted = n <= 10 ? 14.5 : n <= 18 ? 12.2 : n <= 28 ? 10.2 : n <= 40 ? 8.6 : 7.6;
  return Math.round(Math.min(wanted, 86 / (word * 0.62)) * 10) / 10;
}

// How much of the full drawing fits above the name, so the two never run into each other.
function artScale(main, sub, size) {
  const perLine = 88 / (size * 0.58); let lines = 1, used = 0;
  for (const w of main.split(/\s+/)) { if (used && used + 1 + w.length > perLine) { lines++; used = w.length; } else used += (used ? 1 : 0) + w.length; }
  const top = 75 - 5.5 - lines * size * 1.04 - (sub ? 7 : 0);
  return Math.round(Math.max(0.55, Math.min(1, top / 57)) * 100) / 100;
}

const key = data => data.slug || data.title || '';
const hash = text => { let h = 0; for (const c of String(text)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
let given = new Map();
// Hand out drawing and colour in calendar order. Events without a photo go first, because they show the cover.
function assignCovers(items = [], hasPhoto = () => false) {
  given = new Map();
  for (const pass of [items.filter(d => !hasPhoto(d)), items.filter(hasPhoto)]) {
    const turn = {}, last = [];
    for (const d of pass) {
      const kind = coverKind(d), [arts, tones] = KINDS[kind], n = turn[kind] = (turn[kind] ?? -1) + 1;
      const order = tones.map((_, i) => tones[(n + i) % tones.length]);
      const tone = [4, 3, 2, 1].map(back => order.find(t => !last.slice(-back).includes(t))).find(Boolean) || order[0];
      last.push(tone);
      given.set(key(d), { kind, art: arts[n % arts.length], tone });
    }
  }
}
function eventCover(data = {}) {
  const known = given.get(key(data));
  const kind = coverKind(data), [arts, tones] = KINDS[kind], h = hash(key(data));
  const { main, sub } = coverText(data.title);
  const size = coverSize(main);
  return { kind, art: arts[h % arts.length], tone: tones[h % tones.length], ...known, main, sub, size, scale: artScale(main, sub, size) };
}
// Date for the top of the event's page; nothing when the date is not settled.
function coverDate(data = {}) {
  const start = eventDate(data.start_date), end = eventDate(data.end_date) || start;
  if (!['upcoming', 'current', 'archive'].includes(eventStatus(data))) return {};
  const [y, m, d] = start.split('-').map(Number), [ey, em, ed] = end.split('-').map(Number);
  const name = month => new Date(Date.UTC(2000, month - 1, 1)).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  if (y === ey && m === em) return { day: d === ed ? String(d) : `${d}–${ed}`, month: name(m), year: String(y) };
  return { day: String(d), month: `${name(m)} – ${ed} ${name(em)}`, year: String(ey) };
}
const coverArt = art => `${SPRITE}?v=${version}#${art}`;

module.exports = { KINDS, coverDate, coverKind, coverText, coverSize, assignCovers, eventCover, coverArt };
