'use strict';
// Helpers for the tours section. The tours themselves are in _data/tours.js.
const { cardPhoto } = require('./ui');
const { slugify, absoluteUrl } = require('./content');
const { todayInAntalya } = require('./events');

// A card shows the place, never a company's boat or car. 'place:oluk-bridge' takes the photo of that sight's own page.
function tourPhoto(id, photos, things = []) {
  if (!id) return null;
  if (!id.startsWith('place:')) return photos.find(p => p.id === id) || null;
  const thing = things.find(t => slugify(t.data.title) === id.slice(6));
  return thing ? cardPhoto(thing.data, photos) : null;
}
const postBySlug = (posts, slug) => (posts || []).find(p => p.data.slug === slug) || null;

// Tour cards that go with an article, for the box beside it: the cards that send readers to that article.
function toursForPost(tours, slug, max = 4) {
  return tours.kinds.flatMap(k => k.cards.filter(c => c.read === slug).map(c => ({ title: c.title, icon: k.icon, href: `/tours/${k.slug}/#${c.id}` }))).slice(0, max);
}
// The same for a sight's page (`places` in _data/tours.js: slug of the sight -> 'kind#card').
function tourForPlace(tours, slug) {
  const [kind, id] = (tours.places[slug] || '').split('#');
  const k = tours.kinds.find(x => x.slug === kind), c = k && k.cards.find(x => x.id === id);
  return c ? { title: c.title, href: `/tours/${k.slug}/#${c.id}` } : null;
}
// The "runs this winter" strip shows from November to March only.
const isTourWinter = (_, today = todayInAntalya()) => [11, 12, 1, 2, 3].includes(Number(String(today).slice(5, 7)));

function tourSchema(url, kind) {
  const crumbs = [['Travel Antalya', '/'], ['Tours', '/tours/'], [kind.label, `/tours/${kind.slug}/`]];
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': url + '#page', name: kind.h1, description: kind.seo_description, url, inLanguage: 'en', dateModified: kind.checked,
      mainEntity: { '@type': 'ItemList', itemListElement: kind.cards.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.title, url: `${url}#${c.id}` })) } },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluteUrl(href) })) }
  ] };
}
module.exports = { tourPhoto, postBySlug, toursForPost, tourForPlace, isTourWinter, tourSchema };
