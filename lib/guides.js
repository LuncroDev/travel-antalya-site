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
module.exports = { guideSchema };
