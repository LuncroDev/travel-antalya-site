// Map of English URL -> { en, de, ru } for every page that has a translation.
// Used for hreflang links and the language switcher.
const fs = require('node:fs');
const path = require('node:path');
const LANGS = ['de', 'ru'];
module.exports = function () {
  const map = {};
  const add = (en, lang) => { (map[en] = map[en] || { en })[lang] = `/${lang}${en}`; };
  for (const lang of LANGS) {
    add('/', lang);
    add('/things-to-do/', lang);
    for (const page of ['', 'hospitals/', ...require('./health').pages.map(p => p.slug + '/')]) add('/health/' + page, lang);
    const dir = path.join(__dirname, '..', 'content', 'i18n', lang, 'things-to-do');
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
      const m = fs.readFileSync(path.join(dir, file), 'utf8').match(/^translationOf:\s*["']?([^"'\n]+?)["']?\s*$/m);
      if (m) add(m[1], lang);
    }
  }
  // Pages whose translations live at their own local-language URLs.
  const custom = {
    '/time-in-antalya/': { de: '/de/uhrzeit-antalya/', ru: '/ru/vremya-v-antalii/' },
    '/blog/antalya-weather-by-months-what-to-expect-before-you-visit/': { de: '/de/wetter-antalya/', ru: '/ru/pogoda-v-antalii/' }
  };
  const weather = path.join(__dirname, '..', 'content', 'weather', 'de');
  for (const file of fs.existsSync(weather) ? fs.readdirSync(weather).filter(f => f.endsWith('.md')) : []) {
    const m = fs.readFileSync(path.join(weather, file), 'utf8').match(/^translationOf:\s*["']?([^"'\n]+?)["']?\s*$/m);
    if (m) custom[m[1]] = { de: `/de/${file.replace('.md', '')}/` };
  }
  for (const m of require('./weatherMonthsDe')) custom[m.translationOf] = { de: m.url };
  custom['/antalya-airport-flights/'] = { de: '/de/flughafen-antalya-ankunft-abflug/' }; // preview only
  for (const [en, langs] of Object.entries(custom)) map[en] = { ...(map[en] || { en }), ...langs };
  return map;
};
