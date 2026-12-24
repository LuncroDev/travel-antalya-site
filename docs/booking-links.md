# Booking links and holiday homes

## Hotel booking links

- `_data/bookingPartner.js`: `program` and `id`. Empty `id` = no partner link anywhere. Filling it in turns on every hotel that qualifies at once.
- `_data/hotelBooking.json`: per hotel, its own Booking.com page (`booking`) and its Ministry of Culture and Tourism certificate number (`licence`, from https://www.ktb.gov.tr/genel/searchhotelgenel.aspx?lang=tr). Matched on 24 December 2026. No match, no row: never guess an address or a number.
- A link needs the ID, the hotel page and the licence number (`lib/booking.js`). `booking_url` on a hotel (admin panel) wins over all of this.
- Before the first switch-on, open every address once: they came from search results and were not opened.
- Links carry `rel="sponsored"` and the words "Ad link" beside the button. Keep both.
- Booking.com does not show hotels in Türkiye to visitors who are in Türkiye (checked December 2026).

## Holiday homes (`/holiday-homes/`)

Data in `_data/homes.js`. The daily content run does not change it.

- **Permit first.** Regulation on tourist lets, art. 9, and the communiqué of 31 December 2025 (Official Gazette 33124): a home may only be promoted with its valid permit number shown. List a home only when its listing shows a `07-` number that is in the ministry's register (https://www.ktb.gov.tr/genel/bakanlikbelgelikonutlar.aspx) for the same district and a fitting size. Remove a home the same day the ministry or a host asks.
- **Airbnb's terms** forbid automated collection and copying listing content. Open listings one at a time, never by script; write our own words; never use host photos.
- Score and review count are read on the listing and dated (`read`). Re-read them every few months; drop homes under 4.8.
- Airbnb pays nothing for these links. If that ever changes, add `rel="sponsored"` and an ad label first.
