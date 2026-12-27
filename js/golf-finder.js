/* Golf course finder on /golf/: set a handicap and the comparison table shows which clubs take you. */
(function (root, factory) {
  var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else { root.TAGolf = api; api.start(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // limits: [[course, men, women], ...]. who: 1 = men, 2 = women. Returns 'yes', 'no' or the names of the courses that work.
  function check(limits, hcp, who) {
    var ok = limits.filter(function (l) { return hcp <= l[who]; });
    return ok.length === limits.length ? 'yes' : ok.length ? ok.map(function (l) { return l[0]; }).join(', ') : 'no';
  }
  function start() {
    var box = document.querySelector('[data-golf-finder]'); if (!box) return;
    var form = box.querySelector('form'), e = form.elements, rows = [].slice.call(document.querySelectorAll('tr[data-club]')), body = rows[0].parentNode;
    rows.forEach(function (r) { r._l = JSON.parse(r.dataset.limits); });
    function render() {
      var h = Number(e.hcp.value), who = Number(e.who.value), want = [].map.call(form.querySelectorAll('[name=want]:checked'), function (i) { return i.value; }), yes = 0, shown = 0;
      form.querySelector('output').textContent = h; e.hcp.setAttribute('aria-valuetext', 'Handicap ' + h);
      rows.forEach(function (r) {
        var c = check(r._l, h, who), fits = want.every(function (w) { return r.dataset[w] === '1'; }), say = r.querySelector('.gf-say'), top = Math.max.apply(null, r._l.map(function (l) { return l[who]; }));
        r._ok = c === 'no' ? 0 : c === 'yes' ? 2 : 1; r.hidden = !fits; r.classList.toggle('is-out', !r._ok); say.classList.toggle('is-part', r._ok === 1);
        say.textContent = c === 'yes' ? 'You can play' : c === 'no' ? 'Limit is ' + top : c + ' only'; if (fits) { shown++; if (r._ok) yes++; }
      });
      rows.slice().sort(function (a, b) { return (b._ok > 0) - (a._ok > 0) || a.dataset.price - b.dataset.price; }).forEach(function (r) { body.appendChild(r); });
      box.querySelector('.gf-count').textContent = !shown ? 'No club has all of that. Take one filter off.' : yes === shown ? (shown === 1 ? 'This club takes you.' : 'All ' + shown + ' clubs take you.') : yes ? yes + ' of ' + shown + ' clubs take you.' : 'None of these clubs take you yet. Ask about the academies and short courses.';
    }
    form.addEventListener('input', render); form.addEventListener('change', render); form.addEventListener('submit', function (ev) { ev.preventDefault(); }); render();
  }
  return { check: check, start: start };
});
