# Daily content guide (for the Travel Antalya content bot)

This file is the brief for the automated daily run and for anyone adding content by hand
("research X and add it"). Read `DESIGN.md` for how pages look; this file says **what to write and how**.
The site is English-language. Today's date and Antalya time (Europe/Istanbul) apply to every date check.

## 1. Daily plan: make existing pages win (since 2026-12-27)

Search Console for September to December 2026: Google shows the site often, but mostly at positions 8 to 20, where nobody
clicks. Pages that answer one search in the first sentence, with checked numbers, move up. Ten new items a day did not help,
and pages about Turkish-language shows brought no visitors. So the run improves more than it adds.

| # | Type | What |
|---|---|---|
| 2 | **Rewrites** | The next two posts from the list in §1b. |
| 2 | **Thin or old pages** | From `_data/thinPages.json` (run `node scripts/thin-pages.js` first), see §1a. When it is empty: the pages with the oldest `last_checked`, hotels first (season dates, prices, what is new for 2027). |
| 0–1 | New page | Only from §1c, or a topic with its monthly searches written next to it. Check first that no page covers it already. |
| 1 | Tour article | The first open topic from the list under "Tours", §"Tour articles". One a day, never two. Read its rules first. |
| 0–2 | Events | Only what a visitor without Turkish can enjoy: concerts by known names, ballet, opera, classical music, sport, festivals. The date must be confirmed on the organiser or ticket page. **No new pages for Turkish plays, stand-up or children's theatre.** |

**Every day, also on a day with nothing to add: check the ticket pages** of all events in the next 14 days, plus the 10 other upcoming
events checked longest ago. What to look for and which field to change: §3, "Daily ticket check".

On a day with nothing worth adding, do the rewrites and the old pages only. When the list in §1b is finished, take posts with
many impressions and few clicks from the newest Search Console export in `docs/`, or the oldest `last_checked`.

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

### 1b. Rewrites, in this order

These 17 posts are long, vague and unchecked, but they stand on the searches with the most demand. Keep the slug and the
`date`. Move a row to the bottom as "done, date" when it is live.

| Post (`content/blog/`) | The search it should win (UK searches a month) |
|---|---|
| is-antalya-worth-visiting-honest-pros-cons-for-travelers | is antalya worth visiting |
| what-is-antalya-famous-for-culture-history-nature | what is antalya famous for |
| what-to-do-in-antalya-besides-beaches-hidden-experiences | things to do in antalya besides the beach |
| antalya-vs-other-turkish-destinations-which-one-should-you-choose | antalya or bodrum, antalya or istanbul |
| discover-why-everyone-is-asking-is-antalya-nice-a-travel-guide | is antalya nice, what is antalya like |
| what-are-the-best-things-to-do-in-antalya-for-first-time-visitors | things to do in antalya (4,400), stuff to do in antalya (3,600) — done, 2026-12-28 |
| old-town-antalya-kaleici-what-to-see-why-visit | old town antalya (1,600), kaleici antalya (720) — done, 2026-12-28 |
| where-to-stay-in-antalya-best-areas-for-different-travelers | best area to stay in antalya (320), where to stay in antalya — done, 2026-12-29 |
| top-attractions-in-antalya-you-shouldnt-miss | antalya attractions (1,600), places to visit in antalya (590) — done, 2026-12-29 |
| is-antalya-good-for-a-beach-holiday-best-beaches-explained | antalya beach holiday ("antalya beaches" stays with `best-beaches-in-antalya`) — done, 2026-12-30 |
| antalya-travel-guide-everything-you-need-to-know-before-visiting | antalya travel guide, travel to antalya — done, 2026-12-30 |
| a-brief-history-of-antalya-from-ancient-times-to-today | antalya history, history of antalya — done, 2026-12-31 |
| is-antalya-good-for-families-things-to-do-in-antalya-with-kids | things to do in antalya with kids — done, 2026-12-31 |
| what-food-is-antalya-known-for-local-dishes-to-try | antalya food, what to eat in antalya — done, 2027-01-01 |
| how-to-get-to-antalya-flights-airport-transport-options | how to get to antalya (flight times have their own post, link it) — done, 2027-01-01 |
| what-country-is-antalya-in-and-why-its-so-popular | what country is antalya in — done, 2027-01-02 |
| is-antalya-in-europe-or-asia-geography-explained | is antalya in europe or asia — done, 2027-01-02 |

