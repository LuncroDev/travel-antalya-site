// Holiday homes on /holiday-homes/. Rules (see docs/booking-links.md):
//  - `permit` is the Ministry of Culture and Tourism number shown on the listing AND found
//    in the public register for the same district. No number, no listing.
//  - rating and reviews were read on the listing itself on `read`. Never refresh by script.
//  - our own words only. No host photos, no copied text.
const list = [
  { id: 'kaleici', name: 'Kaleiçi & the centre', photo: 'kaleici-marina', stay: '/hotels/?area=Kalei%C3%A7i', line: 'Old streets, the harbour, dinner on foot.', homes: [
    { id: '568866796374395098', name: 'Old-town flat with a terrace', where: 'Kaleiçi', beds: 2, baths: 2, rating: 4.91, reviews: 123, read: '2026-12-24', permit: '07-364', line: 'Your own terrace inside the walls, about five minutes on foot from Mermerli Beach.' },
    { id: '1334145302468910978', name: 'Quiet base by the old town', where: 'Sinan, near Kaleiçi', beds: 2, baths: 1, rating: 4.98, reviews: 114, read: '2026-12-24', permit: '07-4719', line: 'A full kitchen, a proper desk and fast wifi, with free parking on the street.' },
    { id: '643331354730000579', name: 'Orange Blossom House', where: 'Bahçelievler', beds: 2, baths: 1, rating: 4.97, reviews: 106, read: '2026-12-24', permit: '07-2783', line: 'A city flat with a kitchen, a washing machine and somewhere to work.' }
  ] },
  { id: 'konyaalti', name: 'Konyaaltı', photo: 'konyaalti-beach', stay: '/hotels/?area=Konyaalt%C4%B1', line: 'The long pebble beach, with mountains behind.', homes: [
    { id: '847165400901371677', name: 'Flat on the seafront', where: 'Arapsuyu', beds: 1, baths: 1, rating: 4.87, reviews: 139, read: '2026-12-24', permit: '07-1179', line: 'One bedroom looking over the bay, with the beach right there.' },
    { id: '1073938879569474646', name: 'The well-stocked kitchen', where: 'Altınkum', beds: 2, baths: 1, rating: 4.97, reviews: 72, read: '2026-12-24', permit: '07-921', line: 'Espresso machine, bread maker, dishwasher. One for people who like to stay in for breakfast.' },
    { id: '820134143140833321', name: 'Two bedrooms near the beach', where: 'Altınkum', beds: 2, baths: 1, rating: 5, reviews: 63, read: '2026-12-24', permit: '07-671', line: 'A perfect score so far, a few minutes from the sea, with parking at the building.' }
  ] },
  { id: 'lara', name: 'Lara & Kundu', photo: 'lower-duden-coast', stay: '/hotels/?area=Lara%20%26%20Kundu', line: 'Sand, big skies and a short ride from the airport.', homes: [
    { id: '918747989777209802', name: 'Kundu villa with a garden', where: 'Kundu', beds: 3, baths: 3, rating: 4.88, reviews: 93, read: '2026-09-30', permit: '07-3819', line: 'A sheltered pool of your own, heated in cooler weather, and room to eat outside.' },
    { id: '1154247145488674577', name: 'Villa with a heated pool', where: 'Kundu', beds: 3, baths: 3, rating: 4.91, reviews: 79, read: '2026-12-24', permit: '07-4482', line: 'Three bedrooms, three bathrooms and a private pool, so nobody queues.' }
  ] },
  { id: 'belek', name: 'Belek', photo: 'aspendos-theatre', stay: '/hotels/?area=Belek', line: 'Fairways, pine woods and Aspendos up the road.', homes: [
    { id: '630229961440705571', name: 'Pool villa in Kadriye', where: 'Kadriye', beds: 3, baths: 2, rating: 4.92, reviews: 79, read: '2026-12-24', permit: '07-1655', line: 'Private pool, mountain views and The Land of Legends close by.' },
    { id: '23655207', name: 'CactHouse', where: 'Kadriye', beds: 3, baths: 2, rating: 4.91, reviews: 54, read: '2026-12-24', permit: '07-8990', line: 'A whole villa with seven beds. Handy for a golf group or cousins who won’t share.' }
  ] },
  { id: 'side', name: 'Side', photo: 'side-temple', stay: '/hotels/?area=Side', line: 'Beach days, then the temple at sunset.', homes: [
    { id: '934689815765285337', name: 'Old-town flat for two', where: 'Side old town', beds: 1, baths: 1, rating: 4.93, reviews: 41, read: '2026-12-24', permit: '07-3260', line: 'Sea in view and the ruins outside. Small, and that’s the point.' },
    { id: '1409295488768628004', name: 'Casa Oliva', where: 'Side', beds: 4, baths: 2, rating: 4.93, reviews: 41, read: '2026-12-24', permit: '07-10647', line: 'Four bedrooms and a garden, about 250 metres from the beach.' },
    { id: '1420359110286393617', name: 'Big villa with a pool', where: 'Ilıca', beds: 4, baths: 3, rating: 4.92, reviews: 38, read: '2026-12-24', permit: '07-9576', line: 'Four bedrooms, three bathrooms and a private pool west of Side.' }
  ] },
  { id: 'alanya', name: 'Alanya', photo: 'alanya-kleopatra', stay: '/hotels/?area=Alanya', line: 'City beaches under a Seljuk castle.', homes: [
    { id: '868768633307517829', name: 'Flat by Kleopatra Beach', where: 'Saray', beds: 2, baths: 2, rating: 4.94, reviews: 102, read: '2026-09-25', permit: '07-2206', line: 'Sea on one side, mountains on the other, sand down the street.' },
    { id: '736587863899773156', name: 'Two bedrooms in the middle of town', where: 'Saray', beds: 2, baths: 2, rating: 4.96, reviews: 51, read: '2026-12-24', permit: '07-3465', line: 'A bathroom each, a desk, and Alanya on the doorstep.' },
    { id: '1029751324463532522', name: 'Pool villa in old Alanya', where: 'Çarşı', beds: 2, baths: 2, rating: 4.98, reviews: 45, read: '2026-12-24', permit: '07-8627', line: 'Just two bedrooms and a pool nobody else uses.' }
  ] },
  { id: 'kemer', name: 'Kemer', photo: 'kemer-marina', stay: '/hotels/?area=Kemer', line: 'Pine slopes that run down to the marina.', homes: [
    { id: '1378334976545893330', name: 'Villa Pala', where: 'Çamyuva', beds: 2, baths: 1.5, rating: 4.98, reviews: 47, read: '2026-12-24', permit: '07-8642', line: 'A two-floor home in Çamyuva, the quieter village south of Kemer.' },
    { id: '942495727043517328', name: 'Villa under the mountains', where: 'Arslanbucak', beds: 4, baths: 3, rating: 5, reviews: 38, read: '2026-12-24', permit: '07-1926', line: 'Four bedrooms with garden and mountain views, and a perfect score so far.' }
  ] },
  { id: 'cirali', name: 'Çıralı & Olympos', photo: 'commons-tahtali-cirali-strand', stay: '/blog/cirali-and-olympos-where-to-stay-eat-walk/', stayLabel: 'Çıralı & Olympos guide', line: 'Orange groves, a turtle beach, no high-rises.', homes: [
    { id: '6361808', name: 'Stone house below Tahtalı', where: 'Yazır, near Olympos', beds: 1, baths: 1, rating: 4.94, reviews: 190, read: '2026-12-24', permit: '07-9260', line: 'Your own outdoor hot tub, the forest close by and Tahtalı filling the view.' },
    { id: '634851461865524526', name: 'Akkelle bungalow', where: 'Çıralı', beds: 2, baths: 1, rating: 4.95, reviews: 147, read: '2026-12-24', permit: '07-1505', line: 'Two bedrooms, a kitchen and a garden to have breakfast in.' },
    { id: '959906464178440906', name: 'Badem Houses', where: 'Yazır, near Olympos', beds: 2, baths: 1, rating: 5, reviews: 95, read: '2026-12-24', permit: '07-9427', line: 'A little house with mountain views and a perfect score from 95 reviews.' }
  ] },
  { id: 'kas', name: 'Kaş & Patara', photo: 'kas-harbour', stay: '/hotels/?area=Ka%C5%9F', line: 'Swim off the rocks, eat by the harbour.', homes: [
    { id: '3683503', name: 'Seafront studio', where: 'Kaş', beds: 0, baths: 1, rating: 4.98, reviews: 195, read: '2026-12-24', permit: '07-5670', line: 'A wide terrace, platforms into the sea, a kayak to borrow and breakfast included.' },
    { id: '44204187', name: 'House with the long balcony', where: 'Kaş', beds: 3, baths: 1.5, rating: 4.92, reviews: 168, read: '2026-10-03', permit: '07-4625', line: 'Fruit trees, a hammock and a ten-metre balcony, five minutes on foot from town.' },
    { id: '619436128730673470', name: 'Villam Bozdağ', where: 'Belenli, above Kaş', beds: 2, baths: 3, rating: 4.92, reviews: 154, read: '2026-12-24', permit: '07-6427', line: 'A sheltered villa outside town, with the mountains on one side and the sea on the other.' },
    { id: '655698193896166030', name: 'Uzun Çarşı flat', where: 'Kaş centre', beds: 1, baths: 1.5, rating: 4.96, reviews: 141, read: '2026-12-24', permit: '07-9299', line: 'Balconies over Kaş’s prettiest shopping street. Best for two.' },
    { id: '18783099', name: 'Villa Blue View', where: 'Kaş', beds: 4, baths: 3, rating: 4.94, reviews: 123, read: '2026-09-27', permit: '07-956', line: 'An infinity pool lined up with the sea, and four bedrooms to share it.' },
    { id: '47406124', name: 'Lavender House', where: 'Patara', beds: 1, baths: 1, rating: 4.91, reviews: 113, read: '2026-12-24', permit: '07-3211', line: 'A village flat near the long beach and the ruins, with wifi good enough for work.' },
    { id: '611387022739447727', name: 'Villa Sealight', where: 'Gökçeören, Kaş', beds: 2, baths: 2, rating: 4.94, reviews: 89, read: '2026-12-24', permit: '07-7762', line: 'Two bedrooms, a jacuzzi and a sea view.' }
  ] }
];
const all = list.flatMap(a => a.homes);
module.exports = { areas: list, count: all.length, checked: '2026-12-24', minRating: Math.min(...all.map(h => h.rating)), minReviews: Math.min(...all.map(h => h.reviews)), register: 'https://www.ktb.gov.tr/genel/bakanlikbelgelikonutlar.aspx' };
