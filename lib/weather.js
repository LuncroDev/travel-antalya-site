'use strict';
// Turns MET Norway's locationforecast into the few numbers the weather strip shows.
const PLACES = { city: [36.8841, 30.7056], lara: [36.855, 30.862], belek: [36.862, 31.056], side: [36.767, 31.389], alanya: [36.544, 31.999], kemer: [36.597, 30.56], kas: [36.202, 29.641], kalkan: [36.265, 29.414] };
const day = iso => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' });
const hour = iso => Number(new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit' }).slice(0, 2));

function summarise(met) {
  const series = met.properties.timeseries, first = series[0].data, days = new Map();
  for (const s of series) {
    const key = day(s.time), h = hour(s.time), one = s.data.next_1_hours, next = s.data.next_6_hours || one, now = s.data.instant.details;
    const d = days.get(key) || { date: key, high: -99, low: 99, rain: 0, wind: 0, symbol: '', at: 99, from: h };
    const t = now.air_temperature;
    d.high = Math.max(d.high, t, next?.details?.air_temperature_max ?? -99); d.low = Math.min(d.low, t);
    // Hourly steps carry one hour of rain, later steps six, so nothing is counted twice.
    d.rain += (one || next)?.details?.precipitation_amount || 0;
    d.wind = Math.max(d.wind, now.wind_speed || 0);
    // The picture of the day is the forecast nearest to noon.
    if (next?.summary?.symbol_code && Math.abs(h - 12) < d.at) { d.at = Math.abs(h - 12); d.symbol = next.summary.symbol_code; }
    days.set(key, d);
  }
  const now = first.instant.details;
  return {
    updated: met.properties.meta.updated_at,
    now: { temp: now.air_temperature, wind: now.wind_speed, symbol: (first.next_1_hours || first.next_6_hours).summary.symbol_code },
    // A last day that only has its small hours would show a false high, so it is left out.
    days: [...days.values()].filter((d, i) => d.symbol && (!i || d.at <= 4)).slice(0, 9).map(({ at, ...d }) => ({ ...d, rain: Math.round(d.rain * 10) / 10 }))
  };
}
module.exports = { PLACES, summarise };
