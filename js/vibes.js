/* Vibe directory on /restaurants/ and /hotels/: vibe tiles, search, area, "Surprise me" and paging.
   card.hidden = does not match; class is-more = matches but waits behind "Show more". */
(() => {
  'use strict';
  const PAGE = 12;
  // Turkish names also match a Latin keyboard: Kaş/kas, Kaleiçi/kaleici.
  const normalize = value => String(value || '').toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const root = document.querySelector('[data-vibe-dir]');
  if (!root) return;
  const $ = sel => root.querySelector(sel);
  const form = root.querySelector('form'), { q, area, type } = form.elements;
  const grid = $('[data-vibe-grid]'), wall = $('[data-vibe-wall]'), toggle = $('[data-vibe-toggle]'), now = $('[data-vibe-now]');
  const title = $('[data-vibe-title]'), line = $('[data-vibe-line]'), count = $('[data-vibe-count]'), clear = $('[data-vibe-clear]');
  const more = $('[data-vibe-more]'), empty = $('[data-venue-empty]'), dice = $('[data-vibe-dice]'), list = $('.vibe-results-head');
  const tiles = Array.from(root.querySelectorAll('[data-vibe]'));
  const entries = Array.from(grid.children).map((card, i) => ({ card, i, text: normalize(card.textContent + ' ' + card.dataset.search), vibes: (card.dataset.vibes || '').split(' '), roll: Math.random() }));
  const plural = root.dataset.plural;
  let vibe = '', shown = PAGE, picks = null;

  const tileFor = id => tiles.find(t => t.dataset.vibe === id);
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toList = () => { if (list.scrollIntoView) list.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); };

  function matching() {
    const words = normalize(q.value).split(/\s+/).filter(Boolean);
    const hits = entries.filter(e => (!vibe || e.vibes.includes(vibe)) && (!area.value || e.card.dataset.area === area.value)
      && (!type || !type.value || e.card.dataset.type === type.value) && words.every(w => e.text.includes(w)));
    // With a vibe chosen, upscale places and places where it is the main mood come first, in a fresh mix.
    const hasPhoto = e => e.card.querySelector('img') ? 0 : 1;
    const rank = e => (e.vibes.indexOf(vibe) > 0 ? 1 : 0) + ('top' in e.card.dataset ? 0 : 1);
    return vibe ? hits.sort((a, b) => hasPhoto(a) - hasPhoto(b) || rank(a) - rank(b) || a.roll - b.roll) : hits;
  }

  function render({ url = true } = {}) {
    const all = matching(), hits = picks ? picks : all;
    const on = new Set(hits);
    for (const e of entries) e.card.hidden = !on.has(e);
    hits.forEach((e, i) => { e.card.classList.toggle('is-more', i >= shown); e.card.classList.remove('reveal'); });
    // Put the cards in the order they are shown, so keyboard and screen reader order match.
    const order = vibe || picks ? hits.concat(entries.filter(e => !on.has(e))) : entries;
    if (order.some((e, i) => grid.children[i] !== e.card)) grid.append(...order.map(e => e.card));

    const tile = vibe && tileFor(vibe), filtered = Boolean(vibe || q.value.trim() || area.value || (type && type.value));
    for (const t of tiles) { const active = t === tile; t.classList.toggle('is-on', active); active ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); }
    wall.classList.toggle('has-vibe', Boolean(tile));
    toggle.classList.toggle('is-on', Boolean(tile));
    now.textContent = tile ? tile.dataset.label : 'Pick a vibe';
    title.textContent = picks ? (hits.length === 1 ? 'How about this one?' : `How about these ${hits.length === 2 ? 'two' : 'three'}?`)
      : tile ? tile.dataset.title + (area.value ? ', ' + area.value : '') : area.value ? `${plural.charAt(0).toUpperCase() + plural.slice(1)} in ${area.value}` : q.value.trim() ? `Matches for “${q.value.trim()}”` : root.dataset.title;
    line.textContent = picks ? 'Not quite? Roll again for three others.' : tile ? tile.dataset.line : filtered ? 'Add a vibe to narrow it down to your kind of place.' : root.dataset.line;
    const visible = Math.min(shown, hits.length);
    count.textContent = picks ? `${hits.length} of ${all.length} ${plural}` : `Showing ${visible} of ${hits.length} ${hits.length === 1 ? root.dataset.one : plural}`;
    more.hidden = hits.length <= shown;
    more.textContent = `Show ${Math.min(PAGE, hits.length - shown)} more`;
    empty.hidden = hits.length !== 0;
    clear.hidden = !(filtered || picks);
    dice.querySelector('span').textContent = picks ? 'Roll again' : 'Surprise me';
    if (url) {
      const next = new URL(location.href);
      for (const [key, value] of [['vibe', vibe], ['q', q.value.trim()], ['area', area.value], ['type', type ? type.value : '']]) value ? next.searchParams.set(key, value) : next.searchParams.delete(key);
      next.searchParams.delete('category'); next.hash = '';
      history.replaceState(null, '', next);
    }
  }

  function setWall(open) { wall.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); }
  function reset() { form.reset(); vibe = ''; picks = null; shown = PAGE; setWall(true); render(); }
  const changed = () => { picks = null; shown = PAGE; render(); };

  function fromUrl() {
    const p = new URLSearchParams(location.search);
    vibe = tileFor(p.get('vibe')) ? p.get('vibe') : '';
    q.value = p.get('q') || p.get('category') || '';
    area.value = p.get('area') || '';
    // Older links used the exact street or quarter; search for it when it is not one of the areas.
    if (p.get('area') && !area.value) { area.value = ''; if (!q.value) q.value = p.get('area').split('/')[0].trim(); }
    if (type) type.value = p.get('type') || '';
    picks = null; shown = PAGE;
    // Someone who followed a link to one area or one vibe wants the places first.
    const direct = Boolean(vibe || q.value || area.value || (type && type.value));
    setWall(!direct || Boolean(vibe));
    render({ url: false });
  }

  form.hidden = false;
  form.addEventListener('submit', e => { e.preventDefault(); toList(); });
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  toggle.addEventListener('click', () => setWall(wall.hidden));
  wall.addEventListener('click', e => {
    const tile = e.target.closest('[data-vibe]');
    if (!tile || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const same = vibe === tile.dataset.vibe;
    vibe = same ? '' : tile.dataset.vibe;
    for (const x of entries) x.roll = Math.random();
    changed();
    if (!same) toList();
  });
  dice.addEventListener('click', () => {
    const pool = matching().filter(e => e.card.querySelector('img'));
    const from = pool.length ? pool : matching();
    const fresh = from.filter(e => !(picks || []).includes(e));
    const source = fresh.length >= 3 ? fresh : from.slice();
    const next = [];
    while (source.length && next.length < 3) next.push(source.splice(Math.floor(Math.random() * source.length), 1)[0]);
    if (!next.length) return;
    picks = next; render(); toList();
    grid.classList.remove('is-rolling'); void grid.offsetWidth; grid.classList.add('is-rolling');
  });
  more.addEventListener('click', () => {
    const first = (picks || matching())[shown];
    shown += PAGE; render({ url: false });
    const link = first && first.card.querySelector('h3 a'); if (link) link.focus({ preventScroll: true });
  });
  clear.addEventListener('click', () => { reset(); toList(); });
  $('[data-venue-reset]').addEventListener('click', () => { reset(); q.focus(); });
  window.addEventListener('popstate', fromUrl);
  fromUrl();
})();
