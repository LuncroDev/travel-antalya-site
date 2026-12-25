// Paid links and sponsors on the planner and the distance page. Everything here is off
// until a number or a link is filled in, and nothing paid shows anywhere until then.
// How to switch each one on: docs/partner-links.md.
module.exports = {
  // One Awin publisher number turns on every slot below that has an `awin` advertiser.
  awin: '',
  slots: {
    // link: paste a ready tracked link here (DiscoverCars, Travelpayouts, Viator...). It wins over Awin.
    car: { link: '', awin: { mid: '124866', name: 'EconomyBookings', page: 'https://www.economybookings.com/car-rental/europe/turkey/antalya/ayt' }, text: 'Compare rental cars' },
    transfer: { link: '', awin: { mid: '124434', name: 'Airport Transfer Portal', page: 'https://www.airporttransferportal.com/airport/ayt' }, text: 'Compare transfer prices' },
    taxi: { link: '', text: 'Book a taxi' },
    tours: { link: '', text: 'See tours and tickets' }
  },
  // Local firms that pay for a place in the ride options. A firm shows only with its licence
  // number, an area and dates that cover today. It never changes the order, the prices or the plan.
  // { name: 'Firm', kind: 'vip' | 'taxi' | 'car', areas: ['city', 'lara'] or ['all'], text: 'One plain sentence',
  //   phone: '+90 …', url: 'https://…', licence: 'TÜRSAB A-0000', from: '2027-01-01', to: '2027-12-31' }
  sponsors: []
};
