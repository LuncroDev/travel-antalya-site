# Daily content guide (for the Travel Antalya content bot)

This file is the brief for the automated daily run and for anyone adding content by hand
("research X and add it"). Read `DESIGN.md` for how pages look; this file says **what to write and how**.
The site is English-language. Today's date and Antalya time (Europe/Istanbul) apply to every date check.

## 1. Daily plan: fewer new pages, deeper pages (since 2026-12-10)

Google and AdSense judge the site on its weakest pages. In November 2026 the run published about
100 blog posts while 100 hotel pages stayed at about 80 words, so the daily run now spends most of
its effort making existing pages good. Quality over count: never pad.

| # | Type | What |
|---|---|---|
| 4 | **Thin page upgrades** | Pick from `_data/thinPages.json` (run `node scripts/thin-pages.js` first): hotels first, then golf, restaurants, things to do. Rewrite each to 350+ words, see §1a. |
| 2 | Events | Only upcoming events with a date confirmed on the organiser/ticket page. |
| 1 | New page **or** blog guide | One new hotel, restaurant, attraction or a long-form guide from `docs/content-queue.md` (see §4). Skip it on a day nothing is genuinely new and verifiable. |

When `_data/thinPages.json` is empty, switch the 4 upgrades to refreshing the oldest `last_checked` pages
(prices, opening dates, seasons) and to improving blog posts that get no search traffic.

### 1a. How to upgrade a thin page

- Research the place again from its official site and other sources you open today. Add every URL to `source_urls`, set `last_checked` to today.
- Write at least 350 words in your own words, warm and friendly, for a visitor deciding whether to go.
  Hotels: location and beach, who it suits, rooms, board/meal concept, pools and spa, kids' club, season dates, getting there from the airport, what to check before booking.
  Golf: courses and holes, designer, practice facilities, nearest hotels, season, how to book a tee time.
  Restaurants: dishes and style, setting, price level if published, hours, booking, nearby sights.
- Use different section headings per page; do not copy one template paragraph across pages.
- Delete the old generic paragraph "The profile summarizes the linked official property…" when you rewrite a hotel.
- Add `seo_title` (under 60 characters, with the place and area) and `seo_description` (under 155 characters).
- Link 2 to 4 related pages on the site (the destination page, nearby things to do, a relevant blog guide).
- A page leaves `thinPages.json` by itself once it passes 300 words; it then returns to Google and gets ads again.

## 2. Hard rules (AdSense + honesty)

1. **No invented facts.** Every name, address, date, price, award or facility must come from a source you
   opened today. Put that URL in `source_url`/`source_urls` and today's date in `last_checked`.
2. **No fake reviews, ratings, quotes, prices or "we stayed here" claims.** We are an editorial guide.
3. **No copied text.** Write in your own words; never paste paragraphs from hotel sites, TripAdvisor, etc.
4. **Events:** set `date_verified: true` only when the exact day/month/year is on the primary page.
   Never roll last year's festival forward.
