/* Trip cost: a quick sum from menu prices, fares and ticket prices. Rides come from ta-rides.js, prices from _data/tripCost.js. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ta-core.js'), require('./ta-rides.js')); else { root.TACost = factory(root.TACore, root.TARides); root.TACost.start(); }
})(typeof self !== 'undefined' ? self : this, function (core, R) {
  'use strict';
  // q: { adults, kids, nights, month, base, eat: allin|simple|comfy, ride: none|bus|taxi|car, sights, hotel }, P: prices. Returns euros per group.
  function sum(q, P) {
    var F = R.FARES, eur = F.eur, people = q.adults + q.kids, node = core.BASES[q.base][1], centre = R.CENTRE[node], out = { hotel: 0, food: 0, air: 0, around: 0, sights: 0 };
    out.hotel = (q.hotel || 0) * q.nights;
    out.food = (P.food[q.eat] || 0) * (q.adults + q.kids * 0.5) * q.nights / eur;
    var opt = {}; R.rides('airport', node, people, 12 * 60).options.forEach(function (o) { opt[o.id] = o; });
    var taxi = opt.taxi ? opt.taxi.tl / eur : 0, vip = opt.vip ? (opt.vip.eur[0] + opt.vip.eur[1]) / 2 : taxi, bus = opt.local && opt.local.ok ? opt.local.tl / eur : Math.min(taxi, vip);
    if (q.ride === 'car') { var r = R.rental(q.nights, q.month, people); out.around = (r[0] + r[1]) / 2; }
    else {
      out.air = 2 * (q.ride === 'bus' ? bus : Math.min(taxi, vip));
      if (q.ride === 'none') out.around = 0;
      else if (q.ride === 'bus') out.around = 2 * (centre ? F.city.card : F.hop) * people * q.nights / eur;
      else { var t = centre ? F.taxi.centre : F.taxi.outer; out.around = 2 * Math.max(t.min, t.open + t.km * P.shortRide) * Math.ceil(people / 4) * q.nights / eur; }
    }
    out.sights = q.sights * P.ticket * (q.adults + q.kids * 0.5);
    out.total = out.hotel + out.food + out.air + out.around + out.sights;
    out.each = (out.total - out.hotel) / people / q.nights;
    return out;
  }
  function start() {
    var box = document.querySelector('[data-cost]'); if (!box) return;
    var D = JSON.parse(box.querySelector('script').textContent), form = box.querySelector('form'), e = form.elements, tl = false; R.use(D.fares);
    function n(k) { return Number(e[k].value) || 0; }
    function money(x) { var l = x * D.fares.eur, r = l >= 1000 ? 50 : 10; return tl ? '₺' + (Math.round(l / r) * r).toLocaleString('en-GB') : '€' + Math.round(x).toLocaleString('en-GB'); }
    var KEYS = ['hotel', 'food', 'around', 'air', 'sights'];
    function render() {
      form.querySelectorAll('[data-step]').forEach(function (s) { var i = s.querySelector('input'); s.querySelector('output').textContent = i.value; var b = s.querySelectorAll('button'); b[0].disabled = Number(i.value) <= Number(i.min); b[1].disabled = Number(i.value) >= Number(i.max); });
      var q = { adults: n('adults'), kids: n('kids'), nights: n('nights'), month: n('month'), base: e.base.value, eat: e.eat.value, ride: e.ride.value, sights: n('sights'), hotel: n('hotel') }, c = sum(q, D.prices), people = q.adults + q.kids, place = e.base.options[e.base.selectedIndex], photo = box.querySelector('.tc-card img');
      box.querySelector('.tc-total').textContent = money(c.total);
      box.querySelector('.tc-for').textContent = 'for ' + people + (people === 1 ? ' person, ' : ' people, ') + q.nights + (q.nights === 1 ? ' night' : ' nights') + ' in ' + place.textContent + (q.hotel ? '' : ', without the hotel');
      if (photo.alt !== place.dataset.alt) { photo.srcset = place.dataset.set; photo.src = place.dataset.src; photo.alt = place.dataset.alt; }
      box.querySelectorAll('[data-eat]').forEach(function (s) { var tlDay = D.prices.food[s.dataset.eat]; if (tlDay) s.textContent = money(tlDay / D.fares.eur) + ' a day'; });
      box.querySelector('.tc-each').innerHTML = 'That is <strong>' + money(c.each) + '</strong> a person a day' + (q.hotel ? ', not counting the hotel.' : '.');
      var why = {
        hotel: q.hotel ? q.nights + ' × €' + q.hotel : '', food: q.eat === 'allin' ? 'Included in your hotel' : q.eat === 'simple' ? 'Breakfast plate, soup and lahmacun, a kebab and three teas a day' : 'Full Turkish breakfast, burger lunch, two mezes and grilled fish a day',
        around: q.ride === 'none' ? 'You stay at the hotel' : q.ride === 'car' ? 'Small rental car, before fuel' : q.ride === 'bus' ? 'Two rides a day' : 'Two short taxi rides a day', air: q.ride === 'car' ? 'You pick the car up at the airport' : 'There and back', sights: q.sights ? q.sights + ' × an ancient site at about €' + D.prices.ticket : 'None'
      };
      KEYS.forEach(function (k) { var li = box.querySelector('[data-k=' + k + ']'); li.hidden = k === 'hotel' && !q.hotel; li.querySelector('b').textContent = money(c[k]); li.querySelector('small').textContent = why[k]; box.querySelector('.tc-bar [data-b=' + k + ']').style.flexGrow = c[k] / c.total * 100; });
    }
    form.addEventListener('click', function (ev) { var b = ev.target.closest('[data-by]'); if (!b) return; var i = b.parentNode.querySelector('input'); i.value = Math.max(i.min, Math.min(i.max, Number(i.value) + Number(b.dataset.by))); render(); });
    form.addEventListener('input', render); form.addEventListener('change', render); form.addEventListener('submit', function (ev) { ev.preventDefault(); });
    box.querySelector('.tc-cur').addEventListener('click', function (ev) { tl = !tl; ev.currentTarget.textContent = tl ? 'Show in euros' : 'Show in lira'; render(); });
    render();
  }
  return { sum: sum, start: start };
});
