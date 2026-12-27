'use strict';
// Writes lib/flight-places.json: name in English and German, position and country of every airport
// that can turn up on the board of Antalya Airport. Run after adding a line to NAMES:
//   node scripts/flights/places.js <airports.csv>
// The list with positions is OurAirports (public domain): https://ourairports.com/data/airports.csv
const fs = require('fs'), path = require('path');
// code, English name, German name where it differs. Everything else takes the town from the list.
const NAMES = `
BER Berlin;BRE Bremen;CGN Cologne Bonn|Köln/Bonn;DRS Dresden;DTM Dortmund;DUS Düsseldorf;ERF Erfurt;FDH Friedrichshafen;FKB Karlsruhe/Baden-Baden;FMM Memmingen;FMO Münster/Osnabrück;FRA Frankfurt;HAJ Hanover|Hannover;HAM Hamburg;HHN Frankfurt-Hahn;KSF Kassel;LBC Lübeck;LEJ Leipzig/Halle;MUC Munich|München;NRN Weeze;NUE Nuremberg|Nürnberg;PAD Paderborn;RLG Rostock;SCN Saarbrücken;STR Stuttgart
VIE Vienna|Wien;GRZ Graz;INN Innsbruck;KLU Klagenfurt;LNZ Linz;SZG Salzburg;ZRH Zurich|Zürich;BSL Basel;GVA Geneva|Genf;BRN Bern
AMS Amsterdam;EIN Eindhoven;GRQ Groningen;MST Maastricht;RTM Rotterdam;BRU Brussels|Brüssel;CRL Brussels Charleroi|Brüssel-Charleroi;ANR Antwerp|Antwerpen;OST Ostend|Ostende;LGG Liège|Lüttich;LUX Luxembourg|Luxemburg
LHR London Heathrow;LGW London Gatwick;STN London Stansted;LTN London Luton;LCY London City;SEN London Southend;MAN Manchester;BHX Birmingham;BRS Bristol;EMA East Midlands;LBA Leeds Bradford;LPL Liverpool;NCL Newcastle;EDI Edinburgh;GLA Glasgow;PIK Glasgow Prestwick;ABZ Aberdeen;BFS Belfast;BHD Belfast City;CWL Cardiff;EXT Exeter;BOH Bournemouth;SOU Southampton;NWI Norwich;DUB Dublin;ORK Cork;SNN Shannon;NOC Knock
CDG Paris;ORY Paris Orly;BVA Paris Beauvais;LYS Lyon;MRS Marseille;NCE Nice|Nizza;TLS Toulouse;NTE Nantes;BOD Bordeaux;LIL Lille;SXB Strasbourg|Straßburg
MAD Madrid;BCN Barcelona;AGP Málaga;PMI Palma de Mallorca;VLC Valencia;ALC Alicante;BIO Bilbao;LIS Lisbon|Lissabon;OPO Porto
FCO Rome|Rom;CIA Rome Ciampino|Rom-Ciampino;MXP Milan Malpensa|Mailand-Malpensa;LIN Milan Linate|Mailand-Linate;BGY Milan Bergamo|Mailand-Bergamo;VCE Venice|Venedig;TSF Venice Treviso|Venedig-Treviso;VRN Verona;BLQ Bologna;TRN Turin;GOA Genoa|Genua;NAP Naples|Neapel;BRI Bari;PSA Pisa;FLR Florence|Florenz;CTA Catania;PMO Palermo;MLA Malta
CPH Copenhagen|Kopenhagen;BLL Billund;AAL Aalborg;AAR Aarhus;OSL Oslo;TRF Oslo Torp;BGO Bergen;SVG Stavanger;TRD Trondheim;ARN Stockholm;NYO Stockholm Skavsta;BMA Stockholm Bromma;GOT Gothenburg|Göteborg;MMX Malmö;HEL Helsinki;TMP Tampere;TKU Turku;OUL Oulu;KEF Reykjavik|Reykjavík;TLL Tallinn;RIX Riga;VNO Vilnius;KUN Kaunas;PLQ Palanga
WAW Warsaw|Warschau;WMI Warsaw Modlin|Warschau-Modlin;RDO Radom;KTW Katowice|Kattowitz;KRK Kraków|Krakau;GDN Gdańsk|Danzig;WRO Wrocław|Breslau;POZ Poznań|Posen;RZE Rzeszów;LUZ Lublin;SZZ Szczecin|Stettin;BZG Bydgoszcz;LCJ Łódź|Lodz;PRG Prague|Prag;BRQ Brno|Brünn;OSR Ostrava;PED Pardubice;KLV Karlovy Vary|Karlsbad;BTS Bratislava;KSC Košice;SLD Sliač;TAT Poprad;PZY Piešťany;BUD Budapest;DEB Debrecen
OTP Bucharest|Bukarest;BBU Bucharest Băneasa|Bukarest-Băneasa;CLJ Cluj-Napoca;TSR Timișoara;IAS Iași;BCM Bacău;SBZ Sibiu;CRA Craiova;CND Constanța;SCV Suceava;OMR Oradea;SUJ Satu Mare;TGM Târgu Mureș;GHV Brașov;SOF Sofia;VAR Varna|Warna;BOJ Burgas;PDV Plovdiv
BEG Belgrade|Belgrad;INI Niš;KVO Kraljevo;SKP Skopje;OHD Ohrid;PRN Pristina;TIA Tirana;TGD Podgorica;TIV Tivat;SJJ Sarajevo;TZL Tuzla;BNX Banja Luka;OMO Mostar;ZAG Zagreb;SPU Split;DBV Dubrovnik;LJU Ljubljana;ATH Athens|Athen;SKG Thessaloniki;HER Heraklion;RHO Rhodes|Rhodos;KGS Kos;LCA Larnaca|Larnaka;PFO Paphos;ECN Ercan (Nicosia)|Ercan (Nikosia);RMO Chișinău|Chișinău;KIV Chișinău|Chișinău
SVO Moscow Sheremetyevo|Moskau-Scheremetjewo;VKO Moscow Vnukovo|Moskau-Wnukowo;DME Moscow Domodedovo|Moskau-Domodedowo;ZIA Moscow Zhukovsky|Moskau-Schukowski;LED St Petersburg|St. Petersburg;KZN Kazan|Kasan;SVX Yekaterinburg|Jekaterinburg;UFA Ufa;KUF Samara;PEE Perm;CEK Chelyabinsk|Tscheljabinsk;OVB Novosibirsk|Nowosibirsk;KRR Krasnodar;ROV Rostov-on-Don|Rostow am Don;MRV Mineralnye Vody|Mineralnyje Wody;AER Sochi|Sotschi;VOG Volgograd|Wolgograd;GOJ Nizhny Novgorod|Nischni Nowgorod;KGD Kaliningrad;TJM Tyumen|Tjumen;SGC Surgut;NJC Nizhnevartovsk|Nischnewartowsk;OMS Omsk;KJA Krasnoyarsk|Krasnojarsk;IKT Irkutsk;GSV Saratov|Saratow;VOZ Voronezh|Woronesch;ASF Astrakhan|Astrachan;MCX Makhachkala|Machatschkala;OGZ Vladikavkaz|Wladikawkas;GRV Grozny|Grosny;NAL Nalchik|Naltschik;STW Stavropol|Stawropol;MMK Murmansk;ARH Arkhangelsk|Archangelsk;SCW Syktyvkar|Syktywkar;NBC Nizhnekamsk|Nischnekamsk;REN Orenburg;MQF Magnitogorsk;ULV Ulyanovsk|Uljanowsk;ULY Ulyanovsk|Uljanowsk;PEZ Penza|Pensa;CSY Cheboksary|Tscheboksary;KVX Kirov|Kirow;IJK Izhevsk|Ischewsk;TOF Tomsk;KEJ Kemerovo|Kemerowo;NOZ Novokuznetsk|Nowokusnezk;BAX Barnaul;NUX Novy Urengoy|Nowy Urengoi;MSQ Minsk;GME Gomel;GNA Grodno;BQT Brest;VTB Vitebsk|Witebsk;MVQ Mogilev|Mogiljow
KBP Kyiv Boryspil|Kiew-Boryspil;IEV Kyiv|Kiew;LWO Lviv|Lwiw;ODS Odesa|Odessa;HRK Kharkiv|Charkiw
TBS Tbilisi|Tiflis;BUS Batumi;KUT Kutaisi;EVN Yerevan|Eriwan;LWN Gyumri;GYD Baku;KVD Ganja|Gandscha;NAJ Nakhchivan|Nachitschewan
ALA Almaty;NQZ Astana;CIT Shymkent|Schymkent;GUW Atyrau;SCO Aktau;AKX Aktobe;KGF Karaganda;URA Oral;KSN Kostanay|Kostanai;PWQ Pavlodar|Pawlodar;HSA Turkistan;TAS Tashkent|Taschkent;SKD Samarkand;BHK Bukhara|Buchara;UGC Urgench|Urganch;FEG Fergana;NMA Namangan;FRU Bishkek|Bischkek;BSZ Bishkek|Bischkek;OSS Osh|Osch;DYU Dushanbe|Duschanbe;LBD Khujand|Chudschand;ASB Ashgabat|Aşgabat
TLV Tel Aviv;HFA Haifa;BEY Beirut;AMM Amman;DAM Damascus|Damaskus;ALP Aleppo;BGW Baghdad|Bagdad;EBL Erbil;BSR Basra;NJF Najaf|Nadschaf;ISU Sulaymaniyah|Sulaimaniyya;KIK Kirkuk;IKA Tehran|Teheran;THR Tehran Mehrabad|Teheran-Mehrabad;MHD Mashhad|Maschhad;TBZ Tabriz|Täbris;IFN Isfahan;SYZ Shiraz|Schiras;KWI Kuwait;BAH Bahrain;DOH Doha;DXB Dubai;DWC Dubai World Central;SHJ Sharjah|Schardscha;AUH Abu Dhabi;MCT Muscat|Maskat;RUH Riyadh|Riad;JED Jeddah|Dschidda;DMM Dammam;MED Medina
CAI Cairo|Kairo;SPX Cairo Sphinx|Kairo-Sphinx;HRG Hurghada;SSH Sharm el-Sheikh|Scharm asch-Schaich;HBE Alexandria;TUN Tunis;NBE Enfidha;MIR Monastir;DJE Djerba;ALG Algiers|Algier;ORN Oran;CZL Constantine;AAE Annaba;QSF Sétif;CMN Casablanca;RAK Marrakesh|Marrakesch;AGA Agadir;TNG Tangier|Tanger;MJI Tripoli|Tripolis;BEN Benghazi|Bengasi;MRA Misrata
IST Istanbul;SAW Istanbul Sabiha Gökçen;ESB Ankara;ADB Izmir;COV Adana/Mersin;ADA Adana;TZX Trabzon;GZT Gaziantep;KYA Konya;ASR Kayseri;DIY Diyarbakır;VAN Van;ERZ Erzurum;MLX Malatya;EZS Elazığ;SZF Samsun;RZV Rize;OGU Ordu/Giresun;HTY Hatay;GNY Şanlıurfa;BAL Batman;MQM Mardin;KSY Kars;ERC Erzincan;VAS Sivas;DNZ Denizli;BJV Bodrum;DLM Dalaman;GZP Alanya/Gazipaşa;ISE Isparta;NAV Nevşehir (Cappadocia)|Nevşehir (Kappadokien);TEQ Çorlu;YEI Bursa;EDO Edremit;CKZ Çanakkale;AOE Eskişehir;KZR Kütahya (Zafer);USQ Uşak;NOP Sinop;MZH Amasya/Merzifon;TJK Tokat;KCM Kahramanmaraş;ADF Adıyaman;IGD Iğdır;AJI Ağrı;MSR Muş;BGG Bingöl;NKT Şırnak;YKO Hakkâri;SXZ Siirt;KFS Kastamonu;ONQ Zonguldak;KCO Kocaeli
`.trim().split(/[;\n]/).map(x => [x.slice(0, 3), ...x.slice(4).split('|')]);
// A small reader for the quoted CSV.
function rows(text) {
  const out = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); out.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  const head = out.shift(); return out.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const all = rows(fs.readFileSync(process.argv[2], 'utf8')).filter(r => r.iata_code.length === 3 && r.type !== 'closed'), by = {};
