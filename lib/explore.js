'use strict';
const fs = require('fs');
// Data behind the interactive tools (/map/, /trip-planner/, /beaches/,
// /where-to-stay/, /distances/). Everything comes from the content files, so new
// listings appear in the tools by themselves. Exact pins only for places with real
// coordinates; hotels, restaurants and golf clubs are placed by AREA (see lib/map.js).
const core = require('../js/ta-core');
const { slugify } = require('./content');
const { areaFor } = require('./map');
const { cardPhoto, eventPhoto, opt, shorten } = require('./ui');
const { eventCover, coverArt } = require('./event-covers');
const { eventStatus, eventDate } = require('./events');
const fares = require('../_data/fares.json');
const partners = require('../_data/partners');
const { partnerLinks, liveSponsors } = require('./partners');
const healthFacilities = require('../_data/healthFacilities.json');

const num = v => (v !== undefined && v !== null && v !== '' && isFinite(Number(v)) ? Number(v) : null);
const KIND = { Beaches: 'beach', 'Ancient Ruins': 'history', 'Historic Sites': 'history', Nature: 'nature', Adventure: 'adventure', Museums: 'museum', 'Old Town': 'oldtown', 'Parks & Gardens': 'nature' };
const slugOf = d => d.slug || slugify(d.title);

function photo(data) {
  const p = cardPhoto(data);
  return p ? { p: opt(p.src, 640), ...(p.contextual ? { ph: 1 } : {}) } : {};
}
// Templates ask for the same rows many times in one build, so remember them per collection.
const memo = (key, fn) => { const seen = new WeakMap(); return c => { const k = c[key]; if (!k) return fn(c); if (!seen.has(k)) seen.set(k, fn(c)); return seen.get(k); }; };
const places = memo('thingsToDo', collections => {
  return (collections.thingsToDo || []).map(i => {
    const d = i.data, id = slugify(d.title);
    return { id, t: d.title, u: `/things-to-do/${id}/`, c: d.category, k: KIND[d.category] || 'nature', d: d.district_slug || '', la: num(d.map_lat), ln: num(d.map_lng), x: shorten(d.tagline || d.excerpt || '', 130), ...photo(d) };
  });
});
// Does this hotel sell all-inclusive stays? Its page says so, except where the words appear only to say no.
const NOT_ALL_IN = new Set(['akra-v', 'delphin-deluxe', 'ic-hotels-airport', 'megasaray-westbeach-antalya', 'ramada-plaza-by-wyndham-antalya', 'rixos-downtown-antalya', 'sealife-family-resort-konyaalti', 'wyndham-garden-antalya-konyaalti']);
const allIn = i => !NOT_ALL_IN.has(slugOf(i.data)) && /all[- ]inclusive/i.test(fs.readFileSync(i.inputPath, 'utf8').split('\n').filter(l => !/https?:/.test(l)).join('\n'));
const venues = memo('hotels', collections => {
  const out = [];
  for (const [k, items] of [['stay', collections.hotels], ['eat', collections.restaurants], ['golf', collections.golf]]) {
    for (const i of items || []) {
      const d = i.data, a = areaFor(d);
      const sp = d.sponsored === true || d.sponsored === 'true';
      out.push({ id: slugOf(d), t: d.title, u: `/${{ stay: 'hotels', eat: 'restaurants', golf: 'golf' }[k]}/${slugOf(d)}/`, k, a: a.id, c: d.category || '', n: String(d.neighborhood || a.label).split('/')[0].trim(), ...photo(d), ...(k === 'stay' && allIn(i) ? { ai: 1 } : {}), ...(sp ? { s: d.sponsor_label || 'Featured' } : {}) });
    }
  }
  // Hospitals and clinics (/health/hospitals/), grouped by area like the rest. No photos, no featured places.
  for (const h of healthFacilities) out.push({ id: h.id, t: h.name, u: `/health/hospitals/#${h.id}`, k: 'health', a: areaFor(h).id, c: h.label, n: h.where });
  return out;
});
function areas(collections) {
  const seen = new Map();
  for (const list of [collections.hotels, collections.restaurants, collections.golf]) for (const i of list || []) { const a = areaFor(i.data); if (!seen.has(a.id)) seen.set(a.id, { id: a.id, t: a.label.replace(/ \(.*\)/, ''), la: a.ll[0], ln: a.ll[1] }); }
  for (const h of healthFacilities) { const a = areaFor(h); if (!seen.has(a.id)) seen.set(a.id, { id: a.id, t: a.id.startsWith('d-') ? h.district : a.label.replace(/ \(.*\)/, ''), la: a.ll[0], ln: a.ll[1] }); }
  return [...seen.values()];
}
function events(collections) {
  return (collections.events || []).filter(e => ['current', 'upcoming'].includes(eventStatus(e.data))).map(e => {
    const d = e.data, ph = eventPhoto(d), a = areaFor(d), cover = eventCover(d);
    return { id: slugOf(d), t: d.title, u: `/events/${slugOf(d)}/`, k: 'event', c: d.category || '', s: eventDate(d.start_date), e: eventDate(d.end_date) || eventDate(d.start_date), h: shorten(d.time_display || '', 40), a: a.id, n: d.neighborhood || '', v: shorten(d.venue || '', 50), ...(ph ? { p: opt(ph.src, 640) } : { cv: [coverArt(cover.art), cover.tone] }) };
  });
}
// Fares, paid links and sponsors for the ride options (/trip-planner/ and /distances/).
const rideData = () => ({ fares, ads: partnerLinks(partners), sponsors: liveSponsors(partners.sponsors) });
const exploreData = collections => ({ places: places(collections), venues: venues(collections), areas: areas(collections), events: events(collections), ...rideData() });