5. **Michelin:** the 2027 MICHELIN Guide Türkiye (published December 2026) is the first to cover Antalya. Its Antalya list
   (https://guide.michelin.com/gb/en/antalya/antalya_2797999/restaurants) had 21 restaurants on 2026-12-22: 7 Bib Gourmand,
   14 selected, no stars. Only state a venue's Michelin status if its own guide.michelin.com page shows it today; never call
   an Antalya venue starred unless that page says so.
6. **Photos:** only use photos you can license (Wikimedia Commons CC BY / CC BY-SA, Pexels, Unsplash, or
   photos the owner supplied). Add each to `_data/editorialPhotos.json` with author, licence, licence URL,
   source URL, caption, `kind` (`property` or `destination`), `district_slug`, and for properties
   `property_slug`. Save the file under `images/editorial/` and run `python3 scripts/optimize-images.py`.
   If image downloads are blocked, add no photo — the site automatically shows a labelled area photo.
7. **Never** label a district photo as the venue. Never use AI-generated images as real places.

## 3. Front matter templates

Slugs are lowercase ASCII with hyphens (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u). Keep `excerpt` ≤ 160 characters.

**Hotel**
```yaml
---
title: "Hotel Name"
slug: "hotel-name"
tagline: "One sentence on where it is and who it suits."
category: "Coastal resort"   # City hotel | Boutique & heritage | Coastal resort | Golf resort
neighborhood: "Belek"        # Antalya city | Kaleiçi | Konyaaltı | Lara & Kundu | Belek | Kemer | Side | Alanya | Kaş | Kalkan
district_slug: "serik"       # see _data/destinations.json
official_url: "https://..."
source_url: "https://..."
source_label: "Official hotel or hotel-group website"
source_urls: ["https://..."]
last_checked: "YYYY-MM-DD"
excerpt: "≤160 characters."
booking_note: "One specific thing to check before booking."
---
```
Body: 350–600 words. Sections (H2): *Where it is*, *The setting* (beach/pool/grounds as published),
*Rooms & dining* (only what the official site lists), *Who it suits*, *Getting there* (airport distance
if published), *What to check for this stay*.

**Restaurant** — same keys as the hotel minus `category` values; use a cuisine `category`
(e.g. "Seafood and meze"), a precise `neighborhood` (e.g. "Kaleiçi / Mescit Sokak"), and add
`michelin_note: "Not in the 2027 MICHELIN Guide Türkiye selection for Antalya (checked YYYY-MM-DD)."`, or the venue's
actual status ("Bib Gourmand in…" / "Listed in…, without a star or Bib Gourmand") after checking its guide.michelin.com page.
Body 300–500 words: *The food*, *The setting*, *When to go*, *Booking*.

**Event** — copy the keys of an existing file in `content/events/` (`start_date`, optional `end_date`,
`date_verified`, `venue`, `district_slug`, `neighborhood`, `category`, `time_display`, `ticket_url`,
`source_name`, `verification_note`). Categories: Concerts, Theatre, Comedy, Festivals, Family,
Sports, Cultural, Nightlife, Conferences, Ballet & music. Body 200–350 words.

An event without a photo of its own gets a drawn cover by itself: the event's name on a coloured ground with a drawing that
fits the category (`lib/event-covers.js`, drawings in `images/covers/event-art.svg`). So do not add a venue, stock or AI photo
to fill the space. The same cover appears when a photo fails to load. Keep `title` short and put a translation in brackets at
the end, `Dantel (Lace)`: the cover shows it as a second line. Photo labels (`label`) are not printed on the photos; they show
on the event's own page under *About the photo*, with the photographer and licence.

**Things to do**
```yaml
---
title: "Place Name"
category: "Ancient Ruins"    # Ancient Ruins | Nature | Beaches | Adventure | Old Town | Museums | Parks & Gardens | Tours
tagline: "Short line."
map_lat: 36.88
map_lng: 30.70
excerpt: "≤160 characters."
district_slug: "muratpasa"
photo_id: "editorial-photo-id"   # optional
photo_exact: true                # false if the photo shows the area, not the place
featured: false
---
```
Body 500–900 words: what it is, highlights, how to get there, best time, tickets/opening (link the
official page, don't guess prices), tips, what's nearby (link other pages).

**Golf** — copy `content/golf/antalya-golf-club.md` keys; `category: "Golf club"`.

**Blog**
```yaml
---
title: "Keyword-led title (≤ 65 characters)"
slug: "keyword-led-slug"
date: YYYY-MM-DDT09:00:00+03:00
date_display: "Month D, YYYY"
category: "Beaches"     # Beaches | Weather | Hotels | Food | Golf | Itineraries | History | Practical
excerpt: "≤160 characters, includes the main keyword."
photo_id: "editorial-photo-id"
---
```

## 4. Writing style

- Voice: warm, confident, specific — like a well-travelled friend. Short sentences. No filler
  ("nestled", "hidden gem", "a feast for the senses", "whether you're… or…").
- SEO: one main keyword in title, slug, first paragraph and one H2; 2–4 related keywords naturally.
  Use H2/H3 headings every 150–250 words, lists for practical info, and a short FAQ (3–4 questions)
  at the end of blog guides.
- **Internal links:** every item links to 3+ existing pages (district, hotels area filter, related
  things to do, events). Use relative URLs like `/things-to-do/aspendos-theatre/`.
- External links: official sources only.
- Blog guides: 1,200–2,000 words.

## 5. Daily procedure

1. `git pull`, `npm ci`.
2. Run `node scripts/thin-pages.js` and read `_data/thinPages.json`; read `docs/content-queue.md`; list existing slugs in each folder to avoid duplicates.
3. Research each item (official sites, municipality, ticketing pages, GoTürkiye). Write files.
4. Photos: §2.6. Then `python3 scripts/optimize-images.py`.
5. Move used topics in `docs/content-queue.md` to *Done* with the date; add 5+ new ideas.
6. `npm run validate` — must pass. Fix, never skip.
7. One commit: `content: YYYY-MM-DD — N upgraded, M new (hotels: …, events: …)`; push to `main` (one deploy).
8. Report what was added, with links, and anything skipped and why.

## Venue photos

The site owner has decided that venue listings use photos from the venue's **own official website**, credited and linked (see `docs/photo-rights-policy.md` → Owner decision). Add up to 4 such image URLs to `photos_official` plus `photo_source`, and record each in `docs/photo-rights.json` → `owner_accepted`. Never use a sister property's photos, stock images, AI images, or photos from booking/review sites. Excluded assets stay excluded. Do not remove existing venue photos unless the owner asks.

## Vibes: eat & drink and places to stay

`/restaurants/` and `/hotels/` open as a mix, not A to Z. Visitors pick a vibe (`_data/vibeSet.js`), press "Surprise me", search, or choose an area.

- Give every restaurant, bar and hotel 1 to 4 `vibes`, the strongest first. Only use a vibe that the place's own page or our article supports: `adults` needs a stated age rule, `winter` needs heated pools or year-round opening, `green` needs real vegan or vegetarian dishes.
- Restaurants and bars also need a `vibe_line`: one line under 110 letters about how it feels to be there.
- The first photo in `photos_official` is the card. Choose food, the room or the terrace first; a building seen from the street goes last. Never put a third party's photo ahead of the venue's own.
- A place with no photo of its own shows a drawn panel. Do not fill it with a stock, generated or someone else's photo.
- A free-licence photo that shows the place itself (Wikimedia Commons, Flickr) is allowed and beats a third party's photo. Read the licence on the photo's own page: CC BY, CC BY-SA, CC0 or public domain only, never NC or ND, and check that it is not a namesake. Add `credit` (photographer / site), `license`, `license_url`, `source` (the photo's page), the year in `caption`, and `changes` when it was cropped. Name the file `venue-<slug>-cc-<n>.jpg`.
- The order is reshuffled on each build: labelled partners first, then the most upscale places with one other place after every three, then everyone else, areas and vibes spread out. Upscale means the `special` vibe ("Upscale dining") for food and `lux` ("Pure luxury") for hotels. Give them only when the place's own page or the MICHELIN Guide supports it: fine dining, tasting menus, a dress code, private villas, butlers.
- A cover photo needs at least 830 × 620 real pixels, better 1600 or more. Smaller ones look blurred on sharp screens and send the place further down. When a venue's image address ends in a size (`?width=448&height=224`, `-500x230.jpg`), use the address without it: that is the full photo.
- A new vibe needs an entry in `_data/vibeSet.js`, a tile in `images/vibes/` (480 × 640), and its id in `admin/schema.js`.
- **Bars** use `kind: "bar"`. Write about the place, the music and the setting. Turkish law (4250, article 6) forbids advertising or promoting alcoholic drinks, so no drink brands, alcohol prices, happy hours or "best cocktails" lines.

## German and Russian versions

German and Russian pages live in `content/i18n/de/` and `content/i18n/ru/` and are published under `/de/` and `/ru/` with hreflang links to the English page.

- Each translated file has `lang` and `translationOf` (the English URL, e.g. `/things-to-do/kaleici-old-town/`) and copies the photo, map and source fields of the English file. No `slug` or `permalink`.
- Translate only pages whose English text is complete (over 550 words). Translate faithfully: no new facts, same numbers and dates.
- When you change facts on an English page that has a translation, change the German and Russian files the same day.
- Link to the German or Russian version of a page when one exists; otherwise link to the English page.
- The health section works differently: see **Health pages in German and Russian** below.

## Health pages (`/health/`)

Text lives in `_data/health.js`, hospitals in `_data/healthFacilities.json`. The daily run does not add or change health pages by itself.

### Health pages in German and Russian

The wording for `/de/health/` and `/ru/health/` lives in `lib/health-i18n/de.js` and `lib/health-i18n/ru.js`; English page labels are in `lib/health-i18n/en.js`. Layout, links, map points and phone numbers come from the English files, so only words are translated.

- A changed fact, number, warning or limit goes into all three languages the same day. `tests/health.test.js` compares the numbers and fails when they differ. A number that is only true for German or Russian readers must be added to `LOCAL` there.
- The three versions differ on purpose where the reader's own country has its own rule: insurance (T/A 11 for Germany, Urlaubskrankenschein for Austria, travel insurance for Russia), who pays for complications, and local health sources.
- Every rule below applies to all three languages. The promotion rules are stricter abroad: only authorised facilities and facilitators may promote health tourism in foreign languages.

- **Information only.** Türkiye's promotion rules for health services (Official Gazette 12 November 2025, no. 33075) forbid steering patients to a clinic or doctor, and only authorised facilities and facilitators may promote health tourism (regulation of 26 April 2025, no. 32882). So: no rankings or "best clinic" lists, no named doctors, no prices or offers, no patient reviews, no before/after or patient photos, no lead forms, no commission and no paid places. Do not write blog posts that do this either.
- **Sources:** NHS, national regulators, surgeons' colleges, aviation authorities, Turkish law and ministry pages. Never a clinic's own marketing. Every number needs a source in that page's `sources`, opened on the date in `checked`. Where sources disagree, show the more careful figure and say so.
- **Risks get the same space as benefits.** Never promise a result or say a place is safe, best or leading.
- **Hospital list:** only places on the Antalya Health Directorate's lists. Alphabetical. `emergency24` is true only when the hospital's own site says so. `exact` is true only for a published marker; otherwise the pin is shown as approximate. Leave a pin out rather than guess.
- **Photos:** real places in Antalya, or an example photo with a `label` such as "Example photo, not Antalya".

## Practical guides (`/airport-to-hotel/`, `/accessible-antalya/`, `/long-stay/`)

Text and facts live in `_data/guides.js`. Change them there, move `checked` to the day you opened the sources, and keep the matching blog posts in step (airport transfers, tram, AntalyaKart, terminals, accessible beaches, winter long stay).

- **Airport:** drive times come from `js/ta-core.js`. Taxi sums are worked out from the tariff in `_data/fares.json` (shared with the planner), so a new council tariff is one edit. Bus and tram routes come from the city's timetable form; times from anywhere else are called unofficial.
- **Accessibility:** only what the venue or an authority says, in its own words. Nothing published means we write that. Never infer that a place is accessible or isn't. Beaches use the ticks on TÜRÇEV's pages.
- **Long stay:** visa, residence and tax lines need an official source. No legal advice, no fees that change yearly. The day counter in `js/stay-days.js` has its own tests.

## Booking links and holiday homes

Paid links and sponsors in the planner: `docs/partner-links.md`. Hotel partner links and `/holiday-homes/` have their own rules in `docs/booking-links.md`. The daily run does not touch `_data/hotelBooking.json`, `_data/bookingPartner.js`, `_data/partners.js`, `_data/fares.json` or `_data/homes.js`. For a new hotel, leave `booking_url` empty.
