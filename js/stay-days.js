/* Long stay: how many days are left under Türkiye's 90 days in any 180 rule. */
(function (root, factory) {
  var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else { root.TAStay = api; api.start(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 86400000;
  function num(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? Math.round(Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY) : null; }
  function iso(n) { return new Date(n * DAY).toISOString().slice(0, 10); }
  // stays: [[from, to], ...] already spent. Returns { days, last } for a trip that starts on `arrive`.
  // Every calendar day in the country counts, and on each day the last 180 days (that day included) may hold at most 90.
  function stay(arrive, max, stays) {
    var start = num(arrive), past = {}; if (start === null) return null;
    (stays || []).forEach(function (s) { var a = num(s[0]), b = num(s[1]); if (a === null || b === null) return; for (var d = a; d <= b && d < start; d++) past[d] = 1; });
    var days = 0;
    while (days < max) {
      var today = start + days, used = days + 1;
      for (var d = today - 179; d < start; d++) if (past[d]) used++;
      if (used > 90) break; days++;
    }
    return { days: days, last: days ? iso(start + days - 1) : null };
  }
  function start() {
    var box = document.querySelector('[data-stay-days]'); if (!box) return;
    var f = box.querySelector('form'), out = box.querySelector('.ls-out'), e = f.elements;
    function nice(s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }
    function say(html) { out.innerHTML = html; }
    function render() {
      if (!e.arrive.value) return say('<p>Pick your arrival day and we’ll count for you.</p>');
      if (!!e.from.value !== !!e.to.value) return say('<p>Fill in both dates of your earlier trip.</p>');
      if (e.from.value && (e.to.value < e.from.value || e.to.value >= e.arrive.value)) return say('<p>Your earlier trip should end before the day you arrive.</p>');
      var max = +[].slice.call(e.max).filter(function (r) { return r.checked; })[0].value, r = stay(e.arrive.value, max, e.from.value ? [[e.from.value, e.to.value]] : []);
      if (!r.days) return say('<p class="ls-big"><strong>0 days</strong></p><p>You’ve used your 90 days. Pick a later arrival.</p>');
      say('<p class="ls-big"><strong>' + r.days + (r.days === 1 ? ' day' : ' days') + '</strong><span>until ' + nice(r.last) + '</span></p><p>' + (r.days >= 45 ? 'Staying longer? Apply for a residence permit before that day.' : 'That’s short because of your earlier trip or your passport’s limit.') + '</p>');
    }
    f.addEventListener('change', render); f.addEventListener('input', render); f.addEventListener('submit', function (ev) { ev.preventDefault(); });
    render();
  }
  return { stay: stay, start: start };
});
