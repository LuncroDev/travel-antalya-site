const { test } = require('@playwright/test');
// Temporary, branch only: prints how the English pages differ from the live site and where long words spill over.
const subs = ['', 'hospitals/', 'hair-transplant/', 'cosmetic-surgery/', 'dental-treatment/', 'eye-treatment/', 'check-a-clinic/', 'flying-home/'];
const norm = h => h.replace(/\?v=\d+/g, '').replace(/\s+/g, ' ').replace(/> </g, '>\n<').split('\n').map(s => s.trim()).filter(Boolean);
test('snap', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'desktop'); test.setTimeout(500000);
  for (const s of []) {
    const live = norm(await (await fetch('https://travel-antalya.com/health/' + s)).text()), mine = norm(await (await request.get('/health/' + s)).text());
    const L = new Set(live), M = new Set(mine); console.log('SNAP EN', s || 'hub', live.length, mine.length);
    live.filter(x => !M.has(x)).slice(0, 40).forEach(x => console.log('SNAP -', x.slice(0, 260))); mine.filter(x => !L.has(x) && !/hreflang/.test(x)).slice(0, 40).forEach(x => console.log('SNAP +', x.slice(0, 260)));
  }
  for (const w of [360, 390, 1200, 1290, 1440]) for (const l of ['de', 'ru']) for (const p of ['/' + l + '/', '/', '/' + l + '/antalya-airport-transfer/', ...subs.map(s => '/' + l + '/health/' + s)]) {
    await page.setViewportSize({ width: w, height: 900 }); await page.goto(p);
    const bad = await page.evaluate(() => {
      const out = []; const W = document.documentElement.clientWidth;
      for (const e of document.querySelectorAll('main h1,main h2,main h3,main p,main li,main a,main button,main span,main strong,main td,main th,main legend,main label,main summary,main dt,main dd,main select,.topbar p,.topbar a,.nav-link,.header-actions,.logo')) {
        const r = e.getBoundingClientRect(); if (!r.width || e.closest('.hl-nav,.tool-row,.nav-list') && innerWidth < 1181) continue; if (e.closest('.hl-nav')) continue;
        const par = e.parentElement.getBoundingClientRect();
        if (r.right > W + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' || r.right > par.right + 3 && !['absolute', 'fixed'].includes(getComputedStyle(e).position)) out.push(e.tagName + '.' + e.className + ' "' + e.textContent.trim().slice(0, 40) + '" ' + Math.round(r.right) + '/' + Math.round(par.right) + ' sw' + e.scrollWidth + '/' + e.clientWidth);
      }
      const h = document.querySelector('.site-header').offsetHeight, t = document.querySelector('.topbar').offsetHeight;
      const btns = [...document.querySelectorAll('main .btn')].filter(b => b.offsetHeight > 60).map(b => 'tall btn ' + b.textContent.trim());
      const sw = document.documentElement.scrollWidth - W; if (sw > 0) { out.unshift('PAGE +' + sw); [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > W + 1).slice(-6).forEach(e => out.unshift('WIDE ' + e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + e.textContent.trim().slice(0, 30))); }
      return [...out.filter(x => !(W < 701 && x.startsWith('TH.'))).slice(0, 12), ...btns, 'hdr' + h + '/' + t];
    });
    if (bad.length > 1 || p.endsWith('/' + l + '/')) console.log('SNAP LAY', w, p, JSON.stringify(bad));
  }
});
