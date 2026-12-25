# Paid links and sponsors in the planner

Shown on `/trip-planner/` (ride panel, "Before you rent", "Compare rides", place panel) and `/distances/`. All settings are in `_data/partners.js`. While it is empty, nothing paid shows anywhere.

## Partner programmes

- **Awin**: put the publisher number in `awin`. That one number turns on EconomyBookings (rental cars, advertiser 124866) and Airport Transfer Portal (airport transfers, advertiser 124434). Join both advertisers inside Awin first, or clicks pay nothing.
- **Any other programme** (DiscoverCars, Travelpayouts, Viator, GetYourGuide...): make the tracked link in their own tool and paste it into that slot's `link`. It wins over Awin for that slot.
- Both landing pages were opened and checked on 25 December 2026. Open them again before switching on, then click the live link once and look for the visit in the partner's report.
- Links carry `rel="sponsored"`, the words "Ad link · Reklam" and a commission note. Keep all three.

## Local sponsors

Add a row to `sponsors` (fields are listed in the file). A row shows only with a licence number, an area and dates that cover today (`lib/partners.js`). At most two show at once, below the ride options, labelled "Ad · Reklam" with the firm's name and licence.

- Transfers: ask for the TÜRSAB agency licence and the transport permit. Taxis: commercial plate and municipal licence. Never list a firm without them.
- A sponsor never changes the order, the prices or what the plan picks. If that ever changes, Turkish ad rules ask for the word "Reklam" on the ranking itself.
- Have a lawyer read the first sponsor contract.

## Prices

`_data/fares.json` feeds the planner, the distance page and the airport guide: city card, minibus fares, taxi meter, airport transfers, a driver for the day, rental cars by month, and the euro rate. Change a number there, update `checked`, and every page follows. `tests/guides.test.js` holds two taxi sums that change with the tariff.
