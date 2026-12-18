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
  ].map(([label, slug]) => ({ label, slug, href: `/blog/${slug}/` }))
};
