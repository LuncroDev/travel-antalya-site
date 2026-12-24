/* Travel Antalya map kit: MapLibre GL + OpenFreeMap tiles (OpenStreetMap data) in the brand palette,
   photo pins that group themselves when they would overlap, and route lines.
   The library loads only when a map comes near the screen. */
(function () {
  'use strict';
  var loading = null, V = (document.currentScript && document.currentScript.src.split('?v=')[1]) || '1';
  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML.replace(/"/g, '&quot;'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  // Small versions of our own photos and venue photos come from Netlify Image CDN.
  function thumb(src, w) {
    if (!src) return '';
    var m = src.match(/^\/\.netlify\/images\?url=([^&]+)/);
    return '/.netlify/images?url=' + (m ? m[1] : encodeURIComponent(src)) + '&w=' + w + '&q=70';
  }
  function img(src, w, h, alt, cls) {
    return src ? '<img data-tk' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(thumb(src, w)) + '" data-full="' + esc(src) + '" width="' + w + '" height="' + h + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">' : '<span class="tk-noimg"></span>';
  }
  // If the resized copy is unavailable, fall back to the full photo once.
  document.addEventListener('error', function (e) { var i = e.target; if (i && i.dataset && i.dataset.full && i.hasAttribute('data-tk')) { i.removeAttribute('data-tk'); i.src = i.dataset.full; } }, true);
  function load() {
    if (loading) return loading;
    return (loading = new Promise(function (ok, no) {
      if (window.maplibregl) return ok(window.maplibregl);
      var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/js/vendor/maplibre/maplibre-gl.css'; document.head.appendChild(c);
      var s = document.createElement('script'); s.src = '/js/vendor/maplibre/maplibre-gl.js'; s.onload = function () { ok(window.maplibregl); }; s.onerror = function () { loading = null; no(new Error('map library')); }; document.head.appendChild(s);
    }));
  }
  function near(node, fn) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); } }, { rootMargin: '300px' }); io.observe(node);
  }
  var C = { land: '#FAF6EE', water: '#9AD8EC', park: '#DDEBC9', wood: '#CFE3B8', sand: '#F6E7BE', road: '#FFFFFF', kerb: '#E9DFCB', town: '#F3EBDC' };
  function restyle(map) {
    (map.getStyle().layers || []).forEach(function (l) {
      var id = l.id, t = l.type, set = function (k, v) { try { map.setPaintProperty(id, k, v); } catch (e) { /* layer has no such property */ } }, hide = function () { try { map.setLayoutProperty(id, 'visibility', 'none'); } catch (e) { /* already hidden */ } };
      if (t === 'background') set('background-color', C.land);
      else if (t === 'fill-extrusion') { set('fill-extrusion-color', ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, '#F7E4CB', 15, '#F3CDA6', 45, '#EBAE86']); set('fill-extrusion-opacity', 0.95); try { map.setLayerZoomRange(id, 12.5, 24); } catch (e) { /* older style */ } }
      else if (t === 'fill') {
        if (/water|ocean|sea/.test(id)) set('fill-color', C.water); else if (/wood|forest/.test(id)) set('fill-color', C.wood);
        else if (/park|grass|landcover|garden|pitch|golf|cemetery/.test(id)) set('fill-color', C.park); else if (/sand|beach/.test(id)) set('fill-color', C.sand);
        else if (/^building/.test(id)) { set('fill-color', '#F0E3CC'); set('fill-outline-color', '#E2D2B4'); } else if (/residential|landuse/.test(id)) set('fill-color', C.town);
      } else if (t === 'line') {
        if (/water|river|stream|canal/.test(id)) set('line-color', '#86CBE2'); else if (/casing/.test(id)) set('line-color', C.kerb);
        else if (/motorway|trunk|primary/.test(id)) set('line-color', '#FFE3B8'); else if (/road|secondary|tertiary|street|path|bridge|tunnel|service|minor/.test(id)) set('line-color', C.road);
        else if (/rail|aeroway/.test(id)) hide();
      } else if (t === 'symbol') {
        if (/poi|shield|rail|transit|aeroway|housenumber|oneway/.test(id)) hide();
        else { set('text-color', /water/.test(id) ? '#2A7FA6' : '#0B3A5C'); set('text-halo-color', 'rgba(255,255,255,.92)'); set('text-halo-width', 1.4); }
      }
    });
    try { map.setLight({ anchor: 'viewport', color: '#FFF6E5', intensity: 0.38, position: [1.4, 210, 38] }); map.setSky({ 'sky-color': '#BFE6F5', 'horizon-color': '#F4ECDD', 'fog-color': '#F4ECDD', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.4, 'fog-ground-blend': 0.2 }); } catch (e) { /* looks only */ }
  }
  // "3D view" button: tilts the map and moves in until buildings stand up.
  // From far out it needs somewhere to land: where they are staying, or the old town.
  function threeD(map, spot) {
    var b, on = false, was;
    return {
      onAdd: function () {
        var box = el('div', 'maplibregl-ctrl tk-3d'); b = el('button', '', '3D view'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); box.appendChild(b);
        b.addEventListener('click', function () {
          on = !on; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Flat view' : '3D view';
          var z = map.getZoom(), far = z < 12;
          if (on) was = { center: map.getCenter(), zoom: z };
          map.easeTo(on ? { pitch: 60, bearing: -28, zoom: far ? 15.2 : Math.max(z, 14.6), center: far ? (typeof spot === 'function' && spot()) || [30.7056, 36.8841] : map.getCenter(), duration: move() * 2 } : Object.assign({ pitch: 0, bearing: 0, duration: move() }, was));
        });
        return box;
      }, onRemove: function () {}
    };
  }
  function create(node, opts) {
    return load().then(function (ml) {
      return new Promise(function (ok, no) {
        var map, done = false;
        try {
          map = new ml.Map(Object.assign({ container: node, style: 'https://tiles.openfreemap.org/styles/liberty', center: [30.75, 36.72], zoom: 8.3, minZoom: 6, maxZoom: 18, maxBounds: [[27.6, 34.9], [34.2, 38.6]], attributionControl: { compact: true }, cooperativeGestures: !!(opts && opts.page), fadeDuration: 150 }, opts && opts.map));
        } catch (e) { return no(e); }
        node.taMap = map; // for the browser tests
        map.addControl(new ml.NavigationControl({ visualizePitch: true }), 'top-right');
        if (opts && opts.three) map.addControl(threeD(map, opts.three), 'top-left');
        map.on('style.load', function () { restyle(map); });
        map.on('error', function (ev) { if (!done && /style|webgl|context|fetch/i.test(String(ev && ev.error && ev.error.message))) { done = true; no(ev.error); } });
        // Pins do not need the tiles, so hand the map over as soon as the canvas exists.
        map.once('render', function () { if (!done) { done = true; ok({ map: map, ml: ml }); } });
        setTimeout(function () { if (!done) { done = true; ok({ map: map, ml: ml }); } }, 1500);
      });
    });
  }
  function failed(node, text) { node.classList.add('tk-failed'); node.innerHTML = '<p>' + esc(text || 'The map can’t load on this device. Everything is still in the list.') + '</p>'; }

  // Pins that merge into a counted bubble when closer than `gap` pixels.
  // items: [{ lng, lat, label, html(), cls, onClick, keep }]
  function pins(ctx, gap, groupText) { // groupText: '{n} places here. Zoom in.' in the page's language
    var map = ctx.map, ml = ctx.ml, items = [], live = [], active = null, timer = 0;
    function clear() { live.forEach(function (m) { m.remove(); }); live = []; }
    function add(cls, html, label, lngLat, fn, anchor, item) {
      var w = el('button', 'tk-pin ' + (cls || '')); w.type = 'button'; w.innerHTML = '<span class="tk-pin-in">' + html + '</span>'; w.setAttribute('aria-label', label);
      w.addEventListener('click', function (e) { e.stopPropagation(); fn(w); });
      if (item && active && item.id === active) w.classList.add('is-active');
      if (item) w.dataset.id = item.id;
      live.push(new ml.Marker({ element: w, anchor: anchor || 'center' }).setLngLat(lngLat).addTo(map));
    }
    function draw() {
      clear(); var left = items.map(function (it) { return { it: it, p: map.project([it.lng, it.lat]) }; }), z = map.getZoom();
      while (left.length) {
        var a = left.shift(), group = [a], g = gap || 40;
        if (!a.it.keep) left = left.filter(function (b) { if (b.it.keep || z > 16.4 || (a.it.n ? Math.abs(b.p.x - a.p.x) > 118 || Math.abs(b.p.y - a.p.y) > 44 : Math.hypot(b.p.x - a.p.x, b.p.y - a.p.y) > g)) return true; group.push(b); return false; });
        if (group.length === 1) add(a.it.cls, a.it.html(), a.it.label, [a.it.lng, a.it.lat], a.it.onClick, a.it.anchor, a.it);
        else {
          var lng = 0, lat = 0; group.forEach(function (x) { lng += x.it.lng / group.length; lat += x.it.lat / group.length; });
          (function (grp) {
            var sum = grp.reduce(function (n, x) { return n + (x.it.n || 0); }, 0);
            if (sum) return add('tk-area', '<b>' + sum + '</b> ' + esc(grp[0].it.name) + (map.getContainer().clientWidth < 480 ? ' +' : ' and nearby'), sum + ' in ' + grp.map(function (x) { return x.it.name; }).join(', ') + '. Zoom in.', [grp[0].it.lng, grp[0].it.lat], function () {
              var b = new ml.LngLatBounds(); grp.forEach(function (x) { b.extend([x.it.lng, x.it.lat]); }); map.fitBounds(b, { padding: 110, maxZoom: 13, duration: move() });
            });
            add('tk-group', '<span class="tk-group-img">' + (grp[0].it.photo ? img(grp[0].it.photo, 96, 96, '') : '') + '</span><b>' + grp.length + '</b>', (groupText || '{n} places here. Zoom in.').replace('{n}', grp.length), [lng, lat], function () {
              var b = new ml.LngLatBounds(); grp.forEach(function (x) { b.extend([x.it.lng, x.it.lat]); }); map.fitBounds(b, { padding: 90, maxZoom: Math.max(map.getZoom() + 2, 15.5), duration: move() });
            }, 'center');
          })(group);
        }
      }
    }
    function later() { clearTimeout(timer); timer = setTimeout(draw, 60); }
    map.on('zoomend', later); map.on('moveend', later);
    return { set: function (list) { items = list; draw(); }, active: function (id) { active = id; live.forEach(function (m) { var e = m.getElement(); e.classList.toggle('is-active', !!id && e.dataset.id === id); }); }, clear: function () { items = []; clear(); } };
  }
  function pad(ctx) { var w = ctx.map.getContainer().clientWidth; return w < 480 ? { top: 60, bottom: 40, left: 34, right: 54 } : { top: 70, bottom: 60, left: 50, right: 80 }; }
  function fit(ctx, pts, opts) {
    if (!pts.length) return; var b = new ctx.ml.LngLatBounds(); pts.forEach(function (p) { b.extend(p); });
    ctx.map.fitBounds(b, Object.assign({ padding: pad(ctx), maxZoom: 14.5, duration: move() }, opts));
  }
  function move() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700; }
  // lines: [{ id, color, coords }]
  function routes(ctx, lines) {
    var map = ctx.map; ctx.lines = { type: 'FeatureCollection', features: lines.map(function (l) { return { type: 'Feature', properties: { color: l.color, dim: l.dim ? 0.35 : 1 }, geometry: { type: 'LineString', coordinates: l.coords } }; }) };
    function put() {
      try {
        if (map.getSource('ta-route')) return map.getSource('ta-route').setData(ctx.lines);
        map.addSource('ta-route', { type: 'geojson', data: ctx.lines });
        map.addLayer({ id: 'ta-route-halo', type: 'line', source: 'ta-route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 8, 'line-opacity': ['get', 'dim'] } });
        map.addLayer({ id: 'ta-route', type: 'line', source: 'ta-route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 4, 'line-dasharray': [0.2, 1.9], 'line-opacity': ['get', 'dim'] } });
      } catch (e) { map.once('style.load', put); }
    }
    // addSource throws only until the style is in. isStyleLoaded() stays false while tiles load, so it can't be the test.
    put();
  }

  // Saved places ("My trip"), kept in this browser only.
  var KEY = 'ta-trip', saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (x) { return /^[a-z0-9-]{2,80}$/.test(x); }); } catch (e) { saved = []; }
  var trip = {
    list: function () { return saved.slice(); }, has: function (id) { return saved.indexOf(id) > -1; },
    toggle: function (id) { var i = saved.indexOf(id); if (i > -1) saved.splice(i, 1); else saved.push(id); trip.save(); return i < 0; },
    clear: function () { saved = []; trip.save(); },
    save: function () { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private mode: keep it for this page */ } document.dispatchEvent(new CustomEvent('ta-trip')); }
  };
  var dataP = null;
  function data() { return dataP || (dataP = fetch('/data/explore.json?v=' + V).then(function (r) { if (!r.ok) throw new Error('data'); return r.json(); })); }
  function toast(text) { var t = document.querySelector('.tk-toast') || document.body.appendChild(el('div', 'tk-toast')); t.setAttribute('role', 'status'); t.textContent = text; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function share(url, title) {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) return navigator.share({ url: url, title: title }).catch(function () {});
    if (navigator.clipboard) return navigator.clipboard.writeText(url).then(function () { toast('Link copied. Paste it anywhere.'); }, function () { window.prompt('Copy this link', url); });
    window.prompt('Copy this link', url);
  }
  window.TAKit = { esc: esc, el: el, img: img, thumb: thumb, near: near, load: load, create: create, failed: failed, pins: pins, fit: fit, routes: routes, trip: trip, data: data, toast: toast, share: share, move: move };
})();
