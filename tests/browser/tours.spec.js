const { test, expect } = require('@playwright/test');
test.beforeEach(async ({ page }) => { await page.route(/^https:\/\//, r => r.abort()); await page.route('**/.netlify/images**', r => r.abort()); });
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('from the homepage to a company in two choices', async ({ page }) => {
  await page.goto('/'); const tiles = page.locator('section[aria-labelledby="tours-title"] .tour-tile'); await expect(tiles).toHaveCount(8);
  await tiles.first().scrollIntoViewIfNeeded(); const box = await tiles.first().locator('.tour-tile-photo').boundingBox(); expect(Math.abs(box.width - box.height)).toBeLessThan(2);
  await tiles.first().click(); await expect(page).toHaveURL(/\/tours\/boat-trips\/$/); await expect(page.locator('h1')).toHaveText('Boat trips in Antalya');
  const company = page.locator('.tour-card').first().locator('.tour-offers a').first();
  await expect(company).toHaveAttribute('target', '_blank'); await expect(company).toHaveAttribute('rel', 'noopener');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
});
for (const slug of ['', 'boat-trips/', 'day-trips/', 'rafting-and-canyons/', 'jeep-quad-and-bike/', 'diving-and-kayaking/', 'mountains-and-sky/', 'history-and-old-town/', 'food-and-village-life/']) {
  test(`/tours/${slug} fits the screen and its photos load`, async ({ page }, info) => {
    await page.goto('/tours/' + slug); expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    await page.evaluate(async () => { for (const i of document.querySelectorAll('main img')) i.loading = 'eager'; await Promise.all([...document.querySelectorAll('main img')].map(i => i.decode().catch(() => {}))); });
    expect(await page.evaluate(() => [...document.querySelectorAll('main img')].filter(i => !i.naturalWidth).map(i => i.src))).toEqual([]);
    if (process.env.TOUR_PICTURES) await page.screenshot({ path: `test-results/pictures/${info.project.name}-${slug.replace('/', '') || 'hub'}.jpg`, type: 'jpeg', quality: 60, fullPage: true });
  });
}
if (process.env.TOUR_PICTURES) test('pictures of the homepage section and an article', async ({ page }, info) => {
  await page.goto('/'); const s = page.locator('section[aria-labelledby="tours-title"]'); await s.scrollIntoViewIfNeeded();
  await page.evaluate(async () => { for (const i of document.querySelectorAll('.tour-tile img')) i.loading = 'eager'; await Promise.all([...document.querySelectorAll('.tour-tile img')].map(i => i.decode().catch(() => {}))); });
  await s.screenshot({ path: `test-results/pictures/${info.project.name}-home.jpg`, type: 'jpeg', quality: 70 });
  await page.goto('/blog/green-canyon-boat-trip/'); await page.screenshot({ path: `test-results/pictures/${info.project.name}-article.jpg`, type: 'jpeg', quality: 60, fullPage: true });
  if (info.project.name === 'desktop') { await page.goto('/'); await page.locator('.nav-item').first().hover(); await page.waitForTimeout(400); await page.screenshot({ path: 'test-results/pictures/desktop-menu.jpg', type: 'jpeg', quality: 60 }); }
});
