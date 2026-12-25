const { test } = require('@playwright/test');
test.describe.configure({ mode: 'serial' });
const out = (name, buf) => { const s = buf.toString('base64'); for (let i = 0, n = 0; i < s.length; i += 4000, n++) console.log(`SHOT|${name}|${String(n).padStart(4, '0')}|${s.slice(i, i + 4000)}`); };
test('shots', async ({ browser, baseURL }) => {
  test.skip(test.info().project.name !== 'desktop'); test.setTimeout(200000);
  for (const [size, w, h, dsf] of [['d', 1440, 900, 2], ['m', 390, 844, 2]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: 'reduce', isMobile: size === 'm', hasTouch: size === 'm' });
    const page = await ctx.newPage();
    for (const [name, url, max] of [['eat', '/restaurants/', 4200], ['stay', '/hotels/', 4200], ['stay-lux', '/hotels/?vibe=lux', 2600], ['venue', '/restaurants/zula-side/', 1500], ['hotel', '/hotels/akka-alinda/', 1500]]) {
      if (size === 'm' && name !== 'eat' && name !== 'stay') continue;
      await page.goto(baseURL + url);
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < Math.min(H, max + 900); y += 700) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(150); }
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
      out(size + '-' + name, await page.screenshot({ type: 'jpeg', quality: 62, fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(H, max) } }));
      const soft = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth && i.clientWidth > 60).map(i => { const r = Math.min(i.naturalWidth * 0 + i.clientWidth, 9999); return [i.currentSrc.split('/').pop().slice(0, 60), i.clientWidth, i.clientHeight]; }).slice(0, 60));
      console.log('SIZES|' + size + '-' + name + '|' + JSON.stringify(soft));
    }
    await ctx.close();
  }
});
