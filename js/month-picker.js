/* Month picker: tick what matters, see which months fit. Data in the page (from _data/monthPicker.js). */
(function (root, factory) {
  var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else { root.TAMonths = api; api.start(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Average of the ticked wishes, but one wish that a month cannot meet pulls it down. Nothing ticked: a bit of everything.
  function score(month, wants) {
    var w = wants.length ? wants : ['swim', 'ruins', 'quiet'], v = w.map(function (k) { return month.fit[k]; }), avg = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
    return Math.round(avg * 0.6 + Math.min.apply(null, v) * 0.4);
  }
  function word(n) { return n >= 75 ? 'A great fit' : n >= 58 ? 'A good fit' : n >= 38 ? 'Possible' : 'Not the best time'; }
  function start() {
    var box = document.querySelector('[data-months]'); if (!box) return;
    var M = JSON.parse(box.querySelector('script').textContent), bars = [].slice.call(box.querySelectorAll('.mp-bar')), out = box.querySelector('.mp-out'), picked = null;
    function wants() { return [].map.call(box.querySelectorAll('.picks input:checked'), function (i) { return i.value; }); }
    function render(say) {
      var w = wants(), s = M.map(function (m) { return score(m, w); }), order = s.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }), top = order.slice(0, 3).map(function (x) { return x[1]; });
      var i = picked === null ? top[0] : picked, m = M[i];
      bars.forEach(function (b, k) { b.style.setProperty('--v', Math.max(8, s[k])); b.classList.toggle('is-top', top.indexOf(k) > -1); b.setAttribute('aria-pressed', k === i); b.querySelector('.sr-only').textContent = M[k].name + ': ' + word(s[k]); });
      out.querySelector('h3').textContent = m.name; out.querySelector('.mp-word').textContent = word(s[i]);
      var v = { hi: m.hi + '°', lo: m.lo + '°', sea: m.sea + '°', wet: m.wet, sun: m.sun + ' h', car: '€' + m.car };
      Object.keys(v).forEach(function (k) { out.querySelector('[data-v=' + k + ']').textContent = v[k]; });
      out.querySelector('.mp-good').textContent = m.good; out.querySelector('.mp-mind').textContent = m.mind;
      var a = out.querySelector('a'); a.href = m.href; a.querySelector('span').textContent = m.name + ' in detail';
      box.querySelector('.mp-best').textContent = 'Best for you: ' + top.slice().map(function (k) { return M[k].name; }).join(', ') + '.';
      if (say) out.setAttribute('aria-live', 'polite');
    }
    box.addEventListener('change', function () { picked = null; render(true); });
    bars.forEach(function (b, k) { b.addEventListener('click', function () { picked = k; render(true); }); });
    render(false);
  }
  return { score: score, word: word, start: start };
});
