'use strict';
// Questions on /distances/. Kilometres and minutes come from js/ta-core.js, the same source as the tool on the page.
const core = require('../js/ta-core.js');
const leg = (a, b) => { const l = core.leg(a, b); return [core.kms(l.km), core.mins(l.min)]; };
const words = t => t.replace(/(\d+) h (\d+) min/, (m, h, n) => `${h} hour${h === '1' ? '' : 's'} ${n} minutes`).replace(/(\d+) h\b/, '$1 hours').replace(/(\d+) min\b/, '$1 minutes');
const say = (a, b) => { const [km, min] = leg(a, b); return `${km}, about ${words(min)} by car`; };
const faq = [
  { q: 'How far is Side from Antalya Airport?', a: `${say('airport', 'side')}. Hotels in Sorgun and Kumköy are a few kilometres nearer or further.` },
  { q: 'How far is Belek from Antalya Airport?', a: `${say('airport', 'belek')}. Lara is nearer, at ${leg('airport', 'lara')[0]}.` },
  { q: 'How far is Alanya from Antalya Airport?', a: `${say('airport', 'alanya')}. If your hotel is east of Alanya, look at flights to Gazipaşa-Alanya Airport too.` },
  { q: 'How far is Kemer from Antalya Airport?', a: `${say('airport', 'kemer')}. The road goes around the city first.` },
  { q: 'How far is Kaş from Antalya?', a: `From the centre of Antalya it is ${say('city', 'kas')}. From the airport it is ${leg('airport', 'kas')[0]}.` },
  { q: 'How far is Kalkan from Antalya Airport?', a: `${say('airport', 'kalkan')}. Dalaman Airport is closer to Kalkan.` }
];
module.exports = { faq, checked: '2026-12-27' };
