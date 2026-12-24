/* Beach finder: the cards are in the page; this filters and sorts them and draws the same beaches on the map. */
(function () {
  'use strict';
  var K = window.TAKit, core = window.TACore, root = document.querySelector('[data-beaches]');
  if (!K || !core || !root) return;
  var B = JSON.parse(document.getElementById('beach-data').textContent), form = root.querySelector('form'), list = root.querySelector('.bf-list'), count = root.querySelector('.bf-count'), sea = root.querySelector('.bf-sea'), mapEl = root.querySelector('.bf-map'), cards = {}, ctx, layer, pop;
  [].forEach.call(list.children, function (c) { cards[c.dataset.id] = c; });
  function val(n) { return form.elements[n].value; }
  function tags() { return [].map.call(form.querySelectorAll('[name=tag]:checked'), function (c) { return c.value; }); }
  function fits(b) { var g = val('ground'), t = tags(); return (!g || b.ground === g || (g !== 'rock' && b.ground === 'mixed')) && t.every(function (x) { return b.tags.indexOf(x) > -1 || (x === 'free' && b.entry === 'free') || (x === 'flag' && b.flag); }); }
  function render(refit) {
    var base = val('base'), m = Number(val('month')), t = core.CLIMATE[m - 1][3], out = B.filter(fits).map(function (b) { return { b: b, leg: base ? core.leg(core.BASES[base][1], b) : null }; });
    if (base) out.sort(function (a, b) { return a.leg.min - b.leg.min; });
    var show = {}; out.forEach(function (o, i) { show[o.b.id] = o; var c = cards[o.b.id]; c.hidden = false; list.appendChild(c); var d = c.querySelector('.bf-drive'); d.textContent = o.leg ? (o.leg.min < 8 ? 'A few minutes away' : core.mins(o.leg.min) + ' by car') : ''; });
    B.forEach(function (b) { if (!show[b.id]) cards[b.id].hidden = true; });
    count.textContent = out.length ? out.length + (out.length === 1 ? ' beach fits' : ' beaches fit') : 'No beach has all of that. Take one filter off.';
    sea.innerHTML = '<strong>' + Math.round(t) + '°C</strong> sea in ' + core.MONTHS[m - 1] + '. ' + (t >= 24 ? 'Warm enough to stay in for hours.' : t >= 21 ? 'Comfortable for most people.' : t >= 18.4 ? 'Fresh. Quick swims.' : 'Cold. Better for a walk.');
    sea.style.setProperty('--fill', Math.round((t - 14) / 15 * 100) + '%');
    if (!ctx) return;
    layer.set(out.map(function (o) { var b = o.b; return { id: b.id, lng: b.ln, lat: b.la, cls: 'tk-photo k-beach', label: b.name, photo: b.p, html: function () { return K.img(b.p, 96, 96, ''); }, onClick: function () { open(o); } }; }));
    if (refit && out.length) K.fit(ctx, out.map(function (o) { return [o.b.ln, o.b.la]; }), { maxZoom: 12, padding: { top: 60, bottom: 50, left: 50, right: 60 } });
  }
  function open(o) {
    var b = o.b; if (pop) pop.remove();
    pop = new ctx.ml.Popup({ offset: 26, maxWidth: '260px', className: 'tk-pop' }).setLngLat([b.ln, b.la]).setHTML('<div class="tk-pop-img">' + K.img(b.p, 480, 300, '') + '</div><p class="xp-kick">' + K.esc(b.groundNote) + '</p><h3><a href="' + b.url + '">' + K.esc(b.name) + '</a></h3><p>' + K.esc(b.line) + '</p>' + (b.approx ? '<p><small>The pin shows the area.</small></p>' : '')).addTo(ctx.map);
    if (window.innerWidth > 960) cards[b.id].scrollIntoView({ block: 'nearest', behavior: K.move() ? 'smooth' : 'auto' });
  }
  form.addEventListener('change', function () { render(true); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('reset', function () { setTimeout(function () { form.elements.month.value = new Date().getMonth() + 1; render(true); }, 0); });
  list.addEventListener('mouseover', function (e) { var c = e.target.closest('[data-id]'); if (layer) layer.active(c && c.dataset.id); });
  var p = new URLSearchParams(location.search); if (core.BASES[p.get('base')]) form.elements.base.value = p.get('base');
  form.elements.month.value = new Date().getMonth() + 1; render(false);
  K.near(mapEl, function () { K.create(mapEl, { page: window.innerWidth <= 960 }).then(function (c) { ctx = c; layer = K.pins(ctx, 40); render(true); }, function () { K.failed(mapEl); }); });
})();
