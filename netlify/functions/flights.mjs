// GET /api/flights: arrivals and departures at Antalya Airport for the next 23 hours, from AeroDataBox (RapidAPI).
// The board is read from the source by one visitor's request and stored for all the others, so the number of paid
// calls follows the clock and never the number of visitors. The key lives in Netlify only (AERODATABOX_KEY).
import { getStore } from '@netlify/blobs';
import flights from '../../lib/flights.js';
import features from '../../_data/features.js';

const HOST = 'aerodatabox.p.rapidapi.com', json = { type: 'json' };
// near: minutes between two looks at the next 11 hours. far: the same for the 12 hours after that.
// calls: the most calls in a month. Each costs two units; the free plan has 400 units, Pro 5,000.
const PLAN = { basic: { near: 240, far: 720, calls: 190, retry: 5 }, pro: { near: 22, far: 360, calls: 2400, retry: 5 } }[features.flightPlan];

async function ask(from, to) {
  const q = 'direction=Both&withLeg=true&withCancelled=true&withCodeshared=true&withCargo=false&withPrivate=false';
  const r = await fetch(`https://${HOST}/flights/airports/iata/AYT/${flights.local(from)}/${flights.local(to)}?${q}`, {
    headers: { 'X-RapidAPI-Key': process.env.AERODATABOX_KEY || '', 'X-RapidAPI-Host': HOST }, signal: AbortSignal.timeout(15000)
  });
  if (r.status === 204) return {};
  if (!r.ok) throw new Error(`AeroDataBox ${r.status}`);
  return r.json();
}
// Only one request may go to the source at a time, and never more often than the plan allows.
async function mayAsk(store, now, calls) {
  const last = await store.getWithMetadata('turn', json), month = new Date(now * 6e4).toISOString().slice(0, 7), used = last && last.data.month === month ? last.data.calls : 0;
  if (last && now - last.data.at < PLAN.retry || used + calls > PLAN.calls) return false;
  return (await store.setJSON('turn', { at: now, month, calls: used + calls }, last ? { onlyIfMatch: last.etag } : { onlyIfNew: true })).modified;
}

export default async req => {
  const now = Math.floor(Date.now() / 6e4), store = getStore({ name: 'flights', consistency: 'strong' });
  try {
    const kept = {}; await Promise.all(['near', 'far'].map(async k => { kept[k] = await store.get(k, json); }));
    const due = ['near', 'far'].filter(k => !kept[k] || now - kept[k].at >= PLAN[k]);
    if (due.length && await mayAsk(store, now, due.length)) for (const k of due) {
      const from = k === 'near' ? now - 60 : now + 659;
      try { const raw = await ask(from, from + 719), fresh = flights.board(raw, now); await store.setJSON(k, fresh); kept[k] = fresh; await store.setJSON('raw-' + k, raw); } catch (e) { console.error('flights', k, e.message); await store.setJSON('error', { at: now, k, say: e.message }); }
      // The source answers one call a second.
      if (k !== due.at(-1)) await new Promise(r => setTimeout(r, 1200));
    }
    if (new URL(req.url).searchParams.has('look')) return Response.json({ near: await store.get('raw-near', json), far: await store.get('raw-far', json), turn: await store.get('turn', json), error: await store.get('error', json) }, { headers: { 'Cache-Control': 'no-store' } });
    // A board from half a day ago would mislead more than it helps.
    if (!kept.near || now - kept.near.at > 720) throw new Error('no recent board');
    const wait = Math.max(60, Math.min(600, (PLAN.near - (now - kept.near.at)) * 60));
    return Response.json(flights.join(kept.near, kept.far), { headers: { 'Cache-Control': 'public, max-age=60', 'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${wait}, stale-while-revalidate=600` } });
  } catch (e) {
    console.error('flights', e.message);
    return Response.json({ error: 'No board right now' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
export const config = { path: '/api/flights', method: 'GET', rateLimit: { action: 'rate_limit', windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
