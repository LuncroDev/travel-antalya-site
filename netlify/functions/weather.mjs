// GET /api/weather?place=city: MET Norway forecast (CC BY 4.0), cached at the CDN so the
// free service sees one request per place every half hour, however many visitors we have.
import weather from '../../lib/weather.js';

export default async req => {
  const at = weather.PLACES[new URL(req.url).searchParams.get('place') || 'city'];
  if (!at) return Response.json({ error: 'Unknown place' }, { status: 404 });
  try {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${at[0]}&lon=${at[1]}`, {
      headers: { 'User-Agent': 'travel-antalya.com/1.0 https://travel-antalya.com/contact/' }, signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) throw new Error(`MET ${r.status}`);
    return Response.json(weather.summarise(await r.json()), {
      headers: {
        'Cache-Control': 'public, max-age=900',
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=1800, stale-while-revalidate=7200',
        'Netlify-Vary': 'query=place'
      }
    });
  } catch (e) {
    console.error('weather', e.message);
    return Response.json({ error: 'No forecast right now' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
};
export const config = { path: '/api/weather', method: 'GET' };
