const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const matter=require('gray-matter');const records=kind=>fs.readdirSync(`content/${kind}`).filter(f=>f.endsWith('.md')).map(f=>matter(fs.readFileSync(`content/${kind}/${f}`,'utf8')).data);const hotels=records('hotels'),events=records('events');const {eventStatus}=require('../lib/events');
const load=async(page,script,query='')=>{
 const dom=new JSDOM(fs.readFileSync(`_site/${page}/index.html`,'utf8'),{url:`https://travel-antalya.com/${page}/${query}`,runScripts:'outside-only'});
 if(script==='events'){const NativeDate=dom.window.Date;dom.window.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:['2026-11-09T12:00:00Z']));}static now(){return Date.parse('2026-11-09T12:00:00Z');}};}
 dom.window.eval(fs.readFileSync(`js/${script}.js`,'utf8'));
 await new Promise(r=>setTimeout(r,0));return dom;
};
const visible=(doc,selector)=>[...doc.querySelectorAll(selector)].filter(el=>!el.hidden);
const change=(window,selector,value)=>{const el=window.document.querySelector(selector);el.value=value;el.dispatchEvent(new window.Event('input',{bubbles:true}));el.dispatchEvent(new window.Event('change',{bubbles:true}));};
test('hotel URL filters, combined filters, empty state and reset',async()=>{
 const dom=await load('hotels','vibes','?q=Belek'),w=dom.window,d=w.document;
 assert.equal(d.querySelector('#hotel-search').value,'Belek');assert.ok(visible(d,'[data-hotel]').length>0);
 change(w,'#hotel-search','');change(w,'#hotel-area','Belek');change(w,'#hotel-type','Golf resort');assert.equal(visible(d,'[data-hotel]').length,hotels.filter(h=>h.neighborhood==='Belek'&&h.category==='Golf resort').length);
 change(w,'#hotel-search','missing-hotel-123');assert.equal(visible(d,'[data-hotel]').length,0);assert.equal(d.querySelector('#hotel-empty').hidden,false);
 d.querySelector('#hotel-reset-empty').click();await new Promise(r=>setTimeout(r,5));assert.equal(visible(d,'[data-hotel]').length,hotels.length);
 change(w,'#hotel-search','kaleici');assert.equal(visible(d,'[data-hotel]').length,hotels.filter(h=>h.neighborhood==='Kaleiçi').length);dom.window.close();
});
test('global search deep link, type, safe text and reset',async()=>{
 const dom=await load('search','search','?q=kas&type=District'),w=dom.window,d=w.document;
 {const hits=visible(d,'[data-search-item]');assert.ok(hits.length>=1&&hits.length<=3);assert.ok(hits.some(x=>x.querySelector('a[href="/destinations/kas/"]')));}
 change(w,'#guide-query','<img src=x onerror=alert(1)>');assert.equal(visible(d,'[data-search-item]').length,0);assert.equal(d.querySelector('#search-empty').hidden,false);assert.equal(d.querySelector('#search-count img'),null);
 d.querySelector('form').reset();await new Promise(r=>setTimeout(r,5));assert.ok(visible(d,'[data-search-item]').length>60);dom.window.close();
});
test('events page shows only what is still to come, by month, and filters by date',async()=>{
 const dom=await load('events','events'),w=dom.window,d=w.document;
 const live=events.filter(e=>['current','upcoming'].includes(eventStatus(e))).length;
 assert.equal(d.querySelectorAll('[data-event]').length,live);assert.equal(visible(d,'[data-event]').length,live);
 for(const g of d.querySelectorAll('[data-event-group]'))assert.equal(g.hidden,false);
 change(w,'input[name=from]','2030-05-01');assert.equal(visible(d,'[data-event]').length,0);assert.equal(d.querySelector('[data-event-empty]').hidden,false);assert.equal(visible(d,'[data-event-group]').length,0);
 d.querySelector('form').reset();await new Promise(r=>setTimeout(r,5));assert.equal(visible(d,'[data-event]').length,live);dom.window.close();
 const past=new JSDOM(fs.readFileSync('_site/events/past/index.html','utf8')).window.document;
 assert.equal(past.querySelectorAll('.ev-plain li').length,events.filter(e=>eventStatus(e)==='archive').length);
});
test('category pages still filter by status',async()=>{
 const dom=await load('events/category/concerts','events'),w=dom.window,d=w.document,concerts=events.filter(e=>e.category==='Concerts');
 assert.equal(visible(d,'[data-event]').length,concerts.filter(e=>['current','upcoming'].includes(eventStatus(e,'2026-11-09'))).length);
 change(w,'select[name=period]','awaiting');assert.equal(visible(d,'[data-event]').length,concerts.filter(e=>eventStatus(e,'2026-11-09')==='awaiting').length);
 dom.window.close();
});
test('event search data only for checked dates still to come',()=>{
 const {eventSchema}=require('../lib/event-list'),{todayInAntalya}=require('../js/events');
 for(const e of events){const s=eventSchema(e,'https://travel-antalya.com/events/x/',null),ok=['current','upcoming'].includes(eventStatus(e))||(e.cancelled===true&&(e.end_date||e.start_date)>=todayInAntalya());assert.equal(Boolean(s),ok,e.title);if(s){assert.match(s.startDate,/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:00\+03:00)?$/);assert.ok((s.endDate||s.startDate).slice(0,10)>=todayInAntalya());assert.ok(s.location.name);}}
});
test('mobile menu opens, closes repeatedly and escapes accessibly',()=>{
 const dom=new JSDOM(fs.readFileSync('_site/index.html','utf8'),{url:'https://travel-antalya.com/',runScripts:'outside-only'}),w=dom.window,d=w.document;
 w.matchMedia=()=>({addEventListener(){}});w.eval(fs.readFileSync('js/site.js','utf8'));
 const menu=d.querySelector('.mobile-menu-toggle');menu.click();assert.equal(menu.getAttribute('aria-expanded'),'true');menu.click();assert.equal(menu.getAttribute('aria-expanded'),'false');menu.click();d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(d.activeElement,menu);dom.window.close();
});

