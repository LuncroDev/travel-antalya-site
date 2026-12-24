/* Airport to hotel: pick an area, read the way there, see the road on the map. */
(function () {
  'use strict';
  var K = window.TAKit, core = window.TACore, root = document.querySelector('[data-airport-guide]'); if (!root) return;
  var form = root.querySelector('form'), radios = [].slice.call(form.elements.to), panels = [].slice.call(root.querySelectorAll('.ah-panel')), mapEl = root.querySelector('.ds-map'), ctx, layer;
  function picked() { return (radios.filter(function (r) { return r.checked; })[0] || radios[0]).value; }
  function draw() {
    if (!ctx) return;
    var l = core.leg('airport', picked()), end = l.path[l.path.length - 1];
    K.routes(ctx, [{ id: 0, color: '#F15921', coords: l.path }]);
    layer.set([[l.path[0], 'airport', 'Airport'], [end, picked(), core.NODES[picked()][0]]].map(function (x) { return { id: x[1], lng: x[0][0], lat: x[0][1], keep: true, anchor: 'bottom', cls: 'tk-base', label: x[2], html: function () { return K.esc(x[2]); }, onClick: function () {} }; }));
    K.fit(ctx, l.path, { padding: { top: 90, bottom: 50, left: 80, right: 120 }, maxZoom: 12.5 });
  }
  function show(push) {
    var id = picked(); panels.forEach(function (p) { p.hidden = p.dataset.area !== id; });
    if (push) history.replaceState(null, '', location.pathname + '?to=' + id);
    draw();
  }
  var want = new URLSearchParams(location.search).get('to'); radios.forEach(function (r) { if (r.value === want) r.checked = true; });
  form.addEventListener('change', function () { show(true); }); form.addEventListener('submit', function (e) { e.preventDefault(); });
  show(false);
  if (!K || !core) return;
  K.near(mapEl, function () { K.create(mapEl, { page: true }).then(function (c) { ctx = c; layer = K.pins(ctx, 10); draw(); }, function () { K.failed(mapEl, 'The map can’t load on this device. The way there is all in the text.'); }); });
})();
