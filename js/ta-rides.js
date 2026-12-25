/* Travel Antalya: ways to get from A to B, on top of ta-core.js. Walk, bus or dolmuş, taxi,
   VIP driver and rental car, each with minutes and a price. Used by /trip-planner/ and
   /distances/ in the browser and by the tests in Node. All prices live in _data/fares.json. */
(function (root, f) { if (typeof module === 'object' && module.exports) { module.exports = f(require('./ta-core.js')); module.exports.use(require('../_data/fares.json')); } else root.TARides = f(root.TACore); })(typeof self !== 'undefined' ? self : this, function (core) {
  'use strict';
  var FARES = {}; // filled by use(): the browser gets it with the page's own data
  function use(f) {
    for (var k in f) FARES[k] = f[k];
    FARES.link = {}; Object.keys(f.link).forEach(function (k) { FARES.link[k.split('-').sort().join('-')] = f.link[k]; }); // either order in the file
  }
  var CENTRE = { city: 1, konyaalti: 1, lara: 1, airport: 1, aksu: 1, termessos: 1, karain: 1 };
  var HUB = { city: 'antalya', konyaalti: 'antalya', lara: 'antalya', airport: 'antalya', aksu: 'antalya', kadriye: 'serik', belek: 'serik', serik: 'serik', aspj: 'serik', side: 'manavgat', manavgat: 'manavgat', tasagil: 'manavgat', alanya: 'alanya', gazipasa: 'gazipasa', goynuk: 'kemer', kemer: 'kemer', phaselis: 'kemer', tekirova: 'kemer', olymposj: 'kumluca', cirali: 'kumluca', kumluca: 'kumluca', finike: 'finike', demre: 'demre', kas: 'kas', kaputas: 'kas', kalkan: 'kas', elmali: 'elmali' };
  var TOWN = { antalya: 'Antalya', serik: 'Serik', manavgat: 'Manavgat', alanya: 'Alanya', gazipasa: 'Gazipaşa', kemer: 'Kemer', kumluca: 'Kumluca', finike: 'Finike', demre: 'Demre', kas: 'Kaş', elmali: 'Elmalı' };
  // A short local hop between the district town and the resort: [fare known?, words]
  var FEED = { city: 0, konyaalti: 1, lara: 1, airport: 1, aksu: 1, side: 1, belek: 1, kadriye: 1, cirali: 1, kalkan: 1, kaputas: 1, tekirova: 1, goynuk: 0, phaselis: 0 };
  var CITYLINE = {
    'airport-city': [45, 'AntRay tram from the airport towards Fatih. Get off at İsmetpaşa, beside Hadrian’s Gate.'],
    'aksu-city': [40, 'AntRay tram towards Expo, off at an Aksu stop.'],
    'city-lara': [45, 'Bus KL08 follows Lara Caddesi. LC07A goes on to the Kundu hotels.'],
    'city-konyaalti': [25, 'Bus KL08 runs along Konyaaltı. The T3 tram ends at Müze, at the city end of the beach.'],
    'konyaalti-lara': [65, 'Bus KL08 crosses the whole city, from Sarısu to Güzeloba.'],
    'airport-konyaalti': [55, 'Bus 400 leaves from Terminal 2 for Konyaaltı.'],
    'airport-lara': [55, 'City bus with one change. The AntalyaKart app shows the next one.'],
    'aksu-lara': [55, 'City bus with one change. The AntalyaKart app shows the next one.'],
    'aksu-konyaalti': [70, 'AntRay tram into the centre, then bus KL08.'], 'airport-aksu': [35, 'AntRay tram, with a change at the Expo branch.']
  };
  var pair = function (a, b) { return a < b ? a + '-' + b : b + '-' + a; };
  var r10 = function (n) { return Math.round(n / 10) * 10; };

  function taxi(node, km, min, party) {
    var t = CENTRE[node] ? FARES.taxi.centre : FARES.taxi.outer, cabs = Math.ceil(party / 4), one = Math.max(t.min, t.open + t.km * km);
    return { id: 'taxi', name: 'Taxi', ok: true, min: min + 5, tl: r10(one) * cabs, cabs: cabs,
      how: (cabs > 1 ? cabs + ' cabs for ' + party + ' people. ' : '') + (km > 40 ? 'On a run this long, agree the price before you get in.' : 'Yellow cab with the meter on, or call one with Uber or BiTaksi.') };
  }
  function lastStretch(s) { // taxi from the bus stop to the gate
    if (s.km <= 2.4 || s.door) return null; var t = CENTRE[s.node] ? FARES.taxi.centre : FARES.taxi.outer; return { tl: r10(Math.max(t.min, t.open + t.km * s.km)), min: s.min + 5 };
  }
  function local(a, b, l, party, at) {
    var A = a.node, B = b.node, ha = HUB[A], hb = HUB[B], cityA = CENTRE[A] && ha, cityB = CENTRE[B] && hb, o = { id: 'local', name: 'Bus and dolmuş', ok: false }, late = at >= (cityA && cityB ? 23 * 60 : 21 * 60);
    if (!ha || !hb) { o.how = 'No bus or dolmuş goes there.'; return o; }
    if ((a.lane || b.lane) && !late) { var other = a.lane ? B : A, m = { lara: 30, city: 30, konyaalti: 50 }[other]; if (m) return Object.assign(o, { ok: true, min: m, pp: FARES.city.bank, tl: r10(FARES.city.bank * party), how: 'Bus KL08 runs the length of Lara Caddesi, and LC07A goes on to the Kundu hotels. Tap a bank card (₺' + FARES.city.bank + ') or an AntalyaKart (₺' + FARES.city.card + ').' }); }
    if (late) { o.how = cityA && cityB ? 'Late buses are rare, so don’t count on one.' : 'The last dolmuş has gone by now.'; return o; }
    var pp = 0, min = 0, how = '', guess = false, extra = 0;
    if (cityA && cityB) {
      if (A === B) { min = Math.round(l.min * 1.6 + 10); how = 'City bus. The AntalyaKart app shows the stop and the next bus.'; }
      else { var c = CITYLINE[pair(A, B)] || [l.min * 2, 'City bus with one change.']; min = c[0] + (a.km > 1.5 ? 10 : 0) + (b.km > 1.5 ? 10 : 0); how = c[1]; }
      pp = FARES.city.bank; if (A !== B && b.node === 'city' && b.km > 4) { pp += FARES.city.bank; min += 15; how += ' Change in the centre for a second bus.'; } if (B === 'aksu' && b.km > 1 && b.km <= 2.4) how += ' Walk or take a cab for the last ' + Math.round(b.km) + ' km.'; how += ' Tap a bank card (₺' + FARES.city.bank + ') or an AntalyaKart (₺' + FARES.city.card + ').';
      if (b.km > 2.4 && B === 'aksu') { extra = lastStretch(b); }
    } else if (ha === hb) {
      min = Math.round(l.min * 1.5 + 10); pp = ha === 'manavgat' ? FARES.sideHop : FARES.hop; guess = ha !== 'manavgat';
      how = ha === 'manavgat' ? 'Dolmuş every 10 to 30 minutes. Pay the driver in cash and call “İnecek var” to get off.' : 'Local dolmuş. Pay the driver in cash; the fare is on the board inside.';
      if (l.km > 25) guess = true;
      extra = lastStretch(b) && l.km > 6 ? lastStretch(b) : 0;
    } else {
      var f = FARES.link[pair(ha, hb)]; if (!f) { o.how = 'It takes several changes, so we wouldn’t.'; return o; }
      pp = f; min = Math.round(l.min * 1.3 + 15); how = 'Minibus ' + TOWN[ha] + ' to ' + TOWN[hb] + ', ₺' + f + ' each.';
      [A, B].forEach(function (n, i) { if (!FEED[n]) return; if (CENTRE[n]) { pp += FARES.city.bank; min += 25; how += i ? ' Then a city bus or tram from the Otogar.' : ' Get to the Otogar by tram or city bus first.'; } else { pp += FARES.sideHop; min += 20; if (n !== 'side') guess = true; how += i ? ' Then the local dolmuş to the door.' : ' Start with the local dolmuş into town.'; } });
      extra = lastStretch(b) || 0;
    }
    if (extra) { min += extra.min; how += ' Last ' + Math.round(b.km) + ' km by taxi, about ₺' + extra.tl + '.'; }
    o.ok = true; o.min = Math.round(min / 5) * 5; o.pp = pp; o.tl = r10(pp * party + (extra ? extra.tl * Math.ceil(party / 4) : 0)); o.how = how; o.guess = guess; return o;
  }
  // Every way to make one ride. at = minutes after midnight, party = people.
  function rides(a, b, party, at) {
    a = core.spot(a); b = core.spot(b); var l = link(a, b), out = [];
    if (l.km < 0.05) return { km: 0, options: [{ id: 'walk', name: 'Walk', ok: true, min: 5, tl: 0, how: 'It’s right there.' }], walk: true };
    if (l.walk || l.km <= 1.3) { var w = Math.max(5, Math.round(l.km * 14 / 5) * 5); return { km: l.km, walk: true, options: [{ id: 'walk', name: 'Walk', ok: true, min: w, tl: 0, how: l.km < 0.4 ? 'A couple of streets away.' : 'About ' + Math.round(l.km * 10) * 100 + ' metres.' }] }; }
    out.push(local(a, b, l, party, at)); out.push(taxi(a.node, l.km, l.min, party));
    out.push({ id: 'vip', name: 'VIP driver', ok: true, min: l.min, tl: null, eur: vipEur(a.node, b.node, l.km).map(function (n) { return n * vans(party); }), how: 'A pre-booked Mercedes Vito with a driver. One price for the car, up to 6 people.' + (vans(party) > 1 ? ' You need ' + vans(party) + ', and the price is for all of them.' : '') });
    out.push({ id: 'car', name: 'Rental car', ok: true, min: l.min + 5, tl: null, how: b.node === 'city' && b.km < 1 ? 'Cars can’t enter most of Kaleiçi. Park outside the walls and walk in.' : at > 19 * 60 ? 'If anyone is drinking, leave the car and take a taxi.' : 'Allow a few minutes to park.' });
    return { km: l.km, options: out };
  }
  // Restaurants on Lara Caddesi sit between the city and the Lara hotels.
  function link(a, b) {
    if (a.lane || b.lane) { var o = a.lane ? b : a; if (o.lane) return { km: 1, min: 0, walk: true }; if (o.node === 'lara') return { km: 9, min: 17 }; if (o.node === 'city' && o.km < 3) return { km: 5, min: 12 }; if (o.node === 'konyaalti') return { km: 13, min: 25 }; }
    return core.leg(a, b);
  }

  // Pre-booked car, euros per vehicle. Airport runs are published prices; the rest is our estimate from the same operators.
  var VIPTOWN = { kadriye: 'belek', goynuk: 'kemer', tekirova: 'kemer', phaselis: 'kemer' };
  function vipEur(a, b, km) {
    var town = a === 'airport' ? b : b === 'airport' ? a : '', v = town && FARES.vip[VIPTOWN[town] || town]; if (v) return v;
    return km <= 25 ? [35, 50] : km <= 45 ? [45, 60] : [Math.round(45 + Math.max(0, km - 60) * 0.6), Math.round(80 + Math.max(0, km - 60) * 0.6)];
  }
  // Small rental car for a number of days, euros, before fuel, extras and the deposit. month = 1 to 12.
  function rental(days, month, party) { var d = FARES.rental.perDay[(month || 1) - 1], n = days * cars(party || 1); return [d[0] * n, d[1] * n]; }
  function vans(party) { return Math.ceil(party / 6); }
  function cars(party) { return Math.ceil(party / 5); }

  // Paid link and sponsor for one kind of ride ('car', 'taxi', 'vip', or 'tours'). Empty unless _data/partners.js is filled in.
  // Always labelled, never mixed into the options above it.
  function adHtml(kind, o) {
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }, today = new Date().toISOString().slice(0, 10);
    var slot = kind === 'vip' ? (o.air ? 'transfer' : '') : kind, a = o.ads && o.ads[slot], out = '';
    (o.sponsors || []).filter(function (s) { return s.kind === kind && s.from <= today && s.to >= today && (s.areas.indexOf('all') > -1 || s.areas.indexOf(o.base) > -1); }).slice(0, 2).forEach(function (s) {
      out += '<aside class="ad" aria-label="Advertisement"><p class="ad-l">Ad · Reklam</p><p><strong>' + esc(s.name) + '</strong>' + (s.text ? ' ' + esc(s.text) : '') + '</p><p class="links">' + (s.phone ? '<a href="tel:' + esc(s.phone.replace(/[^+\d]/g, '')) + '" rel="sponsored">Call ' + esc(s.phone) + '</a>' : '') + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="sponsored noopener">Visit website</a>' : '') + '</p><p class="sub">Licence ' + esc(s.licence) + '</p></aside>';
    });
    if (a) out += '<aside class="ad" aria-label="Advertisement"><p class="ad-l">Ad link · Reklam</p><p class="links"><a href="' + esc(a.url) + '" target="_blank" rel="sponsored noopener">' + esc(a.text) + (a.name ? ' on ' + esc(a.name) : '') + '</a></p><p class="sub">We may earn a commission if you book. Your price stays the same.</p></aside>';
    return out;
  }

  // ---- Where people sleep --------------------------------------------------
  var BASE_OF = { kaleici: 'city', city: 'city', 'd-muratpasa': 'city', kepez: 'city', konyaalti: 'konyaalti', lara: 'lara', belek: 'belek', side: 'side', manavgat: 'side', alanya: 'alanya', kemer: 'kemer', kas: 'kas', kalkan: 'kalkan' };
  function hotelSpot(h) {
    var b = h.b, n = core.BASES[b][1], N = core.NODES[n], s = { node: n, km: 0, min: 0, lat: N[1], lng: N[2], name: h.t };
    if (/tekirova/.test(h.id)) s = core.spot('tekirova'); else if (/beldibi|sungate/.test(h.id)) s = core.spot('goynuk');
    else if (b === 'side') s = { node: 'side', km: 4, min: 10, lat: 36.786, lng: 31.352 };
    else if (b === 'alanya' && !/port|sunprime/.test(h.id)) s = { node: 'alanya', km: 4, min: 10, lat: 36.566, lng: 31.963 };
    else if (b === 'city' && h.a !== 'kaleici') s = { node: 'city', km: 3, min: 9, lat: 36.866, lng: 30.727 };
    s = Object.assign({}, s, { name: h.t, door: true }); return s;
  }
  var AREASPOT = { kaleici: ['city', 0.2, 1], city: ['city', 3, 8], 'd-muratpasa': ['city', 0.7, 3], kepez: ['city', 7, 16], konyaalti: ['konyaalti', 1, 4], belek: ['kadriye', 1, 3], side: ['side', 0, 0], manavgat: ['manavgat', 3, 8], alanya: ['alanya', 0.5, 3], kemer: ['kemer', 0.5, 3], cirali: ['cirali', 0.5, 2], kas: ['kas', 0.3, 1], kalkan: ['kalkan', 0.3, 1], dosemealti: ['termessos', 18, 20] };
  function venueSpot(v) {
    if (v.a === 'lara') return { node: 'city', km: 5, min: 12, lat: 36.857, lng: 30.745, lane: 1, name: v.t };
    var s = AREASPOT[v.a] || AREASPOT.city, N = core.NODES[s[0]]; return { node: s[0], km: s[1], min: s[2], lat: N[1] + 0.003, lng: N[2] + 0.003, name: v.t };
  }

  return { FARES: FARES, use: use, rides: rides, link: link, rental: rental, vans: vans, cars: cars, adHtml: adHtml, vipEur: vipEur, hotelSpot: hotelSpot, venueSpot: venueSpot, BASE_OF: BASE_OF, CENTRE: CENTRE };
});
