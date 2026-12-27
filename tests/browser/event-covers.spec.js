const { test, expect } = require('@playwright/test');
test.beforeEach(async ({ page }) => { await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); await page.clock.install({ time: new Date('2026-12-25T12:00:00Z') }); });

test('event covers stay inside the card, clear of the date, at phone and desktop width', async ({ page }) => {
  for (const width of [360, 390, 700, 1101, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/events/');
    await expect(page.locator('.card-media .card-area')).toHaveCount(0);
    const bad = await page.evaluate(() => [...document.querySelectorAll('[data-event]:not([hidden]) .card-media')].filter(m => !m.querySelector('img') && m.querySelector('.ev-cover b').offsetWidth).map(m => { // small phone covers carry only the drawing
      const box = m.getBoundingClientRect(), text = m.querySelector('.ev-cover b').getBoundingClientRect(), badge = m.querySelector('.date-badge')?.getBoundingClientRect();
      const b = m.querySelector('.ev-cover b');
      return { name: b.textContent, ok: text.top >= (badge ? badge.bottom : box.top) && text.bottom <= box.bottom && b.scrollWidth <= b.clientWidth + 1 };
    }).filter(x => !x.ok));
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('[data-event]:not([hidden]) .ev-cover')].filter(c => c.offsetWidth && !c.querySelector('use').getBBox().width).length), 'drawing missing').toBe(0);
    expect(bad, `at ${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
});
test('a photo that fails to load gives way to the cover', async ({ page }) => {
  await page.route(/\/images\/opt\//, r => r.abort());
  await page.goto('/events/');
  const card = page.locator('[data-event]:visible').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('.ev-cover')).toBeVisible();
  await expect(card.locator('img')).toHaveCount(0);
});
