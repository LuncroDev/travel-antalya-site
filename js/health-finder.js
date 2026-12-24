/* Hospital finder: the cards are in the page; this filters them, sorts by drive time and draws the pins. */
(function () {
  'use strict';
  var K = window.TAKit, core = window.TACore, root = document.querySelector('[data-health]');
  if (!K || !core || !root) return;
  // Wording for the German and Russian pages comes from data-text; {n}, {base} and {time} are filled in here.
  var T = Object.assign({
    places: { one: '{n} place', other: '{n} places' }, near: ', nearest to {base} first', az: ', in alphabetical order', none: 'Nothing has all of that. Take one filter off.',
    all: 'Show all {n}', close: 'Close by', drive: 'About {time} by car', h: 'h', min: 'min', e24: '24-hour emergency', area: 'The pin shows the area. Use the address for the door.', group: '{n} places here. Zoom in.'
  }, JSON.parse(root.dataset.text || '{}')), lang = document.documentElement.lang || 'en';
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); }
  function plural(forms, n) { return fill(forms[window.Intl && Intl.PluralRules ? new Intl.PluralRules(lang).select(n) : 'other'] || forms.other, { n: n }); }
  function time(m) { return core.mins(m).replace(/ h\b/, ' ' + T.h).replace(/ min\b/, ' ' + T.min); }
  function baseName() { var s = form.elements.base; return s.options[s.selectedIndex].text; }
  var H = JSON.parse(document.getElementById('health-data').textContent), form = root.querySelector('form'), list = root.querySelector('.hf-list'), count = root.querySelector('.bf-count'), mapEl = root.querySelector('.bf-map'), more = root.querySelector('.hf-more'), cards = {}, SHOW = 8, full = false, ctx, layer, pop;
  [].forEach.call(list.children, function (c) { cards[c.dataset.id] = c; });
  function val(n) { return form.elements[n].value; }
  function needs() { return [].map.call(form.querySelectorAll('[name=need]:checked'), function (c) { return c.value === 'intl' ? 'i' : 'e'; }); }
  function legFrom(base, h) {
    if (!h.n) return null;
    var n = core.NODES[h.n];
    return core.leg(core.BASES[base][1], { node: h.n, km: h.km, min: h.min, lat: h.la || n[1], lng: h.ln || n[2] });
  }
  function drive(l) { return l ? (l.min < 8 ? T.close : fill(T.drive, { time: time(l.min) })) : ''; }
  function render(refit) {
    var base = val('base'), kind = val('kind'), need = needs();
    var out = H.filter(function (h) { return (!kind || h.k === kind) && need.every(function (n) { return h[n]; }); }).map(function (h) { return { h: h, leg: base ? legFrom(base, h) : null }; });
    if (base) out.sort(function (a, b) { return (a.leg ? a.leg.min : 9e3) - (b.leg ? b.leg.min : 9e3); });
    H.forEach(function (h) { cards[h.id].hidden = true; });
    out.forEach(function (o, i) { var c = cards[o.h.id]; c.hidden = !full && i >= SHOW; list.appendChild(c); c.querySelector('.bf-drive').textContent = drive(o.leg); });
    count.textContent = out.length ? plural(T.places, out.length) + (base ? fill(T.near, { base: baseName() }) : T.az) : T.none;
    more.hidden = full || out.length <= SHOW; more.textContent = fill(T.all, { n: out.length });
    if (!ctx) return;
    var pins = out.filter(function (o) { return o.h.la; });
    layer.set(pins.map(function (o) { var h = o.h; return { id: h.id, lng: h.ln, lat: h.la, cls: 'hf-pin k-' + h.k, label: h.t, html: function () { return '<i></i>'; }, onClick: function () { open(o); } }; }));
    if (!refit || !pins.length) return;
    var near = base ? pins.slice(0, 6) : pins;
    K.fit(ctx, near.map(function (o) { return [o.h.ln, o.h.la]; }), { maxZoom: 13.5, padding: { top: 60, bottom: 50, left: 50, right: 60 } });
  }
  function open(o) {
    var h = o.h; if (pop) pop.remove();
    if (cards[h.id].hidden) { full = true; render(false); }
    pop = new ctx.ml.Popup({ offset: 20, maxWidth: '260px', className: 'tk-pop hf-pop' }).setLngLat([h.ln, h.la]).setHTML('<p class="xp-kick">' + K.esc(h.l) + '</p><h3><a href="#' + h.id + '">' + K.esc(h.t) + '</a></h3>' + (h.e ? '<p>' + K.esc(T.e24) + '</p>' : '') + (h.x ? '' : '<p><small>' + K.esc(T.area) + '</small></p>')).addTo(ctx.map);
    if (window.innerWidth > 960) cards[h.id].scrollIntoView({ block: 'nearest', behavior: K.move() ? 'smooth' : 'auto' });
  }
  form.addEventListener('change', function () { full = false; render(true); });
  more.addEventListener('click', function () { full = true; render(false); var a = list.querySelectorAll('.hf-card:not([hidden])')[SHOW]; if (a) a.querySelector('a').focus({ preventScroll: true }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  list.addEventListener('mouseover', function (e) { var c = e.target.closest('[data-id]'); if (layer) layer.active(c && c.dataset.id); });
  var p = new URLSearchParams(location.search); if (core.BASES[p.get('base')]) form.elements.base.value = p.get('base');
  var linked = cards[location.hash.slice(1)]; full = !!linked;
  render(false); if (linked) linked.scrollIntoView();
  K.near(mapEl, function () { K.create(mapEl, { page: window.innerWidth <= 960, map: T.map ? { locale: T.map } : {} }).then(function (c) { ctx = c; layer = K.pins(ctx, 30, T.group); render(true); }, function () { K.failed(mapEl, T.failed); }); });
})();
