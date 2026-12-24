/* Trip planner page: reads a sentence or the quick settings, builds the days with TACore,
   draws them on the map and keeps every change in the page address so a plan can be shared. */
(function () {
  'use strict';
  var K = window.TAKit, core = window.TACore, root = document.querySelector('[data-planner]');
  if (!K || !core || !root) return;
  var form = root.querySelector('form'), wish = form.elements.wish, out = root.querySelector('.pl-days'), head = root.querySelector('.pl-head'), mapEl = root.querySelector('.pl-map'), said = root.querySelector('.pl-said'), board = root.querySelector('.pl-board'), ai = root.getAttribute('data-ai') === 'on';
  var COLORS = ['#0077B8', '#F15921', '#0E8F87', '#7B4BC4', '#B8860B', '#C2255C', '#3B7A2A'];
  var AREA_OF = { city: ['kaleici', 'city'], konyaalti: ['konyaalti'], lara: ['lara'], airport: ['lara'], aksu: ['lara', 'kaleici'], kadriye: ['belek'], belek: ['belek'], serik: ['belek', 'd-serik'], aspj: ['belek', 'side'], tasagil: ['side'], side: ['side'], manavgat: ['side', 'manavgat'], oluk: [], alanya: ['alanya'], gazipasa: ['alanya'], kemer: ['kemer'], goynuk: ['kemer'], phaselis: ['kemer'], tekirova: ['kemer'], cirali: ['kemer'], olymposj: ['kemer'], kas: ['kas'], kaputas: ['kalkan', 'kas'], kalkan: ['kalkan'], demre: [], finike: [], kumluca: [], ucagiz: ['kas'] };
  var D, byId = {}, facts = {}, q = {}, days = [], ctx, layer, pop, sel = -1, adding = -1;

  // ---- form <-> query ----------------------------------------------------
  function read() {
    var likes = [].map.call(form.querySelectorAll('[name=likes]:checked'), function (c) { return c.value; });
    return { days: Number(form.elements.days.value), base: form.elements.base.value, month: Number(form.elements.month.value), who: form.elements.who.value, likes: likes, pace: form.elements.pace.value, car: form.elements.car.checked, date: form.elements.date.value || '' };
  }
  function write(v) {
    if (v.days) form.elements.days.value = v.days; if (v.base) form.elements.base.value = v.base; if (v.month !== undefined) form.elements.month.value = v.month; if (v.who) form.elements.who.value = v.who; if (v.pace) form.elements.pace.value = v.pace; if (v.car !== undefined) form.elements.car.checked = v.car; if (v.date) form.elements.date.value = v.date;
    if (v.likes) [].forEach.call(form.querySelectorAll('[name=likes]'), function (c) { c.checked = v.likes.indexOf(c.value) > -1; });
    form.querySelector('.pl-days-n').textContent = form.elements.days.value;
  }
  function weekday() { return q.date ? new Date(q.date + 'T12:00:00Z').getUTCDay() : undefined; }
  function rowsList() { return D.places; }

  function build(extra) {
    q = Object.assign(read(), extra || {}); if (q.date) { q.month = Number(q.date.slice(5, 7)); form.elements.month.value = q.month; }
    q.weekday = weekday(); var p = core.plan(q, rowsList()); q = p.q; days = p.days; facts = p.facts; sel = -1; adding = -1;
  }
  function setDays(stopLists) {
    var bed = core.nights(q), trip = !!core.ROADTRIPS[q.base];
    days = stopLists.map(function (s, i) {
      var end = core.BASES[bed[Math.min(i, bed.length - 1)]][1], start = trip ? core.BASES[bed[Math.max(0, i - 1)]][1] : end, ids = s.filter(function (id) { return facts[id]; });
      return { title: titleFor(ids, end), start: start, end: end, stops: ids };
    });
  }
  function titleFor(ids, end) { if (!ids.length) return core.freeTitle(end, q.month); var best = null, n = 0; core.CLUSTERS.forEach(function (c) { var k = ids.filter(function (i) { return c.s.indexOf(i) > -1; }).length; if (k > n) { n = k; best = c; } }); return best && !(ids.length === 1 && best.s.length > 2) ? best.name : byId[ids[0]].t; }

  // ---- words about the plan ----------------------------------------------
  function dayDate(i) { if (!q.date) return null; var d = new Date(q.date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d; }
  function sched(d) { return core.schedule(d.stops.map(function (s) { return facts[s]; }), d.start, d.end); }
  function weatherLine() {
    if (!q.month) return ''; var c = core.CLIMATE[q.month - 1], swim = c[3] >= 24 ? 'warm enough to stay in' : c[3] >= 21 ? 'fine for a swim' : c[3] >= 18.4 ? 'a brisk dip' : 'for the brave';
    return core.MONTHS[q.month - 1] + ' averages: ' + Math.round(c[0]) + '°C by day, sea ' + Math.round(c[3]) + '°C (' + swim + '), ' + (c[2] < 1 ? 'almost no rain' : Math.round(c[2]) + ' rainy days') + '.';
  }
  function food(node, i, skip) {
    var areas = AREA_OF[node] || [], all = D.venues.filter(function (v) { return v.k === 'eat' && areas.indexOf(v.a) > -1 && v.p && !v.ph && v.id !== skip; });
    return all.length ? all[(i * 5 + node.length) % all.length] : null;
  }
  function onThatDay(i) {
    var d = dayDate(i); if (!d) return []; var iso = d.toISOString().slice(0, 10), end = days[i].end, near = {};
    (AREA_OF[end] || []).forEach(function (a) { near[a] = 1; }); if (/^(city|konyaalti|lara)$/.test(end)) ['kaleici', 'city', 'konyaalti', 'lara', 'kepez'].forEach(function (a) { near[a] = 1; });
    return D.events.filter(function (e) { return e.s <= iso && e.e >= iso && near[e.a]; }).sort(function (a, b) { return (a.s === iso ? 0 : 1) - (b.s === iso ? 0 : 1); }).slice(0, 2);
  }
  function mapsLink(d) {
    var a = core.NODES[d.start], b = core.NODES[d.end], pts = d.stops.map(function (s) { return facts[s]; }).slice(0, 9), walk = pts.every(function (p) { return p.node === d.start && p.km < 1.2; });
    return 'https://www.google.com/maps/dir/?api=1&origin=' + a[1] + ',' + a[2] + '&destination=' + b[1] + ',' + b[2] + '&waypoints=' + encodeURIComponent(pts.map(function (p) { return p.lat + ',' + p.lng; }).join('|')) + '&travelmode=' + (walk ? 'walking' : 'driving');
  }
  function hours(h) { return h < 1 ? Math.round(h * 60) + ' min' : (h % 1 ? Math.floor(h) + '½' : h) + ' h'; }

  // ---- drawing -----------------------------------------------------------
  function stopHtml(di, row, si, n) {
    var p = byId[row.id], l = row.leg, drive = l.walk ? (si ? 'Short walk' : 'On your doorstep') : core.mins(l.min) + ' drive, ' + core.kms(l.km);
    return '<li class="pl-stop" data-stop="' + row.id + '"><p class="pl-leg">' + drive + '</p><div class="pl-stop-card"><a class="pl-stop-img" href="' + p.u + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">' + K.img(p.p, 240, 180, '') + '<b style="background:' + COLORS[di % 7] + '">' + (si + 1) + '</b></a><div><p class="pl-time">' + core.clock(row.at) + ' <span>about ' + hours(row.hours) + '</span></p><h4><a href="' + p.u + '" target="_blank" rel="noopener">' + K.esc(p.t) + '</a></h4><p class="pl-why">' + K.esc(row.note || p.x) + '</p></div>' +
      '<div class="pl-edit" role="group" aria-label="Change ' + K.esc(p.t) + '"><button type="button" data-act="up"' + (si ? '' : ' disabled') + ' aria-label="Move ' + K.esc(p.t) + ' earlier"><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button><button type="button" data-act="down"' + (si < n - 1 ? '' : ' disabled') + ' aria-label="Move ' + K.esc(p.t) + ' later"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button><button type="button" class="txt" data-act="swap">Swap</button><button type="button" data-act="del" aria-label="Remove ' + K.esc(p.t) + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div></li>';
  }
  function eatHtml(v, label) { return v ? '<a class="pl-eat" href="' + v.u + '" target="_blank" rel="noopener">' + K.img(v.p, 120, 120, '') + '<span><small>' + label + '</small>' + K.esc(v.t) + '</span></a>' : ''; }
  function dayHtml(d, i) {
    var s = sched(d), si = 0, n = d.stops.length, date = dayDate(i), lunch = null, ev = onThatDay(i);
    var items = s.rows.map(function (r) { if (r.lunch) { lunch = food(r.near, i); return lunch ? '<li class="pl-lunch"><p class="pl-time">' + core.clock(r.at) + '</p>' + eatHtml(lunch, 'Lunch nearby') + '</li>' : '<li class="pl-lunch"><p class="pl-time">' + core.clock(r.at) + '</p><p>Lunch on the way</p></li>'; } return stopHtml(i, r, si++, n); }).join('');
    var dinner = food(d.end, i + 2, lunch && lunch.id), late = s.ends > 18.5 * 60;
    return '<section class="pl-day" data-day="' + i + '" style="--day:' + COLORS[i % 7] + '" aria-labelledby="day-' + i + '"><header><button type="button" class="pl-day-btn" data-act="focus" aria-label="Show day ' + (i + 1) + ' on the map">' + (i + 1) + '</button><div><p>' + (date ? date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) : 'Day ' + (i + 1)) + '</p><h3 id="day-' + i + '">' + K.esc(d.title) + '</h3></div></header>' +
      (n ? '<p class="pl-sum">' + (s.drive < 8 ? 'All on foot' : core.mins(s.drive) + ' in the car, ' + s.km + ' km') + ' · back around ' + core.clock(s.ends) + (late ? ' · a long one' : '') + (d.end !== d.start ? ' · sleep in ' + K.esc(core.NODES[d.end][0]) : '') + '</p><ol class="pl-stops">' + items + '</ol>' : '<p class="pl-free">' + (core.beachDay(d.end, q.month) && d.end === d.start ? 'Leave the car. Swim, eat, swim again. <a href="/beaches/?base=' + q.base + '">See the beaches near ' + K.esc(core.NODES[d.end][0]) + '</a>.' : 'Nothing planned. Sleep in, or go back to the place you liked best.') + (d.end !== d.start ? ' Tonight you sleep in ' + K.esc(core.NODES[d.end][0]) + '.' : '') + '</p>') +
      (dinner || ev.length ? '<div class="pl-eve">' + eatHtml(dinner, 'Dinner idea') + ev.map(function (e) { return '<a class="pl-eat" href="' + e.u + '" target="_blank" rel="noopener">' + (e.p ? K.img(e.p, 120, 120, '') : '<span class="tk-noimg"></span>') + '<span><small>On that day' + (e.h ? ' · ' + K.esc(e.h) : '') + '</small>' + K.esc(e.t) + '</span></a>'; }).join('') + '</div>' : '') +
      '<p class="pl-day-foot"><button type="button" class="pl-link" data-act="add" aria-expanded="' + (adding === i) + '">Add a place</button>' + (n ? '<a class="pl-link" href="' + K.esc(mapsLink(d)) + '" target="_blank" rel="noopener">Open in Google Maps</a>' : '') + '</p>' + (adding === i ? addHtml(d) : '') + '</section>';
  }
  function addHtml(d) {
    return '<div class="pl-add">' + core.alternatives(d, days, q, facts, 6).map(function (id) { var p = byId[id], l = core.leg(d.stops.length ? facts[d.stops[d.stops.length - 1]] : d.end, facts[id]); return '<button type="button" data-act="pick" data-id="' + id + '">' + K.img(p.p, 240, 160, '') + '<strong>' + K.esc(p.t) + '</strong><small>' + (l.walk ? 'a short walk' : core.mins(l.min) + ' away') + '</small></button>'; }).join('') + '</div>';
  }
  function render(opts) {
    opts = opts || {};
    var where = core.ROADTRIPS[q.base] ? core.ROADTRIPS[q.base].label : 'from ' + core.BASES[q.base][0], total = days.reduce(function (a, d) { return a + d.stops.length; }, 0), out_ = (q.must || []).filter(function (id) { return !days.some(function (d) { return d.stops.indexOf(id) > -1; }); });
    head.innerHTML = '<h2>' + days.length + (days.length === 1 ? ' day ' : ' days ') + K.esc(where) + '</h2><p>' + total + ' stops. ' + K.esc(weatherLine()) + '</p>' + (out_.length ? '<p class="pl-warn">Left out: ' + out_.map(function (id) { var f = facts[id]; return '<a href="' + byId[id].u + '">' + K.esc(byId[id].t) + '</a> (' + (f && f.o.off ? K.esc(f.o.off.replace(/\.$/, '')) : 'too far from where you sleep, try a road trip') + ')'; }).join(', ') + '.</p>' : '');
    out.innerHTML = days.map(dayHtml).join('');
    board.hidden = false; root.classList.add('has-plan');
    if (!opts.keepUrl) history.replaceState(null, '', '/trip-planner/?' + core.toQuery(q, days));
    drawMap(opts.fit !== false);
  }
  function drawMap(refit) {
    if (!ctx) return; var items = [], lines = [], pts = [];
    days.forEach(function (d, i) {
      var dim = sel > -1 && sel !== i; if (!d.stops.length && d.start === d.end) return;
      var s = sched(d), coords = []; s.path.forEach(function (p) { coords = coords.concat(p); }); if (coords.length > 1) lines.push({ id: i, color: COLORS[i % 7], coords: coords, dim: dim });
      if (dim) return; d.stops.forEach(function (id, n) {
        var f = facts[id], p = byId[id]; pts.push([f.lng, f.lat]);
        items.push({ id: id, lng: f.lng, lat: f.lat, cls: 'tk-photo tk-num', label: 'Day ' + (i + 1) + ', stop ' + (n + 1) + ': ' + p.t, photo: p.p, html: function () { return K.img(p.p, 96, 96, '') + '<i style="background:' + COLORS[i % 7] + '">' + (n + 1) + '</i>'; }, onClick: function () { openStop(id, f); } });
      });
      [d.start, d.end].forEach(function (b, k) { if (k && d.start === d.end) return; var id = 'bed-' + b; if (!items.some(function (x) { return x.id === id; })) { pts.push([core.NODES[b][2], core.NODES[b][1]]); items.push({ id: id, lng: core.NODES[b][2], lat: core.NODES[b][1], keep: true, anchor: 'bottom', cls: 'tk-base', label: 'You sleep in ' + core.NODES[b][0], html: function () { return K.esc(core.NODES[b][0].replace(/ &.*/, '')); }, onClick: function () {} }); } });
    });
    K.routes(ctx, lines); layer.set(items); if (refit) K.fit(ctx, pts);
  }
  function openStop(id, f) {
    if (pop) pop.remove(); var p = byId[id];
    pop = new ctx.ml.Popup({ offset: 26, maxWidth: '260px', className: 'tk-pop' }).setLngLat([f.lng, f.lat]).setHTML('<div class="tk-pop-img">' + K.img(p.p, 480, 300, '') + '</div><h3><a href="' + p.u + '" target="_blank" rel="noopener">' + K.esc(p.t) + '</a></h3><p>' + K.esc(p.x) + '</p>').addTo(ctx.map);
    var li = out.querySelector('[data-stop="' + id + '"]'); if (li) { [].forEach.call(out.querySelectorAll('.is-on'), function (x) { x.classList.remove('is-on'); }); li.classList.add('is-on'); if (window.innerWidth > 960) li.scrollIntoView({ block: 'center', behavior: K.move() ? 'smooth' : 'auto' }); }
  }

  // ---- editing -----------------------------------------------------------
  out.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]'); if (!b) return;
    var i = Number(b.closest('.pl-day').dataset.day), d = days[i], li = b.closest('.pl-stop'), id = li && li.dataset.stop, at = id ? d.stops.indexOf(id) : -1, act = b.dataset.act, keep = act;
    if (act === 'focus') { sel = sel === i ? -1 : i; [].forEach.call(out.querySelectorAll('.pl-day'), function (x, k) { x.classList.toggle('is-sel', k === sel); }); drawMap(true); if (window.innerWidth <= 960 && sel > -1) mapEl.scrollIntoView({ block: 'center' }); return; }
    if (act === 'up') { d.stops.splice(at - 1, 0, d.stops.splice(at, 1)[0]); } else if (act === 'down') { d.stops.splice(at + 1, 0, d.stops.splice(at, 1)[0]); }
    else if (act === 'del') { d.stops.splice(at, 1); if (!d.stops.length) d.title = titleFor([], d.end); }
    else if (act === 'swap') { q.avoid = (q.avoid || []).concat(id); var alt = core.alternatives(d, days, q, facts, 1)[0]; if (!alt) return K.toast('Nothing else fits near here'); d.stops[at] = alt; id = alt; d.title = titleFor(d.stops); K.toast(byId[alt].t + ' is in'); }
    else if (act === 'add') { adding = adding === i ? -1 : i; } else if (act === 'pick') { d.stops.push(b.dataset.id); id = b.dataset.id; adding = -1; if (d.stops.length === 1) d.title = titleFor(d.stops); K.toast(byId[id].t + ' is in'); }
    render({ fit: act !== 'add' });
    var day = out.querySelector('[data-day="' + i + '"]'), again = id && day.querySelector('[data-stop="' + id + '"] [data-act="' + (keep === 'pick' ? 'swap' : keep) + '"]:not(:disabled)'); (again || day.querySelector('[data-act="add"]')).focus({ preventScroll: true });
  });

  // ---- asking ------------------------------------------------------------
  function say(html) { said.innerHTML = html || ''; said.hidden = !html; }
  function understood(p) {
    var bits = []; if (p.days) bits.push(p.days + (p.days === 1 ? ' day' : ' days')); if (p.base) bits.push(core.ROADTRIPS[p.base] ? 'a road trip' : 'staying in ' + core.BASES[p.base][0]); if (p.month) bits.push(core.MONTHS[p.month - 1]); if (p.who) bits.push({ family: 'with children', friends: 'with friends', solo: 'on your own', couple: 'as a couple' }[p.who]); if (p.likes) bits.push(p.likes.map(function (l) { return core.INTERESTS[l].toLowerCase(); }).join(' and ')); if (p.pace) bits.push(p.pace === 'easy' ? 'an easy pace' : 'full days'); if (p.car === false) bits.push('no car'); if (p.must) bits.push('including ' + p.must.map(function (m) { return byId[m] ? byId[m].t : m; }).join(', '));
    return bits;
  }
  function local(text) {
    var p = core.parse(text, D.places); write(p); if (p.month) form.elements.date.value = '';
    build(p.must ? { must: p.must } : null); var u = understood(p);
    say(u.length ? 'I read that as: <strong>' + K.esc(u.join(', ')) + '</strong>. Change anything below.' : 'I couldn’t pick out dates, places or interests, so here is a plan from the settings below.'); render();
  }
  function ask(text) {
    var btn = form.querySelector('.pl-go'); btn.disabled = true; btn.classList.add('is-busy'); say('Writing your plan from our guide…');
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 25000);
    return fetch('/api/trip-plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined, body: JSON.stringify({ text: text, settings: read(), current: root.classList.contains('is-edited') ? days.map(function (d) { return d.stops; }) : null }) })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (a) {
        var s = core.fromQuery('?' + [a.base && 'base=' + a.base, 'days=' + a.days.length, a.month && 'month=' + a.month, a.who && 'who=' + a.who, a.pace && 'pace=' + a.pace, a.car === false && 'car=0'].filter(Boolean).join('&')).q;
        write(s); if (a.month) form.elements.date.value = ''; build(); setDays(a.days.map(function (d) { return d.stops; })); a.days.forEach(function (d, i) { if (days[i] && d.title) days[i].title = d.title; });
        root.classList.add('is-edited'); say(K.esc(a.reply) + ' <small>Written by AI from our own guide pages. Check hours before you go.</small>'); render();
      }).catch(function () { local(text); }).then(function () { clearTimeout(timer); btn.disabled = false; btn.classList.remove('is-busy'); });
  }
  function toResult() { board.scrollIntoView({ block: 'start', behavior: K.move() ? 'smooth' : 'auto' }); }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (!D) return; var t = wish.value.trim();
    if (t && ai) ask(t).then(toResult); else { if (t) local(t); else { say(''); build(); render(); } toResult(); }
  });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-say]'); if (b) { wish.value = b.dataset.say; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); }
    var s = e.target.closest('button[data-step]'); if (s) { var n = Math.max(1, Math.min(7, Number(form.elements.days.value) + Number(s.dataset.step))); form.elements.days.value = n; form.querySelector('.pl-days-n').textContent = n; changed(); }
  });
  var ct; function changed() { clearTimeout(ct); ct = setTimeout(function () { if (!D) return; say(''); wish.value = ''; build({ must: q.must }); render(); }, 120); }
  form.addEventListener('change', function (e) { if (e.target !== wish) changed(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-plan]'); if (!b) return;
    if (b.dataset.plan === 'share') K.share(location.origin + '/trip-planner/?' + core.toQuery(q, days), 'Our Antalya plan'); else if (b.dataset.plan === 'print') window.print(); else if (b.dataset.plan === 'again') { q.avoid = (q.avoid || []).concat(days.reduce(function (a, d) { return a.concat(d.stops.filter(function (s) { return facts[s].tags.indexOf('top') < 0; })); }, [])).slice(-40); var av = q.avoid; build({ avoid: av, must: q.must }); render(); toResult(); }
  });

  K.data().then(function (d) {
    D = d; D.places.forEach(function (p) { byId[p.id] = p; facts[p.id] = core.fact(p); });
    var f = core.fromQuery(location.search), now = new Date(), saved = /[?&]saved=1/.test(location.search) ? K.trip.list().filter(function (id) { return byId[id]; }) : [];
    write(Object.assign({ month: now.getMonth() + 1 }, f.q));
    if (f.text && !f.stops) { wish.value = f.text; if (ai) ask(f.text); else local(f.text); }
    else if (saved.length) { write({ days: Math.max(1, Math.min(7, Math.ceil(saved.length / 3))) }); build({ must: saved }); say('Built around the <strong>' + saved.length + (saved.length === 1 ? ' place' : ' places') + '</strong> you saved on the map.'); render(); }
    else { build(); if (f.stops) setDays(f.stops); render({ keepUrl: !f.has }); }
    root.classList.add('is-ready');
    K.near(mapEl, function () { K.create(mapEl, { page: window.innerWidth <= 960 }).then(function (c) { ctx = c; layer = K.pins(ctx, 34); drawMap(true); }, function () { K.failed(mapEl); }); });
  }).catch(function () { say('The planner did not load. Please reload the page.'); });
})();
