'use strict';
// Month picker ("Which month suits you?"). Temperatures, rain, sun and sea: Turkish weather service (MGM), Antalya station.
// Rental car prices: _data/fares.json. The 0–100 fit is our own reading of these numbers; the rules are below.
const fares = require('./fares.json');
const HI = [15.0, 15.6, 18.0, 21.4, 25.7, 30.8, 34.2, 34.1, 31.2, 26.6, 21.4, 16.7], LO = [6.1, 6.4, 8.1, 11.3, 15.3, 19.7, 22.9, 22.9, 19.6, 15.4, 10.9, 7.7];
const WET = [12.36, 10.35, 8.53, 6.44, 5.18, 2.53, 0.54, 0.55, 1.71, 5.38, 7.48, 11.91], SUN = [4.9, 5.7, 6.7, 7.9, 9.7, 11.1, 11.7, 11.1, 9.7, 7.8, 6.3, 4.8], SEA = [16.7, 16.0, 16.6, 18.1, 20.8, 23.9, 26.7, 28.1, 27.0, 24.6, 21.4, 18.5];
const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ramp = (x, a, b) => clamp((x - a) / (b - a));
const dry = i => 1 - 0.55 * ramp(WET[i], 2, 13);
const car = i => (fares.rental.perDay[i][0] + fares.rental.perDay[i][1]) / 2, lowCar = Math.min(...NAMES.map((n, i) => car(i))), highCar = Math.max(...NAMES.map((n, i) => car(i)));
// How busy the coast is, 0 empty to 1 full: school holidays, Easter and Türkiye's own holidays (our estimate).
const BUSY = [0.1, 0.1, 0.3, 0.45, 0.6, 0.8, 1, 1, 0.75, 0.65, 0.25, 0.2];
// Golf: the clubs' own seasons (spring and autumn cards), rain and heat.
const GOLF = [0.6, 0.65, 0.95, 1, 0.9, 0.4, 0.15, 0.15, 0.6, 1, 1, 0.65];
const fit = {
  swim: i => ramp(SEA[i], 19, 25) * (0.75 + 0.25 * dry(i)),
  ruins: i => ramp(HI[i], 10, 20) * (1 - 0.85 * ramp(HI[i], 27, 34)) * dry(i),
  hike: i => ramp(HI[i], 8, 17) * (1 - 0.95 * ramp(HI[i], 23, 32)) * dry(i),
  golf: i => GOLF[i],
  cheap: i => 1 - 0.85 * (car(i) - lowCar) / (highCar - lowCar),
  quiet: i => 1 - 0.9 * BUSY[i],
  sun: i => 0.5 * ramp(SUN[i], 4, 11) + 0.5 * (1 - ramp(WET[i], 1, 12))
};
const likes = [['swim', 'Swimming'], ['sun', 'Sun, no rain'], ['ruins', 'Ruins and old towns'], ['hike', 'Hiking'], ['golf', 'Golf'], ['cheap', 'Low prices'], ['quiet', 'Fewer people']];
const TEXT = [
  ['Empty ruins, orange trees in fruit and the lowest prices of the year.', 'It rains on about 12 days, and the sea is for the brave.', '/blog/is-january-a-bad-time-to-visit-antalya-weather-explained-honestly/'],
  ['Mild days for walking, and flowers in the hills by the end of the month.', 'Ramadan runs from 8 February to 8 March in 2027. Tourist restaurants stay open.', '/blog/what-is-antalya-weather-really-like-in-february/'],
  ['Green hills, comfortable walks and the start of the golf season.', 'Ramazan Bayramı, a public holiday, is on 9–11 March 2027. The sea is still cold.', '/blog/antalya-weather-in-march-can-you-enjoy-the-city-yet/'],
  ['Warm days, wild flowers and the Runtalya marathon on 4 April.', 'Museum prices are expected to rise on 1 April. Hotel pools may not be heated.', '/blog/is-antalya-weather-good-in-april-for-a-holiday-or-too-risky/'],
  ['Long, warm days, open beaches and a sea that turns pleasant.', 'Kurban Bayramı, 16–19 May 2027, fills hotels and roads.', '/blog/is-may-one-of-the-best-months-for-antalya-weather/'],
  ['Beach weather every day, a warm sea and light until after eight.', 'Too hot for ruins at midday. Go before ten.', '/blog/antalya-weather-in-june-perfect-summer-or-too-hot-to-explore/'],
  ['Sun, sun, sun. Water parks, boats and beach clubs are all open.', 'Highs of 34°C, full hotels and the dearest rental cars.', '/blog/how-extreme-is-antalya-weather-in-july-for-tourists/'],
  ['The warmest sea of the year, 28°C, and long evenings outside.', 'The heat stays at night. Book everything early.', '/blog/antalya-weather-in-august-can-you-still-enjoy-outdoor-activities/'],
  ['A bath-warm sea, softer light and opera at the Aspendos theatre.', 'Still above 30°C in the first half of the month.', '/blog/is-september-the-sweet-spot-for-antalya-weather/'],
  ['Swim in the morning, see ruins in the afternoon. Festivals in the old town.', 'The first rain showers arrive, often at the end of the month.', '/blog/antalya-weather-in-october-summer-feel-or-start-of-autumn/'],
  ['Sunny walking weather, good golf and quiet hotels.', 'Beach bars close. It gets dark before six.', '/blog/is-antalya-weather-pleasant-in-november-or-already-winter/'],
  ['Piano festival, winter hotel offers and snow on the mountains behind the beach.', 'About 12 rainy days and the shortest days of the year.', '/blog/is-december-too-cold-in-antalya-weather-rain-sea-conditions/']
];
const months = NAMES.map((name, i) => ({
  name, short: name.slice(0, 3), hi: Math.round(HI[i]), lo: Math.round(LO[i]), sea: Math.round(SEA[i]), wet: WET[i] < 1 ? 'under 1' : String(Math.round(WET[i])), sun: SUN[i].toFixed(1), car: fares.rental.perDay[i].join('–'),
  good: TEXT[i][0], mind: TEXT[i][1], href: TEXT[i][2], fit: Object.fromEntries(Object.entries(fit).map(([k, f]) => [k, Math.round(100 * clamp(f(i)))]))
}));
module.exports = { likes, months };
