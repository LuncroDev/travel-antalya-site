'use strict';
// PREVIEW ONLY: the arrivals and departures page of Antalya Airport, in English and German.
// The board runs on made-up sample flights (see js/flight-board.js). It must not go live before real flight data is connected.
// Facts about terminals, buses and fares come from _data/guides.js and _data/fares.json.
const guides = require('./guides.js'), fares = require('./fares.json');
// code: [name, colour of the badge, dark letters on it]
const airlines = {
  XQ: ['SunExpress', '#C95F00'], PC: ['Pegasus', '#FFC629', 1], TK: ['Turkish Airlines', '#C8102E'], VF: ['AJet', '#1D4E9E'], XC: ['Corendon Airlines', '#B8001F'], EW: ['Eurowings', '#8A1B4A'], X3: ['TUI fly', '#0B6BB0'],
  DE: ['Condor', '#F2B705', 1], LS: ['Jet2', '#C4001D'], U2: ['easyJet', '#D95700'], BY: ['TUI Airways', '#0B6BB0'], SU: ['Aeroflot', '#1E3C78'], LO: ['LOT', '#11397E'], OS: ['Austrian', '#C81E05'], HV: ['Transavia', '#0E8F4E']
};
// airport: [English, German, latitude, longitude, minutes in the air, airlines, 1 = inside Türkiye]
const airports = {
  DUS: ['Düsseldorf', 'Düsseldorf', 51.28, 6.77, 225, 'XQ XC PC'], CGN: ['Cologne', 'Köln', 50.87, 7.14, 220, 'XQ EW PC'], FRA: ['Frankfurt', 'Frankfurt', 50.04, 8.56, 215, 'XQ DE'], MUC: ['Munich', 'München', 48.35, 11.79, 190, 'XQ XC'],
  STR: ['Stuttgart', 'Stuttgart', 48.69, 9.22, 200, 'XQ EW'], HAM: ['Hamburg', 'Hamburg', 53.63, 9.99, 225, 'XQ EW'], BER: ['Berlin', 'Berlin', 52.36, 13.5, 205, 'XQ PC EW'], HAJ: ['Hanover', 'Hannover', 52.46, 9.69, 220, 'XQ X3'],
  NUE: ['Nuremberg', 'Nürnberg', 49.5, 11.08, 195, 'XQ PC'], LEJ: ['Leipzig', 'Leipzig', 51.42, 12.24, 205, 'XQ'], VIE: ['Vienna', 'Wien', 48.11, 16.57, 165, 'OS PC'], ZRH: ['Zurich', 'Zürich', 47.46, 8.55, 200, 'XQ'],
  AMS: ['Amsterdam', 'Amsterdam', 52.31, 4.76, 230, 'HV XC'], BRU: ['Brussels', 'Brüssel', 50.9, 4.48, 230, 'XQ XC'], LGW: ['London Gatwick', 'London-Gatwick', 51.15, -0.19, 250, 'U2'], MAN: ['Manchester', 'Manchester', 53.35, -2.27, 270, 'LS BY'],
  WAW: ['Warsaw', 'Warschau', 52.17, 20.97, 180, 'LO'], SVO: ['Moscow', 'Moskau', 55.97, 37.41, 230, 'SU'], LED: ['St Petersburg', 'St. Petersburg', 59.8, 30.26, 250, 'SU'], CPH: ['Copenhagen', 'Kopenhagen', 55.62, 12.66, 225, 'XQ'],
  IST: ['Istanbul', 'Istanbul', 41.26, 28.74, 75, 'TK VF', 1], SAW: ['Istanbul Sabiha Gökçen', 'Istanbul Sabiha Gökçen', 40.9, 29.31, 70, 'PC VF', 1], ESB: ['Ankara', 'Ankara', 40.13, 32.99, 60, 'XQ VF', 1], ADB: ['Izmir', 'Izmir', 38.29, 27.16, 60, 'XQ PC', 1],
  TZX: ['Trabzon', 'Trabzon', 41, 39.79, 95, 'XQ', 1], GZT: ['Gaziantep', 'Gaziantep', 36.95, 37.48, 75, 'XQ', 1]
};
const round = n => Math.round(n / 50) * 50, euro = n => Math.round(n / fares.eur);
// From the airport to each area: road time, taxi, booked car, bus. Same sums as /airport-to-hotel/.
// [German name of the area, time by bus or tram, line in English, line in German]. "+" means plus the wait between the two rides.
const words = {
  city: ['Kaleiçi & Zentrum', '31 min', 'Tram from the Domestic side', 'Tram ab dem Inlandsterminal'], konyaalti: ['Konyaaltı', '50–65 min', 'Bus 400', 'Bus 400'], lara: ['Lara & Kundu', '31–40 min', 'Bus 800 to Lara road, none to Kundu', 'Bus 800 zur Lara-Straße, keiner nach Kundu'],
  belek: ['Belek', '1 h 30 min +', 'Tram, then bus BA22', 'Tram, dann Bus BA22'], side: ['Side', '3 h +', 'Tram, then bus MAN47', 'Tram, dann Bus MAN47'], alanya: ['Alanya', '3 h 15 min +', 'Tram, then bus AA01', 'Tram, dann Bus AA01'],
  kemer: ['Kemer', '2 h 20 min +', 'Tram, then bus KA07', 'Tram, dann Bus KA07'], kas: ['Kaş & Kalkan', '5 h +', 'Tram, then a coach', 'Tram, dann Fernbus']
};
const PHOTO = {
  city: ['kaleici-marina', 'Boats in the old harbour of Antalya below Kaleiçi', 'Boote im alten Hafen von Antalya unterhalb von Kaleiçi'], konyaalti: ['konyaalti-cliffs', 'Konyaaltı Beach and the blue bay seen from the cliffs', 'Der Strand von Konyaaltı und die blaue Bucht von den Klippen aus'],
  lara: ['lower-duden-coast', 'Lower Düden Waterfall dropping into the sea on the Lara road', 'Der untere Düden-Wasserfall stürzt an der Lara-Straße ins Meer'], belek: ['regnum-carya-golf-2022', 'Golf course among pines in Belek', 'Golfplatz zwischen Pinien in Belek'],
  side: ['side-apollo', 'Columns of the Temple of Apollo by the sea in Side at dusk', 'Säulen des Apollotempels am Meer in Side in der Dämmerung'], alanya: ['alanya-kleopatra', 'Kleopatra Beach and the city of Alanya from above', 'Der Kleopatra-Strand und Alanya von oben'],
  kemer: ['kemer-marina', 'Kemer marina with snow on the mountains behind', 'Der Yachthafen von Kemer, dahinter Schnee auf den Bergen'], kas: ['kas-harbour', 'Fishing boats in the harbour of Kaş', 'Fischerboote im Hafen von Kaş']
};
const taxi = a => { const km = parseInt(a.km, 10), sum = t => round(fares.taxi[t].open + fares.taxi[t].km * km); return a.taxi === 'city' ? [sum('centre')] : a.taxi === 'range' ? [sum('centre'), sum('outer')] : []; };
const areas = guides.airport.areas.map(a => ({ id: a.id, en: a.short, de: words[a.id][0], min: a.min, km: a.km, taxi: taxi(a).map(euro), vip: fares.vip[a.id], bus: words[a.id].slice(1), photo: PHOTO[a.id][0], alt: PHOTO[a.id].slice(1) }));
const pages = [
  {
    lang: 'en', url: '/antalya-airport-flights/', title: 'Antalya Airport Arrivals & Departures Today (AYT)', description: 'Live arrivals and departures at Antalya Airport. Search by flight number or city, see delays and the terminal, and find the way to your hotel.',
    h1: 'Antalya Airport: arrivals and departures', now: 'Now in Antalya', arr: 'Arrivals', dep: 'Departures', search: 'Flight number or city', hint: 'e.g. XQ 183 or Berlin', clear: 'Clear', more: 'Show more flights', empty: 'No flight found today. Check the number, or type the city.',
    sample: 'Sample data. These are not real flights.', map: ['Planes on their way to Antalya now', 'Planes that have just left Antalya'], note: 'Positions are worked out from departure and landing times.', terminal: 'Terminal', dom: 'Domestic terminal',
    say: { ok: 'On time', soon: 'Landing soon', late: 'Late', landed: 'Landed', off: 'Cancelled', board: 'Boarding', gone: 'Left', left: 'Left at', lands: 'Lands at', leaves: 'Leaves at', due: 'Due', air: 'min in the air', to: 'min to go' },
    hotel: { h: 'Landed? Now to your hotel', q: 'Where are you staying?', drive: 'By road', taxi: 'Taxi', vip: 'Booked car', bus: 'Bus or tram', min: 'min', agree: 'Agree a price first', vipNote: 'waits for you at the exit', taxiNote: 'on the meter, our estimate', link: 'All ways to your hotel', href: '/airport-to-hotel/' },
    term: { h: 'Which terminal?', cards: guides.airport.terminals },
    faqTitle: 'Questions people ask', faq: [
      ['Which terminal do flights from abroad use?', 'Terminal 2, for landing and for leaving, since October 2025. Flights inside Türkiye use the Domestic terminal, which is joined to the old Terminal 1.'],
      ['Are the times on the board local time?', 'Yes, they are times in Antalya, UTC+3 all year. The UK is three hours behind in winter and two in summer. Germany is two hours behind in winter and one in summer.'],
      ['How early should I be at the airport?', 'The airport asks you to check in two to three hours before your flight. In July and August, add half an hour for traffic.'],
      ['I landed at Terminal 2. How do I get to the tram?', 'Take the free shuttle to the Domestic terminal. It leaves every 20 minutes from in front of Departures, and the tram stop is on that side.'],
      ['Can I trust the landing time?', 'It is the best estimate at that moment. Wind and air traffic can move it by a few minutes until the plane is down, so check again before you set off.']
    ]
  },
  {
    lang: 'de', url: '/de/flughafen-antalya-ankunft-abflug/', title: 'Flughafen Antalya: Ankunft & Abflug heute (AYT)', description: 'Ankünfte und Abflüge am Flughafen Antalya live. Suche nach Flugnummer oder Stadt, mit Verspätungen, Terminal und dem Weg zum Hotel.',
    h1: 'Flughafen Antalya: Ankunft und Abflug', now: 'Jetzt in Antalya', arr: 'Ankunft', dep: 'Abflug', search: 'Flugnummer oder Stadt', hint: 'z. B. XQ 183 oder Berlin', clear: 'Löschen', more: 'Weitere Flüge zeigen', empty: 'Heute kein Flug gefunden. Prüfen Sie die Nummer oder geben Sie die Stadt ein.',
    sample: 'Beispieldaten. Das sind keine echten Flüge.', map: ['Flugzeuge, die gerade nach Antalya unterwegs sind', 'Flugzeuge, die gerade in Antalya gestartet sind'], note: 'Die Position ist aus Start- und Landezeit berechnet.', terminal: 'Terminal', dom: 'Inlandsterminal',
    say: { ok: 'Pünktlich', soon: 'Landet gleich', late: 'Verspätet', landed: 'Gelandet', off: 'Gestrichen', board: 'Boarding', gone: 'Gestartet', left: 'Gestartet um', lands: 'Landet um', leaves: 'Startet um', due: 'Geplant', air: 'Min. in der Luft', to: 'Min. bis zur Landung' },
    hotel: { h: 'Gelandet? Jetzt zum Hotel', q: 'Wo wohnen Sie?', drive: 'Mit dem Auto', taxi: 'Taxi', vip: 'Privattransfer', bus: 'Bus oder Tram', min: 'Min.', agree: 'Preis vorher vereinbaren', vipNote: 'wartet am Ausgang auf Sie', taxiNote: 'nach Taxameter, unsere Schätzung', link: 'Alle Wege zum Hotel (Englisch)', href: '/airport-to-hotel/' },
    term: { h: 'Welches Terminal?', cards: [
      { icon: 'globe', t: 'Aus dem Ausland: T2', x: 'Seit Oktober 2025 nutzen alle internationalen Flüge Terminal 2. Hier starten die Busse 400, 600 und 800. Die Tram hält hier nicht.' },
      { icon: 'plane', t: 'Aus der Türkei: Inland', x: 'Das Inlandsterminal ist mit dem alten Terminal 1 verbunden. Auf dieser Seite halten die Tram und der Havaş-Bus.' },
      { icon: 'clock', t: 'Dazwischen: Gratis-Shuttle', x: 'Die beiden Seiten liegen etwa 2,5 km auseinander. Der kostenlose Shuttle fährt alle 20 Minuten vor dem Abflugbereich ab.' } ] },
    faqTitle: 'Häufige Fragen', faq: [
      ['Welches Terminal nutzen Flüge aus Deutschland?', 'Terminal 2, für Ankunft und Abflug, seit Oktober 2025. Flüge innerhalb der Türkei nutzen das Inlandsterminal, das mit dem alten Terminal 1 verbunden ist.'],
      ['Sind die Zeiten auf der Tafel Ortszeit?', 'Ja, es ist die Uhrzeit in Antalya, das ganze Jahr UTC+3. In Deutschland ist es im Winter zwei Stunden früher, im Sommer eine Stunde.'],
      ['Wie früh sollte ich am Flughafen sein?', 'Der Flughafen bittet, zwei bis drei Stunden vor dem Abflug einzuchecken. Planen Sie im Juli und August eine halbe Stunde mehr für den Verkehr ein.'],
      ['Ich bin an Terminal 2 gelandet. Wie komme ich zur Tram?', 'Mit dem kostenlosen Shuttle zum Inlandsterminal. Er fährt alle 20 Minuten vor dem Abflugbereich ab, die Tramhaltestelle liegt auf dieser Seite.'],
      ['Wie sicher ist die Landezeit?', 'Sie ist die beste Schätzung in diesem Moment. Wind und Verkehr am Himmel können sie bis zur Landung um einige Minuten verschieben. Schauen Sie vor der Abfahrt noch einmal nach.']
    ]
  }
];
module.exports = { pages: pages.map(p => ({ ...p, translationOf: '/antalya-airport-flights/', checked: '2026-12-27' })), airlines, airports, areas };
