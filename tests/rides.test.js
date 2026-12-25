'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const R = require('../js/ta-rides'), G = require('../js/ta-guide'), core = require('../js/ta-core');
const { partnerLinks, liveSponsors } = require('../lib/partners'), partners = require('../_data/partners');
const opt = (a, b, id, party = 2, at = 660) => R.rides(a, b, party, at).options.find(o => o.id === id);

test('every town pair has a taxi, a driver and a car with sane numbers', () => {
  const towns = ['airport', 'city', 'konyaalti', 'lara', 'belek', 'side', 'alanya', 'kemer', 'cirali', 'kas', 'kalkan'];
  for (const a of towns) for (const b of towns) if (a !== b) {
    const r = R.rides(a, b, 2, 660), taxi = r.options.find(o => o.id === 'taxi'), vip = r.options.find(o => o.id === 'vip'), bus = r.options.find(o => o.id === 'local');
    assert.ok(taxi.tl >= 200 && taxi.min > 0 && vip.eur[0] >= 35 && vip.eur[1] >= vip.eur[0], a + b); assert.ok(r.options.some(o => o.id === 'car'));
    if (bus.ok) assert.ok(bus.tl < taxi.tl && bus.min >= 20, `${a}-${b} bus`); else assert.ok(bus.how);
  }
});
test('the coach runs from the airport to every big town', () => { for (const t of ['kemer', 'side', 'alanya', 'kas', 'belek']) assert.ok(opt('airport', t, 'local').ok, t); });
test('fares are per group, and late buses are not promised', () => {
  assert.equal(opt('airport', 'city', 'local', 4).tl, 2 * opt('airport', 'city', 'local', 2).tl);
  assert.equal(opt('airport', 'side', 'taxi', 6).cabs, 2);
  assert.equal(opt('airport', 'side', 'local', 2, 22 * 60).ok, false);
  assert.deepEqual(R.rental(3, 7), [102, 147]); assert.equal(R.FARES.rental.perDay.length, 12);
});
test('a new restaurant gets into plans, a new bar does not become lunch', () => {
  assert.ok(G.guess({ c: 'Seafood and meze' })[1].includes('fish')); assert.equal(G.guess({ c: 'Cocktail bar' }), null); assert.equal(G.guess({ c: 'Beach club' }), null);
  assert.ok(G.EVE.city.length && Object.keys(core.BASES).every(b => G.EVE[b] && G.EVE[b].length));
});
test('no paid link without a number, and the right one with it', () => {
  assert.deepEqual(partnerLinks(partners), partners.awin || Object.values(partners.slots).some(s => s.link) ? partnerLinks(partners) : {});
  assert.deepEqual(partnerLinks({ ...partners, awin: 'abc' }), {});
  const on = partnerLinks({ ...partners, awin: '123456' }); assert.match(on.car.url, /^https:\/\/www\.awin1\.com\/cread\.php\?awinmid=\d+&awinaffid=123456&/); assert.ok(on.transfer && !on.taxi);
  assert.equal(partnerLinks({ slots: { car: { link: 'javascript:alert(1)', text: 'x' } } }).car, undefined);
});
test('a sponsor shows only with a licence and dates, always labelled and escaped', () => {
  const s = { name: 'Demo <b>Taxi</b>', kind: 'taxi', areas: ['city'], text: 'x', phone: '+90 242 000 00 00', licence: 'A-1', from: '2020-01-01', to: '2999-01-01' };
  assert.equal(liveSponsors([s]).length, 1);
  for (const bad of [{ licence: '' }, { to: '2020-02-01' }, { from: '' }, { kind: 'boat' }, { areas: [] }, { phone: '', url: 'http://x' }]) assert.equal(liveSponsors([{ ...s, ...bad }]).length, 0, JSON.stringify(bad));
  const html = R.adHtml('taxi', { sponsors: liveSponsors([s]), base: 'city' }); assert.match(html, /Ad · Reklam/); assert.match(html, /rel="sponsored"/); assert.doesNotMatch(html, /<b>/);
  assert.equal(R.adHtml('taxi', { sponsors: liveSponsors([s]), base: 'kas' }), ''); assert.equal(R.adHtml('vip', { ads: { transfer: { url: 'https://x', text: 'y' } }, base: 'city' }), '');
});
