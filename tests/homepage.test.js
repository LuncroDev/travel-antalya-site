const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const photos = require('../_data/editorialPhotos.json');
const homepage = require('../_data/homepage.json');
const page = () => new JSDOM(fs.readFileSync('_site/index.html', 'utf8')).window.document;

test('homepage image cards use known licensed places and matching properties', () => {
  for (const [group, cards] of Object.entries(homepage)) {
    for (const card of cards) {
      const photo = photos.find(item => item.id === card.photo);
      assert.ok(photo?.license_url && photo?.source_url && photo?.author && photo?.alt, card.photo);
      for (const width of [480, 960]) assert.ok(fs.existsSync(`images/home/${photo.id}-${width}.webp`));
      if (group === 'stays') {
        assert.equal(photo.kind, 'property');
        assert.equal(photo.historical, true);
        assert.ok(card.href.includes(photo.property_slug), card.title);
        assert.match(card.place, /Property photo, 20\d\d$/);
      }
    }
  }
});

test('homepage is photo-led: every image is responsive, sized, described and lazy below the fold', () => {
  const doc = page();
  const images = [...doc.querySelectorAll('main img')];
  assert.ok(images.length >= 20, `expected a photo-led homepage, got ${images.length} images`);
  assert.equal(doc.querySelectorAll('main img[fetchpriority="high"]').length, 1);
  for (const img of images) {
    assert.ok(img.alt && Number(img.getAttribute('width')) > 0 && Number(img.getAttribute('height')) > 0, img.src);
    assert.ok(img.getAttribute('loading') === 'lazy' || img.getAttribute('fetchpriority') === 'high', img.src);
    if (img.getAttribute('src').startsWith('/.netlify/images')) continue;
    assert.ok(fs.existsSync('.' + img.getAttribute('src')), img.getAttribute('src'));
    for (const part of (img.getAttribute('srcset') || '').split(',').filter(Boolean)) assert.ok(fs.existsSync('.' + part.trim().split(' ')[0]), part);
  }
  for (const section of doc.querySelectorAll('main section[aria-labelledby]')) assert.ok(doc.getElementById(section.getAttribute('aria-labelledby')));
});

const ownerPhotoCredits = (() => {
  const matter = require('gray-matter'); const out = new Set();
  for (const dir of fs.readdirSync('content')) {
    if (!fs.statSync(`content/${dir}`).isDirectory()) continue;
    for (const f of fs.readdirSync(`content/${dir}`).filter(n => n.endsWith('.md'))) {
      for (const p of matter(fs.readFileSync(`content/${dir}/${f}`, 'utf8')).data.photos_official || []) if (p && p.credit) out.add(p.credit);
    }
  }
  return [...out];
})();
test('photo credits live on the credits page, not on the images', () => {
  const doc = page();
  assert.equal(doc.querySelectorAll('main details.credit').length, 0);
  assert.ok([...doc.querySelectorAll('footer a')].some(a => a.getAttribute('href') === '/photography/'));
  assert.ok(fs.existsSync('_site/photography/index.html'));
});

test('a hotel card never shows a photo of somewhere else', () => {
  const hotels = new JSDOM(fs.readFileSync('_site/hotels/index.html', 'utf8')).window.document;
  for (const card of hotels.querySelectorAll('[data-hotel]')) {
    const slug = card.querySelector('h3 a').getAttribute('href').split('/')[2];
    const img = card.querySelector('img'); if (!img) continue; // drawn panel
    if (img.getAttribute('src').startsWith('/.netlify/images')) continue; // official website photo
    if (img.getAttribute('src').includes(`/venue-${slug}-`)) continue; // self-hosted official website photo
    const own = photos.some(p => p.kind === 'property' && (p.property_slug === slug || (p.property_slugs || []).includes(slug)) && img.getAttribute('src').includes(p.src.split('/').pop().replace(/\.[a-z]+$/, '')));
    assert.ok(own, `photo of another place on ${slug}`);
  }
});