for (const r of all) if (!by[r.iata_code] || r.scheduled_service === 'yes') by[r.iata_code] = r;
const near = r => r.scheduled_service === 'yes' && (r.continent === 'EU' || (r.continent === 'AS' && r.longitude_deg < 95) || (r.continent === 'AF' && r.latitude_deg > 12) || r.type === 'large_airport');
const known = new Map(NAMES.map(([c, en, de]) => [c, [en, de || en]])), out = {}, missing = [];
const old = { KIV: 'RMO', FRU: 'BSZ', GSV: 'RTW', ULV: 'ULV', KVD: 'GNJ', IEV: 'IEV', RTW: 'GSV' };
for (const [code, [en, de]] of known) { const r = by[code] || by[old[code]]; if (!r) { missing.push(code); continue; } out[code] = [en, de === en ? '' : de, +(+r.latitude_deg).toFixed(2), +(+r.longitude_deg).toFixed(2), r.iso_country]; }
for (const r of all) if (!out[r.iata_code] && near(r)) { const town = r.municipality.replace(/\s*[(,/].*$/, '').trim(); if (town) out[r.iata_code] = [town, '', +(+r.latitude_deg).toFixed(2), +(+r.longitude_deg).toFixed(2), r.iso_country]; }
delete out.AYT;
const file = path.join(__dirname, '../../lib/flight-places.json');
fs.writeFileSync(file, '{\n' + Object.keys(out).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(out[k])).join(',\n') + '\n}\n');
console.log(Object.keys(out).length, 'airports,', known.size, 'with a checked name,', Math.round(fs.statSync(file).size / 1024) + ' KB, not in the list:', missing.join(' ') || 'none');
