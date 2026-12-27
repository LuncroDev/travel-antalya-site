# Interactive tools

| Page | Script | Data |
|---|---|---|
| `/trip-planner/` | `js/planner.js` (with `js/ta-rides.js`, `js/ta-guide.js`, `css/planner.css`) | attractions, hotels, restaurants, events, fares and paid links from `/data/explore.json` |
| `/map/`, homepage map | `js/explorer.js` | same |
| `/beaches/` | `js/beach-finder.js` | `_data/beaches.js` |
| `/where-to-stay/` | `js/stay-finder.js` | `_data/stayAreas.js` |
| `/time-in-antalya/`, `/de/uhrzeit-antalya/`, `/ru/vremya-v-antalii/` | `js/ta-time.js`, picture: `js/harbour.js` | `_data/timeHub.js` (words, cities, FAQ in three languages) |
| "Which month suits you?" in the best-time post | `js/month-picker.js` | `_data/monthPicker.js` |
| "What will your trip cost?" in the "Is Antalya expensive" post | `js/trip-cost.js` (with `js/ta-rides.js`) | `_data/tripCost.js`, `_data/fares.json` |
| Handicap finder above the table on `/golf/` | `js/golf-finder.js` | `_data/golfHub.js` |
| `/distances/` | `js/distances.js` (with `js/ta-rides.js`) | road table in `js/ta-core.js`, fares in `_data/fares.json` |
| Weather strip on weather posts, big box on `/weather/<resort>/`, `/de/wetter-…/` and the "today" post | `js/weather-now.js` | `netlify/functions/weather.mjs` (MET Norway, CC BY 4.0) |

Shared: `js/ta-core.js` (road distances, time needed per place, plan building; runs in the browser, at build time and in functions), `js/ta-mapkit.js` (map, photo pins, saved places), `css/tools.css`.

**Tools inside a post.** Front matter `tool: month` or `tool: cost` puts the tool before the first H2 (`blog-detail.njk`, `_includes/tool-*.njk`, scripts in `POST_TOOLS` in `_data/eleventyComputed.js`). The trip cost tool uses the same menu prices as the text of its post ("What a day costs"): change both together. Dates of Ramadan, Bayram and the Runtalya marathon in `_data/monthPicker.js` are for 2027.

**The harbour picture on the time pages.** One real photo (`images/editorial/kaleici-marina.jpg`, REHBER0770, CC BY-SA 4.0, so the picture carries the same licence). The credit and what we changed stand on `/photography/` like for every other photo, in `changes` of `kaleici-marina` in `_data/editorialPhotos.json`: keep that text. The owner wants no caption under the picture. `scripts/harbour/1_level.py` to `6_pack.py`, run in that order from an empty folder, level it, find sky and water, relight it for evening and night and write `images/harbour/`. No AI picture is involved. `js/harbour.js` (WebGL) blends the three pictures by the minutes to the nearest sunrise or sunset and adds waves, clouds, stars, the moon in its real phase and the boats (`WAYS`: route, speed, size). Without WebGL the plain picture changes with the hour; with reduced motion nothing moves by itself. Only the pictures needed for the current light are loaded.

**Where visitors find the tools.** `/plan-your-trip/` lists all of them (`cards` in `_data/tools.js`; `hub: true` means only there, so the other pages keep one row of four). The menu (`_data/nav.js`), the short links under the planner box on the homepage and the footer lead to them too.

**Articles that lead to the tools.** The strip at the top of an article is chosen by its slug in `lib/explore.js` (`OWN_TOOL`, then `toolFor`): golf articles get the handicap finder, money articles the trip cost tool, clock and daylight articles the time page, `turkey-weather-in-…` the month picker. Time page: `time-difference-uk-turkey`. Month picker: `best-time-to-visit-turkey` and the twelve `turkey-weather-in-<month>` posts. Trip cost: `how-much-spending-money-for-turkey`, `turkish-currency-lira-euros-cards`. Golf: `golf-holidays-in-turkey`. Airport board (when it is live): `how-long-is-the-flight-to-antalya`. The sums in the spending money post are the tool's own results: run the same examples again when prices in `_data/tripCost.js` or `_data/fares.json` change.

**Photos in the small tools.** Trip cost: `PHOTO` in `_data/tripCost.js` (one per place) and the three eating pictures from `images/vibes/`. Golf table: `images/clubs/<slug>.webp`, 336 x 252, cut from each club's own photo in `content/golf/`; a new club needs one.

**New content appears by itself.** A new attraction, hotel, restaurant or event file shows up in the map and planner on the next build. Give attractions `map_lat` and `map_lng`. For a better plan, add one line for the slug in `FACTS` (`P` in `js/ta-core.js`): nearest road point, km and minutes from it, hours needed, tags, how it suits children, season notes. Closed places get `off`.

**Rides.** `js/ta-rides.js` gives every way to make one trip (walk, bus or dolmuş, taxi, VIP driver, rental car) with minutes, a price and one line of advice. Prices only in `_data/fares.json`. Paid links and sponsors: `docs/partner-links.md`.

**Food and evenings.** `js/ta-guide.js`: `EAT` has one line per restaurant (meals, tags, hours, what to order), read from the venue's own pages. A restaurant without a line is placed by its cuisine text; bars and clubs never become lunch or dinner. `EVE` lists what to do after dinner per area. A new all-inclusive hotel is recognised from its text; if the words only appear to say no, add its slug to `NOT_ALL_IN` in `lib/explore.js`.

**Weather by resort.** Text in `content/weather/en` and `content/weather/de`, one file per place; `place` must exist in `PLACES` (`lib/weather.js`). The monthly tables are official 1991–2020 averages, so they never need updating. Links between the pages: `_data/weatherCluster.js`.

**Destination guides.** `content/destinations/<slug>.md` makes `/destinations/<slug>/` (19 districts plus Side, Belek, Lara and Kalkan). `see` lists attraction slugs, `areas` the hotel and restaurant areas from `lib/map.js`, `node` the road point for drive times (leave empty if there is none). Hotel and restaurant pages link to the right guide by themselves (`guideFor` in `lib/places.js`).

**Plan links.** The whole plan lives in the page address. Links made before 25 December 2026 (`days`, `base`, `month`, `who`, `car`, `p`...) must keep opening; there is a browser test for it.

**Rules.** Exact pins only with real coordinates. Hotels, restaurants and golf clubs are grouped by area. Drive times are estimates and say so.

## AI planner switch

The planner understands plain sentences on its own, free of charge. An AI model can take over that step for freer requests ("change day 2 to something quieter", any language). It is **off**: `_data/features.js` → `aiPlanner: true` turns on both the page and `/api/trip-plan`, and needs the owner's yes because every plan spends Netlify credits.

- Runs through Netlify AI Gateway, so there is no key in the repo.
- Only places in our guide can appear in an answer (`lib/trip-ai.js` drops anything else), and prices, hours and links are not allowed in the reply.
- Limits: 6 requests a minute per visitor, 150 a day and 1,500 a month for the whole site. Past a limit, or on any error, visitors get the free planner instead.
