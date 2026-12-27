'use strict';
// "Big dates" table and FAQ on /events/. Every 2027 date is on the linked page with its source.
// Yearly festivals without a 2027 date show when they took place in 2026.
const big = [
  { when: '16–19 January', what: 'Staysure Legends Tour Qualifying School', href: '/events/legends-tour-qualifying-school-2027-01-16-serik/', where: 'Gloria Golf Resort, Belek', note: 'Senior professionals playing for a tour card' },
  { when: '30–31 January', what: 'U.S. Kids Golf Antalya Turkish Open', href: '/events/us-kids-golf-antalya-turkish-open-2027-01-30-serik/', where: 'Carya Golf Club, Belek', note: 'Junior golfers' },
  { when: '8 February – 8 March', what: 'Ramadan', href: '/blog/what-is-the-best-time-to-visit-antalya-for-ideal-weather/', where: 'All of Türkiye', note: 'Tourist restaurants stay open' },
  { when: '9–11 March', what: 'Ramazan Bayramı (Eid al-Fitr)', href: '', where: 'All of Türkiye', note: 'Public holiday, busy roads' },
  { when: '13 March', what: 'World Ballet Gala', href: '/events/world-ballet-gala-2027-03-13-muratpasa/', where: 'Atatürk Cultural Centre, Antalya', note: 'No Turkish needed' },
  { when: '4 April', what: 'Runtalya Marathon', href: '/events/runtalya-marathon/', where: 'Glass Pyramid, Antalya', note: '5K, 10K, half marathon and marathon' },
  { when: '29 April – 2 May', what: 'Turkish Airlines Open', href: '/blog/turkish-airlines-open-2027-belek/', where: 'National Golf Club, Belek', note: 'DP World Tour golf' },
  { when: '16–19 May', what: 'Kurban Bayramı (Eid al-Adha)', href: '', where: 'All of Türkiye', note: 'Public holiday, full hotels' },
  { when: 'September', what: 'Aspendos Opera and Ballet Festival', href: '/events/aspendos-international-opera-and-ballet-festival/', where: 'Aspendos Theatre', note: '12–26 September in 2026; no 2027 date yet' },
  { when: '1–10 October', what: 'Antalya Book Fair', href: '/events/antalya-book-fair-2027/', where: 'Antalya', note: 'Venue to be announced' },
  { when: 'October', what: 'Kaleiçi Old Town Festival', href: '/events/kaleici-old-town-festival/', where: 'Antalya old town', note: '8–11 October in 2026; no 2027 date yet' },
  { when: 'October', what: 'Golden Orange Film Festival', href: '/events/golden-orange-film-festival/', where: 'Antalya', note: '24–31 October in 2026; no 2027 date yet' },
  { when: 'November – December', what: 'Antalya Piano Festival', href: '/events/antalya-piano-festival/', where: 'Antalya', note: '27 November – 13 December in 2026; no 2027 date yet' }
];
const faq = [
  { q: 'What events are on in Antalya in 2027?', a: 'The dates confirmed so far include the Runtalya Marathon on 4 April, the Turkish Airlines Open golf from 29 April to 2 May and the Antalya Book Fair from 1 to 10 October. The opera festival at Aspendos, the old town festival and the Golden Orange film festival usually follow in September and October.' },
  { q: 'When is the Antalya marathon in 2027?', a: 'Runtalya takes place on Sunday 4 April 2027. The marathon starts at 9:00 in front of the Glass Pyramid.' },
  { q: 'Do I need Turkish to enjoy a show in Antalya?', a: 'Not for concerts, ballet, opera, classical music or sport. Plays, stand-up and children’s theatre are almost always in Turkish, so we list them separately.' },
  { q: 'Where can I buy tickets for concerts in Antalya?', a: 'Most tickets are sold on Turkish sites such as Biletinial, Bubilet and Biletix. Each event page links to the seller we checked.' },
  { q: 'Which are the main concert venues in Antalya?', a: 'The Atatürk Cultural Centre (AKM), the Türkan Şoray Cultural Centre and the Nazım Hikmet centre in Konyaaltı host most of them. Bands also play in smaller places such as Holly Stone. The open-air theatre in Konyaaltı is in the same park as the AKM.' }
];
module.exports = { big, faq, checked: '2026-12-27' };
