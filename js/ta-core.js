/* Travel Antalya planning core: road graph, place facts and the day planner.
   Runs in the browser and at build time (lib/explore.js), so the static tables
   and the interactive tools always agree. No network, no DOM. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TACore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---- Road graph -------------------------------------------------------
  // Kilometres follow published road distances: the Highways Directorate (KGM)
  // table (Antalya to Kemer 44, Kumluca 94, Finike 112, Demre 140, Kaş 187,
  // Kalkan 213, Alanya 138, İbradı 172), the airport, municipalities and
  // official site pages quoted in our guides. Minutes are our own estimate for
  // a car without heavy traffic, checked against published driving times.
  var NODES = {
    city: ['Antalya city & Kaleiçi', 36.8850, 30.7060], airport: ['Antalya Airport (AYT)', 36.9000, 30.8000],
    konyaalti: ['Konyaaltı', 36.8650, 30.6350], lara: ['Lara & Kundu', 36.8570, 30.8000],
    aksu: ['Aksu', 36.9430, 30.8480], kadriye: ['Kadriye', 36.8800, 31.0050], belek: ['Belek', 36.8620, 31.0560],
    serik: ['Serik', 36.9170, 31.1000], aspj: ['Aspendos turn-off', 36.9050, 31.1500], tasagil: ['Taşağıl turn-off', 36.8600, 31.2650],
    side: ['Side', 36.7670, 31.3890], manavgat: ['Manavgat', 36.7870, 31.4430], oluk: ['Köprülü Canyon', 37.1920, 31.1810],
    alanya: ['Alanya', 36.5440, 31.9990], gazipasa: ['Gazipaşa', 36.2700, 32.3160], ibradi: ['İbradı', 37.0970, 31.5970],
    goynuk: ['Göynük', 36.6710, 30.5530], kemer: ['Kemer', 36.5970, 30.5600], phaselis: ['Phaselis turn-off', 36.5300, 30.5360],
    tekirova: ['Tekirova', 36.5010, 30.5270], olymposj: ['Olympos & Çıralı turn-off', 36.4330, 30.4130], cirali: ['Çıralı & Olympos', 36.4085, 30.4780],
    kumluca: ['Kumluca', 36.3700, 30.2870], finike: ['Finike', 36.2970, 30.1460], demre: ['Demre', 36.2450, 29.9850],
    kas: ['Kaş', 36.2020, 29.6410], kaputas: ['Kaputaş', 36.2290, 29.4490], kalkan: ['Kalkan', 36.2650, 29.4140],
    ucagiz: ['Üçağız (Kekova)', 36.1970, 29.8450], elmali: ['Elmalı', 36.7380, 29.9180], termessos: ['Termessos', 36.9830, 30.4660], karain: ['Karain', 37.0780, 30.5710]
  };
  var EDGES = [
    ['city', 'konyaalti', 8, 15], ['city', 'lara', 15, 24], ['city', 'airport', 13, 25], ['lara', 'airport', 10, 15],
    ['airport', 'konyaalti', 25, 30], ['city', 'aksu', 17, 24], ['airport', 'aksu', 7, 10], ['lara', 'aksu', 14, 20],
    ['aksu', 'kadriye', 20, 18], ['kadriye', 'belek', 7, 9], ['belek', 'serik', 9, 13], ['aksu', 'serik', 23, 22],
    ['serik', 'aspj', 5, 5], ['aspj', 'tasagil', 10, 9], ['tasagil', 'side', 17, 18], ['tasagil', 'manavgat', 17, 17],
    ['side', 'manavgat', 7, 12], ['manavgat', 'alanya', 66, 60], ['alanya', 'gazipasa', 45, 45], ['tasagil', 'oluk', 43, 42],
    ['manavgat', 'ibradi', 100, 100], ['konyaalti', 'goynuk', 26, 25], ['goynuk', 'kemer', 10, 12], ['kemer', 'phaselis', 12, 14],
    ['phaselis', 'tekirova', 5, 6], ['tekirova', 'olymposj', 9, 10], ['olymposj', 'cirali', 8, 15], ['olymposj', 'kumluca', 24, 24],
    ['kumluca', 'finike', 18, 18], ['finike', 'demre', 28, 30], ['demre', 'kas', 47, 50], ['demre', 'ucagiz', 26, 40], ['kas', 'ucagiz', 36, 45], ['kas', 'kaputas', 20, 25],
    ['kaputas', 'kalkan', 7, 9], ['finike', 'elmali', 68, 75], ['city', 'elmali', 110, 115], ['city', 'termessos', 34, 45],
    ['city', 'karain', 30, 40], ['termessos', 'karain', 20, 25]
  ];
  var ADJ = {};
  EDGES.forEach(function (e) { (ADJ[e[0]] = ADJ[e[0]] || []).push([e[1], e[2], e[3]]); (ADJ[e[1]] = ADJ[e[1]] || []).push([e[0], e[2], e[3]]); });
  var cache = {};
  function from(a) {
    if (cache[a]) return cache[a];
    var dist = {}, km = {}, prev = {}, open = {}; dist[a] = 0; km[a] = 0; open[a] = 1;
    for (;;) {
      var u = null; for (var k in open) if (u === null || dist[k] < dist[u]) u = k;
      if (u === null) break; delete open[u];
      (ADJ[u] || []).forEach(function (n) { var d = dist[u] + n[2]; if (dist[n[0]] === undefined || d < dist[n[0]]) { dist[n[0]] = d; km[n[0]] = km[u] + n[1]; prev[n[0]] = u; open[n[0]] = 1; } });
    }
    return (cache[a] = { dist: dist, km: km, prev: prev });
  }
  // A "spot" is { node, km, min, lat, lng }: a node plus the last stretch to the door.
  function spot(x) { return typeof x === 'string' ? { node: x, km: 0, min: 0, lat: NODES[x][1], lng: NODES[x][2] } : x; }
  function leg(a, b) {
    a = spot(a); b = spot(b);
    if (a.id && a.id === b.id) return { km: 0, min: 0, path: [] };
    var r = from(a.node), same = a.node === b.node, km, min;
    if (same && a.lat && b.lat) {
      // Neighbours: use the straight line with a street factor, never more than going back to the node.
      var c = crow(a, b) * 1.35; km = Math.min(c, a.km + b.km || c); min = km < 1.3 ? 0 : Math.min(Math.max(4, km * 2.2), (a.min + b.min) || 999);
    } else { km = r.km[b.node] + a.km + b.km; min = r.dist[b.node] + a.min + b.min; }
    var nodes = []; if (!same) for (var n = b.node; n; n = r.prev[n]) nodes.unshift(n);
    var pts = [[a.lng, a.lat]].concat(nodes.filter(function (n, i) { return !(i === 0 && a.km < 1.5) && !(i === nodes.length - 1 && b.km < 1.5); }).map(function (n) { return [NODES[n][2], NODES[n][1]]; }), [[b.lng, b.lat]]);
    return { km: Math.round(km * 10) / 10, min: Math.round(min), walk: same && min === 0, path: pts };
  }
  function crow(a, b) { var R = 6371, p = Math.PI / 180, x = (b.lng - a.lng) * p * Math.cos((a.lat + b.lat) / 2 * p), y = (b.lat - a.lat) * p; return R * Math.sqrt(x * x + y * y); }
  function mins(m) { m = Math.round(m / 5) * 5; if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); }
  function kms(k) { return (k < 10 ? Math.max(1, Math.round(k)) : Math.round(k)) + ' km'; }

  // ---- Bases and areas --------------------------------------------------
  // id -> [label, node, area id used by lib/map.js]
  var BASES = {
    city: ['Kaleiçi & city centre', 'city'], konyaalti: ['Konyaaltı', 'konyaalti'], lara: ['Lara & Kundu', 'lara'], belek: ['Belek', 'belek'],
    side: ['Side', 'side'], alanya: ['Alanya', 'alanya'], kemer: ['Kemer', 'kemer'], cirali: ['Çıralı & Olympos', 'cirali'], kas: ['Kaş', 'kas'], kalkan: ['Kalkan', 'kalkan']
  };
  // Road trips: where you sleep each night. The last base repeats if the trip is longer.
  var ROADTRIPS = {
    west: { label: 'Road trip west: Kemer, Olympos, Kaş', nights: ['city', 'cirali', 'kas', 'kas', 'kalkan', 'kalkan', 'city'] },
    east: { label: 'Road trip east: Side, Alanya', nights: ['city', 'side', 'side', 'alanya', 'alanya', 'alanya', 'city'] }
  };

  // ---- Climate: [high °C, low °C, rainy days, sea °C], MGM long-term averages (see _data/weatherClimate.js)
  var CLIMATE = [[15.0, 6.1, 12, 16.7], [15.6, 6.4, 10, 16.0], [18.0, 8.1, 9, 16.6], [21.4, 11.3, 6, 18.1], [25.7, 15.3, 5, 20.8], [30.8, 19.7, 3, 23.9], [34.2, 22.9, 0.5, 26.7], [34.1, 22.9, 0.5, 28.1], [31.2, 19.6, 2, 27.0], [26.6, 15.4, 5, 24.6], [21.4, 10.9, 7, 21.4], [16.7, 7.7, 12, 18.5]];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---- Place facts ------------------------------------------------------
  // slug: [node, km, min, hours, tags, kids 0-2, options]
  // options: m = good months [first, last]; sun = best late in the day; am = best early;
  // off = never put in an automatic plan (closed or unclear), with the reason; note = shown on the stop; mon = closed Mondays; car = hard without a car
  var P = {
    'adrasan-beach': ['olymposj', 22, 32, 3, 'beach nature', 1, { m: [5, 10], car: 1 }],
    'alanya-castle': ['alanya', 3, 10, 2.5, 'top history view', 1, { note: 'Ride the cable car up and walk down.' }],
    'alanya-museum': ['alanya', 1, 4, 0.75, 'museum history indoor', 1],
    'alanya-red-tower-kizilkule': ['alanya', 1, 5, 0.75, 'history', 1, { note: 'Steep historic steps inside.' }],
    'alanya-shipyard-tersane': ['alanya', 1, 6, 0.5, 'history', 1],
    'altinbesik-cave': ['ibradi', 8, 18, 1.5, 'nature adventure', 1, { m: [5, 10], car: 1, note: 'The boat stops when the water is high, so call ahead.' }],
    'andriake-and-the-lycian-civilisations-museum': ['demre', 5, 9, 1, 'history museum', 1, { off: 'Official pages disagree on whether it is open.' }],
    'antalya-aquarium': ['konyaalti', 3, 7, 2, 'family indoor', 2],
    'antalya-ataturk-house-museum': ['city', 0.6, 3, 0.5, 'museum history indoor', 1],
    'antalya-clock-tower': ['city', 0.2, 1, 0.25, 'oldtown', 1],
    'antalya-ethnography-museum': ['city', 0.2, 1, 0.75, 'museum history oldtown indoor', 1],
    'antalya-museum': ['city', 3, 8, 2, 'museum history indoor', 1, { off: 'Closed while the new museum is built.' }],
    'antalya-natural-life-park': ['city', 12, 25, 2.5, 'family nature', 2, { mon: 1 }],
    'antalya-old-harbour': ['city', 0.3, 1, 1, 'oldtown view', 2],
    'antalya-toy-museum': ['city', 0.3, 1, 0.75, 'family museum indoor', 2, { mon: 1 }],
    'antiphellos-ancient-theatre': ['kas', 0.7, 3, 0.75, 'history view', 2, { sun: 1 }],
    'arykanda-ancient-city': ['finike', 33, 38, 1.75, 'history view', 0, { car: 1 }],
    'aspendos-theatre': ['aspj', 4, 6, 1.5, 'history top', 1],
    'cirali-beach': ['cirali', 0, 0, 3, 'beach nature quiet', 2, { m: [5, 10] }],
    'cleopatra-beach': ['alanya', 1, 5, 2.5, 'beach', 1, { note: 'The water gets deep close to shore.' }],
    'damlatas-cave': ['alanya', 1, 5, 0.5, 'nature indoor', 1],
    'dim-cave': ['alanya', 12, 25, 1, 'nature indoor', 2, { car: 1, note: '18°C inside all year. Bring a layer.' }],
    'duden-waterfalls': ['city', 10, 20, 1.5, 'nature family top', 2],
    'elmali-museum': ['elmali', 0.5, 2, 1, 'museum history indoor', 1, { car: 1 }],
    'eurymedon-bridge': ['aspj', 2, 4, 0.5, 'history', 1, { car: 1 }],
    'gate-of-hadrian': ['city', 0.4, 2, 0.25, 'history oldtown top', 1],
    'goynuk-canyon': ['goynuk', 4, 10, 2.5, 'nature adventure', 1, { m: [4, 10], am: 1 }],
    'hidirlik-tower': ['city', 0.4, 2, 0.5, 'oldtown view history', 1, { sun: 1 }],
    'kaleici-old-town': ['city', 0, 0, 2, 'oldtown history top', 1],
    'kaputas-beach': ['kaputas', 0, 0, 2, 'beach view top', 1, { m: [5, 10], am: 1, note: '187 steps down from the road.' }],
    'karaalioglu-park': ['city', 0.7, 3, 0.75, 'view nature oldtown family', 2, { sun: 1 }],
    'karain-cave': ['karain', 0, 0, 0.75, 'history nature', 1, { car: 1 }],
    'kesik-minare': ['city', 0.3, 1, 0.25, 'oldtown history', 0],
    'konyaalti-beach': ['konyaalti', 1.5, 4, 2.5, 'beach family top', 2, { note: 'Pebbles, so bring water shoes.' }],
    'koru-beach': ['gazipasa', 6, 10, 2.5, 'beach family quiet nature', 2, { m: [5, 10], car: 1 }],
    'kursunlu-waterfall-nature-park': ['aksu', 10, 14, 1.25, 'nature family', 2, { car: 1 }],
    'koprulu-canyon': ['oluk', 0, 0, 4, 'adventure nature top', 1, { m: [4, 10], note: 'Book rafting with a licensed operator.' }],
    'lara-beach': ['lara', 4, 7, 2.5, 'beach family', 2],
    'limyra-ancient-city': ['finike', 8, 12, 1, 'history', 1, { car: 1 }],
    'lyrbe-seleukeia-ancient-city': ['manavgat', 14, 25, 1.5, 'history nature', 0, { off: 'Listed as temporarily closed in late 2026.' }],
    'manavgat-waterfall': ['manavgat', 4, 8, 1, 'nature family', 2],
    'myra-ancient-city': ['demre', 2, 5, 1.25, 'history top', 1],
    'oluk-bridge': ['oluk', 0.5, 2, 0.5, 'history nature', 1, { car: 1 }],
    'olympos-and-the-chimaera-flames': ['cirali', 3, 10, 3, 'history nature adventure top', 1, { sun: 1, note: 'Ruins first, then climb to the flames near dusk.' }],
    'ormana-village': ['ibradi', 3, 5, 2, 'oldtown quiet', 1, { car: 1 }],
    'patara-ancient-city': ['kalkan', 16, 20, 2.5, 'history beach nature top', 1, { note: 'One ticket covers the ruins and the road to the beach.' }],
    'perge-ancient-city': ['aksu', 2, 4, 1.75, 'history top', 1, { am: 1, note: 'The theatre is closed for restoration. The rest is open.' }],
    'phaselis-ancient-city': ['phaselis', 2, 4, 2.5, 'history beach nature top', 2],
    'rhodiapolis-ancient-city': ['kumluca', 5, 12, 1, 'history view', 0, { car: 1 }],
    'sandland-antalya': ['lara', 5, 8, 1, 'family', 2, { sun: 1, note: 'Lit up after dark.' }],
    'sapadere-canyon': ['alanya', 45, 65, 1.5, 'nature', 1, { m: [4, 11], car: 1 }],
    'selge-ancient-city': ['oluk', 12, 25, 1.25, 'history view', 0, { m: [4, 11], car: 1 }],
    'side-ancient-city': ['side', 1, 4, 2, 'history oldtown top', 1, { sun: 1, note: 'The theatre is closed for restoration. The rest is open.' }],
    'side-museum': ['side', 0.8, 3, 0.75, 'museum history indoor', 1],
    'sillyon-ancient-city': ['serik', 17, 25, 1.5, 'history', 0, { car: 1 }],
    'simena-castle-in-kalekoy': ['ucagiz', 1, 20, 3, 'history nature view', 1, { m: [4, 10], note: 'You arrive by boat from Üçağız.' }],
    'st-nicholas-church-demre': ['demre', 0.3, 1, 0.75, 'history museum indoor', 1],
    'suna-inan-kirac-kaleici-museum': ['city', 0.3, 1, 0.75, 'museum oldtown indoor', 1],
    'syedra-ancient-city': ['alanya', 20, 25, 1.25, 'history view', 0, { car: 1 }],
    'tahtali-olympos-cable-car': ['tekirova', 11, 17, 2, 'view adventure nature top', 2, { note: 'Wind can stop the line. Check the operator that morning.' }],
    'tazi-canyon': ['oluk', 13, 22, 1, 'nature view', 0, { m: [4, 11], car: 1, note: 'Unfenced edges. Keep well back.' }],
    'termessos': ['termessos', 0, 0, 2.5, 'history nature adventure', 0, { am: 1, car: 1, note: 'Steep walk. Take water.' }],
    'the-land-of-legends-theme-park': ['kadriye', 2, 4, 6, 'family adventure', 2, { note: 'The water park closes in winter.' }],
    'ucansu-waterfall': ['alanya', 95, 130, 1.5, 'nature', 0, { m: [4, 10], car: 1 }],
    'via-sebaste-at-the-doseme-pass': ['city', 42, 60, 2.5, 'history nature', 0, { car: 1 }],
    'xanthos-ancient-city': ['kalkan', 18, 20, 1.25, 'history', 1, { car: 1 }],
    'yivli-minaret-mosque': ['city', 0.2, 1, 0.25, 'oldtown history', 0]
  };
  // Days that work: places that sit together on the map.
  var CLUSTERS = [
    { id: 'oldtown', name: 'Inside the old walls', s: ['gate-of-hadrian', 'kaleici-old-town', 'antalya-old-harbour', 'yivli-minaret-mosque', 'antalya-clock-tower', 'suna-inan-kirac-kaleici-museum', 'antalya-ethnography-museum', 'antalya-toy-museum', 'kesik-minare', 'antalya-ataturk-house-museum', 'hidirlik-tower', 'karaalioglu-park'] },
    { id: 'westcity', name: 'The long beach', s: ['konyaalti-beach', 'antalya-aquarium', 'antalya-natural-life-park', 'karaalioglu-park'] },
    { id: 'falls', name: 'Waterfalls and sand', s: ['duden-waterfalls', 'lara-beach', 'sandland-antalya', 'kursunlu-waterfall-nature-park'] },
    { id: 'pamphylia', name: 'Roman stages', s: ['perge-ancient-city', 'aspendos-theatre', 'eurymedon-bridge', 'kursunlu-waterfall-nature-park', 'sillyon-ancient-city'] },
    { id: 'side', name: 'Temples by the sea', s: ['side-ancient-city', 'side-museum', 'manavgat-waterfall', 'aspendos-theatre'] },
    { id: 'legends', name: 'Coasters and slides', s: ['the-land-of-legends-theme-park'] },
    { id: 'canyon', name: 'White water and a Roman bridge', s: ['koprulu-canyon', 'oluk-bridge', 'selge-ancient-city', 'tazi-canyon'] },
    { id: 'kemer', name: 'Pines, ruins and coves', s: ['phaselis-ancient-city', 'tahtali-olympos-cable-car', 'goynuk-canyon'] },
    { id: 'olympos', name: 'Beach by day, flames by night', s: ['cirali-beach', 'olympos-and-the-chimaera-flames', 'adrasan-beach', 'phaselis-ancient-city'] },
    { id: 'highcity', name: 'The city Alexander skipped', s: ['termessos', 'karain-cave', 'via-sebaste-at-the-doseme-pass'] },
    { id: 'myra', name: 'Rock tombs and the real St Nicholas', s: ['myra-ancient-city', 'st-nicholas-church-demre', 'limyra-ancient-city', 'rhodiapolis-ancient-city'] },
    { id: 'kas', name: 'Turquoise and slow evenings', s: ['kaputas-beach', 'antiphellos-ancient-theatre', 'xanthos-ancient-city'] },
    { id: 'kekova', name: 'By boat to the sunken coast', s: ['simena-castle-in-kalekoy', 'antiphellos-ancient-theatre'] },
    { id: 'patara', name: 'Dunes and Lycian capitals', s: ['patara-ancient-city', 'xanthos-ancient-city', 'kaputas-beach'] },
    { id: 'arykanda', name: 'Mountain Lycia', s: ['arykanda-ancient-city', 'limyra-ancient-city', 'elmali-museum'] },
    { id: 'alanya', name: 'Castle above the harbour', s: ['alanya-castle', 'alanya-red-tower-kizilkule', 'alanya-shipyard-tersane', 'alanya-museum', 'cleopatra-beach', 'damlatas-cave'] },
    { id: 'alanyahills', name: 'Cool caves and gorges', s: ['dim-cave', 'sapadere-canyon', 'cleopatra-beach'] },
    { id: 'gazipasa', name: 'The quiet end of the coast', s: ['koru-beach', 'syedra-ancient-city'] },
    { id: 'ormana', name: 'Button houses and an underground lake', s: ['altinbesik-cave', 'ormana-village'] }
  ];
  var INTERESTS = { beach: 'Beaches', history: 'Ancient sites', nature: 'Nature', adventure: 'Adventure', oldtown: 'Old streets', family: 'Fun for kids', museum: 'Museums' };
  var TAGFALL = { 'Beaches': 'beach', 'Ancient Ruins': 'history', 'Historic Sites': 'history', 'Nature': 'nature', 'Adventure': 'adventure', 'Museums': 'museum history indoor', 'Old Town': 'oldtown history', 'Parks & Gardens': 'nature family' };
  var DISTRICT_NODE = { muratpasa: 'city', kepez: 'city', dosemealti: 'karain', konyaalti: 'konyaalti', aksu: 'aksu', serik: 'serik', manavgat: 'manavgat', alanya: 'alanya', gazipasa: 'gazipasa', gundogmus: 'alanya', kemer: 'kemer', kumluca: 'kumluca', finike: 'finike', demre: 'demre', kas: 'kas', elmali: 'elmali', korkuteli: 'termessos', akseki: 'ibradi', ibradi: 'ibradi' };

  // Merge a catalogue row { id, t, la, ln, c, d } with its facts. Unknown places get cautious defaults.
  function fact(row) {
    var f = P[row.id], o = (f && f[6]) || {}, node = f ? f[0] : (DISTRICT_NODE[row.d] || 'city'), n = NODES[node], lat = row.la || n[1], lng = row.ln || n[2];
    var km = f ? f[1] : Math.round(crow({ lat: n[1], lng: n[2] }, { lat: lat, lng: lng }) * 1.4 * 10) / 10;
    return { id: row.id, node: node, km: km, min: f ? f[2] : Math.round(km * 1.5), lat: lat, lng: lng, hours: f ? f[3] : 1.5, tags: (f ? f[4] : TAGFALL[row.c] || 'nature').split(' '), kids: f ? f[5] : 1, o: o, known: !!f };
  }
  function inSeason(o, month) { if (!o.m || !month) return true; return o.m[0] <= o.m[1] ? month >= o.m[0] && month <= o.m[1] : month >= o.m[0] || month <= o.m[1]; }

  // How much this visitor wants this place (0 = leave it out).
  function want(f, q) {
    if (f.o.off || (q.avoid || []).indexOf(f.id) > -1) return 0;
    var month = q.month, sea = month ? CLIMATE[month - 1][3] : 24, rain = month ? CLIMATE[month - 1][2] : 3, has = function (t) { return f.tags.indexOf(t) > -1; };
    var s = has('top') ? 3 : 1.5, hit = 0;
    (q.likes || []).forEach(function (l) { if (has(l) || (l === 'nature' && has('view'))) { s += 3; hit++; } });
    if ((q.likes || []).length && !hit) s *= has('top') ? 0.6 : 0.3;
    if (!inSeason(f.o, month)) s *= 0.1;
    if (has('beach') && !has('history')) s *= sea >= 21 ? 1.15 : sea >= 18.4 ? 0.6 : 0.25;
    if (has('indoor') && rain >= 9) s += 1;
    if (q.who === 'family') s *= [0.35, 0.9, 1.35][f.kids]; else if (has('family') && !has('beach') && !has('nature') && !hit) s *= 0.4;
    if (q.car === false && f.o.car) s *= 0.25;
    if ((q.must || []).indexOf(f.id) > -1) s += 40;
    return s;
  }

  var BUDGET = { easy: 6.5, steady: 8.5, full: 10.5 }, MAXDRIVE = { easy: 75, steady: 115, full: 165 };

  // Order stops along the road from start to end; sunset places go last.
  function order(stops, start, end) {
    var rest = stops.slice(), out = [], cur = spot(start);
    var late = rest.filter(function (s) { return s.o.sun; }); rest = rest.filter(function (s) { return !s.o.sun; });
    var early = rest.filter(function (s) { return s.o.am; });
    function nearest(list) { var b = 0, bd = 1e9; list.forEach(function (s, i) { var l = leg(cur, s), d = l.min * 10 + l.km; if (d < bd) { bd = d; b = i; } }); return list.splice(b, 1)[0]; }
    if (early.length && rest.length > 1) { var e = nearest(early); if (leg(cur, e).min <= leg(cur, rest[0]).min + 30) { rest.splice(rest.indexOf(e), 1); out.push(e); cur = e; } }
    while (rest.length) { cur = nearest(rest); out.push(cur); }
    while (late.length) { cur = nearest(late); out.push(cur); }
    return out;
  }
  // Clock times, drives and totals for an ordered day.
  function schedule(stops, start, end) {
    var t = 9.5 * 60, prev = spot(start), drive = 0, km = 0, lunch = false, rows = [], path = [];
    stops.forEach(function (s, i) {
      var l = leg(prev, s); drive += l.min; km += l.km; t += l.min + (l.walk && i ? 5 : 0);
      if (!lunch && t >= 12.25 * 60 && i) { rows.push({ lunch: true, at: Math.round(t / 15) * 15, near: prev.node }); t += 60; lunch = true; }
      var at = Math.round(t / 15) * 15; rows.push({ id: s.id, at: at, hours: s.hours, leg: l, note: s.o.note || '' }); t = at + s.hours * 60; path.push(l.path); prev = s;
    });
    var back = leg(prev, end || start); drive += back.min; km += back.km; path.push(back.path);
    return { rows: rows, back: back, drive: drive, km: Math.round(km), ends: Math.round((t + back.min) / 15) * 15, path: path };
  }
  function clock(m) { m = Math.min(m, 23.75 * 60); var h = Math.floor(m / 60), r = Math.round(m % 60); return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; }

  function nights(q) {
    var n = [], trip = ROADTRIPS[q.base];
    for (var i = 0; i < q.days; i++) n.push(trip ? trip.nights[Math.min(i, trip.nights.length - 1)] : BASES[q.base] ? q.base : 'city');
    return n;
  }
  // Bases with a swimming beach of their own. In the warm months an empty day there is a beach day.
  var BEACHY = { konyaalti: 1, lara: 1, belek: 1, side: 1, alanya: 1, kemer: 1, cirali: 1 };
  function beachDay(node, month) { return !!BEACHY[node] && (!month || (month >= 5 && month <= 10)); }
  function freeTitle(node, month) { return beachDay(node, month) ? 'A beach day in ' + NODES[node][0].replace(/ &.*/, '') : 'A free day'; }
  // q: { days, base, month, who, likes[], pace, car, must[], avoid[], weekday (0 = Sunday, of day 1) }
  function plan(q, rows) {
    q = Object.assign({ days: 3, base: 'city', month: 0, who: 'couple', likes: [], pace: 'steady', car: true }, q);
    q.days = Math.max(1, Math.min(7, Number(q.days) || 3));
    var facts = {}, names = {}, used = {}, usedCl = {}, days = [], bed = nights(q), trip = !!ROADTRIPS[q.base];
    rows.forEach(function (r) { facts[r.id] = fact(r); names[r.id] = r.t; });
    var budget = (BUDGET[q.pace] || BUDGET.steady) * 60, cap = MAXDRIVE[q.pace] || 115;
    var clusters = CLUSTERS.slice(), kids = q.who === 'family', rest = q.days > 2 && !(q.must || []).length && (kids || q.pace === 'easy' || q.likes.indexOf('beach') > -1);
    // Places the guide added after this file was written join the nearest day as a one-place cluster.
    rows.forEach(function (r) { if (!P[r.id] || !CLUSTERS.some(function (c) { return c.s.indexOf(r.id) > -1; })) clusters.push({ id: 'x-' + r.id, name: r.t, s: [r.id] }); });
    for (var d = 0; d < q.days; d++) {
      var start = BASES[bed[d === 0 ? 0 : d - 1]][1], end = BASES[bed[d]][1], best = null, wd = q.weekday === undefined ? -1 : (q.weekday + d) % 7;
      if (!trip) start = end;
      // People who sleep by the sand and want beach time get it there, not two towns away.
      if (!trip && rest && beachDay(end, q.month) && (d === 1 || (d === 4 && q.days > 5))) { days.push({ title: freeTitle(end, q.month), start: start, end: end, stops: [] }); continue; }
      clusters.forEach(function (c) {
        if (usedCl[c.id]) return;
        var cand = c.s.map(function (id) { return facts[id]; }).filter(function (f) { return f && !used[f.id] && !(f.o.mon && wd === 1); }).map(function (f) { return { f: f, w: want(f, q) }; }).filter(function (x) { return x.w > 0.6; }).sort(function (a, b) { return b.w - a.w; });
        if (!cand.length) return;
        var must = cand.some(function (x) { return x.w > 30; }), one = leg(start, cand[0].f).min;
        if (!must && one > (trip ? 240 : cap)) return;
        var pick = [], score = 0;
        cand.forEach(function (x) {
          if (pick.length >= (c.id === 'oldtown' ? (kids ? 5 : 7) : q.pace === 'full' ? 5 : 4)) return;
          var tryList = order(pick.concat([x.f]), start, end), s = schedule(tryList, start, end);
          var over = s.ends - 9.5 * 60 > budget;
          if ((over && pick.length && x.w < 30) || (s.drive > cap * 2.3 && pick.length && !trip)) return;
          pick = tryList; score += x.w * (0.6 + Math.min(x.f.hours, 3) * 0.25);
        });
        if (!pick.length) return;
        var sc = schedule(pick, start, end), v = score - sc.drive / (trip ? 40 : kids || q.pace === 'easy' ? 15 : 22) - (d === 0 && !trip ? sc.drive / 60 : 0);
        if (trip && !must && sc.drive - leg(start, end).min > 150) return;
        if (trip) v -= Math.max(0, sc.drive - leg(start, end).min) / 12;
        if (d === 0 && c.id === 'oldtown' && start === 'city') v += 5;
        // Never drive an hour from one beach to another.
        if (!trip && !must && one > 60 && beachDay(end, q.month) && pick[0].tags.indexOf('beach') > -1) v -= 14;
        if (must) v += 60;
        if (!best || v > best.v) best = { v: v, c: c, pick: pick };
      });
      if (!best) { days.push({ title: freeTitle(end, q.month), start: start, end: end, stops: [] }); continue; }
      usedCl[best.c.id] = 1; best.pick.forEach(function (f) { used[f.id] = 1; });
      days.push({ title: best.pick.length === 1 && best.c.s.length > 2 ? names[best.pick[0].id] : best.c.name, start: start, end: end, stops: best.pick.map(function (f) { return f.id; }) });
    }
    return { q: q, days: days, facts: facts };
  }
  // Next best place near a day, for the Swap and Add buttons.
  function alternatives(day, all, q, facts, count) {
    var centre = day.stops.length ? facts[day.stops[Math.floor(day.stops.length / 2)]] : spot(day.end), inPlan = {};
    all.forEach(function (d) { d.stops.forEach(function (s) { inPlan[s] = 1; }); });
    return Object.keys(facts).filter(function (id) { return !inPlan[id]; }).map(function (id) { var f = facts[id], w = want(f, q); return { id: id, v: w > 0 ? w - leg(centre, f).min / 9 : -1e6 }; })
      .sort(function (a, b) { return b.v - a.v; }).filter(function (x) { return x.v > -1e5; }).slice(0, count || 6).map(function (x) { return x.id; });
  }

  // ---- Reading a sentence ----------------------------------------------
  function fold(s) { return String(s || '').toLowerCase().replace(/[çğıöşüâîİ]/g, function (c) { return { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'İ': 'i' }[c]; }).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, a: 1 };
  function parse(text, rows) {
    var t = ' ' + fold(text).replace(/[^a-z0-9а-я ]+/g, ' ').replace(/\s+/g, ' ') + ' ', q = {}, m;
    if ((m = t.match(/ (\d{1,2}|one|two|three|four|five|six|seven|a) ?(day|days|night|nights|tage|tag|gun|дн|дня|дней)/))) { q.days = NUM[m[1]] || Number(m[1]); if (/night/.test(m[2])) q.days += 1; }
    else if (/ (a |one )week /.test(t) && !/weekend/.test(t)) q.days = 7; else if (/ weekend /.test(t)) q.days = 2; else if (/ (day trip|for the day|today|tomorrow) /.test(t)) q.days = 1;
    if (q.days) q.days = Math.max(1, Math.min(7, q.days));
    MONTHS.forEach(function (n, i) { if (new RegExp(' ' + n.toLowerCase() + ' | ' + n.slice(0, 3).toLowerCase() + ' ').test(t.replace(/ (we|i|you|they|it) may /g, ' '))) q.month = q.month || i + 1; });
    if (!q.month) { if (/ (summer|sommer) /.test(t)) q.month = 7; else if (/ (winter|christmas|new year) /.test(t)) q.month = 12; else if (/ (spring|easter) /.test(t)) q.month = 4; else if (/ (autumn|fall) /.test(t)) q.month = 10; }
    if (/ (kid|kids|child|children|toddler|teenager|teenagers|teens|baby|family|families|kinder|kindern|familie|son|daughter) /.test(t)) q.who = 'family'; else if (/ (friend|friends|group|mates) /.test(t)) q.who = 'friends'; else if (/ (solo|alone|myself|by myself) /.test(t)) q.who = 'solo'; else if (/ (couple|honeymoon|wife|husband|partner|romantic|anniversary) /.test(t)) q.who = 'couple';
    var likes = [], L = { beach: /beach|swim|sea |sand|sunbath|strand/, history: /histor|ruin|ancient|roman|greek|lycian|archaeolog|temple|theatre|theater|castle|tomb/, nature: /nature|waterfall|hik|walk|canyon|mountain|forest|view|sunset/, adventure: /adventur|raft|adrenalin|zip|climb|cable car|active|sport/, oldtown: /old town|kaleici|streets|stroll|harbou?r|charm/, family: /theme park|water park|aquarium|zoo|legends/, museum: /museum|art |culture|rain/ };
    for (var k in L) if (L[k].test(t)) likes.push(k); if (likes.length) q.likes = likes;
    if (/ (relax|relaxed|relaxing|slow|easy|chill|lazy|quiet|gentle|calm) /.test(t)) q.pace = 'easy'; else if (/ (packed|full|everything|busy|as much as possible|see it all) /.test(t)) q.pace = 'full';
    if (/ (no car|without a car|without car|public transport|by bus|by tram|don t drive|not driving|cannot drive|can t drive) /.test(t)) q.car = false; else if (/ (rental car|rent a car|rental|hire car|renting a car|rented car|car hire|car rental|hiring a car|by car|with a car|driving) /.test(t)) q.car = true;
    if (/ road ?trip /.test(t)) q.base = / (alanya|side|east) /.test(t) && !/ (kas|kalkan|olympos|kemer|west|lycian) /.test(t) ? 'east' : 'west';
    else {
      var at = t.match(/ (?:stay|staying|based|base|hotel|resort|sleeping|from) (?:in|at|near|is in)? ?(kaleici|old town|city|centre|center|antalya|konyaalti|lara|kundu|belek|side|alanya|kemer|cirali|olympos|kas|kalkan) /), B = { kaleici: 'city', 'old town': 'city', city: 'city', centre: 'city', center: 'city', antalya: 'city', kundu: 'lara', olympos: 'cirali' };
      if (at) q.base = B[at[1]] || at[1];
      else { m = t.match(/ (konyaalti|lara|kundu|belek|alanya|kemer|cirali|kas|kalkan) /); if (m) q.base = B[m[1]] || m[1]; else if (/ in side /.test(t)) q.base = 'side'; }
    }
    var must = [];
    (rows || []).forEach(function (r) {
      var name = fold(r.t).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(ancient|city|beach|theatre|museum|antalya|old|town|harbour|park|village|castle|cave|canyon|waterfalls?|nature|in|the|and|at|church|cable|car|gate|of|tower|house|mosque|bridge|theme|pass|clock|flames)\b/g, ' ').trim().split(/\s+/).filter(function (w) { return w.length > 3; });
      if (name.length && name.every(function (w) { return t.indexOf(' ' + w + ' ') > -1; }) && !BASES[name[0]]) must.push(r.id);
    });
    if (/ (raft|rafting) /.test(t)) must.push('koprulu-canyon'); if (/ cable car /.test(t) && !/ alanya /.test(t)) must.push('tahtali-olympos-cable-car'); if (/ (land of legends|theme park|water park) /.test(t)) must.push('the-land-of-legends-theme-park');
    must = must.filter(function (x, i) { return must.indexOf(x) === i; }).slice(0, 8); if (must.length) q.must = must;
    return q;
  }

  // ---- Share links ------------------------------------------------------
  // ?base=side&days=3&...&p=slug.slug~slug.slug  (p = the exact stops, so edits survive sharing)
  function toQuery(q, days) {
    var u = ['days=' + days.length, 'base=' + q.base]; if (q.month) u.push('month=' + q.month); u.push('who=' + q.who); if (q.likes.length) u.push('likes=' + q.likes.join('.')); if (q.pace !== 'steady') u.push('pace=' + q.pace); if (q.car === false) u.push('car=0');
    if (q.date) u.push('date=' + q.date);
    return u.join('&') + '&p=' + days.map(function (d) { return d.stops.join('.'); }).join('~');
  }
  function fromQuery(s) {
    var g = {}; String(s).replace(/^\?/, '').split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { g[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { /* ignore a broken escape */ } } });
    var q = {}, n = Number(g.days), mo = Number(g.month);
    if (n >= 1 && n <= 7) q.days = Math.round(n); if (BASES[g.base] || ROADTRIPS[g.base]) q.base = g.base; if (mo >= 1 && mo <= 12) q.month = Math.round(mo);
    if (/^(couple|family|friends|solo)$/.test(g.who || '')) q.who = g.who; if (g.likes) q.likes = g.likes.split('.').filter(function (l) { return INTERESTS[l]; }); if (/^(easy|steady|full)$/.test(g.pace || '')) q.pace = g.pace; if (g.car === '0') q.car = false;
    if (/^\d{4}-\d{2}-\d{2}$/.test(g.date || '')) q.date = g.date;
    var stops = g.p ? g.p.split('~').slice(0, 7).map(function (d) { return d.split('.').filter(function (x) { return /^[a-z0-9-]{2,80}$/.test(x); }).slice(0, 10); }) : null;
    return { q: q, stops: stops, text: (g.q || '').slice(0, 300), has: !!(g.p || g.days || g.q || g.base) };
  }

  return { freeTitle: freeTitle, beachDay: beachDay, NODES: NODES, EDGES: EDGES, BASES: BASES, ROADTRIPS: ROADTRIPS, CLIMATE: CLIMATE, MONTHS: MONTHS, FACTS: P, CLUSTERS: CLUSTERS, INTERESTS: INTERESTS, fact: fact, leg: leg, spot: spot, mins: mins, kms: kms, clock: clock, nights: nights, plan: plan, schedule: schedule, order: order, alternatives: alternatives, parse: parse, inSeason: inSeason, toQuery: toQuery, fromQuery: fromQuery, fold: fold };
});
