// The tours section (/tours/ and one page per kind of tour).
// How to add or change a tour or a company: CONTENT-GUIDE.md, "Tours".
//
// companies: id -> name, site and, for a travel agency, the licence number that TÜRSAB's public register shows for it.
//   `runs` is for a business that is not an agency: what it runs itself.
// kinds: one page each. A card is a place or a route, never a company. Its offers are the companies that sell it:
//   o(company, its page for this tour, price as printed, note). Leave a price or a note out ('') when the page doesn't say.
//   winter: true only when a company's own page gives winter dates or says all year. `season` is the line on the card.
//   photo: an id from editorialPhotos.json, or 'place:<slug>' for the photo of a page in content/things-to-do.
const o = (by, url, price = '', note = '') => ({ by, url, price, note });

const companies = {
  'alanya-tours': { name: 'Alanya Tours', site: 'alanyatours.org', licence: 5122 },
  'antalya-boat': { name: 'Antalya Boat Tour', site: 'antalya-boat.com', licence: 14082 },
  'antalya-daily': { name: 'Antalya Daily Tours', site: 'antalyadailytours.com', licence: 17227 },
  aslar: { name: 'Aslar Turizm', site: 'aslarturizm.com', licence: 8690 },
  aya: { name: 'Aya Yachting', site: 'ayayachting.com', licence: 12870 },
  'belek-excursion': { name: 'Belek Excursion Tour', site: 'belekexcursion.com', licence: 3918 },
  define: { name: 'Define Tours', site: 'definetours.com', licence: 4021 },
  dopamin: { name: 'Dopamin Travel', site: 'dopamintravel.com.tr', licence: 12968 },
  dragoman: { name: 'Dragoman', site: 'dragoman-turkey.com', licence: 4615 },
  escape: { name: 'Escape Adventures', site: 'escape2olympos.com', licence: 4760 },
  excursionside: { name: 'ExcursionSide', site: 'excursionside.com', licence: 18281 },
  famtour: { name: 'Famtour Alanya', site: 'famtouralanya.com', licence: 2234 },
  'go-lycia': { name: 'Sea Kayak Türkiye', site: 'seakayakturkiye.com', licence: 19156 },
  'kekova-travel': { name: 'Kekova Travel', site: 'kekovatekneturu.com', licence: 8812 },
  'likya-nature': { name: 'Likya Nature Travel', site: 'likyanaturetravel.com', licence: 13875 },
  'local-explore': { name: 'Local Explore Tours', site: 'localexploretours.com', licence: 17622 },
  minister: { name: 'Minister Tours', site: 'ministertours.com', licence: 5665 },
  'nature-sea': { name: 'Nature and Sea Travel', site: 'natureandseatravel.com', licence: 17108 },
  novaraft: { name: 'NovaRaft', site: 'novaraft.com', licence: 6543 },
  raftingo: { name: 'Raftingo', site: 'raftingo.com', licence: 14082 },
  'side-boat': { name: 'Side Boat Trips', site: 'sideboattrips.com', licence: 11294 },
  'side-turkey': { name: 'SideTurkey', site: 'side-turkey.com', licence: 11294 },
  solymos: { name: 'Solymos Travel', site: 'solymostravel.com', licence: 1464 },
  'tatil-sihirbazi': { name: 'Kaş & Kalkan Tours', site: 'kaskalkantours.com', licence: 13449 },
  teovento: { name: 'Teovento Yachting', site: 'kemeryachtrental.com', licence: 12451 },
  'tour-antalya': { name: 'Tour Antalya', site: 'tourantalya.com', licence: 14799 },
  tursay: { name: 'Tursay Travel', site: 'tursaytravel.com', licence: 8992 },
  vigo: { name: 'Vigo Tours', site: 'vigotours.com', licence: 4663 },
  xanthos: { name: 'Xanthos Travel', site: 'xanthostravel.com', licence: 1342 },
  zest: { name: 'Zest Travel', site: 'olimpostatil.com', licence: 4652 },
  batin: { name: 'Batın Boat Tours', site: 'batinboat.com', runs: 'Own boats' },
  nortical: { name: 'Nortical Yachting', site: 'norticalyachting.com', runs: 'Own yachts' },
  'ramazan-kaptan': { name: 'Ramazan Kaptan', site: 'ramazankaptan.com', runs: 'Own boat' },
  'tuncay-kaptan': { name: 'Tuncay Kaptan', site: 'adrasanturteknesi.com', runs: 'Own boat' },
  'goynuk-canyon': { name: 'Göynük Canyon', site: 'goynukcanyon.com', runs: 'Runs the canyon entrance' },
  'berke-ranch': { name: 'Berke Ranch', site: 'hotelberke.com', runs: 'Hotel with its own stables' },
  'alis-diving': { name: 'Alis Diving', site: 'alisdivingkemer.com', runs: 'Dive centre' },
  apollo: { name: 'Apollo Diving Center', site: 'apollodivingcenter.com', runs: 'Dive centre' },
  'kas-diving': { name: 'Kaş Diving', site: 'kas-diving.com', runs: 'Dive centre' },
  'kalkan-dive': { name: 'Kalkan Dive Centre', site: 'kalkandiving.com', runs: 'Dive centre' },
  naturablue: { name: 'Naturablue', site: 'naturablue.com', runs: 'Dive centre' },
  'scuba-side': { name: 'Scuba Side', site: 'scubaside.com', runs: 'Dive centre' },
  subaqua: { name: 'SubAqua', site: 'subaquadive.com', runs: 'Dive centre' }
};

