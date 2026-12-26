'use strict';
// Helpers for the destination guides (content/destinations -> /destinations/<slug>/).
const core = require('../js/ta-core');
const { areaFor } = require('./map');
const { slugify, absoluteUrl } = require('./content');
const { cardPhoto } = require('./ui');
const { districtFor } = require('./discovery');
const org = { '@type': 'Organization', name: 'Travel Antalya', url: 'https://travel-antalya.com/' };

// "62 km · 1 h 5 min" between two points of the road graph; '' when we have no road data.
function driveText(to, from) {
  if (!core.NODES[to] || !core.NODES[from] || to === from) return '';
  const l = core.leg(from, to);
  return `${core.kms(l.km)} · ${core.mins(l.min)}`;
}
const hostName = url => new URL(url).hostname.replace(/^www\./, '');
// Attraction pages by slug, cut to full rows of three (two stay two).
const byTitleSlug = (items, slugs) => {
  const list = (slugs || []).map(s => (items || []).find(i => slugify(i.data.title) === s)).filter(Boolean);
  return list.slice(0, list.length < 3 ? list.length : list.length < 6 ? 3 : 6);
};
// Hotels or restaurants in the guide's own areas (ids in lib/map.js), real photos first.
function placeVenues(items, areas, count = 3) {
  const own = (items || []).filter(i => (areas || []).includes(areaFor(i.data).id));
  const score = i => (i.data.sponsored === true ? 4 : 0) + ((cardPhoto(i.data) || {}).contextual === false || (cardPhoto(i.data) || {}).official ? 2 : 0) - areas.indexOf(areaFor(i.data).id) / 10;
  return own.map(i => [i, score(i)]).sort((a, b) => b[1] - a[1]).slice(0, count).map(x => x[0]);
}
// The guide that fits a hotel, restaurant or sight: the resort if there is one, otherwise the district.
const RESORT_AREAS = ['side', 'belek', 'lara', 'kalkan'];
function guideFor(item, guides) {
  const area = areaFor(item).id, slug = RESORT_AREAS.includes(area) ? area : districtFor(item);
  return (guides || []).find(g => g.data.slug === slug) || null;
}
const placeCount = (items, areas) => (items || []).filter(i => (areas || []).includes(areaFor(i.data).id)).length;

// "Compare with" links on each guide.
const NEAR = {
  side: ['belek', 'alanya', 'manavgat', 'lara'], belek: ['side', 'lara', 'kemer', 'serik'], lara: ['konyaalti', 'belek', 'muratpasa', 'aksu'], kalkan: ['kas', 'demre', 'finike'],
  alanya: ['side', 'gazipasa', 'manavgat', 'belek'], kemer: ['konyaalti', 'kumluca', 'belek', 'kas'], kas: ['kalkan', 'demre', 'kemer', 'finike'], muratpasa: ['konyaalti', 'lara', 'kepez', 'dosemealti'],
  konyaalti: ['lara', 'muratpasa', 'kemer'], kepez: ['muratpasa', 'dosemealti', 'konyaalti'], aksu: ['lara', 'serik', 'belek'], dosemealti: ['korkuteli', 'kepez', 'konyaalti'],
  serik: ['belek', 'manavgat', 'aksu'], manavgat: ['side', 'serik', 'ibradi', 'akseki'], gazipasa: ['alanya', 'gundogmus', 'side'], kumluca: ['kemer', 'finike', 'demre'],
  finike: ['demre', 'kumluca', 'elmali', 'kas'], demre: ['kas', 'finike', 'kalkan'], elmali: ['korkuteli', 'finike', 'demre'], korkuteli: ['elmali', 'dosemealti', 'konyaalti'],
  akseki: ['ibradi', 'gundogmus', 'manavgat', 'side'], ibradi: ['akseki', 'manavgat', 'side'], gundogmus: ['alanya', 'akseki', 'gazipasa']
};
const placesNear = (items, slug) => (NEAR[slug] || []).map(s => (items || []).find(i => i.data.slug === s)).filter(Boolean);

function placeSchema(url, d) {
  const crumbs = [['Travel Antalya', 'https://travel-antalya.com/'], ['Destinations', absoluteUrl('/destinations/')], [d.name, url]];
  const node = core.NODES[d.node];
  const place = { '@type': 'TouristDestination', '@id': url + '#place', name: d.name, description: d.seo_description, url, image: absoluteUrl(d.cover), containedInPlace: { '@type': 'AdministrativeArea', name: 'Antalya Province, Türkiye' } };
  if (node && !['termessos', 'city'].includes(d.node)) place.geo = { '@type': 'GeoCoordinates', latitude: node[1], longitude: node[2] };
  if ((d.see || []).length) place.includesAttraction = d.see.map(s => ({ '@type': 'TouristAttraction', url: absoluteUrl(`/things-to-do/${s}/`) }));
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#main', headline: d.title, description: d.seo_description, image: absoluteUrl(d.cover), url, inLanguage: 'en', datePublished: d.date, dateModified: d.last_checked, author: org, publisher: org, about: { '@id': url + '#place' } },
    place,
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: 'en', mainEntity: d.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
  ] };
}
module.exports = { guideFor, hostName, placesNear, driveText, byTitleSlug, placeVenues, placeCount, placeSchema };