// Ready-made plans rendered as HTML on /trip-planner/, made by the same planner visitors use.
function samplePlan(collections, q) {
  const rows = places(collections), byId = Object.fromEntries(rows.map(r => [r.id, r]));
  const res = core.plan(q, rows);
  return res.days.map(d => {
    const s = core.schedule(d.stops.map(id => res.facts[id]), d.start, d.end);
    return { title: d.title, drive: core.mins(s.drive), driveMin: s.drive, stops: d.stops.map(id => byId[id]) };
  });
}
const planLink = (collections, q) => { const r = core.plan(q, places(collections)); return '/trip-planner/?' + core.toQuery(r.q, r.days); };

const TOWNS = ['airport', 'city', 'konyaalti', 'lara', 'belek', 'side', 'alanya', 'kemer', 'cirali', 'kas', 'kalkan'];
function distanceTable() {
  return TOWNS.map(a => ({ id: a, name: core.NODES[a][0], cells: TOWNS.map(b => (a === b ? null : { id: b, name: core.NODES[b][0], ...(({ km, min }) => ({ km: core.kms(km), min: core.mins(min) }))(core.leg(a, b)) })) }));
}
function placesFrom(collections, node) {
  return places(collections).filter(r => core.FACTS[r.id] && !core.FACTS[r.id][6]?.off).map(r => ({ ...r, leg: core.leg(node, core.fact(r)) })).sort((a, b) => a.leg.min - b.leg.min).map(r => ({ t: r.t, u: r.u, c: r.c, km: r.leg.walk ? 'on foot' : core.kms(r.leg.km), min: r.leg.walk ? 'in town' : core.mins(r.leg.min) }));
}
// Drive time from the airport for a base area, e.g. "35 min".
const fromAirport = node => core.mins(core.leg('airport', core.BASES[node] ? core.BASES[node][1] : node).min);
const venueCount = (collections, kind, area) => venues(collections).filter(v => v.k === kind && v.a === area).length;
const areaVenues = (collections, kind, area, count = 4) => venues(collections).filter(v => v.k === kind && v.a === area && v.p && !v.ph).slice(0, count);