const kinds = [
  {
    slug: 'boat-trips', label: 'Boat trips', icon: 'boat', photo: 'tours-suluada-boats',
    h1: 'Boat trips in Antalya', sub: 'Islands, caves & a green lake',
    line: 'Kekova, Suluada, Alanya’s caves and private yachts',
    seo_title: 'Antalya Boat Trips: Kekova, Suluada, Green Canyon',
    seo_description: 'Choose a boat trip in Antalya: Kekova, Suluada, Düden waterfall from the sea, Green Canyon or a private yacht, with who runs each one, prices and season.',
    lead: 'Most sea boats rest from November to April. The lake boats on Green Canyon sail all winter.',
    cards: [
      { id: 'green-canyon', title: 'Green Canyon lake', photo: 'tours-green-canyon', where: 'From Side, Belek or Alanya', time: 'A full day', winter: true, season: 'Winter: Mondays and Thursdays with Side Boat Trips',
        text: 'A calm lake between cliffs, with a swim stop and lunch. Easy with children and grandparents.', read: 'green-canyon-boat-trip',
        offers: [
          o('side-boat', 'https://sideboattrips.com/en/tours/green-canyon-boat-tour', '€33', 'Winter days run to 31 March 2027'),
          o('excursionside', 'https://www.excursionside.com/excursion/green-canyon-boat-trip/', '€32', 'Side hotels'),
          o('alanya-tours', 'https://alanyatours.org/en/tour/green-canyon-boat-tour', '€30', 'Alanya, Side, Belek and Antalya hotels'),
          o('minister', 'https://www.ministertours.com/en/alanya/green-canyon', '£25', 'Alanya hotels')] },
      { id: 'kekova', title: 'Kekova and the sunken city', photo: 'tours-kekova-kalekoy', where: 'From Kaş, Kalkan or Üçağız', time: '7 to 9 hours', season: 'Mostly April to October',
        text: 'Float past sunken Lycian walls and walk up to the castle village of Kaleköy.', read: 'kekova-boat-trips',
        offers: [
          o('batin', 'https://batinboat.com/en/kekova-boat-trip/', '$55', 'By sea all the way from Kaş harbour, 10:00 to 18:00'),
          o('xanthos', 'https://xanthostravel.com/en/tur/tekne-turu', '€50', 'Kaş hotel pick-up, on to Aperlai'),
          o('define', 'https://definetours.com/kekova-boat-trips', '£50', 'From Kalkan by road and boat'),
          o('kekova-travel', 'https://kekovatekneturu.com/tur/ucagiz-kekova-gunluk-tekne-gezisi/', '1,700 TL', 'From Üçağız harbour')] },
      { id: 'suluada', title: 'Suluada island', photo: 'tours-suluada-island', where: 'From Adrasan', time: '10:00 to 17:00', season: 'April or May to October or November',
        text: 'White sand and very clear water, with lunch on board. The boats leave from Adrasan, not Antalya.', read: 'suluada-boat-trip',
        offers: [
          o('ramazan-kaptan', 'https://www.ramazankaptan.com/tekneturlari', '900 TL', 'Every day, April to November'),
          o('tuncay-kaptan', 'https://adrasanturteknesi.com/adrasan-tekne-turu', '', 'May to October'),
          o('zest', 'https://www.olimpostatil.com/en/suluada-boat-tour/', '', 'Can arrange a transfer from Antalya')] },
      { id: 'duden-from-the-sea', title: 'Düden waterfall from the sea', photo: 'lower-duden-coast', where: 'From Antalya city', time: 'About 6 hours', season: 'Ask for dates: they change with the season',
        text: 'The river drops off the cliff straight into the sea, and the boat stops in front of it.', read: 'antalya-boat-trips',
        offers: [
          o('antalya-boat', 'https://www.antalya-boat.com/relaks-tekne-turu', '1,500 TL', 'The quiet boat: no foam party. Transfer and lunch included, 2027 price'),
          o('nortical', 'https://norticalyachting.com/en/tours/antalya-morning', '€1,250 per boat', 'Private yacht, up to 6 people'),
          o('aya', 'https://www.ayayachting.com/tours/antalya-private-boat-tour-to-waterfall-and-island', '', 'Private boat, with Sıçan Island')] },
      { id: 'phaselis-by-yacht', title: 'Phaselis by private yacht', photo: 'phaselis-harbour', where: 'From Kemer marina', time: '5 to 6 hours', season: 'May to October; winter on request',
        text: 'Swim in the bays of an ancient harbour town, with lunch on board and no other guests.', read: 'kemer-to-olympos-coast-road',
        offers: [
          o('teovento', 'https://www.kemeryachtrental.com/kemer-phaselis-private-yacht-tour', '€415 per boat', 'Lunch and fuel included'),
          o('nortical', 'https://norticalyachting.com/en/tours/morning', '€695 per boat', 'Up to 6 people, Kemer hotel pick-up')] },
      { id: 'alanya-caves', title: 'Alanya castle and sea caves', photo: 'tours-alanya-harbour', where: 'From Alanya harbour', time: 'About 5 hours', season: 'Ask for winter dates',
        text: 'Under the castle walls to the Pirates’, Lovers’ and Phosphorus caves, with swim stops. Both are quiet boats, not party boats.', read: 'alanya-in-a-day',
        offers: [
          o('minister', 'https://www.ministertours.com/en/alanya/relax-boat-tour', '£17', 'Transfer and lunch included, 2026 price'),
          o('alanya-tours', 'https://alanyatours.org/en/tour/alanya-relax-boat-tour', '€30', 'Transfer and lunch included')] },
      { id: 'kalkan-bays', title: 'Kalkan’s bays', photo: 'kalkan-harbour', where: 'From Kalkan harbour', time: '10:30 to 17:00', season: 'May to October',
        text: 'Mouse Island, Aquarium Bay and a mud bath on the beach, with lunch on board.', read: 'things-to-do-in-kalkan',
        offers: [o('define', 'https://definetours.com/en/kalkan-boat-trips', '£35', 'Shared or private boats')] },
      { id: 'side-private-boat', title: 'Your own boat in Side', photo: 'tours-side-harbour', where: 'From Side harbour or the Manavgat River', time: 'About 6 hours', season: 'April to November',
        text: 'A yacht or a wooden gulet for your group only, along the Side coast and into the river mouth.', read: 'things-to-do-in-side',
        offers: [
          o('excursionside', 'https://www.excursionside.com/excursion/side-private-gulet-tour/', '€440 per boat', 'Gulet, up to 6 people; more guests cost extra'),
          o('side-boat', 'https://sideboattrips.com/en/tours/luxury-motor-yacht-full-day', '€640 per boat', 'Motor yacht with crew and a meal')] },
      { id: 'manavgat-river', title: 'Manavgat river boat', photo: 'manavgat-waterfall', where: 'From Side and Manavgat', time: 'A full day', season: 'Mondays and Thursdays; ask for winter dates',
        text: 'A slow boat to where the river meets the sea, with lunch and a stop at the waterfall.', read: 'manavgat-river-boat-trip',
        offers: [o('excursionside', 'https://www.excursionside.com/excursion/side-manavgat-boat-trip/', '€18', 'Side hotel pick-up; waterfall ticket extra')] }
    ],
    tips: ['Ask what kind of boat it is. “Pirate” boats often mean loud music and foam.', 'Ask if lunch, drinks and the hotel transfer are in the price.', 'With a captain’s own boat, ask to see its tourism certificate and insurance.'],
    read: ['antalya-boat-trips', 'suluada-boat-trip', 'green-canyon-boat-trip']
  },
  {
    slug: 'day-trips', label: 'Big day trips', icon: 'bus', photo: 'tours-pamukkale-walk',
    h1: 'Day trips from Antalya', sub: 'Pamukkale, Cappadocia & Kekova by coach',
    line: 'Pamukkale, Cappadocia, Demre and the city tour',
    seo_title: 'Day Trips From Antalya: Tours, Prices and Who Runs Them',
    seo_description: 'Guided day trips from Antalya, Side, Belek and Alanya: Pamukkale, Cappadocia, Demre and Kekova, waterfalls and Sagalassos, with prices and licensed agencies.',
    lead: 'Someone else drives. Most of these run in winter too, on fewer days.',
    cards: [
      { id: 'pamukkale', title: 'Pamukkale in a day', photo: 'commons-pamukkale-terraces', where: 'From Antalya, Side, Belek or Alanya', time: '12 to 13 hours', winter: true, season: 'All year',
        text: 'White terraces, warm pools and the Roman city above them. It is a long day in a coach.', read: 'antalya-to-pamukkale-day-trip',
        offers: [
          o('antalya-daily', 'https://www.antalyadailytours.com/trip/antalya-pamukkale-hierapolis-tour/', '€39', 'Site ticket extra'),
          o('dopamin', 'https://dopamintravel.com.tr/turlar/pamukkale', 'about €65', 'Every day, site ticket included'),
          o('side-turkey', 'https://side-turkey.com/en/regions/side/pamukkale-day-tour-from-side-discover-the-cotton-castle', '€60', 'From Side; Monday to Saturday until 28 February'),
          o('belek-excursion', 'https://belekexcursion.com/en/tours/pamukkale-saldalake/', '€79', 'From Belek with Lake Salda, tickets included')] },
      { id: 'cappadocia', title: 'Cappadocia in two days', photo: 'commons-goreme-cappadocia-love-valley', where: 'From Antalya, Side or Alanya', time: '2 days, 1 night', season: 'Ask for winter dates',
        text: 'Fairy chimneys and an underground city, with one hotel night. You leave before sunrise.', read: 'antalya-to-cappadocia',
        offers: [
          o('antalya-daily', 'https://www.antalyadailytours.com/trip/antalya-cappadocia-2-day-tour/', '€69', 'Balloon and lunches extra'),
          o('side-turkey', 'https://side-turkey.com/en/regions/side/2-day-cappadocia-tour-from-side-a-legendary-journey-to-the-fairy-chimneys', '€75', 'Tuesdays and Fridays'),
          o('tour-antalya', 'https://tourantalya.com/tours/cappadocia-2-day-tour/', '€80', 'From Alanya, Tuesdays and Fridays'),
          o('vigo', 'https://vigotours.com/antalya-turkey/3-day-trip-to-cappadocia-from-antalya', '€149', 'Three days, 1 April to 15 November 2027')] },
      { id: 'demre-kekova', title: 'Myra, St Nicholas and Kekova', photo: 'myra-rock-tombs', where: 'From Antalya, Belek or Kemer', time: '9 to 13 hours', winter: true, season: 'All year, on set days',
        text: 'Rock tombs, the church of the real Santa Claus and a boat over the sunken city.', read: 'myra-and-st-nicholas-church-demre',
        offers: [
          o('antalya-daily', 'https://www.antalyadailytours.com/trip/antalya-day-tour-demre-myra-kekova/', '€50', 'All year; site tickets extra'),
          o('vigo', 'https://vigotours.com/antalya-turkey/excursion-from-antalya-to-kekova-sunken-city', '€59', 'Sundays, all of 2027; site tickets extra'),
          o('dopamin', 'https://dopamintravel.com.tr/turlar/myra-kekova-stnicolas', 'about €85', 'Wednesdays and Sundays, tickets included'),
          o('belek-excursion', 'https://belekexcursion.com/en/tours/demre-myra-kekova/', '€79', 'From Belek, tickets included')] },
      { id: 'city-and-waterfalls', title: 'Antalya city and waterfalls', photo: 'duden-waterfall', where: 'From Antalya, Belek or Side', time: '8 to 10 hours', winter: true, season: 'All year with Dopamin Travel',
        text: 'Düden waterfall, the old town and lunch. Good for a first day out of a beach hotel.', read: 'waterfalls-in-antalya',
        offers: [
          o('antalya-daily', 'https://www.antalyadailytours.com/trip/antalya-city-tour/', '€25', 'Boat trip €6 extra'),
          o('dopamin', 'https://dopamintravel.com.tr/turlar/antalya-city', 'about €30', 'Every day, with a 1-hour boat trip; in winter pick-up only from central Antalya, Kundu, Belek and Kadriye'),
          o('belek-excursion', 'https://belekexcursion.com/en/tours/antalya-city-tour-with-waterfalls/', '€33', 'From Belek hotels'),
          o('side-turkey', 'https://side-turkey.com/en/regions/antalya/antalya-city-tour-from-side-explore-historical-and-natural-wonders', '€43', 'From Side, four days a week')] },
      { id: 'sagalassos', title: 'Sagalassos, the city in the clouds', photo: 'commons-sagalassos-antonine-nymphaeum', where: 'From Antalya', time: '5 to 7 hours', season: 'Ask for winter dates',
        text: 'A Roman fountain that still runs, high in the mountains. Private tours only.', read: 'sagalassos-day-trip-from-antalya',
        offers: [
          o('nature-sea', 'https://natureandseatravel.com/st_tour/private-sagalassos/', 'from €99', 'Ask if that is per person or per group'),
          o('solymos', 'https://solymostravel.com/st_tour/sagalassos-ancient-city-tour-2/', 'from €400', 'Ask if that is per person or per group')] }
    ],
    tips: ['Add the site tickets. The cheaper tours often leave them out.', 'Ask for your own pick-up time: Side and Alanya leave hours before Antalya.', 'Ask how long you get at the sight, and about shopping stops.'],
    read: ['antalya-excursions', 'antalya-tours-january-february', 'winter-day-trips-from-antalya']
  },
  {
    slug: 'rafting-and-canyons', label: 'Rafting & canyons', icon: 'waves', photo: 'tours-koprulu-rafting',
    h1: 'Rafting and canyon tours', sub: 'Cold rivers, deep gorges',
    line: 'Köprülü rafting, canyoning, ziplines and gorge walks',
    seo_title: 'Antalya Rafting & Canyon Tours: Köprülü, Göynük',
    seo_description: 'Rafting in Köprülü Canyon, canyoning, ziplines, Göynük and Saklıkent gorge: which companies run the tours, prices, minimum ages and what is open in winter.',
    lead: 'The main season is April to October. In winter the river runs only when the weather allows.',
    cards: [
      { id: 'koprulu-rafting', title: 'Rafting in Köprülü Canyon', photo: 'commons-koprulu-kanyon-national-park', where: 'From hotels between Antalya and Alanya', time: '2.5 to 3 hours on the river', season: 'April to October; winter if the weather allows',
        text: 'About 14 km of easy rapids and cold, clear water, with lunch by the river.', read: 'koprulu-canyon-rafting',
        offers: [
          o('raftingo', 'https://www.raftingo.com/', '800 TL', '1,100 TL with hotel transfer, 2027 price; from age 5'),
          o('novaraft', 'https://www.novaraft.com/en/antalya-rafting-tour/268/1', '', '1 April to 1 November; from age 7')] },
      { id: 'koprulu-canyoning', title: 'Canyoning at Köprülü', photo: 'sight-koprulu-canyon-2', where: 'Near the Oluk Bridge', time: 'About 1 hour', season: 'Summer; winter only in good weather',
        text: 'Scramble, swim and slide through a side canyon with a guide and a helmet.', read: 'canyons-near-antalya',
        offers: [
          o('raftingo', 'https://www.raftingo.com/kanyoning-turu-antalya', '800 TL', 'Without transfer, 2027 price; from age 7'),
          o('novaraft', 'https://www.novaraft.com/en/tour/canyoning-rafting-combo', '', 'With rafting, 1 May to 15 September; from age 14')] },
      { id: 'goynuk', title: 'Göynük Canyon walk and swim', photo: 'tours-goynuk-pool', where: 'Near Kemer', time: '3 hours', season: 'Closed for winter',
        text: 'Wade and swim up a narrow gorge with a guide. There is a zipline at the entrance too.', read: 'things-to-do-in-kemer',
        offers: [
          o('goynuk-canyon', 'https://www.goynukcanyon.com/tr/tours/kanyon-safari-bileti', '€25', 'Helmet, life jacket and boots included; from age 6'),
          o('goynuk-canyon', 'https://www.goynukcanyon.com/tr/tours/zipline-bileti', '€25', 'Zipline, 20 to 100 kg')] },
      { id: 'saklikent', title: 'Saklıkent gorge', photo: 'tours-saklikent', where: 'From Kaş or Kalkan', time: 'A full day', season: 'April to October',
        text: 'An open-top drive through the villages to a deep, narrow gorge, with lunch and a beach stop.', read: 'kalkan-day-trips-tlos-pinara-saklikent',
        offers: [
          o('tatil-sihirbazi', 'https://kaskalkantours.com/kas-kalkan-saklikent-safari/', '', '1 April to 30 October'),
          o('xanthos', 'https://www.xanthostravel.com/en/tur/jip-safari', '€50', 'From Kaş hotels; site tickets extra'),
          o('aslar', 'https://aslarturizm.com/tur/saklikent/', '', 'Gorge tickets and lunch included')] },
      { id: 'koprulu-zipline', title: 'Zipline over the river', photo: 'place:oluk-bridge', where: 'Köprülü Canyon', time: 'About 20 minutes', season: 'Ask for winter dates',
        text: '300 metres out and 300 back, about 15 metres above the Köprüçay.', read: 'koprulu-canyon-rafting',
        offers: [o('raftingo', 'https://www.raftingo.com/zipline-turu-antalya', '500 TL', '20 to 115 kg; also sold with rafting')] }
    ],
    tips: ['Tell them the age of your youngest child. Each company has its own limit.', 'Ask if photos, water shoes and drinks cost extra.', 'Rafting companies need a permit for this activity. Ask to see it.'],
    read: ['koprulu-canyon-rafting', 'canyons-near-antalya', 'kalkan-day-trips-tlos-pinara-saklikent']
  },
  {
    slug: 'jeep-quad-and-bike', label: 'Jeep, quad & bike', icon: 'buggy', photo: 'tours-forest-jeep',
    h1: 'Jeep, quad and bike tours', sub: 'Dusty tracks into the Taurus',
    line: 'Jeep safaris, quads, buggies, bikes and horses',
    seo_title: 'Antalya Jeep Safari, Quad & Buggy Tours Compared',
    seo_description: 'Jeep safaris from Antalya, Side and Alanya, quad and buggy rides, bike days in Kaş and horse riding near Kemer, with companies, prices and driving ages.',
    lead: 'Jeeps run in winter as well. You will get dusty in summer and muddy in January.',
    cards: [
      { id: 'tazi-canyon', title: 'Jeep to Tazı Canyon', photo: 'place:tazi-canyon', where: 'From hotels between Kemer and Alanya', time: 'Half a day or a full day', winter: true, season: 'All year, except on rainy days',
        text: 'Forest roads to the famous cliff-edge view. Raftingo adds the Roman theatre at Selge.', read: 'jeep-safari-antalya',
        offers: [
          o('raftingo', 'https://www.raftingo.com/antalya-jeep-safari', '1,800 TL', 'About 4 hours with lunch, 2027 price; transfer 300 TL'),
          o('dopamin', 'https://dopamintravel.com.tr/turlar/jeep-safari', 'about €40', 'Hotel transfer and lunch included')] },
      { id: 'taurus-from-antalya', title: 'Taurus villages from Antalya', photo: 'tours-forest-jeep', where: 'From Konyaaltı, the centre, Lara and Kundu', time: '7 hours', winter: true, season: 'All year: Tuesday, Wednesday, Friday and Saturday',
        text: 'Open jeeps on mountain tracks, with a stop for lunch.', read: 'jeep-safari-antalya',
        offers: [o('vigo', 'https://vigotours.com/antalya-turkey/antalya-jeep-safari-taurus-mountains', '€39', 'Hotel transfer and lunch included')] },
      { id: 'from-alanya', title: 'Dim River from Alanya', photo: 'tours-dim-river', where: 'From Alanya hotels', time: '7 hours', season: 'Ask for winter dates',
        text: 'Open Land Rovers into the hills, then a stop by the cold Dim River.', read: 'things-to-do-in-alanya',
        offers: [o('minister', 'https://www.ministertours.com/en/alanya/jeep-safari', '£16', 'Lunch included, 2026 price; cave ticket extra')] },
      { id: 'sapadere', title: 'Sapadere Canyon from Alanya', photo: 'place:sapadere-canyon', where: 'From Alanya hotels', time: '7 hours', season: 'Ask for winter dates',
        text: 'A banana garden, an old bridge for a swim and a walkway through the canyon.', read: 'canyons-near-antalya',
        offers: [o('tursay', 'https://tursaytravel.com/alanya-sapadere-canyon-tour/', '€25', 'Canyon ticket and lunch included, 2026 price')] },
      { id: 'from-side', title: 'Jeep and boat from Side', photo: 'manavgat-waterfall', where: 'From Side hotels', time: 'About 7 hours', season: 'Ask for winter dates',
        text: 'Open jeeps, Manavgat waterfall and an hour on a boat. It also stops at a zoo.', read: 'things-to-do-in-side',
        offers: [o('tursay', 'https://tursaytravel.com/side-jeep-safari-tour/', '€25', 'Lunch included, 2026 price')] },
      { id: 'quad', title: 'Quad safari', photo: '', where: 'From Antalya, Belek, Side or Alanya', time: '2 to 4 hours', season: 'Ask for winter dates',
        text: 'A short, noisy, dusty ride on forest tracks. The minimum driving age is 15 at Dopamin’s base.', read: 'jeep-safari-antalya',
        offers: [
          o('dopamin', 'https://dopamintravel.com.tr/turlar/quad-bike', 'about €40 per quad', 'From Antalya and Belek'),
          o('tursay', 'https://tursaytravel.com/side-quad-atv-safari-tour/', '€25 per driver', 'From Side, 2026 price; passenger €10'),
          o('minister', 'https://www.ministertours.com/en/alanya/quad-biking', '£20 per driver', 'From Alanya, 2026 price; passenger £5')] },
      { id: 'buggy', title: 'Buggy by the river', photo: 'sight-koprulu-canyon-1', where: 'Köprülü Canyon', time: 'About 50 minutes', season: 'Ask for winter dates',
        text: 'Drive a buggy beside the Köprüçay. You must be 18 to drive.', read: 'koprulu-canyon-rafting',
        offers: [
          o('raftingo', 'https://www.raftingo.com/buggy-safari-turlari', '1,000 TL', 'Shared buggy; no transfer'),
          o('novaraft', 'https://www.novaraft.com/en/tour/buggy-safari-rafting-combo', '', 'With rafting, 1 April to 1 November')] },
      { id: 'bike-from-kas', title: 'Bike days from Kaş', photo: 'tours-kas-bay', where: 'From Kaş', time: 'Most of a day', season: 'Ask for winter dates',
        text: 'A van takes you up. Then ride down through mountain villages with a guide.', read: 'things-to-do-in-kas',
        offers: [
          o('dragoman', 'https://dragoman-turkey.com/outdoor-activities/gursu-dirgenler-bike-tour/', '€60', '28 km, the first 20 km downhill'),
          o('xanthos', 'https://www.xanthostravel.com/en/tur/dag-bisikleti', '€60', 'Bike, helmet and village lunch included')] },
      { id: 'horse-riding', title: 'Horse riding near Kemer', photo: '', where: 'Kuzdere, near Çamyuva', time: '1 to 4 hours', season: 'Ask for winter dates',
        text: 'Forest rides from a hotel’s own stables. Not a guest there? Ask before you go.', read: 'things-to-do-in-kemer',
        offers: [o('berke-ranch', 'https://hotelberke.com/en/ranch/', '1,250 TL per hour', 'Forest ride; riders up to 95 kg')] }
    ],
    tips: ['Ask if you drive or only ride along. On most jeep tours a driver takes the wheel.', 'Ask about seat belts, helmets and insurance.', 'Bring sunglasses and clothes you don’t mind getting dirty.'],
    read: ['jeep-safari-antalya', 'canyons-near-antalya', 'things-to-do-in-alanya']
  },
  {
    slug: 'diving-and-kayaking', label: 'Diving & kayaking', icon: 'fish', photo: 'tours-kas-divers',
    h1: 'Diving and sea kayaking', sub: 'Wrecks, reefs & a sunken city',
    line: 'First dives, wreck dives and kayaks over Kekova',
    seo_title: 'Diving & Sea Kayaking in Antalya: Kaş, Kekova, Kemer',
    seo_description: 'Try your first dive in Kaş, Kalkan, Kemer or Side, dive the Kaş wrecks, or paddle over the sunken city at Kekova, with companies, prices and minimum ages.',
    lead: 'Kaş is the best base. One dive centre and one kayak company there work all year.',
    cards: [
      { id: 'first-dive-kas', title: 'Your first dive in Kaş', photo: 'tours-kas-bay', where: 'From Kaş harbour', time: 'Half a day or a day', winter: true, season: 'All year with Dragoman; others April to November',
        text: 'No certificate needed. One instructor stays with you, down to about 5 metres.', read: 'diving-in-kas',
        offers: [
          o('dragoman', 'https://dragoman-turkey.com/diving/try-dive/', '€50', 'One guest, one instructor'),
          o('subaqua', 'https://www.subaquadive.com/en/prices/', '€50', 'Friends can join the boat for €25; 2026 price'),
          o('kas-diving', 'https://www.kas-diving.com/en/discovery-scuba-dive/', '€60', 'A day on the boat; from age 12'),
          o('apollo', 'https://www.apollodivingcenter.com/', '', 'April to November; from age 12')] },
      { id: 'boat-dives-kas', title: 'Wreck and reef dives in Kaş', photo: 'tours-kas-divers', where: 'From Kaş harbour', time: 'One or two dives a day', winter: true, season: 'All year with Dragoman',
        text: 'For certified divers: a sunken plane, wrecks and reefs in clear water.', read: 'diving-in-kas',
        offers: [
          o('dragoman', 'https://dragoman-turkey.com/diving/', '€39', 'One dive with equipment'),
          o('subaqua', 'https://www.subaquadive.com/en/prices/', '€40', 'One dive with equipment'),
          o('kas-diving', 'https://www.kas-diving.com/en/divepackages/', '€53', 'One dive with equipment, 2027 price'),
          o('naturablue', 'https://www.naturablue.com/en/aboutus', '', 'Boats leave at 10:00 and 15:00')] },
      { id: 'kayak-kekova', title: 'Kayak over the sunken city', photo: 'tours-kekova-kalekoy', where: 'From Üçağız, with transfer from Kaş', time: '5 to 7 hours', winter: true, season: 'All year with Sea Kayak Türkiye',
        text: 'About 8 km of calm paddling past sunken walls and Kaleköy castle. Beginners are welcome.', read: 'kekova-boat-trips',
        offers: [
          o('go-lycia', 'https://www.seakayakturkiye.com/', '€40', 'Transfer from Kaş €10 extra'),
          o('dragoman', 'https://dragoman-turkey.com/sea-kayak/kekova-classic/', '€45', 'Transfer from Kaş included; from age 6'),
          o('xanthos', 'https://www.xanthostravel.com/en/tur/deniz-kanosu', '', 'Lunch and transfer included')] },
      { id: 'kayak-aperlai', title: 'The long paddle to Aperlai', photo: 'area-demre-2', where: 'From Üçağız or Kaş', time: '9 to 10 hours', winter: true, season: 'All year with Sea Kayak Türkiye',
        text: 'About 15 km to a half-sunken Lycian town with no road. For fit paddlers.', read: 'kekova-boat-trips',
        offers: [
          o('go-lycia', 'https://www.seakayakturkiye.com/grand-tour-aperlai', '€75', 'Transfer from Kaş €10 extra'),
          o('dragoman', 'https://dragoman-turkey.com/sea-kayak/kekova-west/', '€80', 'Transfer and lunch included; age 12 and up')] },
      { id: 'kayak-olympos', title: 'Olympos sea caves by kayak', photo: 'tours-olympos-beach', where: 'From Olympos beach', time: 'About 3 hours', season: 'Ask for dates',
        text: 'Paddle along the cliffs with a guide, a mask and a snorkel. You need to be able to swim.', read: 'cirali-and-olympos-where-to-stay-eat-walk',
        offers: [o('zest', 'https://www.olimpostatil.com/olympos-kano-turu/', '', 'Starts at 10:00 and 14:00')] },
      { id: 'first-dive-resorts', title: 'First dives in Kemer, Side and Kalkan', photo: 'kemer-marina', where: 'Close to the big beach resorts', time: 'Half a day or a day', season: 'Side: April to November. Ask the others',
        text: 'Staying in a resort? These three start close to the hotels.', read: 'things-to-do-in-kemer',
        offers: [
          o('alis-diving', 'https://alisdivingkemer.com/courses/', '€40', 'Kemer: two dives, lunch and transfer; from age 12'),
          o('kalkan-dive', 'https://www.kalkandiving.com/courses/discover-scuba', '£60', 'Kalkan: two dives from the shore; from age 12'),
          o('scuba-side', 'https://www.scubaside.com/dalislar', '', 'Side: pool session and two sea dives')] }
    ],
    tips: ['Don’t dive if you will fly the next day. Ask the centre how long to wait.', 'Tell them about asthma, ear or heart problems before you book.', 'You can’t swim or dive over the sunken city itself. You look from the boat or kayak.'],
    read: ['diving-in-kas', 'kekova-boat-trips', 'can-you-swim-in-antalya-in-winter-weather-sea-temperature-guide']
  },
  {
    slug: 'mountains-and-sky', label: 'Mountains & sky', icon: 'mountain', photo: 'tours-tahtali-from-sea',
    h1: 'Hiking, cable car and paragliding', sub: 'From the Lycian Way to 2,365 metres',
    line: 'Lycian Way walks, Tahtalı and tandem flights',
    seo_title: 'Antalya Hiking Tours, Cable Car & Paragliding',
    seo_description: 'Guided day hikes on the Lycian Way, the Tahtalı cable car with hotel pick-up and tandem paragliding above Tekirova: companies, prices and seasons.',
    lead: 'Spring, autumn and mild winter days are best for walking. Flights and the cable car depend on the wind.',
    cards: [
      { id: 'lycian-way-phaselis', title: 'Lycian Way to Phaselis', photo: 'phaselis-harbour', where: 'From Antalya', time: 'About 4 hours on foot', winter: true, season: 'All year',
        text: 'A coast path through pine woods to the ruins of Phaselis, with a licensed guide.', read: 'lycian-way-near-antalya',
        offers: [o('likya-nature', 'https://www.likyanaturetravel.com/en/antalya-tours/daily-hiking-tour-throughout-the-year.html', '', '11 km; transfer included')] },
      { id: 'cable-car', title: 'Tahtalı cable car with pick-up', photo: 'commons-cable-car-antalya', where: 'From Antalya, Belek or Kemer', time: '4 to 5 hours', season: 'Ask on the day: it stops in strong wind',
        text: 'Hotel pick-up and a ticket to the top of Mount Tahtalı, with the whole coast below you.', read: 'things-to-do-in-kemer',
        offers: [o('antalya-daily', 'https://www.antalyadailytours.com/trip/antalya-olympos-cable-car/', '€59', 'Return ticket included')] },
      { id: 'tandem-tahtali', title: 'Tandem paragliding from Tahtalı', photo: 'tours-tahtali-from-sea', where: 'Pick-up from Beldibi to Tekirova', time: '25 to 40 minutes in the air', season: 'Ask for dates: it depends on the wind',
        text: 'Ride up by cable car, then fly down to Tekirova beach with a pilot.', read: 'things-to-do-in-kemer',
        offers: [o('escape', 'https://escape2olympos.com/', '', 'Cable car ticket and insurance included')] },
      { id: 'lycian-way-kas', title: 'Lycian Way from Kaş', photo: 'tours-lycian-way', where: 'From Kaş', time: '4 hours or more', season: 'Ask for dates; spring and autumn are cooler',
        text: 'Start at a hidden cove and walk the cliffs back to town, with a swim on the way.', read: 'things-to-do-in-kas',
        offers: [
          o('dragoman', 'https://dragoman-turkey.com/outdoor-activities/ufakdere-to-kas-hike/', '€55', 'From 4 people'),
          o('xanthos', 'https://www.xanthostravel.com/en/tur/trekking', '€50', 'Guide, lunch and transfer included')] },
      { id: 'cedar-forest', title: 'Cedar forest above Kaş', photo: 'commons-07580-kemerkoy-kas-antalya-turkey-panoramio', where: 'From Kaş', time: 'About 13 km', season: 'Ask for dates: snow is possible in winter',
        text: 'A cool day at 1,850 metres among old cedars. A good escape from August.', read: 'elmali-and-bey-mountains-day-trip',
        offers: [o('dragoman', 'https://dragoman-turkey.com/outdoor-activities/kuruova-susuz-dag-ucoluk-plateau-hike/', '€65', 'From 4 people')] },
      { id: 'alanya-taurus', title: 'Taurus hike from Alanya', photo: 'alanya-castle', where: 'From Alanya hotels', time: '8 to 15 km', season: 'Sundays; ask for dates',
        text: 'A new route each week in the hills above Alanya, with a guide.', read: 'things-to-do-in-alanya',
        offers: [o('famtour', 'https://www.famtouralanya.com/tours/alanya-hiking-and-trekking-tours/', '€30', 'Transport and guide included; bring lunch')] },
      { id: 'aperlai-hike', title: 'Hike to Aperlai, boat back', photo: 'area-demre-1', where: 'From Kaş', time: '9:00 to 18:00', season: 'April to October',
        text: 'Walk about 15 km to a sunken harbour town, then come home by boat past Kekova.', read: 'lycian-way-near-antalya',
        offers: [o('tatil-sihirbazi', 'https://kaskalkantours.com/boat-tour-and-hiking-lycian-way/', '', 'Up to 8 people; lunch and boat included')] }
    ],
    tips: ['Ask for the distance and the climb in metres, not only “easy”.', 'Wear real shoes: the Lycian Way is rocky.', 'For a flight, ask to see the pilot’s licence and the company’s permit.'],
    read: ['lycian-way-near-antalya', 'elmali-and-bey-mountains-day-trip', 'saklikent-ski-day-trip-from-antalya']
  },
  {
    slug: 'history-and-old-town', label: 'History & old town', icon: 'landmark', photo: 'tours-side-temple-walk',
    h1: 'History and old town tours', sub: 'Roman stages, Lycian tombs, Ottoman lanes',
    line: 'Perge, Aspendos, Termessos, Patara and Kaleiçi',
    seo_title: 'Perge, Aspendos & Side Tours From Antalya, Compared',
    seo_description: 'Guided history tours from Antalya: Perge, Aspendos and Side, Termessos, Xanthos and Patara, and old town walks in Kaleiçi, with licensed agencies and prices.',
    lead: 'A good guide makes old stones talk. These work well in winter, when the sites are quiet.',
    cards: [
      { id: 'perge-aspendos-side', title: 'Perge, Aspendos and Side', photo: 'aspendos-theatre', where: 'From Antalya, Belek or Alanya', time: '8 to 9 hours', winter: true, season: 'All year',
        text: 'Three Roman cities and a waterfall in one easy day. Start here if you book only one.', read: 'perge-sillyon-aspendos-day-trip',
        offers: [
          o('antalya-daily', 'https://www.antalyadailytours.com/trip/antalya-perge-aspendos-side-manavgat/', '€45', 'Lunch included; site tickets extra'),
          o('dopamin', 'https://dopamintravel.com.tr/turlar/perge-aspendos-side-manavgat', '€65', 'Every day; tickets and lunch included'),
          o('vigo', 'https://vigotours.com/antalya-turkey/excursion-from-antalya-to-perge-aspendos-side', '€75', 'Wednesday, Friday and Saturday; tickets and lunch included'),
          o('nature-sea', 'https://natureandseatravel.com/st_tour/perge-aspendos-side-waterfall/', '€75', 'Tickets and lunch included')] },
      { id: 'kaleici-walk', title: 'Kaleiçi walk and gözleme', photo: 'tours-kaleici-lane', where: 'Hadrian’s Gate, Antalya', time: '3 to 4 hours', season: 'Ask for your date',
        text: 'The old town with a guide, then learn to roll and fill your own gözleme for lunch.', read: 'kaleici-walking-route',
        offers: [o('local-explore', 'https://www.localexploretours.com/en/day-tours/antalya-kaleici-walking-tour-gozleme-making-experience', '', 'Private, in English')] },
      { id: 'termessos', title: 'Termessos in the mountains', photo: 'commons-termessos-theater', where: 'From Antalya', time: '4 to 5 hours', season: 'Ask for winter dates',
        text: 'A theatre on the edge of a cliff, reached by steep paths. Private tours only.', read: 'termessos-and-karain-cave-half-day-trip',
        offers: [
          o('nature-sea', 'https://natureandseatravel.com/st_tour/private-termessos-and-waterfall-tour/', 'from €120', 'Ask if that is per person or per group'),
          o('solymos', 'https://solymostravel.com/st_tour/termessos-duden-waterfall/', 'from €350', 'Ask if that is per person or per group')] },
      { id: 'xanthos-patara', title: 'Xanthos, Patara and Tlos', photo: 'patara-bouleuterion-exterior', where: 'From Kaş', time: '09:30 to 18:00', season: 'April to October',
        text: 'The Lycian capital, its parliament and rock tombs in one day.', read: 'letoon-and-xanthos-day-trip',
        offers: [
          o('tatil-sihirbazi', 'https://kaskalkantours.com/daily-lycian-culture-tour/', '', 'Tickets and lunch included; from 4 people'),
          o('xanthos', 'https://www.xanthostravel.com/en/tur/kultur-turlari', '', 'Tickets and lunch included')] },
      { id: 'aspendos-sillyon', title: 'Aspendos and quiet Sillyon', photo: 'place:sillyon-ancient-city', where: 'From Antalya', time: '8 hours', season: 'Ask for your date',
        text: 'The great theatre, then a hilltop city that few coaches visit. A private car and guide.', read: 'aspendos-beyond-the-theatre',
        offers: [o('local-explore', 'https://www.localexploretours.com/en/day-tours/antalya-a-journey-through-aspendos-sillyon-duden-waterfall', '', 'Tickets and lunch included')] },
      { id: 'perge-kursunlu', title: 'Perge, Aspendos and Kurşunlu', photo: 'kursunlu-waterfall', where: 'Ask if they collect from your resort', time: '6 hours', season: 'Every day; ask for winter dates',
        text: 'Two Roman cities and a waterfall in the woods. Shorter than the Side day.', read: 'waterfalls-in-antalya',
        offers: [o('side-turkey', 'https://side-turkey.com/en/regions/side/side-to-perge-aspendos-and-kursunlu-waterfall-tour-a-journey-through-time', '€50', 'Lunch included; site tickets extra')] }
    ],
    tips: ['Only licensed guides may guide in Türkiye. Ask for a guide with a licence card.', 'Ask which language the guide speaks on your day.', 'In winter the sites close early, so choose a morning start.'],
    read: ['perge-sillyon-aspendos-day-trip', 'termessos-and-karain-cave-half-day-trip', 'kaleici-walking-route']
  },
  {
    slug: 'food-and-village-life', label: 'Food & village life', icon: 'food', photo: 'tours-breakfast-table',
    h1: 'Food tours and village days', sub: 'Eat well, meet people',
    line: 'Old town food walks, a village day and dinner at home',
    seo_title: 'Antalya Food Tours, Village Days & Home Dinners',
    seo_description: 'Food tours in Antalya: a private old town food walk, gözleme making in Kaleiçi, a village day in Ormana and dinner with a Turkish family near Side.',
    lead: 'This is the smallest list, because we found few companies we could check. All four are small and personal.',
    cards: [
      { id: 'food-walk', title: 'Old town food walk', photo: 'commons-turkey-antalya-panoramio', where: 'Hadrian’s Gate, Antalya', time: '5 to 6 hours', season: 'Ask for your date',
        text: 'Eat your way through the bazaar and the old town with a private guide. Come hungry.', read: 'what-food-is-antalya-known-for-local-dishes-to-try',
        offers: [o('local-explore', 'https://www.localexploretours.com/en/day-tours/antalya-food-tour-local-turkish-cuisine', '', 'Starts at 10:00; food and soft drinks included')] },
      { id: 'gozleme', title: 'Make your own gözleme', photo: 'commons-antalya-kaleici-2', where: 'Kaleiçi, Antalya', time: '3 to 4 hours', season: 'Ask for your date',
        text: 'Walk the old town, then roll, fill and eat Türkiye’s favourite flatbread.', read: 'where-to-eat-in-kaleici',
        offers: [o('local-explore', 'https://www.localexploretours.com/en/day-tours/antalya-kaleici-walking-tour-gozleme-making-experience', '', 'Private, in English')] },
      { id: 'ormana', title: 'Ormana’s button houses', photo: 'area-ibradi-1', where: 'From Antalya', time: '8 to 10 hours', season: 'Ask if the cave is open',
        text: 'Stone and cedar houses, village lunch, tea in the coffeehouse and a cave with a lake.', read: 'caves-in-antalya',
        offers: [o('local-explore', 'https://www.localexploretours.com/en/day-tours/ibradi-ormana-altinbesik-cave-tour', '', 'Private; lunch and cave ticket included')] },
      { id: 'family-dinner', title: 'Dinner with a family near Side', photo: '', where: 'About 10 km from Side', time: 'From 18:30, 3 hours', season: 'Ask for your date',
        text: 'Home cooking at a family’s own table. You eat, they cook. You get there by taxi.', read: 'eating-in-sides-old-town',
        offers: [o('vigo', 'https://vigotours.com/side-turkey/authentic-turkish-family-dinner-near-side', '', 'From 2 people')] }
    ],
    tips: ['Say what you can’t eat when you book, not at the table.', 'Ask how many stops there are, and skip breakfast.', 'Want to go alone? Our market guide lists the right day for each district.'],
    read: ['turkish-breakfast-in-antalya', 'antalya-street-markets-by-day', 'what-food-is-antalya-known-for-local-dishes-to-try']
  }
];