How a rewrite looks. Models: `is-antalya-safe-for-tourists-what-travelers-should-know`, `car-hire-in-antalya`,
`is-antalya-weather-good-in-april-for-a-holiday-or-too-risky`.

- The first sentence answers the search, in bold. No scene-setting before it.
- One table with the numbers people look for: price, time, distance, opening hours. Each number from a page opened today, or from our own checked pages. Distances and drive times always from `/distances/`.
- H2 headings that match what people type. 800 to 1,300 words. Short sentences, everyday words.
- `faq` in the front matter (4 to 6 questions, `q` and `a`) and the same words in the body under `## Questions people ask`. It becomes FAQ markup by itself.
- `seo_title` up to 60 characters with the main search in it, `seo_description` up to 155 with two or three real numbers.
- `last_checked` today, `source_urls` filled in. Then the page shows "Updated …" instead of the old date.
- Delete every sentence that could stand on any travel site: "a perfect mix of", "something for everyone", "widely known as".
- Link to and from at least three related pages. Two posts must not aim at the same search: if they do, make one the main page and let the other cover something narrower.

### 1c. New pages worth making

Only these for now, one at a time. Volumes are searches a month in the UK, Germany or Russia (Semrush, 27 December 2026; KD = difficulty).

- Turkey plug type: do you need an adapter in Antalya? (turkey plug type 2,900 + plug socket 1,000 + adapter 480, KD 20–24) — done, 2026-12-28: `/blog/turkey-plug-type/`
- eSIM or SIM card in Turkey (esim turkey 5,400 + turkey esim 2,900, KD 20–31). Türkiye has blocked some eSIM shops, so check on official and provider pages what works today — done, 2026-12-29: `/blog/esim-turkey/`
- Uber and taxis in Antalya (uber turkey 390, uber antalya 90) — done, 2026-12-30: `/blog/uber-antalya/`
- Can you drink tap water in Turkey? (260, KD 8) — done, 2026-12-31: `/blog/tap-water-in-turkey/`
- All-inclusive hotels in Antalya compared: how to choose by area and budget (1,600)
- Antalya excursions: which day trips are worth it, with prices (720) — done, 2026-12-31: `/blog/antalya-excursions/`
- German: Privattransfer vom Flughafen Antalya, Preise nach Ort (2,400), under `/de/`
- German: Sehenswürdigkeiten in Antalya, die besten zehn (1,900 + 1,600, KD 19–22), under `/de/`
- German: Ausflüge ab Antalya (390, KD 16)
- Russian: `/ru/things-to-do/` as a real guide "Достопримечательности Анталии: что посмотреть" (480 at KD 12, 880, 590)
- Russian: Пляжи Анталии from `_data/beaches.js` (390 + 390, KD 20–22)
- Russian month pages, October first (880, KD 23), then April, March and November (390 each). Copy the German ones: `weather-month.njk`, `_data/weatherMonthsDe.js`

Done on 27 December 2026, all in `content/blog/`: "Turkey weather in <month>" for twelve months (43,000 a month together, October alone 9,900), best time
to visit Turkey (2,900), time difference UK and Turkey (10,000), Turkish currency (22,000), how much spending money (1,200), how long is the flight
(4,500), golf holidays in Turkey (1,500). They feed the tools: month picker, time page, trip cost and handicap finder. The tables in the month posts come from
`_data/turkeyNormals.json` (official averages 1991–2020 for 16 places), and a test compares them. When you update one of these posts, keep its links to the tool.
Write the exchange rate with its date (tcmb.gov.tr/kurlar/today.xml).

