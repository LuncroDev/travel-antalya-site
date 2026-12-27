'use strict';
// Prices behind the trip cost tool on /blog/is-antalya-expensive-…/. The same sums stand in that article ("What a day costs").
// food = lira for one adult for one day, from the menus named there. ticket = Perge, €11, a middle price for ancient sites.
const core = require('../js/ta-core.js');
const prices = { food: { allin: 0, simple: 350 + 200 + 250 + 580 + 3 * 45, comfy: 840 + 150 + 600 + 2 * 275 + 1000 }, shortRide: 5, ticket: 11 };
const fares = require('./fares.json');
// The picture behind the total changes with the place. Ids from editorialPhotos.json.
const PHOTO = {
  city: ['kaleici-marina', 'Boats in the old harbour of Antalya below Kaleiçi'], konyaalti: ['konyaalti-cliffs', 'Konyaaltı Beach and the blue bay seen from the cliffs'], lara: ['lower-duden-coast', 'Lower Düden Waterfall dropping into the sea on the Lara road'],
  belek: ['regnum-carya-golf-2022', 'Golf course among pines in Belek'], side: ['side-apollo', 'Columns of the Temple of Apollo by the sea in Side at dusk'], alanya: ['alanya-kleopatra', 'Kleopatra Beach and the city of Alanya from above'],
  kemer: ['kemer-marina', 'Kemer marina with snow on the mountains behind'], kas: ['kas-harbour', 'Fishing boats in the harbour of Kaş'], kalkan: ['kalkan-harbour', 'The beach beside Kalkan harbour']
};
const day = k => Math.round(prices.food[k] / fares.eur);
module.exports = {
  prices, fares, months: core.MONTHS,
  // Small crops of photos that are already on the restaurant and hotel pages (see vibeSet.js).
  eating: [
    { id: 'simple', name: 'Simple and local', day: day('simple'), photo: '/images/vibes/food-local.webp', alt: 'Grilled köfte on flatbread with a bowl of salad' },
    { id: 'comfy', name: 'Good restaurants', day: day('comfy'), photo: '/images/vibes/food-meyhane.webp', alt: 'A table full of small meze plates' },
    { id: 'allin', name: 'All-inclusive', day: 0, photo: '/images/vibes/stay-beach.webp', alt: 'Hotel beach with rows of white umbrellas' }
  ],
  bases: Object.entries(core.BASES).filter(([id]) => id !== 'cirali').map(([id, v]) => ({ id, name: { city: 'Antalya city', lara: 'Lara' }[id] || v[0], photo: PHOTO[id][0], alt: PHOTO[id][1] }))
};
