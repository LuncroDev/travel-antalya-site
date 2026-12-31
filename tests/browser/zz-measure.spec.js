const { test } = require('@playwright/test');
test.beforeEach(async ({ page }) => { await page.route(/^https:\/\//, r => r.abort()); });
const measure = () => { const r = e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)].join(','); };
  const lines = e => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
  const out = ['doc ' + document.documentElement.scrollHeight];
  document.querySelectorAll('h1,main h2').forEach(e => out.push(e.tagName + ' ' + e.textContent.slice(0, 30) + ' ' + r(e) + ' lines ' + lines(e)));
  document.querySelectorAll('.tour-tile').forEach(e => out.push('tile ' + r(e) + ' label lines ' + lines(e.querySelector('strong')) + ' text lines ' + lines(e.querySelector('.tour-tile-line'))));
  document.querySelectorAll('.tour-card').forEach(e => out.push('card ' + e.id + ' ' + r(e) + ' photo ' + r(e.querySelector('.tour-photo')) + ' img ' + (e.querySelector('.tour-photo > *') ? r(e.querySelector('.tour-photo > *')) : '-')));
  document.querySelectorAll('.tour-offers a').forEach(e => { const p = e.querySelector('.tour-price'), w = e.querySelector('.tour-who'); if (lines(w) > 1 || (p && lines(p) > 1)) out.push('wrap ' + w.textContent.trim().slice(0, 24) + ' ' + lines(w) + ' / ' + (p ? p.textContent + ' ' + lines(p) : '')); });
  document.querySelectorAll('main *').forEach(e => { if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).overflowX !== 'visible' && !e.closest('.wave,svg,.sr-only,.scroller,.xp') && !e.classList.contains('sr-only')) out.push('clipped ' + e.tagName + '.' + e.className + ' ' + r(e)); });
  return out.join('\n'); };
for (const [w, h] of [[1440, 900], [1024, 768], [390, 844], [340, 700]]) for (const url of ['/tours/', '/tours/boat-trips/', '/tours/jeep-quad-and-bike/', '/tours/food-and-village-life/', '/'])
  test(`measure ${w} ${url}`, async ({ page }, info) => { if (info.project.name !== 'desktop') return; await page.setViewportSize({ width: w, height: h }); await page.goto(url); console.log(`@@ ${w} ${url}\n` + await page.evaluate(measure));
    if (url === '/' && w >= 1200) { await page.locator('.nav-item').first().hover(); await page.waitForTimeout(400); console.log('@@menu ' + await page.evaluate(() => { const m = document.querySelector('.nav-item .mega').getBoundingClientRect(); return [m.top, m.height, innerHeight, ...[...document.querySelectorAll('.nav-item:first-child .mega-group')].map(g => { const b = g.getBoundingClientRect(); return Math.round(b.left) + '/' + Math.round(b.width) + '/' + Math.round(b.height); })].join(' '); })); }
  });