// Rows for /beaches/ and /where-to-stay/: photo, drive times and hotels filled in from the content.
const byId = (photos, id) => (photos || []).find(p => p.id === id);
function beachRows(beaches, collections, photos) {
  const things = Object.fromEntries(places(collections).map(p => [p.id, p]));
  return beaches.map(b => {
    const ph = b.photo && byId(photos, b.photo), leg = core.leg('airport', b);
    return { ...b, p: ph ? opt(ph.src, 640) : (things[b.thing] || {}).p || '', alt: ph ? ph.alt : b.name, lat: b.la, lng: b.ln, fromAirport: core.mins(leg.min) };
  });
}
function stayRows(areas, collections, photos) {
  return areas.map(a => {
    const ph = byId(photos, a.photo), min = core.leg('airport', core.BASES[a.id][1]).min;
    return { ...a, p: ph ? opt(ph.src, 1280) : '', alt: ph ? ph.alt : a.name, airport: min, airportText: core.mins(min), link: a.own ? a.guide : a.hotels, count: a.own ? 0 : venueCount(collections, 'stay', a.area), hotels: a.own ? [] : areaVenues(collections, 'stay', a.area, 4).map(({ t, u, p }) => ({ t, u, p })), eat: a.own ? 0 : venueCount(collections, 'eat', a.area) };
  });
}
// Everything the distance picker needs: slug -> name and position.
const distanceRows = collections => Object.fromEntries(places(collections).filter(r => core.FACTS[r.id] && !(core.FACTS[r.id][6] || {}).off).map(r => [r.id, { id: r.id, t: r.t, d: r.d, c: r.c, la: r.la, ln: r.ln }]));

