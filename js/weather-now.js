/* Live weather strip. Data: MET Norway through our own cached function. Stays hidden if it can't load. */
(function () {
  'use strict';
  var SEA = [17, 16, 17, 18, 21, 24, 27, 28, 27, 25, 21, 19]; // monthly averages, MGM
  var box = document.querySelector('[data-weather]'); if (!box || !window.fetch) return;
  var ICON = {
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    part: '<circle cx="9" cy="8.5" r="3.5"/><path d="M9 1.5v1.5M2 8.5h1.5M4 3.5l1.1 1.1M14 3.5l-1.1 1.1"/><path d="M9.5 20h8a3.7 3.7 0 0 0 .4-7.4 5.2 5.2 0 0 0-9.9 1A3.3 3.3 0 0 0 9.5 20Z"/>',
    cloud: '<path d="M7 19h10.5a4.3 4.3 0 0 0 .5-8.6 6 6 0 0 0-11.5 1.2A3.8 3.8 0 0 0 7 19Z"/>',
    rain: '<path d="M7 15h10.5a4 4 0 0 0 .5-8 5.8 5.8 0 0 0-11 1.2A3.5 3.5 0 0 0 7 15ZM8 18l-1 3M12.5 18l-1 3M17 18l-1 3"/>',
    storm: '<path d="M7 14h10.5a4 4 0 0 0 .5-8 5.8 5.8 0 0 0-11 1.2A3.5 3.5 0 0 0 7 14ZM12.5 14l-3 4.5h3.5L10.5 22"/>',
    fog: '<path d="M7 13h10.5a4 4 0 0 0 .5-8 5.8 5.8 0 0 0-11 1.2A3.5 3.5 0 0 0 7 13ZM4 17h16M6 20.5h12"/>'
  }, WORD = { sun: 'Clear', moon: 'Clear', part: 'Some cloud', cloud: 'Cloudy', rain: 'Rain', storm: 'Thunder', fog: 'Fog' };
  function kind(s) { s = String(s || ''); return /thunder/.test(s) ? 'storm' : /rain|sleet|snow/.test(s) ? 'rain' : /fog/.test(s) ? 'fog' : /^clearsky_night/.test(s) ? 'moon' : /clearsky/.test(s) ? 'sun' : /fair|partly/.test(s) ? 'part' : 'cloud'; }
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function load(place) {
    return fetch('/api/weather?place=' + place).then(function (r) { if (!r.ok) throw new Error('weather'); return r.json(); }).then(function (w) {
      var k = kind(w.now.symbol), today = w.days[0] || {};
      box.querySelector('.wx-now').innerHTML = svg(k) + '<p><strong>' + Math.round(w.now.temp) + '°C</strong><span>' + WORD[k] + ' now, wind ' + Math.round(w.now.wind * 3.6) + ' km/h. The sea averages ' + SEA[new Date().getMonth()] + '°C this month.</span></p>';
      box.querySelector('.wx-days').innerHTML = w.days.slice(0, 6).map(function (d, i) { var n = kind(d.symbol); return '<li><span>' + (i ? new Date(d.date + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }) : 'Today') + '</span>' + svg(n) + '<span class="sr-only">' + WORD[n] + '</span><b>' + Math.round(d.high) + '°</b><i>' + Math.round(d.low) + '°</i></li>'; }).join('');
      box.hidden = false; return today;
    });
  }
  var sel = box.querySelector('select'); if (sel) sel.addEventListener('change', function () { load(sel.value).catch(function () {}); });
  load(sel ? sel.value : 'city').catch(function () { box.hidden = true; });
})();
