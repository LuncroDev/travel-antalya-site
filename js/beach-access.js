/* Accessible beaches: show only the beaches that list everything you ticked. */
(function () {
  'use strict';
  var root = document.querySelector('[data-beach-access]'); if (!root) return;
  var form = root.querySelector('form'), rows = [].slice.call(root.querySelectorAll('.ba-list > li')), out = root.querySelector('.ba-count');
  form.addEventListener('change', function () {
    var need = [].slice.call(form.querySelectorAll('input:checked')).map(function (i) { return i.value; }), n = 0;
    rows.forEach(function (li) { var ok = need.every(function (k) { return li.dataset.t.indexOf(k) > -1; }); li.hidden = !ok; if (ok) n++; });
    out.hidden = !need.length; out.textContent = n === 1 ? '1 beach lists all of that' : n + ' beaches list all of that';
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
})();
