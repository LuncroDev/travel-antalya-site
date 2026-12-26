const { absoluteUrl, publicUrl, slugify } = require('../lib/content');
const { eventStatus, eventDateLabel } = require('../lib/events');
const { healthSchema } = require('../lib/health');
const { guideSchema, weatherSchema } = require('../lib/guides');
const { placeSchema } = require('../lib/places');
// Practical guide shown on this page (front matter `guide_page`, text in _data/guides.js).
const guide = data => data.guide_page && data.guides[data.guide_page];
const entity = data => data.wp || data.dg || data.hotel || data.event || data.thing || data.restaurant || data.r || data.golf || data.post;
const kindOf = data => data.hotel ? 'hotels' : (data.restaurant || data.r) ? 'restaurants' : data.golf ? 'golf' : data.thing ? 'things-to-do' : data.event ? 'events' : data.post ? 'blog' : '';
const SECTION = { hotels: ['Places to stay', '/hotels/'], restaurants: ['Eat & drink', '/restaurants/'], golf: ['Golf', '/golf/'], 'things-to-do': ['Things to do', '/things-to-do/'], events: ['Events', '/events/'], blog: ['Blog', '/blog/'] };
// First part of a neighbourhood such as "Konyaaltı / Four Hills Hotel" or "Kadriye / Üçkum Tepesi".
const area = item => String(item.neighborhood || '').split('/')[0].trim();
const mentions = (text, part) => part && String(text).toLocaleLowerCase('tr').includes(part.toLocaleLowerCase('tr'));
const isoDay = value => value instanceof Date ? value.toISOString().slice(0, 10) : (String(value || '').match(/^\d{4}-\d{2}-\d{2}/) || [''])[0];

// Search titles for listings that have no hand-written seo_title.
function listingTitle(data) {
  const item = entity(data)?.data; if (!item) return '';
  const where = area(item); const kind = kindOf(data); const t = item.title;
  const place = where && !mentions(t, where) ? `, ${where}` : (mentions(t, 'antalya') ? '' : ', Antalya');
  if (kind === 'hotels') return `${t}${place}: Hotel Guide`;
  if (kind === 'restaurants' && item.kind === 'bar') return `${t}${place}: Bar Guide`;
  if (kind === 'restaurants') return /restaurant|restoran|lokanta/i.test(t) ? `${t}${place}` : `${t}${place}: Restaurant Guide`;
  if (kind === 'golf') return `${t}${place}: Golf Guide`;
  if (kind === 'things-to-do') return `${t}${mentions(t, 'antalya') ? '' : ', Antalya'}: Visitor Guide`;
  if (kind === 'events' && eventStatus(item) !== 'awaiting') return `${t}${where && !mentions(t, where) ? ` in ${where}` : ''}, ${eventDateLabel(item)}`;
  return t;
}

const LOCAL_SECTION = { de: ['Sehenswürdigkeiten', '/de/things-to-do/'], ru: ['Достопримечательности', '/ru/things-to-do/'] };
// hp: one health guide (any language). hl: the German or Russian health front page or hospital finder.
const localeOf = data => data.wp?.data.lang || data.thing?.data.lang || data.hp?.lang || data.hl?.lang || data.lang || 'en';

