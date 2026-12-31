'use strict';
// Lists for /events/ and /events/past/, and search data for events with checked dates.
const { eventStatus, eventDate, todayInAntalya } = require('./events');
const { absoluteUrl } = require('./content');
const districts = require('../_data/destinations.json');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Plays, stand-up and children's theatre are in Turkish; `language_free: true` in the front matter moves a show up to the visitors' list.
const TURKISH = ['Theatre', 'Comedy', 'Family'];
const inTurkish = d => TURKISH.includes(d.category) && d.language_free !== true;
const live = (items, today) => (items || []).filter(e => ['current', 'upcoming'].includes(eventStatus(e.data, today)));

// [{ id: '2027-01', label: 'January 2027', items }] for one of the two lists: 'visitor' or 'turkish'.
function eventsByMonth(items, group, today = todayInAntalya()) {
  const months = new Map();
  for (const e of live(items, today)) {
    if (inTurkish(e.data) !== (group === 'turkish')) continue;
    const start = eventDate(e.data.start_date), id = (start < today ? today : start).slice(0, 7);
    if (!months.has(id)) months.set(id, { id, label: `${MONTHS[Number(id.slice(5)) - 1]} ${id.slice(0, 4)}`, items: [] });
    months.get(id).items.push(e);
  }
  return [...months.values()].sort((a, b) => a.id.localeCompare(b.id));
}
const pastEvents = items => (items || []).filter(e => eventStatus(e.data) === 'archive').sort((a, b) => eventDate(b.data.start_date).localeCompare(eventDate(a.data.start_date)));
const openEvents = items => (items || []).filter(e => ['awaiting', 'uncertain', 'cancelled'].includes(eventStatus(e.data)));
// Category pages: what is still to come first, then past editions, newest first.
const upcomingFirst = items => [...live(items), ...openEvents(items), ...pastEvents(items)];

// Cards stay short: the start time only, and an entry note only where not everyone can walk in (trade fairs, tournaments) or the date is in doubt.
const cardTime = d => d.date_verified === true ? (String(d.time_display || '').match(/^\d{1,2}:\d{2}(?:\s*[–-]\s*\d{1,2}:\d{2})?/) || [''])[0] : '';
function cardNote(d) {
  if (!d.admission_note) return '';
  if (d.status_uncertain === true || d.cancelled === true) return d.admission_note;
  if (!['Trade fairs', 'Sports'].includes(d.category)) return '';
  const first = String(d.admission_note).match(/^.*?[.!?](?=\s|$)/);
  return first && first[0].length <= 170 ? first[0] : '';
}

