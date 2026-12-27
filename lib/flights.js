'use strict';
// Turns AeroDataBox's airport board into the short list that /antalya-airport-flights/ shows.
// All times are minutes since 1970 (UTC); Antalya is three hours ahead all year.
const PLACES = require('./flight-places.json');
const HOME = [36.9, 30.8], EARTH = 6371, rad = d => d * Math.PI / 180;
const minute = t => { const v = t && Date.parse(String(t.utc).replace(' ', 'T')); return Number.isFinite(v) ? Math.round(v / 6e4) : 0; };
const clean = (v, re) => (v && re.test(String(v).trim()) ? String(v).trim() : '');
const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^a-z]+/g, ' ').trim();
function km(lat, lng) { const a = Math.sin(rad(lat - HOME[0]) / 2) ** 2 + Math.cos(rad(HOME[0])) * Math.cos(rad(lat)) * Math.sin(rad(lng - HOME[1]) / 2) ** 2; return 2 * EARTH * Math.asin(Math.sqrt(a)); }

// The airport at the other end. Our own table comes first, because it has the names people search for.
// The airport's own feed gives only a town ("Munich"), so that is looked up by name.
let full, first;
const town = name => plain(name).split(' ')[0];
function byName(name) {
  if (!full) { full = new Map(); first = new Map(); for (const [code, p] of Object.entries(PLACES)) { for (const n of [p[0], p[1]]) if (n && !full.has(plain(n))) full.set(plain(n), code); first.set(town(p[0]), first.has(town(p[0])) ? '' : code); } }
  return full.get(plain(name)) || full.get(town(name)) || first.get(town(name)) || '';
}
function place(airport) {
  const name = airport.municipalityName || airport.shortName || airport.name || '', code = airport.iata || (airport.icao ? '' : byName(airport.name)), own = PLACES[code]; if (own) return [code, own];
  const at = airport.location || {}; return [code || airport.icao || name, [name, '', Number(at.lat) || 0, Number(at.lon) || 0, String(airport.countryCode || '').toUpperCase()]];
}
// What the source says happened. Without live data nothing is claimed.
const WORD = { Arrived: 'landed', Approaching: 'near', EnRoute: 'air', Departed: 'air', Boarding: 'board', GateClosed: 'board', CheckIn: 'desk', Delayed: 'late', Canceled: 'off', CanceledUncertain: 'maybe', Diverted: 'div' };
function one(f, dir) {
  const here = dir === 'arr' ? f.arrival : f.departure, far = dir === 'arr' ? f.departure : f.arrival; if (!here || !far || !far.airport) return null;
  const at = minute(here.scheduledTime) || minute(here.revisedTime); if (!at) return null;
  const real = minute(here.runwayTime) || minute(here.revisedTime) || minute(here.predictedTime), live = (here.quality || []).includes('Live') && real;
  const [code, p] = place(far.airport), other = minute(far.scheduledTime), airline = f.airline || {}, id = String(f.number || '').trim(), sane = m => (m > 20 && m < 960 ? m : 0);
  // An arriving plane is in the air once it has a take-off time, and then its real flying time is known too.
  const left = dir === 'arr' ? minute(far.runwayTime) : 0, told = WORD[f.status] || (live ? 'live' : ''), st = left && (told === 'live' || told === 'late') ? 'air' : told;
  return {
    id, code, air: airline.iata || airline.icao || id.split(' ')[0], name: airline.name || '', place: p, at, real: real && Math.abs(real - at) < 1440 ? real : 0, st,
    fly: (left && real && sane(real - left)) || (other && sane(dir === 'arr' ? at - other : other - at)) || (p[2] ? Math.round(30 + km(p[2], p[3]) / 13) : 0),
    // The airport itself lists every flight inside Türkiye under its Domestic terminal.
    term: p[4] === 'TR' ? 'D' : clean(here.terminal, /^[\w ]{1,12}$/), gate: clean(here.gate, /^[\w /-]{1,8}$/), belt: clean(here.baggageBelt, /^[\w /-]{1,8}$/), desk: clean(here.checkInDesk, /^[\w ,/-]{1,14}$/),
    // How well this entry is known: the airline that flies has the code and the time at the other end, and seldom a four-digit number of the Lufthansa family.
    good: (far.airport.iata ? 2 : 0) + (other ? 2 : 0) + (/^(LH|LX|OS|SN|EW|EN|AC|UA) ?\d{4}$/.test(id) ? 0 : 1)
  };
}
// The same plane can stand on the board under its partners' numbers too (XQ 132 is also LH 9593).
// Same minute, same town, one of them a partner number or an entry without airport code: one flight, all numbers searchable.
function single(list) {
  const spots = new Map();
  for (const f of list) {
    const key = f.at + '|' + town(f.place[0]), have = spots.get(key) || spots.set(key, []).get(key), weak = Math.min, twin = have.find(o => o.id === f.id || weak(o.good, f.good) < 4 || (weak(o.good, f.good) < 5 && Math.abs(o.fly - f.fly) < 6));
    if (!twin) { have.push(f); continue; }
    const [main, extra] = f.good > twin.good ? [f, twin] : [twin, f], more = [...(main.also || []), ...(extra.also || []), extra.id].filter((x, i, a) => x !== main.id && a.indexOf(x) === i);
    have[have.indexOf(twin)] = { ...main, also: more.length ? more : undefined, real: main.real || extra.real, st: main.st && main.st !== 'live' ? main.st : extra.st || main.st, term: main.term || extra.term, gate: main.gate || extra.gate, belt: main.belt || extra.belt, desk: main.desk || extra.desk };
  }
  return [...spots.values()].flat();
}
function board(raw, now) {
  const airports = {}, airlines = {}, out = { at: now, airports, airlines };
  for (const [dir, list] of [['arr', raw.arrivals], ['dep', raw.departures]]) {
    out[dir] = single((list || []).filter(f => !f.isCargo && f.codeshareStatus !== 'IsCodeshared').map(f => one(f, dir)).filter(Boolean)).sort((a, b) => a.at - b.at || a.id.localeCompare(b.id)).map(({ place: p, name, good, ...f }) => {
      airports[f.code] = p; if (name && !airlines[f.air]) airlines[f.air] = name;
      return Object.fromEntries(Object.entries(f).filter(([, v]) => v));
    });
  }
  return out;
}
// The near board and the later one overlap for a while: what was read last counts.
function join(a, b) {
  if (!a || !b) return a || b; const [old, fresh] = a.at < b.at ? [a, b] : [b, a];
  const mix = dir => { const have = new Set(fresh[dir].map(f => f.id + f.at)); return [...fresh[dir], ...old[dir].filter(f => !have.has(f.id + f.at))].sort((x, y) => x.at - y.at); };
  return { at: a.at, airports: { ...old.airports, ...fresh.airports }, airlines: { ...old.airlines, ...fresh.airlines }, arr: mix('arr'), dep: mix('dep') };
}
// "2026-12-27T16:05" in Antalya, as the source wants it in the address.
const local = m => new Date((m + 180) * 6e4).toISOString().slice(0, 16);
module.exports = { board, join, local, km, minute, place, PLACES };
