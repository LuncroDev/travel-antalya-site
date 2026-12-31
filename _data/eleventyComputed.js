const { absoluteUrl, publicUrl, slugify } = require('../lib/content');
const { eventStatus, eventDate, todayInAntalya } = require('../lib/events');
const { healthSchema } = require('../lib/health');
const { guideSchema, weatherSchema, hubSchema } = require('../lib/guides');
const { placeSchema } = require('../lib/places');
const { eventSchema } = require('../lib/event-list');
const { tourSchema } = require('../lib/tours');
const { eventPhoto, cardPhoto, isRemote, opt } = require('../lib/ui');
const { statSync } = require('node:fs'), { join } = require('node:path');
// Practical guide shown on this page (front matter `guide_page`, text in _data/guides.js).
const guide = data => data.guide_page && data.guides[data.guide_page];
const entity = data => data.wp || data.dg || data.hotel || data.event || data.thing || data.restaurant || data.r || data.golf || data.post;
// The picture shown when a page is shared (WhatsApp, Facebook, X): the page's own photo when it has one. JPEG first,
// because some apps skip WebP, but not a heavy one: WhatsApp drops large pictures.
const shared = new Map();
function sharePhoto(item) {
  const p = item && (item.start_date ? eventPhoto(item) : cardPhoto(item));
  if (!p || p.contextual || isRemote(p.src)) return '';
  if (!shared.has(p.src)) { let size = Infinity; try { size = statSync(join(__dirname, '..', p.src)).size; } catch { /* the WebP copy will do */ } shared.set(p.src, /\.jpe?g$/i.test(p.src) && size < 600000 ? p.src : opt(p.src, 1280)); }
  return shared.get(p.src);
}
const kindOf = data => data.hotel ? 'hotels' : (data.restaurant || data.r) ? 'restaurants' : data.golf ? 'golf' : data.thing ? 'things-to-do' : data.event ? 'events' : data.post ? 'blog' : '';
const SECTION = { hotels: ['Places to stay', '/hotels/'], restaurants: ['Eat & drink', '/restaurants/'], golf: ['Golf', '/golf/'], 'things-to-do': ['Things to do', '/things-to-do/'], events: ['Events', '/events/'], blog: ['Blog', '/blog/'] };
// First part of a neighbourhood such as "Konyaaltı / Four Hills Hotel" or "Kadriye / Üçkum Tepesi".
const area = item => String(item.neighborhood || '').split('/')[0].trim();
const mentions = (text, part) => part && String(text).toLocaleLowerCase('tr').includes(part.toLocaleLowerCase('tr'));
const isoDay = value => value instanceof Date ? value.toISOString().slice(0, 10) : (String(value || '').match(/^\d{4}-\d{2}-\d{2}/) || [''])[0];

// "Cornelia Pro-Am Golf Tournament in Belek, 27 Mar – 3 Apr 2027": the longest version that Google shows in full (60 characters).
function eventTitle(item, where) {
  const from = eventDate(item.start_date), to = eventDate(item.end_date) || from, say = (day, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(new Date(day + 'T12:00:00Z'));
  const full = { day: 'numeric', month: 'short', year: 'numeric' }, sameYear = from.slice(0, 4) === to.slice(0, 4), sameMonth = from.slice(0, 7) === to.slice(0, 7);
  const when = from === to ? say(from, full) : `${say(from, sameMonth ? { day: 'numeric' } : sameYear ? { day: 'numeric', month: 'short' } : full)}${sameMonth ? '–' : ' – '}${say(to, full)}`;
  const name = item.title.replace(new RegExp(`\\s+${to.slice(0, 4)}$`), ''), bare = name.replace(/\s*\([^)]*\)/g, '').trim(), place = where && !mentions(item.title, where) ? ` in ${where}` : '';
  const date = (item.cancelled === true ? 'Cancelled: ' : item.status_uncertain === true ? 'Listed date: ' : '') + when, all = [`${name}${place}, ${date}`, `${name}, ${date}`, `${bare}${place}, ${date}`, `${bare}, ${date}`];
  return all.find(x => x.length <= 60) || all[3];
}
// Short event summaries get one more useful sentence for Google.
const fuller = (data, text) => (data.event && text && text.length < 110 ? `${text.replace(/[.\s]*$/, '.')} Checked date, venue${text.length < 92 ? ', tickets and practical tips for visitors.' : ' and tickets.'}` : text);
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
  if (kind === 'events' && eventStatus(item) !== 'awaiting') return eventTitle(item, where);
  return t;
}

