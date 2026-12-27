// The Antalya weather cluster: one main guide plus one post per month.
// blog-detail.njk shows these links on every Weather post so the posts
// support the main guide instead of competing with it.
module.exports = {
  hub: { label: 'Antalya weather by month', href: '/blog/antalya-weather-by-months-what-to-expect-before-you-visit/' },
  months: [
    ['January', 'is-january-a-bad-time-to-visit-antalya-weather-explained-honestly'],
    ['February', 'what-is-antalya-weather-really-like-in-february'],
    ['March', 'antalya-weather-in-march-can-you-enjoy-the-city-yet'],
    ['April', 'is-antalya-weather-good-in-april-for-a-holiday-or-too-risky'],
    ['May', 'is-may-one-of-the-best-months-for-antalya-weather'],
    ['June', 'antalya-weather-in-june-perfect-summer-or-too-hot-to-explore'],
    ['July', 'how-extreme-is-antalya-weather-in-july-for-tourists'],
    ['August', 'antalya-weather-in-august-can-you-still-enjoy-outdoor-activities'],
    ['September', 'is-september-the-sweet-spot-for-antalya-weather'],
    ['October', 'antalya-weather-in-october-summer-feel-or-start-of-autumn'],
    ['November', 'is-antalya-weather-pleasant-in-november-or-already-winter'],
    ['December', 'is-december-too-cold-in-antalya-weather-rain-sea-conditions']
  ].map(([label, slug]) => ({ label, slug, href: `/blog/${slug}/` })),
  // The whole country, one article per month, shown beside those articles.
  turkey: { label: 'Best time to visit Turkey', slug: 'best-time-to-visit-turkey', href: '/blog/best-time-to-visit-turkey/', months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(label => ({ label, slug: `turkey-weather-in-${label.toLowerCase()}`, href: `/blog/turkey-weather-in-${label.toLowerCase()}/` })) },
  // Resort weather pages (content/weather/en) and the guides each one links to: [English label, URL, German label].
  places: [['Side', '/weather/side/'], ['Belek', '/weather/belek/'], ['Lara Beach', '/weather/lara-beach/'], ['Alanya', '/weather/alanya/'], ['Kemer', '/weather/kemer/'], ['Kaş', '/weather/kas/'], ['Kalkan', '/weather/kalkan/']],
  guides: {
    side: [['Side guide', '/destinations/side/', 'Reiseführer Side'], ['Things to do', '/blog/things-to-do-in-side/', 'Unternehmungen'], ['Where to stay', '/blog/where-to-stay-in-side/', 'Hotels und Lagen'], ['Hotels in Side', '/hotels/?area=Side', 'Alle Hotels']],
    belek: [['Belek guide', '/destinations/belek/', 'Reiseführer Belek'], ['Golf courses', '/golf/', 'Golfplätze'], ['Things to do', '/blog/things-to-do-in-belek/', 'Unternehmungen'], ['Where to stay', '/blog/where-to-stay-in-belek/', 'Hotels und Lagen']],
    lara: [['Lara Beach guide', '/destinations/lara/', 'Reiseführer Lara'], ['The beach', '/things-to-do/lara-beach/', 'Der Strand'], ['Things to do', '/blog/things-to-do-in-lara/', 'Unternehmungen'], ['Where to stay', '/blog/where-to-stay-in-lara-and-kundu/', 'Hotels und Lagen']],
    alanya: [['Alanya guide', '/destinations/alanya/', 'Reiseführer Alanya'], ['Things to do', '/blog/things-to-do-in-alanya/', 'Unternehmungen'], ['Cleopatra Beach', '/things-to-do/cleopatra-beach/', 'Kleopatra-Strand'], ['Where to stay', '/blog/where-to-stay-in-alanya/', 'Hotels und Lagen']],
    kemer: [['Kemer guide', '/destinations/kemer/', 'Reiseführer Kemer'], ['Things to do', '/blog/things-to-do-in-kemer/', 'Unternehmungen'], ['Tahtalı cable car', '/things-to-do/tahtali-olympos-cable-car/', 'Tahtalı-Seilbahn'], ['Where to stay', '/blog/where-to-stay-in-kemer/', 'Hotels und Lagen']],
    kas: [['Kaş guide', '/destinations/kas/', 'Reiseführer Kaş'], ['Things to do', '/blog/things-to-do-in-kas/', 'Unternehmungen'], ['Beaches', '/blog/best-beaches-in-kas/', 'Strände'], ['Where to stay', '/blog/where-to-stay-in-kas/', 'Hotels und Lagen']],
    kalkan: [['Kalkan guide', '/destinations/kalkan/', 'Reiseführer Kalkan'], ['Things to do', '/blog/things-to-do-in-kalkan/', 'Unternehmungen'], ['Beaches', '/blog/best-beaches-in-kalkan/', 'Strände'], ['Where to eat', '/blog/where-to-eat-in-kalkan/', 'Restaurants']]
  }
};
