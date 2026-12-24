// Booking links on the hotel pages. Fill in `id` once and every hotel that has a
// checked Booking.com page in hotelBooking.json gets its button. While `id` is
// empty no partner link is shown anywhere. See docs/booking-links.md.
module.exports = {
  program: 'stay22', // stay22 | awin | custom
  id: '',            // the account ID from the partner programme, e.g. 'travelantalya'
  custom: '',        // only for program 'custom': a link with {id}, {url} and {slug} in it
  checked: '2026-12-24'
};
