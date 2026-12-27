'use strict';
// Short fact pages in German and Russian (info-page.njk).
// Sea temperature: monthly means from _data/weatherClimate.js (MGM, Turkish Mediterranean coast); the readings of 22 December 2026 are those in our winter swimming post.
// Distances: js/ta-core.js, the source of /distances/; the long routes are those of the "Where is Antalya" post.
const climate = require('./weatherClimate');
const nb = t => t.replace(/ /g, '\u00a0');
const LIVE = 'https://pirireis.mgm.gov.tr/deniz-suyu-sicakliklari';
const text = {
  de: {
    url: '/de/wassertemperatur-antalya/', name: 'Wassertemperatur', title: 'Wassertemperatur in Antalya', photo: 'konyaalti-beach', alt: 'Türkisblaues Wasser am Konyaaltı-Strand in Antalya',
    seo_title: 'Wassertemperatur Antalya: Meer pro Monat mit Tabelle', seo_description: 'Wassertemperatur in Antalya für jeden Monat: 28 °C im August, 25 °C im Oktober, 16 °C im Februar. Ab wann man baden kann, dazu Side, Alanya und Belek.',
    crumbs: [['Startseite', '/de/'], ['Wetter Antalya', '/de/wetter-antalya/']],
    lead: '<strong>Das Meer bei Antalya ist im August mit 28 °C am wärmsten und im Februar mit 16 °C am kältesten.</strong> Von Juni bis Oktober hat das Wasser im Schnitt rund 24 °C und mehr. Baden können die meisten von Ende Mai bis Anfang November.',
    table: ['Wassertemperatur nach Monaten', 'Monat', 'Wasser', 'Luft am Tag', 'Zum Baden'], verdict: ['kalt', 'frisch', 'angenehm', 'sehr warm'], dec: ',',
    months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    after: `Das sind langjährige Mittel des türkischen Wetterdienstes für die Mittelmeerküste. Was das Thermometer heute zeigt, steht auf der <a href="${LIVE}" target="_blank" rel="noopener">Messwert-Seite des MGM</a> (Türkisch).`,
    parts: [
      ['Ab wann kann man in Antalya baden?', 'Für die meisten beginnt die Saison Ende Mai. Im Mittel hat das Meer im Mai 20,8 °C, am Monatsende ist es schon wärmer, und im Juni sind es 23,9 °C. Der <a href="/de/wetter-antalya-april/">April</a> täuscht viele: Die Luft ist warm, das Wasser hat aber nur 18,1 °C. Das ist sogar etwas weniger als im Dezember, weil sich Wasser viel langsamer erwärmt als Luft.'],
      ['Wie lange bleibt das Meer warm?', 'Länger, als viele denken. Im <a href="/de/wetter-antalya-oktober/">Oktober</a> hat das Wasser noch 24,6 °C, mehr als im Juni. Im <a href="/de/wetter-antalya-november/">November</a> sind es 21,4 °C, und in der ersten Monatshälfte gehen an sonnigen Tagen noch viele schwimmen.'],
      ['Wie warm ist das Wasser im Winter?', 'Im langjährigen Mittel sind es 18,5 °C im Dezember, 16,7 °C im Januar und 16,0 °C im Februar. In den letzten Wintern war das Meer oft wärmer: Am 22. Dezember 2026 hat der Wetterdienst 18,2 °C am Konyaaltı-Strand, 19,2 °C in Alanya und 19,8 °C vor Kemer gemessen. Den meisten reicht das nur für ein kurzes Bad.'],
      ['Side, Alanya, Belek oder Kemer: Wo ist es wärmer?', 'Im Monatsmittel liegen die Orte nah beieinander. Am Ufer merken Sie trotzdem einen Unterschied. In flachen Sandbuchten wie in <a href="/de/wetter-lara/">Lara</a>, <a href="/de/wetter-belek/">Belek</a> und <a href="/de/wetter-side/">Side</a> erwärmt sich das Wasser schneller. An Kiesstränden wie <a href="/de/things-to-do/konyaalti-beach/">Konyaaltı</a> oder in <a href="/de/wetter-kemer/">Kemer</a> wird es schneller tief und bleibt im Frühsommer frischer.'],
      ['Baden mit Kindern', 'Kleine Kinder kühlen im Wasser viel schneller aus als Erwachsene. Für sie passt am besten die Zeit von Juni bis Anfang Oktober. In der Nebensaison hilft ein beheizter Pool. Fragen Sie im Hotel, welcher Pool ab wann beheizt wird.']
    ],
    faqTitle: 'Häufige Fragen',
    faq: [['Wie warm ist das Meer in Antalya im Oktober?', 'Im Schnitt 24,6 °C. Das Wasser ist damit etwas wärmer als im Juni.'], ['Wie warm ist das Meer in Antalya im April?', 'Rund 18 °C. Den meisten ist das zu kalt.'], ['Wann ist das Meer in Antalya am wärmsten?', 'Im August mit 28,1 °C. Der September ist mit 27,0 °C kaum kühler.'], ['Kann man im Mai in Antalya baden?', 'Ja, vor allem ab dem 20. Mai. Das Monatsmittel liegt bei 20,8 °C.']],
    side: ['Mehr zum Wetter', [['Heute und das ganze Jahr', '/de/wetter-antalya/'], ['Wetter im Mai', '/de/wetter-antalya-mai/'], ['Wetter im September', '/de/wetter-antalya-september/'], ['Wetter im Oktober', '/de/wetter-antalya-oktober/'], ['Wetter in Side', '/de/wetter-side/'], ['Wetter in Alanya', '/de/wetter-alanya/'], ['Sehenswürdigkeiten', '/de/things-to-do/']]],
    note: `Stand: 27. Dezember 2026. Quelle: <a href="https://mgm.gov.tr/FILES/resmi-istatistikler/denizSuyu/2025-Akdeniz.pdf" target="_blank" rel="noopener">MGM, Meerestemperatur an der Mittelmeerküste 1970–2025</a>.`
  },
  ru: {
    url: '/ru/temperatura-vody-v-antalii/', name: 'Температура воды', title: 'Температура воды в Анталии', photo: 'konyaalti-beach', alt: 'Бирюзовая вода у пляжа Коньяалты в Анталье',
    seo_title: 'Температура воды в Анталии: море по месяцам', seo_description: 'Температура воды в Анталии по месяцам: 28 °C в августе, 25 °C в октябре, 16 °C в феврале. Когда можно купаться, где море теплее и какое оно зимой.',
    crumbs: [['Главная', '/ru/'], ['Погода в Анталии', '/ru/pogoda-v-antalii/']],
    lead: '<strong>Самое тёплое море в Анталье в августе, 28 °C, самое холодное в феврале, 16 °C.</strong> С июня по октябрь вода в среднем прогрета до 24 °C и выше. Большинству комфортно купаться с конца мая до начала ноября.',
    table: ['Температура моря по месяцам', 'Месяц', 'Вода', 'Воздух днём', 'Купание'], verdict: ['холодно', 'прохладно', 'комфортно', 'очень тепло'], dec: ',',
    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    after: `Это многолетние средние значения турецкой метеослужбы для Средиземного моря. Сегодняшние замеры публикуются на <a href="${LIVE}" target="_blank" rel="noopener">странице МГМ</a> (на турецком).`,
    parts: [
      ['Когда в Анталье можно купаться?', 'Для большинства сезон начинается в конце мая. Средняя температура воды в мае 20,8 °C, к концу месяца она уже выше, а в июне 23,9 °C. Апрель многих обманывает: воздух тёплый, а море всего 18,1 °C. Это даже чуть меньше, чем в декабре, потому что вода прогревается гораздо медленнее воздуха.'],
      ['До какого месяца море тёплое?', 'Дольше, чем принято думать. В октябре вода ещё 24,6 °C, это теплее, чем в июне. В ноябре в среднем 21,4 °C, и в первой половине месяца в солнечные дни многие ещё купаются.'],
      ['Какая вода зимой?', 'В среднем 18,5 °C в декабре, 16,7 °C в январе и 16,0 °C в феврале. В последние зимы море часто бывало теплее: 22 декабря 2026 года метеослужба измерила 18,2 °C у Коньяалты, 19,2 °C в Аланье и 19,8 °C у Кемера. Большинству этого хватит только на короткое купание. Для плавания зимой лучше выбрать отель с подогреваемым бассейном.'],
      ['Где море теплее: Сиде, Аланья, Белек или Кемер?', 'По средним значениям курорты почти не отличаются. Разницу вы заметите у берега. На мелких песчаных пляжах Лары, Белека и Сиде вода прогревается быстрее. На галечных пляжах, например на <a href="/ru/things-to-do/konyaalti-beach/">Коньяалты</a> или в Кемере, быстрее становится глубоко, и в начале лета вода свежее.'],
      ['Море с детьми', 'Маленькие дети замерзают в воде гораздо быстрее взрослых. Для них лучше всего подходит время с июня до начала октября. В остальные месяцы выручит подогреваемый бассейн. Уточните в отеле, какой бассейн подогревают и с какого числа.']
    ],
    faqTitle: 'Частые вопросы',
    faq: [['Какая температура воды в Анталии в октябре?', 'В среднем 24,6 °C, чуть теплее, чем в июне.'], ['Какая температура моря в Анталии в мае?', 'В среднем 20,8 °C. После 20 мая вода обычно заметно теплее, чем в начале месяца.'], ['Когда в Анталии самое тёплое море?', 'В августе, 28,1 °C. В сентябре почти так же тепло, 27,0 °C.'], ['Можно ли купаться в Анталии в апреле?', 'Можно, но вода всего около 18 °C. Большинству это холодно.']],
    side: ['Ещё о поездке', [['Погода в Анталии', '/ru/pogoda-v-antalii/'], ['Расстояния от Анталии', '/ru/rasstoyaniya-ot-antalii/'], ['Время в Анталии и Турции', '/ru/vremya-v-antalii/'], ['Достопримечательности', '/ru/things-to-do/'], ['Пляж Коньяалты', '/ru/things-to-do/konyaalti-beach/'], ['Сиде', '/ru/things-to-do/side-ancient-city/']]],
    note: `Проверено 27 декабря 2026 года. Источник: <a href="https://mgm.gov.tr/FILES/resmi-istatistikler/denizSuyu/2025-Akdeniz.pdf" target="_blank" rel="noopener">МГМ, температура моря у средиземноморского побережья, 1970–2025</a>.`
  }
};
const sea = Object.entries(text).map(([lang, { table, verdict, months, after, ...t }]) => ({
  lang, ...t, checked: '2026-12-27', source_urls: ['https://mgm.gov.tr/FILES/resmi-istatistikler/denizSuyu/2025-Akdeniz.pdf', LIVE],
  tables: [{ title: table[0], head: table.slice(1), after, rows: climate.map((c, i) => {
    const deg = x => x.toFixed(1).replace('.', ',') + '\u00a0°C', m = lang === 'de' ? `<a href="${require('./weatherMonthsDe')[i].url}">${months[i]}</a>` : months[i];
    return [m, `<strong>${deg(c.sea)}</strong>`, deg(c.high), verdict[c.sea < 20 ? 0 : c.sea < 23 ? 1 : c.sea < 26 ? 2 : 3]];
  }) }]
}));
// Distances from Antalya in Russian.
const core = require('../js/ta-core.js');
const time = min => { const r = Math.round(min / 5) * 5, h = Math.floor(r / 60), m = r % 60; return (h ? h + ' ч' : '') + (h && m ? ' ' : '') + (m ? m + ' мин' : ''); };
const TOWNS = [['lara', 'Лара'], ['konyaalti', 'Коньяалты'], ['belek', 'Белек'], ['kemer', 'Кемер'], ['side', 'Сиде'], ['cirali', 'Чиралы (Олимпос)'], ['alanya', 'Аланья'], ['kas', 'Каш'], ['kalkan', 'Калкан']];
const say = (from, to) => { const l = core.leg(from, to); return `${l.km} км, около ${time(l.min)} на машине`; };
const roads = {
  lang: 'ru', url: '/ru/rasstoyaniya-ot-antalii/', name: 'Расстояния', noHub: true, title: 'Расстояния от Анталии до курортов и городов', photo: 'kaputas-beach', alt: 'Пляж Капуташ у прибрежной дороги между Кашем и Калканом', checked: '2026-12-27',
  seo_title: 'Расстояние от Анталии до Аланьи, Сиде, Кемера', seo_description: `Сколько километров от Анталии и аэропорта до Аланьи, Сиде, Кемера, Белека, Стамбула и Каппадокии, и сколько ехать на машине. Таблицы и советы.`,
  source_urls: ['https://www.kgm.gov.tr/'], crumbs: [['Главная', '/ru/']],
  lead: `<strong>От центра Анталии до Аланьи ${core.leg('city', 'alanya').km} км, до Сиде ${core.leg('city', 'side').km} км, до Кемера ${core.leg('city', 'kemer').km} км, до Белека ${core.leg('city', 'belek').km} км.</strong> Из аэропорта до восточных курортов ближе, чем из города, а до Кемера и Каша дальше: дорога сначала огибает Анталью.`,
  tables: [
    { title: 'До курортов побережья', head: ['Куда', 'Из центра', 'Из аэропорта'], rows: TOWNS.map(([id, name]) => { const cell = from => { const l = core.leg(from, id); return nb(`${l.km} км,`) + ' ' + nb(time(l.min)); }; return [name, cell('city'), cell('airport')]; }), after: 'Время указано для обычного дня без пробок. В июле и августе закладывайте ещё не меньше получаса, а перед вылетом больше. Маршрут между любыми двумя местами, с ценой такси и трансфера, покажет наш <a href="/distances/" hreflang="en">калькулятор расстояний</a> (на английском).' },
    { title: 'До других городов Турции', head: ['Куда', 'По дороге', 'Время в пути'], rows: [['Стамбул', '725 км', 'около 11\u00a0ч'], ['Анкара', '550 км', 'около 8\u00a0ч'], ['Каппадокия (Ургюп)', '615 км', 'около 8,5\u00a0ч'], ['Измир', '445 км', 'около 6,5\u00a0ч'], ['Конья', '350 км', 'около 6\u00a0ч'], ['Памуккале', '240 км', 'около 4\u00a0ч'], ['Фетхие (по берегу)', '295 км', 'около 6\u00a0ч']], after: 'Время с короткими остановками. До Стамбула обычно летают: самолёт из Антальи идёт около часа.' }
  ],
  parts: [
    ['Расстояние от Анталии до Аланьи', `${say('city', 'alanya')}. Из аэропорта ${core.leg('airport', 'alanya').km} км. Если отель восточнее Аланьи, посмотрите и рейсы в аэропорт Газипаша. На автобусе от автовокзала Антальи дорога занимает дольше, потому что он заезжает в города по пути.`],
    ['Расстояние от Анталии до Сиде', `${say('city', 'side')}, из аэропорта ${core.leg('airport', 'side').km} км. Отели в Кумкёе и Соргуне на несколько километров ближе или дальше самого Сиде. По дороге удобно заехать в <a href="/ru/things-to-do/aspendos-theatre/">Аспендос</a> и <a href="/ru/things-to-do/perge-ancient-city/">Перге</a>.`],
    ['Расстояние от Анталии до Кемера', `${say('city', 'kemer')}. Из аэропорта ${core.leg('airport', 'kemer').km} км, потому что сначала нужно объехать город. Дорога идёт вдоль моря. За Кемером, в сторону Чиралы, находится <a href="/ru/things-to-do/tahtali-olympos-cable-car/">канатная дорога Олимпос</a> на гору Тахталы.`],
    ['Сколько ехать до Каппадокии и Стамбула', 'До Каппадокии 615 км, на машине это целый день, поэтому закладывайте хотя бы одну ночёвку. До Стамбула 725 км по дороге или около часа на самолёте.']
  ],
  faqTitle: 'Частые вопросы',
  faq: [['Сколько километров от Анталии до Аланьи?', `${say('city', 'alanya')}.`], ['Сколько километров от Анталии до Сиде?', `${say('city', 'side')}.`], ['Сколько ехать из аэропорта Анталии до Кемера?', `${say('airport', 'kemer')}. В сезон время может быть заметно больше.`], ['Какое расстояние от Анталии до Стамбула?', 'Около 725 км по дороге, примерно 11 часов в пути. Самолёт летит около часа.']],
  side: ['Ещё о поездке', [['Погода в Анталии', '/ru/pogoda-v-antalii/'], ['Температура воды', '/ru/temperatura-vody-v-antalii/'], ['Время в Анталии и Турции', '/ru/vremya-v-antalii/'], ['Достопримечательности', '/ru/things-to-do/'], ['Больницы и аптеки', '/ru/health/']]],
  note: 'Проверено 27 декабря 2026 года. Километры между курортами по данным дорожного управления Турции (KGM), где оно их публикует. Время в пути — наша оценка.'
};
module.exports = [...sea, roads];
