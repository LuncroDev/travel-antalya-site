'use strict';
// Presentation helpers for the 2026 redesign: optimized images, card photos
// and small text utilities. Keep this file free of content decisions.
const fs = require('node:fs');
const path = require('node:path');
const { photoGallery, districtFor } = require('./discovery');

const ROOT = path.resolve(__dirname, '..');
const OPT_WIDTHS = [640, 1280, 2000];

function optName(src) {
  if (!src || typeof src !== 'string' || !src.startsWith('/images/')) return null;
  return path.basename(src).replace(/\.[a-z0-9]+$/i, '');
}

// Return the optimized WebP for a site image, or the original when none exists.
// Remote photos (official hotel/restaurant sites) go through Netlify Image CDN,
// which resizes, converts to WebP/AVIF and caches them at the edge.
const isRemote = src => typeof src === 'string' && /^https:\/\//.test(src);
const cdn = (src, w) => `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}&q=80`;

function opt(src, width = 640) {
  if (isRemote(src)) return cdn(src, width);
  const name = optName(src);
  if (!name) return src;
  const candidate = `/images/opt/${name}-${width}.webp`;
  return fs.existsSync(path.join(ROOT, candidate)) ? candidate : src;
}

// Real pixel size of an optimized copy, read from the WebP header, so the browser is never told a
// photo is sharper than it is.
const sizes = new Map();
function webpSize(file) {
  if (sizes.has(file)) return sizes.get(file);
  let size = null;
  try {
    const fd = fs.openSync(path.join(ROOT, file), 'r'), b = Buffer.alloc(30);
    fs.readSync(fd, b, 0, 30, 0); fs.closeSync(fd);
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8 ') size = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    else if (kind === 'VP8L') { const n = b.readUInt32LE(21); size = [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
    else if (kind === 'VP8X') size = [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  } catch { /* no copy */ }
  sizes.set(file, size);
  return size;
}
// Size of the photo we hold for a site image; null for photos served from a venue's own site.
const photoSize = src => { const name = optName(src); return name ? webpSize(`/images/opt/${name}-2000.webp`) || webpSize(`/images/opt/${name}-1280.webp`) : null; };

function srcset(src) {
  if (isRemote(src)) return OPT_WIDTHS.map(w => `${cdn(src, w)} ${w}w`).join(', ');
  const name = optName(src);
  if (!name) return '';
  const seen = new Set();
  const parts = OPT_WIDTHS
    .map(w => `/images/opt/${name}-${w}.webp`)
    // A panorama is cropped at the sides on a 4:3 card, so it counts for less than its full width;
    // otherwise the browser picks a copy whose height is too small and stretches it.
    .map(file => { const [w, h] = webpSize(file) || [0, 0]; return [file, Math.min(w, Math.round(h * 4 / 3))]; })
    .filter(([, w]) => w && !seen.has(w) && seen.add(w))
    .map(([file, w]) => `${file} ${w}w`);
  return parts.length > 1 ? parts.join(', ') : '';
}

const library = () => require('../_data/editorialPhotos.json');
const FALLBACK_ID = 'kaleici-marina';
const hash = str => { let h = 0; for (const c of String(str)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };

// What a visitor reads under a picture: what it shows. Never a remark about the picture itself ("example photo",
// "archive photo", "not the venue", "May 2015"), and no photographer: those stand on /photography/ (owner's rule,
// December 2026). When a picture was taken is kept in its record (`taken`, `dates`) and is not printed.
const ABOUT_THE_PHOTO = /^(?:archive\b|artist promo|event (?:announcement|site)|example\b|photos? (?:from|of)\b|programme schedule|host building|illustration\b|stock\b)/i;
function photoCaption(photo) {
  const plain = t => String(t || '').replace(/^(?:venue|area|archive|example) photo\s*·\s*/i, '').trim();
  return [photo && photo.caption, photo && photo.label].map(plain).filter(t => t && !ABOUT_THE_PHOTO.test(t))[0] || '';
}

// A hotel, restaurant, golf club or sight. It is shown with its own photo or a drawn panel, never with a photo of
// somewhere else, because no label would tell the visitor so. Articles and districts may show their area.
const isPlace = d => !d.name && !d.date_display && !d.start_date && !!(d.district_slug || d.neighborhood);

// One photo for a card. The place's own photos first; for articles and districts a photo of the area.
// Photos taken from the venue's own website (front matter: photos_official).
function officialPhotos(data = {}) {
  return require('./photo-rights').selectedOfficialPhotos(data);
}

// One tiny line at the bottom of a page: who the photos on it come from.
function photoSources(data = {}, photos) {
  const list = [...officialPhotos(data)];
  const hero = cardPhoto(data, photos);
  if (hero && !list.some(p => p.src === hero.src)) list.push(hero);
  const seen = new Set(); const out = [];
  for (const p of list) {
    const who = p.author || p.credit; if (!who) continue;
    const lic = p.license && /^CC|^UN|public/i.test(p.license) ? ' (' + p.license + ')' : '';
    const key = who + lic; if (seen.has(key)) continue; seen.add(key);
    out.push({ text: who + lic, url: p.source_url || p.sourceUrl || '' });
  }
  return out;
}

function cardPhoto(data = {}, photos) {
  const all = Array.isArray(photos) ? photos : library();
  const official = officialPhotos(data);
  if (official.length) return official[0];
  if (data.photo_id) {
    const own = all.find(p => p.id === data.photo_id);
    if (own && !(data.photo_exact === false && isPlace(data))) return { ...own, contextual: data.photo_exact === false };
  }
  if (data.cover && !data.photo_id && !data.start_date) {
    return { src: data.cover, alt: data.cover_alt || data.title || '', contextual: false, width: 1280, height: 853 };
  }
  const gallery = photoGallery(data, all);
  if (gallery.length) {
    // Rotate area photos so neighbouring listings don't all share one image.
    const own = gallery.filter(p => !p.contextual);
    if (own.length) return { ...own[0] };
    if (!isPlace(data)) return { ...gallery[hash(data.slug || data.title || '') % gallery.length] };
  }
  if (isPlace(data)) return null;
  const district = districtFor(data);
  const near = all.find(p => p.kind === 'destination' && p.district_slug === district);
  const p = near || all.find(p => p.id === FALLBACK_ID);
  return p ? { ...p, contextual: true } : null;
}

// Event cards never fall back to destination or venue stock photos.
// Permit a checked subject, performer or relevant named site only when the editor explicitly assigns it to this event.
const GRAPHIC = /^event announcement/i;
function ownEventPhotos(data = {}, photos) {
  const roles = ['event', 'performer-archive', 'named-site-archive'];
  const all = Array.isArray(photos) ? photos : library();
  const own = roles.includes(data.event_photo_role)
    ? all.find(p => p.id === data.photo_id && p.author
      && (p.license_url || p.licenseUrl) && (p.source_url || p.sourceUrl))
    : null;
  // `label` says what an owner-supplied photo is. It only sets the order here and is never printed.
  const official = officialPhotos(data), listed = data.photos_official || [];
  const ranked = EVENT_PHOTO_ORDER.flatMap(re => official.filter(p => re.test(p.label || '')));
  return [...(own ? [{ ...own, contextual: false }] : []), ...ranked].map(p => {
    const [w, h] = photoSize(p.src) || [p.width || 3, p.height || 2], ratio = w / h;
    const shape = ratio >= 2.2 ? 'strip' : ratio > 1.12 ? 'wide' : ratio < 0.9 ? 'tall' : 'square';
    // Faces and titles stand in the upper part of a poster, and right of the middle of a ticket seller's strip.
    const focus = (listed.find(i => i && i.src === p.src) || {}).focus || { strip: '62% 30%', tall: '50% 18%' }[shape] || '50% 35%';
    // A wide graphic has words up to its edges, so it is shown whole; a wide photo is cut to a square above the box.
    return { ...p, width: w, height: h, shape, focus, whole: shape === 'wide' && GRAPHIC.test(p.label || '') };
  });
}
// The two places for a picture on an event's own page: a strip across the top and the poster above the ticket box.
// Only a picture made as a strip goes to the top: a poster or a stage photo cut to a strip loses heads and titles,
// so those pages keep the drawn cover with the date there.
function eventPhotos(data = {}, photos) {
  const own = ownEventPhotos(data, photos), strip = own.find(p => p.shape === 'strip') || null, rest = own.filter(p => p !== strip);
  const poster = rest.find(p => p.shape === 'tall') || rest.find(p => p.shape === 'square') || rest.find(p => !GRAPHIC.test(p.label || '')) || rest[0] || null;
  return { strip, poster, all: own };
}
// One picture for a card or a list. A strip or a stage photo fills a card better than a poster full of small print.
function eventPhoto(data = {}, photos) {
  const { strip, all } = eventPhotos(data, photos);
  return strip || all.find(p => p.shape !== 'tall') || all[0] || null;
}
const EVENT_PHOTO_ORDER = [/^photo from this event$/i, /^photo from a previous edition$/i, /^event announcement image$/i, /^artist promo photo$/i,
  /^archive photo of the performer$/i, /^photo from another performance of this production$/i, /^photo of a work from the same exhibition$/i, /^archive match photo$/i, /^event site photo$/i];
// Photos for the event page gallery: every official photo except the hero.
function eventGallery(data = {}, photos) {
  const { strip, poster } = eventPhotos(data, photos), shown = [strip, poster].filter(Boolean).map(p => p.src);
  return officialPhotos(data).filter(p => p.label && !shown.includes(p.src));
}

function photoGalleryFor(data = {}, photos) {
  const all = Array.isArray(photos) ? photos : library();
  const official = officialPhotos(data);
  // A hotel with current photos of its own does not show the free pictures of 2005 to 2023 as well.
  const list = official.length ? [...official] : photoGallery(data, all).filter(p => !p.contextual);
  if (data.photo_id && !list.some(p => p.id === data.photo_id)) {
    const own = all.find(p => p.id === data.photo_id);
    if (own && data.photo_exact !== false) list.unshift({ ...own, contextual: false });
  }
  return list;
}

function districtPhoto(slug, photos) {
  const all = Array.isArray(photos) ? photos : library();
  return all.find(p => p.kind === 'destination' && p.district_slug === slug && p.recommended_hero)
    || all.find(p => p.kind === 'destination' && p.district_slug === slug)
    || null;
}

function stripTags(html = '') {
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function readingTime(html = '') {
  const words = stripTags(html).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function shorten(text = '', max = 140) {
  const clean = stripTags(text);
  if (clean.length <= max) return clean;
  return clean.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

function monthDay(value) {
  if (!value) return { month: '', day: '' };
  const d = new Date(String(value).slice(0, 10) + 'T12:00:00Z');
  if (Number.isNaN(d.getTime())) return { month: '', day: '' };
  return { month: d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }).toUpperCase(), day: String(d.getUTCDate()) };
}

// Items that have their own (non-contextual) photograph, for showcase rows.
function withOwnPhotos(items = [], photos, count = 99) {
  return (items || []).filter(i => { const p = cardPhoto(i.data, photos); return p && !p.contextual; }).slice(0, count);
}

// Keep restaurant cards and lead galleries on the actual listing venue.
// Destination photos and identified host-building photos are not substitutes.
function matchedVenuePhotos(data = {}, photos) {
  const slug = data.slug;
  if (!slug) return [];
  // Name or owner may have changed: only an openly licensed photo that an editor marked for this address
  // (`label`, never printed) may stand for it.
  if (data.identity_unverified) return officialPhotos(data).filter(p => p.label && p.license_url);
  const exact = officialPhotos(data).filter(p => p.venue_slug === slug
    && !['host-building', 'unverified'].includes(p.photo_role));
  const all = Array.isArray(photos) ? photos : library();
  const property = all.filter(p => p.kind === 'property' && p.gallery_enabled !== false
    && (p.property_slug === slug || (p.property_slugs || []).includes(slug))
    && !!(p.author && (p.license_url || p.licenseUrl) && (p.source_url || p.sourceUrl)));
  return [...new Map([...property, ...exact].map(p => [p.src, p])).values()];
}

function matchedVenuePhoto(data = {}, photos) {
  return matchedVenuePhotos(data, photos)[0] || null;
}

function pickByArea(items = [], count = 4) {
  const seen = new Set(), out = [];
  for (const i of items || []) {
    const key = districtFor(i.data) || i.data.neighborhood;
    if (seen.has(key)) continue;
    seen.add(key); out.push(i);
    if (out.length === count) break;
  }
  return out;
}

function activeEvents(items = [], count = 4) {
  const { eventStatus } = require('./events');
  return (items || []).filter(e => ['current', 'upcoming'].includes(eventStatus(e.data))).slice(0, count);
}

function except(items = [], value = '', count = 3) {
  return (items || []).filter(i => i.data.title !== value && i.data.slug !== value).slice(0, count);
}

// Article helpers: add ids to H2s, build a table of contents, and slot
// photo figures between sections so long posts stay visual.
function slugText(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60); }
// An article's lead and the rest, so a tool can stand between them.
function splitAtHeading(html = '') { const i = String(html).search(/<h2[\s>]/i); return i < 0 ? [html, ''] : [html.slice(0, i), html.slice(i)]; }
function withHeadingIds(html = '') {
  const used = new Set();
  return String(html).replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (m, attrs, inner) => {
    if (/\sid=/.test(attrs)) return m;
    let id = slugText(inner) || 'section'; while (used.has(id)) id += '-2'; used.add(id);
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });
}
function toc(html = '') {
  return [...String(withHeadingIds(html)).matchAll(/<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => ({ id: m[1], text: stripTags(m[2]) })).filter(x => x.text);
}
function injectFigures(html = '', figures = []) {
  const parts = String(html).split(/(?=<h2[\s>])/i);
  if (parts.length < 3 || !figures.length) return html;
  const slots = [Math.round(parts.length * 0.35), Math.round(parts.length * 0.7)].filter((v, i, a) => v > 0 && a.indexOf(v) === i);
  slots.forEach((slot, i) => { if (figures[i] && parts[slot]) parts[slot] = figures[i] + parts[slot]; });
  return parts.join('');
}

function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function articleFigures(ids = [], photos) {
  const all = Array.isArray(photos) ? photos : library();
  return (ids || []).map(id => all.find(p => p.id === id)).filter(Boolean).map(p => {
    const set = srcset(p.src);
    return `<figure class="article-figure"><img src="${opt(p.src, 1280)}"${set ? ` srcset="${set}" sizes="(max-width: 860px) 100vw, 760px"` : ''} alt="${esc(p.alt)}" width="${p.width || 1280}" height="${p.height || 853}" loading="lazy" decoding="async">${photoCaption(p) ? `<figcaption>${esc(photoCaption(p))}</figcaption>` : ''}</figure>`;
  });
}

// Editor dashboard: per-entry health report.
function contentHealth(items = [], photos) {
  const today = new Date();
  const rows = (items || []).map(i => {
    const d = i.data, p = cardPhoto(d, photos);
    const words = stripTags(i.templateContent || '').split(' ').filter(Boolean).length;
    const checked = d.last_checked ? String(d.last_checked).slice(0, 10) : '';
    const age = checked ? Math.round((today - new Date(checked)) / 864e5) : null;
    const kind = !p ? 'none' : p.official ? 'official' : p.contextual ? 'area only' : 'licensed';
    const issues = [];
    if (kind === 'none' || kind === 'area only') issues.push('needs photo');
    if (words < 250 && !d.start_date) issues.push('thin text');
    if (age !== null && age > 90) issues.push('recheck source');
    if (!d.excerpt) issues.push('no excerpt');
    const base = { hotels: '/hotels/', restaurants: '/restaurants/', golf: '/golf/', events: '/events/', blog: '/blog/' };
    return { title: d.title, area: d.neighborhood || d.category || '', words, checked, issues, photoKind: kind,
      thumb: p ? opt(p.src, 640) : '', file: i.page.fileSlug, url: i.url || '', path: String(i.inputPath || '').replace(/^\.\//, ''), category: d.category || '', start: d.start_date ? String(d.start_date).slice(0, 10) : '' };
  }).sort((a, b) => b.issues.length - a.issues.length || a.title.localeCompare(b.title));
  return { rows, withPhoto: rows.filter(r => r.photoKind === 'official' || r.photoKind === 'licensed').length, thin: rows.filter(r => r.issues.includes('thin text')) };
}

function adminData(groups = {}, photos, built = '') {
  const collections = {};
  for (const [k, items] of Object.entries(groups)) {
    const rows = contentHealth(items, photos).rows;
    // Event and blog URLs come from templates, not the files themselves.
    for (const r of rows) { const it = (items || []).find(i => i.page.fileSlug === r.file); const d = it ? it.data : {};
      r.url = { hotels: '/hotels/', restaurants: '/restaurants/', golf: '/golf/', events: '/events/', 'things-to-do': '/things-to-do/', blog: '/blog/' }[k] + (k === 'things-to-do' ? require('./content').slugify(d.title) : (d.slug || require('./content').slugify(d.title))) + '/'; }
    collections[k] = rows;
  }
  const lib = (Array.isArray(photos) ? photos : library()).map(p => ({ id: p.id, thumb: opt(p.src, 640), caption: p.caption, kind: p.kind, area: p.district_slug || p.area || '' }));
  return { built, collections, photos: lib };
}

module.exports = { splitAtHeading, photoSize, photoCaption, isPlace, photoSources, eventGallery, adminData, contentHealth, articleFigures, withHeadingIds, toc, injectFigures, officialPhotos, isRemote, except, activeEvents, withOwnPhotos, matchedVenuePhotos, matchedVenuePhoto, pickByArea, opt, srcset, cardPhoto, eventPhoto, eventPhotos, photoGalleryFor, districtPhoto, stripTags, readingTime, shorten, monthDay };
