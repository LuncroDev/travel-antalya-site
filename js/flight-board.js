/* Arrivals and departures at Antalya Airport with a map of the planes in the air.
   The flights come from /api/flights (netlify/functions/flights.mjs, lib/flights.js). All times are minutes since 1970 (UTC), shown in Antalya time:
   { id, also: partner numbers, code, air, at: due, real: best known time, fly: minutes in the air, st: what the source reported, term, gate, belt, desk }
   Only the source says that a plane has landed, left or been cancelled. The clock alone never does. */
(function (root, factory) {
  var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else { root.TAFlights = api; api.start(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var HOME = [607, 728], NS = 'http://www.w3.org/2000/svg', PLANE = 'M21.5 12c0-.9-.8-1.5-1.8-1.5h-5L9.3 3H7.2l2.7 7.5H5.2L3.5 8.2H2l1 3.8-1 3.8h1.5l1.7-2.3h4.7L7.2 21h2.1l5.4-7.5h5c1 0 1.8-.6 1.8-1.5Z';
  // The same Mercator view as images/flights/map.svg.
  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  function xy(lat, lng) { return [500 + 900 * (lng - 24) * Math.PI / 180, 500 - 900 * (merc(lat) - merc(47.6))]; }
  // A gentle arc between two points and the place and heading on it after the share k of the way.
  function arc(a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], s = dx > 0 ? 1 : -1; return [a, [(a[0] + b[0]) / 2 + dy * .16 * s, (a[1] + b[1]) / 2 - dx * .16 * s], b]; }
  function on(c, k) {
    var i = 1 - k, x = i * i * c[0][0] + 2 * i * k * c[1][0] + k * k * c[2][0], y = i * i * c[0][1] + 2 * i * k * c[1][1] + k * k * c[2][1];
    var tx = i * (c[1][0] - c[0][0]) + k * (c[2][0] - c[1][0]), ty = i * (c[1][1] - c[0][1]) + k * (c[2][1] - c[1][1]);
    return [x, y, Math.atan2(ty, tx) * 180 / Math.PI];
  }
  // What to say about a flight at a given minute. Late means a quarter of an hour or more.
  function state(f, dir, now) {
    var real = f.real || f.at, s = f.st || '', late = real - f.at >= 15 || s === 'late', k; if (s === 'off' || s === 'div' || s === 'maybe') return { k: s, real: f.at, late: false, share: 0 };
    var share = f.fly ? Math.max(0, Math.min(1, (now - (dir === 'arr' ? real - f.fly : real)) / f.fly)) : 0, up = s === 'air' || s === 'near', over = now > real + 5;
    if (dir === 'arr') k = s === 'landed' ? 'landed' : over ? 'wait' : s === 'near' || up && real - now <= 15 ? 'soon' : late ? 'late' : up ? 'air' : s ? 'ok' : 'plan';
    else k = up || s === 'landed' ? 'gone' : s === 'board' ? 'board' : over ? 'wait' : late ? 'late' : s === 'desk' ? 'desk' : s ? 'ok' : 'plan';
    return { k: k, real: real, late: late, share: k === 'landed' ? 1 : dir === 'dep' && k !== 'gone' ? 0 : share };
  }
  function clock(m) { m = (Math.round(m) + 180) % 1440; var h = Math.floor(m / 60), i = m % 60; return (h < 10 ? '0' : '') + h + ':' + (i < 10 ? '0' : '') + i; }
  function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.-]/g, '').replace(/ı/g, 'i').replace(/ß/g, 'ss'); }

  function start() {
    var box = document.querySelector('[data-flights]'); if (!box) return;
    var D = JSON.parse(box.querySelector('script').textContent), L = D.lang === 'de' ? 1 : 0, S = D.say, el = function (s) { return box.querySelector(s); }, list = el('.fb-list'), dir = 'arr', shown = 8, query = '', open = '', grown = 0, t0 = 0, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, B = null;
    function now() { return Date.now() / 6e4; }
    function city(f) { var a = B.airports[f.code]; return L && a[1] || a[0]; }
    function line(f) { return D.airlines[f.air] || [B.airlines[f.air] || f.air, '#3E5A6E']; }
    function words(f) { var a = B.airports[f.code]; return plain([f.id].concat(f.also || [], a[0], a[1], f.code, line(f)[0]).join(' ')); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function day(m) { return new Date((m + 180) * 6e4).toLocaleDateString(L ? 'de-DE' : 'en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }); }
    function key(f) { return dir + f.id + f.at; }
    function pick(t) {
      return B[dir].filter(function (f) { var s = state(f, dir, t); return s.real > t - (query ? 90 : s.k === 'gone' ? 12 : s.k === 'landed' ? 25 : 45) && (!query || words(f).indexOf(query) > -1); }).sort(function (a, b) { var x = state(a, dir, t), y = state(b, dir, t); return (x.late ? x.real : a.at) - (y.late ? y.real : b.at); });
    }
    function chip(s) { return s.k === 'landed' || s.k === 'gone' ? S[s.k] + ' ' + clock(s.real) : S[s.k]; }
    function hall(f) { var t = f.term || (B.airports[f.code][4] === 'TR' ? 'D' : '2'); return t === 'D' ? D.dom : D.terminal + ' ' + t; }
    function row(f, t) {
      var s = state(f, dir, t), a = line(f), k = key(f), isOpen = open === k, moved = s.k !== 'off' && Math.abs(s.real - f.at) > 4, arr = dir === 'arr', here = '<b>' + clock(moved ? s.real : f.at) + '</b>', there = f.fly ? '<b>' + clock(arr ? s.real - f.fly : s.real + f.fly) + '</b>' : '', left = Math.round(arr ? s.real - t : s.real + f.fly - t), other = esc(city(f));
      var facts = [esc(a[0]) + ' ' + esc(f.id) + (f.also ? ' (' + S.also + ' ' + esc(f.also.join(', ')) + ')' : ''), esc(hall(f)), f.desk ? S.desks + ' ' + esc(f.desk) : '', f.gate ? 'Gate ' + esc(f.gate) : '', f.belt ? S.belt + ' ' + esc(f.belt) : '', moved ? S.due + ' ' + clock(f.at) : '', (arr ? s.k === 'air' || s.k === 'soon' || s.k === 'late' && s.share > 0 : s.k === 'gone' && s.share < 1) && left > 0 ? left + ' ' + S.to : ''].filter(Boolean).join(' · ');
      var trip = '<div class="fb-trip" style="--k:' + (s.share * 100).toFixed(1) + '%"><span>' + (arr ? other + there : 'Antalya' + here) + '</span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + PLANE + '"/></svg></i><span>' + (arr ? 'Antalya' + here : other + there) + '</span></div><p>' + facts + '</p>';
      return '<li class="is-' + s.k + (isOpen ? ' is-open' : '') + '" data-id="' + esc(k) + '"><button type="button" aria-expanded="' + isOpen + '"><span class="fb-time">' + (moved ? '<s>' + clock(f.at) + '</s>' : '') + '<b' + (s.late ? ' class="is-behind"' : '') + '>' + clock(moved ? s.real : f.at) + '</b></span><span class="fb-code" style="background:' + a[1] + (a[2] ? ';color:#1B2B38' : '') + '" aria-hidden="true">' + esc(f.air) + '</span><span class="fb-city"><b>' + other + '</b><small>' + esc(a[0]) + ' ' + esc(f.id) + '</small></span><span class="fb-state">' + chip(s) + '</span></button><div class="fb-open"' + (isOpen ? '' : ' hidden') + '>' + trip + '</div></li>';
    }
    function render() {
      var t = now(); el('.fb-now b').textContent = clock(Math.floor(t)); if (!B) return;
      var found = pick(t), cut = query ? Math.max(shown, 12) : shown, last = day(t);
      list.innerHTML = found.slice(0, cut).map(function (f) { var d = day(state(f, dir, t).late ? f.real : f.at), head = d !== last && f.at > t ? '<li class="fb-day">' + d + '</li>' : ''; if (head) last = d; return head + row(f, t); }).join('');
      el('.fb-none').hidden = found.length > 0; el('.fb-more').hidden = found.length <= cut; el('.fb-src b').textContent = clock(B.at); map(t);
    }
    // The board is read again every five minutes while the page is open.
    function load() {
      return fetch('/api/flights').then(function (r) { if (!r.ok) throw new Error('flights'); return r.json(); }).then(function (b) {
        var first = !B; B = b; box.classList.remove('is-waiting', 'is-down'); render(); if (first && !still) requestAnimationFrame(grow);
      }).catch(function () { if (!B) { box.classList.remove('is-waiting'); box.classList.add('is-down'); list.innerHTML = ''; } });
    }
    // ---------- map ----------
    var planes = {}, layer = el('.fb-planes'), arcs = el('.fb-arcs'), names = el('.fb-names');
    function make(tag, attrs, into) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); into.appendChild(n); return n; }
    function map(t) {
      var svg = el('.fb-map svg'), w = svg.clientWidth || 600, h = svg.clientHeight || 600, scale = 1 / Math.max(w, h) * 1000, keep = {}, up = [];
      B[dir].forEach(function (f) { var s = state(f, dir, t), a = B.airports[f.code]; if (a[2] && s.share > .015 && s.share < .995) up.push([f, s]); });
      up.forEach(function (u) {
        var f = u[0], id = key(f), p = planes[id]; keep[id] = 1;
        if (!p) {
          var a = B.airports[f.code], far = xy(a[2], a[3]), c = dir === 'arr' ? arc(far, HOME) : arc(HOME, far); p = planes[id] = { c: c, k: 0, name: city(f), far: far };
          p.path = make('path', { d: 'M' + c[0].join(' ') + 'Q' + c[1].join(' ') + ' ' + c[2].join(' '), pathLength: 1 }, arcs); p.g = make('g', { tabindex: -1 }, layer); p.g.dataset.id = id;
          make('circle', { r: 16, fill: 'transparent' }, p.g); make('path', { d: PLANE, transform: 'translate(-12 -12)' }, p.g);
          p.g.addEventListener('click', function () { show(id, f.id); }); p.g.addEventListener('mouseenter', function () { hot(id); }); p.g.addEventListener('mouseleave', function () { hot(''); });
        }
        p.share = u[1].share; p.f = f;
      });
      Object.keys(planes).forEach(function (id) { if (!keep[id]) { planes[id].g.remove(); planes[id].path.remove(); delete planes[id]; } });
      el('.fb-map figcaption b').textContent = up.length + ' ' + D.map[dir === 'arr' ? 0 : 1].replace(/^./, function (c) { return L ? c : c.toLowerCase(); }); svg.setAttribute('aria-label', D.map[dir === 'arr' ? 0 : 1]);
      if (still) grown = 1; place(scale); label(scale);
    }
    function place(scale) {
      Object.keys(planes).forEach(function (id) { var p = planes[id], k = p.share * grown, q = on(p.c, k); p.g.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') rotate(' + q[2].toFixed(1) + ') scale(' + (scale * 1.05).toFixed(3) + ')'); p.path.style.strokeDasharray = k.toFixed(3) + ' 1'; p.q = q; });
    }
    // Names of the towns, as many as fit without touching each other.
    function label(scale, only) {
      names.textContent = ''; var used = [[HOME[0] - 14 * scale, HOME[1] - 14 * scale, HOME[0] + 86 * scale, HOME[1] + 14 * scale]].concat(Object.keys(planes).map(function (id) { var p = planes[id], q = on(p.c, p.share), r = 11 * scale; return [q[0] - r, q[1] - r, q[0] + r, q[1] + r]; })), size = 14.5 * scale, seen = {}, vis = view(scale);
      write('Antalya', HOME[0] + 14 * scale, HOME[1] + 5 * scale, 'is-home');
      Object.keys(planes).sort(function (a, b) { return (b === only) - (a === only) || planes[b].share - planes[a].share; }).forEach(function (id) {
        var p = planes[id], wide = p.name.length * 8.4 * scale, x = p.far[0], y = p.far[1], s = scale; if (seen[p.name] || x < vis[0] || y < vis[1] || x > vis[2] || y > vis[3]) return;
        // Left of the town first, because the planes leave to the right. Then above it, then right.
        var free = [[x - wide - 8 * s, y + 5 * s], [x - wide / 2, y - 9 * s], [x + 8 * s, y + 5 * s]].filter(function (c) { var b = [c[0], c[1] - 13 * s, c[0] + wide, c[1] + 4 * s]; return b[0] > vis[0] + 6 * s && b[2] < vis[2] - 6 * s && b[1] > vis[1] + 4 * s && (id === only || !used.some(function (u) { return b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]; })); })[0]; if (!free) return;
        used.push([free[0], free[1] - 13 * s, free[0] + wide, free[1] + 4 * s]); seen[p.name] = 1; make('circle', { cx: x, cy: y, r: 3.4 * s }, names); write(p.name, free[0], free[1], id === only ? 'is-hot' : '');
      });
      function write(s, x, y, c) { var n = make('text', { x: x.toFixed(1), y: y.toFixed(1), 'font-size': size.toFixed(1), 'class': c }, names); n.textContent = s; }
    }
    function view(scale) { var svg = el('.fb-map svg'), w = svg.clientWidth * scale, h = svg.clientHeight * scale; return [500 - w / 2, 500 - h / 2, 500 + w / 2, 500 + h / 2]; }
    function hot(id) {
      Object.keys(planes).forEach(function (k) { var o = k === id || !id && k === open; planes[k].g.classList.toggle('is-hot', o); planes[k].path.classList.toggle('is-hot', o); if (o) layer.appendChild(planes[k].g); });
      var svg = el('.fb-map svg'), scale = 1000 / Math.max(svg.clientWidth, svg.clientHeight); label(scale, id || open);
    }
    function grow(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 2600); grown = 1 - Math.pow(1 - k, 3); var svg = el('.fb-map svg'); place(1000 / Math.max(svg.clientWidth, svg.clientHeight)); if (k < 1) requestAnimationFrame(grow); }
    // From the list: open or close a row. From the map: bring the row of that plane into view.
    function show(id, number) {
      open = open === id && !number ? '' : id; var t = now(), i = pick(t).map(key).indexOf(id); if (number && i < 0) { query = plain(number); el('#fb-q').value = number; } else if (i >= shown) shown = i + 1;
      render(); hot(open); if (number) { var li = find(id); if (li) li.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }
    }
    function find(id) { return Array.prototype.filter.call(list.children, function (li) { return li.dataset.id === id; })[0]; }
    list.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var id = b.parentNode.dataset.id; show(id); var li = find(id); if (li) li.querySelector('button').focus(); });
    list.addEventListener('mouseover', function (e) { var li = e.target.closest('[data-id]'); if (li) hot(li.dataset.id); }); list.addEventListener('mouseleave', function () { hot(''); });
    box.querySelectorAll('[data-dir]').forEach(function (b) { b.addEventListener('click', function () { dir = b.dataset.dir; open = ''; shown = 8; box.querySelectorAll('[data-dir]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); render(); if (B && !still) { t0 = 0; grown = 0; requestAnimationFrame(grow); } }); });
    el('#fb-q').addEventListener('input', function (e) { query = plain(e.target.value); shown = 8; render(); }); el('form').addEventListener('submit', function (e) { e.preventDefault(); });
    el('.fb-more').addEventListener('click', function () { shown += 10; render(); });
    // ---------- to the hotel ----------
    var way = function (k) { return document.querySelector('[data-way="' + k + '"]'); }, H = D.hotel;
    function hotel() {
      var id = document.querySelector('[name=fb-area]:checked').value, a = D.areas.filter(function (x) { return x.id === id; })[0], h = Math.floor(a.min / 60), m = Math.round(a.min % 60 / 5) * 5;
      way('drive').querySelector('b').textContent = h ? h + ' h' + (m ? ' ' + m + ' ' + H.min : '') : Math.round(a.min / 5) * 5 + ' ' + H.min; way('drive').querySelector('small').textContent = a.km; way('drive').querySelector('span').textContent = a[L ? 'de' : 'en'];
      var ph = way('drive').querySelector('img'); if (ph.alt !== a.alt[L]) { ph.srcset = a.set; ph.src = a.src; ph.alt = a.alt[L]; }
      function range(r) { return r[0] === r[1] || r.length === 1 ? '€' + r[0] : '€' + r[0] + '–' + r[1]; }
      way('taxi').querySelector('b').textContent = a.taxi.length ? range(a.taxi) : '–'; way('taxi').querySelector('small').textContent = a.taxi.length ? H.taxiNote : H.agree;
      way('vip').querySelector('b').textContent = range(a.vip); way('vip').querySelector('small').textContent = H.vipNote; way('bus').querySelector('b').textContent = L ? a.bus[0].replace('min', 'Min.').replace(' h', ' Std.') : a.bus[0]; way('bus').querySelector('small').textContent = a.bus[1 + L];
    }
    document.querySelectorAll('[name=fb-area]').forEach(function (i) { i.addEventListener('change', hotel); }); hotel();
    render(); load(); setInterval(render, 20000); setInterval(function () { if (!document.hidden) load(); }, 3e5); if (window.ResizeObserver) new ResizeObserver(function () { if (B) map(now()); }).observe(el('.fb-map'));
  }
  return { state: state, clock: clock, xy: xy, arc: arc, on: on, plain: plain, start: start };
});
