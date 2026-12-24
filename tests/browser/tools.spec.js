const { test, expect } = require('@playwright/test');
// Outside services are cut off: the tools have to work from our own files.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, r => r.abort());
  await page.route('**/styles/liberty', r => r.fulfill({ json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] } }));
  await page.route('**/.netlify/images**', r => r.abort());
});
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('trip planner turns a sentence into days that can be changed and shared', async ({ page }) => {
  await page.goto('/trip-planner/');
  await page.getByLabel('Tell us about your trip').fill('4 days in June with kids in Side, beaches');
  await page.getByRole('button', { name: 'Build my plan' }).click();
  await expect(page.locator('.pl-day')).toHaveCount(4);
  await expect(page.locator('.pl-said')).toContainText('staying in Side');
  const before = await page.locator('.pl-stop').count();
  await page.locator('.pl-stop [data-act="del"]').first().click();
  await expect(page.locator('.pl-stop')).toHaveCount(before - 1);
  const url = page.url(); expect(url).toContain('base=side');
  await page.goto(url); await expect(page.locator('.pl-stop')).toHaveCount(before - 1);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
});
test('map explorer filters by drive time and sends saved places to the planner', async ({ page }) => {
  await page.goto('/map/');
  await page.getByLabel('I’m staying in').selectOption('side'); await page.getByLabel('How far I’ll drive').selectOption('60');
  await expect(page.locator('.xp-count')).toContainText('within 60 min of Side');
  await expect(page.locator('.xp-card h3').first()).toContainText('Side');
  await page.locator('.xp-list [data-save]').first().click();
  await page.locator('[data-trip-link]').click();
  await expect(page.locator('.pl-said')).toContainText('1 place');
  await page.goto('/map/?type=stay'); await expect(page.locator('.xp-count')).toContainText('hotels');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
});
test('beach finder, area finder and distances give an answer', async ({ page }) => {
  await page.goto('/beaches/'); const all = await page.locator('.bf-card:visible').count();
  await page.getByRole('radio', { name: 'Sand', exact: true }).check();
  await expect.poll(() => page.locator('.bf-card:visible').count()).toBeLessThan(all);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  await page.goto('/where-to-stay/');
  for (const pick of ['golf', 'friends', 'resort', 'show', 'transfer', 'near']) await page.locator(`[data-pick="${pick}"]`).click();
  await expect(page.locator('.sf-result h2')).toHaveText('Belek');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  await page.goto('/distances/?from=city&to=kas'); await expect(page.locator('.ds-out')).toContainText('187 km');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
});
test('tool pages still show their content without scripts', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('http://127.0.0.1:8091/trip-planner/'); expect(await page.locator('.ready-card li a').count()).toBeGreaterThan(15);
  await page.goto('http://127.0.0.1:8091/beaches/'); await expect(page.locator('.bf-card')).toHaveCount(17);
  await page.goto('http://127.0.0.1:8091/map/'); expect(await page.locator('.xp-card a').count()).toBeGreaterThan(50);
  await page.close();
});

test('the distance line is drawn even while map tiles are still loading', async ({ page }) => {
  await page.route('**/styles/liberty', r => r.fulfill({ json: { version: 8, sources: { slow: { type: 'vector', url: 'https://tiles.openfreemap.org/never' } }, layers: [{ id: 'background', type: 'background' }, { id: 'l', type: 'line', source: 'slow', 'source-layer': 'x' }] } }));
  await page.route('**/never', () => {});
  await page.goto('/distances/?from=side&to=kas');
  await expect.poll(() => page.evaluate(() => { const m = document.querySelector('.ds-map').taMap; return !!(m && m.getLayer('ta-route')); }), { timeout: 15000 }).toBe(true);
});

test('hospital finder sorts by where you stay and works without scripts', async ({ page, browser }) => {
  await page.goto('/health/hospitals/'); const all = await page.locator('.hf-card').count(); expect(all).toBeGreaterThan(50);
  await expect(page.locator('.hf-card:visible')).toHaveCount(8); await page.getByRole('button', { name: 'Show all ' + all }).click(); await expect(page.locator('.hf-card:visible')).toHaveCount(all);
  await page.getByLabel('I’m staying in').selectOption('alanya');
  await expect(page.locator('.bf-count')).toContainText('nearest to Alanya first');
  await expect(page.locator('.hf-card:visible').first()).toContainText('Alanya');
  await page.getByRole('checkbox', { name: '24-hour emergency' }).check();
  await expect(page.locator('.bf-count')).not.toContainText(all + ' places');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  for (const p of ['', 'hair-transplant/', 'cosmetic-surgery/', 'dental-treatment/', 'eye-treatment/', 'check-a-clinic/', 'flying-home/']) { await page.goto('/health/' + p); await expect(page.locator('h1')).toHaveCount(1); expect(await noOverflow(page), p).toBeLessThanOrEqual(0); }
  await page.goto('/map/?type=health'); await expect(page.locator('.xp-count')).toContainText('hospitals and clinics');
  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await plain.goto('http://127.0.0.1:8091/health/hospitals/'); await expect(plain.locator('.hf-card')).toHaveCount(all); await plain.close();
});

