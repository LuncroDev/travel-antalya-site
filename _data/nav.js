// Main navigation and mega-menu content. Each item opens a panel with
// grouped links on the left and two photo features on the right.
module.exports = {
  utility: [
    { label: 'Trip planner', href: '/trip-planner/' },
    { label: 'Map', href: '/map/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'Destinations', href: '/destinations/' },
    { label: 'Plan your trip', href: '/plan-your-trip/' },
    { label: 'Health', href: '/health/' },
    { label: 'Contact', href: '/contact/' }
  ],
  main: [
    {
      label: 'Explore', href: '/things-to-do/', icon: 'compass',
      groups: [
        { title: 'Things to do', href: '/things-to-do/', links: [
          { label: 'Tours & activities', href: '/tours/' },
          { label: 'Kaleiçi Old Town', href: '/things-to-do/kaleici-old-town/' },
          { label: 'Aspendos Theatre', href: '/things-to-do/aspendos-theatre/' },
          { label: 'Perge Ancient City', href: '/things-to-do/perge-ancient-city/' },
          { label: 'Düden Waterfalls', href: '/things-to-do/duden-waterfalls/' },
          { label: 'Konyaaltı Beach', href: '/things-to-do/konyaalti-beach/' },
          { label: 'Köprülü Canyon', href: '/things-to-do/koprulu-canyon/' }
        ] },
        { title: 'Nature & history', href: '/things-to-do/', links: [
          { label: 'Termessos', href: '/things-to-do/termessos/' },
          { label: 'Side Ancient City', href: '/things-to-do/side-ancient-city/' },
          { label: 'Manavgat Waterfall', href: '/things-to-do/manavgat-waterfall/' },
          { label: 'Olympos & the Chimaera', href: '/things-to-do/olympos-and-the-chimaera-flames/' },
          { label: 'Tahtalı cable car', href: '/things-to-do/tahtali-olympos-cable-car/' },
          { label: 'Antalya Museum', href: '/things-to-do/antalya-museum/' }
        ] },
        { title: 'Plan your trip', href: '/plan-your-trip/', links: [
          { label: 'Trip planner', href: '/trip-planner/' },
          { label: 'Airport to your hotel', href: '/airport-to-hotel/' },
          { label: 'Antalya map', href: '/map/' },
          { label: 'Beach finder', href: '/beaches/' },
          { label: 'Drive times', href: '/distances/' },
          { label: 'What will it cost?', href: '/blog/is-antalya-expensive-for-tourists-cost-of-travel-explained/#tc-title' },
          { label: 'Which month suits you?', href: '/blog/what-is-the-best-time-to-visit-antalya-for-ideal-weather/#mp-title' },
          { label: 'Weather today & forecast', href: '/blog/current-antalya-weather-in-turkey/' },
          { label: 'Weather by month', href: '/blog/antalya-weather-by-months-what-to-expect-before-you-visit/' },
          { label: 'Time in Antalya', href: '/time-in-antalya/' },
          { label: 'Hospitals & pharmacies', href: '/health/hospitals/' },
          { label: 'Accessible Antalya', href: '/accessible-antalya/' }
        ] }
      ],
      features: [
        { photo: 'tours-suluada-boats', title: 'Pick a tour: boats, rafting, jeeps', href: '/tours/' },
        { photo: 'aspendos-theatre', title: 'A Roman stage that still sings', href: '/things-to-do/aspendos-theatre/' }
      ]
    },
    {
      label: 'Destinations', href: '/destinations/', icon: 'map',
      groups: [
        { title: 'Beach resorts', href: '/destinations/', links: [
          { label: 'Side', href: '/destinations/side/' },
          { label: 'Belek', href: '/destinations/belek/' },
          { label: 'Lara Beach', href: '/destinations/lara/' },
          { label: 'Alanya', href: '/destinations/alanya/' },
          { label: 'Kemer', href: '/destinations/kemer/' },
          { label: 'Konyaaltı', href: '/destinations/konyaalti/' }
        ] },
        { title: 'Towns & city', href: '/destinations/', links: [
          { label: 'Antalya city centre', href: '/destinations/muratpasa/' },
          { label: 'Kaş', href: '/destinations/kas/' },
          { label: 'Kalkan', href: '/destinations/kalkan/' },
          { label: 'Olympos & Adrasan', href: '/destinations/kumluca/' },
          { label: 'Manavgat', href: '/destinations/manavgat/' },
          { label: 'Which area suits me?', href: '/where-to-stay/' }
        ] },
        { title: 'History & highlands', href: '/destinations/', links: [
          { label: 'Aksu (Perge)', href: '/destinations/aksu/' },
          { label: 'Demre', href: '/destinations/demre/' },
          { label: 'Döşemealtı', href: '/destinations/dosemealti/' },
          { label: 'Elmalı', href: '/destinations/elmali/' },
          { label: 'All resorts & districts', href: '/destinations/' }
        ] }
      ],
      features: [
        { photo: 'kas-harbour', title: 'Kaş: slow days, blue water', href: '/destinations/kas/' },
        { photo: 'alanya-castle', title: 'Alanya’s castle peninsula', href: '/destinations/alanya/' }
      ]
    },
    {
      label: 'Places To Stay', href: '/hotels/', icon: 'bed',
      groups: [
        { title: 'By area', href: '/hotels/', links: [
          { label: 'Which area suits me?', href: '/where-to-stay/' },
          { label: 'Antalya city', href: '/hotels/?area=Antalya%20city' },
          { label: 'Kaleiçi', href: '/hotels/?area=Kalei%C3%A7i' },
          { label: 'Konyaaltı', href: '/hotels/?area=Konyaalt%C4%B1' },
          { label: 'Lara & Kundu', href: '/hotels/?area=Lara%20%26%20Kundu' },
          { label: 'Belek', href: '/hotels/?area=Belek' },
          { label: 'Kemer', href: '/hotels/?area=Kemer' },
          { label: 'Side', href: '/hotels/?area=Side' },
          { label: 'Alanya', href: '/hotels/?area=Alanya' }
        ] },
        { title: 'By style', href: '/hotels/', links: [
          { label: 'Pure luxury', href: '/hotels/?vibe=lux' },
          { label: 'Into nature', href: '/hotels/?vibe=nature' },
          { label: 'Coastal resorts', href: '/hotels/?type=Coastal%20resort' },
          { label: 'Golf resorts', href: '/hotels/?type=Golf%20resort' },
          { label: 'Boutique & heritage', href: '/hotels/?type=Boutique%20%26%20heritage' },
          { label: 'City hotels', href: '/hotels/?type=City%20hotel' },
          { label: 'Long stays & remote work', href: '/long-stay/' },
          { label: 'Airbnb homes', href: '/holiday-homes/' },
          { label: 'All hotels', href: '/hotels/' }
        ] }
      ],
      features: [
        { photo: 'rixos-belek-2015-1', title: 'Belek’s big resorts', href: '/hotels/?area=Belek' },
        { photo: 'kaleici-marina', title: 'Sleep inside the old walls', href: '/hotels/?area=Kalei%C3%A7i' }
      ]
    },
    {
      label: 'Eat & Drink', href: '/restaurants/', icon: 'food',
      groups: [
        { title: 'Restaurants & bars', href: '/restaurants/', links: [
          { label: 'All restaurants & bars', href: '/restaurants/' },
          { label: 'Bars & night out', href: '/restaurants/?vibe=bars' },
          { label: 'Sea & sunset tables', href: '/restaurants/?vibe=sunset' },
          { label: 'Slow breakfasts', href: '/restaurants/?vibe=breakfast' },
          { label: 'Seafood & meze', href: '/restaurants/?vibe=fish' },
          { label: 'Traditional Turkish', href: '/restaurants/?q=turkish' },
          { label: 'Regional Antalya dishes', href: '/restaurants/?q=regional' },
          { label: 'Vegan & vegetarian', href: '/restaurants/?vibe=green' }
        ] },
        { title: 'Where to eat', href: '/restaurants/', links: [
          { label: 'Kaleiçi', href: '/restaurants/?area=Kalei%C3%A7i%20old%20town' },
          { label: 'Lara', href: '/restaurants/?area=Lara%20%26%20%C5%9Eirinyal%C4%B1' },
          { label: 'Side', href: '/restaurants/?area=Side' },
          { label: 'Kaş & Kalkan', href: '/restaurants/?q=kas' },
          { label: 'Alanya', href: '/restaurants/?area=Alanya' }
        ] }
      ],
      features: [
        { photo: 'kalkan-harbour', title: 'Harbour tables at sunset', href: '/restaurants/?q=kalkan' },
        { photo: 'kas-harbour', title: 'Meze nights in Kaş', href: '/restaurants/?q=kas' }
      ]
    },
    {
      label: 'Events', href: '/events/', icon: 'calendar',
      groups: [
        { title: 'What’s on', href: '/events/', links: [
          { label: 'All events', href: '/events/' },
          { label: 'Concerts', href: '/events/category/concerts/' },
          { label: 'Theatre', href: '/events/category/theatre/' },
          { label: 'Festivals', href: '/events/category/festivals/' },
          { label: 'Comedy', href: '/events/category/comedy/' }
        ] },
        { title: 'More', href: '/events/', links: [
          { label: 'Family', href: '/events/category/family/' },
          { label: 'Sports', href: '/events/category/sports/' },
          { label: 'Culture', href: '/events/category/culture/' },
          { label: 'Nightlife', href: '/events/category/nightlife/' }
        ] }
      ],
      features: [
        { photo: 'aspendos-entrance', title: 'Opera under the stars', href: '/events/aspendos-international-opera-and-ballet-festival/' },
        { photo: 'side-theatre', title: 'Big dates in 2027', href: '/events/#big-dates' }
      ]
    },
    {
      label: 'Golf', href: '/golf/', icon: 'golf',
      groups: [
        { title: 'Golf in Belek', href: '/golf/', links: [
          { label: 'All golf courses', href: '/golf/' },
          { label: 'Carya Golf Club', href: '/golf/carya-golf-club/' },
          { label: 'Montgomerie Maxx Royal', href: '/golf/montgomerie-maxx-royal-golf-club/' },
          { label: 'Gloria Golf Club', href: '/golf/gloria-golf-club/' },
          { label: 'National Golf Club', href: '/golf/national-golf-club/' }
        ] },
        { title: 'Plan a golf trip', href: '/golf/', links: [
          { label: 'Golf resorts', href: '/hotels/?type=Golf%20resort' },
          { label: 'Belek guide', href: '/destinations/belek/' }
        ] }
      ],
      features: [
        { photo: 'regnum-carya-golf-2022', title: 'Fairways by the pines', href: '/golf/' },
        { photo: 'nobilis-golf', title: 'Build a stay around your round', href: '/hotels/?type=Golf%20resort' }
      ]
    }
  ]
};