test('restaurant and golf filters keep working after reset',async()=>{
 for(const page of ['restaurants','golf']){const dom=await load(page,page==='golf'?'venues':'vibes'),w=dom.window,d=w.document;const total=d.querySelectorAll('[data-venue]').length;assert.ok(total>0);change(w,'input[name=q]','does-not-exist-123');assert.equal(visible(d,'[data-venue]').length,0);assert.equal(d.querySelector('[data-venue-empty]').hidden,false);d.querySelector('[data-venue-reset]').click();await new Promise(r=>setTimeout(r,5));assert.equal(visible(d,'[data-venue]').length,total);dom.window.close();}
});

test('trade-fair filters preserve two date ranges and visible admission conditions',async()=>{
 const dom=await load('events','events'),w=dom.window,d=w.document;
 change(w,'select[name=category]','Trade fairs');change(w,'input[name=from]','2027-01-15');change(w,'input[name=to]','2027-01-15');
 const fairs=visible(d,'[data-event]');assert.equal(fairs.length,2);for(const item of fairs)assert.match(item.querySelector('.event-admission-note').textContent,/not open to the general public/);
 change(w,'input[name=to]','2027-01-16');change(w,'input[name=from]','2027-01-16');assert.equal(visible(d,'[data-event]').length,0);
 dom.window.close();
 const category=new JSDOM(fs.readFileSync('_site/events/category/trade-fairs/index.html','utf8'));
 assert.equal(category.window.document.querySelectorAll('[data-event]').length,events.filter(e=>e.category==='Trade fairs').length);assert.equal(category.window.document.querySelectorAll('img[src=""]').length,0);
 for(const slug of ['anfas-hotel-equipment-2027','anfas-food-product-2027'])assert.ok(category.window.document.querySelector(`a[href="/events/${slug}/"]`),slug);
 for(const slug of ['anfas-hotel-equipment-2027','anfas-food-product-2027']){const html=fs.readFileSync('_site/events/'+slug+'/index.html','utf8');assert.match(html,/event-admission-note/);assert.match(html,/not open to the general public/);}
 category.window.close();
});

test('uncertain concert has matching directory and detail labels after browser initialization',async()=>{
 const dom=await load('events/category/concerts','events'),w=dom.window,d=w.document;
 const row=d.querySelector('[data-title="Kerimcan Durmaz"]');
 assert.equal(row.hidden,true);
 change(w,'select[name=period]','uncertain');
 assert.equal(row.hidden,false);
 assert.equal(row.querySelector('[data-event-status]').textContent,'Status uncertain');
 assert.match(row.textContent,/Ticket providers disagree/);
 dom.window.close();
 const detail=await load('events/kerimcan-durmaz-2026-11-28-muratpasa','events');
 assert.equal(detail.window.document.querySelector('[data-event-status]').textContent,'Status uncertain');
 assert.equal(detail.window.document.querySelector('[data-event]').hidden,false);
 detail.window.close();
});

test('airport advisory only appears during its Antalya date window and expires in open tabs',async()=>{
 const dom=new JSDOM(fs.readFileSync('_site/plan-your-trip/index.html','utf8'),{runScripts:'outside-only'});
 const w=dom.window,notice=w.document.querySelector('#cop31-airport-advisory');
 assert.equal(notice.hidden,true);
 let now=Date.parse('2026-11-08T20:59:59Z');w.Date.now=()=>now;
 w.eval(fs.readFileSync('js/travel-advisory.js','utf8'));
 assert.equal(notice.hidden,true);
 for(const [time,hidden] of [['2026-11-08T21:00:00Z',false],['2026-11-13T20:59:59Z',false],['2026-11-13T21:00:00Z',true]]){
  now=Date.parse(time);w.document.dispatchEvent(new w.Event('visibilitychange'));assert.equal(notice.hidden,hidden);
 }
 assert.match(notice.textContent,/possible traffic/);
 assert.ok(notice.querySelector('a[href="https://www.antalya-airport.aero/homepage"]'));
 dom.window.close();
});

