const { test } = require('@playwright/test');
test.describe.configure({ mode: 'serial' });
const out = (name, buf) => { const s = buf.toString('base64'); for (let i = 0, n = 0; i < s.length; i += 4000, n++) console.log(`SHOT|${name}|${String(n).padStart(4, '0')}|${s.slice(i, i + 4000)}`); };
test('shots', async ({ browser, baseURL }) => {
  test.skip(test.info().project.name !== 'desktop'); test.setTimeout(150000);
  for (const [size, w, h] of [['d', 1440, 900], ['m', 390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: size === 'm', hasTouch: size === 'm' });
    const page = await ctx.newPage();
    for (const [name, url] of [['eat', '/restaurants/'], ['stay', '/hotels/'], ['eatbars', '/restaurants/?vibe=bars'], ['bar', '/restaurants/the-irish-pub-alanya/']]) {
      await page.goto(baseURL + url);
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += 700) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(60); }
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
      const max = name === 'eatbars' || name === 'bar' ? 2600 : 11000;
      out(size + '-' + name, await page.screenshot({ type: 'jpeg', quality: 55, fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(H, max) } }));
    }
    await ctx.close();
  }
});