// The nearest base to a place, and a ready-made day around it (used on attraction pages).
const BASE_IDS = Object.keys(core.BASES);
function dayAround(collections, id) {
  const rows = places(collections), row = rows.find(r => r.id === id), f = row && core.fact(row);
  if (!row || f.o.off) return null;
  const base = BASE_IDS.map(b => [b, core.leg(core.BASES[b][1], f).min]).sort((a, b) => a[1] - b[1])[0][0];
  const res = core.plan({ days: 1, base, who: 'couple', likes: [], pace: 'steady', car: true, must: [id] }, rows), day = res.days[0];
  const others = day.stops.filter(s => s !== id).map(s => rows.find(r => r.id === s));
  const city = core.leg('city', f);
  return { base, others, href: '/trip-planner/?' + core.toQuery({ ...res.q, month: 0 }, res.days), city: city.walk ? 'on foot' : `${core.mins(city.min)} by car` };
}
// Which tool helps the reader of a blog post. Slug decides; null means no strip.
const STAY_BASE = { alanya: 'alanya', side: 'side', belek: 'belek', kemer: 'kemer', kas: 'kas', kalkan: 'kalkan', konyaalti: 'konyaalti', lara: 'lara', kundu: 'lara', olympos: 'cirali', cirali: 'cirali' };
const PAIRS = { 'antalya-to-kas-day-trip': 'from=city&to=kas', 'antalya-airport-to-belek-golf-courses': 'from=airport&to=belek', 'gazipasa-alanya-airport-guide': 'from=airport&to=alanya', 'kemer-to-olympos-coast-road': 'from=kemer&to=cirali' };
// The four newer tools. `first` puts the strip in place of today's weather: a trip months away doesn't need it.
const OWN_TOOL = [
  [/^turkey-weather-in-|^best-time-to-visit-turkey$/, { href: '/blog/what-is-the-best-time-to-visit-antalya-for-ideal-weather/#mp-title', title: 'Which month suits you?', text: 'Tick swimming, ruins or low prices. See your best months.', photo: 'kemer-marina', first: true }],
  [/time-difference|sunrise-sunset/, { href: '/time-in-antalya/', title: 'What time is it in Antalya?', text: 'The clock there, next to yours. Day or night?', photo: 'kaleici-marina', first: true }],
  [/currency|spending-money|on-a-budget/, { href: '/blog/is-antalya-expensive-for-tourists-cost-of-travel-explained/#tc-title', title: 'What will your trip cost?', text: 'Your days, your style, the total in euros.', photo: 'commons-turkey-antalya-panoramio', photo2: 'antalya-piyaz-basak' }],
  [/golf|hole-by-hole/, { href: '/golf/', title: 'Which clubs take your handicap?', text: 'Move the slider. See prices, limits and floodlights.', photo: 'regnum-carya-golf-2022', photo2: 'gloria-golf' }]
];
function toolFor(slug, category) {
  const s = String(slug || ''), own = !PAIRS[s] && OWN_TOOL.find(([re]) => re.test(s));
  if (own) return own[1];
  const base = (s.match(/(?:^|-)(alanya|side|belek|kemer|kas|kalkan|konyaalti|lara|kundu|olympos|cirali)(?:-|$)/) || [])[1], b = STAY_BASE[base];
  const planner = q => ({ href: '/trip-planner/?' + q, title: 'Turn this into your own plan', text: 'Your days on a map, with drive times and lunch.', photo: 'commons-antalya-varyant' });
  if (/cop31|cop-town|michelin|gault|cappadocia|pamukkale/.test(s) && !PAIRS[s]) return null;
  if (!PAIRS[s] && /airport|transfers|tram|how-to-get|the-flight-to/.test(s)) return { href: '/airport-to-hotel/', title: 'Airport to your hotel', text: 'Pick your area. See the drive, the bus and a rough taxi fare.', photo: 'commons-antalya-airport-ayt-turkey-2022' };
  if (PAIRS[s]) return { href: '/distances/?' + PAIRS[s], title: 'How long is the drive?', text: 'Pick any two places and see the time and road.', photo: 'commons-tahtali-cirali-strand' };
  if (/beach|swim/.test(s) && !/hotel/.test(s)) return { href: '/beaches/' + (b ? `?base=${b}` : ''), title: 'Find your beach', text: 'Sort 17 beaches by sand, quiet, price and drive.', photo: 'kaputas-beach' };
  if (/hotel|resort|where-to-stay|kids-clubs|spa/.test(s)) return { href: '/where-to-stay/', title: 'Which area suits you?', text: 'Six quick taps, one honest answer.', photo: 'kalkan-harbour' };
  if (/^3-days/.test(s)) return planner('days=3&base=city'); if (/^7-day/.test(s)) return planner('days=7&base=west'); if (/three-days/.test(s)) return planner('days=3&base=west');
  if (/day-trip|one-day|in-a-day|walking|walk$|road|route|kids|famil|travel-guide|worth|things-to-do|nice|budget|winter|museum|ruins|history|waterfall|caves|christmas/.test(s)) return planner((/one-day|in-a-day|day-trip/.test(s) ? 'days=1' : 'days=3') + `&base=${b || 'city'}` + (/kids|famil/.test(s) ? '&who=family' : ''));
  return { href: '/map/' + (b ? `?base=${b}&reach=60` : ''), title: 'See it on the map', text: 'What’s within reach of where you sleep.', photo: 'commons-gulf-of-antalya-1' };
}
const AREA_BASE = { kaleici: 'city', city: 'city', kepez: 'city', konyaalti: 'konyaalti', lara: 'lara', belek: 'belek', side: 'side', manavgat: 'side', alanya: 'alanya', kemer: 'kemer', kas: 'kas', kalkan: 'kalkan', 'd-serik': 'belek', 'd-aksu': 'lara', 'd-kumluca': 'cirali', 'd-gazipasa': 'alanya', 'd-demre': 'kas' };
const baseFor = data => AREA_BASE[areaFor(data).id] || '';

module.exports = { rideData, dayAround, toolFor, baseFor, beachRows, stayRows, distanceRows, exploreData, places, samplePlan, planLink, distanceTable, placesFrom, fromAirport, venueCount, areaVenues };
