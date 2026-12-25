'use strict';
// Turns _data/partners.js into the paid links the pages may show. No number, no link.
const HTTPS = /^https:\/\/[^\s"'<>]+$/;
function partnerLinks(p = {}) {
  const out = {}, id = String(p.awin || '').trim();
  for (const [slot, s] of Object.entries(p.slots || {})) {
    const link = String(s.link || '').trim();
    if (HTTPS.test(link)) out[slot] = { url: link, text: s.text };
    else if (/^\d+$/.test(id) && s.awin && /^\d+$/.test(s.awin.mid) && HTTPS.test(s.awin.page)) {
      out[slot] = { url: `https://www.awin1.com/cread.php?awinmid=${s.awin.mid}&awinaffid=${id}&clickref=planner&ued=${encodeURIComponent(s.awin.page)}`, text: s.text, name: s.awin.name };
    }
  }
  return out;
}
const DAY = /^\d{4}-\d{2}-\d{2}$/, KINDS = ['vip', 'taxi', 'car'];
// Firms whose dates are over are dropped at build time; the page checks the start and end day again.
function liveSponsors(list = [], today = new Date().toISOString().slice(0, 10)) {
  return list.filter(s => s && s.name && KINDS.includes(s.kind) && String(s.licence || '').trim() && Array.isArray(s.areas) && s.areas.length && DAY.test(s.from || '') && DAY.test(s.to || '') && s.to >= today && (HTTPS.test(s.url || '') || /^\+?[\d ()-]{7,20}$/.test(s.phone || '')))
    .map(({ name, kind, areas, text, phone, url, licence, from, to }) => ({ name, kind, areas, text: text || '', phone: phone || '', url: HTTPS.test(url || '') ? url : '', licence: String(licence), from, to }));
}
module.exports = { partnerLinks, liveSponsors };