Also done that day: the twelve German month pages `/de/wetter-antalya-<monat>/` (about 13,000 searches a month together), sea temperature in
German and Russian, distances in Russian (`_data/infoPages.js`). Do not write these topics again.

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
7. **No text about photos, on any page (owner's rule, 30 December 2026).** Never write "example photo", "area photo", "archive
   photo", "stock photo", "illustrative", "not the venue", "the photo above shows", "our photo", "the photos on this page", or a
   photographer's name: not on a picture, not under it, not in an alt text, not in the article. A caption says what the picture
   shows in a few words, without the date it was taken: `The main pool`, not `The main pool, 2015`. In
   `_data/editorialPhotos.json` that date goes into `taken`, which is never printed. A hotel with current photos of its own
   shows only those. Photographer, source and licence appear only on `/photography/`, which fills itself.
   `npm run validate` fails when such a text comes back.
8. **The right photo or none.** A hotel, golf club or sight needs a photo of the place itself; without one, do not add the entry
   yet (a test checks this). A restaurant without a photo gets a drawn panel by itself. Never use a district photo, another
   place's photo or an AI-generated image for a place. If image downloads are blocked, queue the address in
   `docs/import/selfhost.json`: GitHub fetches it after the push.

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
Sports, Culture, Nightlife, Conferences, Ballet & music. Body 200–350 words.

Every event still to come also needs these keys. The ticket box prints them and Google's event data repeats them, so copy them from
the event's own ticket or organiser page and never guess. `tests/event-schema.test.js` fails when `organizer` or `performers` is
missing, or `tickets` where there is a `ticket_url`.
```yaml
running_time: 70                  # minutes, only when the page prints it
organizer: "Angora Tiyatro"       # the "Organizasyon" line; "" when the page names none. Never the ticket seller
organizer_url: "https://..."      # optional, the organiser's own site
performers:                       # who is on stage, not the director or writer; [] for sport, fairs, or when nobody is named
  - "Adem Güngör"
  - { name: "Prime Orchestra", type: "MusicGroup" }   # MusicGroup | DanceGroup | TheaterGroup | PerformingGroup
tickets:
  status: "on_sale"               # on_sale | sold_out | not_yet_on_sale | none (no tickets published)
  price_from: 750                 # lowest price on the page as a number, 0 for free; leave out when unknown
  currency: "TRY"                 # TRY | EUR | USD | GBP
  sale_opens: "2026-12-31T10:30"  # only when the page prints when sales open, Antalya time
  checked: "YYYY-MM-DD"           # the day you read the page
```
- `time_display` starts with the start time (`"20:30"`), because the search data reads it from there.

**Daily ticket check (since 1 January 2027).** Which events: every one that starts in the next 14 days, then the 10 other upcoming
ones with the oldest check date. The check date is `tickets.checked`; an event without `tickets` uses `last_checked`. Open the
event's `ticket_url` (or `source_url`), find the Antalya session and compare date, start time, price and status with the file.

| What the page shows | What to write in the file |
|---|---|
| Nothing changed | `tickets.checked` and `last_checked` to today, for example `checked: "2027-01-02"` |
| Another price | `price_from: 877` under `tickets`, the lowest price for this session, and the same price in `admission_note` and the article |
| Sold out | `status: "sold_out"` under `tickets` |
| Sales have opened | `status: "on_sale"` and the price; keep `sale_opens: "2026-12-29T10:30"` |
| Another start time | the time first in `time_display: "20:30"`, and in `excerpt` and the article |
| Another date | `start_date: "2027-03-13"` and `previous_start_date: "2027-01-29"`; keep the slug; start the article with `**New date: Saturday 13 March 2027.**` and say what the page listed before |
| The word cancelled ("İptal", "Cancelled") | `cancelled: true`; delete `ticket_url` and the whole `tickets` block; the first word of `admission_note` is "Cancelled", then who says so and when; start the article with `**This show is cancelled.**` |
| The Antalya session is gone and no page says why | `status_uncertain: true`; delete `ticket_url` and `tickets`; say in `admission_note` that the seller no longer lists the date. Never call it cancelled unless a page does |

- `source_url` must point to the page that shows the change. Add what you read and the day to `verification_note`.
- A surprise (cancelled, moved, gone) needs a second look: open the page again, then the venue's list or another seller.
- A page that doesn't open is not a change. Leave the file and its check date as they are, and name the event in the report.
- An uncertain event whose date is on sale again: remove `status_uncertain`, put `ticket_url` and `tickets` back.
- When an event is cancelled, moved or gone, correct the other pages that mention it: `grep -rl "<slug>" content/`.
- Finished examples in `content/events/`: `kirill-richter-2027-03-14-muratpasa.md` (cancelled), `mavi-gri-konseri-2027-01-29-muratpasa.md`
  (moved), `boeing-boeing-2027-02-09-konyaalti.md` (uncertain), `barok-ruyasi-2027-01-28-muratpasa.md` (price and sales date).
- `time_display` starts with the start time, because the search data reads it from there.

**Every event gets its own photo (owner's rule, 30 December 2026).** Its page shows the poster upright above the ticket box and a
wide picture across the top. A Biletinial event page has both in its source: the poster
(`https://b6s54eznn8xq.merlincdn.net/Uploads/Films/….jpg`, 600 × 800) and the wide picture in `og:image`
(`…/Uploads/ImageEntries/Event/<number>/Kapak-….jpg`, 1920 × 550 or 700). Bubilet has an upright and a wide one, Biletix a wide one.
1. Queue the addresses in `docs/import/selfhost.json` under `events/<slug>-bn`, poster first, and push. GitHub stores them as
   `/images/uploads/venue-<slug>-bn-1.jpg` and `-bn-2.jpg`; pull before you go on.
2. List both in `photos_official` with `alt`, `credit` (the site), `source` (the event page) and `label: "Event announcement image"`.
3. A wide picture is cut a little right of the middle on phones and cards. When the face is elsewhere, add `focus: "80% 30%"`.
The site puts each picture in its place by its shape: only a real strip (2.2 times as wide as high) goes across the top, because a
poster cut to a strip loses heads and titles. A test checks this.

An event whose poster cannot be found gets a drawn cover by itself: the event's name on a coloured ground with a drawing that
fits the category (`lib/event-covers.js`, drawings in `images/covers/event-art.svg`). So do not add a venue, stock or AI photo
to fill the space. The same cover appears when a photo fails to load. Keep `title` short and put a translation in brackets at
the end, `Dantel (Lace)`: the cover shows it as a second line. The `label` of a photo in `photos_official` only decides which
one comes first; it is never printed.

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
photo_id: "editorial-photo-id"   # a photo of the place itself, or use photos_official
photo_exact: true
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
  Use H2/H3 headings every 150–250 words, lists for practical info, and a short FAQ (4–6 questions)
  at the end of blog guides, also in the front matter as `faq` (see §1b).
- **Internal links:** every item links to 3+ existing pages (district, hotels area filter, related
  things to do, events). Use relative URLs like `/things-to-do/aspendos-theatre/`.
- External links: official sources only.
- Blog guides: 800–1,300 words. Longer only when the facts need it.

## 5. Daily procedure

1. `git pull`, `npm ci`.
2. Run `node scripts/thin-pages.js` and read `_data/thinPages.json`; read `docs/content-queue.md`; list existing slugs in each folder to avoid duplicates.
3. Check the ticket pages (§3, "Daily ticket check").
4. Research each item (official sites, municipality, ticketing pages, GoTürkiye). Write files.
5. Photos: §2.6. Then `python3 scripts/optimize-images.py`.
6. Move used topics in `docs/content-queue.md` to *Done* with the date; add 5+ new ideas.
7. `npm run validate` — must pass. Fix, never skip.
8. One commit: `content: YYYY-MM-DD — N rewritten, N upgraded, M new`; push to `main` (one deploy).
9. Report what was added, with links, what the ticket check changed, and anything skipped and why.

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
- **Photos:** real places in Antalya, or a neutral scene without a name, logo or recognisable clinic. No text on or under them.

## Practical guides (`/airport-to-hotel/`, `/accessible-antalya/`, `/long-stay/`)

Text and facts live in `_data/guides.js`. Change them there, move `checked` to the day you opened the sources, and keep the matching blog posts in step (airport transfers, tram, AntalyaKart, terminals, accessible beaches, winter long stay).

- **Airport:** drive times come from `js/ta-core.js`. Taxi sums are worked out from the tariff in `_data/fares.json` (shared with the planner), so a new council tariff is one edit. Bus and tram routes come from the city's timetable form; times from anywhere else are called unofficial.
- **Accessibility:** only what the venue or an authority says, in its own words. Nothing published means we write that. Never infer that a place is accessible or isn't. Beaches use the ticks on TÜRÇEV's pages.
- **Long stay:** visa, residence and tax lines need an official source. No legal advice, no fees that change yearly. The day counter in `js/stay-days.js` has its own tests.

## Tours (`/tours/`)

Owner's wish (31 December 2026): visitors pick what they feel like doing and land on ready-made tours of that kind, on calm pages.
Everything is in `_data/tours.js`; pages, homepage tiles, search and the "Ready-made tours" boxes beside articles build themselves.

- **Eight kinds, one page each.** Do not add a ninth without the owner. The tiles on the homepage are these kinds.
- **A card is a place or a route, not a company.** Title, one or two short sentences, where from, how long, season, then at most four companies.
- **To add a company:** put it in `companies` (name, own site, `licence`), then add an `o(company, page, price, note)` line to the card. `page` is the
  company's own page for that very tour, never a booking platform.
- **A travel agency needs a match in the public register** (https://online.tursab.org.tr/publicpages/embedded/agencysearch/en/, search by number):
  the number on its site must belong to that company, by name, address or website. No number or somebody else's number: leave it out.
- **Boat owners, dive centres, a canyon or a stable are not in that register.** List one only when its own site shows its own boat or centre and a sign of the
  current season. Write what it runs in `runs` instead of a number.
- **Price as printed,** with its currency, on the day in `checked`. No price on the page: leave it empty. Never convert, never "from about".
- **`winter: true` only** when a company's own page gives winter dates or says all year. `season` says which company or which days.
- **Photos show the place or the activity,** never a company's boat, car or guests presented as theirs. No photo of the place: leave `photo` empty, a drawn panel appears.
- No ratings, no "best", no "most popular", no order of merit. No partner links. The section does not sell anything and says so on `/tours/#how-chosen`.
- Left out on purpose in December 2026: paragliding in Alanya (no licence we could match), paragliding in Kaş (reported suspended since June 2022, no news of a restart),
  cooking classes (no organiser with its own checkable page), foam-party boats. Add them only when that has changed.
- Read all company pages again every three months (next: end of March 2027, when summer prices appear) and change `checked`.

### Tour articles

One a day in the daily run, from the top. When it is live, write "done, date, URL" behind it. Semrush was not available on 31 December 2026, so only the first
volume below is measured; the order follows what we list and what our articles do not answer yet.

1. How to check a tour company in Türkiye: the TÜRSAB number, the guide's licence, boat papers (every tour page and article can link to it) — done, 2027-01-01, /blog/how-to-check-a-tour-company-in-turkey/
2. Which tours run in January and February in Antalya (it is winter now; one table, only dated or all-year tours) — done, 2027-01-02, /blog/antalya-tours-january-february/
3. Alanya boat trip: castle, caves and quiet boats or party boats (the biggest resort without a boat article)
4. Kemer boat trips: Phaselis and the coves (no article covers boats from Kemer)
5. Tazı Canyon: by tour or by car (our sight page has no tour comparison)
6. Quad and buggy safari in Antalya: driving age, licence, what you ride (jeep has its own article, do not repeat it)
7. Kekova by sea kayak: is it for beginners (the boat article does not cover it)
8. Paragliding from Tahtalı: price, weight limits, wind, permits
9. Private yacht hire in Antalya: what a day costs in Kemer, Side and Antalya
10. First dive in Kemer or Side (`diving-in-kas` covers Kaş, link it)
11. Lycian Way with a guide: day walks that need no tent (`lycian-way-near-antalya` covers walking alone)
12. Sapadere and Dim River from Alanya: tour or own car
13. Lower Düden waterfall by boat: which harbour, how long, what you see
14. Horse riding near Antalya
15. Göynük Canyon: tickets, zipline and when it opens again (write in April, when the canyon opens)
16. Kaş boat hire and the islands (spring) · 17. Kalkan boat trips (spring) · 18. Food tour or on your own: eating through old Antalya
19. Tours with small children: what works at 2, 5 and 8
20. German: Ausflüge ab Antalya (390 a month, KD 16), under `/de/`

Rules for these articles, on top of §2 and §4:

- 800 to 1,250 words, the answer in bold in the first sentence, one table of prices, times or seasons, `faq` as in §1b.
- Every price, hour, age and season from a company or official page opened today, with the date in the text. Put each URL in `source_urls`.
- Name companies as examples, never as the best. Only companies that are in `_data/tours.js`, or that pass the same check: then add them there too.
- Say honestly if it does not run now and when it starts again. Say who should not book it.
- Link the matching kind page under `/tours/` and at least two related articles; add a link back from one of them. In `_data/tours.js` set `read` of the matching card
  to the new slug when it fits better: the box "Ready-made tours" then appears beside the article.
- Check the list of articles first. If one already answers the search, improve that one and cross the topic off.

## Booking links and holiday homes

Paid links and sponsors in the planner: `docs/partner-links.md`. Hotel partner links and `/holiday-homes/` have their own rules in `docs/booking-links.md`. The daily run does not touch `_data/hotelBooking.json`, `_data/bookingPartner.js`, `_data/partners.js`, `_data/fares.json` or `_data/homes.js`. For a new hotel, leave `booking_url` empty.
