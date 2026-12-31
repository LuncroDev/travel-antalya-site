// Event data for Google (JSON-LD): every field comes from the front matter, and the page shows the same facts.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const matter = require('gray-matter');
const { eventSchema, ticketPrice, ticketState, performerNames, PERFORMERS, TICKET_STATUS, CURRENCIES } = require('../lib/event-list');
const { eventStatus, eventDate, eventDateLabel, matchesEvent } = require('../lib/events');
const files = fs.readdirSync('content/events').filter(f => f.endsWith('.md'));
const events = files.map(f => ({ file: f, ...matter(fs.readFileSync('content/events/' + f, 'utf8')).data }));
const live = events.filter(e => ['current', 'upcoming'].includes(eventStatus(e)));
const URL = 'https://travel-antalya.com/events/x/', TODAY = '2026-12-31';
const show = { title: 'Show', excerpt: 'A show.', category: 'Theatre', venue: 'Hall', district_slug: 'muratpasa', date_verified: true, start_date: '2027-01-10', time_display: '20:30', ticket_url: 'https://seller.example/show',
  running_time: 210, organizer: 'Company', performers: ['Ayşe Yılmaz', { name: 'City Orchestra', type: 'MusicGroup' }], tickets: { status: 'on_sale', price_from: 1370, currency: 'TRY', checked: '2026-12-31' } };

test('a complete event fills every field Google asks for', () => {
  const s = eventSchema(show, URL, { src: '/images/x.jpg' }, TODAY);
  assert.equal(s.startDate, '2027-01-10T20:30:00+03:00');
  assert.equal(s.endDate, '2027-01-11T00:00:00+03:00'); // 210 minutes later, past midnight
  assert.equal(s.duration, 'PT210M');
  assert.equal(s.eventStatus, 'https://schema.org/EventScheduled');
  assert.deepEqual(s.organizer, { '@type': 'Organization', name: 'Company' });
  assert.deepEqual(s.performer, [{ '@type': 'Person', name: 'Ayşe Yılmaz' }, { '@type': 'MusicGroup', name: 'City Orchestra' }]);
  assert.deepEqual(s.offers, { '@type': 'Offer', url: show.ticket_url, price: 1370, priceCurrency: 'TRY', availability: 'https://schema.org/InStock' });
  assert.equal(ticketPrice(show), 'From 1,370 TL');
  assert.equal(ticketState(show), 'On sale on 31 December 2026');
  assert.equal(performerNames(show), 'Ayşe Yılmaz, City Orchestra');
});
test('what nobody published is left out, not guessed', () => {
  const s = eventSchema({ ...show, running_time: undefined, organizer: '', performers: [], tickets: undefined }, URL, null, TODAY);
  for (const key of ['endDate', 'duration', 'organizer', 'performer', 'offers', 'image']) assert.equal(key in s, false, key);
  assert.equal(eventSchema({ ...show, tickets: { status: 'none', checked: TODAY } }, URL, null, TODAY).offers, undefined);
  const priced = eventSchema({ ...show, tickets: { price_from: 0, currency: 'TRY', checked: TODAY } }, URL, null, TODAY).offers;
  assert.equal(priced.price, 0); assert.equal('availability' in priced, false); assert.equal('validFrom' in priced, false);
  assert.equal('endDate' in eventSchema({ ...show, time_display: '15:30 and 21:00' }, URL, null, TODAY), false);
});
test('sales dates, sold out, moved and cancelled events', () => {
  const soon = { ...show, tickets: { status: 'on_sale', price_from: 125.01, currency: 'TRY', sale_opens: '2026-12-29T10:30', checked: TODAY } };
  assert.equal(eventSchema(soon, URL, null, TODAY).offers.validFrom, '2026-12-29T10:30:00+03:00');
  assert.equal(ticketPrice(soon), 'From 125.01 TL');
  assert.match(ticketState(soon), /sales opened on 29 December 2026, 10:30/);
  assert.equal(eventSchema({ ...show, tickets: { status: 'sold_out', checked: TODAY } }, URL, null, TODAY).offers.availability, 'https://schema.org/SoldOut');
  const moved = eventSchema({ ...show, previous_start_date: '2027-01-02' }, URL, null, TODAY);
  assert.equal(moved.eventStatus, 'https://schema.org/EventRescheduled'); assert.equal(moved.previousStartDate, '2027-01-02');
  const off = { ...show, cancelled: true }, s = eventSchema(off, URL, null, TODAY);
  assert.equal(s.eventStatus, 'https://schema.org/EventCancelled'); assert.equal(s.startDate, '2027-01-10T20:30:00+03:00'); assert.equal('offers' in s, false);
  assert.equal(eventStatus(off, TODAY), 'cancelled'); assert.match(eventDateLabel(off), /^Cancelled: /);
  assert.equal(matchesEvent(off, { period: 'active' }, TODAY), false);
  assert.equal(eventSchema(off, URL, null, '2027-01-11'), null);
});
test('every event still to come says who organises it, who performs and what the tickets are', () => {
  for (const e of live) {
    assert.equal(typeof e.organizer, 'string', `${e.file}: add organizer ("" when no page names one)`);
    assert.ok(!/^(biletinial|biletix|bubilet)$/i.test(e.organizer), `${e.file}: a ticket seller is not the organiser`);
    assert.ok(Array.isArray(e.performers), `${e.file}: add performers ([] when nobody is named)`);
    if (e.ticket_url) assert.ok(e.tickets, `${e.file}: add tickets`);
  }
});
test('ticket, performer and date fields are well formed on every event', () => {
  for (const e of events) {
    for (const p of e.performers || []) if (typeof p !== 'string') { assert.ok(p.name, e.file); assert.ok(PERFORMERS.includes(p.type), `${e.file}: ${p.type}`); }
    if (e.running_time !== undefined) assert.ok(Number.isInteger(e.running_time) && e.running_time > 0, e.file);
    if (e.previous_start_date) assert.ok(eventDate(e.previous_start_date) && e.previous_start_date !== e.start_date, e.file);
    if (e.cancelled) { assert.equal(e.ticket_url, undefined, e.file); assert.equal(e.tickets, undefined, e.file); assert.match(e.admission_note, /cancel/i); }
    const t = e.tickets; if (!t) continue;
    assert.ok(eventDate(t.checked), `${e.file}: tickets.checked`);
    if (t.status !== undefined) assert.ok(TICKET_STATUS.includes(t.status), `${e.file}: ${t.status}`);
    if (t.price_from !== undefined) { assert.equal(typeof t.price_from, 'number', e.file); assert.ok(CURRENCIES.includes(t.currency), e.file); }
    if (t.sale_opens !== undefined) assert.match(t.sale_opens, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, e.file);
    if (t.status === 'not_yet_on_sale') assert.equal(t.price_from, undefined, `${e.file}: no price before sales open`);
  }
});
