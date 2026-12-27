const { test, expect } = require('@playwright/test');
test.beforeEach(async ({ page }) => { await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort()); });

test('photo-first homepage fits small phones through wide desktops', async ({ page }) => {
  test.setTimeout(120000);
  for (const width of [360, 390, 560, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    await expect(page.locator('.home-hero h1')).toBeVisible();
    await page.screenshot({ path: test.info().outputPath(`home-${width}.png`), fullPage: true });
  }
});

test('homepage photo credits work without scripts and keep source links separate', async ({ browser, baseURL }) => {
  // Credits are not printed on the photos (owner decision, November 2026): every page links to /photography/.
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
  await page.goto(baseURL + '/');
  const sources = page.getByRole('link', { name: 'Photo sources', exact: true }).first();
  await expect(sources).toHaveAttribute('href', '/photography/');
  await sources.click();
  await expect(page).toHaveURL(/\/photography\/$/);
  const credit = page.locator('.photo-credit', { has: page.locator('a[href^="https://commons.wikimedia.org/"]') }).first();
  await expect(credit.getByRole('link', { name: 'Original source and licence evidence', exact: true }).first()).toHaveAttribute('href', /^https:\/\/commons\.wikimedia\.org\//);
  await expect(credit.locator('a[href*="creativecommons.org/"]').first()).toBeVisible();
  await context.close();
});
