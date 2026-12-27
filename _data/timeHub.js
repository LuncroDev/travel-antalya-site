'use strict';
// /time-in-antalya/, /de/uhrzeit-antalya/ and /ru/vremya-v-antalii/: cities in the picker, the difference table, sunrise and sunset, and the questions.
// All times are worked out from the time zone data in Node and the formula in js/ta-time.js.
const T = require('../js/ta-time.js');
const jan = new Date(Date.UTC(2027, 0, 15, 12)), jul = new Date(Date.UTC(2027, 6, 15, 12));
// [time zone, name, and for Russian the form after "in"]. The first city is what a visitor in Türkiye sees; everyone else starts with their own time zone.
const WORLD = [['Europe/London', 'London', 'London'], ['Europe/Dublin', 'Dublin', 'Dublin'], ['Europe/Berlin', 'Berlin', 'Berlin'], ['Europe/Amsterdam', 'Amsterdam', 'Amsterdam'], ['Europe/Paris', 'Paris', 'Paris'], ['Europe/Vienna', 'Vienna', 'Wien'], ['Europe/Zurich', 'Zurich', 'Zürich'], ['Europe/Stockholm', 'Stockholm', 'Stockholm'], ['Europe/Oslo', 'Oslo', 'Oslo'], ['Europe/Copenhagen', 'Copenhagen', 'Kopenhagen'], ['Europe/Warsaw', 'Warsaw', 'Warschau'], ['Europe/Madrid', 'Madrid', 'Madrid'], ['Europe/Rome', 'Rome', 'Rom'], ['Europe/Lisbon', 'Lisbon', 'Lissabon'], ['Europe/Helsinki', 'Helsinki', 'Helsinki'], ['Europe/Bucharest', 'Bucharest', 'Bukarest'], ['Europe/Kyiv', 'Kyiv', 'Kyjiw'], ['Europe/Moscow', 'Moscow', 'Moskau'], ['Asia/Dubai', 'Dubai', 'Dubai'], ['Asia/Riyadh', 'Riyadh', 'Riad'], ['Asia/Baku', 'Baku', 'Baku'], ['Asia/Almaty', 'Almaty', 'Almaty'], ['Asia/Kolkata', 'Delhi', 'Delhi'], ['America/New_York', 'New York', 'New York'], ['America/Toronto', 'Toronto', 'Toronto'], ['America/Chicago', 'Chicago', 'Chicago'], ['America/Los_Angeles', 'Los Angeles', 'Los Angeles'], ['Australia/Sydney', 'Sydney', 'Sydney']];
const GERMAN_FIRST = ['Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich'];
const CITIES = {
  en: WORLD.map(([zone, name]) => ({ zone, name })),
  de: WORLD.map(([zone, , name]) => ({ zone, name })).sort((a, b) => GERMAN_FIRST.includes(b.zone) - GERMAN_FIRST.includes(a.zone)),
  ru: [['Europe/Moscow', 'Москва', 'Москве'], ['Europe/Kaliningrad', 'Калининград', 'Калининграде'], ['Europe/Samara', 'Самара', 'Самаре'], ['Asia/Yekaterinburg', 'Екатеринбург', 'Екатеринбурге'], ['Asia/Omsk', 'Омск', 'Омске'], ['Asia/Novosibirsk', 'Новосибирск', 'Новосибирске'], ['Asia/Krasnoyarsk', 'Красноярск', 'Красноярске'], ['Asia/Irkutsk', 'Иркутск', 'Иркутске'], ['Asia/Yakutsk', 'Якутск', 'Якутске'], ['Asia/Vladivostok', 'Владивосток', 'Владивостоке'], ['Europe/Minsk', 'Минск', 'Минске'], ['Asia/Almaty', 'Алматы', 'Алматы'], ['Asia/Tashkent', 'Ташкент', 'Ташкенте'], ['Asia/Baku', 'Баку', 'Баку'], ['Asia/Tbilisi', 'Тбилиси', 'Тбилиси'], ['Asia/Yerevan', 'Ереван', 'Ереване'], ['Europe/Kyiv', 'Киев', 'Киеве'], ['Europe/Chisinau', 'Кишинёв', 'Кишинёве'], ['Europe/Berlin', 'Берлин', 'Берлине'], ['Europe/London', 'Лондон', 'Лондоне'], ['Asia/Jerusalem', 'Тель-Авив', 'Тель-Авиве'], ['Asia/Dubai', 'Дубай', 'Дубае']].map(([zone, name, inside]) => ({ zone, name, inside }))
};
const TABLE = {
  en: [['Europe/London', 'United Kingdom, Ireland, Portugal'], ['Europe/Berlin', 'Germany, Netherlands, France, Austria, Switzerland, Poland, Italy, Spain, Scandinavia'], ['Europe/Helsinki', 'Finland, Romania, Greece, Ukraine'], ['Europe/Moscow', 'Russia (Moscow), Saudi Arabia, Qatar'], ['Asia/Dubai', 'United Arab Emirates, Azerbaijan'], ['Asia/Almaty', 'Kazakhstan'], ['Asia/Kolkata', 'India'], ['America/New_York', 'New York, Toronto'], ['America/Los_Angeles', 'Los Angeles']],
  de: [['Europe/Berlin', 'Deutschland, Österreich, Schweiz, Niederlande, Frankreich, Italien, Spanien, Polen, Skandinavien'], ['Europe/London', 'Großbritannien, Irland, Portugal'], ['Europe/Helsinki', 'Finnland, Rumänien, Griechenland, Ukraine'], ['Europe/Moscow', 'Russland (Moskau), Saudi-Arabien, Katar'], ['Asia/Dubai', 'Vereinigte Arabische Emirate, Aserbaidschan'], ['Asia/Almaty', 'Kasachstan'], ['Asia/Kolkata', 'Indien'], ['America/New_York', 'New York, Toronto'], ['America/Los_Angeles', 'Los Angeles']],
  ru: [['Europe/Moscow', 'Москва, Санкт-Петербург, Минск'], ['Europe/Kaliningrad', 'Калининград'], ['Europe/Samara', 'Самара, Баку, Тбилиси, Ереван, Дубай'], ['Asia/Yekaterinburg', 'Екатеринбург, Казахстан, Ташкент'], ['Asia/Omsk', 'Омск'], ['Asia/Novosibirsk', 'Новосибирск, Красноярск'], ['Asia/Irkutsk', 'Иркутск'], ['Asia/Yakutsk', 'Якутск'], ['Asia/Vladivostok', 'Владивосток'], ['Europe/Kyiv', 'Украина, Молдова'], ['Europe/Berlin', 'Германия и большая часть Европы']]
};
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
};
const mid = m => T.sun(2027, m, 15);
const say = {
  en: g => (g ? `${T.span(g, 'en')} ${g < 0 ? 'behind' : 'ahead'}` : 'Same time'),
  de: g => (g ? `${T.span(g, 'de')} ${g < 0 ? 'früher' : 'später'}` : 'Gleiche Uhrzeit'),
  ru: g => (g ? `На ${T.span(g, 'ru')} ${g < 0 ? 'меньше' : 'больше'}` : 'Одинаковое время')
};
const text = {
  en: {
    url: '/time-in-antalya/', title: 'Time in Antalya, Turkey Now: Clock & Difference', description: 'What time is it in Antalya and the rest of Turkey? Live clock, the time difference to your city, and today’s sunrise and sunset. UTC+3 all year.',
    h1: 'Time in Antalya, Turkey', compare: 'Compare with', slide: 'Slide to another time', back: 'Back to now', rise: 'Sunrise', set: 'Sunset', play: 'Play a whole day', stop: 'Stop', view: 'The old harbour of Antalya below Kaleiçi, with wooden tour boats, the breakwater and the open sea', credit: 'The old harbour in the light of the hour you choose. Photo: REHBER0770, <a href="https://creativecommons.org/licenses/by-sa/4.0" rel="license noopener">CC BY-SA 4.0</a>. We added the light, the lamps and the passing boats.', noscript: 'Antalya is on UTC+3 all year. The table below shows the difference to your country.',
    all: ['What time is it in Turkey?', 'The same as in Antalya. The whole country has one time zone, so the clock above is also right for Istanbul, Ankara, Bodrum, Dalaman, Marmaris and Cappadocia.'],
    diff: ['Time difference to Turkey', 'Türkiye stays on UTC+3 all year. Most of Europe changes its clocks, so the difference is an hour smaller in summer.', 'If you are in', 'Winter', 'Summer'],
    light: ['Sunrise and sunset by month', 'Times in the middle of each month. For more dates, first light and last light, see', 'Antalya sunrise and sunset times', '/blog/sunrise-sunset-daylight-hours-antalya/', 'Month', 'Sunrise', 'Sunset', 'Daylight'],
    faqTitle: 'Questions people ask',
    faq: [
      ['What time zone is Turkey in?', 'Türkiye time, which is UTC+3. In a calendar or on your phone, choose Istanbul. It never changes during the year.'],
      ['Does Türkiye change the clocks in summer?', 'No. Türkiye has stayed on UTC+3 all year since 2016. Your own country may change its clocks, so the difference can move by an hour in March and October.'],
      ['What is the time difference between the UK and Turkey?', 'Turkey is three hours ahead of the UK in winter and two hours ahead in summer. When it is 12:00 in London in July, it is 14:00 in Antalya.'],
      ['What is the time difference between Germany and Turkey?', 'Two hours in winter and one hour in summer. Turkey is always ahead.'],
      ['When does the sun set in Antalya?', `Around ${T.clock(mid(6).set)} in mid-June and ${T.clock(mid(12).set)} in mid-December. Because Türkiye keeps summer time all year, winter mornings are dark: in January the sun rises only after 8:00.`]
    ]
  },
  de: {
    url: '/de/uhrzeit-antalya/', title: 'Uhrzeit Türkei & Antalya jetzt: Zeitverschiebung', description: 'Wie spät ist es in der Türkei und in Antalya? Aktuelle Uhrzeit, Zeitverschiebung zu Deutschland, Österreich und der Schweiz, Sonnenaufgang heute.',
    h1: 'Uhrzeit in Antalya, Türkei', compare: 'Vergleichen mit', slide: 'Andere Uhrzeit wählen', back: 'Zurück zu jetzt', rise: 'Sonnenaufgang', set: 'Sonnenuntergang', play: 'Ganzen Tag abspielen', stop: 'Stopp', view: 'Der alte Hafen von Antalya unterhalb der Altstadt Kaleiçi mit Ausflugsschiffen, Mole und offenem Meer', credit: 'Der alte Hafen im Licht der gewählten Uhrzeit. Foto: REHBER0770, <a href="https://creativecommons.org/licenses/by-sa/4.0" rel="license noopener">CC BY-SA 4.0</a>. Licht, Lampen und vorbeifahrende Boote haben wir ergänzt.', noscript: 'In Antalya gilt das ganze Jahr UTC+3. Die Tabelle unten zeigt den Unterschied zu Ihrem Land.',
    all: ['Wie spät ist es in der Türkei?', 'Genauso spät wie in Antalya. Das ganze Land hat nur eine Zeitzone. Die Uhr oben gilt also auch für Istanbul, Ankara, Bodrum, Dalaman, Marmaris und Kappadokien.'],
    diff: ['Zeitverschiebung in die Türkei', 'In der Türkei gilt das ganze Jahr UTC+3. Deutschland, Österreich und die Schweiz stellen die Uhren um. Deshalb beträgt die Zeitverschiebung im Winter zwei Stunden und im Sommer eine Stunde. In Antalya ist es immer später.', 'Land oder Stadt', 'Im Winter', 'Im Sommer'],
    cards: [
      { href: '/de/wetter-antalya/', title: 'Wetter in Antalya', text: 'Heute und Monat für Monat', photo: 'konyaalti-coast', alt: 'Konyaaltı-Strand und Beydağları-Gebirge in Antalya' },
      { href: '/de/things-to-do/', title: 'Ausflugsziele', text: 'Altstadt, Wasserfälle, Ruinen', photo: 'kaleici-marina', alt: 'Hafen der Altstadt Kaleiçi in Antalya' },
      { href: '/de/wetter-side/', title: 'Wetter in Side', text: 'Vorhersage und Klimatabelle', photo: 'side-temple', alt: 'Apollontempel in Side' },
      { href: '/de/wetter-alanya/', title: 'Wetter in Alanya', text: 'Vorhersage und Klimatabelle', photo: 'alanya-castle', alt: 'Burgmauern von Alanya' }
    ],
    light: ['Sonnenaufgang und Sonnenuntergang nach Monaten', 'Die Zeiten gelten für die Monatsmitte. Wie warm es dann ist, lesen Sie unter', 'Wetter in Antalya', '/de/wetter-antalya/', 'Monat', 'Aufgang', 'Untergang', 'Tageslicht'],
    faqTitle: 'Häufige Fragen', more: 'Mehr für Ihre Reise',
    faq: [
      ['Wie groß ist die Zeitverschiebung zwischen Deutschland und der Türkei?', 'Im Winter zwei Stunden, im Sommer eine Stunde. Wenn es in Berlin im Juli 12 Uhr ist, ist es in Antalya 13 Uhr. Im Januar ist es dann schon 14 Uhr.'],
      ['Stellt die Türkei die Uhren um?', 'Nein. Seit 2016 bleibt die Türkei das ganze Jahr bei UTC+3. Weil Deutschland Ende März und Ende Oktober umstellt, ändert sich der Unterschied an diesen Tagen um eine Stunde.'],
      ['Welche Zeitzone hat die Türkei?', 'UTC+3, das ganze Jahr. In Kalender und Handy wählen Sie Istanbul.'],
      ['Haben Side, Alanya und Belek dieselbe Uhrzeit wie Antalya?', 'Ja. In der ganzen Türkei gilt dieselbe Uhrzeit.'],
      ['Wann geht in Antalya die Sonne unter?', `Mitte Juni gegen ${T.clock(mid(6).set)} Uhr, Mitte Dezember gegen ${T.clock(mid(12).set)} Uhr. Weil die Türkei die Sommerzeit behält, ist es im Winter morgens lange dunkel: Im Januar geht die Sonne erst nach 8 Uhr auf.`]
    ]
  },
  ru: {
    url: '/ru/vremya-v-antalii/', title: 'Время в Турции и Анталии сейчас: точное время', description: 'Сколько сейчас времени в Турции и Анталии: точное время, разница с Москвой и другими городами, восход и закат сегодня. Круглый год UTC+3.',
    h1: 'Время в Анталии и Турции', compare: 'Сравнить с городом', slide: 'Выберите другое время', back: 'Вернуться к текущему времени', rise: 'Восход', set: 'Закат', play: 'Показать весь день', stop: 'Стоп', view: 'Старая гавань Антальи под Калеичи: прогулочные корабли, мол и открытое море', credit: 'Старая гавань при свете выбранного часа. Фото: REHBER0770, <a href="https://creativecommons.org/licenses/by-sa/4.0" rel="license noopener">CC BY-SA 4.0</a>. Свет, фонари и проходящие лодки добавили мы.', noscript: 'В Анталье круглый год UTC+3. В таблице ниже указана разница с вашим городом.',
    all: ['Сколько времени в Турции?', 'Столько же, сколько в Анталье. Во всей стране один часовой пояс, поэтому часы выше верны и для Стамбула, Анкары, Бодрума, Мармариса, Аланьи и Каппадокии.'],
    diff: ['Разница во времени с Турцией', 'В Турции круглый год действует UTC+3, часы не переводят. С Москвой разницы нет ни зимой, ни летом.', 'Город или страна', 'Зимой', 'Летом'],
    cards: [
      { href: '/ru/pogoda-v-antalii/', title: 'Погода в Анталии', text: 'Сегодня и по месяцам', photo: 'konyaalti-coast', alt: 'Пляж Коньяалты и горы Бейдаглары в Анталье' },
      { href: '/ru/things-to-do/', title: 'Что посмотреть', text: 'Старый город, водопады, руины', photo: 'kaleici-marina', alt: 'Гавань старого города Калеичи в Анталье' },
      { href: '/ru/health/', title: 'Больницы и аптеки', text: 'Если что-то случилось', photo: 'commons-antalya-varyant', alt: 'Побережье Антальи, вид со спуска Варьянт' },
      { href: '/ru/', title: 'Весь гид на русском', text: 'Главная страница', photo: 'aspendos-theatre', alt: 'Римский театр в Аспендосе' }
    ],
    light: ['Восход и закат по месяцам', 'Время указано для середины месяца. Какая в это время погода, читайте на странице', 'Погода в Анталии', '/ru/pogoda-v-antalii/', 'Месяц', 'Восход', 'Закат', 'День'],
    faqTitle: 'Частые вопросы', more: 'Для вашей поездки',
    faq: [
      ['Какая разница во времени между Москвой и Турцией?', 'Разницы нет. И в Москве, и в Турции круглый год UTC+3: когда в Москве 12:00, в Анталье и Стамбуле тоже 12:00.'],
      ['Переводят ли в Турции часы?', 'Нет. С 2016 года Турция круглый год живёт по UTC+3.'],
      ['Какой часовой пояс в Турции?', 'UTC+3, единый для всей страны. В календаре и телефоне выбирайте Стамбул.'],
      ['Какая разница с Екатеринбургом и Новосибирском?', 'В Екатеринбурге на 2 часа больше, чем в Анталье, в Новосибирске на 4 часа больше.'],
      ['Когда в Анталье заходит солнце?', `В середине июня около ${T.clock(mid(6).set)}, в середине декабря около ${T.clock(mid(12).set)}. Зимой светает поздно: в январе солнце встаёт только после 8:00.`]
    ]
  }
};
const UNITS = { en: [' h ', ' min'], de: [' h ', ' min'], ru: [' ч ', ' мин'] };
const pages = Object.keys(text).map(lang => {
  const t = text[lang], [h, min] = UNITS[lang];
  return {
    lang, ...t, translationOf: '/time-in-antalya/', checked: '2026-12-27', faq: t.faq.map(([q, a]) => ({ q, a })), cities: CITIES[lang],
    rows: TABLE[lang].map(([zone, where]) => ({ where, winter: say[lang](T.gap(zone, jan)), summer: say[lang](T.gap(zone, jul)) })),
    months: MONTHS[lang].map((month, i) => { const s = mid(i + 1), d = s.set - s.rise; return { month, rise: T.clock(s.rise), set: T.clock(s.set), day: `${Math.floor(d / 60)}${h}${d % 60}${min}` }; })
  };
});
module.exports = { pages };
