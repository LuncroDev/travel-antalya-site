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
const openEvents = items => (items || []).filter(e => ['awaiting', 'uncertain'].includes(eventStatus(e.data)));
// Category pages: what is still to come first, then past editions, newest first.
const upcomingFirst = items => [...live(items), ...openEvents(items), ...pastEvents(items)];

// Cards stay short: the start time only, and an entry note only where not everyone can walk in (trade fairs, tournaments) or the date is in doubt.
const cardTime = d => d.date_verified === true ? (String(d.time_display || '').match(/^\d{1,2}:\d{2}(?:\s*[–-]\s*\d{1,2}:\d{2})?/) || [''])[0] : '';
function cardNote(d) {
  if (!d.admission_note) return '';
  if (d.status_uncertain === true) return d.admission_note;
  if (!['Trade fairs', 'Sports'].includes(d.category)) return '';
  const first = String(d.admission_note).match(/^.*?[.!?](?=\s|$)/);
  return first && first[0].length <= 170 ? first[0] : '';
}

const TYPE = { Concerts: 'MusicEvent', 'Ballet & music': 'MusicEvent', Theatre: 'TheaterEvent', Comedy: 'ComedyEvent', Family: 'ChildrensEvent', Sports: 'SportsEvent', Festivals: 'Festival', 'Trade fairs': 'ExhibitionEvent' };
// Only for dates that are checked and still to come. Never adds a price or a time the page does not have.
function eventSchema(d, url, photo) {
  if (!['current', 'upcoming'].includes(eventStatus(d))) return null;
  const start = eventDate(d.start_date), end = eventDate(d.end_date), time = String(d.time_display || '').match(/^(\d{1,2}):(\d{2})\b/);
  const district = districts.find(x => x.slug === d.district_slug);
  const out = {
    '@type': TYPE[d.category] || 'Event', '@id': url + '#event', name: d.title, description: d.excerpt, url,
    startDate: time && (!end || end === start) ? `${start}T${time[1].padStart(2, '0')}:${time[2]}:00+03:00` : start,
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: d.venue, address: { '@type': 'PostalAddress', ...(district ? { addressLocality: district.name } : {}), addressRegion: 'Antalya', addressCountry: 'TR' } }
  };
  if (end && end !== start) out.endDate = end;
  if (photo && photo.src) out.image = absoluteUrl(photo.src);
  if (d.ticket_url) out.offers = { '@type': 'Offer', url: d.ticket_url };
  return out;
}
module.exports = { cardTime, cardNote, eventsByMonth, pastEvents, openEvents, upcomingFirst, eventSchema, inTurkish };
