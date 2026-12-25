const { test, expect } = require('@playwright/test');
// Outside services are cut off: the tools have to work from our own files.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, r => r.abort());
  await page.route('**/styles/liberty', r => r.fulfill({ json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] } }));
  await page.route('**/.netlify/images**', r => r.abort());
});
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('trip planner turns a sentence into days that can be changed and shared', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/trip-planner/');
  await page.getByLabel('Tell us about your trip').fill('4 days in June with kids in Side, beaches, landing at 14:30');
  await page.getByRole('button', { name: 'Build my plan' }).click();
  await expect(page.getByRole('tab')).toHaveCount(4);
  await expect(page.locator('.pl-said')).toContainText('staying in Side'); await expect(page.locator('.pl-said')).toContainText('landing at 14:30');
  await expect(page.locator('#pl-list')).toContainText('14:30');
  await page.getByRole('tab').nth(3).click();
  const stops = page.locator('#pl-list [data-stop]'), first = (await stops.first().getAttribute('data-stop')).split(' ')[0], had = await page.evaluate(() => new URL(location.href).searchParams.get('p'));
  await page.locator('#pl-list [data-stop] .pl-stop-card').first().click(); if (await page.locator('#pl-sheet .mini').count()) await page.locator('#pl-sheet .row').first().click();
  await page.locator('#pl-sheet [data-del]').click();
  await expect.poll(() => page.url()).not.toContain('p=' + had); expect(page.url()).toContain('base=side'); expect(page.url().split('p=')[1]).not.toContain(first);
  const url = page.url(), text = await page.locator('#pl-list').innerText();
  await page.goto(url); await page.getByRole('tab').nth(3).click(); await expect.poll(() => page.locator('#pl-list').innerText()).toBe(text);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});
test('every ride offers bus, taxi, driver and rental car, and the choice survives sharing', async ({ page }) => {
  await page.goto('/trip-planner/'); const leg = page.locator('[data-leg="0.0"]');
  await expect(leg.getByRole('button', { name: /^(Bus|Taxi|VIP|Rental)/ })).toHaveCount(4);
  await leg.getByRole('button', { name: /^VIP driver/ }).click(); await expect(leg).toContainText('with a VIP driver'); await expect(leg).toContainText('€');
  expect(page.url()).toContain('r=0.0_vip'); await page.goto(page.url()); await expect(leg).toContainText('with a VIP driver');
  await page.getByRole('radio', { name: 'Rental car' }).check(); await expect(page.locator('#pl-meta')).toContainText('small rental car'); await expect(page.locator('#pl-list')).toContainText('Pick up the rental car');
  await page.getByRole('button', { name: 'Before you rent' }).first().click(); await expect(page.locator('#pl-sheet')).toContainText('Deposit'); await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Compare rides' }).click(); await expect(page.locator('#pl-sheet [role=radio]')).toHaveCount(5);
  await expect(page.locator('.ad')).toHaveCount(0); // nothing paid shows until _data/partners.js is filled in
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
});
test('the plan map shows the day, its stops and the bed', async ({ page }) => {
  await page.goto('/trip-planner/?days=2&base=side&p=side-ancient-city.manavgat-waterfall~aspendos-theatre'); await page.locator('.pl-map').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => { const m = document.querySelector('.pl-map').taMap; return !!(m && m.getLayer('ta-route')); }), { timeout: 15000 }).toBe(true);
  await expect(page.locator('.pl-map .tk-pin').first()).toBeVisible(); await expect(page.locator('.pl-map .tk-base')).toContainText('Side');
  const pins = await page.locator('.pl-map .tk-pin').count(); await page.getByRole('tab').nth(1).click(); await expect(page.locator('.pl-map .tk-pin[aria-label*="Aspendos"]')).toBeVisible(); expect(pins).toBeGreaterThan(1);
});
test('older plan links, road trips and hotels still open', async ({ page }) => {
  await page.goto('/trip-planner/?days=2&base=side&month=6&who=family&likes=beach&car=0&p=side-ancient-city.manavgat-waterfall~aspendos-theatre');
  await expect(page.getByRole('tab')).toHaveCount(2); await expect(page.locator('#pl-list')).toContainText('Manavgat'); await expect(page.getByRole('radio', { name: 'Bus, dolmuş' })).toBeChecked();
  await page.goto('/trip-planner/?days=7&base=west&month=9'); await expect(page.locator('#pl-ttl')).toHaveText('7 days on the road'); await expect(page.getByRole('radio', { name: 'Rental car' })).toBeChecked();
  await page.goto('/trip-planner/'); await page.getByLabel('Your hotel or area').fill('akra kemer'); await page.locator('#pl-hotels [data-id]').first().click(); await expect(page.locator('#pl-ttl')).toContainText('from Akra Kemer');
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
  await page.goto('/distances/?from=city&to=kas'); await expect(page.locator('.ds-out')).toContainText('187 km'); await expect(page.locator('.ds-ways li')).toHaveCount(4); await expect(page.locator('.ds-ways')).toContainText('₺485');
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
  await page.goto('/distances/?from=side&to=kas'); await page.locator('.ds-map').scrollIntoViewIfNeeded(); // below the ride options on a phone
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