module.exports = {
  // Language of the page ('en', 'de' or 'ru') and the English URL it translates.
  locale: localeOf,
  altKey: data => data.wp?.data.translationOf || data.thing?.data.translationOf || data.hp?.translationOf || data.hl?.translationOf || data.translationOf || publicUrl(data.page.url),
  pageTitle: data => entity(data)?.data.seo_title || data.hp?.seo_title || data.hl?.seo_title || guide(data)?.seo_title || listingTitle(data) || entity(data)?.data.title || data.cat?.name && `${data.cat.name} events in Antalya` || data.pageTitle || 'Travel Antalya',
  pageDescription: data => entity(data)?.data.seo_description || data.hp?.seo_description || data.hl?.seo_description || guide(data)?.seo_description || entity(data)?.data.excerpt || data.cat?.name && `Explore sourced ${data.cat.name.toLowerCase()} listings, upcoming dates and past editions in Antalya.` || data.pageDescription || 'An independent guide to Antalya and its coast.',
  pageUrl: data => publicUrl(data.page.url),
  ogImage: data => absoluteUrl(entity(data)?.data.cover || data.cat?.events?.[0]?.data.cover || ((data.hp || data.hl) && `/images/editorial/${(data.hp || data.hl).photo}.jpg`) || data.ogImage),
  // Last time the page's facts were checked; used for the sitemap's <lastmod>.
  lastModified: data => { const item = entity(data)?.data; return item ? (isoDay(item.last_checked) || isoDay(item.date)) : (data.hp?.checked || data.hl?.checked || guide(data)?.checked || data.health_checked || ''); },
  // Thin venue pages and finished one-off events stay out of Google (and get no ads)
  // until they are expanded; see scripts/thin-pages.js.
  noindex: data => {
    if (data.noindex) return true;
    const item = entity(data)?.data; if (!item) return false;
    if (item.lang) return false; // translated pages are only made from expanded English pages
    const kind = kindOf(data);
    if (kind === 'events') return eventStatus(item) === 'archive' && /\d{4}-\d{2}-\d{2}/.test(String(item.slug || ''));
    const slug = item.slug || slugify(item.title);
    return Boolean((data.thinPages || {})[`${kind}/${slug}`]);
  },
  resolvedSchema: data => {
    const item = entity(data)?.data;
    if (guide(data)) return guideSchema(guide(data));
    if (data.hp) return healthSchema(absoluteUrl(publicUrl(data.page.url)), { ...data.hp, description: data.hp.seo_description, article: true });
    if (data.hl) return healthSchema(absoluteUrl(publicUrl(data.page.url)), { ...data.hl, title: data.hl.seo_title, description: data.hl.seo_description });
    if (data.health_page) return healthSchema(absoluteUrl(publicUrl(data.page.url)), { ...data.health[data.health_page], title: data.pageTitle, description: data.pageDescription });
    if (!item) return data.schema ? JSON.parse(JSON.stringify(data.schema)) : null;
    if (data.dg) return placeSchema(absoluteUrl(publicUrl(data.page.url)), item);
    if (data.wp) return weatherSchema(absoluteUrl(publicUrl(data.page.url)), item, localeOf(data));
    // Omit Event rich results until time, admission and structured venue fields are fully maintained.
    if (data.event) return null;
    const url = absoluteUrl(publicUrl(data.page.url));
    const schema = { '@type': data.hotel ? 'Hotel' : (data.restaurant || data.r) ? ((data.restaurant || data.r).data.kind === 'bar' ? 'BarOrPub' : 'Restaurant') : data.golf ? 'GolfCourse' : data.thing ? 'TouristAttraction' : 'BlogPosting', '@id': url + '#main', name: item.title, description: item.excerpt, url };
    if (item.cover) schema.image = absoluteUrl(item.cover);
    if (!data.post) {
      schema.address = { '@type': 'PostalAddress', addressRegion: 'Antalya', addressCountry: 'TR' };
      if (area(item)) schema.address.addressLocality = area(item);
      if (typeof item.map_lat === 'number' && typeof item.map_lng === 'number') schema.geo = { '@type': 'GeoCoordinates', latitude: item.map_lat, longitude: item.map_lng };
      if (item.official_url) schema.sameAs = item.official_url;
    }
    if (data.post) {
      schema.headline = item.title; schema.datePublished = item.date;
      if (isoDay(item.last_checked)) schema.dateModified = isoDay(item.last_checked);
      schema.author = { '@type': 'Organization', name: 'Travel Antalya', url: 'https://travel-antalya.com/' };
      schema.publisher = { '@type': 'Organization', name: 'Travel Antalya', logo: { '@type': 'ImageObject', url: 'https://travel-antalya.com/images/logo-520.webp' } };
      schema.mainEntityOfPage = url;
    }
    const lang = localeOf(data);
    schema.inLanguage = lang;
    const [sectionName, sectionUrl] = (lang !== 'en' && data.thing ? LOCAL_SECTION[lang] : SECTION[kindOf(data)]) || [];
    const crumbs = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Travel Antalya', item: lang === 'en' ? 'https://travel-antalya.com/' : `https://travel-antalya.com/${lang}/` }] };
    if (sectionName) crumbs.itemListElement.push({ '@type': 'ListItem', position: 2, name: sectionName, item: absoluteUrl(sectionUrl) });
    crumbs.itemListElement.push({ '@type': 'ListItem', position: crumbs.itemListElement.length + 1, name: item.title, item: url });
    const graph = [schema, crumbs];
    // A page's own FAQ (front matter `faq`, shown in the body under the same words) becomes FAQPage.
    if (Array.isArray(item.faq) && item.faq.length) {
      graph.push({ '@type': 'FAQPage', '@id': url + '#faq', inLanguage: lang, mainEntity: item.faq.filter(f => f && f.q && f.a).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }
};
