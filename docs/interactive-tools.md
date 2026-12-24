# Interactive tools

| Page | Script | Data |
|---|---|---|
| `/trip-planner/` | `js/planner.js` | attractions, restaurants and events from `/data/explore.json` |
| `/map/`, homepage map | `js/explorer.js` | same |
| `/beaches/` | `js/beach-finder.js` | `_data/beaches.js` |
| `/where-to-stay/` | `js/stay-finder.js` | `_data/stayAreas.js` |
| `/distances/` | `js/distances.js` | road table in `js/ta-core.js` |
| Weather strip on weather posts | `js/weather-now.js` | `netlify/functions/weather.mjs` (MET Norway, CC BY 4.0) |

Shared: `js/ta-core.js` (road distances, time needed per place, plan building; runs in the browser, at build time and in functions), `js/ta-mapkit.js` (map, photo pins, saved places), `css/tools.css`.

**New content appears by itself.** A new attraction, hotel, restaurant or event file shows up in the map and planner on the next build. Give attractions `map_lat` and `map_lng`. For a better plan, add one line for the slug in `FACTS` (`P` in `js/ta-core.js`): nearest road point, km and minutes from it, hours needed, tags, how it suits children, season notes. Closed places get `off`.

**Rules.** Exact pins only with real coordinates. Hotels, restaurants and golf clubs are grouped by area. Drive times are estimates and say so.

## AI planner switch

The planner understands plain sentences on its own, free of charge. An AI model can take over that step for freer requests ("change day 2 to something quieter", any language). It is **off**: `_data/features.js` → `aiPlanner: true` turns on both the page and `/api/trip-plan`, and needs the owner's yes because every plan spends Netlify credits.

- Runs through Netlify AI Gateway, so there is no key in the repo.
- Only places in our guide can appear in an answer (`lib/trip-ai.js` drops anything else), and prices, hours and links are not allowed in the reply.
- Limits: 6 requests a minute per visitor, 150 a day and 1,500 a month for the whole site. Past a limit, or on any error, visitors get the free planner instead.