// Owner's rule (30 December 2026): no page says "example photo", "area photo", "archive photo" or anything like it.
test('no page talks about its own pictures', () => {
  const words = /example photo|area photo|surrounding area — not|archiv(?:e|al) (?:photo|image|view|band|artist|location|reference|match)|property archive|stock photo|illustrative (?:photo|image|archive)|AI-generated|not the venue|photo, not |photo coming soon|venue photo|promo photo|photo from (?:another|a previous|this)|About the photo|· Photo: |Beispielfoto|Symbol(?:foto|bild)|Archiv(?:foto|bild)|Foto der Umgebung|Пример, не|Фото окрестностей|архивн\S* (?:фото|снимок)|\bour (?:cover |real |own |main )?(?:photo|photograph|picture|gallery)\b|(?:photo|photograph|picture|image)s? (?:on|with|in|above|below|at the top of) this (?:page|guide|article)|the photographs? here|licen[sc]ed (?:real )?(?:photo|image|picture)|real photograph|vibe tiles|does the photo show/i;
  // "Hadrian's Gate, February 2022": when a picture was taken is a remark about the picture too.
  const dated = /(?:,| in| ?\() ?(?:\d{1,2} )?(?:(?:January|February|March|April|May|June|July|August|September|October|November|December) )?(?:19|20)\d\d\)?\.?$/;
  const pages = fs.readdirSync('_site', { recursive: true }).filter(f => f.endsWith('.html') && !f.startsWith('admin/'));
  assert.ok(pages.length > 900);
  for (const f of pages) {
    const html = fs.readFileSync('_site/' + f, 'utf8').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, ' ');
    const seen = [...html.matchAll(/\salt="([^"]*)"/g)].map(m => m[1]).join(' | ') + ' | ' + html.replace(/<[^>]+>/g, ' ');
    const hit = seen.match(words); assert.equal(hit && seen.slice(Math.max(0, hit.index - 60), hit.index + 90), null, f);
    for (const [, text] of [...html.matchAll(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/g), ...html.matchAll(/\salt="([^"]*)"/g)]) {
      assert.doesNotMatch(text.replace(/<[^>]+>/g, '').trim(), dated, f);
    }
  }
});

test('a picture at the top of a page does not repeat the name of the place', () => {
  for (const dir of ['hotels', 'restaurants', 'golf']) for (const slug of fs.readdirSync('_site/' + dir)) {
    const file = `_site/${dir}/${slug}/index.html`; if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8'); const plain = t => t.replace(/<[^>]+>/g, '').trim();
    const name = plain((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');
    for (const [, text] of html.matchAll(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/g)) assert.notEqual(plain(text), name, file);
  }
});

test('a hotel with current photos of its own shows only those', () => {
  const matter = require('gray-matter');
  const { photoGalleryFor, officialPhotos } = require('../lib/ui');
  for (const file of fs.readdirSync('content/hotels').filter(f => f.endsWith('.md'))) {
    const { data } = matter(fs.readFileSync('content/hotels/' + file, 'utf8'));
    if (officialPhotos(data).length) assert.ok(photoGalleryFor(data, photos).every(p => p.official), file);
  }
});

test('homepage keeps working search, one h1 and the six interest links', () => {
  const doc = page();
  assert.equal(doc.body.className.trim(), 'home-page');
  assert.equal(doc.querySelector('form[role="search"]').getAttribute('action'), '/search/');
  assert.equal(doc.querySelector('form[role="search"] input').getAttribute('name'), 'q');
  assert.equal(doc.querySelectorAll('nav.quick-nav a').length, 6);
  assert.equal(doc.querySelectorAll('h1').length, 1);
  for (const icon of doc.querySelectorAll('svg.i')) assert.equal(icon.getAttribute('aria-hidden'), 'true');
  assert.ok(doc.querySelector('link[href^="/css/site.css"]'));
  assert.ok(doc.querySelector('.site-footer img[src="/images/logo-white-520.webp"]'), 'footer logo is the white version');
});

test('homepage restaurant thumbnails depict and link to their own venue', () => {
  const matter = require('gray-matter');
  const { matchedVenuePhoto, opt } = require('../lib/ui');
  const doc = page();
  const cards = [...doc.querySelectorAll('main section[aria-labelledby="eat-title"] article.card')];
  const restaurants = fs.readdirSync('content/restaurants').filter(f => f.endsWith('.md')).map(f => (
    matter(fs.readFileSync('content/restaurants/' + f, 'utf8')).data
  ));
  assert.equal(cards.length, 4);
  assert.equal(matchedVenuePhoto({ slug: 'unrelated', photo_id: 'kaleici-marina', photo_exact: true }, photos), null);
  assert.equal(matchedVenuePhoto({ slug: 'another-venue', cover: '/images/photos/antalya-beach-drone.jpg' }, photos), null);
  for (const card of cards) {
    const href = card.querySelector('h3 a').getAttribute('href');
    assert.equal(card.querySelector('.card-media a').getAttribute('href'), href);
    const slug = href.split('/')[2];
    const venue = restaurants.find(r => r.slug === slug);
    assert.ok(venue, slug);
    const exact = matchedVenuePhoto(venue, photos);
    assert.equal(card.querySelector('img')?.getAttribute('src') || null, exact ? opt(exact.src) : null, slug);
  }
  const hotelOnly = restaurants.find(r => r.slug === '4-kose-restaurant-konyaalti');
  assert.equal(matchedVenuePhoto(hotelOnly, photos), null);
});
