// Interface text for the German and Russian versions of the guide.
// English pages keep the text written in the templates themselves.
const shared = {
  en: { name: 'English', short: 'EN', home: '/' }
};
module.exports = {
  en: shared.en,
  de: {
    name: 'Deutsch', short: 'DE', home: '/de/', ogLocale: 'de_DE',
    tagline: 'Ihr unabhängiger Reiseführer für Antalya und die Türkische Riviera',
    skip: 'Zum Inhalt springen',
    homeLabel: 'Startseite',
    homeAria: 'Travel Antalya Startseite',
    searchAria: 'Reiseführer durchsuchen (Englisch)',
    menu: 'Menü',
    langLabel: 'Sprache',
    utility: [
      { label: 'Sehenswürdigkeiten', href: '/de/things-to-do/' },
      { label: 'Karte', href: '/map/' },
      { label: 'Reiseziele', href: '/destinations/' },
      { label: 'Gesundheit', href: '/de/health/' },
      { label: 'Kontakt', href: '/contact/' }
    ],
    main: [
      { label: 'Sehenswürdigkeiten', href: '/de/things-to-do/' },
      { label: 'Hotels', href: '/hotels/' },
      { label: 'Restaurants', href: '/restaurants/' },
      { label: 'Golf', href: '/golf/' },
      { label: 'Veranstaltungen', href: '/events/' },
      { label: 'Reiseziele', href: '/destinations/' }
    ],
    health: { label: 'Gesundheit & Krankenhäuser', href: '/de/health/' },
    englishNote: 'Seiten ohne deutsche Fassung sind auf Englisch.',
    footerText: 'Strände, antike Städte, Altstadt-Restaurants und die Golfplätze von Belek. Ihr unabhängiger Reiseführer für die Türkische Riviera.',
    planTrip: 'Reise planen', contact: 'Kontakt',
    footer: [
      { head: 'Entdecken', links: [
        { label: 'Sehenswürdigkeiten', href: '/de/things-to-do/' },
        { label: 'Wetter in Antalya', href: '/de/wetter-antalya/' },
        { label: 'Wassertemperatur', href: '/de/wassertemperatur-antalya/' },
        { label: 'Uhrzeit in Antalya', href: '/de/uhrzeit-antalya/' },
        { label: 'Gesundheit & Krankenhäuser', href: '/de/health/' },
        { label: 'Karte', href: '/map/' },
        { label: 'Reiseziele', href: '/destinations/' },
        { label: 'Veranstaltungen', href: '/events/' },
        { label: 'Golf', href: '/golf/' },
        { label: 'Blog (Englisch)', href: '/blog/' }
      ] },
      { head: 'Übernachten & Essen', links: [
        { label: 'Hotels', href: '/hotels/' },
        { label: 'Hotels in Belek', href: '/hotels/?area=Belek' },
        { label: 'Hotels in Kaleiçi', href: '/hotels/?area=Kalei%C3%A7i' },
        { label: 'Restaurants', href: '/restaurants/' }
      ] },
      { head: 'Über uns', links: [
        { label: 'Über uns', href: '/about/' },
        { label: 'Redaktionelle Richtlinien', href: '/editorial-policy/' },
        { label: 'Quellen', href: '/sources/' },
        { label: 'Fotoquellen', href: '/photography/' },
        { label: 'Kontakt', href: '/contact/' }
      ] }
    ],
    legal: [
      { label: 'Datenschutz', href: '/privacy-policy/' },
      { label: 'Cookies', href: '/cookie-policy/' },
      { label: 'Nutzungsbedingungen', href: '/terms/' },
      { label: 'Affiliate-Hinweis', href: '/affiliate-disclosure/' }
    ],
    thingsToDo: 'Sehenswürdigkeiten',
    thingsToDoTitle: 'Sehenswürdigkeiten in Antalya',
    location: 'Lage',
    openInMaps: 'In Google Maps öffnen',
    mapOf: 'Karte von',
    planVisit: 'Ihren Besuch planen',
    type: 'Art', district: 'Bezirk',
    directions: 'Route planen',
    hoursNote: 'Öffnungszeiten und Eintrittspreise ändern sich je nach Saison. Prüfen Sie vor dem Besuch die offizielle Website.',
    moreThings: 'Weitere Sehenswürdigkeiten',
    placesToStay: 'Hotels (Englisch)',
    whereToEat: 'Restaurants (Englisch)',
    keepExploring: 'Weiter entdecken',
    seeAll: 'Alle ansehen',
    areaPhoto: 'Foto der Umgebung',
    topPick: 'Top-Tipp'
  },
  ru: {
    name: 'Русский', short: 'RU', home: '/ru/', ogLocale: 'ru_RU',
    tagline: 'Независимый путеводитель по Анталье и Турецкой Ривьере',
    skip: 'Перейти к содержанию',
    homeLabel: 'Главная',
    homeAria: 'Travel Antalya, главная страница',
    searchAria: 'Поиск по путеводителю (на английском)',
    menu: 'Меню',
    langLabel: 'Язык',
    utility: [
      { label: 'Достопримечательности', href: '/ru/things-to-do/' },
      { label: 'Карта', href: '/map/' },
      { label: 'Направления', href: '/destinations/' },
      { label: 'Здоровье', href: '/ru/health/' },
      { label: 'Контакты', href: '/contact/' }
    ],
    main: [
      { label: 'Достопримечательности', href: '/ru/things-to-do/' },
      { label: 'Отели', href: '/hotels/' },
      { label: 'Рестораны', href: '/restaurants/' },
      { label: 'Гольф', href: '/golf/' },
      { label: 'События', href: '/events/' },
      { label: 'Направления', href: '/destinations/' }
    ],
    health: { label: 'Здоровье и больницы', href: '/ru/health/' },
    englishNote: 'Страницы без русской версии открываются на английском.',
    footerText: 'Пляжи, античные города, рестораны старого города и гольф-поля Белека. Независимый путеводитель по Турецкой Ривьере.',
    planTrip: 'Спланировать поездку', contact: 'Контакты',
    footer: [
      { head: 'Что посмотреть', links: [
        { label: 'Достопримечательности', href: '/ru/things-to-do/' },
        { label: 'Погода в Анталии', href: '/ru/pogoda-v-antalii/' },
        { label: 'Температура воды', href: '/ru/temperatura-vody-v-antalii/' },
        { label: 'Расстояния от Анталии', href: '/ru/rasstoyaniya-ot-antalii/' },
        { label: 'Время в Анталии', href: '/ru/vremya-v-antalii/' },
        { label: 'Здоровье и больницы', href: '/ru/health/' },
        { label: 'Карта', href: '/map/' },
        { label: 'Направления', href: '/destinations/' },
        { label: 'События', href: '/events/' },
        { label: 'Гольф', href: '/golf/' },
        { label: 'Блог (на английском)', href: '/blog/' }
      ] },
      { head: 'Отели и рестораны', links: [
        { label: 'Отели', href: '/hotels/' },
        { label: 'Отели Белека', href: '/hotels/?area=Belek' },
        { label: 'Отели Калеичи', href: '/hotels/?area=Kalei%C3%A7i' },
        { label: 'Рестораны', href: '/restaurants/' }
      ] },
      { head: 'О нас', links: [
        { label: 'О проекте', href: '/about/' },
        { label: 'Редакционная политика', href: '/editorial-policy/' },
        { label: 'Источники', href: '/sources/' },
        { label: 'Источники фото', href: '/photography/' },
        { label: 'Контакты', href: '/contact/' }
      ] }
    ],
    legal: [
      { label: 'Конфиденциальность', href: '/privacy-policy/' },
      { label: 'Cookies', href: '/cookie-policy/' },
      { label: 'Условия', href: '/terms/' },
      { label: 'Партнёрские ссылки', href: '/affiliate-disclosure/' }
    ],
    thingsToDo: 'Достопримечательности',
    thingsToDoTitle: 'Достопримечательности Антальи',
    location: 'Расположение',
    openInMaps: 'Открыть в Google Maps',
    mapOf: 'Карта:',
    planVisit: 'Планирование визита',
    type: 'Тип', district: 'Район',
    directions: 'Построить маршрут',
    hoursNote: 'Часы работы и цены на билеты меняются в зависимости от сезона. Перед поездкой проверьте официальный сайт.',
    moreThings: 'Другие достопримечательности',
    placesToStay: 'Отели (на английском)',
    whereToEat: 'Рестораны (на английском)',
    keepExploring: 'Что ещё посмотреть',
    seeAll: 'Смотреть все',
    areaPhoto: 'Фото окрестностей',
    topPick: 'Выбор редакции'
  }
};
