/* The explorer map on /map/ and, in compact form, on the homepage. */
(function () {
  'use strict';
  var K = window.TAKit, core = window.TACore, root = document.querySelector('[data-explorer]');
  if (!K || !core || !root) return;
  var compact = root.getAttribute('data-explorer') === 'compact', mapEl = root.querySelector('.xp-map'), list = root.querySelector('.xp-list'), count = root.querySelector('.xp-count'), chips = root.querySelector('.xp-chips'), base = root.querySelector('[name=base]'), reach = root.querySelector('[name=reach]'), search = root.querySelector('[name=find]'), tripBtn = document.querySelector('[data-trip-link]');
  var KINDS = { see: 'See & do', beach: 'Beach', history: 'Ancient site', oldtown: 'Old town', nature: 'Nature', adventure: 'Adventure', museum: 'Museum', stay: 'Hotel', eat: 'Restaurant', golf: 'Golf', event: 'Event', health: 'Hospital' };
  var VENUE = { stay: 1, eat: 1, golf: 1, event: 1, health: 1 }, state = { kind: 'see', base: '', reach: 0, q: '', area: '', max: 24 }, D, facts = {}, ctx, layer, pop, shown = [];

  var params = new URLSearchParams(compact ? '' : location.search);
  if (KINDS[params.get('type')]) state.kind = params.get('type');
  if (core.BASES[params.get('base')]) state.base = params.get('base');
  if (/^(30|60|90)$/.test(params.get('reach') || '')) state.reach = Number(params.get('reach'));
  if (/^[a-z-]{2,20}$/.test(params.get('area') || '')) state.area = params.get('area');

  function minsFrom(r) {
    if (!state.base) return null;
    var b = core.BASES[state.base][1];
    if (r.k in VENUE) { var n = areaNode(r.a); return n ? core.leg(b, n) : null; }
    return core.leg(b, facts[r.id]);
  }
  var AREA_NODE = { kaleici: 'city', city: 'city', kepez: 'city', konyaalti: 'konyaalti', lara: 'lara', belek: 'belek', side: 'side', manavgat: 'manavgat', alanya: 'alanya', kemer: 'kemer', kas: 'kas', kalkan: 'kalkan', 'd-serik': 'serik', 'd-aksu': 'aksu', 'd-demre': 'demre', 'd-finike': 'finike', 'd-kumluca': 'kumluca', 'd-gazipasa': 'gazipasa', 'd-dosemealti': 'karain', 'd-elmali': 'elmali' };
  function areaNode(a) { return AREA_NODE[a] || null; }
  function rows() {
    var src = state.kind in VENUE ? (state.kind === 'event' ? D.events : D.venues.filter(function (v) { return v.k === state.kind; })) : D.places.filter(function (p) { return state.kind === 'see' || p.k === state.kind || facts[p.id].tags.indexOf(state.kind) > -1; });
    var q = core.fold(state.q).trim();
    if (q) src = (state.kind === 'see' ? D.places.concat(D.venues) : src).filter(function (r) { return core.fold(r.t + ' ' + (r.c || '') + ' ' + (r.n || '') + ' ' + (r.x || '')).indexOf(q) > -1; });
    if (state.area) src = src.filter(function (r) { return r.a === state.area; });
    var out = src.map(function (r) { return { r: r, leg: minsFrom(r) }; });
    if (state.base) { if (state.reach) out = out.filter(function (o) { return o.leg && o.leg.min <= state.reach; }); out.sort(function (a, b) { return (a.leg ? a.leg.min : 999) - (b.leg ? b.leg.min : 999); }); }
    else if (state.kind === 'see' && !q) out.sort(function (a, b) { return top(b.r) - top(a.r); });
    return out;
  }
  function top(r) { var f = facts[r.id]; return f ? (f.tags.indexOf('top') > -1 ? 2 : 0) + (f.o.off ? -2 : 0) + (r.ph ? -1 : 0) : 0; }
  function when(e) { var o = { day: 'numeric', month: 'short' }, f = function (s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', o); }; return e.e && e.e !== e.s ? f(e.s) + ' – ' + f(e.e) : f(e.s); }
  function meta(o) {
    var r = o.r, bits = [];
    if (r.s && r.k !== 'event') bits.push('<span class="feat-tag">' + K.esc(r.s) + '</span>');
    bits.push(K.esc(r.k === 'event' ? when(r) + (r.h ? ' · ' + r.h : '') : r.c || KINDS[r.k]));
    if (r.n) bits.push(K.esc(r.n));
    return bits.join(' · ');
  }
  function driveText(o) { return o.leg ? (o.leg.walk || o.leg.min < 6 ? 'Right here' : core.mins(o.leg.min) + ' by car') : ''; }
  function saveBtn(r) { if (r.k in VENUE) return ''; var on = K.trip.has(r.id); return '<button type="button" class="xp-save' + (on ? ' on' : '') + '" data-save="' + r.id + '" aria-pressed="' + on + '">' + (on ? 'In my trip' : 'Add to trip') + '</button>'; }
  // An event without a photo shows its drawn cover (lib/event-covers.js).
  function cover(cv) { return '<span class="ev-cover" data-tone="' + K.esc(cv[1]) + '"><svg aria-hidden="true" focusable="false"><use href="' + K.esc(cv[0]) + '"/></svg></span>'; }
  function card(o) {
    var r = o.r;
    return '<li class="xp-card' + (r.k === 'health' ? ' no-img' : '') + '" data-id="' + K.esc(r.k + ':' + r.id) + '">' + (r.k === 'health' ? '' : '<a class="xp-card-img" href="' + r.u + '" tabindex="-1" aria-hidden="true">' + (r.cv ? cover(r.cv) : K.img(r.p, 240, 180, '')) + (r.ph ? '<small>Area photo</small>' : '') + '</a>') + '<div><p class="xp-kick">' + meta(o) + '</p><h3><a href="' + r.u + '">' + K.esc(r.t) + '</a></h3>' + (r.x ? '<p class="xp-text">' + K.esc(r.x) + '</p>' : r.v ? '<p class="xp-text">' + K.esc(r.v) + '</p>' : '') + '<p class="xp-foot">' + (o.leg ? '<span class="xp-drive">' + driveText(o) + '</span>' : '') + saveBtn(r) + '</p></div></li>';
  }
  function popup(o, lngLat) {
    if (pop) pop.remove(); var r = o.r;
    pop = new ctx.ml.Popup({ offset: 26, maxWidth: '270px', className: 'tk-pop' }).setLngLat(lngLat).setHTML('<div class="tk-pop-img">' + K.img(r.p, 480, 300, '') + '</div><p class="xp-kick">' + meta(o) + '</p><h3><a href="' + r.u + '">' + K.esc(r.t) + '</a></h3>' + (o.leg ? '<p class="xp-drive">' + driveText(o) + '</p>' : '') + '<p class="tk-pop-foot"><a href="' + r.u + '">Read the guide</a>' + saveBtn(r) + '</p>').addTo(ctx.map);
    layer.active(r.id); pop.on('close', function () { layer.active(null); });
  }
  function focusCard(id) { if (!list) return; list.querySelectorAll('.is-on').forEach(function (c) { c.classList.remove('is-on'); }); var c = list.querySelector('[data-id="' + id + '"]'); if (c) { c.classList.add('is-on'); if (window.innerWidth > 960) list.scrollTo({ top: c.offsetTop - list.offsetTop - 12, behavior: K.move() ? 'smooth' : 'auto' }); } }
  function drawPins(refit) {
    if (!ctx) return; var items = [];
    if (state.kind in VENUE) {
      var by = {}; rowsNoArea().forEach(function (o) { (by[o.r.a] = by[o.r.a] || []).push(o); });
      D.areas.forEach(function (a) { var n = by[a.id]; if (!n) return; items.push({ id: a.id, n: n.length, name: a.t, lng: a.ln, lat: a.la, cls: 'tk-area' + (state.area === a.id ? ' is-active' : ''), label: a.t + ': ' + n.length, photo: n[0].r.p, html: function () { return '<b>' + n.length + '</b> ' + K.esc(a.t); }, onClick: function () { state.area = state.area === a.id ? '' : a.id; state.max = 24; render(true); if (compact) location.href = '/map/?type=' + state.kind + '&area=' + a.id; } }); });
      items.sort(function (a, b) { return b.n - a.n; });
    } else shown.forEach(function (o) {
      var r = o.r; if (!r.la || !r.ln) return;
      items.push({ id: r.id, lng: r.ln, lat: r.la, cls: 'tk-photo k-' + r.k, label: r.t + (o.leg ? ', ' + driveText(o) : ''), photo: r.p, html: function () { return K.img(r.p, 96, 96, ''); }, onClick: function () { popup(o, [r.ln, r.la]); focusCard(r.k + ':' + r.id); } });
    });
    if (state.base) { var n = core.NODES[core.BASES[state.base][1]]; items.push({ id: 'base', lng: n[2], lat: n[1], keep: true, anchor: 'bottom', cls: 'tk-base', label: 'You are staying in ' + core.BASES[state.base][0], html: function () { return 'You stay here'; }, onClick: function () { ctx.map.flyTo({ center: [n[2], n[1]], zoom: 12, duration: K.move() }); } }); }
    layer.set(items);
    if (refit && items.length) K.fit(ctx, items.map(function (i) { return [i.lng, i.lat]; }), state.kind in VENUE ? { padding: { top: 70, bottom: 50, left: 75, right: 85 } } : compact ? { padding: 50 } : undefined);
  }
  function rowsNoArea() { var a = state.area; state.area = ''; var r = rows(); state.area = a; return r; }
  function render(refit) {
    shown = rows();
    [].forEach.call(chips.querySelectorAll('button'), function (b) { var on = b.dataset.kind === state.kind; b.setAttribute('aria-pressed', String(on)); });
    if (list) {
      var areaName = state.area && (D.areas.filter(function (a) { return a.id === state.area; })[0] || {}).t;
      count.innerHTML = '<strong>' + shown.length + '</strong> ' + (state.kind in VENUE ? { stay: 'hotels', eat: 'restaurants', golf: 'golf clubs', event: 'events', health: 'hospitals and clinics' }[state.kind] : 'places') + (areaName ? ' in ' + K.esc(areaName) + ' <button type="button" class="xp-clear" data-clear-area>Show all areas</button>' : state.base && state.reach ? ' within ' + state.reach + ' min of ' + K.esc(core.BASES[state.base][0]) : '');
      list.innerHTML = shown.slice(0, state.max).map(card).join('') + (shown.length > state.max ? '<li class="xp-more"><button type="button" class="btn btn-sm btn-outline" data-more>Show ' + Math.min(24, shown.length - state.max) + ' more</button></li>' : '') + (shown.length ? '' : '<li class="xp-none"><strong>Nothing fits that yet.</strong> Try a longer drive or another category.</li>');
      var p = new URLSearchParams(); if (state.kind !== 'see') p.set('type', state.kind); if (state.base) p.set('base', state.base); if (state.reach) p.set('reach', state.reach); if (state.area) p.set('area', state.area);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
    }
    if (reach) reach.disabled = !state.base;
    drawPins(refit);
  }
  function tripCount() { if (!tripBtn) return; var n = K.trip.list().length; tripBtn.hidden = !n; tripBtn.querySelector('b').textContent = n; tripBtn.href = '/trip-planner/?saved=1' + (state.base ? '&base=' + state.base : ''); }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.kind) { state.kind = b.dataset.kind; state.area = ''; state.max = 24; if (list) list.scrollTop = 0; if (pop) pop.remove(); render(true); }
    else if (b.dataset.save) { var on = K.trip.toggle(b.dataset.save); K.toast(on ? 'Added to your trip' : 'Removed from your trip'); }
    else if (b.hasAttribute('data-more')) { state.max += 24; render(false); }
    else if (b.hasAttribute('data-clear-area')) { state.area = ''; render(true); }
  });
  document.addEventListener('ta-trip', function () { tripCount(); [].forEach.call(root.querySelectorAll('[data-save]'), function (b) { var on = K.trip.has(b.dataset.save); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'In my trip' : 'Add to trip'; }); });
  if (list) {
    var over = function (e) { var c = e.target.closest('.xp-card'); if (layer) layer.active(c ? c.dataset.id.split(':')[1] : null); };
    list.addEventListener('mouseover', over); list.addEventListener('focusin', over);
  }
  if (base) { base.value = state.base; base.addEventListener('change', function () { state.base = base.value; tripCount(); render(true); }); }
  if (reach) { reach.value = String(state.reach); reach.addEventListener('change', function () { state.reach = Number(reach.value); render(true); }); }
  if (search) { var st; search.addEventListener('input', function () { clearTimeout(st); st = setTimeout(function () { state.q = search.value; state.max = 24; render(true); }, 180); }); search.form && search.form.addEventListener('submit', function (e) { e.preventDefault(); }); }

  function start() {
    K.data().then(function (d) {
      D = d; D.places.forEach(function (p) { facts[p.id] = core.fact(p); });
      root.classList.add('is-ready'); tripCount(); render(false);
      return K.create(mapEl, { page: compact || window.innerWidth <= 960, three: function () { var n = state.base && core.NODES[core.BASES[state.base][1]]; return n && state.base !== 'city' ? [n[2], n[1]] : null; } }).then(function (c) { ctx = c; layer = K.pins(ctx, compact ? 46 : 42); drawPins(true); }, function () { K.failed(mapEl); });
    }).catch(function () { K.failed(mapEl, 'The map data did not load. Please reload the page.'); });
  }
  if (compact) K.near(root, start); else start();
})();
