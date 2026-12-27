'use strict';
// Turns AeroDataBox's airport board into the short list that /antalya-airport-flights/ shows.
// All times are minutes since 1970 (UTC); Antalya is three hours ahead all year.
const PLACES = require('./flight-places.json');
const HOME = [36.9, 30.8], EARTH = 6371, rad = d => d * Math.PI / 180;
const minute = t => { const v = t && Date.parse(String(t.utc).replace(' ', 'T')); return Number.isFinite(v) ? Math.round(v / 6e4) : 0; };
const clean = (v, re) => (v && re.test(String(v).trim()) ? String(v).trim() : '');
function km(lat, lng) { const a = Math.sin(rad(lat - HOME[0]) / 2) ** 2 + Math.cos(rad(HOME[0])) * Math.cos(rad(lat)) * Math.sin(rad(lng - HOME[1]) / 2) ** 2; return 2 * EARTH * Math.asin(Math.sqrt(a)); }

// The airport at the other end: from our own table first, because it has the names people search for.
function place(airport) {
  const code = airport.iata || airport.icao || '', own = PLACES[code]; if (own) return [code, own];
  const at = airport.location || {}, name = airport.municipalityName || airport.shortName || airport.name;
  return [code || name, [name, '', Number(at.lat) || 0, Number(at.lon) || 0, airport.countryCode || '']];
}
// What the source says happened. Without live data nothing is claimed.
const WORD = { Arrived: 'landed', Approaching: 'near', EnRoute: 'air', Departed: 'air', Boarding: 'board', GateClosed: 'board', CheckIn: 'desk', Canceled: 'off', CanceledUncertain: 'maybe', Diverted: 'div' };
function one(f, dir) {
  const here = dir === 'arr' ? f.arrival : f.departure, far = dir === 'arr' ? f.departure : f.arrival; if (!here || !far || !far.airport) return null;
  const at = minute(here.scheduledTime) || minute(here.revisedTime); if (!at) return null;
  const live = (here.quality || []).includes('Live') || (far.quality || []).includes('Live'), real = minute(here.runwayTime) || minute(here.revisedTime) || minute(here.predictedTime);
  const [code, p] = place(far.airport), other = minute(far.scheduledTime), gap = dir === 'arr' ? at - other : other - at;
  const airline = f.airline || {}, number = String(f.number || '').trim();
  return {
    id: number, code, air: airline.iata || airline.icao || number.split(' ')[0], name: airline.name || '', place: p, at, real: real && Math.abs(real - at) < 1440 ? real : 0,
    fly: other && gap > 20 && gap < 960 ? gap : p[2] ? Math.round(30 + km(p[2], p[3]) / 13) : 0,
    st: WORD[f.status] || (f.status === 'Delayed' ? 'late' : live ? 'live' : ''), wheels: minute(here.runwayTime) ? 1 : 0,
    term: clean(here.terminal, /^[\w ]{1,12}$/), gate: clean(here.gate, /^[\w /-]{1,8}$/), belt: clean(here.baggageBelt, /^[\w /-]{1,8}$/), desk: clean(here.checkInDesk, /^[\w ,/-]{1,14}$/), reg: (f.aircraft && f.aircraft.reg) || ''
  };
}
// One plane can be listed under several flight numbers. Only the airline that flies it stays.
function single(list, codeshared) {
  const seen = new Map();
  for (const f of list) { const key = f.at + f.code + (f.reg || ''), old = seen.get(key); if (!f.reg || !old || (codeshared.has(old.id) && !codeshared.has(f.id))) seen.set(f.reg ? key : key + f.id, f); }
  return [...seen.values()];
}
function board(raw, now) {
  const airports = {}, airlines = {}, out = { at: now, airports, airlines };
  for (const [dir, list] of [['arr', raw.arrivals], ['dep', raw.departures]]) {
    const use = (list || []).filter(f => !f.isCargo && f.codeshareStatus !== 'IsCodeshared'), shared = new Set(use.filter(f => f.codeshareStatus !== 'IsOperator').map(f => f.number));
    out[dir] = single(use.map(f => one(f, dir)).filter(Boolean), shared).sort((a, b) => a.at - b.at).map(({ place: p, name, reg, ...f }) => {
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
module.exports = { board, join, local, km, minute, PLACES };
