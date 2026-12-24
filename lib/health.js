'use strict';
// Helpers for the /health/ section (data in _data/health.js and _data/healthFacilities.json,
// German and Russian wording in lib/health-i18n/).
const { absoluteUrl } = require('./content');

// What the hospital finder's script needs.
const healthRows = rows => rows.map(h => ({ id: h.id, t: h.name, k: h.kind, l: h.label, w: h.where, e: h.emergency24, i: h.intl, n: h.node, km: h.km || 0, min: h.min || 0, la: h.lat, ln: h.lng, x: h.exact }));

// A photo with its alt text (and label) in the page's language: { id: 'alt' } or { id: ['alt', 'label'] }.
const localPhoto = (photo, texts) => {
  const t = photo && texts && texts[photo.id]; if (!t) return photo;
  const [alt, label] = [].concat(t); return { ...photo, alt, ...(label ? { label } : {}) };
};
const jsonText = value => JSON.stringify(value);

// Puts source addresses into page wording: '{links.fcdo}' -> the address of source `fcdo`.
function fillLinks(value, links) {
  if (typeof value === 'string') return value.replace(/\{links\.(\w+)\}/g, (m, k) => { if (!links[k]) throw new Error('health link ' + k); return links[k].replace(/&/g, '&amp;'); });
  if (Array.isArray(value)) return value.map(v => fillLinks(v, links));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillLinks(v, links)]));
  return value;
}

// Plain text for schema.org answers.
const plain = html => String(html).replace(/<[^>]+>/g, '');
const org = { '@type': 'Organization', name: 'Travel Antalya', url: 'https://travel-antalya.com/' };

function healthSchema(url, { title, description, faq = [], sources = [], checked, article, ui }) {
  const { lang, home, crumb, base } = ui || { lang: 'en', home: { href: '/' }, crumb: 'Health', base: '/health/' };
  const crumbs = [['Travel Antalya', absoluteUrl(home.href)], [crumb, absoluteUrl(base)]];
  if (url !== absoluteUrl(base)) crumbs.push([title, url]);
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': article ? 'Article' : 'WebPage', '@id': url + '#main', [article ? 'headline' : 'name']: title, description, url, inLanguage: lang, dateModified: checked, author: org, publisher: org, citation: sources.map(s => s.url) },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: lang, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) }
  ] };
}
module.exports = { healthRows, healthSchema, localPhoto, jsonText, fillLinks };
