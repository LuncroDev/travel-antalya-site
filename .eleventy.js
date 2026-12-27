module.exports = function (eleventyConfig) {
  eleventyConfig.on('eleventy.before', () => require('./scripts/validate-photo-rights')());
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("_redirects");
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("ads.txt");

  const { slugify, jsonForHtml, absoluteUrl } = require('./lib/content');
  eleventyConfig.addFilter('slugify', slugify);
  eleventyConfig.addFilter('jsonForHtml', jsonForHtml);
  eleventyConfig.addFilter('withPhotos', function (list, photos) { return list.map(a => { const src = photos.find(p => p.id === a.photo).src; return { ...a, src: eleventyConfig.getFilter('opt')(src, 640), set: eleventyConfig.getFilter('srcset')(src) }; }); }); // preview only
  eleventyConfig.addFilter('absoluteUrl', absoluteUrl);
  eleventyConfig.addFilter('mapPoints', require('./lib/map').mapPoints);
  for (const [name, fn] of Object.entries(require('./lib/explore'))) eleventyConfig.addFilter(name, fn);
  for (const [name, fn] of Object.entries(require('./lib/places'))) eleventyConfig.addFilter(name, fn);
  for (const [name, fn] of Object.entries(require('./lib/event-list'))) if (name !== 'eventSchema') eleventyConfig.addFilter(name, fn);
  const { healthRows, localPhoto, jsonText } = require('./lib/health');
  eleventyConfig.addFilter('healthRows', healthRows);
  eleventyConfig.addFilter('localPhoto', localPhoto);
  eleventyConfig.addFilter('jsonText', jsonText);
  for (const [name, fn] of Object.entries(require('./lib/booking'))) eleventyConfig.addFilter(name, fn);
  eleventyConfig.addFilter('twoDecimals', n => Number(n).toFixed(2));
  eleventyConfig.addFilter('shortDay', d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }));
  eleventyConfig.addFilter('take', (items, count) => (items || []).slice(0, count));
  eleventyConfig.addFilter('encodeUri', value => encodeURIComponent(value || ''));
  for (const [name, fn] of Object.entries(require('./lib/discovery'))) eleventyConfig.addFilter(name, fn);
  for (const [name, fn] of Object.entries(require('./lib/ui'))) eleventyConfig.addFilter(name, fn);
  for (const [name, fn] of Object.entries(require('./lib/vibes'))) eleventyConfig.addFilter(name, fn);
  const covers = require('./lib/event-covers'), { eventPhoto } = require('./lib/ui');
  eleventyConfig.addFilter('eventCover', covers.eventCover);
  eleventyConfig.addFilter('coverArt', covers.coverArt);
  eleventyConfig.addFilter('coverDate', covers.coverDate);
  const eventUtils = require('./lib/events');
  for (const name of ['eventDate', 'eventStatus', 'eventStatusLabel', 'eventDateLabel']) eleventyConfig.addFilter(name, eventUtils[name]);
  eleventyConfig.on('eleventy.after', () => { require('./scripts/sitemap')(); require('./scripts/validate-built-photo-rights')(); });
  eleventyConfig.addGlobalData('buildDate', () => new Date().toISOString().slice(0, 10));
  // Files are cached for an hour, so a second publish on one day needs its own address.
  const assetVersion = new Date().toISOString().slice(0, 16).replace(/\D/g, '');
  eleventyConfig.addGlobalData('assetVersion', () => assetVersion);
  eleventyConfig.addGlobalData('buildYear', () => new Date().getFullYear());
  eleventyConfig.addCollection('publicPages', api => api.getAll().filter(item => item.url && !item.url.startsWith('/content/') && !item.url.endsWith('.xml')));

  eleventyConfig.addCollection("hotels", function (collectionApi) {
    return collectionApi.getFilteredByGlob("content/hotels/*.md").sort((a, b) => {
      return (b.data.sponsored === true) - (a.data.sponsored === true) || (a.data.title || "").localeCompare(b.data.title || "");
    });
  });

  eleventyConfig.addCollection("restaurants", function (collectionApi) {
    return collectionApi.getFilteredByGlob("content/restaurants/*.md").sort((a, b) => {
      return (b.data.sponsored === true) - (a.data.sponsored === true) || (a.data.title || "").localeCompare(b.data.title || "");
    });
  });

  eleventyConfig.addCollection("golf", api => api.getFilteredByGlob("content/golf/*.md").sort((a,b) => a.data.title.localeCompare(b.data.title)));

  eleventyConfig.addCollection("blog", function (collectionApi) {
    return collectionApi.getFilteredByGlob("content/blog/*.md").sort((a, b) => {
      return new Date(b.data.date) - new Date(a.data.date);
    });
  });

  eleventyConfig.addCollection("thingsToDo", function (collectionApi) {
    const matched = collectionApi.getFilteredByGlob("content/things-to-do/*.md");
    return matched.sort((a, b) => {
      return (a.data.title || "").localeCompare(b.data.title || "");
    });
  });

  // German and Russian versions of attraction pages (content/i18n/<lang>/things-to-do).
  const byTitle = (a, b) => (a.data.title || "").localeCompare(b.data.title || "");
  eleventyConfig.addCollection("thingsDe", api => api.getFilteredByGlob("content/i18n/de/things-to-do/*.md").sort(byTitle));
  eleventyConfig.addCollection("thingsRu", api => api.getFilteredByGlob("content/i18n/ru/things-to-do/*.md").sort(byTitle));
  eleventyConfig.addCollection("translatedThings", api => api.getFilteredByGlob("content/i18n/*/things-to-do/*.md"));

  // Destination guides: 19 districts plus the resorts Side, Belek, Lara and Kalkan.
  eleventyConfig.addCollection("destinationGuides", api => api.getFilteredByGlob("content/destinations/*.md").sort((a, b) => a.data.name.localeCompare(b.data.name, 'tr')));
  // Weather by resort, English and German (content/weather/<lang>/).
  eleventyConfig.addCollection("weatherPlaces", api => api.getFilteredByGlob("content/weather/*/*.md").sort(byTitle));

  eleventyConfig.addCollection("events", function (collectionApi) {
    const matched = collectionApi.getFilteredByGlob("content/events/*.md");
    const sorted = matched.sort((a, b) => {
      return (eventUtils.eventDate(a.data.start_date) || '9999').localeCompare(eventUtils.eventDate(b.data.start_date) || '9999');
    });
    covers.assignCovers(sorted.map(e => e.data), d => !!eventPhoto(d));
    return sorted;
  });

  eleventyConfig.addCollection("eventCategories", function (collectionApi) {
    const events = collectionApi.getFilteredByGlob("content/events/*.md");
    const cats = {};
    events.forEach((e) => {
      const c = e.data.category;
      if (!c) return;
      if (!cats[c]) cats[c] = [];
      cats[c].push(e);
    });
    return Object.keys(cats).map((name) => {
      const catEvents = cats[name];
      const hasMedia = catEvents.some((e) => {
        return !!e.data.video || (Array.isArray(e.data.photos) && e.data.photos.length > 0);
      });
      return { name: name, events: catEvents, hasMedia: hasMedia };
    });
  });

  eleventyConfig.addCollection("deals", function (collectionApi) {
    return collectionApi.getFilteredByGlob("content/deals/*.md").sort((a, b) => {
      return (a.data.title || "").localeCompare(b.data.title || "");
    });
  });

  eleventyConfig.addCollection("featuredDeals", function (collectionApi) {
    const deals = collectionApi.getFilteredByGlob("content/deals/*.md");
    return deals.filter((d) => !!d.data.featured);
  });

  eleventyConfig.addCollection("dealCategoriesWithCounts", function (collectionApi) {
    const cats = collectionApi.getFilteredByGlob("content/deal-categories/*.md").sort((a, b) => {
      return (a.data.order || 99) - (b.data.order || 99);
    });
    const deals = collectionApi.getFilteredByGlob("content/deals/*.md");
    return cats.map((cat) => {
      const catDeals = deals.filter((d) => d.data.category === cat.data.slug);
      return { data: cat.data, deals: catDeals };
    });
  });

  return {
    dir: {
      input: ".",
      output: "_site",
      includes: "_includes",
    },
    templateFormats: ["html", "njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