test('vibe tiles, the address, paging and the surprise button work together',async()=>{
 for(const [page,vibe,attr] of [['restaurants','bars','[data-venue]'],['hotels','nature','[data-hotel]']]){
  const dom=await load(page,'vibes'),w=dom.window,d=w.document,rows=records(page),expected=rows.filter(r=>r.vibes.includes(vibe)).length;
  const onScreen=()=>visible(d,attr).filter(c=>!c.classList.contains('is-more')).length;
  assert.equal(d.querySelectorAll(attr).length,rows.length);assert.equal(onScreen(),12);
  d.querySelector('[data-vibe-more]').click();assert.equal(onScreen(),24);
  d.querySelector(`[data-vibe="${vibe}"]`).click();assert.equal(visible(d,attr).length,expected);assert.equal(w.location.search,`?vibe=${vibe}`);assert.equal(d.querySelector(`[data-vibe="${vibe}"]`).getAttribute('aria-current'),'true');
  assert.ok([...d.querySelectorAll(attr)].slice(0,expected).every(c=>!c.hidden&&c.dataset.vibes.split(' ').includes(vibe)));
  d.querySelector('[data-vibe-dice]').click();assert.equal(visible(d,attr).length,3);assert.ok(visible(d,attr).every(c=>c.dataset.vibes.split(' ').includes(vibe)));
  d.querySelector('[data-vibe-clear]').click();assert.equal(visible(d,attr).length,rows.length);assert.equal(w.location.search,'');dom.window.close();
  const linked=await load(page,'vibes',`?vibe=${vibe}`);assert.equal(visible(linked.window.document,attr).length,expected);linked.window.close();
 }
});
test('older restaurant links still find places',async()=>{
 for(const q of ['seafood','turkish','regional','vegan','kaleici','lara','side','kas','kalkan','alanya']){const dom=await load('restaurants','vibes','?q='+q);assert.ok(visible(dom.window.document,'[data-venue]').length>0,q);dom.window.close();}
 const dom=await load('restaurants','vibes','?area='+encodeURIComponent('Kaleiçi / Hesapçı Sokak'));assert.ok(visible(dom.window.document,'[data-venue]').length>3);dom.window.close();
});
test('the new planning tools answer on their pages',async()=>{
 let dom=await load('time-in-antalya','ta-time'),w=dom.window,d=w.document;
 change(w,'#tm-zone','Europe/London');assert.match(d.querySelector('.tm-gap').textContent,/^London is [23] hours behind Antalya\.$/);
 change(w,'#tm-range','60');assert.equal(d.querySelector('.tm-a').textContent,'01:00');assert.equal(d.querySelector('.tm-day').textContent,'the day before');d.querySelector('.tm-now').click();assert.equal(d.querySelector('.tm-now').hidden,true);w.close();
 dom=await load('de/uhrzeit-antalya','ta-time');w=dom.window;d=w.document;change(w,'#tm-zone','Europe/Berlin');assert.match(d.querySelector('.tm-gap').textContent,/^In Berlin ist es (1 Stunde|2 Stunden) früher als in Antalya\.$/);w.close();
 dom=await load('ru/vremya-v-antalii','ta-time');w=dom.window;d=w.document;change(w,'#tm-zone','Europe/Moscow');assert.equal(d.querySelector('.tm-gap').textContent,'В Москве столько же времени, сколько в Анталье.');change(w,'#tm-zone','Asia/Omsk');assert.equal(d.querySelector('.tm-gap').textContent,'В Омске на 3 часа больше, чем в Анталье.');w.close();
 dom=await load('blog/what-is-the-best-time-to-visit-antalya-for-ideal-weather','month-picker');w=dom.window;d=w.document;
 assert.match(d.querySelector('.mp-best').textContent,/^Best for you: October/);d.querySelectorAll('.mp-bar')[0].click();assert.equal(d.querySelector('.mp-out h3').textContent,'January');w.close();
 dom=new JSDOM(fs.readFileSync('_site/blog/is-antalya-expensive-for-tourists-cost-of-travel-explained/index.html','utf8'),{url:'https://travel-antalya.com/blog/x/',runScripts:'outside-only'});w=dom.window;d=w.document;for(const f of ['ta-core','ta-rides','trip-cost'])w.eval(fs.readFileSync(`js/${f}.js`,'utf8'));
 const first=d.querySelector('.tc-total').textContent;assert.match(first,/^€\d/);d.querySelector('[data-by="1"]').click();assert.notEqual(d.querySelector('.tc-total').textContent,first);w.close();
 dom=await load('golf','golf-finder');w=dom.window;d=w.document;change(w,'#gf-h','30');const rows=[...d.querySelectorAll('tr[data-club]')];assert.equal(rows.length,11);assert.equal(d.querySelector('.gf-count').textContent,`${rows.filter(r=>!r.classList.contains('is-out')).length} of 11 clubs take you.`);assert.ok(rows[0].querySelector('.gf-say').textContent==='You can play');w.close();
});
