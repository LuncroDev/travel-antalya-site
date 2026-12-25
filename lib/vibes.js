'use strict';
// Vibe directory helpers for /restaurants/ and /hotels/: mixing the order, area groups and card text.
const vibes = require('../_data/vibeSet');
const { matchedVenuePhoto, cardPhoto } = require('./ui');

const byId = Object.fromEntries(['food', 'stay'].map(kind => [kind, Object.fromEntries(vibes[kind].map(v => [v.id, v]))]));
const vibeTags = (data = {}, kind = 'food') => (data.vibes || []).map(id => byId[kind][id]).filter(Boolean);
const vibeIcon = (name, cls = '') => `<svg class="i ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${vibes.icons[name] || ''}</svg>`;
const vibeCount = (items = [], id) => items.filter(i => (i.data.vibes || []).includes(id)).length;

const FOOD_AREAS = ['Kaleiçi old town', 'City centre', 'Lara & Şirinyalı', 'Konyaaltı', 'Kepez & Döşemealtı', 'Belek & Kadriye', 'Kemer & Çıralı', 'Side', 'Alanya', 'Kaş', 'Kalkan'];
function foodArea(data = {}) {
  const where = String(data.neighborhood || '');
  switch (data.district_slug) {
    case 'muratpasa':
      if (/Kaleiçi|Kalekapısı/.test(where)) return 'Kaleiçi old town';
      return /Lara|Çağlayan|Şirinyalı|Fener/.test(where) ? 'Lara & Şirinyalı' : 'City centre';
    case 'aksu': return 'Lara & Şirinyalı';
    case 'konyaalti': return 'Konyaaltı';
    case 'kepez': case 'dosemealti': return 'Kepez & Döşemealtı';
    case 'serik': return 'Belek & Kadriye';
    case 'kemer': case 'kumluca': return 'Kemer & Çıralı';
    case 'manavgat': return 'Side';
    case 'alanya': return 'Alanya';
    case 'kas': return /Kalkan|Bezirgan/.test(where) ? 'Kalkan' : 'Kaş';
    default: return 'City centre';
  }
}
const dirArea = (data, kind) => kind === 'food' ? foodArea(data) : data.neighborhood;
const dirAreas = (items = [], kind) => {
  const used = new Set(items.map(i => dirArea(i.data, kind)));
  return kind === 'food' ? FOOD_AREAS.filter(a => used.has(a)) : [...used].sort((a, b) => a.localeCompare(b, 'tr'));
};
const ownPhoto = (data, kind, photos) => {
  const p = kind === 'food' ? matchedVenuePhoto(data, photos) : cardPhoto(data, photos);
  return p && !p.contextual ? p : null;
};

const hash = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
// A shuffled list that reads like a good mix: labelled partners first, then places with their own
// photo, never the same area or the same main mood twice in a row when it can be avoided.
// The seed is the build day, so the order changes when the site is updated and nobody is always first.
function mixOrder(items = [], kind = 'food', photos, seed = '') {
  const key = i => hash(seed + '|' + (i.data.slug || i.data.title));
  const shuffled = [...items].sort((a, b) => key(a) - key(b));
  const out = shuffled.filter(i => i.data.sponsored === true);
  const rest = shuffled.filter(i => i.data.sponsored !== true);
  const withPhoto = rest.filter(i => ownPhoto(i.data, kind, photos)), without = rest.filter(i => !ownPhoto(i.data, kind, photos));
  const spread = pool => {
    const left = [...pool], picked = [];
    while (left.length) {
      const last = picked.slice(-2).concat(out.length && picked.length < 2 ? out.slice(-1) : []);
      const cost = i => last.reduce((n, l) => n + (dirArea(l.data, kind) === dirArea(i.data, kind) ? 2 : 0) + ((l.data.vibes || [])[0] === (i.data.vibes || [])[0] ? 3 : 0), 0);
      let best = 0, bestCost = Infinity;
      for (let n = 0; n < left.length && bestCost > 0; n++) { const c = cost(left[n]); if (c < bestCost) { best = n; bestCost = c; } }
      picked.push(left.splice(best, 1)[0]);
    }
    return picked;
  };
  const main = spread(withPhoto);
  // Places still waiting for a photo appear regularly, but not in the first screens.
  const start = Math.min(18, main.length), gap = without.length ? Math.max(3, Math.floor((main.length - start) / without.length)) : 0;
  without.forEach((i, n) => main.splice(Math.min(main.length, start + n * (gap + 1)), 0, i));
  return [...out, ...main];
}

function cardLine(data = {}, max = 105) {
  if (data.vibe_line) return data.vibe_line;
  let text = String(data.excerpt || data.tagline || '').trim();
  const cut = text.match(/^([^:.]{3,80}):\s+(.+)$/s);
  if (cut && String(data.title).split(/\s+/).some(w => w.length > 2 && cut[1].includes(w))) text = cut[2];
  text = text.charAt(0).toLocaleUpperCase('en') + text.slice(1);
  if (text.length <= max) return text;
  // Stop at the end of a sentence or after a whole item of the list, so nothing is cut mid-thought.
  const sentence = text.slice(0, max).match(/^.{40,}?[.!?](?=\s)/s);
  if (sentence) return sentence[0];
  const parts = text.split(', '); let list = parts.shift();
  while (parts.length && (list + ', ' + parts[0]).length < max) list += ', ' + parts.shift();
  if (list.length >= 45 && list.length <= max) return list.replace(/[.,;:]+$/, '') + '.';
  const short = text.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '');
  return short + '…';
}

const barPicks = (items = [], photos, count = 10) => {
  const bars = items.filter(i => (i.data.vibes || []).includes('bars'));
  const score = i => (ownPhoto(i.data, 'food', photos) ? 0 : 2) + ((i.data.vibes || [])[0] === 'bars' ? 0 : 1);
  const sorted = bars.map((i, n) => [i, n]).sort((a, b) => score(a[0]) - score(b[0]) || a[1] - b[1]).map(x => x[0]);
  // A few places still waiting for a photo get a seat here too, after the ones with pictures.
  const waiting = sorted.filter(i => !ownPhoto(i.data, 'food', photos)).slice(0, Math.floor(count / 3));
  return [...sorted.filter(i => ownPhoto(i.data, 'food', photos)).slice(0, count - waiting.length), ...waiting];
};
const byArea = (items = [], kind) => dirAreas(items, kind).map(area => ({ area, items: items.filter(i => dirArea(i.data, kind) === area).sort((a, b) => a.data.title.localeCompare(b.data.title, 'tr')) }));
const searchText = (data = {}) => [data.neighborhood, data.category, data.excerpt].filter(Boolean).join(' ');

module.exports = { vibeTags, vibeIcon, vibeCount, dirArea, dirAreas, mixOrder, cardLine, barPicks, byArea, searchText };
