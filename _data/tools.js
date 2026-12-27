// Options for the interactive tools, read from the planning core so the forms never drift from it.
const core = require('../js/ta-core');
const pairs = o => Object.entries(o).map(([id, v]) => ({ id, name: Array.isArray(v) ? v[0] : v.label || v }));
module.exports = {
  bases: pairs(core.BASES), roadtrips: pairs(core.ROADTRIPS), interests: pairs(core.INTERESTS), months: core.MONTHS,
  climate: core.CLIMATE.map((c, i) => ({ month: core.MONTHS[i], day: Math.round(c[0]), sea: Math.round(c[3]), rain: c[2] < 1 ? 'under 1' : String(Math.round(c[2])) })),
  // Ready-made plans shown on /trip-planner/ (also readable without JavaScript).
  samples: [
    { title: 'Three days in the city', text: 'Old streets, a temple by the sea, one great theatre.', photo: 'kaleici-marina', q: { days: 3, base: 'city', month: 5, who: 'couple', likes: ['oldtown', 'history'], pace: 'steady', car: true } },
    { title: 'Five days with kids', text: 'Sand first, short drives, nothing that ends in tears.', photo: 'side-temple', q: { days: 5, base: 'side', month: 6, who: 'family', likes: ['beach', 'family'], pace: 'easy', car: true } },
    { title: 'A week on the coast road', text: 'Olympos, Kaş and Kalkan, with a new bed every night or two.', photo: 'kaputas-beach', q: { days: 7, base: 'west', month: 9, who: 'couple', likes: ['beach', 'nature'], pace: 'steady', car: true } }
  ],
  cards: [
    { href: '/trip-planner/', title: 'Trip planner', text: 'Say what you like. Get each day on a map.', photo: 'commons-antalya-varyant', cta: 'Plan my days' },
    { href: '/beaches/', title: 'Beach finder', text: 'Sand or pebbles, free or quiet: 17 beaches.', photo: 'kaputas-beach', cta: 'Find my beach' },
    { href: '/where-to-stay/', title: 'Where to stay', text: 'Six quick taps to the right area for you.', photo: 'kalkan-harbour', cta: 'Find my area' },
    { href: '/distances/', title: 'How far is it?', text: 'Drive times between every town and sight.', photo: 'commons-tahtali-cirali-strand', cta: 'Check a drive' },
    // `hub`: only on /plan-your-trip/, which lists every tool. The other pages keep one row of four.
    { href: '/blog/what-is-the-best-time-to-visit-antalya-for-ideal-weather/#mp-title', title: 'Which month?', text: 'Heat, sea and prices. Pick what matters to you.', photo: 'kemer-marina', hub: true },
    { href: '/blog/is-antalya-expensive-for-tourists-cost-of-travel-explained/#tc-title', title: 'Trip cost', text: 'Your days, your style, the total in euros.', photo: 'commons-menemen-varuna-gezgin-cafe-kaleici-old-town-antalya-turkey', hub: true },
    { href: '/time-in-antalya/', title: 'Time in Antalya', text: 'The clock, the light and the time at home.', photo: 'commons-clock-tower-antalya', hub: true }
  ]
};
