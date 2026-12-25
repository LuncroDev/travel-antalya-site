const { test } = require('@playwright/test');
test('shots', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop'); test.setTimeout(120000);
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const shot = async (name, sel) => { await page.waitForTimeout(700); const o = { type: 'jpeg', quality: 62 }; const b = (sel ? await page.locator(sel).first().screenshot(o) : await page.screenshot(o)).toString('base64'); for (let i = 0; i < b.length; i += 8000) console.log(`IMG|${name}|${b.slice(i, i + 8000)}|`); };
  for (const [w, h] of [[1440, 1000], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/'); await page.locator('section[aria-labelledby="events-title"]').scrollIntoViewIfNeeded(); await shot('home-' + w, 'section[aria-labelledby="events-title"]');
    await page.setViewportSize({ width: w, height: w > 500 ? 3000 : 3600 }); await page.goto('/events/'); await page.evaluate(() => { document.querySelectorAll('[data-event]').forEach(e => { if (e.querySelector('img')) e.remove(); else e.querySelectorAll('.event-admission-note').forEach(n => n.remove()); }); document.querySelector('.card-grid').scrollIntoView(); }); await shot('grid1-' + w); await page.evaluate(() => window.scrollBy(0, innerHeight - 200)); await shot('grid2-' + w); await page.setViewportSize({ width: w, height: h });
    await page.goto('/events/buyuk-afrika-sirki-2026-12-27-konyaalti/'); await shot('circus-' + w);
    await page.locator('section[aria-labelledby="more-ev"]').scrollIntoViewIfNeeded(); await shot('more-' + w, 'section[aria-labelledby="more-ev"]');
    await page.goto('/events/world-ballet-gala-2027-03-13-muratpasa/'); await shot('ballet-' + w);
    await page.goto('/events/anfas-food-product-2027/'); await page.evaluate(() => document.querySelector('.ev-photo').remove()); await shot('range-' + w);
    await page.goto('/map/?type=event'); await page.waitForTimeout(1500); await page.locator('.xp-card').first().scrollIntoViewIfNeeded().catch(() => {}); await shot('map-' + w);
  }
});
