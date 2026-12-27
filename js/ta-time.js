/* Time in Antalya: live clock, time difference and the sun over the bay. Also used at build time and in the tests. */
(function (root, factory) {
  var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else { root.TATime = api; api.start(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var HOME = 'Europe/Istanbul', LAT = 36.8969, LNG = 30.7133, RAD = Math.PI / 180;
  // Minutes ahead of UTC in a time zone at a moment.
  function offset(zone, at) {
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at).forEach(function (x) { p[x.type] = Number(x.value); });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at.getTime() / 1000) * 1000) / 60000);
  }
  // Minutes that a zone is ahead (+) or behind (-) Antalya.
  function gap(zone, at) { return offset(zone, at) - offset(HOME, at); }
  // Sunrise and sunset in Antalya as minutes after midnight, local time. The equations are those of NOAA's solar calculator
  // (Meeus), the same as in our article on sunrise and sunset; the test compares the two.
  function sun(y, m, d) {
    var day = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5, sin = function (x) { return Math.sin(x * RAD); }, cos = function (x) { return Math.cos(x * RAD); };
    function edge(side) {
      var utc = 720 - 4 * LNG + side * 360;
      for (var i = 0; i < 3; i++) {
        var t = (day + utc / 1440 - 2451545) / 36525, l = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360, a = 357.52911 + t * (35999.05029 - 0.0001537 * t), e = 0.016708634 - t * 0.000042037;
        var c = sin(a) * (1.914602 - t * 0.004817) + sin(2 * a) * (0.019993 - 0.000101 * t) + sin(3 * a) * 0.000289, o = 125.04 - 1934.136 * t, lon = l + c - 0.00569 - 0.00478 * sin(o), tilt = 23.439291 - 0.0130042 * t + 0.00256 * cos(o);
        var dec = Math.asin(sin(tilt) * sin(lon)) / RAD, k = Math.pow(Math.tan(tilt / 2 * RAD), 2);
        var eq = 4 / RAD * (k * sin(2 * l) - 2 * e * sin(a) + 4 * e * k * sin(a) * cos(2 * l) - 0.5 * k * k * sin(4 * l) - 1.25 * e * e * sin(2 * a));
        utc = 720 - 4 * LNG - eq + side * 4 * Math.acos(cos(90.833) / (cos(LAT) * cos(dec)) - Math.tan(LAT * RAD) * Math.tan(dec * RAD)) / RAD;
      }
      return Math.round(utc + 180);
    }
    return { rise: edge(-1), set: edge(1) };
  }
  function clock(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function span(min, lang) { var a = Math.abs(min), h = Math.floor(a / 60), m = a % 60, w = WORDS[lang || 'en']; return (h ? h + ' ' + w.hours(h) : '') + (h && m ? ' ' : '') + (m ? m + ' ' + w.minutes : ''); }
  // Everything the page says by script, in each language it exists in. A city's own "in ..." form comes from data-in on its option.
  var WORDS = {
    en: { locale: 'en-GB', hours: function (n) { return n === 1 ? 'hour' : 'hours'; }, minutes: 'minutes', pre: '', is: ' is ', behind: ' behind Antalya.', ahead: ' ahead of Antalya.', same: ' has the same time as Antalya.', before: 'the day before', after: 'the next day', h: ' h ', min: ' min', light: ' of daylight',
      open: 'Offices, shops and hotels are open.', weekend: 'Shops and hotels are open. Offices are closed at the weekend.', evening: 'Offices are closed. Hotels and restaurants answer.', morning: 'Antalya is having breakfast. Hotels answer, offices open at 9:00.', night: 'Antalya is asleep. Only hotel receptions answer.' },
    de: { locale: 'de-DE', hours: function (n) { return n === 1 ? 'Stunde' : 'Stunden'; }, minutes: 'Minuten', pre: 'In ', is: ' ist es ', behind: ' früher als in Antalya.', ahead: ' später als in Antalya.', same: ' ist es genauso spät wie in Antalya.', before: 'am Vortag', after: 'am nächsten Tag', h: ' h ', min: ' min', light: ' Tageslicht',
      open: 'Büros, Geschäfte und Hotels haben geöffnet.', weekend: 'Geschäfte und Hotels haben geöffnet. Büros sind am Wochenende zu.', evening: 'Büros sind geschlossen. Hotels und Restaurants erreichen Sie noch.', morning: 'Antalya frühstückt. Hotels erreichen Sie, Büros öffnen um 9 Uhr.', night: 'Antalya schläft. Nur die Hotelrezeptionen gehen ans Telefon.' },
    ru: { locale: 'ru-RU', hours: function (n) { return n % 10 === 1 && n % 100 !== 11 ? 'час' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'часа' : 'часов'; }, minutes: 'минут', pre: 'В ', is: ' на ', behind: ' меньше, чем в Анталье.', ahead: ' больше, чем в Анталье.', same: ' столько же времени, сколько в Анталье.', before: 'накануне', after: 'на следующий день', h: ' ч ', min: ' мин', light: ' светового дня',
      open: 'Офисы, магазины и отели открыты.', weekend: 'Магазины и отели открыты. Офисы в выходные закрыты.', evening: 'Офисы закрыты. Отели и рестораны ещё ответят.', morning: 'Анталья завтракает. Отели ответят, офисы открываются в 9:00.', night: 'Анталья спит. Ответят только на ресепшене отеля.' }
  };

  function start() {
    var box = document.querySelector('[data-time]'); if (!box) return;
    var lang = WORDS[document.documentElement.lang] ? document.documentElement.lang : 'en', W = WORDS[lang], el = function (s) { return box.querySelector(s); }, sel = el('select'), range = el('input[type=range]'), sky = el('.tm-sky'), held = null, gapFor = '';
    var mine = ''; try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { mine = ''; }
    var names = {}, inside = {}; [].forEach.call(sel.options, function (o) { names[o.value] = o.textContent; inside[o.value] = o.getAttribute('data-in') || o.textContent; });
    // Start with the visitor's own zone. A city we don't list is added under its own name.
    if (mine && mine !== HOME) {
      var now0 = new Date(), same = [].filter.call(sel.options, function (o) { return o.value === mine; })[0];
      if (!same) { var o = document.createElement('option'); o.value = mine; o.textContent = mine.split('/').pop().replace(/_/g, ' '); names[mine] = o.textContent; sel.insertBefore(o, sel.firstChild); }
      sel.value = mine;
    }
    function lerp(a, b, t) { return a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }); }
    function rgb(c) { return 'rgb(' + c.join(',') + ')'; }
    var SKY = { night: [[7, 27, 48], [22, 58, 92], [9, 38, 62]], dusk: [[58, 92, 140], [247, 152, 96], [40, 84, 122]], day: [[92, 182, 226], [205, 236, 246], [38, 128, 178]] };
    function paint(min, s) {
      var up = (min - s.rise) / (s.set - s.rise), low = Math.min(Math.abs(min - s.rise), Math.abs(min - s.set)), day = min >= s.rise && min <= s.set, c;
      if (day) c = low < 60 ? [0, 1, 2].map(function (i) { return lerp(SKY.dusk[i], SKY.day[i], low / 60); }) : SKY.day;
      else c = low < 70 ? [0, 1, 2].map(function (i) { return lerp(SKY.dusk[i], SKY.night[i], low / 70); }) : SKY.night;
      sky.style.setProperty('--top', rgb(c[0])); sky.style.setProperty('--low', rgb(c[1])); sky.style.setProperty('--sea', rgb(c[2]));
      sky.style.setProperty('--stars', day ? 0 : Math.min(1, low / 70)); sky.classList.toggle('is-night', !day);
      // The sun crosses from the east on the left to the mountains in the west on the right. At night the moon takes the same road.
      var t = day ? up : (min > s.set ? min - s.set : min + 1440 - s.set) / (1440 - s.set + s.rise);
      var x = 70 + t * 660, y = 372 - Math.sin(Math.PI * t) * (day ? 262 : 230);
      el('.tm-orb').setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); el('.tm-glint').setAttribute('transform', 'translate(' + x.toFixed(1) + ' 0)');
    }
    function render() {
      var at = new Date(), home = offset(HOME, at), local = new Date(at.getTime() + home * 60000), now = local.getUTCHours() * 60 + local.getUTCMinutes(), min = held === null ? now : held;
      var s = sun(local.getUTCFullYear(), local.getUTCMonth() + 1, local.getUTCDate()), zone = sel.value, g = gap(zone, at), name = names[zone] || zone, there = min + g;
      el('.tm-clock time').textContent = clock(now); el('.tm-sec').textContent = (local.getUTCSeconds() < 10 ? '0' : '') + local.getUTCSeconds();
      el('.tm-date').textContent = local.toLocaleDateString(W.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      if (gapFor !== zone + g) { // only when the sentence changes, so screen readers stay calm
        var strong = document.createElement('strong'), line = el('.tm-gap'); strong.textContent = inside[zone] || (lang === 'ru' ? 'городе ' : '') + name; gapFor = zone + g; line.textContent = W.pre; line.appendChild(strong);
        line.appendChild(document.createTextNode(g ? W.is + span(g, lang) + (g < 0 ? W.behind : W.ahead) : W.same));
      }
      if (held === null) range.value = now;
      range.setAttribute('aria-valuetext', 'Antalya ' + clock(min) + ', ' + name + ' ' + clock(there));
      el('.tm-a').textContent = clock(min); el('.tm-b').textContent = clock(there); el('.tm-bn').textContent = name;
      el('.tm-day').textContent = there < 0 ? W.before : there >= 1440 ? W.after : '';
      var off = local.getUTCDay() % 6 === 0; // Saturday or Sunday
      el('.tm-call').textContent = min >= 540 && min < 1080 ? (off ? W.weekend : W.open) : min >= 1080 && min < 1380 ? W.evening : min >= 420 && min < 540 ? W.morning : W.night;
      el('.tm-now').hidden = held === null;
      el('.tm-rise').textContent = clock(s.rise); el('.tm-set').textContent = clock(s.set); el('.tm-light').textContent = Math.floor((s.set - s.rise) / 60) + W.h + (s.set - s.rise) % 60 + W.min + W.light;
      paint(min, s);
    }
    range.addEventListener('input', function () { held = Number(range.value); render(); });
    el('.tm-now').addEventListener('click', function () { held = null; render(); range.focus(); });
    sel.addEventListener('change', render); render(); setInterval(render, 1000);
  }
  return { offset: offset, gap: gap, sun: sun, clock: clock, span: span, start: start };
});
