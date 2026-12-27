'use strict';
// German month pages /de/wetter-antalya-<monat>/ (weather-month.njk). Averages: _data/weatherClimate.js (MGM). Records, sunrise and
// sunset, dates and tips: our English month posts and /blog/sunrise-sunset-daylight-hours-antalya/, checked in December 2026.
const L = {
  altstadt: '<a href="/de/things-to-do/kaleici-old-town/">Altstadt Kaleiçi</a>', perge: '<a href="/de/things-to-do/perge-ancient-city/">Perge</a>', aspendos: '<a href="/de/things-to-do/aspendos-theatre/">Aspendos</a>', side: '<a href="/de/things-to-do/side-ancient-city/">Side</a>',
  dueden: '<a href="/de/things-to-do/duden-waterfalls/">Düden-Wasserfälle</a>', konya: '<a href="/de/things-to-do/konyaalti-beach/">Konyaaltı-Strand</a>', koprulu: '<a href="/de/things-to-do/koprulu-canyon/">Köprülü-Kanyon</a>', manavgat: '<a href="/de/things-to-do/manavgat-waterfall/">Manavgat-Wasserfall</a>',
  olympos: '<a href="/de/things-to-do/olympos-and-the-chimaera-flames/">Olympos und die Flammen der Chimaira</a>', tahtali: '<a href="/de/things-to-do/tahtali-olympos-cable-car/">Tahtalı-Seilbahn</a>', park: '<a href="/de/things-to-do/karaalioglu-park/">Karaalioğlu-Park</a>'
};
const months = [
  {
    name: 'Januar', photo: 'commons-antalya-saat-kulesi', alt: 'Uhrturm am Rand der Altstadt von Antalya', max: '23,9', min: '−4,3', sun: ['08:10', '18:04'],
    lead: '<strong>Der Januar ist in Antalya mild und nass.</strong> Im Schnitt sind es 15 °C am Tag und 6 °C in der Nacht, an etwa 12 Tagen regnet es, und die Sonne scheint rund 5 Stunden am Tag. Zum Baden ist es zu kalt. Für Altstadt, Ruinen und volle Wasserfälle ist es eine gute und sehr ruhige Zeit.',
    parts: [
      ['Wie fühlt sich der Januar an?', 'Am frühen Nachmittag erreicht ein typischer Januartag etwa 15 °C. In der Sonne und ohne Wind genügt dann eine leichte Jacke. Sobald die Sonne weg ist, fällt die Temperatur schnell auf 6 bis 8 °C, und am Hafen wirkt die feuchte Luft kälter. Frost und Schnee sind in der Stadt selten.'],
      ['Wie viel regnet es im Januar?', 'Rund 226 mm, nur der Dezember ist nasser. Der Regen kommt in Schüben: ein oder zwei Tage mit kräftigem Regen und Wind, danach klare Luft und Sonne. Halten Sie einen Plan für drinnen bereit und legen Sie Ausflüge auf die trockenen Tage.'],
      ['Kann man im Januar in Antalya baden?', `Nur wer Kälte mag. Das Meer hat im langjährigen Mittel 16,7 °C. An sonnigen Tagen sieht man am ${L.konya} ein paar Einheimische im Wasser, Liegen und Strandbars sind aber meist geschlossen. Buchen Sie zum Schwimmen lieber ein Hotel mit beheiztem Pool.`],
      ['Was Sie im Januar unternehmen können', [`Durch die ${L.altstadt} spazieren, vom Hadrianstor bis zum alten Hafen.`, `${L.perge} und ${L.aspendos} ohne Hitze und fast ohne andere Besucher sehen. Gehen Sie morgens hin, im Winter schließen die Stätten früher.`, `Die ${L.dueden} besuchen. Nach dem Winterregen führen sie das meiste Wasser.`, 'Einen Tag im Schnee verbringen: Das Skigebiet Saklıkent liegt in den Bergen über der Stadt. Unser <a href="/blog/saklikent-ski-day-trip-from-antalya/" hreflang="en">Artikel dazu</a> ist auf Englisch.']],
      ['Hotels im Januar', 'Viele Strandhotels machen Winterpause, und die Beachclubs sind zu. In der Stadt geht das Leben normal weiter, mit offenen Restaurants, Straßenbahn und Geschäften. Deshalb passt im Januar ein Stadthotel oft besser als eine Anlage am Strand.']
    ],
    pack: 'T-Shirts, ein Pullover oder Fleece, eine Regenjacke mit Kapuze, lange Hosen und rutschfeste, geschlossene Schuhe. Mantel und Mütze brauchen Sie nur für die Berge.',
    faq: [['Wie warm ist es in Antalya im Januar?', 'Im Schnitt 15 °C am Tag und 6 °C in der Nacht. An sonnigen Nachmittagen fühlt es sich wärmer an, abends brauchen Sie eine Jacke.'], ['Schneit es in Antalya?', 'In der Stadt sehr selten. In den Bergen dahinter liegt im Winter Schnee, zum Beispiel im Skigebiet Saklıkent.'], ['Lohnt sich Antalya im Januar?', 'Ja, für eine ruhige Städtereise mit Ausflügen. Für einen Strandurlaub ist der Januar der falsche Monat.']]
  },
  {
    name: 'Februar', photo: 'commons-the-winter-sea-in-antalia-panoramio', alt: 'Das Meer vor Antalya im Winter', max: '26,7', min: '−4,6', sun: ['07:46', '18:37'],
    lead: '<strong>Der Februar ist in Antalya mild, wechselhaft und etwas trockener als der Januar.</strong> Tagsüber sind es im Schnitt 15,6 °C, nachts 6,4 °C, und an rund 10 Tagen regnet es. Das Meer ist mit 16 °C so kalt wie sonst nie im Jahr.',
    parts: [
      ['Ein typischer Februartag', 'Der Morgen ist kühl, in der Sonne wird es schnell warm, und nach Sonnenuntergang kühlt es sofort wieder ab. Mittags kann man im Pullover vor einem Café sitzen, zum Abendessen braucht man einen Mantel. Die Spanne ist groß: 26,7 °C am wärmsten Februartag, −4,6 °C in der kältesten Nacht. Das ist der tiefste Wert, der in der Stadt je gemessen wurde.'],
      ['Regen und Tageslicht', 'Etwa 148 mm Regen fallen im Februar, deutlich weniger als im Januar und Dezember. Die Tage werden schnell länger: Am 1. Februar geht die Sonne gegen 18:22 Uhr unter, Ende des Monats erst um 18:50 Uhr.'],
      ['Kann man im Februar baden?', `Im Meer kaum, 16,0 °C sind den meisten zu kalt. Am ${L.konya} schwimmen nur einige Einheimische. Achten Sie bei der Hotelwahl auf einen beheizten Pool.`],
      ['Was Sie im Februar unternehmen können', [`Wasserfälle ansehen: Die ${L.dueden} führen jetzt besonders viel Wasser.`, `Ruinen ohne Hitze: In ${L.perge} und ${L.aspendos} gibt es kaum Schatten, das stört im Februar niemanden.`, 'Golf in Belek spielen. Die Plätze sind grün, viele Clubs wechseln Mitte Februar in die teurere Hauptsaison. Mehr auf unserer <a href="/golf/" hreflang="en">Golfseite</a> (Englisch).', 'Radrennen schauen: Am 13., 20., 21. und 27. Februar 2027 fahren Profis Eintagesrennen auf den Küstenstraßen bei Antalya und Alanya.']],
      ['Ramadan 2027', 'Der Ramadan dauert 2027 vom 8. Februar bis zum 8. März. Restaurants für Urlauber haben wie gewohnt geöffnet. Abends ist nach dem Fastenbrechen in der Stadt viel los.']
    ],
    pack: 'Lange Hosen, T-Shirts unter Pullover oder Fleece, eine Regenjacke mit Kapuze und Schuhe, die auf nassem Stein halten. Eine Sonnenbrille gehört trotzdem ins Gepäck.',
    faq: [['Wie warm ist es in Antalya im Februar?', 'Im Schnitt 15,6 °C am Tag und 6,4 °C in der Nacht. In der Mittagssonne fühlt es sich oft wärmer an.'], ['Regnet es im Februar viel in Antalya?', 'An etwa 10 Tagen, zusammen rund 148 mm. Oft folgen auf einen nassen Tag zwei oder drei sonnige.'], ['Ist der Februar eine gute Reisezeit für Antalya?', 'Für Besichtigungen, Golf und Wanderungen ja. Zum Baden ist es zu kalt, und viele Strandhotels sind noch geschlossen.']]
  },
  {
    name: 'März', slug: 'maerz', photo: 'commons-karaalioglu-park-antalya-turkey-feb-2022-vista', alt: 'Blick vom Karaalioğlu-Park auf den Golf von Antalya', max: '29,4', min: '−1,6', sun: ['07:09', '19:04'],
    lead: '<strong>Im März kommt der Frühling nach Antalya.</strong> Die Höchstwerte steigen im Schnitt auf 18 °C, die Sonne scheint fast 7 Stunden am Tag, und der Regen lässt nach. Nachts bleibt es mit 8 °C kühl, und das Meer hat erst 17 °C. Für Wanderungen und Ruinen ist der März einer der besten Monate.',
    parts: [
      ['Anfang oder Ende März?', 'Die erste Märzwoche gehört noch zum Winter, die letzte fühlt sich oft an wie ein später Frühling in Deutschland. Bis Mitte des Monats brauchen Sie eine Jacke und haben die Sehenswürdigkeiten fast für sich. Danach gibt es immer mehr T-Shirt-Nachmittage, und die Terrassen füllen sich.'],
      ['Regen im März', 'Rund 91 mm fallen an 9 Tagen. Die Schauer sind kürzer als im Januar, ganze Regentage werden seltener. Dafür sind die Hügel grün, und die Wasserfälle führen noch viel Wasser.'],
      ['Kann man im März baden?', `Das Meer hat im Mittel 16,6 °C, nur ein halbes Grad mehr als im Februar. An einem windstillen Tag kann man am ${L.konya} im T-Shirt in der Sonne liegen. Zum Schwimmen brauchen Sie einen beheizten Pool.`],
      ['Was Sie im März unternehmen können', ['Eine Etappe auf dem Lykischen Weg wandern. Die Luft ist kühl, die Landschaft grün. Unsere <a href="/blog/lycian-way-near-antalya/" hreflang="en">Tagesetappen</a> sind auf Englisch beschrieben.', `An einem Tag ${L.perge} und ${L.aspendos} besuchen. Ab dem 1. April haben viele Stätten länger offen.`, 'Die Tour of Antalya sehen: Das Radrennen steht für den 4. bis 7. März 2027 im Kalender.', `Mit der ${L.tahtali} auf 2.365 m fahren. Oben kann noch Schnee liegen, nehmen Sie warme Sachen mit.`]],
      ['Feiertage im März 2027', 'Am 8. März endet der Ramadan, vom 9. bis 11. März ist Ramazan Bayramı, das Zuckerfest. Dann reisen viele Familien im Land. Ostern fällt 2027 auf den 28. März, rechnen Sie in den Osterferien mit teureren Flügen.']
    ],
    pack: 'T-Shirts, ein Pullover, eine leichte Regenjacke, lange Hosen, feste Schuhe und Sonnencreme. Badesachen lohnen sich nur für den Hotelpool.',
    faq: [['Wie warm ist es in Antalya im März?', 'Im Schnitt 18 °C am Tag und 8 °C in der Nacht. Ende März sind 20 °C und mehr keine Seltenheit.'], ['Kann man an Ostern in Antalya baden?', 'Im Meer ist es mit rund 17 °C zu kalt. Suchen Sie für die Osterferien ein Hotel mit beheiztem Pool.'], ['Wie ist die Zeitverschiebung im März?', 'Bis zur Umstellung am letzten Sonntag im März ist es in Antalya zwei Stunden später als in Deutschland, danach eine Stunde.']]
  },
  {
    name: 'April', photo: 'kursunlu-waterfall', alt: 'Kurşunlu-Wasserfall bei Antalya im Frühling', max: '36,4', min: '1,4', sun: ['06:24', '19:31'],
    lead: '<strong>Der April ist in Antalya warm und sonnig, aber noch nicht heiß.</strong> Tagsüber sind es im Schnitt 21,4 °C, abends rund 11 °C, und die Sonne scheint fast 8 Stunden am Tag. Regen fällt an etwa 6 Tagen. Nur das Meer ist mit 18 °C noch nicht so weit.',
    parts: [
      ['Wie warm wird es im April?', 'Anfang April sind nachmittags 19 bis 20 °C üblich, in der letzten Woche oft 23 bis 25 °C. Richtige Hitze ist selten, der Rekord liegt bei 36,4 °C. Unterschätzt werden die Abende: Bei 11 °C brauchen Sie auf der Terrasse eine Jacke.'],
      ['Kann man im April in Antalya baden?', 'Ja, wenn Ihnen kaltes Wasser nichts ausmacht. Mit 18,1 °C ist das Meer im April sogar etwas kälter als im Dezember, weil es Monate braucht, um warm zu werden. Auch Außenpools sind nur angenehm, wenn sie beheizt werden. Fragen Sie im Hotel genau nach.'],
      ['Regen und Sonne im April', 'Mit rund 49 mm fällt nur halb so viel Regen wie im März. Meist ist es ein kurzer Schauer. Mitte April ist es mehr als 13 Stunden hell, die Sonne geht gegen 19:30 Uhr unter.'],
      ['Was Sie im April unternehmen können', [`Ruinen besichtigen: Ab dem 1. April gelten in vielen staatlichen Stätten die längeren Sommerzeiten. ${L.perge}, ${L.aspendos} und ${L.side} liegen nah beieinander.`, `Im ${L.koprulu} raften, die Saison hat begonnen.`, 'Beim Runtalya-Marathon mitlaufen oder zuschauen. Er ist für Sonntag, den 4. April 2027, an der Küste geplant. Alles Weitere steht in unserem <a href="/events/runtalya-marathon/" hreflang="en">Marathon-Guide</a> (Englisch).', `Wandern, zum Beispiel rund um ${L.olympos}.`]],
      ['Haben die Hotels schon offen?', 'Stadthotels haben das ganze Jahr geöffnet. Strandhotels in Belek, Side, Kemer und Alanya öffnen zwischen Anfang April und Mai. Am Anfang der Saison laufen nicht immer alle Pools und Restaurants. Der 23. April ist Nationalfeiertag und 2027 ein Freitag, das Wochenende wird voll.']
    ],
    pack: 'Leichte Hosen oder ein Kleid, T-Shirts, eine warme Schicht für den Abend, eine dünne Regenjacke, Turnschuhe, Badesachen und Sonnencreme. Die Aprilsonne verbrennt auch bei kühler Luft.',
    faq: [['Wie warm ist es in Antalya im April?', 'Im Schnitt 21,4 °C am Tag und 11,3 °C in der Nacht. Ende April sind 25 °C normal.'], ['Wie warm ist das Meer in Antalya im April?', 'Rund 18 °C. Den meisten ist das zu kalt, angenehm wird es ab Ende Mai.'], ['Ist der April eine gute Reisezeit für Antalya?', 'Für Besichtigungen, Wanderungen und lange Tage draußen ja. Für einen reinen Badeurlaub sind Mai bis Oktober besser.']]
  },
  {
    name: 'Mai', photo: 'commons-phaselis-august-2019-01', alt: 'Bucht der antiken Stadt Phaselis', max: '41,7', min: '6,7', sun: ['05:50', '19:58'],
    lead: '<strong>Im Mai wird Antalya zum Badeziel.</strong> Die Höchstwerte liegen im Schnitt bei 25,7 °C, die Sonne scheint fast 10 Stunden am Tag, und das Meer erreicht 21 °C. An rund 5 Tagen regnet es, meist nur kurz. Sie bekommen viel Sommer ohne die Hitze im Juli.',
    parts: [
      ['Anfang oder Ende Mai?', 'Das ist ein großer Unterschied. Anfang Mai sind es nachmittags oft 23 bis 24 °C, und das Meer ist noch frisch. In den letzten zehn Tagen sind 28 °C normal, und das Wasser ist um einige Grad wärmer. Wer jeden Tag schwimmen will, kommt ab dem 20. Mai. Für Wanderungen und Ruinen ist die erste Hälfte besser.'],
      ['Wie warm ist das Meer im Mai?', 'Im Schnitt 20,8 °C, im April sind es 18,1 °C und im Juni 23,9 °C. Erwachsene finden das erfrischend, kleine Kinder frieren schnell. Flache Sandstrände wie in <a href="/de/wetter-lara/">Lara</a> und <a href="/de/wetter-side/">Side</a> erwärmen sich schneller als tiefe Kiesbuchten.'],
      ['Regen und lange Abende', 'Im ganzen Monat fallen nur etwa 33 mm. Die Sonne geht erst zwischen 19:45 und 20:10 Uhr unter. Nach einem Ausflug bleibt also noch Zeit für den Strand.'],
      ['Was Sie im Mai unternehmen können', [`Den Tag am ${L.konya} verbringen. Liegen und Strandbars öffnen im Lauf des Monats.`, `Ruinen vor dem Mittag besuchen: ${L.perge} und ${L.side} sind bis etwa 12 Uhr angenehm.`, `Morgens mit der ${L.tahtali} auf den Berg fahren, dann ist die Sicht am klarsten.`, 'Rücksicht auf Meeresschildkröten nehmen: Ab Mai legen sie nachts an Stränden wie Çıralı und Patara ihre Eier ab.']],
      ['Achtung, Feiertage 2027', 'Vom 16. bis 19. Mai 2027 ist Kurban Bayramı, das Opferfest. Dann fahren viele türkische Familien ans Meer, Flüge, Hotels und Straßen sind voll. Reisen Sie wenn möglich in der Woche davor oder danach.']
    ],
    pack: 'Sommerkleidung, Badesachen, Hut, starke Sonnencreme und eine leichte Jacke für den Abend. Für Kiesstrände sind Badeschuhe praktisch.',
    faq: [['Wie warm ist es in Antalya im Mai?', 'Im Schnitt 25,7 °C am Tag und 15,3 °C in der Nacht. Ende Mai sind 28 °C üblich.'], ['Kann man im Mai in Antalya baden?', 'Ja. Das Meer hat im Mittel rund 21 °C, ab dem 20. Mai ist es meist schon deutlich angenehmer als am Monatsanfang.'], ['Ist der Mai besser als der Juni?', 'Für Ausflüge ja, weil es weniger heiß ist. Für reine Badetage ist der Juni besser, das Meer ist dann drei Grad wärmer.']]
  },
  {
    name: 'Juni', photo: 'konyaalti-beach', alt: 'Konyaaltı-Strand in Antalya', max: '44,8', min: '11,1', sun: ['05:38', '20:18'],
    lead: '<strong>Im Juni ist in Antalya Hochsommer.</strong> Tagsüber sind es im Schnitt 30,8 °C, nachts rund 20 °C, und die Sonne scheint 11 Stunden am Tag. Das Meer hat 24 °C, Regen gibt es fast keinen. Wer Wärme mag, aber keine Extreme, kommt am besten Anfang Juni.',
    parts: [
      ['Wie heiß ist es im Juni?', 'In den ersten Tagen sind es nachmittags oft 27 bis 29 °C mit einer Brise vom Meer. Ende Juni sind 32 bis 34 °C normal, und abends reichen kurze Ärmel. Hitzewellen sind möglich, der Rekord liegt bei 44,8 °C.'],
      ['Baden im Juni', 'Mit 23,9 °C ist das Meer drei Grad wärmer als im Mai, man kann stundenlang im Wasser bleiben. Morgens ist es am ruhigsten, das ist die beste Zeit zum Schnorcheln. Für kleine Kinder eignen sich die flachen Sandstrände in <a href="/de/wetter-lara/">Lara</a>, <a href="/de/wetter-belek/">Belek</a> und <a href="/de/wetter-side/">Side</a>.'],
      ['Die längsten Tage des Jahres', 'Rund um den 21. Juni ist es 14 Stunden und 41 Minuten hell. Die Sonne geht gegen 5:40 Uhr auf und gegen 20:20 Uhr unter. Nutzen Sie die frühen Stunden, dann ist die Luft noch frisch.'],
      ['So planen Sie einen Junitag', [`Von 7:30 bis 11 Uhr: Ruinen, Wasserfälle oder ${L.altstadt}. In ${L.aspendos} sind Sie dann vor den Reisebussen.`, `Von 11 bis 16:30 Uhr: Strand, Pool oder kaltes Flusswasser im ${L.koprulu}.`, `Ab 17 Uhr: Aussichtspunkte, ein Spaziergang im ${L.park}, Abendessen am Hafen.`]],
      ['Preise und Andrang', 'Anfang Juni ist es noch deutlich ruhiger als im Juli und August. In der Türkei beginnen die Sommerferien im Juni. Danach wird es an der Küste von Woche zu Woche voller.']
    ],
    pack: 'Leichte, weite Kleidung, Hut, Sonnenbrille, Sonnencreme mit LSF 50, eine Trinkflasche zum Nachfüllen, Badesachen und Badeschuhe. Etwas Dünnes zum Überziehen nur für klimatisierte Busse.',
    faq: [['Wie warm ist es in Antalya im Juni?', 'Im Schnitt 30,8 °C am Tag und 19,7 °C in der Nacht. Anfang Juni ist es kühler, Ende Juni sind 32 bis 34 °C normal.'], ['Wie warm ist das Meer im Juni?', 'Rund 24 °C im Monatsmittel, Ende Juni noch etwas mehr.'], ['Regnet es in Antalya im Juni?', 'Fast nie. Im ganzen Monat fallen im Schnitt nur 11 mm.']]
  },
  {
    name: 'Juli', photo: 'kaputas-beach', alt: 'Kaputaş-Strand an der Küstenstraße bei Kalkan', max: '45,0', min: '14,8', sun: ['05:50', '20:16'],
    lead: '<strong>Der Juli ist der heißeste Monat in Antalya.</strong> Im Schnitt sind es 34,2 °C am Tag und 23 °C in der Nacht, die Sonne scheint fast 12 Stunden am Tag, und Regen fällt praktisch nie. Das Meer ist mit 27 °C sehr warm. Für den Strand ist das ideal, für Ruinen am Mittag nicht.',
    parts: [
      ['Wie fühlen sich 34 °C an?', 'An den meisten Tagen kommt vor dem Mittag eine Brise vom Meer auf, im Schatten ist es dann gut auszuhalten. Bleibt sie aus, zeigt das Thermometer auch einmal über 40 °C. Der Rekord der Stadt, 45,0 °C, stammt aus einem Juli. Unterschätzt werden die Nächte: Bei 23 °C und hoher Luftfeuchtigkeit schläft man ohne Klimaanlage schlecht.'],
      ['Wie warm ist das Meer im Juli?', 'Im Mittel 26,7 °C. Das Wasser erfrischt, ist aber nie kalt. Am frühen Morgen ist das Meer am ruhigsten, und an beliebten Stränden wie Kaputaş finden Sie vor 9:30 Uhr noch Platz.'],
      ['Ist es überall an der Küste so heiß?', 'Direkt am Wasser ist es etwas kühler. In Alanya liegen die Höchstwerte im Juli rund zwei Grad unter denen von Antalya. Dafür kühlt es dort nachts kaum ab, im Schnitt nur auf 25,4 °C.'],
      ['So planen Sie einen Julitag', [`Vor 10:30 Uhr: alles aus Stein, zum Beispiel ${L.aspendos}, ${L.perge} oder ${L.side}. Schatten gibt es dort kaum.`, 'Von 10:30 bis 17 Uhr: Meer, Pool, Schatten, Mittagsschlaf.', `Ab 17:30 Uhr: ${L.altstadt}, Hafen und Abendessen. Die Sonne geht gegen 20:15 Uhr unter.`]],
      ['Hier ist es kühler', [`Auf dem Tahtalı: Die ${L.tahtali} bringt Sie in wenigen Minuten auf 2.365 m.`, `Im ${L.koprulu}: Das Flusswasser ist den ganzen Tag kalt.`, `An den ${L.dueden}: schattige Wege und feine Gischt.`, 'In der Dim-Höhle bei Alanya: das ganze Jahr rund 18 °C.']],
      ['Gut durch die Hitze', 'Trinken Sie, bevor Sie Durst haben, tragen Sie einen Hut, und halten Sie kleine Kinder und ältere Menschen aus der Mittagssonne. Kopfschmerzen, Schwindel oder Verwirrtheit nach Zeit in der Hitze sind Warnzeichen: in den Schatten gehen, mit Wasser kühlen und den Notruf 112 wählen, wenn es nicht schnell besser wird.']
    ],
    pack: 'Weite Kleidung aus Baumwolle oder Leinen, ein breiter Hut, Sonnenbrille, LSF 50, Badesachen, Badeschuhe und eine Trinkflasche. Eine Jacke brauchen Sie nur auf dem Berg.',
    faq: [['Wie heiß wird es in Antalya im Juli?', 'Im Schnitt 34,2 °C am Tag. Einzelne Tage mit 40 °C und mehr kommen vor.'], ['Ist es im Juli nachts angenehm?', 'Es bleibt warm, im Schnitt 23 °C. Achten Sie bei der Buchung auf eine Klimaanlage im Zimmer.'], ['Regnet es im Juli in Antalya?', 'So gut wie nie. Im Mittel fallen im ganzen Monat 5 mm.']]
  },
  {
    name: 'August', photo: 'alanya-kleopatra', alt: 'Kleopatra-Strand in Alanya', max: '44,6', min: '13,6', sun: ['06:14', '19:49'],
    lead: '<strong>Im August ist das Meer bei Antalya am wärmsten, und die Luft ist genauso heiß wie im Juli.</strong> Im Schnitt sind es 34,1 °C am Tag, 23 °C in der Nacht und 28 °C im Wasser. Regen gibt es fast nie. Es ist auch der vollste Monat an der Küste.',
    parts: [
      ['Hitze am Tag und in der Nacht', 'Auf dem Thermometer ist der August kaum anders als der Juli. Er fühlt sich aber schwüler an, weil das Meer nun warm ist und die Brise weniger kühlt. Die Tage werden schon kürzer: Am 1. August geht die Sonne um 20:04 Uhr unter, am 1. September um 19:26 Uhr.'],
      ['Das wärmste Meer des Jahres', `Im Mittel hat das Wasser 28,1 °C, Sie können zu jeder Tageszeit schwimmen, auch nach dem Abendessen. Wem das zu warm ist, der fährt an einen Fluss, zum Beispiel in den ${L.koprulu}.`],
      ['So genießen Sie den August', ['Früh ins Wasser: Vor 9 Uhr sind die Strände ruhig und halb leer.', `Pro Tag nur eine Sehenswürdigkeit, und die gleich morgens. Wer Schatten sucht, geht lieber nach ${L.olympos} als nach Perge.`, `Die Abende nutzen: spät essen und danach auf den Klippen im ${L.park} spazieren. Das machen die Einheimischen auch so.`, 'Badelatschen bis zum Wasser tragen. Sand und Steine werden so heiß, dass es weh tut.']],
      ['Andrang und Preise', 'Im August treffen die Schulferien in Europa auf die Urlaubszeit in der Türkei. Buchen Sie Transfer, Mietwagen und Restaurants früh, und planen Sie auf den Straßen nach Kemer und Alanya mehr Zeit ein. Der 30. August ist Feiertag und 2027 ein Montag, das Wochenende davor wird besonders voll.'],
      ['Wo ist der August am angenehmsten?', 'In <a href="/de/wetter-alanya/">Alanya</a> sind die Tage mit 33,4 °C etwas weniger heiß als in <a href="/de/wetter-side/">Side</a> mit 34,8 °C, die Nächte aber wärmer. Richtig kühl ist es nur in den Bergdörfern im Taurus.']
    ],
    pack: 'So wenig wie möglich: leichte Kleidung, zwei Badesachen zum Wechseln, Hut, Sonnencreme und etwas, das Schultern und Knie bedeckt, für Moscheen.',
    faq: [['Wie warm ist es in Antalya im August?', 'Im Schnitt 34,1 °C am Tag und 22,9 °C in der Nacht.'], ['Wie warm ist das Meer im August?', 'Rund 28 °C, wärmer wird es im ganzen Jahr nicht.'], ['Ist der August zu heiß für Antalya?', 'Für einen Strandurlaub nicht. Wenn Sie viel besichtigen wollen, sind Mai, Ende September und Oktober angenehmer.']]
  },
  {
    name: 'September', photo: 'commons-cable-car-antalya', alt: 'Seilbahn über Antalya mit Blick auf das Meer', max: '42,5', min: '10,3', sun: ['06:39', '19:05'],
    lead: '<strong>Der September ist Sommer ohne die größte Hitze.</strong> Tagsüber sind es im Schnitt 31,2 °C, nachts knapp 20 °C, und das Meer ist mit 27 °C wärmer als im Juli. Es regnet kaum, die Sonne scheint fast 10 Stunden am Tag, und die Strände werden von Woche zu Woche leerer.',
    parts: [
      ['Der Monat in drei Teilen', ['1. bis 10. September: noch Hochsommer. Planen Sie wie im August, mit Ausflügen früh und spät.', '11. bis 20. September: Die Höchstwerte gehen auf rund 31 °C zurück, abends sitzt man gut draußen.', '21. bis 30. September: für viele die schönste Woche des Jahres. Nachmittags um 29 °C, sehr warmes Wasser und niedrigere Hotelpreise.']],
      ['Baden im September', 'Das Meer hat im Mittel 27,0 °C, nur ein Grad weniger als im August. Es bleibt warm, wenn die Luft schon abkühlt. Schwimmen geht deshalb auch vor dem Frühstück und nach Sonnenuntergang.'],
      ['Regen und Licht', 'Im Schnitt regnet es an zwei Tagen, zusammen etwa 17 mm. Ein Gewitter kann heftig sein, dauert aber selten länger als einen Nachmittag. Spürbarer ist das Licht: Die Sonne geht am Monatsanfang um 19:26 Uhr unter, am Ende um 18:41 Uhr.'],
      ['Was Sie im September unternehmen können', [`Strand und Besichtigungen verbinden: Ab der Monatsmitte ist ein Vormittag in ${L.perge}, ${L.aspendos} oder ${L.side} wieder angenehm.`, 'Oper im römischen Theater: Das Festival in Aspendos lief 2026 vom 12. bis 26. September. Das Programm für 2027 steht noch nicht fest, wir tragen es im <a href="/events/" hreflang="en">Veranstaltungskalender</a> (Englisch) nach.', 'Die Küstenstraße über Kaş und Kalkan fahren. Sie ist ruhiger als im August.', `Im ${L.koprulu} raften. Das Wasser ist niedriger und wärmer als im Frühling, das passt für Familien.`]]
    ],
    pack: 'Sommerkleidung, Badesachen, Sonnencreme, Hut und etwas Leichtes für die Abende Ende September. Der Regenschirm kann zu Hause bleiben.',
    faq: [['Wie warm ist es in Antalya im September?', 'Im Schnitt 31,2 °C am Tag und 19,6 °C in der Nacht. Ende September sind es nachmittags um die 29 °C.'], ['Wie warm ist das Wasser im September?', 'Rund 27 °C, fast so warm wie im August.'], ['Ist der September die beste Reisezeit für Antalya?', 'Für einen Badeurlaub gehört er mit dem Juni zu den besten Monaten. Ab der zweiten Hälfte passen auch Ausflüge gut.']]
  },
  {
    name: 'Oktober', photo: 'commons-kemer-beach-antalya', alt: 'Strand von Kemer im Herbst', max: '41,2', min: '4,9', sun: ['07:05', '18:21'],
    lead: '<strong>Der Oktober ist der vielseitigste Monat in Antalya.</strong> Im Schnitt sind es 26,6 °C am Tag, abends rund 15 °C, und das Meer hat noch 25 °C, mehr als im Juni. An etwa 5 Tagen regnet es, meist gegen Ende des Monats. Morgens schwimmen, nachmittags Ruinen ansehen: Das geht jetzt am besten.',
    parts: [
      ['Erste oder zweite Oktoberhälfte?', 'Für einen Badeurlaub nehmen Sie die ersten zwei Wochen. Dann sind 28 bis 29 °C am Nachmittag normal, das Meer ist fast so warm wie im September, und Regen ist unwahrscheinlich. Für Ausflüge und Wanderungen passt die zweite Hälfte: Es ist kühler, ruhiger und günstiger, dafür kann ein stürmischer Tag dabei sein.'],
      ['Kann man im Oktober in Antalya baden?', 'Ja, ohne Probleme. Das Meer hat im Mittel 24,6 °C, im Juni sind es 23,9 °C. Nur die Luft ist kühler: Wenn Sie um 17:30 Uhr aus dem Wasser kommen, steht die Sonne schon tief. Nehmen Sie etwas Trockenes zum Überziehen mit. Ende Oktober schließen manche Strandbars und Liegenverleihe. Fragen Sie mit Kindern nach einem beheizten Pool, denn Pools kühlen schneller ab als das Meer.'],
      ['Regen im Oktober', 'Rund 71 mm fallen an 5 Tagen. Mehr als 25 Tage bleiben also im Schnitt trocken. Herbstgewitter können kräftig sein, am nächsten Morgen ist der Himmel oft wieder klar.'],
      ['Was Sie im Oktober unternehmen können', [`Die großen Ruinen: ${L.perge} und ${L.aspendos} an einem Tag, ${L.side} zum Sonnenuntergang. Viele Stätten haben bis zum 31. Oktober lange Sommerzeiten.`, 'Wandern: Der Lykische Weg und die Schluchten haben wieder Saison.', `Eine Bootstour, am besten in der ersten Monatshälfte, oder ein Tag bei ${L.olympos}.`, 'Golf: In Belek beginnt die Herbstsaison.']],
      ['Herbstferien in Antalya', 'In vielen Bundesländern liegen die Herbstferien im Oktober. Das Wetter passt dafür gut. Buchen Sie Flug und Hotel für die Ferienwochen früh. Am letzten Sonntag im Oktober wird in Deutschland die Uhr umgestellt, in der Türkei nicht. Ab dann ist es in Antalya zwei statt eine Stunde später.']
    ],
    pack: 'Sommerkleidung, Badesachen, eine lange Hose, eine leichte Jacke oder ein Pullover, eine dünne Regenjacke und feste Schuhe für die Ruinen.',
    faq: [['Wie warm ist es in Antalya im Oktober?', 'Im Schnitt 26,6 °C am Tag und 15,4 °C in der Nacht. Anfang Oktober sind es oft 29 °C, Ende des Monats eher 24 °C.'], ['Wie warm ist das Meer im Oktober?', 'Rund 25 °C, damit ist es wärmer als im Juni.'], ['Regnet es im Oktober viel?', 'Nein. Im Schnitt an 5 Tagen, meist in der zweiten Monatshälfte.']]
  },
  {
    name: 'November', photo: 'commons-tr-al-antalya-konyaalt-beach-88', alt: 'Konyaaltı-Strand mit den Bergen im Hintergrund', max: '33,0', min: '0,0', sun: ['07:35', '17:48'],
    lead: '<strong>Im November wechselt Antalya vom Spätsommer in den Winter, meist um die Monatsmitte.</strong> Im Schnitt sind es 21,4 °C am Tag und 11 °C in der Nacht, mit 6 Sonnenstunden und Regen an rund 7 Tagen. Das Meer hat noch 21 °C. In der ersten Woche ist oft noch ein Strandtag drin.',
    parts: [
      ['Anfang oder Ende November?', 'In den ersten zehn Tagen sind nachmittags 23 bis 25 °C häufig, und man isst mittags im T-Shirt draußen. In den letzten zehn Tagen sind 18 bis 19 °C üblich, und die Abende fühlen sich nach Herbst an. Wenn Sie wählen können, reisen Sie früh im Monat.'],
      ['Regen im November', 'Rund 128 mm fallen, fast doppelt so viel wie im Oktober. Der Regen kommt in Fronten von ein bis zwei Tagen, oft mit Wind und Gewitter. Danach klart es auf. Schauen Sie ein paar Tage vorher auf die Vorhersage, und legen Sie die Ruinen auf die trockenen Tage.'],
      ['Kann man im November noch baden?', `Ja, vor allem in der ersten Hälfte. Mit 21,4 °C ist das Meer sogar etwas wärmer als im Mai. Am ${L.konya} gibt es dann aber kaum noch Liegen und Bars. Nehmen Sie Handtuch und Sonnenschutz selbst mit.`],
      ['Was Sie im November unternehmen können', [`${L.altstadt}, ${L.perge} und ${L.aspendos} ohne Reisebusse sehen.`, 'Golf spielen: In Belek ist Hauptsaison, die Plätze sind grün.', 'Konzerte und Theater besuchen. Das Klavierfestival begann 2026 am 27. November.', 'Zwischen den Schauern wandern. Planen Sie das Ende bis 16:30 Uhr, kurz nach 18 Uhr ist es dunkel.']],
      ['Welche Hotels haben offen?', 'Viele Strandhotels schließen im Lauf des Monats. Stadthotels, Golfhotels und einige große All-inclusive-Anlagen in Belek, Lara und Kemer bleiben offen. Fragen Sie vor der Buchung, welche Pools beheizt sind.']
    ],
    pack: 'T-Shirts und Pullover, eine richtige Regenjacke, lange Hosen, geschlossene Schuhe mit Profil, eine warme Jacke für den Abend und Badesachen.',
    faq: [['Wie warm ist es in Antalya im November?', 'Im Schnitt 21,4 °C am Tag und 10,9 °C in der Nacht. Anfang November ist es deutlich wärmer als am Ende.'], ['Wie warm ist das Meer im November?', 'Rund 21 °C, ähnlich wie Ende Mai.'], ['Ist der November eine gute Reisezeit für Antalya?', 'Für Besichtigungen, Golf und eine ruhige Auszeit ja. Für einen Badeurlaub ist nur die erste Woche eine gute Wahl.']]
  },
  {
    name: 'Dezember', photo: 'kaleici-marina', alt: 'Alter Hafen in der Altstadt von Antalya', max: '25,4', min: '−1,9', sun: ['08:03', '17:41'],
    lead: '<strong>Der Dezember ist in Antalya mild, aber der nasseste Monat des Jahres.</strong> Im Schnitt sind es 16,7 °C am Tag und 7,7 °C in der Nacht. Rund 251 mm Regen verteilen sich auf 12 Tage, dazwischen scheint die Sonne. Das Meer ist mit 18,5 °C oft wärmer als die Luft.',
    parts: [
      ['Ist der Dezember zu kalt?', 'Für einen Strandurlaub ja, für eine Städtereise nicht. An sonnigen Tagen kann man mittags draußen sitzen. Nachts sinkt die Temperatur auf 7 bis 8 °C. Kälter als −1,9 °C war es in der Stadt im Dezember noch nie, der wärmste Tag brachte 25,4 °C.'],
      ['Regen im Dezember', 'Es regnet kräftig, aber nicht jeden Tag. Auf eine Front mit Wind und starkem Regen folgen meist mehrere helle Tage. Wer eine Woche bleibt, bekommt meist beides. Halten Sie für nasse Stunden etwas für drinnen bereit, zum Beispiel ein Hamam oder das Aquarium.'],
      ['Kurze Tage', 'Der Dezember hat die kürzesten Tage des Jahres, um den 21. Dezember sind es 9 Stunden und 37 Minuten Licht. Die Sonne geht erst nach 8 Uhr auf und schon gegen 17:40 Uhr unter. Starten Sie Ausflüge deshalb früh.'],
      ['Was Sie im Dezember unternehmen können', [`Durch die ${L.altstadt} bummeln und am alten Hafen Tee trinken.`, `Die ${L.dueden} und den ${L.manavgat} sehen, wenn sie viel Wasser führen.`, `${L.perge} und ${L.aspendos} an einem trockenen Tag besuchen, ohne Hitze und Gedränge.`, 'In einem Hotel mit Spa entspannen. Viele Häuser haben im Winter günstige Angebote.']],
      ['Weihnachten und Silvester', 'Weihnachten ist in der Türkei kein Feiertag, Geschäfte und Museen haben normal geöffnet. Viele große Hotels bieten trotzdem ein Weihnachtsessen an. Silvester wird gefeiert, Hotels verkaufen dafür eigene Galapakete. Der 1. Januar ist ein gesetzlicher Feiertag.']
    ],
    pack: 'Pullover, eine warme und wasserdichte Jacke, lange Hosen, geschlossene Schuhe und etwas Schickeres für Silvester. Badesachen für Hamam und Innenpool.',
    faq: [['Wie warm ist es in Antalya im Dezember?', 'Im Schnitt 16,7 °C am Tag und 7,7 °C in der Nacht.'], ['Kann man im Dezember in Antalya baden?', 'Im Meer nur kurz, es hat rund 18,5 °C. Schwimmen macht jetzt im beheizten Pool mehr Spaß.'], ['Wie ist das Wetter in Antalya an Weihnachten?', 'Mild und wechselhaft. Rechnen Sie mit 15 bis 17 °C am Tag und mit Regen an etwa jedem dritten Tag.']]
  }
];
const nb = t => t.replace(/ /g, '\u00a0');
const num = (x, d = 1) => x.toFixed(d).replace('.', ',').replace(',0', '');
const climate = require('./weatherClimate'), { months: english } = require('./weatherCluster');
const fs = require('node:fs'), path = require('node:path');
// Same row from the resort pages (content/weather/de), so the numbers never differ between pages.
const row = (file, month) => { const m = fs.readFileSync(path.join(__dirname, '..', 'content', 'weather', 'de', file + '.md'), 'utf8').match(new RegExp(`^\\| ${month} \\| ([^|]+) \\| ([^|]+) \\| ([^|]+) \\| ([^|]+) \\|`, 'm')); const [high, low, days, mm] = m.slice(1, 5).map(x => x.trim()); return [nb(`${high.replace(' °C', '')} / ${low}`), nb(`${mm} an`) + ' ' + nb(`${days} ${days === '1' ? 'Tag' : 'Tagen'}`)]; };
module.exports = months.map((m, i) => {
  const c = climate[i], slug = `wetter-antalya-${m.slug || m.name.toLowerCase()}`, near = [(i + 11) % 12, i, (i + 1) % 12];
  return {
    ...m, lang: 'de', slug, url: `/de/${slug}/`, translationOf: english[i].href, title: `Wetter in Antalya im ${m.name}`, checked: '2026-12-27',
    seo_title: `Wetter Antalya im ${m.name}: Temperatur, Regen & Meer`,
    seo_description: `Wetter in Antalya im ${m.name}: ${num(c.high)} °C am Tag, ${num(c.low)} °C in der Nacht, ${c.rainDays < 1 ? 'kaum Regen' : `Regen an ${c.rainDays} Tagen`}, Meer ${num(c.sea)} °C. Mit Tipps für Ausflüge und Gepäck.`,
    source_urls: ['https://www.mgm.gov.tr/veridegerlendirme/il-ve-ilceler-istatistik.aspx?m=ANTALYA', 'https://mgm.gov.tr/FILES/resmi-istatistikler/denizSuyu/2025-Akdeniz.pdf', 'https://www.ncei.noaa.gov/products/wmo-climate-normals'],
    glance: [['Tageshöchstwert', `${num(c.high)} °C`], ['Nachttiefstwert', `${num(c.low)} °C`], ['Regentage', c.rainDays < 1 ? 'weniger als 1' : String(c.rainDays)], ['Regenmenge', `${c.rain} mm`], ['Sonnenschein', `${num(c.sun)} Stunden am Tag`], ['Wassertemperatur', `${num(c.sea)} °C`], ['Sonnenauf- und -untergang am 15.', `${m.sun[0]} und ${m.sun[1]} Uhr`], ['Höchster gemessener Wert', `${m.max} °C`], ['Tiefster gemessener Wert', `${m.min} °C`]],
    coast: [['Lara', 'wetter-lara'], ['Kemer', 'wetter-kemer'], ['Belek', 'wetter-belek'], ['Side', 'wetter-side'], ['Alanya', 'wetter-alanya']].map(([name, file]) => ({ name, href: `/de/${file}/`, cells: row(file, m.name) })),
    near: near.map(k => ({ name: months[k].name, here: k === i, url: `/de/wetter-antalya-${months[k].slug || months[k].name.toLowerCase()}/`, cells: [nb(`${num(climate[k].high)} / ${num(climate[k].low)} °C`), climate[k].rainDays < 1 ? nb('unter 1') : String(climate[k].rainDays), nb(`${num(climate[k].sea)} °C`)] }))
  };
});
