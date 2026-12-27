const test = require('node:test');
const assert = require('node:assert/strict');
const flights = require('../lib/flights');
const board = require('../js/flight-board');
// Answers of AeroDataBox for Antalya on 27 December 2026, shortened.
const T = (utc) => (utc ? { utc: `2026-12-${utc}Z`, local: 'x' } : undefined);
const f = (dir, number, status, here, far) => ({ number, status, codeshareStatus: 'IsOperator', isCargo: false, airline: { name: number.slice(0, 2), iata: number.slice(0, 2) }, [dir === 'arr' ? 'arrival' : 'departure']: here, [dir === 'arr' ? 'departure' : 'arrival']: far });
const raw = {
  arrivals: [
    f('arr', 'DP 839', 'Arrived', { scheduledTime: T('27 09:10'), revisedTime: T('27 13:03'), terminal: '2', baggageBelt: '213', quality: ['Basic', 'Live'] }, { airport: { iata: 'VKO', name: 'Moscow' }, scheduledTime: T('27 04:00'), quality: ['Basic'] }),
    f('arr', 'XQ 131', 'Expected', { scheduledTime: T('27 15:15'), revisedTime: T('27 15:12'), terminal: '2', baggageBelt: '214', quality: ['Basic', 'Live'] }, { airport: { iata: 'MUC', name: 'Munich' }, scheduledTime: T('27 12:10'), runwayTime: T('27 12:29'), quality: ['Basic', 'Live'] }),
    f('arr', 'XQ 171', 'Delayed', { scheduledTime: T('27 16:10'), revisedTime: T('27 16:21'), terminal: '2', baggageBelt: '203', quality: ['Basic', 'Live'] }, { airport: { iata: 'HAM', name: 'Hamburg' }, scheduledTime: T('27 12:35'), runwayTime: T('27 13:06'), quality: ['Basic', 'Live'] }),
    f('arr', 'EW 3118', 'Delayed', { scheduledTime: T('27 16:10'), revisedTime: T('27 16:21'), terminal: '2', baggageBelt: '203', quality: ['Basic', 'Live'] }, { airport: { name: 'Hamburg' }, quality: [] }),
    f('arr', 'PC 2000', 'Expected', { scheduledTime: T('28 03:50'), terminal: '1', quality: ['Basic'] }, { airport: { iata: 'SAW', name: 'Istanbul' }, scheduledTime: T('28 02:40'), quality: ['Basic'] }),
    f('arr', 'U6 9', 'Canceled', { scheduledTime: T('27 18:00'), quality: ['Basic', 'Live'] }, { airport: { iata: 'DME', name: 'Moscow' }, scheduledTime: T('27 13:00'), quality: ['Basic'] })
  ],
  departures: [
    f('dep', 'DP 840', 'Boarding', { scheduledTime: T('27 09:50'), revisedTime: T('27 13:45'), terminal: '2', checkInDesk: '573-574', quality: ['Basic', 'Live'] }, { airport: { iata: 'VKO', name: 'Moscow' }, scheduledTime: T('27 14:40'), quality: ['Basic'] }),
    f('dep', 'PC 7472', 'GateClosed', { scheduledTime: T('27 13:00'), revisedTime: T('27 13:50'), terminal: '2', checkInDesk: '517', quality: ['Basic', 'Live'] }, { airport: { name: 'Ercan' }, quality: [] }),
    f('dep', 'TK 2414', 'Expected', { scheduledTime: T('27 16:00'), terminal: 'D', quality: ['Basic'] }, { airport: { iata: 'IST', name: 'Istanbul' }, scheduledTime: T('27 17:35'), quality: ['Basic'] }),
    f('dep', 'TK 2416', 'Expected', { scheduledTime: T('27 16:00'), terminal: 'D', quality: ['Basic'] }, { airport: { iata: 'IST', name: 'Istanbul' }, scheduledTime: T('27 17:35'), quality: ['Basic'] }),
    f('dep', 'TK 2414', 'Expected', { scheduledTime: T('27 16:00'), terminal: 'D', quality: ['Basic'] }, { airport: { iata: 'IST', name: 'Istanbul' }, scheduledTime: T('27 17:35'), quality: ['Basic'] })
  ]
};
const now = Date.parse('2026-12-27T14:02Z') / 6e4, b = flights.board(raw, now), get = (dir, id) => b[dir].find(x => x.id === id), say = (dir, id) => board.state(get(dir, id), dir, now).k;

test('partner numbers are joined with the flight that flies and stay searchable', () => {
  assert.deepEqual(get('arr', 'XQ 171').also, ['EW 3118']); assert.equal(get('arr', 'EW 3118'), undefined);
  assert.deepEqual(b.dep.filter(x => x.code === 'IST').map(x => x.id), ['TK 2414', 'TK 2416']); // two real flights, one listed twice
});
test('the board only says what the source reported', () => {
  assert.equal(say('arr', 'DP 839'), 'landed'); assert.equal(say('arr', 'XQ 131'), 'air'); assert.equal(say('arr', 'PC 2000'), 'plan'); assert.equal(say('arr', 'U6 9'), 'off'); assert.equal(say('dep', 'DP 840'), 'board');
  // An hour later without news, the clock alone does not make a plane land or leave.
  assert.equal(board.state(get('arr', 'XQ 131'), 'arr', now + 120).k, 'wait'); assert.equal(board.state(get('dep', 'TK 2414'), 'dep', now + 200).k, 'wait');
});
test('times, towns and terminals are right', () => {
  assert.equal(board.clock(get('arr', 'DP 839').real), '16:03'); assert.equal(get('arr', 'XQ 131').fly, 163); assert.equal(flights.local(now), '2026-12-27T17:02');
  assert.equal(get('dep', 'PC 7472').code, 'ECN'); assert.equal(flights.place({ name: 'Nurnberg' })[0], 'NUE'); assert.equal(flights.place({ name: 'Berlin Brandenburg' })[0], 'BER'); assert.equal(get('arr', 'PC 2000').term, 'D'); assert.equal(get('arr', 'XQ 131').belt, '214');
  assert.deepEqual(b.airports.MUC.slice(0, 2), ['Munich', 'München']);
});
test('a newer look replaces the older one flight by flight', () => {
  const later = { ...b, at: now + 60, arr: [{ ...get('arr', 'XQ 131'), st: 'landed' }], dep: [] }, both = flights.join(later, b);
  assert.equal(both.arr.length, b.arr.length); assert.equal(both.arr.find(x => x.id === 'XQ 131').st, 'landed'); assert.equal(both.at, now + 60);
});
test('no answer from the source gives an empty board, not a crash', () => { assert.deepEqual(flights.board({}, 1), { at: 1, airports: {}, airlines: {}, arr: [], dep: [] }); });
