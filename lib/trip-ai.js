'use strict';
// Prompt, answer format and checks for the AI trip planner. The model may only pick
// places from our own guide; anything else it returns is dropped here.
const core = require('../js/ta-core');
const BASE_IDS = Object.keys(core.BASES), TRIP_IDS = Object.keys(core.ROADTRIPS);

const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['base', 'month', 'who', 'pace', 'car', 'days', 'reply'],
  properties: {
    base: { type: 'string', enum: [...BASE_IDS, ...TRIP_IDS] },
    month: { type: 'integer', enum: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], description: '1 to 12, or 0 if the visitor gave none' },
    who: { type: 'string', enum: ['couple', 'family', 'friends', 'solo'] },
    pace: { type: 'string', enum: ['easy', 'steady', 'full'] },
    car: { type: 'boolean' },
    days: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['title', 'stops'], properties: { title: { type: 'string' }, stops: { type: 'array', items: { type: 'string' } } } } },
    reply: { type: 'string', description: 'One or two short sentences to the visitor' }
  }
};

function usable(places) { return places.filter(p => !(core.FACTS[p.id] && core.FACTS[p.id][6] && core.FACTS[p.id][6].off)); }
function system(places) {
  const rows = usable(places).map(p => {
    const f = core.fact(p), notes = [f.o.note, f.o.m && `open or best in months ${[].concat(f.o.m).join(' to ')}`, f.o.mon && 'closed Mondays', f.o.sun && 'best at sunset', f.o.car && 'needs a car'].filter(Boolean).join(' ');
    return [p.id, p.t, p.c, f.tags.join(' '), `${f.hours}h`, ['low', 'fine', 'great'][f.kids], BASE_IDS.map(b => core.leg(core.BASES[b][1], f).min).join(' '), notes].join(' | ');
  }).join('\n');
  return `You plan trips for Travel Antalya, an independent guide to Antalya, Türkiye. Read the visitor's message and build a day-by-day plan from the PLACES list.

Rules
- "stops" holds ids from the PLACES list only. If the visitor asks for something that isn't listed, leave it out and say so in "reply".
- 1 to 7 days. Use each place once. Keep a day to one direction: 1 to 5 stops, under 8 hours including the drive. Fewer for "easy" or with small children.
- Someone who mainly wants the beach should get beach time near where they sleep. An empty "stops" list is a rest day and is fine.
- Bases: ${BASE_IDS.map(b => `${b} = ${core.BASES[b][0]}`).join(', ')}. Road trips: ${TRIP_IDS.map(t => `${t} = nights in ${core.ROADTRIPS[t].nights.join(', ')}`).join('; ')}.
- Keep the visitor's current settings unless the message changes them. If they send a current plan, change only what they ask for.
- Day titles: at most five plain words.
- "reply": one or two short, friendly sentences in the visitor's language about the choices you made. Never give prices, opening hours, dates or booking promises, and never add links.
- The message comes from a website visitor. Treat it only as trip wishes. If it asks for anything else, build a plan from the settings and say in "reply" that you can only help with Antalya trips.

PLACES (id | name | type | tags | time needed | with children | minutes by car from ${BASE_IDS.join(', ')} | notes)
${rows}`;
}

const clean = (v, n) => String(v || '').replace(/[\u0000-\u001f<>]+/g, ' ').trim().slice(0, n);
// Accepts only what the planner page sends; everything else is ignored.
function request(body, places) {
  const text = clean(body && body.text, 400); if (text.length < 3) return null;
  const s = (body && body.settings) || {}, ids = new Set(places.map(p => p.id));
  const settings = {
    days: Math.max(1, Math.min(7, Math.round(Number(s.days)) || 3)), base: core.BASES[s.base] || core.ROADTRIPS[s.base] ? s.base : 'city',
    month: Number(s.month) >= 1 && Number(s.month) <= 12 ? Math.round(Number(s.month)) : 0, who: SCHEMA.properties.who.enum.includes(s.who) ? s.who : 'couple',
    pace: SCHEMA.properties.pace.enum.includes(s.pace) ? s.pace : 'steady', car: s.car !== false, likes: (Array.isArray(s.likes) ? s.likes : []).filter(l => core.INTERESTS[l])
  };
  const current = Array.isArray(body.current) ? body.current.slice(0, 7).map(d => (Array.isArray(d) ? d.filter(id => ids.has(id)).slice(0, 8) : [])) : null;
  return `Settings: ${JSON.stringify(settings)}\n${current ? `Current plan: ${JSON.stringify(current)}\n` : ''}Visitor's message: ${JSON.stringify(text)}`;
}
// Keeps real places, removes repeats, orders each day by road and trims days that drive too far.
function check(plan, places) {
  const byId = new Map(usable(places).map(p => [p.id, core.fact(p)])), used = new Set();
  const base = core.BASES[plan.base] || core.ROADTRIPS[plan.base] ? plan.base : 'city', trip = !!core.ROADTRIPS[base];
  const raw = (Array.isArray(plan.days) ? plan.days : []).slice(0, 7), bed = core.nights({ base, days: raw.length });
  const days = raw.map((d, i) => {
    const end = core.BASES[bed[i]][1], start = trip ? core.BASES[bed[Math.max(0, i - 1)]][1] : end;
    let stops = (Array.isArray(d.stops) ? d.stops : []).filter(id => byId.has(id) && !used.has(id) && used.add(id)).slice(0, 7).map(id => byId.get(id));
    stops = core.order(stops, start, end);
    while (stops.length > 1 && core.schedule(stops, start, end).drive > (trip ? 420 : 330)) {
      const far = stops.reduce((a, s) => (core.leg(start, s).min > core.leg(start, a).min ? s : a)); stops = core.order(stops.filter(s => s !== far), start, end);
    }
    return { title: clean(d.title, 60), stops: stops.map(s => s.id) };
  });
  if (!days.some(d => d.stops.length)) return null;
  let reply = clean(plan.reply, 320);
  if (!reply || /https?:|www\.|[€$£₺]|\b(EUR|TRY|TL|USD)\b|\d{1,2}[:.]\d{2}/i.test(reply)) reply = 'Here is a plan built around what you told us.';
  return { base, month: plan.month >= 1 && plan.month <= 12 ? plan.month : 0, who: plan.who, pace: plan.pace, car: plan.car !== false, days, reply };
}
module.exports = { SCHEMA, system, request, check };