const TYPE = { Concerts: 'MusicEvent', 'Ballet & music': 'MusicEvent', Theatre: 'TheaterEvent', Comedy: 'ComedyEvent', Family: 'ChildrensEvent', Sports: 'SportsEvent', Festivals: 'Festival', 'Trade fairs': 'ExhibitionEvent' };
// Who is on stage: `performers` holds names, or { name, type } for a band, an orchestra or a company.
const PERFORMERS = ['Person', 'MusicGroup', 'DanceGroup', 'TheaterGroup', 'PerformingGroup'];
const performers = d => (Array.isArray(d.performers) ? d.performers : []).map(p => typeof p === 'string' ? { name: p, type: 'Person' } : { type: 'PerformingGroup', ...p }).filter(p => p.name);
const performerNames = d => performers(d).map(p => p.name).join(', ');
// `tickets` holds what the seller's page showed on the day in `checked`. The page prints it with that date and the search data repeats it.
const AVAILABLE = { on_sale: 'InStock', sold_out: 'SoldOut' };
const TICKET_STATUS = ['on_sale', 'sold_out', 'not_yet_on_sale', 'none'];
const CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];
const longDate = day => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'));
function ticketPrice(d) {
  const { price_from: n, currency } = d.tickets || {};
  if (typeof n !== 'number') return '';
  if (n === 0) return 'Free';
  const sum = n.toLocaleString('en-GB', Number.isInteger(n) ? {} : { minimumFractionDigits: 2 });
  return 'From ' + (currency === 'TRY' ? `${sum} TL` : ({ EUR: '€', USD: '$', GBP: '£' })[currency] + sum);
}
function ticketState(d) {
  const t = d.tickets || {}, opens = String(t.sale_opens || '').match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/), day = eventDate(t.checked);
  if (!day) return '';
  if (t.status === 'not_yet_on_sale') return opens ? `On sale from ${longDate(opens[1])}, ${opens[2]}` : `Not on sale yet on ${longDate(day)}`;
  if (t.status === 'none') return `No tickets published by ${longDate(day)}`;
  return `${t.status === 'sold_out' ? 'Sold out' : t.status === 'on_sale' ? 'On sale' : 'Checked'} on ${longDate(day)}${opens ? `; sales opened on ${longDate(opens[1])}, ${opens[2]}` : ''}`;
}
function offer(d) {
  const t = d.tickets || {}, link = d.ticket_url || d.booking_url;
  if (d.cancelled === true || !link || (typeof t.price_from !== 'number' && !AVAILABLE[t.status])) return null;
  const out = { '@type': 'Offer', url: link };
  if (typeof t.price_from === 'number') { out.price = t.price_from; out.priceCurrency = t.currency; }
  if (AVAILABLE[t.status]) out.availability = `https://schema.org/${AVAILABLE[t.status]}`;
  if (t.sale_opens) out.validFrom = `${t.sale_opens}:00+03:00`;
  return out;
}
// Local time `minutes` after a start such as 2027-01-10 20:30.
const later = (day, h, m, minutes) => new Date(Date.UTC(...day.split('-').map((x, i) => i === 1 ? x - 1 : Number(x)), Number(h), Number(m) + minutes)).toISOString().slice(0, 19) + '+03:00';

// Only for dates that are checked and still to come. Never adds a fact the page does not show: a missing one is left out, not guessed.
function eventSchema(d, url, photo, today = todayInAntalya()) {
  const cancelled = d.cancelled === true && d.date_verified === true && (eventDate(d.end_date) || eventDate(d.start_date)) >= today;
  if (!cancelled && !['current', 'upcoming'].includes(eventStatus(d, today))) return null;
  const start = eventDate(d.start_date), end = eventDate(d.end_date), time = String(d.time_display || '').match(/^(\d{1,2}):(\d{2})\b/);
  const oneDay = !end || end === start, before = eventDate(d.previous_start_date);
  const district = districts.find(x => x.slug === d.district_slug);
  const out = {
    '@type': TYPE[d.category] || 'Event', '@id': url + '#event', name: d.title, description: d.excerpt, url,
    startDate: time && oneDay ? `${start}T${time[1].padStart(2, '0')}:${time[2]}:00+03:00` : start,
    eventStatus: `https://schema.org/${cancelled ? 'EventCancelled' : before ? 'EventRescheduled' : 'EventScheduled'}`, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: d.venue, address: { '@type': 'PostalAddress', ...(district ? { addressLocality: district.name } : {}), addressRegion: 'Antalya', addressCountry: 'TR' } }
  };
  if (before && !cancelled) out.previousStartDate = before;
  if (!oneDay) out.endDate = end;
  else if (time && Number(d.running_time) > 0 && String(d.time_display).match(/\d{1,2}:\d{2}/g).length === 1) { out.duration = `PT${Number(d.running_time)}M`; out.endDate = later(start, time[1], time[2], Number(d.running_time)); }
  if (photo && photo.src) out.image = absoluteUrl(photo.src);
  if (d.organizer) out.organizer = { '@type': 'Organization', name: d.organizer, ...(d.organizer_url ? { url: d.organizer_url } : {}) };
  const stage = performers(d).map(p => ({ '@type': p.type, name: p.name }));
  if (stage.length) out.performer = stage;
  const o = offer(d);
  if (o) out.offers = o;
  return out;
}
module.exports = { cardTime, cardNote, eventsByMonth, pastEvents, openEvents, upcomingFirst, eventSchema, inTurkish, performerNames, ticketPrice, ticketState, PERFORMERS, TICKET_STATUS, CURRENCIES };
