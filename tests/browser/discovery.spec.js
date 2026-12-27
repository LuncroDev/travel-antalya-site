const { test, expect } = require('@playwright/test');
const fs=require('fs'),matter=require('gray-matter');const records=kind=>fs.readdirSync(`content/${kind}`).filter(f=>f.endsWith('.md')).map(f=>matter(fs.readFileSync(`content/${kind}/${f}`,'utf8')).data);const hotels=records('hotels'),events=records('events');const {eventStatus}=require('../../lib/events');const day=(plus=0)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+plus*864e5));const active=on=>events.filter(e=>['current','upcoming'].includes(eventStatus(e,on))).length;
test.beforeEach(async ({page})=>{await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());});
test('homepage search, layout and mobile navigation',async({page,isMobile})=>{
 await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('Antalya.');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
 await page.screenshot({path:test.info().outputPath('homepage.png'),fullPage:true});
 if(isMobile){const menu=page.getByRole('button',{name:'Menu',exact:true});await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(menu).toHaveAttribute('aria-expanded','false');await menu.click();await menu.click();await expect(menu).toHaveAttribute('aria-expanded','false');}
 await page.getByRole('searchbox',{name:'Search places, hotels and events'}).fill('kaleici');await page.getByRole('button',{name:'Search',exact:true}).click();await expect(page.locator('#search-count')).toHaveText(/^[1-9]\d* results/);await expect(page.locator('[data-search-item]:visible').first()).toContainText(/Kaleiçi|Old Town/i);
});
test('hotel filters, empty state, reset and query links',async({page})=>{
 await page.goto('/hotels/?q=Belek');await expect(page.locator('#hotel-search')).toHaveValue('Belek');expect(await page.locator('[data-hotel]:visible').count()).toBeGreaterThan(0);
 await page.locator('#hotel-search').fill('');await page.locator('#hotel-area').selectOption('Belek');await page.locator('#hotel-type').selectOption('Golf resort');await expect(page.locator('[data-hotel]:visible')).toHaveCount(Math.min(12,hotels.filter(h=>h.neighborhood==='Belek'&&h.category==='Golf resort').length));
 await page.locator('#hotel-search').fill('does-not-exist-123');await expect(page.locator('#hotel-empty')).toBeVisible();await page.getByRole('button',{name:'Show all hotels',exact:true}).click();await expect(page.locator('[data-hotel]:not([hidden])')).toHaveCount(hotels.length);await expect(page.locator('[data-hotel]:visible')).toHaveCount(12);
 await page.locator('#hotel-search').fill('kaleici');await expect(page.locator('[data-hotel]:visible')).toHaveCount(hotels.filter(h=>h.neighborhood==='Kaleiçi').length);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
});
// The page lists what is ahead on the day it was built; past editions have a page of their own.
test('events honor time, filters and reset, and past ones move to their page',async({page})=>{
 const shown=page.locator('[data-event]:not([hidden])');
 await page.goto('/events/');await expect(shown).toHaveCount(active(day()));
 await page.locator('input[name=query]').fill('no-such-event-123');await expect(page.locator('[data-event-empty]')).toBeVisible();
 await page.getByRole('button',{name:'Reset filters',exact:true}).click();await expect(shown).toHaveCount(active(day()));
 await page.clock.install({time:new Date(Date.now()+45*864e5)});await page.goto('/events/');await expect(shown).toHaveCount(active(day(45)));
 await page.goto('/events/past/');expect(await page.locator('.ev-plain li').count()).toBeGreaterThan(50);await page.goto('/events/');
 await page.locator('input[name=from]').fill('2030-05-01');await expect(page.locator('[data-event-empty]')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
});
test('search type, empty state and literal safe input',async({page})=>{
 await page.goto('/search/?q=kas&type=District');await expect(page.locator('[data-search-item]:visible').first()).toBeVisible();await expect(page.locator('[data-search-item]:visible:not([data-type="District"])')).toHaveCount(0);await expect(page.locator('[data-search-item]:visible h2 a[href="/destinations/kas/"]')).toHaveCount(1);
 await page.locator('#guide-query').fill('<img src=x onerror=alert(1)>');await expect(page.locator('#search-empty')).toBeVisible();await expect(page.locator('#search-count img')).toHaveCount(0);
 await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.locator('[data-search-item]:visible')).toHaveCount(await page.locator('[data-search-item]').count());
});
test('no JavaScript still exposes hotel and event content',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await page.goto(baseURL+'/hotels/');await expect(page.locator('[data-hotel]:visible')).toHaveCount(hotels.length);await page.goto(baseURL+'/events/');await expect(page.locator('[data-event]')).toHaveCount(active(day()));await expect(page.locator('[data-event]').first()).toBeVisible();await context.close();
});