const checked = '2026-12-31';
const used = new Set(kinds.flatMap(k => k.cards.flatMap(c => c.offers.map(x => x.by))));
for (const k of kinds) { k.checked = checked; k.count = new Set(k.cards.flatMap(c => c.offers.map(x => x.by))).size; }
// Sights whose page sends visitors to a ready-made tour: slug of the sight -> 'kind#card'.
const places = {
  'koprulu-canyon': 'rafting-and-canyons#koprulu-rafting', 'oluk-bridge': 'rafting-and-canyons#koprulu-zipline', 'goynuk-canyon': 'rafting-and-canyons#goynuk',
  'tazi-canyon': 'jeep-quad-and-bike#tazi-canyon', 'selge-ancient-city': 'jeep-quad-and-bike#tazi-canyon', 'sapadere-canyon': 'jeep-quad-and-bike#sapadere', 'dim-cave': 'jeep-quad-and-bike#from-alanya',
  'adrasan-beach': 'boat-trips#suluada', 'simena-castle-in-kalekoy': 'boat-trips#kekova', 'alanya-castle': 'boat-trips#alanya-caves', 'alanya-shipyard-tersane': 'boat-trips#alanya-caves',
  'manavgat-waterfall': 'boat-trips#manavgat-river', 'antalya-old-harbour': 'boat-trips#duden-from-the-sea', 'lara-beach': 'boat-trips#duden-from-the-sea',
  'phaselis-ancient-city': 'mountains-and-sky#lycian-way-phaselis', 'tahtali-olympos-cable-car': 'mountains-and-sky#cable-car', 'olympos-and-the-chimaera-flames': 'diving-and-kayaking#kayak-olympos',
  'myra-ancient-city': 'day-trips#demre-kekova', 'st-nicholas-church-demre': 'day-trips#demre-kekova', 'duden-waterfalls': 'day-trips#city-and-waterfalls',
  'perge-ancient-city': 'history-and-old-town#perge-aspendos-side', 'aspendos-theatre': 'history-and-old-town#perge-aspendos-side', 'side-ancient-city': 'history-and-old-town#perge-aspendos-side',
  'termessos': 'history-and-old-town#termessos', 'sillyon-ancient-city': 'history-and-old-town#aspendos-sillyon', 'kursunlu-waterfall-nature-park': 'history-and-old-town#perge-kursunlu',
  'patara-ancient-city': 'history-and-old-town#xanthos-patara', 'xanthos-ancient-city': 'history-and-old-town#xanthos-patara', 'kaleici-old-town': 'history-and-old-town#kaleici-walk', 'gate-of-hadrian': 'history-and-old-town#kaleici-walk',
  'ormana-village': 'food-and-village-life#ormana', 'altinbesik-cave': 'food-and-village-life#ormana'
};
module.exports = {
  checked, places, companies, kinds,
  register: 'https://online.tursab.org.tr/publicpages/embedded/agencysearch/en/',
  companyCount: new Set([...used].map(id => companies[id].licence || id)).size, // two names under one licence are one company
  tourCount: kinds.reduce((n, k) => n + k.cards.length, 0),
  winter: kinds.flatMap(k => k.cards.filter(c => c.winter).map(c => ({ title: c.title, season: c.season, icon: k.icon, href: `/tours/${k.slug}/#${c.id}` })))
};
