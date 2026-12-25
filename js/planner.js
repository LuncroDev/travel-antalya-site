/* Trip planner page. Reads a sentence or the settings, builds each day minute by minute
   (TACore picks the sights, TARides the ways to get there, TAGuide the tables and evenings),
   draws it on the map, and keeps the whole plan in the page address so it can be shared.
   Nothing is stored anywhere else. */
(function () {
  'use strict';
  const K = window.TAKit, C = window.TACore, R = window.TARides, G = window.TAGuide, root = document.querySelector('[data-planner]');
  if (!K || !C || !R || !G || !root) return;
  const $ = s => document.querySelector(s), esc = K.esc;
  const said = html => { $('#pl-said').innerHTML = html; $('#pl-said').hidden = !html; };
  K.data().then(app).catch(() => said('The planner did not load. Please reload the page.'));

  function app(D) {
  R.use(D.fares); const F = R.FARES, ads = D.ads || {}, firms = D.sponsors || [], aiOn = root.dataset.ai === 'on';
  D.eat = D.venues.filter(v => v.k === 'eat'); D.hotels = D.venues.filter(v => v.k === 'stay').map(v => Object.assign({ b: R.BASE_OF[v.a] || (v.a === 'd-kumluca' ? 'cirali' : 'city') }, v));
  const index = l => Object.fromEntries(l.map(x => [x.id, x])), byPlace = index(D.places), byEat = index(D.eat), byHotel = index(D.hotels);
  // Areas and road trips can be picked in place of a hotel.
  const AREAS = Object.entries(C.BASES).map(([b, v]) => ({ id: 'a-' + b, t: v[0], a: b === 'city' ? 'kaleici' : b, b, area: 1 })), TRIPS = Object.entries(C.ROADTRIPS).map(([b, v]) => ({ id: 'r-' + b, t: v.label, a: 'kaleici', b: 'city', trip: b, area: 1 }));
  AREAS.concat(TRIPS).forEach(a => { byHotel[a.id] = a; });
  const facts = Object.fromEntries(D.places.map(p => [p.id, Object.assign(C.fact(p), { name: p.t })]));
  const lira = n => '₺' + Math.round(n).toLocaleString('en-US'), eu = n => Math.round(n).toLocaleString('en-US'), range = (a, b) => '€' + eu(a) + (Math.round(b) > Math.round(a) ? '–' + eu(b) : '');
  const dur = m => m < 60 ? Math.round(m) + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + Math.round(m % 60) + ' min' : '');
  const clock = m => { m = Math.round(m / 5) * 5; m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const ICONS = {}; $('#pl-icons').content.querySelectorAll('[data-i]').forEach(x => { ICONS[x.dataset.i] = x.innerHTML; });
  const ico = n => ICONS[n] || '', RI = { walk: 'walk', local: 'bus', taxi: 'taxi', vip: 'van', car: 'car', smart: 'sparkle' };
  const CI = { fish: 'fish', grill: 'flame', local: 'house', breakfast: 'coffee', vegan: 'leaf', italian: 'pizza', asia: 'soup', fine: 'star' }, MI = { stroll: 'walk', music: 'music', show: 'ticket', quiet: 'moon' };
  const img = (n, w, h, alt, icon) => n ? K.img(n, w, h, alt || '') : '<span class="noimg">' + ico(icon || 'food') + '</span>';
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  // ---- state -------------------------------------------------------------
  const soon = new Date(); soon.setDate(soon.getDate() + 1);
  const fresh = () => ({ stops: {}, ride: {}, eat: {}, eve: {}, out: {}, rain: {} });
  let q = { hotel: 'a-city', date: iso(soon), days: 3, adults: 2, kids: 0, ride: 'smart', own: false, board: 'bb', pace: 'steady', must: [], avoid: [], crave: ['fish', 'local'], mood: 'stroll', likes: ['history'], air: 'AYT', land: '11:00' };
  let ed = fresh(), days = [], cur = 0, live = false, ctx, layer, shown = '';
  const DEF = JSON.parse(JSON.stringify(q)); let mine = {}; const touch = (...k) => k.forEach(x => { mine[x] = q[x]; }), base = () => Object.assign(JSON.parse(JSON.stringify(DEF)), mine);

  // ---- planning ----------------------------------------------------------
  const party = () => q.adults + q.kids, date0 = () => new Date(q.date + 'T12:00:00Z'), hotel = () => byHotel[q.hotel];
  const dayDate = i => { const d = date0(); d.setUTCDate(d.getUTCDate() + i); return d; }, month0 = () => date0().getUTCMonth() + 1;
  // Where you sleep on night i. On a road trip the bed moves, and landing day adds a night at the first stop.
  const bed = i => {
    const h = hotel(); if (!h.trip) return h;
    const skip = q.air !== 'none' ? 1 : 0, n = C.nights({ base: h.trip, days: Math.max(1, q.days - skip) }), all = skip ? [n[0]].concat(n) : n; return byHotel['a-' + all[Math.max(0, Math.min(i, all.length - 1))]];
  };
  const spots = {}, spotOf = h => spots[h.id] || (spots[h.id] = R.hotelSpot(h)), startAt = i => spotOf(bed(Math.max(0, i - 1))), endAt = i => spotOf(bed(i));
  const airport = () => q.air === 'GZP' ? Object.assign({}, C.spot('gazipasa'), { km: 3, min: 5, name: 'Gazipaşa Airport' }) : Object.assign({}, C.spot('airport'), { name: 'Antalya Airport' });
  const lands = i => i === 0 && q.air !== 'none';

  function skeleton() {
    const h = hotel(), m = month0(), skip = q.air !== 'none' ? 1 : 0, n = Math.max(1, q.days - skip);
    const p = C.plan({ days: n, base: h.trip || h.b, month: m, who: q.kids ? 'family' : q.adults === 1 ? 'solo' : q.adults > 2 ? 'friends' : 'couple', likes: q.likes, must: q.must, avoid: q.avoid, pace: q.kids && q.pace === 'steady' ? 'easy' : q.pace, car: q.ride !== 'local', weekday: (date0().getUTCDay() + skip) % 7 }, D.places);
    const list = p.days.map(d => ({ stops: d.stops })); if (skip) { // landing day: one easy sight close to the hotel, if there is still time
      const used = new Set(p.days.flatMap(d => d.stops)), at = endAt(0), near = Object.values(facts).filter(f => !f.o.off && !used.has(f.id) && !q.avoid.includes(f.id) && f.known && byPlace[f.id].p && f.id !== 'sandland-antalya' && C.leg(at, f).min <= 16 && f.hours >= 0.75 && f.hours <= 2 && C.inSeason(f.o, m)).map(f => ({ f, v: (f.tags.includes('top') ? 4 : 0) + (q.likes.some(l => f.tags.includes(l)) ? 3 : 0) + (f.tags.includes('oldtown') ? 2 : 0) - C.leg(at, f).min / 8 })).sort((a, b) => b.v - a.v)[0];
      list.unshift({ stops: near ? [near.f.id] : [] });
    }
    if (!h.trip) list.forEach((d, i) => { d.stops = tidy(d.stops, i); });
    return list.slice(0, q.days);
  }
  // Shortest round of the day from the hotel door, keeping sunset places last.
  function tidy(ids, i) {
    if (ids.length < 3 || ids.length > 6) return ids; const a = startAt(i), z = endAt(i), best = { d: 1e9, l: ids }, last = ids.filter(id => facts[id].o.sun), rest = ids.filter(id => !facts[id].o.sun);
    const cost = l => { let c = a, d = 0; l.concat(null).forEach(id => { const n = id ? facts[id] : z; d += C.leg(c, n).min; c = n; }); return d; };
    (function perm(l, left) { if (!left.length) { const full = l.concat(last), d = cost(full); if (d < best.d - 1) { best.d = d; best.l = full; } return; } left.forEach((x, k) => perm(l.concat(x), left.filter((_, j) => j !== k))); })([], rest);
    return best.l;
  }
  function titleFor(ids, i) {
    const node = endAt(i).node; if (!ids.length) return C.freeTitle(node, month0()); let best = null, n = 0;
    C.CLUSTERS.forEach(c => { const k = ids.filter(id => c.s.includes(id)).length; if (k > n) { n = k; best = c; } }); return best && !(ids.length === 1 && best.s.length > 2) ? best.name : byPlace[ids[0]].t;
  }
  // Indoor stops for a wet day, nearest first.
  function rainy(i, taken) {
    const h = startAt(i); return Object.values(facts).filter(f => f.tags.includes('indoor') && !f.o.off && !taken.has(f.id) && !(f.o.mon && dayDate(i).getUTCDay() === 1)).map(f => ({ f, m: C.leg(h, f).min })).filter(x => x.m <= 80).sort((a, b) => a.m - b.m).slice(0, 3).map(x => x.f.id);
  }
  const slug = s => C.fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), CITYISH = { city: 1, konyaalti: 1, lara: 1 };
  function eveningChoices(i) {
    const b = bed(i).b, day = dayDate(i).toISOString().slice(0, 10), out = [];
    D.events.forEach(e => {
      const eb = R.BASE_OF[e.a], m = /(\d{1,2})[:.](\d{2})/.exec(e.h || ''); if (e.s > day || e.e < day || !eb || !(eb === b || (CITYISH[eb] && CITYISH[b])) || !m || Number(m[1]) < 19) return;
      out.push({ id: e.id, mood: 'show', title: e.t, text: e.c + (e.v ? ' at ' + e.v : '') + ', ' + m[0] + '. Tickets are on the event page.', at: Number(m[1]) * 60 + Number(m[2]), href: e.u, photo: e.p, spot: R.venueSpot({ a: e.a === 'lara' ? 'city' : e.a, t: e.v || e.t }), event: true });
    });
    (G.EVE[b] || []).forEach(e => {
      const page = e[3][0] === '/', v = page && e[3].startsWith('/restaurants/') ? byEat[e[3].split('/')[2]] : null, p = !page && byPlace[e[3]]; if ((page && e[3].startsWith('/restaurants/') && !v) || (!page && !p)) return;
      out.push({ id: slug(e[1]), mood: e[0], title: e[1], text: e[2], to: e[5] * 60, href: page ? e[3] : p.u, venue: v && v.id, place: p && p.id, photo: v ? v.p : p ? p.p : '', spot: v ? R.venueSpot(v) : p ? facts[p.id] : null });
    });
    return out.sort((x, y) => (y.mood === q.mood) - (x.mood === q.mood));
  }
  function choose(r, key, mode, driver, night, air) {
    const has = id => r.options.find(o => o.id === id && o.ok); if (r.walk) return r.options[0];
    const own = ed.ride[key]; if (!mode && own && has(own)) return has(own);
    const m = mode || q.ride, taxi = has('taxi'), loc = has('local'), small = party() <= 3 && !q.kids;
    if (m === 'smart') { if (air && !(loc && loc.min <= 60 && small)) return has('vip').eur[0] * F.eur < taxi.tl * (r.km > 100 ? 1.15 : 1) ? has('vip') : taxi; if (driver && !night) return has('vip'); if (loc && small && loc.min <= Math.min(80, taxi.min * 1.6 + 15) && taxi.tl - loc.tl >= 250) return loc; return taxi; }
    return has(m) || taxi;
  }
  // Build one day, minute by minute. mode forces one kind of ride (used for the comparison).
  function makeDay(i, plan, mode, driver) {
    const items = [], h = endAt(i), h0 = startAt(i), d = dayDate(i), wd = d.getUTCDay(), month = d.getUTCMonth() + 1, sun = G.sun(d), used = usedEats, allIn = q.board === 'ai';
    let t = 9 * 60 + 15, at = h0, legs = 0; const sum = { tl: 0, lo: 0, hi: 0, min: 0, km: 0, taxi: 0, dLo: 0, dHi: 0, nLo: 0, nHi: 0, wholeDay: false, guess: false, car: false };
    const go = (to, night, air) => {
      const r = R.rides(at, to, party(), t), key = i + '.' + legs++, o = choose(r, key, mode, driver, night, air); if (r.km < 0.05) { at = to; return; }
      const tx = r.options.find(x => x.id === 'taxi'); if (tx && !night && !air) sum.taxi += tx.tl;
      if (o.id === 'vip') { if (air) { sum.lo += o.eur[0]; sum.hi += o.eur[1]; } else if (night) { sum.nLo += o.eur[0]; sum.nHi += o.eur[1]; } else { sum.dLo += o.eur[0]; sum.dHi += o.eur[1]; } } else if (o.id === 'car') sum.car = true; else if (o.tl) { sum.tl += o.tl; if (o.guess) sum.guess = true; }
      sum.min += o.min; sum.km += r.km; items.push({ k: 'ride', at: t, to: to.name, r, o, key, night, air, a: at, b: to }); t += o.min; at = to;
    };
    const eatAt = (meal, node, night, next) => {
      const key = i + meal, q1 = { at: t, wd, month, kids: q.kids, crave: q.crave, music: q.mood === 'music', used: mode ? {} : used };
      let list = G.eats(D.eat, node, meal, q1); const direct = next ? C.leg(at.lane ? { node: 'city', km: 5, min: 12, lat: at.lat, lng: at.lng } : at, next).min : 0;
      if (meal === 'l' && !list.length && node !== h.node) list = G.eats(D.eat, h.node, meal, q1);
      if (meal === 'l') list = list.map(x => { const s = R.venueSpot(x.v), via = R.rides(at, s, 1, t), back = next ? C.leg(s, next).min : 0, det = (via.walk ? 5 : via.options[via.options.length - 1].min) + back - direct; return Object.assign(x, { det, s: x.s - Math.max(0, det) / 7 }); }).filter(x => x.det < 45).sort((x, y) => y.s - x.s);
      const today = items.filter(x => x.pick).map(x => x.pick.v.id), pick = list.find(x => x.v.id === ed.eat[key]) || list.find(x => !today.includes(x.v.id)) || null; // never the same table twice in a day if (pick && !mode) used[pick.v.id] = 1;
      if (pick) go(R.venueSpot(pick.v), night); t = Math.ceil(t / 15 - 0.2) * 15; items.push({ k: 'meal', meal, at: t, pick, list, key, node }); t += meal === 'd' ? 90 : 60;
    };
    const dry = (ed.stops[i] || plan.stops).filter(id => facts[id]); let stops = ed.rain[i] || dry;
    if (lands(i)) {
      const [hh, mm] = q.land.split(':').map(Number); t = hh * 60 + mm; items.push({ k: 'land', at: t }); t += 60; at = airport();
      if ((mode || q.ride) === 'car' && !q.own) { items.push({ k: 'rent', at: t }); t += 30; }
      go(h, false, true); items.push({ k: 'hotel', at: t, text: t > 22 * 60 ? 'Check in and go to bed.' : 'Drop the bags. If the room isn’t ready, reception will keep them.' }); t = Math.max(t + 45, 9.5 * 60);
      if (t > 15.5 * 60 && !ed.stops[i]) stops = [];
    } else {
      const want = q.board === 'none' || (q.crave.includes('breakfast') && i === Math.min(1, q.days - 1));
      if (want && G.eats(D.eat, h0.node, 'b', { at: 600, wd, month, crave: ['breakfast'], used: {} }).length) { t = 9 * 60 + 30; eatAt('b', h0.node); } else { items.push({ k: 'hotel', at: 8.5 * 60, text: q.board === 'none' ? 'Breakfast at a bakery near your door: simit, cheese and tea.' : 'Breakfast at the hotel.' }); t = 9 * 60 + 15; }
    }
    let lunch = t > 15 * 60;
    if (lands(i) && allIn && stops.length && !lunch) { items.push({ k: 'hotel', at: Math.max(t, 12 * 60), text: 'Lunch at the hotel. It’s included.' }); t = Math.max(t, 12 * 60) + 75; lunch = true; }
    if (lands(i) && !stops.length && t < 17 * 60 && (allIn || lunch)) items.push({ k: 'free', at: t, text: allIn ? 'Late lunch at the hotel, then the pool.' : 'The afternoon is yours: a swim, a walk, a nap.' });
    if (!stops.length && !lands(i)) { items.push({ k: 'free', at: t, text: C.beachDay(h.node, month) ? 'Nothing before noon. Swim, read, swim again.' : 'Nothing planned. Sleep in, or go back to the place you liked best.' }); t = 12.75 * 60; if (allIn) { items.push({ k: 'hotel', at: t, text: 'Lunch at the hotel. You’ve paid for it.' }); lunch = true; t += 60; } }
    stops.forEach((id, n) => {
      const f = facts[id]; if (!lunch && t >= 12 * 60 && n) { eatAt('l', at.node, false, f); lunch = true; }
      go(f); t = Math.round(t / 5) * 5; const outdoor = !/indoor|oldtown|family/.test(f.tags.join(' ')), end = t + f.hours * 60;
      items.push({ k: 'stop', at: t, id, hours: f.hours, note: f.o.note || '', warn: outdoor && end > sun.down + 15 && !f.o.sun ? 'Sunset is at ' + clock(sun.down) + ', so this one runs late. Swap it or drop a stop.' : '' }); t = end;
    });
    if (!lunch && lands(i) && allIn && !stops.length) lunch = true;
    if (!lunch) { t = Math.max(t, 12.25 * 60); eatAt('l', at.node, false, h); if (lands(i) && !stops.length && at === h) items.push({ k: 'free', at: t, text: 'The afternoon is yours: a swim, a walk, a nap.' }); }
    if (at !== h) { const moved = h !== h0; go(h); items.push({ k: 'hotel', at: t, text: moved ? 'Check in for the night in ' + h.name.replace(/ &.*/, '') + '.' : t < 17.5 * 60 ? 'Back at the hotel. Shower, pool, an hour of nothing.' : 'Back at the hotel to change for dinner.' }); }
    // evening
    const back = t, out = t > 21 * 60 ? false : ed.out[i] !== undefined ? ed.out[i] : !allIn || i === Math.min(1, q.days - 1) || i === 3, done = Object.fromEntries(Object.entries(nowEve).filter(x => Number(x[0]) < i).map(x => [x[1], 1])), eves = eveningChoices(i).filter(e => (e.event || e.to >= 22 * 60) && !(e.place && stops.includes(e.place) && e.place !== 'side-ancient-city'));
    if (!out && lands(i) && back > 22.5 * 60) { /* straight to bed */ } else if (!out) items.push({ k: 'hotel', at: Math.max(t, 19 * 60), dinner: back <= 21 * 60, text: back > 21 * 60 ? 'It’s been a long day. Eat something simple close to the hotel.' : allIn ? 'Dinner at the hotel. It’s part of your all-inclusive.' : 'Dinner close to the hotel.' });
    else {
      const e = eves.find(x => x.id === ed.eve[i]) || eves.find(x => !done[x.title] && (x.mood === q.mood || x.event)) || eves.find(x => !done[x.title]) || eves[i % (eves.length || 1)]; if (e && !mode) nowEve[i] = e.title;
      const show = e && e.event; t = Math.max(t + 30, show ? e.at - 135 : 19 * 60 + 15); eatAt('d', h.node, true);
      const din = items[items.length - 1].pick; if (e && e.venue && din && e.venue === din.v.id) items.push({ k: 'eve', at: t, e, list: eves, stay: true });
      else if (e) { if (e.spot && !(e.spot.node === at.node && !e.spot.km && !at.km)) go(e.spot, true); if (show) t = Math.max(t, e.at); items.push({ k: 'eve', at: t, e, list: eves }); }
      t += show ? 120 : 60; if (at !== h) go(h, true); items.push({ k: 'hotel', at: t, text: 'Good night.' });
    }
    if (sum.dLo) { const vans = R.vans(party()); sum.wholeDay = sum.dLo >= F.driverDay[0] * vans * 0.75; sum.lo += sum.wholeDay ? F.driverDay[0] * vans : sum.dLo; sum.hi += sum.wholeDay ? F.driverDay[1] * vans : sum.dHi; } sum.lo += sum.nLo; sum.hi += sum.nHi;
    const title = lands(i) ? 'Landing day' : ed.rain[i] ? 'Rainy-day version' : titleFor(stops, i);
    return { back, tight: items.some(x => x.warn), i, title, items, sum, stops, dry: ed.rain[i] ? dry : stops, sun, date: d };
  }
  let usedEats = {}, nowEve = {}, totals = {};
  function plan() {
    const sk = skeleton(), drv = []; usedEats = {}; nowEve = {}; days = [];
    while (sk.length < q.days) sk.push({ stops: [] });
    sk.forEach((s, i) => { // drop a stop when the day would end after dark or after 19:00
      const keep = Object.assign({}, usedEats); for (;;) { usedEats = Object.assign({}, keep); drv[i] = makeDay(i, s, 'taxi').sum.taxi >= 8000; const d = makeDay(i, s, null, drv[i]); if (ed.stops[i] || ed.rain[i] || s.stops.length < 2 || (d.back <= (q.pace === 'full' ? 20 : 19) * 60 && !d.tight)) { days[i] = d; break; }
        const low = s.stops.filter(id => !facts[id].tags.includes('top') && !q.must.includes(id)); s.stops = s.stops.filter(id => id !== (low.length ? low[low.length - 1] : s.stops[s.stops.length - 1])); }
    });
    const add = list => {
      const a = list.reduce((x, d) => ({ tl: x.tl + d.sum.tl, lo: x.lo + d.sum.lo, hi: x.hi + d.sum.hi, min: x.min + d.sum.min, km: x.km + d.sum.km, car: x.car || d.sum.car }), { tl: 0, lo: 0, hi: 0, min: 0, km: 0, car: false });
      if (a.car && !q.own) { const r = R.rental(q.days, month0(), party()); a.lo += r[0]; a.hi += r[1]; } return a;
    };
    totals = { mine: add(days) }; const own = ed.ride; ed.ride = {}; ['smart', 'local', 'taxi', 'vip', 'car'].forEach(m => { totals[m] = add(sk.map((s, i) => makeDay(i, s, m, drv[i]))); }); ed.ride = own;
  }

  // ---- words and prices --------------------------------------------------
  const lang = o => d => d.toLocaleDateString('en-GB', Object.assign({ timeZone: 'UTC' }, o)), wday = lang({ weekday: 'short' }), full = lang({ weekday: 'long', day: 'numeric', month: 'long' }), short = lang({ weekday: 'short', day: 'numeric', month: 'short' });
  const money = s => { const e = s.hi ? range(s.lo, s.hi) : ''; return s.tl && s.hi ? lira(s.tl) + ' + ' + e : e || (s.tl ? lira(s.tl) : 'free'); }, inEuro = s => (s.lo + s.hi) / 2 + s.tl / F.eur;
  const sh = m => { m = Math.round(m / 5) * 5; return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); };
  const NAMES = { walk: 'On foot', local: 'Bus or dolmuş', taxi: 'Taxi', vip: 'VIP driver', get car() { return q.own ? 'Our own car' : 'Rental car'; } };
  const by = x => x.o.id === 'walk' ? 'on foot' : x.o.id === 'local' ? (/dolmuş|Minibus/.test(x.o.how) ? 'by dolmuş' : 'by bus') : x.o.id === 'taxi' ? 'by taxi' : x.o.id === 'vip' ? 'with a VIP driver' : 'in the car';
  const perDay = () => { const r = R.rental(1, month0(), party()); return range(r[0], r[1]); };
  function price(x, o, d, list) {
    if (o.id === 'walk') return 'free'; if (o.id === 'car') return q.own ? 'fuel only' : list ? perDay() + ' a day' : 'fuel only'; if (o.id !== 'vip') return (o.guess || o.id === 'taxi' ? '~' : '') + lira(o.tl);
    return !x.air && !x.night && (d.sum.wholeDay || x.r.km > 45) ? 'in the day rate' : (x.air && q.air === 'AYT' ? '' : '~') + range(o.eur[0], o.eur[1]);
  }
  const howTo = (x, o, d) => o.id === 'vip' ? (x.air ? 'A driver waits at arrivals with your name on a sign. One price for the car, up to 6 people. Book before you fly.' : x.night || !(d.sum.wholeDay || x.r.km > 45) ? 'A pre-booked Mercedes Vito. One price for the car, up to 6 people.' : 'A Mercedes Vito and driver for the whole day, ' + range(F.driverDay[0], F.driverDay[1]) + '. The car waits at every stop.') + (R.vans(party()) > 1 ? ' You need ' + R.vans(party()) + ' cars, and the price is for all of them.' : '') : o.how;
  const pt = s => s.name && !/^Antalya city/.test(s.name) ? s.name + ', Antalya, Türkiye' : s.lat + ',' + s.lng;
  const maps = (a, b, mode) => 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(pt(a)) + '&destination=' + encodeURIComponent(pt(b)) + '&travelmode=' + ({ walk: 'walking', local: 'transit' }[mode] || 'driving');
  const find = n => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(n + ', Antalya, Türkiye'), ext = (href, text) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + text + '</a>';
  const hrs = p => p.open === null ? 'Not published, call first' : 'Open ' + clock(p.open * 60) + '–' + clock(p.close * 60);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ad = (kind, i, air) => R.adHtml(kind, { ads, sponsors: firms, base: bed(i).b, air });

  // ---- the day as rows ---------------------------------------------------
  // Three or more sights joined by short walks become one row.
  function rowsOf(d) {
    const it = d.items.filter(x => x.text !== 'Good night.'), out = []; let n = 0; it.forEach((x, i) => { const p = it[i - 1]; x.walk = p && p.k === 'ride' && p.r.walk ? p.o.min : 0; });
    for (let i = 0; i < it.length; i++) {
      const x = it[i]; if (x.k === 'ride' && x.r.walk && it[i + 1] && it[i + 1].k !== 'hotel') continue;
      if (x.k === 'stop') { const g = [x]; let j = i; while (it[j + 1] && it[j + 1].k === 'ride' && it[j + 1].r.walk && it[j + 2] && it[j + 2].k === 'stop') { g.push(it[j + 2]); j += 2; } if (g.length > 2) { out.push({ k: 'walk', walk: x.walk, at: x.at, stops: g, n: ++n, mins: g[g.length - 1].at + g[g.length - 1].hours * 60 - x.at }); i = j; continue; } out.push(Object.assign(x, { n: ++n })); } else out.push(x);
    }
    return out;
  }
  const wk = x => x.walk ? ', ' + x.walk + ' min walk' : '', ARROW = '<span class="go">' + ico('chevron-right') + '</span>';
  const hit = (key, time, pic, badge, lab, title, sub, warn, id) => '<li class="pl-stop"' + (id ? ' data-stop="' + id + '"' : '') + '><button type="button" class="pl-stop-card" data-open="' + key + '"><span class="pl-stop-img">' + pic + '<b>' + badge + '</b></span><span class="pl-tx"><span class="pl-time">' + time + ' <span>' + lab + '</span></span><span class="pl-name">' + esc(title) + '</span><span class="pl-why">' + esc(sub) + '</span>' + (warn ? '<span class="pl-late">' + esc(warn) + '</span>' : '') + '</span>' + ARROW + '</button></li>';
  function rowHtml(x, d) {
    const t = clock(x.at);
    if (x.k === 'ride') {
      const home = x.b.door ? ' to the hotel' : ''; if (x.r.walk) return '<li class="lg"><span class="lg-in"><span class="lg-i">' + ico('walk') + '</span><span>' + dur(x.o.min) + ' on foot' + home + '</span></span></li>';
      return '<li class="lg" data-leg="' + x.key + '"><button type="button" class="lg-in" data-open="ride:' + x.key + '"><span class="lg-i">' + ico(RI[x.o.id]) + '</span><span><b>' + sh(x.o.min) + '</b> ' + by(x) + home + ', ' + price(x, x.o, d) + '</span></button>' +
        '<span class="lg-o" role="group" aria-label="Go to ' + esc(x.to) + ' another way">' + x.r.options.filter(o => o.ok).map(o => '<button type="button" data-ride="' + x.key + '" data-id="' + o.id + '" aria-pressed="' + (o.id === x.o.id) + '" aria-label="' + NAMES[o.id] + ', ' + sh(o.min) + ', ' + price(x, o, d, 1) + '" title="' + NAMES[o.id] + ': ' + sh(o.min) + ', ' + price(x, o, d, 1) + '">' + ico(RI[o.id]) + '</button>').join('') + '</span></li>';
    }
    if (x.k === 'stop') { const p = byPlace[x.id]; return hit('place:' + p.id, t, img(p.p, 248, 192, '', 'pin'), x.n, dur(x.hours * 60) + wk(x), p.t, x.note || p.x, x.warn && 'Runs past sunset', p.id); }
    if (x.k === 'walk') return hit('walk:' + x.stops[0].id, t, img(byPlace[x.stops[0].id].p, 248, 192, '', 'pin'), x.n, sh(x.mins) + ' on foot', x.stops.length + ' sights close together', x.stops.map(s => byPlace[s.id].t).join(', '), '', x.stops.map(s => s.id).join(' '));
    if (x.k === 'meal') { const p = x.pick, nm = { b: 'Breakfast', l: 'Lunch', d: 'Dinner' }[x.meal]; return p ? hit('meal:' + x.key, t, img(p.v.p, 248, 192), ico(x.meal === 'b' ? 'coffee' : 'food'), nm + wk(x), p.v.t, p.order ? 'Order ' + p.order : p.v.c) : '<li class="pl-plain"><b>' + t + '</b><span>' + (x.meal === 'd' ? 'Dinner close to the hotel.' : x.node === endAt(d.i).node ? 'Lunch at the hotel or close by.' : 'Lunch on the way. We have no checked restaurant here, so look for a busy lokanta.') + '</span></li>'; }
    if (x.k === 'eve') return hit('eve:' + d.i, t, img(x.e.photo, 248, 192, '', 'moon'), ico(MI[x.e.mood] || 'moon'), (x.e.event ? 'On tonight' : 'After dinner') + wk(x), x.stay ? 'Stay for the music' : x.e.title, x.e.text);
    const i = x.k === 'land' ? 'plane' : x.k === 'rent' ? 'key' : x.k === 'free' ? 'sun' : 'bed', txt = x.k === 'land' ? 'Land at ' + airport().name : x.k === 'rent' ? 'Pick up the rental car at the airport.' : x.text;
    return '<li class="pl-plain"><span class="lg-i">' + ico(i) + '</span><span><b>' + t + '</b> ' + esc(txt) + (x.k === 'rent' ? ' <button type="button" class="pl-link" data-open="rental:">Before you rent</button>' : x.dinner ? ' <button type="button" class="pl-link" data-out="' + d.i + '">Eat out instead</button>' : '') + '</span></li>';
  }

  // ---- the plan ----------------------------------------------------------
  const DAY = ['#0077B8', '#CF430F', '#0B7A73', '#7B4BC4', '#8A6508', '#C2255C', '#3B7A2A'];
  const RIDE = { smart: ['Best mix', 'The sensible choice each time'], local: ['Bus and dolmuş', 'Taxi where there is none'], taxi: ['Taxi', 'Meter fares'], vip: ['VIP driver', 'One car, up to 6 people'], car: ['Rental car', 'Small car, before fuel'] };
  const people = () => q.adults + (q.adults > 1 ? ' adults' : ' adult') + (q.kids ? ' and ' + q.kids + (q.kids > 1 ? ' children' : ' child') : ''), who = () => q.kids ? 'family' : q.adults === 1 ? 'solo' : q.adults === 2 ? 'couple' : 'friends';
  const dayHead = d => { const wx = C.CLIMATE[d.date.getUTCMonth()]; return '<p>Day ' + (d.i + 1) + ', ' + full(d.date) + '</p><h3>' + esc(d.title) + '</h3><p class="dh-sun">' + ico('sun') + 'Usually ' + Math.round(wx[0]) + '°C, sea ' + Math.round(wx[3]) + '°C, sunset ' + clock(d.sun.down) + '</p>'; };
  const costLine = () => { const m = totals.mine; return m.car && q.own ? 'You drive yourselves.' : m.car && !m.tl && q.ride === 'car' ? (R.cars(party()) > 1 ? R.cars(party()) + ' small rental cars cost' : 'A small rental car costs') + ' about <b>' + range(m.lo, m.hi) + '</b> for ' + (q.days > 1 ? 'these ' + q.days + ' days' : 'the day') + ', before fuel. <button type="button" class="pl-link" data-open="rental:">Before you rent</button>' : 'All rides come to about <b>' + money(m) + '</b>.'; };
  // Worth saying only when a car really is cheaper, and only to someone who has not chosen one.
  const carTip = () => { const c = totals.car, m = totals.mine; if (m.car || q.own || q.days < 2 || inEuro(c) > inEuro(m) * 0.8) return ''; const r = R.rental(q.days, month0(), party()); return '<p class="pl-tip">' + ico('key') + '<span>' + (R.cars(party()) > 1 ? R.cars(party()) + ' small rental cars' : 'A small rental car') + ' for these days would cost about ' + range(r[0], r[1]) + ' before fuel, less than these rides.</span> <button type="button" class="pl-link" data-mode="car">Use a rental car</button></p>'; };
  function draw() {
    plan(); cur = Math.min(cur, days.length - 1); form(); const d = days[cur], rows = rowsOf(d), h = hotel(), end = days[days.length - 1].date, left = q.must.filter(id => byPlace[id] && !days.some(x => x.stops.includes(id) || x.dry.includes(id)));
    $('#pl-board').hidden = false; $('#pl-ttl').textContent = days.length + (days.length > 1 ? ' days' : ' day') + (h.trip ? ' on the road' : ' from ' + h.t);
    $('#pl-meta').innerHTML = short(days[0].date) + (days.length > 1 ? ' to ' + short(end) : '') + ', ' + people() + '. ' + costLine();
    $('#pl-notes').innerHTML = carTip() + (left.length ? '<p class="pl-warn">Left out: ' + left.map(id => '<a href="' + byPlace[id].u + '">' + esc(byPlace[id].t) + '</a> (' + (facts[id].o.off ? esc(facts[id].o.off.replace(/\.$/, '')) : 'too far from where you sleep, or no room in these days') + ')').join(', ') + '.</p>' : '');
    $('#pl-tabs').innerHTML = days.map(x => '<button type="button" role="tab" id="pl-tab' + x.i + '" aria-controls="pl-day" aria-selected="' + (x.i === cur) + '" tabindex="' + (x.i === cur ? 0 : -1) + '" data-day="' + x.i + '" style="--day:' + DAY[x.i] + '" aria-label="Day ' + (x.i + 1) + ', ' + full(x.date) + '"><b>' + (x.i + 1) + '</b><span>' + wday(x.date) + ' ' + x.date.getUTCDate() + '</span></button>').join('');
    $('#pl-day').setAttribute('aria-labelledby', 'pl-tab' + cur); $('#pl-day').style.setProperty('--day', DAY[cur]); $('#pl-dayh').innerHTML = dayHead(d);
    $('#pl-list').innerHTML = rows.map(x => rowHtml(x, d)).join('');
    $('#pl-foot').innerHTML = '<button type="button" class="btn btn-sm btn-outline" data-open="add:">' + ico('plus') + 'Add a place</button>' + (d.stops.length || ed.rain[cur] ? '<button type="button" class="btn btn-sm btn-outline" data-rain="' + cur + '">' + ico('rain') + (ed.rain[cur] ? 'Back to the dry plan' : 'Swap to a rainy-day plan') + '</button>' : '') + (cur < days.length - 1 ? '<button type="button" class="btn btn-sm" data-next="' + (cur + 1) + '">See day ' + (cur + 2) + '</button>' : '');
    if (sheet.open) paint(); if (live) history.replaceState(null, '', link()); drawMap();
  }

  // ---- the map -----------------------------------------------------------
  const stopSpots = d => d.stops.map(id => facts[id]);
  function drawMap() {
    if (!ctx) return; const d = days[cur], items = [], pts = [], flag = (id, s, text) => { if (items.some(x => x.id === id)) return; pts.push([s.lng, s.lat]); items.push({ id, lng: s.lng, lat: s.lat, keep: true, anchor: 'bottom', cls: 'tk-base', label: text, html: () => esc(text.length > 22 ? text.replace(/ &.*/, '').slice(0, 22) : text.replace(/ &.*/, '')), onClick() {} }); };
    const lines = days.map(x => { let prev = lands(x.i) ? airport() : startAt(x.i), co = []; const chain = (lands(x.i) ? [endAt(x.i)] : []).concat(stopSpots(x)); if (chain.length) chain.concat(endAt(x.i)).forEach(s => { co = co.concat(C.leg(prev, s).path); prev = s; }); return { id: x.i, color: DAY[x.i], coords: co, dim: x.i !== cur }; }).filter(l => l.coords.length > 1).sort((a, b) => b.dim - a.dim);
    d.stops.forEach((id, n) => { const f = facts[id], p = byPlace[id]; pts.push([f.lng, f.lat]); items.push({ id, lng: f.lng, lat: f.lat, cls: 'tk-photo tk-num', label: 'Stop ' + (n + 1) + ': ' + p.t, photo: p.p, html: () => K.img(p.p, 96, 96, '') + '<i style="background:' + DAY[cur] + '">' + (n + 1) + '</i>', onClick: () => open('place:' + id) }); });
    if (lands(cur)) flag('air', airport(), 'Airport'); if (!lands(cur)) flag('b' + startAt(cur).name, startAt(cur), bed(Math.max(0, cur - 1)).t); flag('b' + endAt(cur).name, endAt(cur), bed(cur).t);
    K.routes(ctx, lines); layer.set(items); const key = JSON.stringify(pts); if (key !== shown) K.fit(ctx, pts, { maxZoom: 13, padding: { top: 80, bottom: 50, left: 80, right: 80 } }); shown = key;
  }

  // ---- slide-over --------------------------------------------------------
  const sheet = $('#pl-sheet'); let stack = [];
  const calm = () => !K.move();
  function open(key) { stack = [key]; paint(); if (!sheet.open) sheet.showModal(); $('#pl-sbody').scrollTop = 0; $('#pl-stitle').focus(); }
  function shut() { const k = stack[0], done = () => { sheet.classList.remove('bye'); if (sheet.open) sheet.close(); const b = k && root.querySelector('[data-open="' + k + '"]'); if (b) b.focus({ preventScroll: true }); }; if (calm()) return done(); sheet.classList.add('bye'); setTimeout(done, 150); }
  const push = key => { stack.push(key); paint(); $('#pl-sbody').scrollTop = 0; $('#pl-sback').focus(); }, back = () => { stack.pop(); paint(); $('#pl-stitle').focus(); };
  const pick = (attr, on, ic, name, sub, right) => '<button type="button" class="pick" role="radio" aria-checked="' + on + '" ' + attr + '><span class="ic">' + ic + '</span><span class="tx"><strong>' + esc(name) + '</strong>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</span>' + (right ? '<span class="rt">' + right + '</span>' : '') + '<span class="tick" aria-hidden="true"></span></button>';
  const opts = (a, b, v) => Array.from({ length: b - a + 1 }, (_, i) => '<option' + (a + i === v ? ' selected' : '') + '>' + (a + i) + '</option>').join('');
  const chips = (name, type, list, on, ic) => '<div class="picks picks-i">' + list.map(r => '<label><input type="' + type + '" name="' + name + '" value="' + r[0] + '"' + (on(r[0]) ? ' checked' : '') + '><span>' + (ic ? ico(ic[r[0]]) : '') + esc(r[1]) + '</span></label>').join('') + '</div>';
  const mini = (attr, pic, title, sub) => '<li><button type="button" class="row" ' + attr + '><span class="th">' + pic + '</span><span class="tx"><strong>' + esc(title) + '</strong><span class="sub">' + esc(sub) + '</span></span></button></li>';
  const SHEETS = {
    ride(key) {
      const d = days[cur], x = d.items.find(i => i.k === 'ride' && i.key === key); if (!x) return null; const off = x.r.options.filter(o => !o.ok);
      return { t: 'To ' + x.to, h: '<p class="lead">About ' + Math.max(1, Math.round(x.r.km)) + ' km. Leave around ' + clock(x.at) + '. Prices are for ' + people() + '.</p><div role="radiogroup" aria-label="Ways to get there" class="ways">' + x.r.options.filter(o => o.ok).map(o => pick('data-ride="' + x.key + '" data-id="' + o.id + '"', o.id === x.o.id, ico(RI[o.id]), NAMES[o.id], '', '<b>' + sh(o.min) + '</b><span>' + price(x, o, d, 1) + '</span>')).join('') + '</div><div class="box"><h3>How it works</h3><p>' + esc(howTo(x, x.o, d)) + '</p>' + (off.length ? '<p class="sub">' + esc(off[0].how) + '</p>' : '') + '</div>' + ad(x.o.id, cur, x.air) + '<p class="links">' + ext(maps(x.a, x.b, x.o.id), 'Open in Google Maps') + (x.o.id === 'car' && !q.own ? '<button type="button" class="pl-link" data-push="rental:">Before you rent</button>' : '') + (x.air ? '<a href="/airport-to-hotel/">Airport guide</a>' : '') + '</p>' };
    },
    rental() {
      const r = R.rental(q.days, month0(), party()), f = F.rental;
      return { t: 'Before you rent', h: '<p class="lead">' + (R.cars(party()) > 1 ? 'You need ' + R.cars(party()) + ' small cars. Together, in ' + C.MONTHS[month0() - 1] + ', they are usually ' : 'A small car in ' + C.MONTHS[month0() - 1] + ' is usually ') + perDay() + ' a day, so about ' + range(r[0], r[1]) + ' for ' + q.days + (q.days > 1 ? ' days' : ' day') + '.</p><dl class="wide"><div><dt>Driver’s age</dt><dd>' + f.age + ' or older with a licence held for a year. ' + f.ageBigger + ' or older for mid-size cars.</dd></div><div><dt>Deposit</dt><dd>Around ' + range(f.deposit[0], f.deposit[1]) + ' is held on the driver’s card. Check the card limit before you fly.</dd></div><div><dt>Extra cost</dt><dd>Fuel, parking, a second driver, child seats and full cover.</dd></div><div><dt>At pick-up</dt><dd>Film the car, the wheels and the fuel gauge before you drive off.</dd></div></dl><p class="sub">Typical prices from comparison sites, checked ' + f.checked + '. Firms differ, so read the terms of the one you pick.</p>' + ad('car', cur), f: q.ride === 'car' ? '' : '<button type="button" class="btn btn-sm" data-mode="car">Use a rental car in this plan</button>' };
    },
    place(id) {
      const p = byPlace[id], d = days[cur], x = d.items.find(i => i.k === 'stop' && i.id === id); if (!x) return null; const n = d.stops.indexOf(id), at = ' data-id="' + id + '"', name = esc(p.t);
      return { t: p.t, pic: p.p, h: '<p class="lead">' + clock(x.at) + ', about ' + dur(x.hours * 60) + '</p>' + (x.warn ? '<p class="warn">' + esc(x.warn) + '</p>' : '') + '<p>' + esc(p.x) + '</p>' + (x.note ? '<p><b>Good to know:</b> ' + esc(x.note) + '</p>' : '') + '<p class="links">' + ext(p.u, 'Read the full guide') + ext(find(p.t), 'Open in Google Maps') + '</p>' + (d.stops.length > 1 ? '<p class="links">' + (n ? '<button type="button" class="pl-link" data-move="-1"' + at + '>Go here earlier</button>' : '') + (n < d.stops.length - 1 ? '<button type="button" class="pl-link" data-move="1"' + at + '>Go here later</button>' : '') + '</p>' : '') + ad('tours', cur), f: '<button type="button" class="btn btn-sm btn-outline" data-swap="' + cur + '"' + at + ' aria-label="Swap ' + name + ' for another place">Swap</button><button type="button" class="pl-link warn-link" data-del="' + cur + '"' + at + ' aria-label="Remove ' + name + '">Remove</button>' };
    },
    add() {
      const d = days[cur], from = d.stops.length ? facts[d.stops[d.stops.length - 1]] : endAt(cur), list = C.alternatives({ stops: d.stops, end: endAt(cur).node }, days.map(x => ({ stops: x.stops })), wish(), facts, 10);
      return { t: 'Add to day ' + (cur + 1), h: '<p class="lead">Closest good fits for this day.</p><ul class="mini">' + list.map(id => { const p = byPlace[id], l = C.leg(from, facts[id]); return mini('data-add="' + id + '"', img(p.p, 144, 116, '', 'pin'), p.t, p.c + ', ' + (l.walk ? 'a short walk' : C.mins(l.min) + ' by car')); }).join('') + '</ul>' };
    },
    walk(id) {
      const g = rowsOf(days[cur]).find(x => x.k === 'walk' && x.stops.some(s => s.id === id)); if (!g) return SHEETS.place(id);
      return { t: g.stops.length + ' sights on foot', h: '<p class="lead">Start at ' + clock(g.at) + '. About ' + sh(g.mins) + ' in all, never more than a few streets between them.</p><ul class="mini">' + g.stops.map(s => { const p = byPlace[s.id]; return mini('data-push="place:' + s.id + '"', img(p.p, 144, 116, '', 'pin'), p.t, clock(s.at) + ', ' + dur(s.hours * 60)); }).join('') + '</ul>' };
    },
    meal(key) {
      const x = days[cur].items.find(i => i.k === 'meal' && i.key === key), p = x && x.pick; if (!p) return null; const alt = x.list.filter(a => a !== p).slice(0, 6), line = (a, b) => b ? '<div><dt>' + a + '</dt><dd>' + esc(b) + '</dd></div>' : '';
      return { t: p.v.t, pic: p.v.p, h: '<p class="lead">' + esc(p.v.c) + ', ' + esc(p.v.n) + '</p><dl>' + line('Order', p.order && cap(p.order)) + line('Hours', hrs(p)) + line('Prices', p.price) + line('Note', p.note) + '</dl>' + (x.meal === 'd' && G.LOCAL[x.node] ? '<p class="sub">' + G.LOCAL[x.node] + '</p>' : '') + '<p class="links">' + ext(p.v.u, 'See menu and details') + ext(find(p.v.t), 'Open in Google Maps') + '</p>' + (alt.length ? '<h3>Eat somewhere else</h3><ul class="mini">' + alt.map(a => mini('data-eat="' + x.key + '" data-id="' + a.v.id + '"', img(a.v.p, 144, 116), a.v.t, a.v.c)).join('') + '</ul>' : ''), f: x.meal === 'd' ? '<button type="button" class="btn btn-sm btn-outline" data-in="' + cur + '">Eat at the hotel instead</button>' : '' };
    },
    eve() {
      const x = days[cur].items.find(i => i.k === 'eve'); if (!x) return null; const e = x.e, alt = x.list.filter(a => a !== e);
      return { t: x.stay ? 'Stay for the music' : e.title, pic: e.photo, h: '<p class="lead">Around ' + clock(x.at) + '</p><p>' + esc(e.text) + '</p><p class="links">' + ext(e.href, e.event ? 'See tickets' : 'Read more') + '</p>' + (alt.length ? '<h3>Do something else</h3><ul class="mini">' + alt.map(a => mini('data-eve="' + cur + '" data-id="' + a.id + '"', img(a.photo, 144, 116, '', 'moon'), a.title, a.event ? 'Tonight only' : G.MOODS[a.mood])).join('') + '</ul>' : '') };
    },
    around() {
      return { t: 'Compare rides', h: '<p class="lead">The whole trip for ' + people() + '.</p><div role="radiogroup" aria-label="How you want to travel" class="ways">' + Object.keys(RIDE).map(k => { const s = q.ride === k ? totals.mine : totals[k]; return pick('data-mode="' + k + '"', q.ride === k, ico(RI[k]), k === 'car' ? NAMES.car : RIDE[k][0], k === 'car' && q.own ? 'Fuel and parking' : RIDE[k][1], (k === 'car' && q.own ? '' : '<b>' + money(s) + '</b>') + '<span>' + sh(s.min) + ' on the way</span>'); }).join('') + '</div><label class="switch"><input type="checkbox" id="pl-own"' + (q.own ? ' checked' : '') + '><span></span>We already have a car</label><p class="sub">You can still change any single ride. ~ means an estimate. Taxi sums follow the meter rates reported in March 2026, bus fares are the regulated ones, checked ' + F.checked + '. Rental prices are for a small car.</p>' + ad(q.ride, cur, q.ride === 'vip') };
    },
    prefs() {
      return { t: 'Food, evenings and pace', h: '<fieldset><legend>Hungry for</legend>' + chips('crave', 'checkbox', Object.entries(G.CRAVE), k => q.crave.includes(k), CI) + '</fieldset><fieldset><legend>After dinner</legend>' + chips('mood', 'radio', Object.entries(G.MOODS), k => q.mood === k, MI) + '</fieldset><fieldset><legend>Your hotel includes</legend>' + chips('board', 'radio', [['ai', 'All meals'], ['bb', 'Breakfast'], ['none', 'No meals']], k => q.board === k) + '</fieldset><fieldset><legend>Pace</legend>' + chips('pace', 'radio', [['easy', 'Easy'], ['steady', 'Steady'], ['full', 'See it all']], k => q.pace === k) + '</fieldset><fieldset><legend>How many of you</legend><div class="two"><div class="f"><label class="f-l" for="pl-adults">Adults</label><select id="pl-adults">' + opts(1, 12, q.adults) + '</select></div><div class="f"><label class="f-l" for="pl-kids">Children</label><select id="pl-kids">' + opts(0, 8, q.kids) + '</select></div></div></fieldset>', f: '<button type="button" class="btn btn-orange" data-done>Show my plan</button>' };
    },
    copy() { return { t: 'Copy your plan', h: '<p class="lead">Your browser blocked copying. Select the text and copy it.</p><textarea id="pl-txt" aria-label="Your plan as text" readonly>' + esc(asText()) + '</textarea>' }; }
  };
  function paint() {
    const [k, ...r] = stack[stack.length - 1].split(':'), v = SHEETS[k](r.join(':')); if (!v) return stack.length > 1 ? back() : shut();
    const body = $('#pl-sbody'), y = body.scrollTop; $('#pl-stitle').textContent = v.t; $('#pl-sback').hidden = stack.length < 2; body.innerHTML = (v.pic ? '<div class="pic">' + K.img(v.pic, 960, 540, v.t) + '</div>' : '') + v.h; $('#pl-sfoot').innerHTML = v.f || ''; $('#pl-sfoot').hidden = !v.f; body.scrollTop = y;
  }
  const wish = () => ({ month: month0(), who: q.kids ? 'family' : 'couple', likes: q.likes, car: true, avoid: q.avoid });
  function asText() {
    return $('#pl-ttl').textContent + '\n' + days.map(d => '\n*' + short(d.date) + ': ' + d.title + '*\n' + d.items.map(x => clock(x.at) + ' ' + (x.k === 'ride' ? '→ ' + x.to + ' (' + sh(x.o.min) + ' ' + by(x) + (x.o.id === 'walk' ? '' : ', ' + price(x, x.o, d)) + ')' : x.k === 'stop' ? byPlace[x.id].t : x.k === 'meal' ? (x.pick ? x.pick.v.t + (x.pick.order ? ': ' + x.pick.order : '') : 'Lunch on the way') : x.k === 'eve' ? x.e.title : x.k === 'land' ? 'Land' : x.k === 'rent' ? 'Pick up the rental car' : x.text)).join('\n')).join('\n') + '\n\n' + location.origin + link();
  }

  // ---- the page address ----------------------------------------------------
  // Old links (days, base, month, who, likes, pace, car, date, p) still open. New keys only add detail.
  function link() {
    const h = hotel(), u = ['days=' + q.days, 'base=' + (h.trip || h.b)], add = (k, v) => { if (v || v === 0) u.push(k + '=' + v); }, map = o => Object.entries(o).map(x => x.join('_')).join('~');
    if (!h.area) add('hotel', h.id); add('date', q.date); add('adults', q.adults); add('kids', q.kids || ''); if (q.ride !== 'smart') add('ride', q.ride); if (q.own) add('own', 1); if (q.board !== (h.ai ? 'ai' : 'bb')) add('board', q.board); if (q.pace !== 'steady') add('pace', q.pace);
    add('likes', q.likes.join('.')); add('crave', q.crave.join('.')); if (q.mood !== 'stroll') add('mood', q.mood); if (q.air !== 'none') { add('air', q.air); add('land', q.land.replace(':', '')); }
    add('r', map(ed.ride)); add('eat', map(ed.eat)); add('eve', map(ed.eve)); add('out', map(Object.fromEntries(Object.entries(ed.out).map(x => [x[0], x[1] ? 1 : 0])))); add('rain', Object.keys(ed.rain).join('.'));
    return '/trip-planner/?' + u.join('&') + '&p=' + days.map(d => d.dry.join('.')).join('~');
  }
  const num = (v, a, b) => /^\d{1,2}$/.test(v || '') && Number(v) >= a && Number(v) <= b ? Number(v) : null, list = (v, ok) => String(v || '').split('.').filter(x => ok[x]);
  const WHO = { couple: [2, 0], family: [2, 2], friends: [4, 0], solo: [1, 0] };
  const dateIn = m => { const now = new Date(); if (m === soon.getMonth() + 1) return iso(soon); const x = new Date(Date.UTC(now.getFullYear(), m - 1, 10)); if (x < now) x.setUTCFullYear(x.getUTCFullYear() + 1); return x.toISOString().slice(0, 10); };
  function fromLink() {
    const f = C.fromQuery(location.search), g = new URLSearchParams(location.search), o = f.q, pairs = (k, re, fn) => (g.get(k) || '').split('~').forEach(x => { const m = re.exec(x); if (m) fn(m[1], m[2]); }); if (!f.has) return f;
    q.hotel = byHotel[g.get('hotel')] && !byHotel[g.get('hotel')].area ? g.get('hotel') : o.base ? (C.ROADTRIPS[o.base] ? 'r-' : 'a-') + o.base : 'a-city'; q.board = hotel().ai ? 'ai' : 'bb';
    if (o.days) q.days = o.days; if (f.stops) q.days = f.stops.length; if (o.date && !isNaN(new Date(o.date + 'T12:00:00Z')) && o.date >= iso(new Date())) q.date = o.date; else if (o.month) q.date = dateIn(o.month);
    if (o.who) [q.adults, q.kids] = WHO[o.who]; q.adults = num(g.get('adults'), 1, 12) || q.adults; q.kids = num(g.get('kids'), 1, 8) || (g.get('adults') ? 0 : q.kids); if (o.likes) q.likes = o.likes; if (o.pace) q.pace = o.pace;
    q.ride = RIDE[g.get('ride')] ? g.get('ride') : hotel().trip ? 'car' : o.car === false ? 'local' : 'smart'; q.own = g.get('own') === '1'; if (/^(ai|bb|none)$/.test(g.get('board') || '')) q.board = g.get('board'); if (g.get('crave')) q.crave = list(g.get('crave'), G.CRAVE); if (G.MOODS[g.get('mood')]) q.mood = g.get('mood');
    q.air = /^(AYT|GZP)$/.test(g.get('air') || '') ? g.get('air') : 'none'; if (/^([01]\d|2[0-3])[0-5]\d$/.test(g.get('land') || '')) q.land = g.get('land').replace(/^(..)/, '$1:');
    if (f.stops) f.stops.forEach((s, i) => { ed.stops[i] = s.filter(id => facts[id]); });
    pairs('r', /^(\d\.\d{1,2})_(local|taxi|vip|car)$/, (k, v) => { ed.ride[k] = v; }); pairs('eat', /^(\d[bld])_([a-z0-9-]+)$/, (k, v) => { ed.eat[k] = v; }); pairs('eve', /^(\d)_([a-z0-9-]+)$/, (k, v) => { ed.eve[k] = v; }); pairs('out', /^(\d)_([01])$/, (k, v) => { ed.out[k] = v === '1'; });
    (g.get('rain') || '').split('.').filter(x => /^[0-6]$/.test(x) && Number(x) < q.days).forEach(x => { ed.rain[x] = rainy(Number(x), new Set(Object.values(ed.stops).flat())); });
    return f;
  }

  // ---- clicks ------------------------------------------------------------
  const goDay = i => { cur = i; draw(); }, changed = () => { ed = fresh(); draw(); };
  const edit = (i, stops) => { if (ed.rain[i]) ed.rain[i] = stops; else { days.forEach(d => { if (!ed.stops[d.i]) ed.stops[d.i] = d.dry; }); ed.stops[i] = stops; } };
  root.addEventListener('click', e => {
    if (e.target === sheet) return shut(); const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if (Object.keys(s).length) live = true;
    if (s.open) return open(s.open); if (s.push) return push(s.push); if (b.id === 'pl-sback') return back(); if ('close' in s) return shut(); if ('done' in s) { shut(); return setTimeout(show, calm() ? 0 : 170); }
    if (s.day) { goDay(Number(s.day)); $('#pl-tab' + cur).focus({ preventScroll: true }); return; }
    if (s.next) { goDay(Number(s.next)); $('#pl-tab' + cur).focus({ preventScroll: true }); $('#pl-tabs').scrollIntoView({ block: 'start' }); return; }
    if (s.mode) { q.ride = s.mode; touch('ride'); ed.ride = {}; keepStops(); draw(); if (b.closest('#pl-notes')) $('#pl-ttl').focus({ preventScroll: true }); else refocus('[data-mode="' + s.mode + '"]'); return K.toast(cap(s.mode === 'car' ? NAMES.car : RIDE[s.mode][0]) + ' for the whole trip'); }
    if (s.ride) { const inList = !sheet.open; ed.ride[s.ride] = s.id; draw(); const n = (inList ? $('#pl-list') : sheet).querySelector('[data-ride="' + s.ride + '"][data-id="' + s.id + '"]'); if (n) n.focus({ preventScroll: true }); return; }
    if (s.eat || s.eve) { if (s.eat) ed.eat[s.eat] = s.id; else ed.eve[s.eve] = s.id; draw(); $('#pl-sbody').scrollTop = 0; $('#pl-stitle').focus(); return; }
    if (s.out) { ed.out[s.out] = true; draw(); $('#pl-ttl').focus({ preventScroll: true }); return K.toast('Dinner out is in the plan'); } if (s.in) { ed.out[s.in] = false; shut(); draw(); return K.toast('Dinner is at the hotel'); }
    if (s.rain) { const i = Number(s.rain); if (ed.rain[i]) delete ed.rain[i]; else ed.rain[i] = rainy(i, new Set(days.flatMap(d => d.stops))); draw(); $('[data-rain]').focus({ preventScroll: true }); return K.toast(ed.rain[i] ? 'Indoor places only' : 'Back to the first plan'); }
    if (s.add) { edit(cur, hotel().trip ? days[cur].stops.concat(s.add) : tidy(days[cur].stops.concat(s.add), cur)); shut(); draw(); return K.toast(byPlace[s.add].t + ' is in'); }
    if (s.move) { const l = days[cur].stops.slice(), at = l.indexOf(s.id); l.splice(at + Number(s.move), 0, l.splice(at, 1)[0]); edit(cur, l); draw(); $('#pl-stitle').focus(); return K.toast('Moved'); }
    if (s.swap || s.del) {
      const i = Number(s.swap || s.del), l = days[i].stops.slice(), at = l.indexOf(s.id); let to = null;
      if (s.del) l.splice(at, 1); else { q.avoid = q.avoid.concat(s.id); to = C.alternatives({ stops: l, end: endAt(i).node }, days.map(x => ({ stops: x.stops })), wish(), facts, 1)[0]; if (!to) return K.toast('Nothing else fits near here'); l[at] = to; }
      edit(i, l); shut(); draw(); return K.toast(to ? byPlace[to].t + ' is in' : byPlace[s.id].t + ' is out');
    }
    if (s.step) { q.days = Math.max(1, Math.min(7, q.days + Number(s.step))); touch('days'); return changed(); }
    if (s.say) { $('#wish').value = s.say; return build(); }
    if (s.plan === 'share') return K.share(location.origin + link(), 'Our Antalya plan');
    if (s.plan === 'print') { printAll(); return window.print(); }
    if (s.plan === 'again') { q.avoid = q.avoid.concat(days.flatMap(d => d.stops.filter(id => !facts[id].tags.includes('top')))).slice(-40); ed = fresh(); draw(); $('#pl-ttl').focus({ preventScroll: true }); return K.toast('Other places, same trip'); }
    if (s.plan === 'copy') { try { navigator.clipboard.writeText(asText()).then(() => K.toast('Plan copied. Paste it in WhatsApp.'), () => open('copy:')); } catch (x) { open('copy:'); } }
  });
  // A plan someone opened or edited keeps its stops when only the ride changes.
  function keepStops() { if (Object.keys(ed.stops).length) days.forEach(d => { if (!ed.stops[d.i]) ed.stops[d.i] = d.dry; }); }
  const refocus = sel => { const n = sheet.querySelector(sel); if (n) n.focus({ preventScroll: true }); };
  sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  $('#pl-tabs').addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); goDay((cur + k + days.length) % days.length); $('#pl-tab' + cur).focus({ preventScroll: true }); });
  sheet.addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowUp: -1 }[e.key], r = e.target.closest('[role=radio]'); if (!k || !r) return; e.preventDefault(); const l = [...r.parentNode.querySelectorAll('[role=radio]')]; l[(l.indexOf(r) + k + l.length) % l.length].focus(); });
  sheet.addEventListener('change', e => {
    const n = e.target.name, id = e.target.id; live = true; if (id === 'pl-own') { q.own = e.target.checked; if (q.own) q.ride = 'car'; touch('own', 'ride'); ed.ride = {}; keepStops(); draw(); return $('#pl-own').focus({ preventScroll: true }); }
    if (['mood', 'board', 'pace'].includes(n)) q[n] = e.target.value; else if (n === 'crave') q.crave = [...sheet.querySelectorAll('[name=crave]:checked')].map(x => x.value); else if (id === 'pl-adults' || id === 'pl-kids') q[id.slice(3)] = Number(e.target.value); else return;
    touch(id ? id.slice(3) : n); const v = e.target.value; changed(); const f = id ? $('#' + id) : sheet.querySelector('[name=' + n + '][value="' + v + '"]'); if (f) f.focus({ preventScroll: true });
  });
  const printAll = () => { $('#pl-print').innerHTML = '<h1>' + esc($('#pl-ttl').textContent) + '</h1><p>' + $('#pl-meta').textContent + '</p>' + days.map(d => '<section style="--day:' + DAY[d.i] + '">' + dayHead(d) + '<ul>' + d.items.filter(x => x.text !== 'Good night.').map(x => '<li><b>' + clock(x.at) + '</b> ' + esc(x.k === 'ride' ? 'To ' + x.to + ', ' + sh(x.o.min) + ' ' + by(x) + (x.o.id === 'walk' ? '' : ', ' + price(x, x.o, d)) : x.k === 'stop' ? byPlace[x.id].t + (x.note ? '. ' + x.note : '') : x.k === 'meal' ? (x.pick ? x.pick.v.t + (x.pick.order ? '. Order ' + x.pick.order : '') : 'Lunch on the way') : x.k === 'eve' ? x.e.title : x.k === 'land' ? 'Land at ' + airport().name : x.k === 'rent' ? 'Pick up the rental car' : x.text) + '</li>').join('') + '</ul></section>').join(''); };
  window.addEventListener('beforeprint', printAll);

  // ---- what you typed ----------------------------------------------------
  const words = s => C.fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const DULL = /^(hotel|hotels|resort|spa|antalya|the|and|by|a|collection|beach|club|side|belek|kemer|lara|alanya|kas|kalkan|konyaalti|premium|luxury|deluxe|all|inclusive|boutique|bay|port|star|city|garden|palace|golf|park|nature|family|sea|sun|sunny|marina|grand|royal|paradise|adventure|world|island|harbour|music|garden|green|blue|gold|queen|king|princess|village|town|old|life|dream|joy|beach|bistro|suite|suites|house|residence|life|holiday|express|centre|center|airport)$/;
  let access = false;
  function read(text) {
    const p = C.parse(text, D.places), t = ' ' + words(text) + ' ', got = []; let m; access = / (wheelchair|wheelchairs|step free|no stairs|no steps|disabled|mobility) /.test(t);
    if (!p.days && / week (at|in|from|near|with|around) /.test(t)) p.days = 7; if (!p.base && (m = t.match(/ (kaleici|old town|city centre|konyaalti|lara|kundu|belek|alanya|kemer|cirali|olympos|kas|kalkan) /) || t.match(/ (?:in|at|from|near) (side|antalya) /))) p.base = { kaleici: 'city', 'old town': 'city', 'city centre': 'city', antalya: 'city', kundu: 'lara', olympos: 'cirali' }[m[1]] || m[1];
    if (p.days) { q.days = p.days; got.push(p.days + (p.days > 1 ? ' days' : ' day')); }
    const named = D.hotels.map(h => { const all = words(h.t).split(' '), key = all.filter(w => !DULL.test(w)); return { h, n: all.filter(w => t.includes(' ' + w + ' ')).length, ok: key.length && key.every(w => t.includes(' ' + w + ' ')) && (key.length > 1 || key[0].length > 4 || t.includes(' ' + all.join(' ') + ' ')) }; }).filter(x => x.ok).sort((a, b) => b.n - a.n)[0];
    if (named && !C.ROADTRIPS[p.base]) { sleep(named.h.id); got.push('staying at ' + named.h.t); } else if (p.base) { const trip = C.ROADTRIPS[p.base]; sleep((trip ? 'r-' : 'a-') + p.base); got.push(trip ? 'a ' + trip.label.toLowerCase().split(':')[0] : 'staying in ' + hotel().t); }
    if ((m = t.match(/ (\d{1,2}) (adults|people|friends|of us) /))) { q.adults = Math.max(1, Math.min(12, Number(m[1]))); q.kids = p.who === 'family' ? 2 : 0; got.push(people()); } else if (p.who) { [q.adults, q.kids] = WHO[p.who]; if ((m = t.match(/ (one|1|two|2|three|3|four|4) (kid|kids|child|children|kindern) /))) q.kids = { one: 1, two: 2, three: 3, four: 4 }[m[1]] || Number(m[1]); got.push(people()); }
    if (p.month) { const nm = C.MONTHS[p.month - 1].slice(0, 3).toLowerCase(), dd = t.match(new RegExp(' (\\d{1,2})(?:st|nd|rd|th)? ' + nm)) || t.match(new RegExp(' ' + nm + '[a-z]* (\\d{1,2})(?:st|nd|rd|th)? (?!day|night)')), now = new Date(), x = new Date(Date.UTC(now.getFullYear(), p.month - 1, dd ? Math.min(28, Number(dd[1])) : 10)); if (x < now) x.setUTCFullYear(x.getUTCFullYear() + 1); q.date = x.toISOString().slice(0, 10); if (!dd) q.date = dateIn(p.month); got.push(dd ? short(x) : C.MONTHS[p.month - 1]); }
    if ((m = String(text).match(/\b(?:land|arriv|touch ?down|flight|fly|flying)\w*[^.\d]{0,28}?\b(midnight|noon|\d{1,2}[:.]\d{2}(?:\s?[ap]m)?|\d{1,2}\s?[ap]m)\b/i))) { const s = m[1].toLowerCase(), n = s.match(/^(\d{1,2})(?:[:.](\d{2}))?\s?([ap])?/); let hh = n ? Number(n[1]) : 0; if (n && n[3] === 'p' && hh < 12) hh += 12; if (n && n[3] === 'a' && hh === 12) hh = 0; const v = s === 'midnight' ? '23:55' : s === 'noon' ? '12:00' : hh < 24 && Number(n[2] || 0) < 60 ? String(hh).padStart(2, '0') + ':' + (n[2] || '00') : ''; if (v) { q.land = v; if (q.air === 'none') q.air = 'AYT'; got.push('landing at ' + v); } } else if (/ (already here|already in antalya|we are here) /.test(t)) { q.air = 'none'; got.push('already here'); } else if (q.days === 1) q.air = 'none';
    if (/ gazipasa /.test(t)) { q.air = 'GZP'; got.push('landing at Gazipaşa'); }
    const ride = / (vip|driver|chauffeur|private transfer) /.test(t) ? 'vip' : / (taxi|taxis) /.test(t) ? 'taxi' : / (bus|buses|dolmus|minibus|tram|public transport) /.test(t) ? 'local' : p.car === true || / own car /.test(t) ? 'car' : p.car === false ? 'local' : ''; if (ride) { q.ride = ride; q.own = / (own car|my car|our car) /.test(t); got.push(q.own ? 'your own car' : RIDE[ride][0].toLowerCase().replace('vip', 'VIP')); }
    const FOOD = { fish: /fish|seafood|meze/, grill: /kebab|kebap|grill|meat|steak/, local: /local food|home cooking|lokanta|turkish food/, breakfast: /turkish breakfast|big breakfast/, vegan: /vegan|vegetarian|veggie/, italian: /pizza|pasta|italian/, asia: /sushi|asian/, fine: /fine dining|special dinner|romantic dinner|michelin/ }, food = Object.keys(FOOD).filter(k => FOOD[k].test(t)); if (food.length) { q.crave = food; got.push(food.map(k => G.CRAVE[k].replace(/^(?!Turkish)./, c => c.toLowerCase())).join(', ')); }
    const n = t.replace(/ beach clubs? /g, ' '), mood = / (live music|jazz|music|nightlife|nightclub|nightclubs|clubbing|clubs|party|bars) /.test(n) ? 'music' : / (concert|show|theatre tickets|opera|ballet) /.test(t) ? 'show' : / (early night|quiet evenings|quiet nights) /.test(t) ? 'quiet' : ''; if (mood) { q.mood = mood; got.push(G.MOODS[mood].toLowerCase() + ' at night'); }
    if (p.likes) { q.likes = p.likes; got.push(p.likes.map(l => String(C.INTERESTS[l].label || C.INTERESTS[l]).toLowerCase()).join(', ')); } if (/ all inclusive /.test(t)) { q.board = 'ai'; got.push('all-inclusive'); } else if (/ (b b|bed and breakfast|breakfast only|breakfast included) /.test(t)) q.board = 'bb'; if (p.pace) { q.pace = p.pace; got.push(p.pace === 'easy' ? 'an easy pace' : 'full days'); }
    q.must = p.must || []; q.must.filter(id => byPlace[id] && id !== 'kaleici-old-town').forEach(id => got.push(byPlace[id].t)); return got;
  }
  function show() { draw(); $('#pl-ttl').focus({ preventScroll: true }); ($('#pl-said').hidden ? $('#pl-board') : $('#pl-said')).scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }
  function local(text) {
    q = base(); ed = fresh(); cur = 0; const got = read(text);
    said((got.length ? 'I read that as <strong>' + esc(got.join(', ')) + '</strong>. Change anything here.' : 'I couldn’t pick out days, a hotel or an area, so this plan uses the settings here.') + (access ? ' <span>This plan can’t promise step-free routes. Our <a href="/accessible-antalya/">accessible Antalya guide</a> lists the places we have checked.</span>' : '')); err(''); box.value = hotel().t;
  }
  // The AI route, used only when the switch in _data/features.js is on. Any trouble falls back to local().
  function ask(text) {
    const btn = root.querySelector('.pl-go'), ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000), h = hotel(); btn.disabled = true; btn.classList.add('is-busy'); said('Writing your plan from our guide…');
    return fetch('/api/trip-plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ text, settings: { days: q.days, base: h.trip || h.b, month: month0(), who: who(), likes: q.likes, pace: q.pace, car: q.ride !== 'local', date: q.date }, current: Object.keys(ed.stops).length ? days.map(d => d.dry) : null }) })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(a => {
        q = base(); ed = fresh(); cur = 0; read(text); if (a.base) sleep((C.ROADTRIPS[a.base] ? 'r-' : 'a-') + a.base); q.days = a.days.length; q.air = 'none'; if (a.month) q.date = dateIn(a.month); if (a.who) [q.adults, q.kids] = WHO[a.who]; if (a.pace) q.pace = a.pace; a.days.forEach((d, i) => { ed.stops[i] = d.stops.filter(id => facts[id]); });
        said(esc(a.reply) + ' <small>Written by AI from our own guide pages. Check hours before you go.</small>');
      }).catch(() => local(text)).then(() => { clearTimeout(timer); btn.disabled = false; btn.classList.remove('is-busy'); });
  }
  function build() {
    const text = $('#wish').value.trim(); live = true;
    if (text && aiOn) return ask(text).then(show);
    if (text) local(text); else { said(''); if (!settle()) { box.focus(); return; } ed = fresh(); }
    show();
  }

  // ---- settings under the photo ------------------------------------------
  const box = $('#pl-hotel'), menu = $('#pl-hotels'), AREA = Object.fromEntries(AREAS.map(a => [a.b, a.b === 'city' ? 'Antalya city' : a.t])); let hi = -1;
  const sleep = id => { const h = byHotel[id]; if (!h) return; if (q.hotel !== id) { ed = fresh(); q.board = h.ai ? 'ai' : 'bb'; if (h.trip && q.ride === 'smart') q.ride = 'car'; } q.hotel = id; };
  function form() {
    if (document.activeElement !== box) { box.value = hotel().t; err(''); } $('#pl-date').value = q.date; $('#pl-days').textContent = q.days; $('#pl-air').value = q.air; $('#pl-land').value = q.land; $('#pl-land-f').hidden = q.air === 'none';
    $('[name=who][value=' + who() + ']').checked = true; $('[name=ride][value=' + q.ride + ']').checked = true; root.querySelectorAll('.pl-set [name=likes]').forEach(c => { c.checked = q.likes.includes(c.value); });
    $('#pl-pref-now').textContent = [q.board === 'ai' ? 'All meals at the hotel' : q.board === 'bb' ? 'Breakfast at the hotel' : 'No hotel meals'].concat(q.crave.slice(0, 2).map(c => G.CRAVE[c].replace(/^(?!Turkish)./, x => x.toLowerCase()))).concat(people()).join(', ');
  }
  const close = () => { menu.hidden = true; box.setAttribute('aria-expanded', 'false'); hi = -1; box.removeAttribute('aria-activedescendant'); };
  function err(t) { const e = $('#pl-hotel-err'); e.textContent = t; e.hidden = !t; if (t) box.setAttribute('aria-invalid', 'true'); else box.removeAttribute('aria-invalid'); }
  const choose1 = id => { live = true; sleep(id); touch('hotel', 'board'); box.value = hotel().t; err(''); close(); draw(); };
  // Typed text either names one place or gets a message. It never falls back to the previous one unseen.
  const settle = () => { const s = C.fold(box.value).trim(); if (s === C.fold(hotel().t)) { err(''); return true; } const m = s ? D.hotels.filter(h => C.fold(h.t).includes(s)) : [], a = AREAS.concat(TRIPS).find(x => C.fold(x.t) === s || (!x.trip && x.b === s)), one = a || m.find(h => C.fold(h.t) === s) || (m.length === 1 && m[0]); if (one) { choose1(one.id); return true; } err(!s ? 'Add your hotel or area so we know where each day starts.' : m.length || AREAS.some(x => C.fold(x.t).includes(s)) ? 'Pick one from the list.' : 'We don’t list that hotel yet. Pick its area instead, like Side or Belek.'); return false; };
  const look = () => {
    err(''); const s = C.fold(box.value).trim(), a = AREAS.concat(TRIPS).filter(x => !s || C.fold(x.t).includes(s)), h = s ? D.hotels.filter(x => (C.fold(x.t) + ' ' + C.fold(AREA[x.b])).includes(s)).sort((x, y) => C.fold(y.t).startsWith(s) - C.fold(x.t).startsWith(s)).slice(0, 8 - Math.min(3, a.length)) : [], r = (s ? a.slice(0, 3) : a).concat(h);
    menu.innerHTML = r.length ? r.map((x, i) => '<li role="option" id="pl-ho' + i + '" data-id="' + x.id + '"><span>' + esc(x.t) + '</span> <small>' + (x.trip ? 'New beds on the way' : x.area ? 'Area' : esc(AREA[x.b])) + '</small></li>').join('') : '<li class="none">We don’t list that hotel yet. Pick its area instead, like Side or Belek.</li>'; menu.hidden = false; box.setAttribute('aria-expanded', 'true'); hi = -1;
  };
  box.addEventListener('focus', () => box.select()); box.addEventListener('input', look); box.addEventListener('click', () => { if (menu.hidden) { const v = box.value; box.value = ''; look(); box.value = v; box.select(); } });
  box.addEventListener('keydown', e => { const li = [...menu.querySelectorAll('[data-id]')]; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (menu.hidden) return look(); if (!li.length) return; hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + li.length) % li.length; li.forEach((x, i) => { x.classList.toggle('on', i === hi); x.setAttribute('aria-selected', i === hi); }); li[hi].scrollIntoView({ block: 'nearest' }); box.setAttribute('aria-activedescendant', li[hi].id); } else if (e.key === 'Enter') { e.preventDefault(); if (!menu.hidden && li.length) choose1(li[Math.max(0, hi)].dataset.id); else settle(); } else if (e.key === 'Escape') { close(); box.value = hotel().t; err(''); } });
  menu.addEventListener('pointerdown', e => { const li = e.target.closest('[data-id]'); if (li) { e.preventDefault(); choose1(li.dataset.id); } }); box.addEventListener('blur', () => setTimeout(() => { if (document.activeElement === box) return; close(); settle(); }, 120));
  $('#pl-form').addEventListener('change', e => {
    const x = e.target; if (x === box || x.id === 'wish') return; live = true;
    if (x.name === 'ride') { q.ride = x.value; touch('ride'); ed.ride = {}; keepStops(); return draw(); }
    if (x.id === 'pl-date') { if (!x.value) return; q.date = x.value; touch('date'); keepStops(); return draw(); }
    if (x.name === 'who') { [q.adults, q.kids] = WHO[x.value]; touch('adults', 'kids'); } else if (x.name === 'likes') { q.likes = [...root.querySelectorAll('.pl-set [name=likes]:checked')].map(c => c.value); touch('likes'); } else if (x.id === 'pl-air') { q.air = x.value; touch('air'); } else if (x.id === 'pl-land' && x.value) { q.land = x.value; touch('land'); } else return;
    changed();
  });
  $('#pl-form').addEventListener('submit', e => { e.preventDefault(); build(); });
  $('#wish').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); build(); } });

  // ---- start -------------------------------------------------------------
  const f = fromLink(), kept = /[?&]saved=1/.test(location.search) ? K.trip.list().filter(id => byPlace[id]) : []; live = f.has;
  if (kept.length) { q.must = kept; q.air = 'none'; q.days = Math.max(1, Math.min(7, Math.ceil(kept.length / 3))); live = true; said('Built around the <strong>' + kept.length + (kept.length === 1 ? ' place' : ' places') + '</strong> you saved on the map.'); }
  if (f.text && !f.stops) { $('#wish').value = f.text; if (aiOn) ask(f.text).then(draw); else { local(f.text); draw(); } } else draw();
  root.classList.add('is-ready');
  const mapEl = root.querySelector('.pl-map'); K.near(mapEl, () => { K.create(mapEl, { page: window.innerWidth <= 960 }).then(c => { ctx = c; layer = K.pins(ctx, 34); drawMap(); }, () => K.failed(mapEl)); });
  }
})();
