const { test } = require('@playwright/test');
for (const u of ['airport-to-hotel', 'accessible-antalya', 'long-stay', 'plan-your-trip']) test('shot ' + u, async ({ page }, info) => {
  await page.goto('/' + u + '/'); if (u === 'long-stay') await page.locator('#ls-in').fill('2027-01-10');
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-${u}.png`, fullPage: true });
});
