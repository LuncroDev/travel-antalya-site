'use strict';
// Prices behind the trip cost tool on /blog/is-antalya-expensive-…/. The same sums stand in that article ("What a day costs").
// food = lira for one adult for one day, from the menus named there. ticket = Perge, €11, a middle price for ancient sites.
const core = require('../js/ta-core.js');
module.exports = {
  prices: { food: { allin: 0, simple: 350 + 200 + 250 + 580 + 3 * 45, comfy: 840 + 150 + 600 + 2 * 275 + 1000 }, shortRide: 5, ticket: 11 },
  bases: Object.entries(core.BASES).filter(([id]) => id !== 'cirali').map(([id, v]) => ({ id, name: { city: 'Antalya city', lara: 'Lara' }[id] || v[0] })),
  months: core.MONTHS, fares: require('./fares.json')
};
