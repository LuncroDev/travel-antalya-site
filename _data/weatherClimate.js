// Antalya climate figures shared by the English, German and Russian weather guides.
// Air: Turkish State Meteorological Service (MGM), Antalya station statistics 1930-2025
//   https://www.mgm.gov.tr/veridegerlendirme/il-ve-ilceler-istatistik.aspx?m=ANTALYA
// Sea: MGM monthly mean sea surface temperature, Turkish Mediterranean coast 1970-2025
//   https://mgm.gov.tr/FILES/resmi-istatistikler/denizSuyu/2025-Akdeniz.pdf
// Checked 2026-12-18.
module.exports = [
  // [high, low, rainy days, rain mm, sunshine h/day, sea]
  [15.0, 6.1, 12, 226, 4.9, 16.7],
  [15.6, 6.4, 10, 148, 5.7, 16.0],
  [18.0, 8.1, 9, 91, 6.7, 16.6],
  [21.4, 11.3, 6, 49, 7.9, 18.1],
  [25.7, 15.3, 5, 33, 9.7, 20.8],
  [30.8, 19.7, 3, 11, 11.1, 23.9],
  [34.2, 22.9, 0.5, 5, 11.7, 26.7],
  [34.1, 22.9, 0.5, 4, 11.1, 28.1],
  [31.2, 19.6, 2, 17, 9.7, 27.0],
  [26.6, 15.4, 5, 71, 7.8, 24.6],
  [21.4, 10.9, 7, 128, 6.3, 21.4],
  [16.7, 7.7, 12, 251, 4.8, 18.5]
].map(([high, low, rainDays, rain, sun, sea], i) => ({ month: i + 1, high, low, rainDays, rain, sun, sea }));
