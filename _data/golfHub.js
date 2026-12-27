'use strict';
// Numbers behind the comparison table and the FAQ on /golf/ (golf.njk).
// Each figure is the club's own (or, for Antalya Golf Club's handicap limits, Kempinski's) as recorded in our golf articles:
// belek-golf-courses-compared, belek-golf-handicap-limits-and-dress-codes, belek-green-fees-winter-2026-27, belek-golf-spring-2027-green-fees.
// tip = icon beside the lit line. The small pictures are images/clubs/<slug>.webp, crops of each club's own photo in content/golf/.
// winter = 18 holes, rack rate, 1 Dec 2026 to about 10 Feb 2027. spring = from about 11 Feb to 31 May 2027. null = not published.
const clubs = [
  { slug: 'carya-golf-club', name: 'Carya', holes: 18, courses: [['Carya', 72, '6,605']], men: 36, women: 36, winter: 120, spring: 195, buggy: 'Buggy €60 extra', lit: 'All 18 holes floodlit', tip: 'moon', stay: 'regnum-carya' },
  { slug: 'national-golf-club', name: 'National', holes: 18, courses: [['National', 72, '6,403 m']], men: 36, women: 36, winter: 95, spring: 170, buggy: 'Buggy €60 extra', lit: 'Last holes floodlit', tip: 'moon', stay: 'regnum-carya' },
  { slug: 'cullinan-links-golf-club', name: 'Cullinan Links', holes: 36, courses: [['Aspendos', 72, '5,807'], ['Olympos', 71, '5,407']], men: 36, women: 44, winter: 140, spring: 220, buggy: 'Shared buggy included', lit: 'Floodlit rounds for 8 or more', tip: 'moon', stay: 'cullinan-belek' },
  { slug: 'cornelia-golf-club', name: 'Cornelia', holes: 27, courses: [['King, Queen and Prince', 72, '6,324 to 6,411 m']], men: 28, women: 36, winter: 120, spring: 190, buggy: 'Buggy €50 extra', lit: 'Designed by Nick Faldo', tip: 'star', stay: 'cornelia-diamond-golf-resort-spa' },
  { slug: 'gloria-golf-club', name: 'Gloria', holes: 45, courses: [['Old', 72, '6,529 m'], ['New', 72, '6,523 m'], ['Verde (9 holes)', 35, '2,923 m']], men: 36, women: 40, winter: null, spring: null, buggy: '', lit: 'Floodlit nine for 8 or more', tip: 'moon', stay: 'gloria-golf-resort' },
  { slug: 'antalya-golf-club', name: 'Antalya Golf Club', holes: 36, courses: [['PGA Sultan', 72, '6,477 m'], ['Pasha', 72, '5,769 m']], men: '24 Sultan, 28 Pasha', women: '24 Sultan, 36 Pasha', winter: null, spring: null, buggy: '', lit: 'Sultan has the strictest limit', tip: 'info', stay: 'kempinski-hotel-the-dome-belek' },
  { slug: 'montgomerie-maxx-royal-golf-club', name: 'Montgomerie Maxx Royal', holes: 18, courses: [['Championship', 72, '6,522 m']], men: 28, women: 36, winter: null, spring: null, buggy: '', lit: 'Holes 10 to 18 floodlit', tip: 'moon', stay: 'maxx-royal-belek-golf-resort' },
  { slug: 'sueno-golf-club', name: 'Sueno', holes: 36, courses: [['Pines', 72, '6,413 m'], ['Dunes', 69, '5,643 m']], men: 36, women: 36, winter: null, spring: null, buggy: '', lit: 'Limit can drop to 28 at busy times', tip: 'clock', stay: 'sueno-hotels-golf-belek' },
  { slug: 'kaya-palazzo-golf-club', name: 'Kaya Palazzo', holes: 18, courses: [['Kaya Palazzo', 72, '5,942 m']], men: 28, women: 36, winter: null, spring: null, buggy: '', lit: 'Forward tees from 4,911\u00a0m', tip: 'golf', stay: 'kaya-palazzo-golf-resort-belek' },
  { slug: 'robinson-nobilis-golf-club', name: 'ROBINSON Nobilis', holes: 18, courses: [['Nobilis', null, '']], men: 28, women: 36, winter: null, spring: null, buggy: '', lit: 'Quiet parkland at Acısu', tip: 'leaf', stay: 'robinson-nobilis' },
  { slug: 'lykia-links-antalya', name: 'Lykia Links', holes: 18, courses: [['Links', null, 'about 6,900 m']], men: 28, women: 36, winter: null, spring: null, buggy: '', lit: 'Seaside links east of Side', tip: 'waves', stay: '' }
];
// For the finder on /golf/. Antalya Golf Club sets a limit for each course, so it has two lines: [course, men, women].
const NIGHT = ['carya-golf-club', 'national-golf-club', 'cullinan-links-golf-club', 'montgomerie-maxx-royal-golf-club', 'gloria-golf-club'];
for (const c of clubs) { c.limits = c.slug === 'antalya-golf-club' ? [['PGA Sultan', 24, 24], ['Pasha', 28, 36]] : [['', c.men, c.women]]; c.night = NIGHT.includes(c.slug); }
const faq = [
  { q: 'How many golf courses are there in Belek?', a: 'We count ten clubs with 270 holes between them. The local tourism union speaks of 15 courses, because some clubs have two or three. Lykia Links, near Side, is an eleventh club on the same coast.' },
  { q: 'How much does a round of golf cost in Belek?', a: 'At the clubs that publish prices, 18 holes cost €95 to €140 from December to early February and €170 to €220 in spring and autumn 2026–27. A buggy adds €50 to €60, except at Cullinan Links, where a shared one is included. Hotel guests often pay less.' },
  { q: 'What handicap do you need to play in Belek?', a: 'Most clubs accept 28 or 36 for men and 36 to 44 for women, and many ask for a certificate. The PGA Sultan course is the strictest, with a limit of 24. Beginners can play at the academies and on short courses.' },
  { q: 'When is the best time to play golf in Belek?', a: 'March to May and September to November. Winter is mild and much cheaper, with some rain. In summer, book the first tee times of the day or a floodlit round.' },
  { q: 'How far are the golf courses from Antalya Airport?', a: 'The clubs that publish a figure say 25 to 45 minutes by road. Belek itself is 34 km from the airport.' },
  { q: 'Can you play if you are not staying at a golf hotel?', a: 'Yes. The clubs take outside players at the rack rate. Ask for a tee time by form, email or phone, and wait for the confirmation before you travel.' }
];
// Every golf guide on the site, grouped the way people plan.
const groups = [
  { title: 'Prices and booking', links: [['Golf holidays: costs and how to choose', '/blog/golf-holidays-in-turkey/'], 
    ['Green fees, winter 2026–27', '/blog/belek-green-fees-winter-2026-27/'], ['Green fees, spring 2027', '/blog/belek-golf-spring-2027-green-fees/'], ['Golf packages in Belek', '/blog/belek-golf-packages-winter-2026-27/'],
    ['How to book a tee time', '/blog/how-to-book-a-tee-time-in-belek/'], ['Buggy, trolley and club hire', '/blog/golf-buggy-hire-in-belek/'], ['Golf lessons and prices', '/blog/golf-lessons-in-belek-prices/'] ] },
  { title: 'Choose your course', links: [
    ['Belek courses compared', '/blog/belek-golf-courses-compared/'], ['How many courses are there?', '/blog/how-many-golf-courses-in-belek/'], ['Handicap limits and dress codes', '/blog/belek-golf-handicap-limits-and-dress-codes/'],
    ['Night golf', '/blog/night-golf-in-belek/'], ['9-hole golf', '/blog/nine-hole-golf-in-belek/'], ['Ranges and practice greens', '/blog/belek-golf-practice-facilities/'], ['Clubhouse restaurants', '/blog/belek-golf-clubhouse-restaurants/'] ] },
  { title: 'Hole by hole', links: [
    ['Carya', '/blog/carya-golf-club-hole-by-hole/'], ['PGA Sultan and Pasha', '/blog/antalya-golf-club-hole-by-hole/'], ['Montgomerie Maxx Royal', '/blog/montgomerie-maxx-royal-hole-by-hole/'], ['National', '/blog/national-golf-club-hole-by-hole/'],
    ['Cornelia Faldo', '/blog/cornelia-golf-club-hole-by-hole/'], ['Cullinan Links', '/blog/cullinan-links-hole-by-hole/'], ['Gloria Old', '/blog/gloria-old-course-hole-by-hole/'], ['Gloria New', '/blog/gloria-new-course-hole-by-hole/'], ['Gloria Verde', '/blog/gloria-verde-course-hole-by-hole/'], ['Sueno Pines and Dunes', '/blog/sueno-golf-club-hole-by-hole/'] ] },
  { title: 'When and how to go', links: [
    ['The golf season, month by month', '/blog/belek-golf-season-when-to-play/'], ['Winter golf', '/blog/winter-golf-in-antalya/'], ['Course maintenance 2027', '/blog/belek-golf-course-maintenance-2027/'], ['Weather in Belek', '/weather/belek/'],
    ['Airport to the golf courses', '/blog/antalya-airport-to-belek-golf-courses/'], ['Flying with golf clubs', '/blog/flying-to-antalya-with-golf-clubs/'], ['Tournaments', '/blog/belek-golf-tournaments-winter-2026-27/'], ['Turkish Airlines Open 2027', '/blog/turkish-airlines-open-2027-belek/'] ] },
  { title: 'Who is playing?', links: [
    ['Solo golf trips', '/blog/solo-golf-trip-to-belek/'], ['Beginners', '/blog/belek-golf-for-beginners/'], ['Juniors', '/blog/junior-golf-in-belek/'], ['Groups and societies', '/blog/belek-golf-groups-and-societies/'], ['With a non-golfer', '/blog/belek-golf-holiday-with-a-non-golfer/'] ] },
  { title: 'Where to stay', links: [
    ['Golf hotels with their own course', '/blog/belek-golf-hotels/'], ['Rooms and villas with a golf view', '/blog/golf-view-rooms-and-villas-belek/'], ['Where to stay in Belek', '/blog/where-to-stay-in-belek/'], ['Belek spa hotels in winter', '/blog/belek-spa-hotels-winter-break/'], ['About Belek', '/destinations/belek/'] ] }
];
module.exports = { clubs, faq, groups, checked: '2026-12-15' };
