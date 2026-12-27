'use strict';
// "Where is what" on /map/. Distances from js/ta-core.js.
const core = require('../js/ta-core.js');
const row = (node, name, href, where, known) => { const l = core.leg('airport', node); return { name, href, where, known, km: core.kms(l.km), min: core.mins(l.min) }; };
module.exports = [
  row('city', 'Kaleiçi, the old town', '/destinations/muratpasa/', 'City centre, above the old harbour', 'Hadrian’s Gate, narrow lanes, restaurants'),
  row('konyaalti', 'Konyaaltı', '/destinations/konyaalti/', 'West side of the city', 'Long pebble beach, aquarium'),
  row('lara', 'Lara and Kundu', '/destinations/lara/', 'East side, next to the airport', 'Sandy beach, big hotels'),
  row('belek', 'Belek', '/destinations/belek/', 'East', 'Golf, The Land of Legends'),
  row('side', 'Side', '/destinations/side/', 'East', 'Temple by the sea, sandy beaches'),
  row('alanya', 'Alanya', '/destinations/alanya/', 'Far east', 'Castle, Cleopatra Beach'),
  row('kemer', 'Kemer', '/destinations/kemer/', 'South-west, below the mountains', 'Marina, Phaselis, cable car'),
  row('cirali', 'Olympos and Çıralı', '/things-to-do/olympos-and-the-chimaera-flames/', 'South-west', 'Ruins behind a quiet beach'),
  row('kas', 'Kaş', '/destinations/kas/', 'Far west', 'Small harbour, boat trips, diving'),
  row('kalkan', 'Kalkan', '/destinations/kalkan/', 'Far west', 'Villas, Kaputaş Beach, Patara')
];
