/* Distance finder: from, to, answer, line on the map. */
(function () {
  'use strict';
  var K = window.TAKit, core = window.TACore, R = window.TARides, root = document.querySelector('[data-distances]'); if (!K || !core || !R || !root) return;
  var f = root.querySelector('form'), a = f.elements.from, b = f.elements.to, out = root.querySelector('.ds-out'), mapEl = root.querySelector('.ds-map'), P = JSON.parse(document.getElementById('distance-data').textContent), ctx, layer,
    ways = root.querySelector('.ds-more'), W = JSON.parse(document.getElementById('ride-data').textContent), party = 2, ICON = {}, NAME = { walk: 'On foot', local: 'Bus or dolmuş', taxi: 'Taxi', vip: 'VIP driver', car: 'Rental car' }, FILE = { local: 'bus', vip: 'van' };
  R.use(W.fares); [].forEach.call(document.getElementById('ds-icons').content.querySelectorAll('[data-i]'), function (x) { ICON[x.dataset.i] = x.innerHTML; });
  function spot(v) { return core.NODES[v] ? v : P[v] ? core.fact(P[v]) : null; }
  function name(v) { return core.NODES[v] ? core.NODES[v][0] : P[v].t; }
  // Every way to make this trip, with minutes, a price and one line on how it works.
  function euro(e) { return '€' + e[0] + (e[1] > e[0] ? '–' + e[1] : ''); }
  function price(o, r, air) {
    if (o.id === 'walk') return 'free'; if (o.id === 'car') return euro(R.rental(1, new Date().getMonth() + 1, party)) + ' a day'; if (o.id === 'vip') return (air ? '' : '~') + euro(o.eur);
    return (o.guess || o.id === 'taxi' ? '~' : '') + '₺' + o.tl.toLocaleString('en-US');
  }
  function rides(A, B) {
    var s = core.spot(A), z = core.spot(B), r = R.rides(s, z, party, 11 * 60), air = s.node === 'airport' || z.node === 'airport', out = z.node === 'airport' ? s.node : z.node;
    root.querySelector('.ds-n').textContent = party;
    root.querySelector('.ds-ways').innerHTML = r.options.map(function (o) { return '<li' + (o.ok ? '' : ' class="is-off"') + '>' + (ICON[FILE[o.id] || o.id] || '') + '<strong>' + NAME[o.id] + '</strong><span class="rt">' + (o.ok ? '<b>' + price(o, r, air) + '</b><span>' + core.mins(o.min) + '</span>' : '<span>not here</span>') + '</span><span class="sub">' + K.esc(o.how) + '</span></li>'; }).join('');
    root.querySelector('.ds-ads').innerHTML = ['vip', 'taxi', 'car'].map(function (k) { return R.adHtml(k, { ads: W.ads, sponsors: W.sponsors, base: { kadriye: 'belek', tekirova: 'kemer', goynuk: 'kemer', manavgat: 'side' }[out] || out, air: air }); }).join('');
  }
  function render() {
    var A = spot(a.value), B = spot(b.value); if (!A || !B) return; var l = core.leg(A, B), same = a.value === b.value;
    out.innerHTML = same ? '<p>Pick two different places.</p>' : '<p class="ds-big"><strong>' + core.mins(l.min || 5) + '</strong><span>' + core.kms(l.km) + ' by road</span></p><p>' + K.esc(name(a.value)) + ' to ' + K.esc(name(b.value)) + ', by car without heavy traffic. ' + (l.min >= 150 ? 'Too far for a relaxed day trip. Stay a night.' : l.min >= 90 ? 'Fine as a day trip if you start early.' : l.min >= 45 ? 'An easy half-day or day trip.' : 'Close enough to go on a whim.') + '</p>';
    ways.hidden = same; if (!same) rides(A, B);
    history.replaceState(null, '', location.pathname + '?from=' + a.value + '&to=' + b.value);
    if (!ctx || same) return;
    var pa = l.path[0], pb = l.path[l.path.length - 1]; K.routes(ctx, [{ id: 0, color: '#F15921', coords: l.path }]);
    layer.set([[pa, a.value], [pb, b.value]].map(function (x) { return { id: x[1], lng: x[0][0], lat: x[0][1], keep: true, anchor: 'bottom', cls: 'tk-base', label: name(x[1]), html: function () { return K.esc(name(x[1])); }, onClick: function () {} }; }));
    K.fit(ctx, l.path, { padding: { top: 90, bottom: 50, left: 70, right: 120 }, maxZoom: 13 });
  }
  var p = new URLSearchParams(location.search); if (spot(p.get('from') || '')) a.value = p.get('from'); if (spot(p.get('to') || '')) b.value = p.get('to');
  f.addEventListener('change', render); f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.querySelector('[data-swap]').addEventListener('click', function () { var t = a.value; a.value = b.value; b.value = t; render(); });
  root.querySelector('.ds-party').addEventListener('click', function (e) { var t = e.target.closest('[data-step]'); if (t) { party = Math.max(1, Math.min(12, party + Number(t.dataset.step))); render(); } });
  render(); K.near(mapEl, function () { K.create(mapEl, { page: true }).then(function (c) { ctx = c; layer = K.pins(ctx, 10); render(); }, function () { K.failed(mapEl); }); });
})();
