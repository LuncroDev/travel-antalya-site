// German and Russian versions of the /health/ section, built from the English data
// (_data/health.js: order, icons, photos) and the wording in lib/health-i18n/.
// A missing block, item or source stops the build, so the languages cannot drift apart unnoticed.
const en = require('./health');
const rows = require('./healthFacilities.json');
const { bases } = require('./tools');
const { fillLinks } = require('../lib/health');

const same = (a, b, what) => { if (a !== b) throw new Error(`health i18n: ${what} has ${b}, English has ${a}`); };

function build(lang) {
  const t = require(`../lib/health-i18n/${lang}`);
  const S = {};
  for (const [key, [, url]] of Object.entries(en.sources)) {
    if (!t.sources[key]) throw new Error(`health i18n: ${lang} label for source ${key}`);
    S[key] = [t.sources[key][0], url];
  }
  for (const [key, entry] of Object.entries(t.sources)) if (entry[1]) S[key] = [entry[0], encodeURI(decodeURI(entry[1]))];
  const get = key => { if (!S[key]) throw new Error(`health i18n: ${lang} source ${key}`); return S[key]; };
  const src = keys => keys.map(k => ({ label: get(k)[0], url: get(k)[1] }));
  const a = (key, text) => `<a href="${get(key)[1]}" target="_blank" rel="noopener">${text}</a>`;
  const links = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v[1]]));
  const ui = fillLinks(t.ui, links), texts = t.texts(a), base = ui.base;

  const pages = en.pages.map(p => {
    const x = texts.pages[p.slug]; same(p.blocks.length, x.blocks.length, `${lang} ${p.slug} blocks`);
    for (const k of ['glance', 'ask', 'flags']) same(p[k].length, x[k].length, `${lang} ${p.slug} ${k}`);
    const blocks = p.blocks.map((b, i) => {
      const y = x.blocks[i], out = { ...b, ...y }, at = `${lang} ${p.slug} "${b.h || b.title}"`;
      if (Boolean(b.note) !== Boolean(y.note) || Boolean(b.intro) !== Boolean(y.intro)) throw new Error('health i18n: note or intro in ' + at);
      if (b.items) { same(b.items.length, y.items.length, at); out.items = b.items.map((item, j) => Array.isArray(item) ? y.items[j] : { ...item, ...y.items[j] }); }
      if (b.rows) { same(b.rows.length, y.rows.length, at); b.rows.forEach((r, j) => same(r.length, y.rows[j].length, at)); }
      return out;
    });
    return { ...p, ...x, blocks, lang, ui, translationOf: `/health/${p.slug}/`, path: `${base}${p.slug}/`, sources: src(x.src) };
  });
  for (const p of pages) p.related = en.pages.find(e => e.slug === p.slug).related.map(r => { const o = pages.find(q => q.slug === r.slug); return { slug: o.slug, nav: o.nav, card: o.card, photo: o.photo }; });

  const common = { lang, ui, checked: en.checked };
  const hospitals = { ...common, ...texts.hospitals, photo: en.hospitals.photo, path: `${base}hospitals/`, translationOf: '/health/hospitals/', sources: src(texts.hospitals.src) };
  const hub = { ...common, ...texts.hub, photo: 'commons-antalya-cliff-june-15-2022', path: base, translationOf: '/health/', sources: src(texts.hub.src) };
  const word = (map, v) => { if (!v) return v; if (map[v]) return map[v]; if (/[a-z] (hospital|city|near|for)|, near|^[A-Z].*\.$/i.test(v)) throw new Error(`health i18n: ${lang} "${v}"`); return v; };
  const f = t.facilities, byName = new Intl.Collator(lang);
  const facilities = rows.map(h => ({ ...h, name: f.name(h.name), label: word(f.label, h.label), where: word(f.where, h.where), note: word(f.note, h.note) }))
    .sort((p, q) => (p.kind === 'clinic') - (q.kind === 'clinic') || byName.compare(p.name, q.name));
  return { lang, ui, pages, hospitals, hub, checked: en.checked, links, facilities, bases: bases.map(b => ({ id: b.id, name: t.bases[b.id] || b.name })) };
}

const langs = { de: build('de'), ru: build('ru') };
const list = Object.values(langs);
module.exports = { ...langs, allPages: list.flatMap(l => l.pages), hubs: list.map(l => l.hub), finders: list.map(l => l.hospitals) };
