'use strict';
// Search data for the practical guides in _data/guides.js.
const { absoluteUrl } = require('./content');
const plain = html => String(html).replace(/<[^>]+>/g, '');
const org = { '@type': 'Organization', name: 'Travel Antalya', url: 'https://travel-antalya.com/' };
const PLAN = ['Plan your trip', '/plan-your-trip/'];

function guideSchema(g) {
  const url = absoluteUrl(g.url), crumbs = [['Travel Antalya', 'https://travel-antalya.com/'], [PLAN[0], absoluteUrl(PLAN[1])], [g.title, url]];
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#main', headline: g.title, description: g.seo_description, url, inLanguage: 'en', dateModified: g.checked, author: org, publisher: org, citation: g.sources.map(s => s.url) },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: 'en', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) }
  ] };
}
// Weather by resort (weather-place.njk).
function weatherSchema(url, d, lang) {
  const home = ['Travel Antalya', lang === 'en' ? 'https://travel-antalya.com/' : `https://travel-antalya.com/${lang}/`];
  const hub = { de: ['Wetter Antalya', absoluteUrl('/de/wetter-antalya/')], ru: ['Погода в Анталии', absoluteUrl('/ru/pogoda-v-antalii/')], en: ['Antalya weather', absoluteUrl('/blog/antalya-weather-by-months-what-to-expect-before-you-visit/')] }[lang];
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#main', headline: d.title, description: d.seo_description, image: absoluteUrl(d.cover), url, inLanguage: lang, datePublished: d.date, dateModified: d.last_checked, author: org, publisher: org, citation: d.source_urls },
    { '@type': 'BreadcrumbList', itemListElement: [home, ...(d.noHub ? [] : [hub]), [d.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: lang, mainEntity: d.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
  ] };
}
// Section front pages with their own FAQ (front matter `hub_faq` names the data file).
function hubSchema(url, { name, description, hub, items = [], lang = 'en' }) {
  const crumbs = [['Travel Antalya', lang === 'en' ? 'https://travel-antalya.com/' : `https://travel-antalya.com/${lang}/`], [name, url]];
  const graph = [
    { '@type': 'CollectionPage', '@id': url + '#main', name, description, url, inLanguage: lang, dateModified: hub.checked, publisher: org },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) },
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: lang, mainEntity: hub.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) }
  ];
  if (items.length) graph.push({ '@type': 'ItemList', '@id': url + '#list', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: absoluteUrl(u) })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}
module.exports = { guideSchema, weatherSchema, hubSchema };
