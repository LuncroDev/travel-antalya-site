const { test } = require('@playwright/test');
const fs = require('node:fs');
// Temporary, branch only: keeps rendered pages and pictures for review.
const subs = ['', 'hospitals/', 'hair-transplant/', 'cosmetic-surgery/', 'dental-treatment/', 'eye-treatment/', 'check-a-clinic/', 'flying-home/'];
test('snap', async ({ page, request }, info) => {
  test.setTimeout(400000);
  const out = 'test-results/snap/' + info.project.name; fs.mkdirSync(out, { recursive: true });
  const list = subs.map(s => '/health/' + s);
  for (const l of ['de', 'ru']) if ((await request.get('/' + l + '/health/')).ok()) list.push('/' + l + '/', ...subs.map(s => '/' + l + '/health/' + s));
  for (const p of list) {
    const name = p.replace(/\//g, '_');
    if (info.project.name === 'desktop') fs.writeFileSync(out + '/' + name + '.html', await (await request.get(p)).text());
    if (p.startsWith('/health/') && list.length < 10) continue;
    await page.goto(p); await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } scrollTo(0, 0); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 55, fullPage: true });
  }
});
