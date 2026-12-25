/* Travel Antalya: where to eat and what to do after dinner, for /trip-planner/.
   EAT holds what we read on each venue's own pages. A restaurant without a row here still
   gets into plans: its cuisine line decides when it fits (see guess below). */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./ta-core.js')); else root.TAGuide = f(root.TACore); })(typeof self !== 'undefined' ? self : this, function (core) {
  'use strict';

  // ---- Eating ----------------------------------------------------------------
  // id: [meals (b l d, c = coffee stop), tags, opens, closes, what to order, price seen on the venue's own menu, note, options]
  // options: off = weekdays closed (0 Sunday), m = months open, area = fixes the area
  var EAT = {
    '4-kose-restaurant-konyaalti': ['d', 'local world', 16, 24, 'sac köftesi and herb fritters, with meze to share', '', 'Ages 12 and over.'],
    '7-kapi-ocakbasi-muratpasa': ['d', 'grill meyhane', 14, 24, 'cold meze, Adana kebab, Hatay künefe', 'Meze from ₺200', ''],
    '7-mehmet': ['ld', 'local fine view', 11, 24, 'fava, stuffed white-grape leaves, pumpkin dessert', '', 'A family kitchen since 1937.'],
    'ahura-restaurant-sirinyali': ['ld', 'fine world local', 12.5, 23.5, 'fesenjan, chicken in walnut and pomegranate', 'Fesenjan ₺795', 'In the 2027 MICHELIN Guide. Live piano Thursday to Saturday.'],
    'ala-restaurant-kalkan': ['ld', 'fish local vegan', 12, 25, 'fish baked in salt for two, after a few meze', '', ''],
    'alanya-kale-muhtarin-yeri': ['bld', 'breakfast grill local view', 8.5, 24, 'the spread breakfast until noon, gözleme and grills later', '', 'On the castle road.'],
    'ali-baba-pide-kebap-salonu-kepez': ['ld', 'grill local', 10.75, 28, 'pide from the oven, lahmacun', 'Pide from ₺260', ''],
    'antalya-balikevi': ['ld', 'fish', null, null, 'seasonal fish, olive-oil meze, blue crab', '', 'Book by WhatsApp.'],
    'asil-restaurant-kadriye': ['ld', 'world grill', 14, 24, 'Lebanese and Turkish meze, then the grill', 'Five-course lunch €35', ''],
    'asmani-restaurant': ['ld', 'fine asia view world', 12, 24, 'seasonal Turkish plates or sushi on the terrace', '', 'One Gault&Millau toque.'],
    'avlu-kalkan': ['b', 'breakfast local', 9.5, 15, 'serpme kahvaltı with pişi, paçanga and menemen', '₺950 a person', 'In Bezirgan village, above Kalkan.'],
    'ayar-meyhanesi': ['d', 'fish meyhane', null, null, 'cold meze, then the fish of the day', '', 'Tables are held until 20:30.'],
    'bahce-restaurant-kas': ['d', 'local fish', null, null, 'vine leaves with sour cherries, octopus', 'Meze from ₺330', ''],
    'balamir-cafe-beldibi': ['bl', 'world grill kids', 10, 24, 'menemen, pizza or an Adana by the pool', 'Menemen ₺220, Adana ₺550', 'In Beldibi.'],
    'barinak-balik-evi-lara': ['ld', 'fish', 12, 25, 'seasonal meze and grilled fish', '', ''],
    'bi-lokma-restaurant': ['bld', 'local breakfast', null, null, 'home-style mains and meze in the garden', '', ''],
    'bistro-2000-kumkoy': ['bld', 'world grill kids', 8, 22, 'rib-eye, or Adana from the grill', 'Rib-eye €35, Adana €18', 'In Kumköy.', { area: 'side' }],
    'captain-pirate-restaurant-bar': ['d', 'world kids', null, null, 'dinner on the pirate ship theme', '', ''],
    'castle-bistro-kaleici': ['bld', 'view grill breakfast', 10, 24, 'sea bass or Adana on the cliff terrace', 'Adana or sea bass ₺820', 'By Hıdırlık Tower. Come for sunset.'],
    'cati-ocakbasi-antalya': ['d', 'grill meyhane', 14, 25, 'Adana, ali nazik, küşleme', 'Adana ₺950', ''],
    'ci-neo-cucina-kas': ['d', 'fine local fish', 17, 23.5, 'confit artichoke, lionfish', '', 'In the 2027 MICHELIN Guide. Book ahead.', { off: [0] }],
    'ehl-i-keyf-meyhane-kas': ['ld', 'fish meyhane', 11, 26, 'grilled octopus, swordfish skewers, paçanga börek', '', 'Phone on the day to book.'],
    'elia-restaurant-kas': ['ld', 'fish view meyhane', 14, 24, 'octopus from the wood fire, seafood meze', '', 'Sunset views on the peninsula.'],
    'ertan-usta-aksu-kofte-piyaz-kepez': ['l', 'local grill', 11, 22, 'charcoal köfte with tahini piyaz', 'Set plate ₺530', '', { off: [5] }],
    'etna-fish-house-kas': ['ld', 'fish kids', 11, 24, 'a fish wrap at lunch, grilled sea bass at night', 'Fish wrap ₺590, sea bass ₺1,200', ''],
    'fatma-sultan-turk-mutfagi': ['bld', 'local vegan breakfast', 9, 22.5, 'mantı, or lamb on smoky aubergine', 'Mantı ₺840', 'A restored 1800s house. Opens at noon on Sundays.'],
    'fiaba-brasserie-alanya': ['bld', 'italian breakfast', 9, 24, 'breakfast until 13:00, pasta after', 'Breakfast from ₺650, spaghetti ₺900', ''],
    'gaiyas-vegan-house-konyaalti': ['ld', 'vegan', null, null, 'vegan lahmacun, almond-yoghurt mantı', 'Plates ₺490 to 745', ''],
    'goz-balik-lara': ['d', 'fish meyhane', null, null, 'lakerda, shrimp mantı, sea bass simit', 'Meze from ₺210', ''],
    'guverte-restaurant-alanya': ['ld', 'fish view', null, null, 'samphire, octopus, sea bass in paper', '', 'Faces the castle and the Red Tower.'],
    'halis-erzurum-cag-kebap-konyaalti': ['ld', 'local grill', 12, 22, 'cağ kebabı, lamb skewers until you say stop', '', 'Bib Gourmand 2027. No alcohol.'],
    'hawaii-restaurant-bar-side': ['bld', 'world grill kids', 10, 26, 'testi kebab for two, or a steak', 'Testi kebab for two ₺2,600', 'Karaoke every night.'],
    'iskele-balik-pisiricisi-lara': ['ld', 'fish', null, null, 'steamed or grilled fish, lakerda', 'Meze about ₺350, octopus ₺1,350', 'In the 2027 MICHELIN Guide.'],
    'iva-sushi-bar-konyaalti': ['ld', 'asia', 13, 24, 'the Philadelphia roll or a mixed set', 'Roll ₺690', ''],
    'kalamar-balik-lara': ['ld', 'fish view', null, null, 'grilled octopus, fish mantı', '', 'On the cliffs.'],
    'kale-panorama-restaurant': ['ld', 'view world', 10, 24, 'steaks above Tophane', '', '', { area: 'alanya' }],
    'kaleici-deli-divane': ['d', 'meyhane music grill', 16, 25, 'three or four meze, then a grill', 'Meze from ₺275, mains from ₺750', 'Live fasıl from 20:00.'],
    'kaleici-meyhanesi-alanya': ['d', 'fish meyhane', 16, 24, 'humus, lakerda, grilled sea bass', 'Meze from ₺125, sea bass ₺800', 'On the harbour street.'],
    'kamer-restaurant-side': ['ld', 'fish view grill', 12, 23, 'grilled sea bass or wood-fired pizza over the sea', '', ''],
    'kanatci-ali-asker-sirinyali': ['ld', 'grill kids local', 10, 24, 'charcoal wings, ali nazik, künefe', 'Wings ₺780', ''],
    'karma-side': ['d', 'fish world view', null, null, 'daily meze and a cocktail at sunset', '', 'Smart casual.'],
    'kemer-pide': ['bld', 'local grill kids', 8, 22, 'pide from the stone oven', 'Pide from ₺400, lahmacun ₺250', 'Open since 1990.'],
    'korsan-fish-terrace': ['d', 'fish view', null, null, 'chargrilled octopus, fish served off the bone', 'Fish mains ₺1,180 to 1,620', ''],
    'korsan-meze': ['ld', 'local fish', null, null, 'courgette fritters, then lamb', 'Mains ₺950 to 1,900', 'Here since 1979.'],
    'kozz-liman-ocakbasi-konyaalti': ['ld', 'grill meyhane', 14, 24, 'hibeş, atom, Adana', 'Meze ₺285, Adana ₺800', ''],
    'kumm-balik-lara': ['ld', 'fish view kids', null, null, 'a set menu with meze and grilled sea bass', 'Sets from ₺2,400', 'Supervised play area.'],
    'kushimoto-regnum-carya': ['d', 'asia fine', null, null, 'sushi or the teppanyaki table', '', 'Cover charge. Booking required.'],
    'la-spezia-side': ['ld', 'italian asia world kids', 11.5, 25, 'pizza, pasta or sushi', '', 'Live a cappella on Fridays.'],
    'lapero-kas': ['d', 'fine world', 16, 24, 'tomato tart, then the French classics', '', 'Some nights have live jazz.'],
    'lara-balik-isiklar': ['ld', 'fish view', null, null, 'the house Lara salad, meze, seasonal fish', '', '', { area: 'd-muratpasa' }],
    'mykorini-the-land-of-legends': ['d', 'fish world', 16, 24, 'Greek meze and grilled octopus', '', 'Dress code: elegant.'],
    'nasreddin-et-ve-tandir-konyaalti': ['ld', 'local grill', 12, 23, 'lamb tandır from the stone oven', '', ''],
    'naturel-restaurant-kas': ['ld', 'world italian', 12, 22, 'fresh pasta among the old stone houses', '', ''],
    'nemo-restaurant-lounge': ['ld', 'asia fish fine kids', 13, 24, 'seafood and sushi beside the aquarium', '', 'Two Gault&Millau toques.'],
    'oburus-momus': ['d', 'vegan view', 17, 24, 'the Asian and Italian plates', '', 'Bookings only.'],
    'pablito-bistro': ['bld', 'world italian kids', 8, 23.3, 'pizza, wraps or a grill', 'Margherita ₺595', ''],
    'panorama-lake-manavgat': ['ld', 'fish grill kids', 9, 21, 'smoked trout, sac kavurma by the lake', '', ''],
    'panorama-restaurant-kalkan': ['d', 'grill fish', null, null, 'lamb shank, Ottoman kebabs', '', ''],
    'parlak-restaurant': ['ld', 'local grill kids', 12, 24, 'chicken over charcoal, as since 1954', '', 'By the Clock Tower.'],
    'piazzetta-italiana-belek': ['ld', 'italian kids', 12.5, 23, 'one of nine pizzas, or ossobuco', '', ''],
    'pruva-meyhane-kalkan': ['ld', 'fish meyhane music', 11, 25, 'broad bean dip, grilled sea bass', 'Sea bass ₺1,000', 'Live fasıl.'],
    'q-beach-side': ['bld', 'fish grill view kids', 9.5, 24, 'grilled fish with your feet near the sand', '', 'At Evrenseki.', { m: [4, 10] }],
    'quzu-konyaalti': ['ld', 'grill world', 9, 24, 'Azerbaijani kebabs, piti, shah plov', '', 'Ring first on a Monday.'],
    'ravza-restaurant': ['ld', 'local grill kids', null, null, 'the Turkish classics', '', 'A family place since 1955.'],
    'redbox-meze-cafe-kas': ['d', 'fish local', 16, 22, 'shrimp saganaki, sea bass in paper', 'Meze from ₺250, sea bass ₺850', ''],
    'sade-lounge-alanya': ['ld', 'asia', 12, 24, 'sushi opposite the Red Tower', 'Rolls from ₺470', ''],
    'salonika-1881-kalkan': ['ld', 'fish local', 12, 24, 'moussaka, lamb shank, grilled fish', '', '', { m: [4, 11] }],
    'seraser-fine-dining': ['d', 'fine local', 16, 24, 'Anatolian plates cooked over fire', 'Mains ₺1,350 to 2,950', 'One Gault&Millau toque.'],
    'side-house-bar': ['d', 'fish grill music view', 18, 24, 'grilled sea bass, then a cocktail', '', 'Live music in an old stone house.'],
    'side-orfoz-restaurant': ['ld', 'fish view', null, null, 'sea bass or red mullet by the harbour', 'Sea bass €88', 'Ask the price of the fish first.'],
    'simge-kitchen-cirali': ['bld', 'italian fish vegan', 8.5, 22, 'wood-fired pizza or grilled sea bass', 'Pizza from ₺630', '', { area: 'cirali' }],
    'sira-meze-arasicak': ['d', 'fish local', null, null, 'stuffed courgette flowers, hot starters', '', 'Call first.'],
    'sirali-kebap-antalya': ['ld', 'grill vegan', null, null, 'charcoal kebabs or a vegan plate', '', 'One Gault&Millau toque.'],
    'sisci-ibo': ['ld', 'local grill kids', null, null, 'şiş köfte with tahini piyaz, the dish of this city', '', 'Since 1974.'],
    'sisu-vegan-kitchen-meltem': ['bl', 'vegan breakfast', 9, 21, 'ramen, bowls and raw wraps', 'Oatmeal ₺320', ''],
    'sofraya-buyurun-konyaalti': ['ld', 'local vegan kids', 11.5, 21.5, 'soup, olive-oil vegetables, kavurma on pilaf', 'Soup ₺95, kavurma ₺395', ''],
    'taskapi-lara': ['d', 'music grill meyhane', 21, 24.25, 'meze and a sizzling sac, with the band', '', 'Live Turkish music from 21:00.', { off: [0, 1] }],
    'the-irishman-pub-kaleici': ['ld', 'world kids', 10, 25, 'fish and chips with the match on', 'Fish and chips ₺680', ''],
    'the-kitchen-by-korsan-kalkan': ['ld', 'italian world', null, null, 'handmade pasta upstairs', 'Prawn croquettas ₺790', ''],
    'the-rabbit-hole-beycik': ['d', 'fine', 19, 21, 'whatever the kitchen cooks that night', '₺4,500 a person', 'In the hills at Beycik. Book a day ahead.'],
    'tirmis': ['d', 'local fine', null, null, 'hibeş, tahini piyaz, pumpkin with tahini', '', ''],
    'usre-restoran-kepez': ['ld', 'local grill kids', 8.5, 23, 'şiş köfte, piyaz, pumpkin with tahini', 'Şiş köfte ₺650', 'Beside the city forest.'],
    'vahap-usta-et-restaurant': ['ld', 'grill', null, null, 'beyti sarma or a dry-aged steak', '', ''],
    'vanilla-lounge': ['ld', 'world asia', 12, 23.5, 'Thai, Mediterranean or the grill', '', ''],
    'villa-okan-cafe-restaurant': ['ld', 'italian world kids', null, null, 'pizza or tacos in the garden', '', ''],
    'yemenli-meyhanesi-kaleici': ['d', 'meyhane music fish', 11.75, 25, 'meze, prawns, grilled fish', '', 'Live music 20:00 to midnight.'],
    'zizi-beach-club-alanya': ['bld', 'asia fish view breakfast', 9, 25, 'sushi or fish on Cleopatra Beach', 'Fish mains from ₺1,100', ''],
    'zula-side': ['bld', 'breakfast fish local view', null, null, 'çökertme kebabı, octopus, a long serpme breakfast', '', '']
  };
  var CRAVE = { fish: 'Fish and meze', grill: 'Kebab and grill', local: 'Local home cooking', breakfast: 'A big Turkish breakfast', vegan: 'Vegan and veggie', italian: 'Pizza and pasta', asia: 'Sushi and Asian', fine: 'Special occasion' };
  var NEAR = { city: ['kaleici', 'd-muratpasa', 'city', 'lara'], konyaalti: ['konyaalti', 'city'], lara: ['lara'], airport: ['lara'], aksu: ['lara', 'd-muratpasa'], kadriye: ['belek'], belek: ['belek'], serik: ['belek'], aspj: ['belek', 'side'], tasagil: ['side'], side: ['side'], manavgat: ['manavgat', 'side'], oluk: [], alanya: ['alanya'], gazipasa: [], goynuk: ['kemer'], kemer: ['kemer'], phaselis: ['kemer'], tekirova: ['kemer'], cirali: ['cirali'], olymposj: ['cirali'], kas: ['kas'], kaputas: ['kalkan', 'kas'], kalkan: ['kalkan'], ucagiz: ['kas'], termessos: ['d-dosemealti', 'kepez'], karain: ['d-dosemealti', 'kepez'] };
  // New listings have no row yet: read the cuisine line. Bars and clubs never become lunch or dinner.
  function guess(v) {
    var c = core.fold(v.c), tags = [], T = { fish: /seafood|fish/, grill: /grill|kebab|steak|ocakbasi|kofte/, local: /turkish|regional|home-style|anatolian|ottoman|piyaz/, breakfast: /breakfast|kahvalti/, vegan: /vegan|vegetarian/, italian: /italian|pizza|pasta/, asia: /sushi|asian|japanese|thai/, fine: /fine dining|tasting/, meyhane: /meyhane/, music: /live (music|fasil)/, world: /international|mediterranean|bistro|cafe/ };
    for (var k in T) if (T[k].test(c)) tags.push(k);
    if (!tags.length || (/\b(bar|pub|club|cocktails?|nightlife)\b/.test(c) && !/restaurant|bistro|grill|kitchen|seafood|meze/.test(c))) return null;
    return [tags.indexOf('meyhane') > -1 || tags.indexOf('fine') > -1 ? 'd' : tags.indexOf('breakfast') > -1 ? 'bl' : 'ld', tags.join(' '), null, null, '', '', ''];
  }
  // Places to eat for a meal, best first. want = cravings, at = minutes, used = ids already in the plan.
  function eats(venues, node, meal, q) {
    var areas = NEAR[node] || [], h = q.at / 60;
    return venues.map(function (v) {
      var e = EAT[v.id] || guess(v); if (!e || e[0].indexOf(meal) < 0) return null; var o = e[7] || {}, a = o.area || v.a, i = areas.indexOf(a); if (i < 0) return null;
      if (o.off && q.wd !== undefined && o.off.indexOf(q.wd) > -1) return null; if (o.m && (q.month < o.m[0] || q.month > o.m[1])) return null;
      if (e[2] !== null && (h < e[2] - 0.01 || h > e[3] - 1)) return null; if (v.id === 'the-rabbit-hole-beycik' && q.crave.indexOf('fine') < 0) return null; if (q.kids && v.id === '4-kose-restaurant-konyaalti') return null;
      var t = e[1].split(' '), hit = q.crave.filter(function (c) { return t.indexOf(c) > -1; }).length, s = hit * 5 - i * 2.2 + (e[2] !== null ? 2.6 : 0) + (e[5] ? 1 : 0) + (v.p && !v.ph ? 1 : -1);
      if (q.crave.length && !hit) s -= 2; if (q.kids) s += t.indexOf('kids') > -1 ? 2 : t.indexOf('meyhane') > -1 ? -2 : 0; if (meal === 'l') s += t.indexOf('local') > -1 ? 1.5 : t.indexOf('fine') > -1 ? -3 : 0;
      if (q.music && meal === 'd' && t.indexOf('music') > -1) s += 4; if (meal === 'b') s += t.indexOf('breakfast') > -1 ? 4 : -6; if (t.indexOf('fine') > -1 && q.crave.indexOf('fine') < 0) s -= 1.5; if (q.used[v.id]) s -= 9;
      return { v: Object.assign({}, v, { a: a }), s: s, order: e[4], price: e[5], note: e[6], open: e[2], close: e[3], tags: t };
    }).filter(Boolean).sort(function (x, y) { return y.s - x.s; });
  }
  var LOCAL = { city: 'Tahini piyaz with şiş köfte is the dish Antalya is proudest of.', konyaalti: 'Look for hibeş, a tahini, cumin and lemon dip from this coast.', lara: 'Look for hibeş, a tahini, cumin and lemon dip from this coast.', side: 'Manavgat sesame is famous. Try pumpkin with tahini for dessert.', belek: 'Pumpkin with tahini and walnuts is the local dessert.', finike: 'Finike oranges are ripe from December to February.' };

  // ---- After dinner ----------------------------------------------------------
  // [mood, title, text, place id or page, from, to, options]
  var EVE = {
    city: [['stroll', 'Clifftop walk to Hıdırlık Tower', 'Karaalioğlu Park, the tower and the lights of the bay. Flat, free and ten minutes from most tables.', 'hidirlik-tower', 18, 24], ['stroll', 'Old harbour after dark', 'Down the steps from Kaleiçi, past the boats, tea at the bottom.', 'antalya-old-harbour', 18, 24], ['music', 'Live fasıl at Deli Divane', 'The band starts at 20:00 and the dance show is around 22:15. Meyhane tables fill up at weekends.', '/restaurants/kaleici-deli-divane/', 20, 24], ['music', 'Jazz and soul at The 251 Soul', 'Inside the Akra hotel, open 17:00 to 01:00. Bands play on some nights, so ring first.', '/blog/antalya-nightlife/', 20, 25], ['quiet', 'Tea in a tulip glass, then bed', 'Any garden café inside the walls will do.', 'kaleici-old-town', 18, 23]],
    konyaalti: [['stroll', 'Along the beach promenade', 'Seven kilometres of seafront with cafés behind it. Walk one way, bus or taxi back.', 'konyaalti-beach', 18, 24], ['music', 'Live fasıl in Kaleiçi', 'Deli Divane has a band from 20:00. It’s a quick taxi into the old town.', '/restaurants/kaleici-deli-divane/', 20, 24], ['quiet', 'A tea by the sea', 'Pick a bench, listen to the pebbles.', 'konyaalti-beach', 18, 23]],
    lara: [['stroll', 'Sandland by night', 'LED lights and music change the sand sculptures after dark. Check tonight’s closing time first.', 'sandland-antalya', 17, 21], ['stroll', 'Kaleiçi after dark', 'The old town is at its best once the day trippers leave.', 'kaleici-old-town', 18, 24], ['music', 'Jazz and soul at The 251 Soul', 'At the Akra hotel on Lara Caddesi, open 17:00 to 01:00. Ring to ask who is playing.', '/blog/antalya-nightlife/', 20, 25], ['quiet', 'Your hotel’s beach', 'Shoes off, ten minutes, done.', 'lara-beach', 18, 23]],
    belek: [['stroll', 'Boat parade at The Land of Legends', 'Free evening shows on the Shopping Avenue in Kadriye, usually around 21:00 to 22:00.', 'the-land-of-legends-theme-park', 19, 23], ['music', 'Dinner show in Kadriye', 'MykOrini promises a sirtaki show. Ask which nights when you book.', '/restaurants/mykorini-the-land-of-legends/', 20, 24], ['quiet', 'A slow lap of the hotel gardens', 'You’re in a pine forest. Use it.', '/destinations/serik/', 18, 23]],
    side: [['stroll', 'Temple of Apollo, lit up', 'Five white columns by the water. Nobody charges you and nobody hurries you.', 'side-ancient-city', 18, 24], ['music', 'Live music at Side House Bar', 'An old stone house by the harbour, open from sunset.', '/restaurants/side-house-bar/', 19, 24], ['music', 'Karaoke at Hawaii', 'Every night, until 02:00. You’ve been warned.', '/restaurants/hawaii-restaurant-bar-side/', 21, 26], ['quiet', 'Ice cream on the harbour wall', 'Watch the boats come in.', 'side-ancient-city', 18, 23]],
    alanya: [['stroll', 'Harbour and Red Tower', 'Walk the harbour under the castle lights to the old shipyard.', 'alanya-red-tower-kizilkule', 18, 24], ['music', 'Late drink at ZIZI', 'On Cleopatra Beach, bar open until 01:00.', '/restaurants/zizi-beach-club-alanya/', 20, 25], ['quiet', 'Cleopatra Beach in the dark', 'Sand, waves, nobody selling anything.', 'cleopatra-beach', 18, 23]],
    kemer: [['stroll', 'Around Kemer marina', 'Boats on one side, bars on the other, mountains behind.', '/blog/things-to-do-in-kemer/', 18, 24], ['quiet', 'A quiet night under Tahtalı', 'Look up. There’s very little light behind the hotels.', '/blog/things-to-do-in-kemer/', 18, 23]],
    cirali: [['stroll', 'The Chimaera flames', 'Fire comes out of the rock, and it shows best after dark. Bring a torch and proper shoes.', 'olympos-and-the-chimaera-flames', 18, 23], ['quiet', 'Stars over the orange groves', 'From May to September the beach belongs to the turtles at night.', 'cirali-beach', 18, 23]],
    kas: [['stroll', 'Ancient theatre, then the lanes', 'Sit on 2,000-year-old steps facing Meis, then wander back through Uzun Çarşı.', 'antiphellos-ancient-theatre', 17, 23], ['music', 'Jazz at Lapero', 'Some nights have a band. Ask when you book.', '/restaurants/lapero-kas/', 20, 24], ['quiet', 'Tea by the harbour', 'Evenings in Kaş happen on the pavement.', '/destinations/kas/', 18, 23]],
    kalkan: [['stroll', 'Down to the harbour', 'Steep on the way down, steeper on the way back. Worth it.', '/blog/things-to-do-in-kalkan/', 18, 24], ['music', 'Live fasıl at Pruva', 'A harbour meyhane, open until 01:00.', '/restaurants/pruva-meyhane-kalkan/', 20, 25], ['quiet', 'One more on the roof', 'Dinner here is a rooftop thing. So is staying put.', '/blog/things-to-do-in-kalkan/', 18, 23]]
  };
  var MOODS = { stroll: 'A stroll and a view', music: 'Live music', show: 'A show or concert', quiet: 'An early night' };

  // Sunrise and sunset in Antalya (minutes, local time UTC+3), good to a couple of minutes.
  function sun(d) {
    var n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1 + 0.5), eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)), dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g), la = 36.89 * Math.PI / 180, ha = Math.acos(Math.cos(1.5853) / (Math.cos(la) * Math.cos(dec)) - Math.tan(la) * Math.tan(dec)) * 180 / Math.PI, noon = 720 - 4 * 30.7 - eq + 180;
    return { up: Math.round(noon - 4 * ha), down: Math.round(noon + 4 * ha) };
  }
  return { eats: eats, EAT: EAT, CRAVE: CRAVE, EVE: EVE, MOODS: MOODS, LOCAL: LOCAL, sun: sun, guess: guess };
});
