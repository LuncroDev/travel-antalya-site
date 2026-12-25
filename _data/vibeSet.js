'use strict';
// The file is not called vibes.js: Eleventy would merge it into each entry's own `vibes` list.
// Moods visitors can pick on /restaurants/ (food) and /hotels/ (stay).
// Each restaurant and hotel lists 1-4 of these ids under `vibes` in its front matter,
// the strongest one first. See "Vibes" in CONTENT-GUIDE.md.
// photo = whose picture is on the tile (images/vibes/<kind>-<id>.webp, small crops of photos already on the site).
const food = [
  { id: 'special', label: 'Upscale dining', icon: 'gem', title: 'Dinners worth dressing up for', line: 'Fine dining, chef’s tables and rooms with a dress code.', photo: 'The Rabbit Hole, Beycik' },
  { id: 'sunset', label: 'Sea & sunset', icon: 'sunset', title: 'Tables with sea and sunset', line: 'Harbours, cliffs and beach decks. Come an hour before the sun goes.', photo: 'Panorama Restaurant, Kalkan' },
  { id: 'meyhane', label: 'Long meze table', icon: 'plates', title: 'Long, shared meze tables', line: 'Small plates in the middle, everyone reaching over, nobody checking the time.', photo: 'Sıra Meze Arasıcak' },
  { id: 'bars', label: 'Bars & night out', icon: 'glass', title: 'Bars and a night out', line: 'Beach lounges, rooms with a DJ and pubs with a proper stage.', photo: 'Bistro 2000, Kumköy' },
  { id: 'grill', label: 'Smoke & fire', icon: 'flame', title: 'Smoke, charcoal and fire', line: 'Ocakbaşı counters, spit-roasted cağ kebab and wood ovens.', photo: 'Halis Erzurum Cağ Kebap' },
  { id: 'datenight', label: 'Date night', icon: 'heart', title: 'Date-night tables', line: 'Low lights, good corners and somewhere to walk afterwards.', photo: 'Çi Neo Cucina, Kaş' },
  { id: 'local', label: 'Eat like a local', icon: 'pot', title: 'Where locals actually eat', line: 'Piyaz, şiş köfte, slow stews and places that care more about lunch than looks.', photo: 'Şişçi İbo' },
  { id: 'breakfast', label: 'Slow breakfast', icon: 'cup', title: 'Slow Turkish breakfasts', line: 'A table you can’t see for plates, and tea that keeps coming.', photo: 'Kale Muhtarın Yeri, Alanya' },
  { id: 'garden', label: 'Garden & courtyard', icon: 'tree', title: 'Gardens and hidden courtyards', line: 'Vines, orange trees and stone walls instead of traffic.', photo: 'Ehl-i Keyf Meyhane, Kaş' },
  { id: 'fish', label: 'Catch of the day', icon: 'fish', title: 'Catch of the day', line: 'Pick it from the ice, ask the price by weight, wait for the grill.', photo: 'Etna Fish House, Kaş' },
  { id: 'music', label: 'Live music', icon: 'music', title: 'Dinner with live music', line: 'Bands, fasıl and singers. Check the night before you go.', photo: 'Taşkapı, Lara' },
  { id: 'world', label: 'Around the world', icon: 'globe', title: 'Around the world without leaving', line: 'Sushi, pasta, steak and burgers for the night you want something else.', photo: 'Kushimoto, Regnum Carya' },
  { id: 'green', label: 'Veggie & vegan', icon: 'leaf', title: 'Good for veggies and vegans', line: 'Fully vegan kitchens, and places where the meat-free choices are more than a salad.', photo: 'Level, Kaleiçi' },
  { id: 'family', label: 'Easy with kids', icon: 'family', title: 'Easy with kids', line: 'Room to move, and food they’ll actually eat.', photo: 'Semus Restaurant, Döşemealtı' }
];
const stay = [
  { id: 'lux', label: 'Pure luxury', icon: 'gem', title: 'Pure luxury', line: 'Private villas, butlers and spas you could get lost in.', photo: 'Maxx Royal Kemer Resort' },
  { id: 'nature', label: 'Into nature', icon: 'pine', title: 'Into nature', line: 'Pine forest, orange groves and mountains right behind the beach.', photo: 'Olympos Lodge, Çıralı' },
  { id: 'beach', label: 'Toes in the sand', icon: 'umbrella', title: 'Toes in the sand', line: 'The beach is the front door.', photo: 'Side Star Park' },
  { id: 'oldtown', label: 'Old-town stories', icon: 'arch', title: 'Sleep inside the old walls', line: 'Ottoman houses and hidden courtyards in Kaleiçi.', photo: 'Tuvana Hotel' },
  { id: 'fun', label: 'Slides & shows', icon: 'slide', title: 'Slides, shows and never a dull hour', line: 'Aquaparks, theme parks and something on stage most nights.', photo: 'Nirvana Mediterranean Excellence' },
  { id: 'kids', label: 'Kids run the show', icon: 'family', title: 'Kids run the show', line: 'Kids’ clubs, shallow pools and plenty to do before lunch.', photo: 'NG Phaselis Bay' },
  { id: 'small', label: 'Small & charming', icon: 'home', title: 'Small and charming', line: 'Fewer rooms, more character.', photo: 'Casa Sur Antalya' },
  { id: 'adults', label: 'Grown-ups only', icon: 'moon', title: 'Grown-ups only', line: 'Quiet pools and long evenings, no splashing contests.', photo: 'Lures Hotel, Kalkan' },
  { id: 'views', label: 'Wow views', icon: 'view', title: 'Views that stop you talking', line: 'Terraces and pools that face something worth staring at.', photo: 'Villa Mahal, Kalkan' },
  { id: 'spa', label: 'Slow & spa', icon: 'lotus', title: 'Slow down: spa and hammam', line: 'Thalasso pools, marble hammams and nowhere to be.', photo: 'Bellis Deluxe Hotel, Belek' },
  { id: 'golf', label: 'Golf mornings', icon: 'golf', title: 'Golf in the morning', line: 'First tee before breakfast is cleared.', photo: 'Regnum Carya, Belek' },
  { id: 'city', label: 'City buzz', icon: 'city', title: 'City buzz', line: 'Cafés, shops and a harbour or promenade nearby.', photo: 'DoubleTree by Hilton Antalya City Centre' },
  { id: 'sport', label: 'Rackets & sails', icon: 'sail', title: 'Rackets, sails and trails', line: 'For people who get bored on a sunbed.', photo: 'Lukka Exclusive Hotel, Kaş' },
  { id: 'winter', label: 'Winter sun', icon: 'sun', title: 'Good in winter too', line: 'Heated pools or year-round opening, by the hotels’ own word.', photo: 'Akka Alinda' }
];
// The vibe that marks the most upscale places: they lead the mix on both pages.
const top = { food: { id: 'special', badge: 'Upscale' }, stay: { id: 'lux', badge: 'Luxury' } };
const icons = {
  sunset: '<path d="M12 10V3M8.500 6.500 12 10l3.500-3.500M4.900 11l1.400 1.400M19.100 11l-1.400 1.400M2 18h2.500M19.500 18H22M22 22H2M16.500 18a4.500 4.500 0 0 0-9 0"/>',
  plates: '<circle cx="7" cy="7.500" r="4.500"/><circle cx="7" cy="7.500" r="1.500"/><circle cx="17.500" cy="8.500" r="4"/><circle cx="17.500" cy="8.500" r="1.200"/><circle cx="12" cy="17.500" r="4.500"/><circle cx="12" cy="17.500" r="1.500"/>',
  glass: '<path d="m6 8 1.700 12.300A2 2 0 0 0 9.700 22h4.600a2 2 0 0 0 2-1.700L18 8M4.500 8h15M7 14.500c1.600-.9 3.400-.9 5 0s3.400.9 5 0M12 8l1.200-6H16"/>',
  flame: '<path d="M8.500 14.500A2.500 2.500 0 0 0 11 12c0-1.400-.5-2-1-3-1.100-2.100-.2-4.100 2-6 .5 2.500 2 4.900 4 6.500s3 3.500 3 5.500a7 7 0 1 1-14 0c0-1.200.4-2.300 1-3a2.500 2.500 0 0 0 2.500 2.500Z"/>',
  heart: '<path d="M19.500 12.600 12 20l-7.500-7.400A4.900 4.900 0 0 1 12 6a4.900 4.900 0 0 1 7.500 6.600Z"/>',
  pot: '<path d="M2 12h20M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M4 8.500l16-4M9 7l-.4-1.600a2 2 0 0 1 1.400-2.400l1.900-.5a2 2 0 0 1 2.400 1.500l.4 1.700"/>',
  cup: '<path d="M6 2.500v2M10 2.500v2M14 2.500v2M17 8.500v8.500a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8.500Zm0 0h1a3.500 3.500 0 0 1 0 7h-1"/>',
  tree: '<path d="M8 18.500a4 4 0 0 1-2.200-7.300A3.500 3.500 0 0 1 9 5.500a3 3 0 1 1 6 0 3.500 3.500 0 0 1 3.200 5.700A4 4 0 0 1 16 18.500ZM12 11v11M12 15l2.500-2"/>',
  fish: '<path d="M6.500 12c.9-3.500 4.900-6 8.500-6s6.100 2.500 7 6c-.9 3.500-3.400 6-7 6s-7.600-2.500-8.500-6ZM18 11.500v.5M7 10.700C7 8 5.600 6 2.700 5.500c-1 1.500-1 5 .3 6.500-1.300 1.500-1.300 5-.3 6.500C5.600 18 7 16 7 13.300"/>',
  award: '<circle cx="12" cy="8.500" r="6"/><path d="m15.500 13.500 1.500 8.500-5-3-5 3 1.500-8.500"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  globe: '<circle cx="12" cy="12" r="9.500"/><path d="M2.500 12h19M12 2.500a14.500 14.500 0 0 1 0 19 14.500 14.500 0 0 1 0-19Z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.800 6.100C15.500 5 17 4.500 19 2c1 2 2 4.200 2 8 0 5.500-4.800 10-10 10ZM2 21c0-3 1.900-5.400 5.100-6C9.500 14.500 12 13 13 12"/>',
  family: '<circle cx="8" cy="6" r="2.500"/><circle cx="16.500" cy="8" r="2"/><path d="M4 21v-6a4 4 0 0 1 8 0v6M13.500 21v-4a3 3 0 0 1 6 0v4"/>',
  gem: '<path d="M6 3h12l4 6-10 12.500L2 9ZM2 9h20M11 3 8 9l4 12.500L16 9l-3-6"/>',
  pine: '<path d="m17 14 3 3.300a1 1 0 0 1-.7 1.700H4.700a1 1 0 0 1-.7-1.700L7 14h-.3a1 1 0 0 1-.7-1.700L9 9h-.2A1 1 0 0 1 8 7.300L12 3l4 4.300A1 1 0 0 1 15.200 9H15l3 3.300a1 1 0 0 1-.7 1.700ZM12 22v-3"/>',
  arch: '<path d="M4 21V10a8 8 0 0 1 16 0v11M2 21h20M9 21v-6.500a3 3 0 0 1 6 0V21M4 11h3M17 11h3M12 2v3.500"/>',
  umbrella: '<path d="M22 12a10 10 0 0 0-20 0ZM12 12v7.500a2 2 0 0 0 4 0M12 2V1"/>',
  slide: '<path d="M4 21V4.500a2 2 0 0 1 4 0V8c0 4 3 4 5.500 5s3 3 3 5.500H22M4 9h4M4 13h5M4 17h8M8 21v-8"/>',
  golf: '<path d="M10 18V2l8 4-8 4"/><path d="M5 20c0-1.400 3.100-2.500 7-2.500s7 1.100 7 2.500-3.100 2-7 2-7-.6-7-2Z"/>',
  lotus: '<path d="M12 21c-5 0-9-3-10-8 3 0 5 .8 6.500 2-.5-4 1-8 3.500-11 2.500 3 4 7 3.500 11 1.500-1.200 3.500-2 6.500-2-1 5-5 8-10 8Z"/>',
  city: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M2.500 22h19M10 6.500h.01M14 6.500h.01M10 10.500h.01M14 10.500h.01M10 14.500h.01M14 14.500h.01M10 22v-4h4v4"/>',
  home: '<path d="m3 10.500 9-7.500 9 7.500V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M12 18s-3.500-2-3.500-4.200A1.800 1.800 0 0 1 12 13a1.800 1.800 0 0 1 3.500.8C15.500 16 12 18 12 18Z"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10ZM18 3v4M16 5h4"/>',
  view: '<path d="m2 19.500 6.500-11 4 6.500 2.500-3.500 7 8Z"/><circle cx="17.500" cy="5.500" r="2.500"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.900 4.900l1.400 1.400m11.400 11.400 1.400 1.400M2 12h2m16 0h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>',
  sail: '<path d="M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4ZM21 14.500 10 2 3 14.500ZM10 2v16"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8.300 8.300h.01M15.700 8.300h.01M12 12h.01M8.300 15.700h.01M15.700 15.700h.01" stroke-width="2.800"/>',
  wand: '<path d="M9.900 15.500 8.500 21l-1.400-5.500a2 2 0 0 0-1.400-1.400L.500 12.700l5.200-1.400a2 2 0 0 0 1.400-1.400l1.400-5.200 1.400 5.200a2 2 0 0 0 1.400 1.400l5.200 1.400-5.200 1.400a2 2 0 0 0-1.400 1.400ZM19 2.500v5M16.500 5h5M20 17v4M18 19h4"/>'
};
module.exports = { food, stay, icons, top, all: { food, stay } };
