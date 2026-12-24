'use strict';
// Helpers for the /health/ section (data in _data/health.js and _data/healthFacilities.json).
const { absoluteUrl } = require('./content');

// What the hospital finder's script needs.
const healthRows = rows => rows.map(h => ({ id: h.id, t: h.name, k: h.kind, l: h.label, w: h.where, e: h.emergency24, i: h.intl, n: h.node, km: h.km || 0, min: h.min || 0, la: h.lat, ln: h.lng, x: h.exact }));

// Plain text for schema.org answers.
const plain = html => String(html).replace(/<[^>]+>/g, '');
const org = { '@type': 'Organization', name: 'Travel Antalya', url: 'https://travel-antalya.com/' };
const SECTION = ['Health', '/health/'];

function healthSchema(url, { title, description, faq = [], sources = [], checked, article }) {
  const crumbs = [['Travel Antalya', 'https://travel-antalya.com/'], [SECTION[0], absoluteUrl(SECTION[1])]];
  if (url !== absoluteUrl(SECTION[1])) crumbs.push([title, url]);
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': article ? 'Article' : 'WebPage', '@id': url + '#main', [article ? 'headline' : 'name']: title, description, url, inLanguage: 'en', dateModified: checked, author: org, publisher: org, citation: sources.map(s => s.url) },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: 'en', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) }
  ] };
}
module.exports = { healthRows, healthSchema };