const LOCAL_SECTION = { de: ['Sehenswürdigkeiten', '/de/things-to-do/'], ru: ['Достопримечательности', '/ru/things-to-do/'] };
// hp: one health guide (any language). hl: the German or Russian health front page or hospital finder.
const localeOf = data => data.wm?.lang || data.ip?.lang || data.wp?.data.lang || data.thing?.data.lang || data.hp?.lang || data.hl?.lang || data.tp?.lang || data.lang || 'en';

// Search title and description of each event category page.
const CATEGORY = {
  Concerts: ['Concerts in Antalya 2027: Dates, Venues & Tickets', 'Upcoming concerts in Antalya with checked dates, start times, venues and ticket links, from Turkish pop and rock to symphonic shows.'],
  'Ballet & music': ['Ballet & Classical Concerts in Antalya 2027: Dates', 'Ballet, chamber music and symphony concerts in Antalya: upcoming dates, halls and ticket links. You need no Turkish for any of them.'],
  Theatre: ['Theatre in Antalya 2027: Plays, Dates & Venues', 'Plays coming to Antalya and Alanya, with checked dates, venues and ticket links. Almost all of them are in Turkish.'],
  Comedy: ['Stand-Up Comedy in Antalya 2027: Dates & Venues', 'Stand-up nights and comedy shows in Antalya with checked dates, venues and ticket links. Shows are in Turkish.'],
  Family: ['Family Shows in Antalya 2027: Circus & Musicals', 'Circus, musicals and children’s theatre in Antalya: checked dates, start times, venues and ticket links, with notes on which shows need no Turkish.'],
  Sports: ['Sports Events in Antalya 2027: Marathon & Golf', 'The Runtalya marathon, golf tournaments in Belek and other sports events around Antalya, with checked dates and entry rules.'],
  Festivals: ['Festivals in Antalya 2027: Dates & Programme', 'Festivals in Antalya through the year: opera at Aspendos, the old town festival and the piano festival, with the dates we could confirm.'],
  Culture: ['Cultural Events in Antalya 2027: Film, Books & Stage', 'Film festival, book fair and stage events in Antalya with checked dates, venues, ticket prices where published and links to the organisers.'],
  Nightlife: ['Nightlife Events in Antalya: Parties & Galas', 'Parties, New Year galas and club nights in Antalya, Lara and Belek with checked dates, venues, prices where published and booking links.'],
  'Trade fairs': ['Trade Fairs in Antalya 2027: ANFAŞ Expo Dates', 'Trade fairs at ANFAŞ Expo Center in Antalya: dates, opening hours, how to get there and who can get in, because many fairs are for the trade only.'],
  Conferences: ['Conferences in Antalya: Dates & Venues', 'International conferences in Antalya: dates, venues and what they change for travellers, from busy hotels to closed roads and extra security checks.']
};
// Scripts for a tool inside an article (front matter `tool`).
const POST_TOOLS = { month: ['month-picker'], cost: ['ta-core', 'ta-rides', 'trip-cost'] };
module.exports = {
  tools_js: data => data.tools_js || POST_TOOLS[data.post?.data?.tool],
  // Language of the page ('en', 'de' or 'ru') and the English URL it translates.
  locale: localeOf,
  altKey: data => data.wm?.translationOf || data.wp?.data.translationOf || data.thing?.data.translationOf || data.hp?.translationOf || data.hl?.translationOf || data.tp?.translationOf || data.translationOf || publicUrl(data.page.url),
  pageTitle: data => data.wm?.seo_title || data.ip?.seo_title || entity(data)?.data.seo_title || data.hp?.seo_title || data.hl?.seo_title || data.tp?.title || data.tk?.seo_title || guide(data)?.seo_title || listingTitle(data) || entity(data)?.data.title || data.cat?.name && (CATEGORY[data.cat.name]?.[0] || `${data.cat.name} events in Antalya`) || data.pageTitle || 'Travel Antalya',
  pageDescription: data => data.wm?.seo_description || data.ip?.seo_description || entity(data)?.data.seo_description || data.hp?.seo_description || data.hl?.seo_description || data.tp?.description || data.tk?.seo_description || guide(data)?.seo_description || fuller(data, entity(data)?.data.excerpt) || data.cat?.name && (CATEGORY[data.cat.name]?.[1] || `${data.cat.name} in Antalya: upcoming dates with checked venues and ticket links, and past editions.`) || data.pageDescription || 'An independent guide to Antalya and its coast.',
  pageUrl: data => publicUrl(data.page.url),
  ogImage: data => absoluteUrl(((data.wm || data.ip) && `/images/editorial/${(data.wm || data.ip).photo}.jpg`) || entity(data)?.data.cover || sharePhoto(entity(data)?.data) || data.cat?.events?.[0]?.data.cover || ((data.hp || data.hl || data.tk) && `/images/editorial/${(data.hp || data.hl || data.tk).photo}.jpg`) || data.ogImage),
  // Last time the page's facts were checked; used for the sitemap's <lastmod>.
  lastModified: data => { const item = entity(data)?.data; return item ? (isoDay(item.last_checked) || isoDay(item.date)) : (data.wm?.checked || data.ip?.checked || data.hp?.checked || data.hl?.checked || data.tp?.checked || data.tk?.checked || data.tours_checked || guide(data)?.checked || (data.hub_faq && data[data.hub_faq].checked) || data.health_checked || ''); },
  // Thin venue pages and finished one-off events stay out of Google (and get no ads)
  // until they are expanded; see scripts/thin-pages.js.
  noindex: data => {
    if (data.noindex) return true;
    const item = entity(data)?.data; if (!item) return false;
    if (item.lang) return false; // translated pages are only made from expanded English pages
    const kind = kindOf(data);
    if (kind === 'events') return (eventStatus(item) === 'archive' || (item.cancelled === true && eventDate(item.start_date) < todayInAntalya())) && /\d{4}-\d{2}-\d{2}/.test(String(item.slug || ''));
    const slug = item.slug || slugify(item.title);
    return Boolean((data.thinPages || {})[`${kind}/${slug}`]);
  },
  resolvedSchema: data => {
    const item = entity(data)?.data;
    if (guide(data)) return guideSchema(guide(data));
    if (data.wm || data.ip) { const d = data.wm || data.ip; return weatherSchema(absoluteUrl(publicUrl(data.page.url)), { ...d, cover: `/images/editorial/${d.photo}.jpg`, date: d.checked, last_checked: d.checked, faq: d.faq.map(([q, a]) => ({ q, a })) }, d.lang); }
    if (data.hp) return healthSchema(absoluteUrl(publicUrl(data.page.url)), { ...data.hp, description: data.hp.seo_description, article: true });
    if (data.hl) return healthSchema(absoluteUrl(publicUrl(data.page.url)), { ...data.hl, title: data.hl.seo_title, description: data.hl.seo_description });
    if (data.health_page) return healthSchema(absoluteUrl(publicUrl(data.page.url)), { ...data.health[data.health_page], title: data.pageTitle, description: data.pageDescription });
    if (data.tp) return hubSchema(absoluteUrl(publicUrl(data.page.url)), { name: data.tp.h1, description: data.tp.description, hub: data.tp, lang: data.tp.lang });
    if (data.tk) return tourSchema(absoluteUrl(publicUrl(data.page.url)), data.tk);
    if (data.hub_faq) { const hub = data[data.hub_faq]; return hubSchema(absoluteUrl(publicUrl(data.page.url)), { name: data.hub_name || data.pageTitle, description: data.pageDescription, hub, items: (hub.clubs || []).map(c => [c.name, `/golf/${c.slug}/`]) }); }
    if (!item) return data.schema ? JSON.parse(JSON.stringify(data.schema)) : null;
    if (data.dg) return placeSchema(absoluteUrl(publicUrl(data.page.url)), item);
    if (data.wp) return weatherSchema(absoluteUrl(publicUrl(data.page.url)), item, localeOf(data));
    // Events: only checked dates that are still to come (lib/event-list.js).
    if (data.event) {
      const url = absoluteUrl(publicUrl(data.page.url)), main = eventSchema(item, url, eventPhoto(item, data.editorialPhotos));
      const crumbs = [['Travel Antalya', 'https://travel-antalya.com/'], ['Events', absoluteUrl('/events/')], [item.title, url]];
      return { '@context': 'https://schema.org', '@graph': [...(main ? [main] : []), { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, x], i) => ({ '@type': 'ListItem', position: i + 1, name, item: x })) }] };
    }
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
    if (data.post) schema.inLanguage = lang; // schema.org knows inLanguage for articles, not for hotels, restaurants and sights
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
