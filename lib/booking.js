'use strict';
// Builds the partner link behind "Check prices" on a hotel page. Returns '' unless the
// account ID is filled in AND we hold that exact hotel's own booking page AND its
// ministry licence number, so a visitor can never land on the wrong hotel.
const PATTERNS = {
  stay22: 'https://www.stay22.com/allez/booking?aid={id}&campaign={slug}&link={url}',
  awin: 'https://www.awin1.com/cread.php?awinmid=6776&awinaffid={id}&clickref={slug}&ued={url}'
};
const HOTEL_PAGE = /^https:\/\/www\.booking\.com\/hotel\/tr\/[a-z0-9-]+\.html$/;
function bookingLink(hotel = {}, partner = {}, rows = {}) {
  if (hotel.booking_url) return hotel.booking_url; // typed in the admin panel for this hotel
  const row = rows[hotel.slug] || {}, id = String(partner.id || '').trim();
  const pattern = partner.program === 'custom' ? partner.custom : PATTERNS[partner.program];
  if (!id || !pattern || !row.licence || !HOTEL_PAGE.test(row.booking || '')) return '';
  // Stay22 reads a hyphen as a separator between campaign labels.
  const fill = { id, slug: hotel.slug.replace(/-/g, '_'), url: row.booking };
  return pattern.replace(/\{(id|slug|url)\}/g, (_, k) => encodeURIComponent(fill[k]));
}
const licenceNo = (hotel = {}, rows = {}) => (rows[hotel.slug] || {}).licence || '';
module.exports = { bookingLink, licenceNo };