test('dining and golf filters, clear, and profile links',async({page})=>{
 for(const section of ['restaurants','golf']){await page.goto('/'+section+'/');const total=await page.locator('[data-venue]').count();expect(total).toBeGreaterThan(0);await page.locator('input[name=q]').fill('not-a-real-venue-123');await expect(page.locator('[data-venue-empty]')).toBeVisible();await page.locator('[data-venue-reset]').click();await expect(page.locator('[data-venue]:not([hidden])')).toHaveCount(total);await page.locator('[data-venue] h3 a').first().click();await expect(page.locator('h1')).not.toBeEmpty();await expect(page.locator('.related-guide a').first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();await page.screenshot({path:test.info().outputPath(section+'-profile.png'),fullPage:true});}
});
test('hotel galleries distinguish archives and destination images',async({page})=>{
 await page.goto('/hotels/rixos-premium-belek/');expect(await page.locator('.editorial-photo').count()).toBeGreaterThan(0);await expect(page.locator('.editorial-gallery')).toContainText('archival');await expect(page.locator('.editorial-gallery')).toContainText('2015');await expect(page.getByRole('link',{name:'Photo sources',exact:true}).first()).toHaveAttribute('href','/photography/');await page.screenshot({path:test.info().outputPath('hotel-gallery.png'),fullPage:true});
 // Credits sit on the photo sources page, not on the images (owner decision, November 2026).
 await page.goto('/photography/');await expect(page.locator('.editorial-photo .photo-credit a[href*="RIXOS_PREMIUM_BELEK"]').first()).toHaveAttribute('href',/^https:/);
});
test('homepage fits tablet widths',async({page})=>{for(const width of [768,1024]){await page.setViewportSize({width,height:900});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();}});

test('reviewed property photographs load with intact framing and clear archive labels',async({page})=>{
 test.setTimeout(180000);
 const reviewedSlugs=new Set(require('../../docs/hotel-photo-sources.json').photos.map(p=>p.property_slug));
 for(const slug of [...reviewedSlugs].sort()){
  await page.goto('/hotels/'+slug+'/');
  const propertyImages=page.locator('.editorial-gallery img[data-preserve-framing]');
  const count=await propertyImages.count();expect(count).toBeGreaterThan(0);expect(count).toBeLessThanOrEqual(4);
  for(const image of await propertyImages.all()){
   await image.scrollIntoViewIfNeeded();
   await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBeTruthy();
   await expect(image).toHaveCSS('object-fit','contain');
  }
  await expect(page.locator('.editorial-gallery')).toContainText('Property archive');
  await expect(page.locator('.editorial-gallery .photo-context-note').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  if(slug==='lara-barut-collection')await expect(page.locator('h1')).toContainText('BAYOU Lara');
  if(slug==='the-marmara-antalya')await page.locator('.editorial-gallery').screenshot({path:test.info().outputPath('marmara-archive-gallery.png')});
 }
 // The watermark note travels with the credit, which is on the photo sources page.
 await page.goto('/photography/');await expect(page.locator('.editorial-photo',{hasText:'The Marmara Antalya'}).filter({hasText:'watermark retained'})).toHaveCount(1);
});

test('ANFAS trade fairs have inclusive date filters and clear visitor eligibility',async({page})=>{
 await page.clock.install({time:new Date('2026-11-09T12:00:00Z')});await page.goto('/events/');
 await page.locator('select[name=category]').selectOption('Trade fairs');await page.locator('input[name=from]').fill('2027-01-15');await page.locator('input[name=to]').fill('2027-01-15');await expect(page.locator('[data-event]:visible')).toHaveCount(2);
 await expect(page.locator('[data-event]:visible .event-admission-note').first()).toContainText('not open to the general public');
 await page.getByRole('link',{name:'ANFAŞ Food Product 2027',exact:true}).click();await expect(page.locator('h1')).toHaveText('ANFAŞ Food Product 2027');
 await expect(page.locator('.detail-layout article')).toContainText('Visitors under 18 are not admitted to those zones');await expect(page.locator('.detail-side .event-admission-note')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
 await page.goto('/events/category/trade-fairs/');await expect(page.locator('[data-event]:visible')).toHaveCount(events.filter(e=>e.category==='Trade fairs'&&['current','upcoming'].includes(eventStatus(e,'2026-11-09'))).length);for(const slug of ['anfas-hotel-equipment-2027','anfas-food-product-2027'])await expect(page.locator(`[data-event]:visible a[href="/events/${slug}/"]`).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
});

test('vibe pages: tiles, surprise and phone width',async({page})=>{
 for(const [path,vibe] of [['restaurants','Bars & night out'],['hotels','Into nature']]){
  await page.goto('/'+path+'/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  await page.locator(`[data-vibe][data-label="${vibe}"]`).click();await expect(page.locator('[data-vibe-now]')).toHaveText(vibe);await expect(page).toHaveURL(/vibe=/);
  await page.getByRole('button',{name:'Surprise me'}).click();await expect(page.locator('.vibe-grid > .card:visible')).toHaveCount(3);
  await page.getByRole('button',{name:'Clear all'}).click();await expect(page.locator('.vibe-grid > .card:visible')).toHaveCount(12);
 }
});
