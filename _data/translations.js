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
    const dir = path.join(__dirname, '..', 'content', 'i18n', lang, 'things-to-do');
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
      const m = fs.readFileSync(path.join(dir, file), 'utf8').match(/^translationOf:\s*["']?([^"'\n]+?)["']?\s*$/m);
      if (m) add(m[1], lang);
    }
  }
  return map;
};
