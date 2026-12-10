// Lists venue and attraction pages whose own text is still too short to be useful.
// Runs before every build. Pages listed here get noindex and no AdSense until
// someone expands them past the limit, then they return to Google by themselves.
const fs = require('node:fs');
const path = require('node:path');
const { slugify } = require('../lib/content');

const LIMIT = 300; // words of body text
const SECTIONS = ['hotels', 'restaurants', 'golf', 'things-to-do'];

function wordCount(body) {
  return body
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>`|-]/g, ' ')
    .split(/\s+/)
    .filter(w => /[\p{L}\p{N}]/u.test(w)).length;
}

function thinPages(root = process.cwd()) {
  const out = {};
  for (const section of SECTIONS) {
    const dir = path.join(root, 'content', section);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
      const text = fs.readFileSync(path.join(dir, file), 'utf8');
      const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
      const fm = match ? match[1] : '';
      const body = match ? match[2] : text;
      const slugLine = fm.match(/^slug:\s*["']?([^"'\n]+?)["']?\s*$/m);
      const titleLine = fm.match(/^title:\s*["']?([^"'\n]+?)["']?\s*$/m);
      const slug = slugLine ? slugLine[1] : slugify(titleLine ? titleLine[1] : file.replace(/\.md$/, ''));
      const words = wordCount(body);
      if (words < LIMIT) out[`${section}/${slug}`] = words;
    }
  }
  return out;
}

module.exports = { thinPages, wordCount, LIMIT };

if (require.main === module) {
  const result = thinPages();
  fs.writeFileSync(path.join('_data', 'thinPages.json'), JSON.stringify(result, null, 1) + '\n');
  const bySection = {};
  for (const key of Object.keys(result)) { const s = key.split('/')[0]; bySection[s] = (bySection[s] || 0) + 1; }
  console.log(`Thin pages (under ${LIMIT} words, kept out of Google until expanded):`, JSON.stringify(bySection));
}