for (const [lang, w] of Object.entries({
  de: { base: 'Ich wohne in', e24: '24-Stunden-Notaufnahme', near: 'die nächsten zu Alanya zuerst', all: 'Alle ', first: 'Alanya', menu: 'Gesundheit & Krankenhäuser' },
  ru: { base: 'Я живу в районе', e24: 'Приёмный покой 24 часа', near: 'сначала ближайшие (Аланья)', all: 'Показать все', first: 'Аланья', menu: 'Здоровье и больницы' }
})) test(`${lang}: health section, finder, menu and language links`, async ({ page }) => {
  await page.goto(`/${lang}/health/hospitals/`); const all = await page.locator('.hf-card').count(); expect(all).toBeGreaterThan(50);
  await expect(page.locator('html')).toHaveAttribute('lang', lang); await expect(page.locator('.hf-card:visible')).toHaveCount(8);
  await page.getByLabel(w.base).selectOption('alanya');
  await expect(page.locator('.bf-count')).toContainText(w.near); await expect(page.locator('.hf-card:visible').first()).toContainText(w.first);
  await page.getByRole('checkbox', { name: w.e24 }).check(); await expect(page.locator('.bf-count')).not.toContainText(String(all));
  await page.getByRole('checkbox', { name: w.e24 }).uncheck(); await page.locator('.hf-more').click(); await expect(page.locator('.hf-card:visible')).toHaveCount(all);
  for (const code of ['en', 'de', 'ru']) await expect(page.locator(`link[rel=alternate][hreflang=${code}]`)).toHaveAttribute('href', `https://travel-antalya.com${code === 'en' ? '' : '/' + code}/health/hospitals/`);
  for (const p of ['', 'hospitals/', 'hair-transplant/', 'cosmetic-surgery/', 'dental-treatment/', 'eye-treatment/', 'check-a-clinic/', 'flying-home/']) { await page.goto(`/${lang}/health/` + p); await expect(page.locator('h1')).toHaveCount(1); expect(await noOverflow(page), p).toBeLessThanOrEqual(0); }
  await page.goto(`/${lang}/`); await expect(page.locator(`main a[href="/${lang}/health/hospitals/"]`).first()).toBeVisible(); expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  if (await page.locator('.mobile-menu-toggle').isVisible()) { await page.locator('.mobile-menu-toggle').click(); await expect(page.locator('#mainNavLinks').getByRole('link', { name: w.menu })).toBeVisible(); }
  else await expect(page.locator(`.topbar a[href="/${lang}/health/"]`)).toBeVisible();
});

test('airport guide, accessible beaches and the stay counter answer', async ({ page }) => {
  await page.goto('/airport-to-hotel/'); await expect(page.locator('.ah-panel:visible h2')).toHaveText('Kaleiçi & city centre');
  await page.getByRole('radio', { name: 'Belek' }).check();
  await expect(page.locator('.ah-panel:visible')).toHaveCount(1); await expect(page.locator('.ah-panel:visible')).toContainText('BA22');
  expect(page.url()).toContain('to=belek'); expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  await page.goto('/airport-to-hotel/?to=kas'); await expect(page.locator('.ah-panel:visible h2')).toHaveText('Kaş & Kalkan');
  await page.goto('/accessible-antalya/');
  await page.getByRole('checkbox', { name: 'Ramp and handrail into the sea' }).check();
  await expect(page.locator('.ba-list > li:visible')).toHaveCount(5); await expect(page.locator('.ba-count')).toContainText('5 beaches');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  await page.goto('/long-stay/'); await page.getByLabel('Day you plan to arrive').fill('2027-01-01');
  await expect(page.locator('.ls-out')).toContainText('90 days'); await expect(page.locator('.ls-out')).toContainText('31 March 2027');
  await page.locator('#ls-a').fill('2026-11-01'); await page.locator('#ls-b').fill('2026-11-30');
  await expect(page.locator('.ls-out')).toContainText('60 days'); expect(await noOverflow(page)).toBeLessThanOrEqual(0);
});
