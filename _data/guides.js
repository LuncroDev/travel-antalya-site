// Practical guides: /airport-to-hotel/, /accessible-antalya/, /long-stay/.
// Every fact comes from a page in that guide's `sources`, opened on `checked`.
// Drive times come from the road graph in js/ta-core.js. Taxi sums are worked out from
// the council tariff in fares.json, shared with the planner, so change it there and every area follows.
// Before editing, read "Practical guides" in CONTENT-GUIDE.md.
const core = require('../js/ta-core');
const checked = '2026-12-24';
const a = (url, text) => `<a href="${url}"${/^http/.test(url) ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;

// ---------- 1. Airport to hotel ----------
const { taxi } = require('./fares.json');
const TARIFF = { city: { start: taxi.centre.open, km: taxi.centre.km }, outer: { start: taxi.outer.open, km: taxi.outer.km } };
const lira = n => (Math.round(n / 50) * 50).toLocaleString('en-GB');
const meter = (t, km) => TARIFF[t].start + TARIFF[t].km * km;
function area(x) {
  const l = core.leg('airport', x.node);
  const taxi = x.taxi === 'city' ? `about ${lira(meter('city', l.km))} TL` : x.taxi === 'range' ? `about ${lira(meter('city', l.km))} to ${lira(meter('outer', l.km))} TL` : 'agree a price first';
  return { ...x, km: core.kms(l.km), time: core.mins(l.min), min: l.min, taxiText: taxi };
}
const T2 = 'Landed at T2? Take the free shuttle to Domestic first.';
const areas = [
  { id: 'city', node: 'city', name: 'Kaleiçi & city centre', short: 'Kaleiçi & centre', taxi: 'city', hotels: '/hotels/?area=Kalei%C3%A7i',
    pick: 'The tram if you travel light. A taxi with big cases, because the old town is cobbled.',
    bus: `Tram towards Fatih, about 31 minutes to İsmetpaşa, the stop by Hadrian’s Gate. ${T2}`, busShort: 'Tram, 31 min',
    late: 'The last tram is listed at 00:05. Night bus 600G also passes the centre, but the only run we could confirm is 01:05.', lateOk: true },
  { id: 'konyaalti', node: 'konyaalti', name: 'Konyaaltı', short: 'Konyaaltı', taxi: 'city', hotels: '/hotels/?area=Konyaalt%C4%B1',
    pick: 'Bus 400 if one is due. It runs right along Atatürk Boulevard behind the beach. Otherwise a taxi.',
    bus: 'Bus 400 from T2 or Domestic, 50 to 65 minutes depending on your stop. Listed from about 07:40 to 01:25, roughly every 90 minutes.', busShort: 'Bus 400, 50 to 65 min',
    late: 'The last 400 is listed at 01:25. After that, a taxi.' },
  { id: 'lara', node: 'lara', name: 'Lara & Kundu', short: 'Lara & Kundu', taxi: 'city', hotels: '/hotels/?area=Lara%20%26%20Kundu',
    pick: 'A taxi. It’s the shortest ride of all, and no airport bus reaches the big Kundu resorts.',
    bus: 'Bus 800 from T2 or Domestic goes along Lara road: Düden Park in 31 minutes, TerraCity in 40. Listed from 06:45 to 23:45, about once an hour. It doesn’t go to Kundu.', busShort: 'Bus 800 to Lara road, 31 to 40 min. None to Kundu',
    late: 'A taxi. The last 800 is listed at 23:45.' },
  { id: 'belek', node: 'belek', name: 'Belek', short: 'Belek', taxi: 'range', hotels: '/hotels/?area=Belek',
    pick: 'Your hotel’s own transfer or a taxi. Ask the hotel first, some include it.',
    bus: `No direct bus. Tram to Meydan (22 minutes), then bus BA22 to Belek, about an hour. ${T2}`, busShort: 'Tram, then bus BA22. About 1 h 30 min plus the wait',
    late: 'Book the transfer before you fly. Don’t count on BA22 at night.' },
  { id: 'side', node: 'side', name: 'Side & Manavgat', short: 'Side', taxi: 'range', hotels: '/hotels/?area=Side',
    pick: 'A booked transfer. Buses mean two or three changes with your bags.',
    bus: `No direct bus. Tram to the bus station, the Otogar (50 minutes), then line MAN47 to Manavgat, about two hours. It has no stop called Side, so add a last short ride. ${T2}`, busShort: 'Tram, then bus MAN47 to Manavgat. About 3 h plus the wait',
    late: 'Book the transfer before you fly.' },
  { id: 'alanya', node: 'alanya', name: 'Alanya', short: 'Alanya', taxi: 'range', hotels: '/hotels/?area=Alanya',
    pick: `A booked transfer. Or look at flights to ${a('/blog/gazipasa-alanya-airport-guide/', 'Gazipaşa')}, the airport closer to town.`,
    bus: `No direct bus. Tram to the Otogar (50 minutes), then line AA01 to Alanya, 2 hours 25 minutes. ${T2}`, busShort: 'Tram, then bus AA01. About 3 h 15 min plus the wait',
    late: 'Book the transfer, or sleep near the airport and go in the morning.' },
  { id: 'kemer', node: 'kemer', name: 'Kemer', short: 'Kemer', taxi: 'range', hotels: '/hotels/?area=Kemer',
    pick: 'A booked transfer. It also takes you past Kemer to Çamyuva and Tekirova without another change.',
    bus: `No direct bus. Tram to the Otogar (50 minutes), then line KA07 to Kemer, just under an hour and a half. ${T2}`, busShort: 'Tram, then bus KA07. About 2 h 20 min plus the wait',
    late: 'Book the transfer before you fly.' },
  { id: 'kas', node: 'kas', name: 'Kaş & Kalkan', short: 'Kaş & Kalkan', taxi: 'none', hotels: '/hotels/?area=Ka%C5%9F',
    pick: `A rental car or a booked transfer. Check ${a('/blog/antalya-airport-transfers-belek-side-kemer-kas/', 'Dalaman Airport')} too, it’s often closer.`,
    bus: `No direct bus. Tram to the Otogar, then a coach to Kaş, about four hours says the tourism ministry. ${T2}`, busShort: 'Tram, then coach. About 5 h plus the wait',
    late: 'Don’t start this drive tired. Sleep near the airport and leave after breakfast.' }
].map(area);

const airport = {
  url: '/airport-to-hotel/', photo: 'commons-antalya-airport-ayt-turkey-2022', nav: 'Airport to your hotel',
  title: 'Antalya Airport to your hotel', card: 'Pick your area. See the drive, the bus and a rough taxi fare.',
  seo_title: 'Antalya Airport to Hotel: Taxi, Tram or Bus?',
  seo_description: 'Pick your area and see how to get there from Antalya Airport: drive time, rough taxi fare, tram and bus lines, and what still runs late at night.',
  areas, checked,
  terminals: [
    { icon: 'globe', t: 'From abroad: T2', x: 'Every international flight has used Terminal 2 since October 2025. Buses 400, 600 and 800 start here. The tram doesn’t.' },
    { icon: 'plane', t: 'From Türkiye: Domestic', x: 'Domestic is joined to the old Terminal 1. The tram stop is on this side, and so is the Havaş coach.' },
    { icon: 'clock', t: 'Between them: free shuttle', x: 'The two sides are about 2.5 km apart. The free shuttle leaves every 20 minutes from in front of Departures.' }
  ],
  pay: [
    { icon: 'ticket', t: 'Bus and tram', x: '50 TL if you tap a contactless bank card, 42 TL with an AntalyaKart, 46 TL for a single-use ticket.', href: '/blog/antalyakart-guide/', link: 'How AntalyaKart works' },
    { icon: 'car', t: 'Taxi', x: 'Bring cash. Taxis are only now getting card machines under a new national rule, so ask before you get in.' },
    { icon: 'users', t: 'Havaş coach', x: '230 TL, about 45 minutes to the city, meeting domestic arrivals. Stops include the Otogar and Konyaaltı Migros.' }
  ],
  back: [
    ['Know your terminal', 'Flights abroad leave from T2. The tram stops on the Domestic side, so add 30 minutes for the shuttle.'],
    ['Check the first run', 'The first tram from Fatih is listed at 05:24 and the first 800 from Meydan at 05:50. For an earlier flight, book a car the evening before.'],
    ['Leave a margin', 'The airport asks you to check in two to three hours before. In July and August, add half an hour for traffic too.']
  ],
  faq: [
    ['Is there a tram from Antalya Airport to the city?', 'Yes. The tram stop is beside the Domestic terminal, and trams run towards Meydan, the old town and the bus station. From Terminal 2, take the free shuttle to Domestic first.'],
    ['How much is a taxi from Antalya Airport?', `Work it out from the meter: press reports of the council’s March 2026 tariff give 50 TL a kilometre in the city and 70 TL in the outer districts. That makes the city centre ${areas[0].taxiText}. We found no official page with fares from the airport, so ask at the rank.`],
    ['Is there a bus from the airport to Belek, Side, Kemer or Alanya?', 'Not a direct city bus. You take the tram into the city and change. With luggage, most people are better off with a booked transfer.'],
    ['How do I get to my hotel after midnight?', `By taxi or a booked transfer. The last tram is listed at 00:05 and the last bus to Konyaaltı at 01:25. You can also ${a('/blog/hotels-near-antalya-airport/', 'sleep near the airport')}.`],
    ['Does Uber work at Antalya Airport?', `Uber’s own page lists the airport and says it calls local taxis there. We haven’t tested it, so have a plan B. Our ${a('/blog/uber-antalya/', 'Uber and taxi guide')} explains how it works.`],
    ['Can I use the airport bus with a wheelchair or a pushchair?', `The tram operator says both may board. For buses we found no official answer. More in our ${a('/accessible-antalya/', 'accessible Antalya guide')}.`]
  ],
  sources: [
    ['Antalya Airport: transport between terminals and to the city', 'https://www.antalya-airport.aero/passengers-visitors/transportation'],
    ['Antalya Airport: all international flights at Terminal 2', 'https://www.antalya-airport.aero/popup-en'],
    ['Antalya Metropolitan Municipality: bus and tram timetables (in Turkish)', 'https://ulasim.antalya.bel.tr/Home/TarifeListesi'],
    ['AntalyaKart: fares (in Turkish)', 'https://www.antalyakart.com.tr/Page/Faqs'],
    ['Havaş: airport coaches (in Turkish)', 'https://www.havas.net/otobus-hizmetleri'],
    ['HavaHaber: Terminal 2 guide, 22 December 2026 (in Turkish)', 'https://havahaber.com/antalya-havalimani-terminal-2/'],
    ['e-yasamrehberi: tram times, not official (in Turkish)', 'https://www.e-yasamrehberi.com/tren-saatleri/antray-saatleri.html'],
    ['e-yasamrehberi: bus 800 times, not official (in Turkish)', 'https://www.e-yasamrehberi.com/havaalani_otobus/antobus-800-lara-antalya-havalimani-otobus-saatleri.html'],
    ['e-yasamrehberi: bus 400 times, not official (in Turkish)', 'https://www.e-yasamrehberi.com/havaalani_otobus/antobus-400-konyaalti-antalya-havalimani-otobus-saatleri.html'],
    ['Alomaliye: taxi card machines, reprint of the official text (in Turkish)', 'https://www.alomaliye.com/?p=194269'],
    ['Ministry of Culture and Tourism: getting to Kaş', 'https://www.ktb.gov.tr/EN-36066/how-to-get.html'],
    ['Uber: Antalya Airport', 'https://www.uber.com/global/en/r/airports/ayt/pickup']
  ].map(([label, url]) => ({ label, url }))
};

// ---------- 2. Accessible Antalya ----------
// Ticks: w accessible WC on the beach, f in the facility behind it, r ramp, b sunbeds, u umbrellas, s ramp with handrail into the sea, l floating sunbed.
const TICKS = { s: 'Ramp and handrail into the sea', l: 'Floating sunbed', w: 'WC on the beach', f: 'WC behind the beach', r: 'Ramp', b: 'Sunbeds', u: 'Umbrellas' };
const beachList = [
  ['Beldibi Bahçecik', 'Kemer', 'Sand and pebble', 'slwrbu'], ['Çifteçeşmeler', 'Kemer', '', 'slfrbu'], ['Çamyuva', 'Kemer', '', 'slfrbu'],
  ['Turaş Belek', 'Belek', 'Sand', 'swfrbu'], ['Damlataş', 'Alanya', '', 'swrb'],
  ['Lara Halk Plajı 1', 'Lara', 'Sand', 'lwfrbu'], ['Sarısu', 'Konyaaltı', 'Sand and pebble', 'lwfrbu'], ['Yaşam Parkı 2', 'Konyaaltı', 'Pebble', 'lwfrbu'],
  ['Kadınlar Plajı', 'Konyaaltı', 'Women only until 19:00', 'lwfrbu'], ['Ilıca', 'Side', '', 'lwfrbu'], ['Keykubat East', 'Alanya', 'Sand and pebble', 'lwrbu'],
  ['Evrenseki', 'Side', 'Sand', 'lwfbu'], ['Mustafa Ertuğrul Aker', 'Kemer', 'Pebble', 'wrbu'], ['Cleopatra West', 'Alanya', 'Sand', 'wrbu'], ['Kalkan', 'Kaş', 'Pebble', 'wrbu']
].map(([name, where, ground, t]) => ({ name, where, ground, t, has: t.split('').map(k => ({ k, label: TICKS[k] })) }));

const accessible = {
  url: '/accessible-antalya/', photo: 'konyaalti-coast', nav: 'Accessible Antalya',
  title: 'Accessible Antalya', card: 'Beaches, sights, hotels and the airport, in the venues’ own words.',
  seo_title: 'Accessible Antalya: Wheelchair Travel Guide',
  seo_description: 'Antalya with a wheelchair: airport help, beaches with a ramp into the sea, what sights and hotels publish about access, and what to ask before you go.',
  checked, TICKS, beaches: beachList,
  lead: 'Antalya has beaches with a ramp into the sea, and hotels with pool lifts. What it lacks is clear information, so here is what each place says itself.',
  glance: [['5 beaches', 'list a ramp with a handrail into the sea'], ['48 hours', 'ahead: when Turkish Airlines wants to hear you need help'], ['Free', 'entry to ministry sites and museums for disabled visitors, foreigners included'], ['1 museum', 'in the province carries the ministry’s access label']],
  arrive: [
    ['Tell your airline', 'Help at the airport is booked through the airline or tour operator, not the airport. Turkish Airlines asks for 48 hours. Yours may differ.'],
    ['At the airport', 'If you don’t have a wheelchair, the airport lends one. You get priority at passport control and a lift to baggage claim, it says.'],
    ['On to your hotel', 'Book a vehicle with a ramp before you fly. We found no city-run accessible taxi for visitors. The municipal service is for residents.']
  ],
  around: [
    { icon: 'map', t: 'Tram', x: 'The operator says wheelchairs may board, and stops have a button for disabled passengers. It doesn’t say which stops are step-free.' },
    { icon: 'users', t: 'City buses', x: 'No official page says which buses have a ramp. The AntalyaKart app has an “I’m at the stop” alert for disabled passengers, but not whether visitors can use it.' },
    { icon: 'car', t: 'Parking', x: 'Turkish rules reserve the bays for card holders and don’t mention foreign cards. Bring yours, but don’t rely on it.' }
  ],
  sights: [
    [a('/things-to-do/antalya-aquarium/', 'Antalya Aquarium'), 'Lends wheelchairs free, first come first served. Has disabled parking. Reduced or free entry with a disability card.', 'It doesn’t mention lifts. Discount rules differ between its Turkish and English pages, so call.'],
    [a('/things-to-do/the-land-of-legends-theme-park/', 'The Land of Legends'), 'Free wheelchairs, an accessibility map and discounts with a disability card.', 'You must come with an adult, and staff may not lift you.'],
    [a('/things-to-do/sandland-antalya/', 'Sandland'), 'The ground is fairly hard and “wheelchairs can be driven on it”.', 'It says nothing about toilets or disabled tickets.'],
    [a('/things-to-do/alanya-museum/', 'Alanya Museum'), 'The only one in the province that the ministry labels “Handicap Friendly”.', 'The ministry doesn’t explain the label, so ask about ramps and toilets.'],
    ['Perge, Aspendos, Side, Myra, Alanya Castle', 'Nothing about access on the ministry’s pages.', 'Call the site before you build a day around it.'],
    ['Antalya Museum, Tünektepe cable car', 'Closed.', '']
  ],
  hotels: [
    [a('/hotels/susesi-luxury-resort/', 'Susesi'), 'Belek', '6 accessible rooms on the lobby floor, step-free paths, lifts into the pool'],
    [a('/hotels/delphin-palace/', 'Delphin Palace'), 'Lara', '6 accessible rooms. Room and bathroom doors 91 cm, balcony door 78 cm. Emergency button'],
    [a('/hotels/limak-lara-deluxe-hotel-resort/', 'Limak Lara'), 'Lara', 'Accessible room, pool lift, floating sunbed, wheelchair hire'],
    [a('/hotels/delphin-botanik-hotel-resort/', 'Delphin Botanik'), 'Alanya', '3 accessible rooms on the ground floor. Doors 80 cm, balcony door 84 cm'],
    [a('/hotels/tui-blue-palm-garden/', 'TUI Blue Palm Garden'), 'Side', '4 fully wheelchair-accessible rooms and a pool lift. No lift to the other rooms'],
    [a('/hotels/barut-goia/', 'Barut Goia'), 'Side', 'A room that is step-free from the door to the terrace, with a wet room'],
    [a('/hotels/tui-magic-life-masmavi/', 'TUI Magic Life Masmavi'), 'Belek', '“Fully accessible throughout the hotel”, but the beach “may be more challenging”'],
    [a('/hotels/radisson-blu-hotel-kas/', 'Radisson Blu Kaş'), 'Kaş', 'Step-free entrance and a wheelchair to borrow. No accessible room mentioned']
  ],
  ask: ['How wide are the room, bathroom and balcony doors, in centimetres?', 'Is the shower level with the floor, with a seat and grab rails?', 'Can you confirm the accessible room in writing? Some hotels don’t guarantee it.', 'Is there a step-free way from the room to the pool, restaurant and beach?', 'Is the pool lift working on my dates?'],
  before: ['The ramps and floating sunbeds are part of the 15 May to 30 September beach season. Don’t count on them in winter.', 'A ramp on a beach page may stop at the sunbeds. Ask if it reaches the water.', 'Bring your disability card and a medical report, ideally with an English or Turkish copy.', 'In an emergency, call 112.'],
  faq: [
    ['Which Antalya beaches have a ramp into the sea?', 'Five list a ramp with a handrail into the sea: Beldibi Bahçecik, Çifteçeşmeler and Çamyuva near Kemer, Turaş Belek, and Damlataş in Alanya. The list is on TÜRÇEV’s Blue Flag pages.'],
    ['Is there a beach where staff help you into the water?', 'The city runs two barrier-free beaches called Engelsiz Plaj, in Konyaaltı and Lara. News reports in August 2026 said staff help people in and out of the sea, free of charge. Exact places and hours aren’t published, so call the municipality on 0242 249 50 00.'],
    ['Do disabled visitors get into ruins and museums free?', 'Yes at Ministry of Culture sites, if the disability is visible or you show a document. That includes foreign visitors. A companion of a foreign visitor pays. The only documents the rules name are Turkish, so the gate decides on yours.'],
    ['Is Antalya’s old town good for wheelchairs?', 'We found no official page that says. The lanes are cobbled and drop towards the harbour. A lift links the upper town with the harbour, but nobody publishes whether it’s working, so check on the day.'],
    ['Can I hire a wheelchair in Antalya?', 'Rental firms advertise wheelchairs and scooters with hotel delivery. We haven’t tested any, so we don’t name one. Ask your hotel first. Some lend or hire them.']
  ],
  sources: [
    ['Antalya Airport: arranging a wheelchair', 'https://www.antalya-airport.aero/help/how-do-i-arrange-for-a-wheelchair-to-carry-me-tofrom-my-plane'],
    ['Turkish Airlines: wheelchair assistance', 'https://www.turkishairlines.com/en-int/any-questions/special-assistance-for-passengers/wheelchair-assistance/'],
    ['Antalya Ulaşım: tram rules (in Turkish)', 'https://www.antalyaulasim.com.tr/Hizmetlerimiz/Antray'],
    ['Türkiye: traffic regulation, disabled parking (in Turkish)', 'https://aile.gov.tr/eyhgm/mevzuat/ulusal-mevzuat/yonetmelikler/karayollari-trafik-yonetmeligi/'],
    ['TÜRÇEV Blue Flag: Antalya beaches', 'https://mavibayrak.org.tr/english/city.aspx?il_refno=7'],
    ['TÜRÇEV: Turaş Belek', 'https://mavibayrak.org.tr/english/beach.aspx?plaj_refno=1067'],
    ['TÜRÇEV: Damlataş, Alanya', 'https://mavibayrak.org.tr/english/beach.aspx?plaj_refno=1857'],
    ['Haberkenti: the city’s barrier-free beaches, August 2026 (in Turkish)', 'https://haberkenti.com/engelsiz-plaj-45-bin-engelli-vatandasa-kapi-acti'],
    ['Ministry of Culture and Tourism: free entry rules (PDF)', 'https://muze.gov.tr/document/bakanlik_yonergesi_en.pdf'],
    ['Turkish Museums: Alanya Museum', 'https://www.turkishmuseums.com/museum/detail/1950-antalya-alanya-museum/1950/4'],
    ['Antalya Aquarium: questions (in Turkish)', 'https://www.antalyaaquarium.com/Tr/SSS.php'],
    ['The Land of Legends: accessible visits', 'https://thelandoflegends.com/en/theme-park/accessible-adventure'],
    ['Sandland: questions', 'https://www.sandlandantalya.com/en/sss-2/'],
    ['Susesi: questions', 'https://www.susesihotel.com/en/frequently-asked-questions/'],
    ['Delphin Palace: rooms', 'https://www.delphinhotel.com/en/delphin-palace/accommodation'],
    ['Delphin Botanik: rooms', 'https://www.delphinhotel.com/en/botanik-hotel-resort/accommodation'],
    ['Limak Lara', 'https://www.limakhotels.com/lara'],
    ['TUI Blue Palm Garden', 'https://www.tui-blue.com/en/en/hotels/tui-blue-palm-garden/'],
    ['Barut Goia: rooms', 'https://barutgoia.com/en/stay'],
    ['TUI Magic Life Masmavi', 'https://www.magiclife.com/en/en/resort-holiday/turkey/masmavi/resort-details/'],
    ['Radisson Blu Kaş: services', 'https://www.radissonhotels.com/en-us/hotels/radisson-blu-kas/services']
  ].map(([label, url]) => ({ label, url }))
};

// ---------- 3. Long stays and remote work ----------
const winter = [10, 11, 0, 1, 2].map(i => ({ month: core.MONTHS[i], high: Math.round(core.CLIMATE[i][0]), low: Math.round(core.CLIMATE[i][1]), rain: core.CLIMATE[i][2], sea: Math.round(core.CLIMATE[i][3]) }));
const stay = {
  url: '/long-stay/', photo: 'konyaalti-cliffs', nav: 'Long stays & remote work',
  title: 'Long stays and remote work in Antalya', card: 'A winter by the sea: how long you may stay, where to live and where to work.',
  seo_title: 'Long Stay in Antalya: Visa Days & Remote Work',
  seo_description: 'Planning a winter or a few working months in Antalya? Count your visa days, see the residence and digital nomad routes, and find where to live and work.',
  checked, winter,
  lead: 'Mild days, an empty beach and a real city around you. A winter here is easy to like. The paperwork needs a little more care.',
  routes: [
    ['Up to 90 days', 'Stay as a visitor', `Most visitors may stay up to 90 days in any 180, with or without a visa depending on passport. Russian passport holders get up to 60 days a trip. Check ${a('https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa', 'the foreign ministry’s list')}.`],
    ['Longer', 'Apply for a residence permit', `Apply on e-Residence before your visa or visa-free days run out. You go to one appointment in person, and your passport must be valid 60 days beyond the permit. Rules are on ${a('https://en.goc.gov.tr/annotation-for-foreigners', 'the migration office’s page')}.`],
    ['Working online', 'Digital nomad visa', `For graduates aged 21 to 55 from 36 countries, earning 3,000 USD a month from outside Türkiye. You get a certificate online first, then the visa at a Turkish consulate. ${a('https://goturkiye.com/digitalnomads/application-requirements-for-digital-nomad-visa-and-short-term-residence', 'See the official list')}.`]
  ],
  tax: [
    ['Six months is the line', 'More than six months in one calendar year can make you tax resident. Türkiye’s own guide exempts people who come for a set job, study, treatment, rest or travel.'],
    ['Working from here counts', 'Pay for work you do while in Türkiye can count as Turkish income, even if the client is abroad. A new 20-year exemption for newcomers covers foreign income, and Deloitte says it doesn’t cover this.'],
  ],
  bases: [
    { href: '/hotels/?area=Konyaalt%C4%B1', photo: 'konyaalti-beach', t: 'Konyaaltı', x: 'A long beach walk outside the door, cafés behind it. Bus 400 to the airport.' },
    { href: '/destinations/muratpasa/', photo: 'kaleici-marina', t: 'City centre', x: 'Old town, theatres and the tram. The easiest place without a car.' },
    { href: '/hotels/?area=Lara%20%26%20Kundu', photo: 'commons-antalya-lara', t: 'Lara', x: 'Sea cliffs and town life, 15 minutes’ drive from the airport.' },
    { href: '/destinations/alanya/', photo: 'alanya-castle', t: 'Alanya', x: 'A smaller town with its own airport nearby, two hours east.' }
  ],
  rent: [
    ['Up to 100 days', 'The owner needs a tourism rental permit. Look for the permit in the advert and the plaque by the door. No number, no deposit.'],
    ['More than 100 days', 'That is an ordinary lease. Get it in writing, and ask the migration line, 157, whether that address can be used for a residence permit before you sign.'],
    ['Before you pay', 'Ask for a video call from the flat, a speed test of the internet, and how it’s heated. Stone floors feel cold in January.']
  ],
  work: [
    ['Mozaik', 'Konyaaltı', 'Weekly and monthly desks, meeting rooms. Mon to Sat 09:00–22:00, Sun 09:30–19:30', 'https://mozaikantalya.com/coworking'],
    ['Creawork', 'Muratpaşa', 'Shared desks from 3,000 TL a month plus VAT', 'https://creawork.live'],
  ],
  small: [
    { icon: 'info', t: 'Your phone', x: 'A phone from abroad works for 120 days after you enter. After that it’s blocked unless you register it and pay the fee.' },
    { icon: 'heart', t: 'Health cover', x: 'Check how many days in a row your travel insurance covers before you book three months.' },
    { icon: 'wallet', t: 'Money', x: 'Prices in lira move fast. Agree rent for the whole stay, in writing.' }
  ],
  faq: [
    ['How long can I stay in Türkiye without a residence permit?', 'Up to 90 days in any 180 for most visitors. Some passports get less per trip. Leaving for a weekend doesn’t reset the count.'],
    ['Can I work remotely as a tourist?', 'We found no official page that clearly allows it. The digital nomad visa is the route made for it. The UK government tells its citizens to get the right permit before working in Türkiye.'],
    ['Can I extend my stay once I’m here?', 'You can apply for a residence permit from inside the country, as long as you do it before your visa or visa-free days end. The migration office says it decides within 90 days.'],
    ['How warm is Antalya in winter?', `January days average ${winter[2].high}°C and nights ${winter[2].low}°C, with rain on about ${winter[2].rain} days. More in our ${a('/blog/antalya-in-winter/', 'winter guide')}.`],
    ['Which hotels take long winter guests?', `Several have monthly or long-stay rates. We compare them in ${a('/blog/antalya-winter-long-stay-hotels-2026-27/', 'long-stay hotels')}.`]
  ],
  sources: [
    ['Presidency of Migration Management: notes for foreigners', 'https://en.goc.gov.tr/annotation-for-foreigners'],
    ['Ministry of Foreign Affairs: visa rules by country', 'https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa'],
    ['GoTürkiye: digital nomad requirements', 'https://goturkiye.com/digitalnomads/application-requirements-for-digital-nomad-visa-and-short-term-residence'],
    ['UK government: entry rules for Türkiye', 'https://www.gov.uk/foreign-travel-advice/turkey/entry-requirements'],
    ['OECD: tax residency in Türkiye (PDF)', 'https://search.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-residency/Turkiye-Tax-Residency.pdf'],
    ['Deloitte: the 2026 tax changes', 'https://www.deloitte.com/ch/en/services/deloitte-private/perspectives/tuerkiye-new-tax-landscape.html'],
    ['Esin law firm: short-term rental regulation', 'https://www.esin.av.tr/2024/01/10/regulation-on-short-term-leases-has-been-published'],
    ['BTK, the telecoms authority: phones from abroad (in Turkish)', 'https://tuketici.btk.gov.tr/merkezi-cihaz-kayit-sistemi'],
    ['Mozaik: coworking', 'https://mozaikantalya.com/coworking'],
    ['Creawork', 'https://creawork.live']
  ].map(([label, url]) => ({ label, url }))
};
const checkedText = new Date(checked + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
for (const g of [airport, accessible, stay]) g.checkedText = checkedText;
module.exports = { checked, airport, accessible, stay, list: [airport, accessible, stay] };
