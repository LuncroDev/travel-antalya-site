'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs');
const {JSDOM}=require('jsdom');
const matter=require('gray-matter');
const {photoGalleryFor,cardPhoto,matchedVenuePhotos,matchedVenuePhoto,photoCaption,opt}=require('../lib/ui');
const pending=require('../docs/import/official-photo-pending.json').venues;
test('all remediated heroes use the documented replacement and say only what they show',()=>{
  for(const key of Object.keys(pending)) {
    const data=matter(fs.readFileSync(pending[key].source_file,'utf8')).data;
    const expected=(key.startsWith('restaurants/') ? matchedVenuePhotos(data) : photoGalleryFor(data)).slice(0,3);
    const doc=new JSDOM(fs.readFileSync('_site/'+key+'/index.html','utf8')).window.document;
    const figures=[...doc.querySelectorAll('.detail-gallery figure')];
    assert.equal(figures.length,expected.length<3?Math.min(expected.length,1):3,key);
    for(let i=0;i<figures.length;i++) {
      const f=figures[i], p=expected[i], img=f.querySelector('img');
      assert.equal(img.getAttribute('src'),opt(p.src,i===0?1280:640),key);
      // Credits and licences are published on /photography/, not under each photo.
      assert.equal(!!p.contextual,false,key);
      assert.equal(f.querySelector('figcaption')?.textContent||'',photoCaption(p)===data.title?'':photoCaption(p),key);
      if(p.preserve_framing){assert.equal(img.style.objectFit,'contain',key);assert.equal(img.style.transform,'none',key);}
      assert.equal(f.querySelectorAll('a[href=""]').length,0,key);
    }
    doc.defaultView.close();
  }
});
test('no pending official photo is embedded anywhere in the generated site',()=>{
  const approved=new Set(require('../lib/photo-rights').registry().approved.filter(p=>!require('../lib/photo-rights').approvalErrors(p).length).map(p=>p.src));
  const rights=require('../lib/photo-rights').registry();
  if(rights.owner_acceptance&&rights.owner_acceptance.status==='accepted')for(const p of rights.owner_accepted||[])approved.add(p.src);
  const sources=new Set(Object.values(pending).flatMap(p=>p.images).filter(src=>!approved.has(src)));
  for(const file of fs.readdirSync('_site',{recursive:true}).filter(f=>f.endsWith('.html'))) {
    const html=fs.readFileSync('_site/'+file,'utf8');
    for(const src of sources)assert.ok(!html.includes(src)&&!html.includes(encodeURIComponent(src)),`${file}: ${src}`);
    assert.ok(!html.includes('Official website</a>'),file);
  }
});
test('venue cards show the venue itself or a drawn panel, and keep property framing',()=>{
  for(const kind of ['hotels','restaurants','golf']) {
    const doc=new JSDOM(fs.readFileSync('_site/'+kind+'/index.html','utf8')).window.document;
    for(const card of doc.querySelectorAll('[data-hotel], [data-venue]')) {
      const slug=card.querySelector('h3 a').getAttribute('href').split('/')[2];
      const data=fs.readdirSync('content/'+kind).filter(f=>f.endsWith('.md')).map(f=>matter(fs.readFileSync(`content/${kind}/${f}`,'utf8')).data).find(p=>p.slug===slug),p=kind==='restaurants' ? matchedVenuePhoto(data) : cardPhoto(data);
      if(kind==='restaurants') {
        assert.equal(card.querySelector('.card-media a').getAttribute('href'),card.querySelector('h3 a').getAttribute('href'),slug);
        assert.equal(card.querySelector('img')?.getAttribute('src') || null,p ? opt(p.src) : null,slug);
      }
      if (!p) { assert.equal(card.querySelector('.card-media img, .row-card-media img'),null,slug); continue; }
      assert.equal(!!p.contextual,false,slug);
      if(p.preserve_framing){assert.equal(card.querySelector('img').style.objectFit,'contain',slug);assert.equal(card.querySelector('img').style.transform,'none',slug);}
    }
    doc.defaultView.close();
  }
});

test('event cards show a documented topic match or no image, never a generic fallback', () => {
  const { eventPhoto } = require('../lib/ui');
  const files = fs.readdirSync('content/events').filter(f => f.endsWith('.md'));
  const events = files.map(f => matter(fs.readFileSync('content/events/' + f, 'utf8')).data);
  assert.equal(eventPhoto({ slug: 'generic', photo_id: 'kaleici-marina' }), null);
  // Category pages list every event, past ones included; /events/ shows what is still to come.
  const pages = fs.readdirSync('_site/events/category').map(c => 'events/category/' + c);
  const read = page => [...new JSDOM(fs.readFileSync('_site/' + page + '/index.html', 'utf8')).window.document.querySelectorAll('article[data-event]')];
  const all = pages.flatMap(read), cards = [...all, ...read('events')];
  assert.equal(all.length, events.length);
  for (const card of cards) {
    const href = card.querySelector('h3 a').getAttribute('href');
    const d = events.find(e => e.slug === href.split('/')[2]) || events.find(e => e.title === card.dataset.title);
    assert.ok(d, href);
    const exact = eventPhoto(d);
    assert.equal(card.querySelector('.card-media a').getAttribute('href'), href);
    assert.equal(card.querySelector('.card-media img')?.getAttribute('src') || null, exact ? opt(exact.src) : null, href);
    // The drawn cover is always there, for events without a photo and for photos that fail to load.
    assert.ok(card.querySelector('.card-media .ev-cover b')?.textContent, href);
  }
  for (const slug of ['cop31-city-events-2026', 'altin-gun-konseri-2026-11-18-muratpasa', 'efkan-sesen-2026-12-08-muratpasa']) {
    const doc = new JSDOM(fs.readFileSync('_site/events/' + slug + '/index.html', 'utf8')).window.document;
    assert.ok(doc.querySelector('.ev-poster img'), slug);
    assert.ok(doc.querySelector('h1')?.textContent, slug);
    doc.defaultView.close();
  }
});

test('an event page shows its own photo above the ticket box, and only a strip goes across the top', () => {
  const { eventPhotos } = require('../lib/ui'), { slugify } = require('../lib/content');
  for (const f of fs.readdirSync('content/events').filter(f => f.endsWith('.md'))) {
    const d = matter(fs.readFileSync('content/events/' + f, 'utf8')).data, { strip, poster, all } = eventPhotos(d);
    const doc = new JSDOM(fs.readFileSync('_site/events/' + (d.slug || slugify(d.title)) + '/index.html', 'utf8')).window.document;
    const side = doc.querySelector('.ev-side'), img = side.querySelector('.ev-poster img'), top = doc.querySelector('.page-hero-media img');
    assert.equal(img?.getAttribute('src') || null, poster ? opt(poster.src, 1280) : null, f);
    assert.equal(top?.getAttribute('src') || null, strip ? opt(strip.src, 1280) : null, f);
    if (strip) assert.ok(strip.width / strip.height >= 2.2, f);
    if (all.length > (strip ? 1 : 0)) assert.ok(poster, f + ': its photo is missing above the ticket box');
    if (img) assert.ok(img.compareDocumentPosition(side.querySelector('.side-card')) & 4, f);   // the photo comes before the box
    // No picture twice on one page.
    const own = [...doc.querySelectorAll('.page-hero-media img, .ev-poster img, .ev-page .editorial-photo img')].map(i => i.getAttribute('src').replace(/-(640|1280|2000)\.webp$/, ''));
    assert.equal(new Set(own).size, own.length, f);
    doc.defaultView.close();
  }

});
