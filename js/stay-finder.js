/* Where-to-stay finder: six taps, then the areas ranked by how well they match. */
(function () {
  'use strict';
  var root = document.querySelector('[data-stay]'); if (!root) return;
  var A = JSON.parse(document.getElementById('stay-data').textContent), core = window.TACore, K = window.TAKit, steps = [].slice.call(root.querySelectorAll('.sf-step')), bar = root.querySelector('.sf-bar span'), res = root.querySelector('.sf-result'), back = root.querySelector('.sf-back'), at = 0, picks = [];
  // Each answer adds weight to some area scores. Negative weights push an area down.
  var W = {
    sand: { sand: 3 }, streets: { old: 3 }, forest: { nature: 3 }, prom: { out: 2, sea: 1 }, golf: { golf: 5 },
    couple: { small: 1, quiet: 1 }, family: { kids: 3 }, friends: { out: 2 }, solo: { nocar: 1, out: 1, city: 1 },
    resort: { resort: 3.2 }, small: { small: 3 }, cityhotel: { city: 2.6 },
    quiet: { quiet: 2.6 }, dinner: { out: 1.6, old: 1 }, bars: { out: 2.6, quiet: -1.2 }, show: { resort: 2 },
    foot: { nocar: 2.6 }, car: { nature: 1.2 }, transfer: { resort: 1, nocar: 0.6 }
  };
  function score(a) {
    var v = 0, max = 0;
    picks.forEach(function (p) {
      if (p === 'near' || p === 'mid' || p === 'any') { var m = a.airport, w = p === 'near' ? 14 : p === 'mid' ? 9 : 0; max += w; v += p === 'near' ? (m <= 45 ? w : m <= 75 ? w * 0.35 : 0) : p === 'mid' ? (m <= 105 ? w : m <= 140 ? w * 0.4 : 0) : 0; return; }
      var o = W[p] || {}; for (var k in o) { v += o[k] * a.s[k]; if (o[k] > 0) max += o[k] * 5; }
    });
    return Math.max(8, Math.round(v / (max || 1) * 100));
  }
  function show(n) {
    at = n; steps.forEach(function (s, i) { s.hidden = i !== n; }); res.hidden = true; back.hidden = n === 0; bar.style.width = (n / steps.length * 100) + '%';
    root.querySelector('.sf-n').textContent = 'Question ' + (n + 1) + ' of ' + steps.length;
    if (n) steps[n].querySelector('legend').focus({ preventScroll: true });
  }
  function hotels(a) { return a.hotels.map(function (h) { return '<a class="sf-hotel" href="' + h.u + '">' + K.img(h.p, 320, 220, '') + '<span>' + K.esc(h.t) + '</span></a>'; }).join(''); }
  function finish(fromLink) {
    var r = A.map(function (a) { return { a: a, v: score(a) }; }).sort(function (x, y) { return y.v - x.v || x.a.airport - y.a.airport; }), w = r[0].a;
    steps.forEach(function (s) { s.hidden = true; }); back.hidden = false; bar.style.width = '100%'; root.querySelector('.sf-n').textContent = 'Your match';
    res.hidden = false;
    res.innerHTML = '<div class="sf-win"><div class="sf-win-img">' + K.img(w.p, 960, 720, w.name) + '</div><div class="sf-win-copy"><p class="eyebrow">' + r[0].v + '% match</p><h2 tabindex="-1">' + K.esc(w.name) + '</h2><p class="lead">' + K.esc(w.line) + '</p><p>' + K.esc(w.trade) + '</p><p class="sf-air">About ' + core.mins(w.airport) + ' by car from Antalya Airport</p><p class="button-row"><a class="btn btn-orange" href="/trip-planner/?base=' + w.id + '&days=3">Plan 3 days from here</a><a class="btn btn-outline" href="' + w.link + '">See places to stay</a></p></div></div>' +
      (w.hotels.length ? '<div class="sf-hotels">' + hotels(w) + '</div>' : '') +
      '<h3>Close behind</h3><div class="sf-next">' + r.slice(1, 4).map(function (x) { return '<a href="' + x.a.link + '">' + K.img(x.a.p, 320, 220, '') + '<span><b>' + K.esc(x.a.name) + '</b><small>' + x.v + '% match</small>' + K.esc(x.a.line) + '</span></a>'; }).join('') + '</div>' +
      '<p class="button-row"><button type="button" class="btn btn-sm" data-share>Send this to your travel partner</button><button type="button" class="btn btn-sm btn-outline" data-again>Start again</button></p>';
    history.replaceState(null, '', '/where-to-stay/?a=' + picks.join('.'));
    if (!fromLink) res.querySelector('h2').focus({ preventScroll: true });
    res.scrollIntoView({ block: 'start', behavior: K.move() ? 'smooth' : 'auto' });
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pick) { picks = picks.slice(0, at); picks[at] = b.dataset.pick; if (at + 1 < steps.length) show(at + 1); else finish(); }
    else if (b.classList.contains('sf-back')) { if (!res.hidden) show(steps.length - 1); else show(Math.max(0, at - 1)); }
    else if (b.hasAttribute('data-again')) { picks = []; history.replaceState(null, '', '/where-to-stay/'); show(0); root.scrollIntoView({ block: 'start' }); }
    else if (b.hasAttribute('data-share')) K.share(location.href, 'Where should we stay in Antalya?');
  });
  var a = (new URLSearchParams(location.search).get('a') || '').split('.'), all = steps.map(function (s) { return [].map.call(s.querySelectorAll('[data-pick]'), function (b) { return b.dataset.pick; }); });
  if (a.length === steps.length && a.every(function (x, i) { return all[i].indexOf(x) > -1; })) { picks = a; finish(true); } else show(0);
})();
