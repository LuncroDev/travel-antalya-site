'use strict';
// German texts of the /health/ section (/de/health/). Same facts, numbers and warnings as
// _data/health.js; where German or Austrian readers need a different rule (Krankenkasse,
// T/A 11, Rezepte), the text says so and the source is listed. Icons, photos and the order
// of blocks come from the English page, so every page here needs the same blocks in the same order.
const sources = {
  // Official sources in German that replace or add to the British ones
  aa: ['Auswärtiges Amt: Merkblatt zur medizinischen Versorgung in der Türkei (PDF, Januar 2026)', 'https://www.auswaertiges-amt.de/resource/blob/2755184/a0176e17d5c4db874ce5ad926c3effee/106-tur-data.pdf'],
  adac: ['ADAC: Arztbesuch im Urlaub, gesetzlich versichert', 'https://www.adac.de/der-adac/ueber-uns-se/aktuelles/arztbesuch-urlaub-gesetzlich-versicherte/'],
  austria: ['oesterreich.gv.at: Arztbesuch in der Türkei', 'https://www.oesterreich.gv.at/de/themen/reisen_und_freizeit/3/1/Seite.2960211'],
  austriaLaw: ['Österreich: § 6 ÄsthOpG, Bedenkzeit vor Schönheitsoperationen', 'https://www.jusline.at/gesetz/aesthopg/paragraf/6'],
  vz: ['Verbraucherzentrale: Schönheitsoperationen und Krankenkasse', 'https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/aerztinnen-und-kliniken/schoenheitsoperationen-krankenkassen-uebernehmen-nur-selten-die-kosten-13852'],
  vzZahn: ['Verbraucherzentrale: Zahnersatz im Ausland', 'https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/aerztinnen-und-kliniken/zahnersatz-im-ausland-darauf-sollten-sie-achten-12895'],
  evz: ['Europäisches Verbraucherzentrum: Schönheitsoperation im Ausland', 'https://www.evz.de/reisen-verkehr/gesundheit/kosmetische-behandlungen/checkliste.html'],
  dgaepc: ['DGÄPC: Checkliste für Operationen im Ausland (PDF)', 'https://www.dgaepc.de/wp-content/uploads/2022/09/checkliste-auslands-op-6.pdf'],
  euRx: ['Europäische Union: Rezepte in einem anderen EU-Land', 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/index_de.htm'],
  gbHeat: ['gesund.bund.de: Hitze und Gesundheit', 'https://gesund.bund.de/hitze-und-gesundheit'],
  gbGut: ['gesund.bund.de: Durchfall', 'https://gesund.bund.de/durchfall'],
  gbDvt: ['gesund.bund.de: Tiefe Venenthrombose', 'https://gesund.bund.de/tiefe-venenthrombose-tvt'],
  gbPe: ['gesund.bund.de: Lungenembolie', 'https://gesund.bund.de/lungenembolie'],
  atRabies: ['gesundheit.gv.at: Tollwut', 'https://www.gesundheit.gv.at/krankheiten/immunsystem/infektionskrankheiten-auf-reisen/tollwut.html'],
  line: ['Türkisches Gesundheitsministerium: Patientenhotline in sechs Sprachen (Englisch)', 'https://shgmturizmdb.saglik.gov.tr/EN,69450/0-850-288-38-38-international-patient-assistance-unit-interpreting-and-call-center-continues-service.html'],
  // Same sources as the English page, with German labels
  fcdo: ['Britische Regierung: Gesundheitshinweise zur Türkei (Englisch)'],
  fcdoHospital: ['Britische Regierung: im Krankenhaus im Ausland (Englisch)'],
  abroad: ['NHS, Großbritannien: Schönheitsoperationen im Ausland (Englisch)'],
  checklist: ['NHS: Checkliste für Behandlungen im Ausland (Englisch)'],
  choosing: ['NHS: Wer führt den Eingriff durch? (Englisch)'],
  hair: ['NHS: Haartransplantation (Englisch)'],
  ishrs: ['ISHRS: Fragen zu Haartransplantationen auf dem Schwarzmarkt (Englisch)'],
  ishrsSurgery: ['ISHRS: chirurgische Behandlung von Haarausfall (Englisch)'],
  asps: ['American Society of Plastic Surgeons: Erholung nach Haartransplantation (Englisch)'],
  hairLaw: ['Türkei: Verordnung über Haartransplantationseinheiten (Türkisch)'],
  hairList: ['Gesundheitsdirektion Antalya: zugelassene Haartransplantationszentren (Türkisch)'],
  tourLaw: ['Türkei: Verordnung über internationalen Gesundheitstourismus und die Gesundheit von Touristen (Türkisch)'],
  adLaw: ['Türkei: Verordnung über Werbung und Information im Gesundheitswesen (Türkisch)'],
  lists: ['Türkisches Gesundheitsministerium: zugelassene Einrichtungen (Englisch)'],
  ht: ['HealthTürkiye: zertifizierte Anbieter und Vermittler (Englisch)'],
  private: ['Gesundheitsdirektion Antalya: Privatkrankenhäuser (Türkisch)'],
  foreign: ['Gesundheitsdirektion Antalya: Polikliniken für ausländische Staatsangehörige (Türkisch)'],
  pharmacy: ['Apothekerkammer Antalya: Notdienstapotheken (Türkisch)'],
  usa: ['US-Außenministerium: Länderinformation Türkei (Englisch)'],
  thp: ['TravelHealthPro: Türkei (Englisch)'],
  heat: ['NHS: Hitzeerschöpfung und Hitzschlag (Englisch)'],
  food: ['NHS: Lebensmittelvergiftung (Englisch)'],
  rcs: ['Royal College of Surgeons of England: Operation im Ausland (Englisch)'],
  bapras: ['BAPRAS: Schönheitsoperationen im Ausland (Englisch)'],
  baaps: ['BAAPS: Schönheits-OP-Tourismus (Englisch)'],
  isaps: ['ISAPS: Operation im Ausland planen (Englisch)'],
  nose: ['NHS: Nasenkorrektur (Englisch)'],
  breast: ['NHS: Brustvergrößerung (Englisch)'],
  lipo: ['NHS: Fettabsaugung (Englisch)'],
  tuck: ['NHS: Bauchdeckenstraffung (Englisch)'],
  eyelid: ['NHS: Lidstraffung (Englisch)'],
  face: ['NHS: Facelift (Englisch)'],
  fat: ['NHS: Eigenfetttransfer (Englisch)'],
  filler: ['US-Behörde FDA: Hinweise zu Fillern (Englisch)'],
  ecdc: ['ECDC: Botulismus nach Mageninjektionen, 2023 (Englisch)'],
  cdc: ['US-Behörde CDC, Yellow Book: Medizintourismus (Englisch)'],
  caa: ['Britische Luftfahrtbehörde CAA: Fliegen nach Operationen (Englisch)'],
  dvt: ['NHS: tiefe Venenthrombose (Englisch)'],
  pe: ['NHS: Lungenembolie (Englisch)'],
  crowns: ['Leeds Teaching Hospitals NHS: Kronen und Veneers (Englisch)'],
  implants: ['Cambridge University Hospitals NHS: Zahnimplantate (Englisch)'],
  implantCare: ['Guy’s and St Thomas’ NHS: nach dem Zahnimplantat (Englisch)'],
  gdc: ['UK General Dental Council: Zahnbehandlung im Ausland (Englisch)'],
  ohf: ['Oral Health Foundation: Behandlung im Ausland (Englisch)'],
  bda: ['British Dental Association: Reparaturen nach Behandlung im Ausland (Englisch)'],
  dentalFly: ['British Dental Journal: Fliegen und Zahnbehandlung (Englisch)'],
  laser: ['Royal College of Ophthalmologists: Augenlaser-Behandlung (PDF, Englisch)'],
  lens: ['Royal College of Ophthalmologists: refraktiver Linsentausch (PDF, Englisch)'],
  cataract: ['NHS: Operation des Grauen Stars (Englisch)'],
  aaoSwim: ['American Academy of Ophthalmology: Sport nach Augenoperationen (Englisch)'],
  aaoFly: ['American Academy of Ophthalmology: Fliegen nach Operation des Grauen Stars (Englisch)'],
  aaoLasik: ['American Academy of Ophthalmology: Fliegen nach LASIK (Englisch)'],
  interview: ['Interview mit dem Gesundheitsdirektor von Antalya, Januar 2026 (Türkisch)'],
  aaNews: ['Anadolu Agency: Gesundheitsreisende in der Türkei 2024, nach Angaben von USHAŞ (Türkisch)']
};

const ui = {
  lang: 'de', base: '/de/health/', home: { href: '/de/', label: 'Startseite' }, crumb: 'Gesundheit',
  navAria: 'Gesundheitsratgeber', navHospitals: 'Krankenhäuser & Apotheken',
  faqTitle: 'Häufige Fragen',
  src: { summary: 'Woher die Angaben stammen', before: 'Diese Seiten haben wir am', date: '24. Dezember 2026', verb: ' geöffnet', after: 'Regeln und Empfehlungen ändern sich. Prüfen Sie das Original, bevor Sie entscheiden.' },
  aside: 'Allgemeine Informationen, keine medizinische Beratung. Der Rat Ihrer Ärztin oder Ihres Arztes geht vor. Wir vermitteln keine Behandlungen, nehmen keine Provision und bewerten keine Kliniken.',
  photos: {
    'commons-antalya-cliff-june-15-2022': 'Steilküste bei Lara in Antalya',
    'pexels-doctor-patient-example': ['Begrüßung vor dem Arztgespräch: weißer Kittel, lächelnde Person im Bademantel, heller Raum mit Orchideen', 'Beispielfoto, nicht aus Antalya'],
    'commons-akseki-state-hospital-2': 'Eingang des Staatlichen Krankenhauses Akseki mit dem Schild „Acil Servis“, türkisch für Notaufnahme',
    'commons-antalya-view-from-karaalioglu-park-to-the-sea': 'Blick vom Karaalioğlu-Park in Antalya auf Meer und Berge',
    'pexels-consultation-example': ['Beratung am Tablet in einem weißen Behandlungsraum einer Praxis', 'Beispielfoto, nicht aus Antalya'],
    'pexels-dentist-patient-example': ['Gespräch beim Zahnarzttermin in einer hellen, modernen Praxis', 'Beispielfoto, nicht aus Antalya'],
    'konyaalti-coast': 'Konyaaltı-Strand und das Beydağları-Gebirge in Antalya',
    'konyaalti-cliffs': 'Blick nach Westen auf den Konyaaltı-Strand und das Beydağları-Gebirge',
    'konyaalti-beach': 'Konyaaltı-Strand in Antalya',
    'hadrians-gate': 'Hadrianstor in Antalya',
    'kaleici-marina': 'Hafen von Kaleiçi, Antalya',
    'aspendos-theatre': 'Römisches Theater von Aspendos',
    'commons-antalya-airport-ayt-turkey-feb-2022': 'Flughafen Antalya (AYT)',
    'commons-karaalioglu-park-antalya-turkey-feb-2022-vista': 'Karaalioğlu-Park in Antalya'
  },
  detail: { aria: 'Vor der Buchung', ask: 'Fragen Sie das zuerst', flags: 'Sagen Sie ab, wenn', more: 'Weiter planen', all: 'Alle Gesundheitsthemen' },
  hub: {
    h1: 'Gesundheit in Antalya', sub: 'Krank im Urlaub oder zur Behandlung hier',
    now: { h: 'Brauchen Sie jetzt Hilfe?', html: 'Rufen Sie unter <a href="tel:112"><strong>112</strong></a> einen Rettungswagen. Für alles andere finden Sie hier das nächste Krankenhaus oder die Notdienstapotheke.', btn: 'Krankenhaus finden' },
    treat: { h: 'Für eine Behandlung nach Antalya', sub: 'Was Sie vor der Buchung wissen sollten, einfach erklärt' },
    safe: 'Zwei Seiten, die Sie vor dem Bezahlen lesen sollten',
    how: { h: 'So entstehen diese Seiten', items: [
      ['book', 'Aus medizinischen Quellen', 'Staatliche Gesundheitsportale, Fachgesellschaften, Luftfahrtbehörden und türkisches Recht. Nie Klinikwerbung.'],
      ['users', 'Keine Liste „beste Klinik“', 'Türkische Regeln verbieten es, Patienten zu einer Klinik zu lenken. Und keine Website kann eine Ärztin oder einen Arzt beurteilen.'],
      ['wallet', 'Niemand zahlt für einen Platz', 'Keine Provision, keine bezahlten Einträge. Wir sammeln Ihre Daten nicht und geben nichts weiter.'],
      ['calendar', 'Mit Datum', 'Jede Seite nennt den Tag der Prüfung und verlinkt, woher die Angaben stammen.']
    ] },
    more: { h: 'Mehr auf Deutsch', items: [
      { href: '/de/things-to-do/', photo: 'aspendos-theatre', t: 'Sehenswürdigkeiten', x: 'Altstadt, Wasserfälle und antike Städte.' },
      { href: '/de/wetter-antalya/', photo: 'konyaalti-beach', t: 'Wetter in Antalya', x: 'Temperaturen und Meer, Monat für Monat.' },
      { href: '/de/', photo: 'kaleici-marina', t: 'Antalya Reiseführer', x: 'Alle deutschen Seiten auf einen Blick.' }
    ] }
  },
  finder: {
    h1: 'Krank oder verletzt in Antalya?', sub: 'Wen Sie anrufen, wohin Sie gehen, was es kostet', nowAria: 'Was jetzt zu tun ist',
    e: { kick: 'Notfall', text: 'Rettungswagen, Polizei und Feuerwehr. Kostenlos, Tag und Nacht.' },
    not: { h: 'Kein Notfall', html: 'Fragen Sie im Hotel nach einem Arzt oder wählen Sie unten ein Krankenhaus und rufen Sie vorher an. Melden Sie sich möglichst zuerst bei Ihrer Versicherung.', btn: 'Krankenhaus finden' },
    pharm: { h: 'Nur eine Apotheke nötig', html: 'Achten Sie auf das Wort <strong>Eczane</strong>. Außerhalb der Öffnungszeiten wechseln sich die Apotheken im Notdienst ab.', btn: 'Notdienst heute' },
    h2: 'Krankenhaus in Ihrer Nähe', formAria: 'Krankenhäuser filtern', base: 'Ich wohne in', any: 'Egal wo', show: 'Anzeigen',
    kinds: [['', 'Alle'], ['private', 'Privat'], ['public', 'Staatlich'], ['clinic', 'Poliklinik für Ausländer']],
    need: 'Mit', e24: '24-Stunden-Notaufnahme', intl: 'Betreuung für ausländische Patienten',
    count: 'Einträge, alphabetisch sortiert', map: 'Karte', website: 'Website', entry: 'Amtlicher Eintrag', more: 'Alle anzeigen', mapAria: 'Krankenhäuser auf der Karte',
    small: 'Die Namen stammen von der <a href="{links.private}" target="_blank" rel="noopener">Gesundheitsdirektion Antalya</a>, die Einzelheiten von den Websites der Krankenhäuser, geprüft am 24. Dezember 2026. „24-Stunden-Notaufnahme“ heißt: Das Krankenhaus gibt es selbst so an. Andere haben vielleicht auch eine, rufen Sie also an. Dies ist eine Liste, keine Empfehlung, und niemand kann sich einen Platz kaufen. Einige Orte haben keine Markierung, weil wir die genaue Lage nicht bestätigen konnten.',
    js: {
      places: { one: '{n} Eintrag', other: '{n} Einträge' }, near: ', die nächsten zu {base} zuerst', az: ', alphabetisch sortiert', none: 'Nichts erfüllt alle Wünsche. Nehmen Sie einen Filter heraus.',
      all: 'Alle {n} anzeigen', close: 'Ganz in der Nähe', drive: 'Etwa {time} mit dem Auto', h: 'Std.', min: 'Min.', e24: '24-Stunden-Notaufnahme',
      area: 'Die Markierung zeigt nur die Gegend. Für den Eingang gilt die Adresse.', group: '{n} Orte hier. Zum Vergrößern antippen.',
      failed: 'Die Karte lässt sich auf diesem Gerät nicht laden. Alle Einträge stehen in der Liste.',
      map: { 'NavigationControl.ZoomIn': 'Vergrößern', 'NavigationControl.ZoomOut': 'Verkleinern', 'NavigationControl.ResetBearing': 'Nach Norden ausrichten', 'Popup.Close': 'Schließen', 'AttributionControl.ToggleAttribution': 'Kartenquellen anzeigen', 'Map.Title': 'Karte', 'CooperativeGesturesHandler.WindowsHelpText': 'Strg gedrückt halten und scrollen, um die Karte zu zoomen', 'CooperativeGesturesHandler.MacHelpText': '⌘ gedrückt halten und scrollen, um die Karte zu zoomen', 'CooperativeGesturesHandler.MobileHelpText': 'Karte mit zwei Fingern verschieben' }
    },
    pay: { h: 'Was es kostet und wer zahlt', items: [
      ['heart', 'Notfälle zuerst', 'Nach türkischem Recht müssen Sie <a href="{links.tourLaw}" target="_blank" rel="noopener">ohne Verzögerung behandelt</a> werden. Die Rechnung kommt erst, wenn Sie versorgt sind.'],
      ['wallet', 'EHIC gilt nicht, T/A 11 im Notfall', 'Die Europäische Krankenversicherungskarte gilt hier nicht. Gesetzlich Versicherte aus Deutschland holen sich vor der Reise bei der Krankenkasse die <a href="{links.aa}" target="_blank" rel="noopener">Bescheinigung T/A 11</a>. Sie gilt nur für akute Notfälle. Sonst zahlen Gäste auch in staatlichen Kliniken.'],
      ['car', 'Bei einem Verkehrsunfall verletzt?', 'Nach denselben Regeln darf man diese Behandlung nicht Ihnen persönlich in Rechnung stellen, egal welche Staatsangehörigkeit Sie haben. Ihrer Reiseversicherung schon. Lassen Sie den Unfall <a href="{links.aa}" target="_blank" rel="noopener">von der Polizei aufnehmen</a>.'],
      ['book', 'Papiere aufheben', 'Lassen Sie sich eine aufgeschlüsselte Rechnung und einen Bericht geben. Geben Sie Ihren Reisepass nicht als Pfand ab.']
    ] },
    usual: { h: 'Die üblichen Urlaubsprobleme', items: [
      ['Zu viel Sonne', 'Schwindel, Übelkeit, Schwitzen, Muskelkrämpfe: in den Schatten, trinken und die Haut kühlen. <strong><a href="{links.heat}" target="_blank" rel="noopener">Nach 30 Minuten nicht besser</a></strong>, verwirrt, ohnmächtig, Krampfanfall oder heiß mit trockener Haut? Das ist ein <a href="{links.gbHeat}" target="_blank" rel="noopener">Hitzschlag</a>. Rufen Sie die 112.'],
      ['Magen und Darm', 'Ruhe und kleine Schlucke. Gehen Sie zum Arzt, wenn Blut dabei ist, Sie nichts bei sich behalten, das Erbrechen länger als zwei Tage dauert oder der <a href="{links.gbGut}" target="_blank" rel="noopener">Durchfall nach 48 Stunden</a> nicht besser wird. Bei Babys und älteren Menschen früher. Bei blutigem Erbrechen: Rufen Sie die 112.'],
      ['Biss oder Kratzer', '<a href="{links.thp}" target="_blank" rel="noopener">In der Türkei gibt es Tollwut</a>. Waschen Sie jeden Tierbiss, jeden Kratzer und jede Stelle, an der ein Tier verletzte Haut geleckt hat, sofort <a href="{links.atRabies}" target="_blank" rel="noopener">mindestens 15 Minuten</a> mit Wasser und Seife. Gehen Sie danach sofort zum Arzt, auch wenn es harmlos aussieht.']
    ] },
    say: { h: 'Zum Vorzeigen auf dem Handy', items: [['Ich brauche einen Arzt', 'Doktora ihtiyacım var'], ['Bitte rufen Sie einen Rettungswagen', 'Lütfen ambulans çağırın'], ['Hier tut es weh', 'Burası ağrıyor'], ['Ich bin allergisch gegen Penicillin', 'Penisiline alerjim var'], ['Wo ist die nächste Apotheke?', 'En yakın eczane nerede?'], ['Notaufnahme', 'Acil servis']] },
    end: 'Zur Behandlung hier?'
  }
};

const texts = a => ({
  pages: {
    'hair-transplant': {
      nav: 'Haartransplantation', title: 'Haartransplantation in Antalya', h1: 'Haartrans&shy;plantation in Antalya', sub: 'Was erlaubt ist, wie es heilt, was Sie fragen sollten',
      seo_title: 'Haartransplantation Antalya: Regeln & Heilung',
      seo_description: 'Haartransplantation in Antalya geplant? Wer sie durchführen darf, Heilung Woche für Woche, Sonne und Meer und die Fragen vor dem Bezahlen.',
      card: 'Wer sie durchführen darf und wie die ersten zwei Wochen verlaufen.',
      lead: 'Eine Haartransplantation versetzt Haare, die Sie schon haben, meist vom Hinterkopf an lichte Stellen. Neue Haare schafft sie nicht, und rückgängig machen lässt sie sich auch nicht.',
      glance: [['1 Tag', 'in der Klinik, meistens. Große Flächen können zwei oder mehr Tage brauchen'], ['2 Wochen', 'bis die Grafts fest sitzen'], ['4 Monate', 'bis neues Haar meist sichtbar wird'], ['10–18 Monate', 'bis zum vollen Ergebnis']],
      blocks: [
        { h: 'Passt das zu Ihnen?', html: `<p>Sie eignet sich bei dauerhaftem, erblich bedingtem Haarausfall. Bei fleckigem Haarausfall wie dem kreisrunden Haarausfall (Alopecia areata) eignet sie sich meist nicht. Lassen Sie die Ursache deshalb zuerst zu Hause klären. Die Haare rund um die transplantierte Stelle können weiter ausdünnen, darum kommen manche ein zweites Mal.</p><p>Zwei Begriffe werden Ihnen begegnen. Bei der <strong>FUE</strong> werden Follikel einzeln entnommen, es bleiben viele winzige Narben. Bei der <strong>FUT</strong> wird ein Hautstreifen entnommen, es bleibt eine dünne Linie. „Ganz ohne Narben“ stimmt bei keiner von beiden. „Saphir“ und „Nano“ sind laut dem Fachverband ISHRS ${a('ishrsSurgery', 'Werbewörter')}, keine eigenen Methoden.</p>` },
        { h: 'Wer sie in der Türkei durchführen darf', intro: `Die landesweite ${a('hairLaw', 'Verordnung zur Haartransplantation')} ist hier eindeutig und hilft Ihnen, Probleme zu erkennen.`, items: [
          { t: 'In einer zugelassenen Einrichtung', x: 'Nur in einer genehmigten Einheit eines Krankenhauses, medizinischen Zentrums oder einer Poliklinik. Hotelzimmer, Salon oder Wohnung sind nicht erlaubt.' },
          { t: 'Ein Arzt öffnet die Kanäle', x: 'Die feinen Schnitte für die Grafts muss ein zertifizierter Arzt, ein plastischer Chirurg oder ein Hautarzt setzen.' },
          { t: 'Zertifizierte Assistenz', x: 'Sie darf Follikel entnehmen und einsetzen, aber nur unter Aufsicht dieses Arztes. Ab dem 1. Januar 2027 darf niemand mehr ohne Zertifikat mitarbeiten.' },
          { t: 'Ein Patient pro Raum', x: 'Werden zwei Menschen nebeneinander in einem Raum behandelt, verstößt das gegen die Regeln.' }
        ] },
        { h: 'So verläuft die Heilung meistens', intro: `Nach den ${a('hair', 'Hinweisen des britischen Gesundheitsdienstes NHS')}. Die schriftlichen Anweisungen Ihrer Klinik gehen vor.`, items: [
          ['Tag 2 bis 5', 'Der Verband kommt ab. Grafts nicht berühren.'], ['Um Tag 6', 'Vorsichtiges Waschen von Hand ist meist wieder möglich.'], ['Tag 10 bis 14', 'Die Fäden werden gezogen, falls sie sich nicht selbst auflösen.'], ['Woche 1 bis 2', 'Planen Sie arbeitsfrei ein. Die Grafts sitzen noch locker.'], ['Nach 3 Wochen', `Anstrengender Sport ist ${a('asps', 'frühestens nach drei Wochen')} wieder möglich, bei Schmerzen später.`], ['Wochen danach', 'Das neue Haar fällt oft erst einmal aus. Das ist normal. Es wächst nach.']
        ] },
        { title: 'Kein Strandurlaub', html: '<p>Der NHS rät nach jeder Operation: kein Sonnenbad, kein Schwimmen, kein Alkohol, bis alles verheilt ist. Sehen Sie sich Antalya also <em>vor</em> dem Eingriff an und planen Sie danach ruhige Tage im Schatten.</p>', href: '/de/health/flying-home/', link: 'Rückflug und Erholung' },
        { h: 'Was schiefgehen kann', html: `<p>Die meisten haben eine gespannte, schmerzende, geschwollene Kopfhaut und etwas Schorf. Seltener, aber möglich sind Blutungen, Infektionen, eine Reaktion auf die Betäubung, Grafts, die nicht anwachsen, und sichtbare Narben. Bei ungeschultem Personal warnt die ISHRS vor ${a('ishrs', 'weit Schlimmerem')}: einem kahl entnommenen Spenderbereich, abgestorbener Haut und einer Überdosis des örtlichen Betäubungsmittels.</p><p><strong>Ohnmacht, Krampfanfall, unregelmäßiger Herzschlag, Atemnot oder starke Blutung: Rufen Sie die 112.</strong></p>` }
      ],
      ask: ['Welcher Arzt öffnet die Kanäle, und bleibt er den ganzen Tag im Haus?', 'Ist die Assistenz zertifiziert? Kann ich die Genehmigung der Einheit sehen?', 'Wie viele Patienten hat dieser Arzt heute?', 'Wie viele Grafts gibt mein Spenderbereich wirklich her?', 'Wen rufe ich um 2 Uhr nachts an, und wer betreut mich zu Hause?'],
      flags: ['Sie nur mit einem Verkäufer auf WhatsApp sprechen', 'ein Preis für „maximale Grafts“ genannt wird', 'der Arzt nur kurz Hallo sagt', 'es einen großen Rabatt gibt, wenn Sie heute zahlen', 'niemand über Risiken spricht'],
      faq: [
        ['Wann kann ich nach einer Haartransplantation nach Hause fliegen?', 'Wir haben dazu keine offizielle Zahl gefunden, weder beim NHS noch bei Luftfahrtbehörden oder dem Fachverband. Darum nennen wir keine. Fragen Sie Ihren Chirurgen und planen Sie genug Zeit ein, damit der Verband abgenommen und die erste Wäsche mit Hilfe der Klinik gemacht werden kann.'],
        ['Wann darf ich wieder im Meer oder Pool schwimmen?', 'Eine Zahl speziell für Haartransplantationen gibt es aus keiner Quelle, der wir vertrauen. Allgemein gilt nach Operationen: nicht ins Wasser und nicht in die Sonne, bis alles verheilt ist. Lassen Sie sich ein Datum schriftlich geben.'],
        ['Wo finde ich die offizielle Liste zugelassener Zentren?', `Die Gesundheitsdirektion Antalya ${a('hairList', 'verlinkt die Liste des Ministeriums')} mit den zugelassenen Haartransplantationszentren. Sie ist auf Türkisch. Suchen Sie nach dem genauen Namen in der Zulassung, nicht nach dem Markennamen.`],
        ['Warum empfehlen Sie keine Klinik und nennen keine Preise?', 'Weil türkische Regeln es verbieten, Patienten zu einer bestimmten Klinik zu lenken, und weil wir einen Chirurgen nicht anhand einer Website beurteilen können. Wir nehmen kein Geld von Kliniken.']
      ],
      src: ['hair', 'hairLaw', 'hairList', 'ishrs', 'ishrsSurgery', 'asps', 'abroad']
    },
    'cosmetic-surgery': {
      nav: 'Schönheitsoperation', title: 'Schönheitsoperationen in Antalya', h1: 'Schönheits&shy;operationen in Antalya', sub: 'Nase, Brust, Bauch, Gesicht, Botox und Filler, ohne Verkaufssprüche',
      seo_title: 'Schönheits-OP in Antalya: Was vorher wichtig ist',
      seo_description: 'Nasen-OP, Brust-OP, Bauchdeckenstraffung, BBL, Botox und Filler in Antalya: echte Ausfallzeiten, Rückflug, Risiken und wer Folgekosten zahlt.',
      card: 'Echte Ausfallzeiten, die Risiken und wann Sie fliegen können.',
      lead: 'Viele fliegen für Operationen in die Türkei, weil es oft schneller geht und weniger kostet als zu Hause. Es bleibt eine Operation. Denken Sie über die Heilung genauso gründlich nach wie über den Preis.',
      glance: [['1–2 Wochen', 'arbeitsfrei nach Nasen-OP oder Brustimplantaten'], ['4–6 Wochen', 'arbeitsfrei nach einer Bauchdeckenstraffung'], ['5–10 Tage', 'mindestens bis zum Flug, bei manchen Operationen länger'], ['Bis 6 Monate', 'bis die Schwellung nach einer Nasen-OP ganz abgeklungen ist']],
      blocks: [
        { h: 'Wie viel Zeit Sie wirklich brauchen', intro: `Ausfallzeiten vom britischen NHS, dazu seine ${a('abroad', 'Hinweise zum Flug nach einer Operation im Ausland')}. Wo Quellen abweichen, zeigen wir die längere Zeit.`, head: ['Operation', 'Arbeitsfrei', 'Sport und Schwimmen', 'Vor dem Flug'], rows: [
          [a('nose', 'Nasenkorrektur'), 'Bis zu 2 Wochen', 'Schwimmen ab etwa 3 Wochen, anstrengender Sport nach 4 bis 6', '7 bis 10 Tage'],
          [a('breast', 'Brustimplantate'), '1 bis 2 Wochen', 'Mindestens einen Monat nicht schwer heben und kein anstrengender Sport', '5 bis 7 Tage'],
          [a('lipo', 'Fettabsaugung'), 'Je nach Körperstelle', 'Anfangs nur leicht, anstrengender Sport nach 10 bis 12 Wochen', '5 bis 7 Tage'],
          [a('tuck', 'Bauchdeckenstraffung'), '4 bis 6 Wochen', '4 bis 6 Wochen gar nicht', 'Mindestens 10 Tage'],
          [a('eyelid', 'Lidstraffung'), 'Etwa 2 Wochen', 'Einige Tage kein Schwimmen und kein anstrengender Sport', '7 bis 10 Tage'],
          [a('face', 'Facelift'), '2 bis 4 Wochen', 'Mindestens 2 Wochen kein anstrengender Sport', '7 bis 10 Tage']
        ], note: `Für die Bauchdeckenstraffung nennt der NHS 7 bis 10 Tage. Die ${a('caa', 'britische Luftfahrtbehörde')} und die ${a('cdc', 'US-Behörde CDC')} nennen nach Bauchoperationen 10, darum verwenden wir diese Zahl. Das sind Mindestzeiten. Ihr Chirurg entscheidet.` },
        { h: 'Zwei Eingriffe, die Sie sich zweimal überlegen sollten', items: [
          ['Brazilian Butt Lift (BBL)', `Laut NHS hat er ${a('fat', 'die höchste Sterberate aller Schönheitseingriffe')}, vor allem weil Fett ein Blutgefäß in der Lunge verstopfen kann. Der britische Fachverband für ästhetisch-plastische Chirurgie (BAAPS) hat seinen Mitgliedern davon abgeraten.`],
          ['„Magen-Botox“ zum Abnehmen', `2023 erkrankten 87 Menschen nach solchen Spritzen in zwei Krankenhäusern in Istanbul und Izmir an Botulismus. Die EU-Gesundheitsbehörde ECDC ${a('ecdc', 'riet davon ab, sich in der Türkei so behandeln zu lassen')}. Antalya wurde nicht genannt.`]
        ] },
        { h: 'Botox und Filler', intro: 'Schnell heißt nicht harmlos.', items: [
          { t: 'Botox ist ein Arzneimittel', x: 'Vorher sollte Sie jemand persönlich untersuchen, der es verschreiben darf. Fragen Sie, wer das ist.' },
          { t: 'Das Produkt kennen', x: 'Fragen Sie nach Marke und Charge und schauen Sie zu, wie die Packung geöffnet wird.' },
          { t: 'Meist nicht von Dauer', x: 'Die meisten Filler bauen sich ab. Soll die Wirkung bleiben, muss neu gespritzt werden. Lassen Sie sich nie den Körper mit Fillern oder Silikon formen.' },
          { t: 'Selten, aber ernst', x: 'Filler in einem Blutgefäß kann Haut absterben lassen und zu Schlaganfall oder Erblindung führen. Bei plötzlichem Schmerz, blasser Haut oder Sehstörungen: Rufen Sie die 112.' }
        ] },
        { h: 'Ganz ehrlich', html: `<p>Die britische Regierung weiß von ${a('fcdo', 'sieben Britinnen und Briten, die 2025 in der Türkei')} nach medizinischen Eingriffen gestorben sind. Rund 1,5 Millionen Menschen kamen 2024 zur Behandlung in die Türkei. Wie oft etwas schiefgeht, ist nicht bekannt: Niemand veröffentlicht eine verlässliche Komplikationsrate für Antalya. Seien Sie vorsichtig, wenn jemand sagt, seine liege bei null.</p><p>Viele Probleme beginnen erst nach der Landung. Eine Wunde, die Wochen später anschwillt, nässt oder nicht zugeht, muss ein Arzt sehen. Sagen Sie dort, wo Sie operiert wurden.</p><p><strong>Plötzliche Atemnot, Brustschmerzen, Bluthusten oder Zusammenbruch: Rufen Sie die 112.</strong> Ist ein Bein geschwollen oder schmerzt es, gehen Sie noch am selben Tag zum Arzt.</p>` }
      ],
      ask: ['Kann ich vor dem Bezahlen mit dem Chirurgen sprechen, der mich operiert, und nicht nur mit der Koordination?', 'Sind Sie Facharzt für Plastische Chirurgie? Wie viele dieser Eingriffe haben Sie letztes Jahr gemacht?', 'Wie hoch sind Ihre Raten für Infektionen und Nachoperationen?', 'Hat das Krankenhaus eine Intensivstation?', 'Wer zahlt, wenn ich eine zweite Operation, ein Hotel oder einen neuen Flug brauche?'],
      flags: ['die Operation als Teil eines Urlaubspakets verkauft wird', 'man Ihnen mehrere große Eingriffe in einer Sitzung als Sonderangebot verkauft', 'bezahlte Influencer das Reden übernehmen', 'es keine Bedenkzeit gibt', 'man Sie drängt, heute bar zu zahlen'],
      faq: [
        ['Kann ich die Operation mit einem Strandurlaub verbinden?', 'Erst Urlaub, dann Operation. Laut NHS steigt das Risiko für Probleme, wenn der Urlaub direkt danach kommt. Sie brauchen Ruhe: kein Sonnenbad, kein Schwimmen, kein Alkohol und keine langen Besichtigungstage.'],
        ['Zahlt meine Krankenkasse, wenn etwas schiefgeht?', `Verlassen Sie sich nicht darauf. Nach einem medizinisch nicht nötigen Eingriff müssen gesetzliche Kassen Sie an den Kosten von Komplikationen beteiligen und können das Krankengeld kürzen oder zurückfordern (§ 52 SGB V). Meist zahlen sie Folgebehandlungen gar nicht, so ${a('vz', 'die Verbraucherzentrale')}. Eine normale Reiseversicherung deckt geplante Operationen und ihre Folgen meist nicht. Fragen Sie nach einer Folgekostenversicherung, die auch für die Türkei gilt, und lassen Sie sich das schriftlich geben.`],
        ['Wie lange sollte ich in Antalya bleiben?', 'Mindestens so lange wie der Abstand zum Flug oben und bis die Fäden gezogen sind und die erste Kontrolle war. Der internationale Fachverband ISAPS empfiehlt je nach Eingriff mindestens eine Woche in der Nähe der Klinik.'],
        ['Arbeiten Sie mit Kliniken zusammen?', 'Nein. Wir nehmen keine Provision, geben Ihre Daten nicht weiter, und niemand kann sich einen Platz hier kaufen.']
      ],
      src: ['vz', 'evz', 'dgaepc', 'abroad', 'nose', 'breast', 'lipo', 'tuck', 'eyelid', 'face', 'fat', 'choosing', 'filler', 'ecdc', 'fcdo', 'fcdoHospital', 'caa', 'cdc', 'isaps', 'bapras', 'baaps', 'gbPe', 'pe', 'aaNews']
    },
    'dental-treatment': {
      nav: 'Zahnbehandlung', title: 'Zahnbehandlung in Antalya', h1: 'Zahn&shy;behandlung in Antalya', sub: 'Kronen, Veneers und Implantate, und warum der Kalender zählt',
      seo_title: 'Zahnbehandlung in Antalya: Kronen & Implantate',
      seo_description: 'Kronen, Veneers und Zahnimplantate in Antalya: wie viele Reisen nötig sind, wie lange sie halten, wann Sie fliegen können und was Sie fragen sollten.',
      card: 'Kronen, Veneers, Implantate und wie viele Reisen Sie brauchen.',
      lead: 'Zähne sind der häufigste Grund, für eine Behandlung nach Antalya zu reisen. Gute Ergebnisse kommen von ruhiger, geplanter Arbeit. Bereut wird es oft, wenn gesunde Zähne in Eile abgeschliffen wurden.',
      glance: [['8–10 Jahre', 'hält eine Krone oder ein Veneer normalerweise'], ['2 Termine', 'im Abstand von etwa zwei Wochen für eine Krone, so beim NHS'], ['3–6 Monate', 'bis ein Implantat im Knochen eingeheilt ist'], ['72 Stunden', 'allermindestens nach einem Implantat bis zum Flug. Besser ist eine Woche']],
      blocks: [
        { h: 'Drei Behandlungen, drei Entscheidungen', items: [
          { t: 'Veneer', x: 'Eine dünne neue Vorderseite für den Zahn. Etwas Zahnschmelz wird abgetragen. Es kann abplatzen oder sich lösen.' },
          { t: 'Krone', x: 'Eine Kappe über dem ganzen Zahn. Dafür wird viel mehr Zahn abgeschliffen, und zwar für immer. Bei gesunden Zähnen nur fürs Aussehen keine gute Idee.' },
          { t: 'Implantat', x: 'Eine Titanschraube, die einen neuen Zahn trägt. Rechnen Sie mit mindestens einem Jahr von Anfang bis Ende. Ein Knochenaufbau kostet mindestens vier Monate mehr.' }
        ] },
        { h: '„Neues Lächeln in fünf Tagen“?', html: `<p>Bleaching oder ein paar Füllungen passen in eine kurze Reise. Implantate meist nicht: Die Schraube kommt beim ersten Besuch, der endgültige Zahn ${a('implants', 'drei bis sechs Monate später')}. Verspricht jemand alles in einem Aufenthalt, fragen Sie genau nach, was davon nur vorläufig ist.</p><p>Rechnen Sie auch über das ganze Leben. Kronen, die Sie mit 25 bekommen, müssen vielleicht ${a('crowns', 'alle acht bis zehn Jahre')} erneuert werden, und jede Runde ist ein größerer Eingriff als die letzte.</p>` },
        { h: 'Vor dem Rückflug', intro: `Nur ohne Schmerzen, Schwellung oder Blutung. Aus einer ${a('dentalFly', 'Übersicht im British Dental Journal')}, deren Autoren die Datenlage selbst als begrenzt bezeichnen.`, head: ['Behandlung', 'Warten Sie mindestens'], rows: [['Füllung', '24 Stunden'], ['Einfache Zahnentfernung', '24 bis 48 Stunden'], ['Operative Zahnentfernung, Implantat oder Wurzelbehandlung', '72 Stunden'], ['Knochenaufbau', '2 Wochen'], ['Sinuslift', 'Empfohlen sind 6 Wochen. Lässt sich der Flug nicht vermeiden: 2 Wochen, und nur nach Rücksprache mit Ihrem Chirurgen']], note: 'Das sind Mindestzeiten. Dieselbe Arbeit empfiehlt nach den meisten Zahnbehandlungen eine Woche.' },
        { h: 'Was schiefgehen kann', html: `<p>Zu viel Schleifen kann den Nerv verletzen oder absterben lassen. Ein falscher Biss kann einen Termin nach dem anderen bedeuten. Implantate können sich entzünden oder nicht im Knochen einwachsen, bei Rauchern gehen deutlich mehr verloren. In einer Umfrage unter 1.000 britischen Zahnärzten ${a('bda', 'hatten die meisten schon Patienten mit Problemen')} nach einer Behandlung im Ausland gesehen, meist mit Kronen und Implantaten. Das sagt, was schiefgeht, nicht wie oft.</p><p>Nach Implantat oder Zahnentfernung gilt: <strong>Eine Blutung, die trotz 30 Minuten festen Drucks nicht aufhört, gehört in die Notaufnahme.</strong> Bei einer Schwellung, die Atmen oder Schlucken erschwert: Rufen Sie die 112.</p>` }
      ],
      ask: ['Brauche ich Kronen, oder reichen Bleaching, eine Zahnspange oder Veneers?', 'Wie viel gesunden Zahn nehmen Sie weg? Zeigen Sie es mir auf dem Röntgenbild.', 'Was ist vorläufig und was endgültig, wenn ich heimfliege?', 'Welche Implantatmarke und Teilenummern stehen in meinen Unterlagen?', 'Was deckt die Garantie ab, und wer zahlt die Flüge?'],
      flags: ['Sie Plan und Preis anhand von Selfies bekommen, vor jeder Untersuchung', 'gesunde Zähne „für die Optik“ überkront werden sollen', 'eine Zahnfleischerkrankung ignoriert wird', 'zwanzig Zähne in zwei Tagen versprochen werden', 'man Sie beim ersten Termin zur Unterschrift drängt'],
      faq: [
        ['Wie viele Tage brauche ich für Kronen oder Veneers?', 'Das ist je nach Klinik verschieden. Beim britischen NHS sind es zwei Termine im Abstand von etwa zwei Wochen, dazwischen tragen Sie Provisorien. Egal wie der Plan aussieht: Lassen Sie nach dem endgültigen Einsetzen einen Tag frei, um den Biss prüfen zu lassen.'],
        ['Bekomme ich Implantate in einer einzigen Reise?', 'Die Schrauben lassen sich in einer Reise setzen, doch der Knochen braucht meist drei bis sechs Monate, bevor die endgültigen Zähne kommen. Die meisten brauchen zwei Reisen.'],
        ['Zahlt die Krankenkasse Zahnersatz aus der Türkei?', `Klären Sie das vorher schriftlich mit Ihrer Kasse. Den Festzuschuss gibt es laut ${a('vzZahn', 'Verbraucherzentrale')} auch bei einer Behandlung im EU-Ausland, wenn die Kasse den Heil- und Kostenplan vorher genehmigt. Die Türkei gehört nicht zur EU.`],
        ['Wo finde ich einen Zahnarzt für den Notfall?', 'Das staatliche Krankenhaus für Mund- und Zahngesundheit in Kepez hat einen zahnärztlichen Notdienst. Die Zeiten sind nicht veröffentlicht, rufen Sie also vorher an. Sie finden es in unserer <a href="/de/health/hospitals/">Krankenhaussuche</a>.'],
        ['Welche Unterlagen sollte ich mitnehmen?', 'Röntgenbilder, den Behandlungsplan, die verwendeten Materialien, Marke und Teilenummern der Implantate sowie Name und Registrierung des Zahnarztes. Ihre Zahnarztpraxis zu Hause wird sie brauchen.']
      ],
      src: ['vzZahn', 'crowns', 'implants', 'implantCare', 'dentalFly', 'gdc', 'ohf', 'bda', 'fcdo', 'interview']
    },
    'eye-treatment': {
      nav: 'Augenbehandlung', title: 'Augenbehandlung in Antalya', h1: 'Augen&shy;behandlung in Antalya', sub: 'Lasern, Linsentausch und Operation des Grauen Stars',
      seo_title: 'Augenlasern & Grauer Star in Antalya',
      seo_description: 'Augenlasern, Linsentausch oder Operation des Grauen Stars in Antalya: für wen es passt, Zahlen zu Erfolg und Risiko, wann Schwimmen und Fliegen geht.',
      card: 'Laser, Linse oder Grauer Star: für wen es passt und wann Sie schwimmen dürfen.',
      lead: 'Augenoperationen heilen schnell. Darum wirken sie wie eine einfache Zugabe zum Urlaub. Auf die Kontrollen können Sie aber nicht verzichten.',
      glance: [['Über 95 %', 'sind nach dem Lasern zufrieden'], ['1 von 10', 'braucht vielleicht eine zweite Laserbehandlung'], ['1 von 500', 'Risiko für bleibenden, schweren Sehverlust beim Linsentausch'], ['Mind. 2 Wochen', 'nach LASIK nicht ins Wasser, sicherheitshalber']],
      blocks: [
        { h: 'Was ist was?', items: [
          { t: 'Lasern (LASIK, PRK, SMILE)', x: 'Formt die Vorderseite des Auges um. Für Menschen über 18, deren Brillenwerte seit zwei Jahren stabil sind.' },
          { t: 'Linsentausch', x: 'Ersetzt Ihre natürliche Linse durch eine künstliche, damit Sie seltener eine Brille brauchen. In der Regel für Menschen über 50.' },
          { t: 'Operation des Grauen Stars', x: 'Der gleiche Tausch, aber weil die Linse trüb geworden ist. Eine Brille kann trotzdem nötig sein.' }
        ] },
        { h: 'Zahlen, die Sie kennen sollten', html: `<p>Laut dem britischen Fachverband der Augenärzte sind ${a('laser', 'über 95 % der Laserpatienten zufrieden')}, bis zu 1 von 10 braucht eine weitere Operation und weniger als 1 von 5.000 am Ende eine Hornhauttransplantation. Trockene Augen, Blendung und Lichtkränze sind anfangs häufig und lassen meist innerhalb von Monaten nach.</p><p>Der ${a('lens', 'Linsentausch')} ist ein größerer Schritt: Etwa 1 von 500 Menschen verliert dauerhaft einen großen Teil der Sehkraft, und das Risiko einer Netzhautablösung bleibt jahrelang erhöht. Sind Sie unter 50 und kurzsichtig, fragen Sie, warum Lasern nicht reicht.</p>` },
        { h: 'Zurück in den Alltag', intro: 'Bei einigen Punkten widersprechen sich die Quellen. Wir zeigen die vorsichtigere Angabe.', head: ['', 'Lasern (LASIK)', 'Grauer Star oder Linsentausch'], rows: [['Arbeit', 'Oft am nächsten Tag. Etwa eine Woche beim Oberflächenlasern (PRK)', 'Fragen Sie Ihren Chirurgen'], ['Autofahren', 'Am Tag des Eingriffs nicht. Danach erst, wenn Ihr Chirurg bestätigt, dass Sie gut genug sehen. Beim Oberflächenlasern kann das eine Woche oder länger dauern', 'Am Tag des Eingriffs nicht. Danach erst, wenn Sie wieder normal sehen und Ihr Chirurg zustimmt'], ['Schwimmen', '2 Wochen oder länger', 'Bis zu 4 Wochen Pause'], ['Fliegen', 'Laut US-Fachverband ohne Einfluss auf die Heilung', 'Vorsichtshalber eine Woche. Manche Chirurgen erlauben es am nächsten Tag']] },
        { h: 'Zwei Risiken, die Sie nie eingehen sollten', items: [
          ['Eine Gas- oder Luftblase im Auge', 'Nach manchen Netzhautoperationen lässt der Chirurg eine Blase im Auge. Mit ihr zu fliegen kann Sie erblinden lassen. Fliegen Sie erst, wenn Ihr Chirurg bestätigt, dass sie weg ist.'],
          ['Kontrollen auslassen', 'Gehen Sie zu jeder Kontrolle, bevor Sie Antalya verlassen, auch wenn sich Ihre Augen perfekt anfühlen.']
        ] },
        { h: 'Holen Sie noch am selben Tag Hilfe, wenn', html: '<p>Ihr Auge stärker schmerzt, röter oder lichtempfindlicher wird, wenn Sie verschwommener sehen oder wenn Sie <strong>plötzlich Blitze, einen Schwarm neuer schwarzer Punkte oder einen dunklen Vorhang</strong> in einem Teil des Blickfelds sehen. Diese letzten Zeichen können bedeuten, dass sich die Netzhaut löst. Dann zählen Stunden.</p>' }
      ],
      ask: ['Passt für mich eher Lasern, ein Linsentausch oder keines von beiden? Warum?', 'Wie hoch ist Ihre eigene Rate an Nachbehandlungen und an schwerem Sehverlust?', 'Wer vermisst meine Augen, und spreche ich vor dem Eingriff mit dem Chirurgen?', 'Wie viele Kontrollen habe ich vor dem Rückflug?', 'Kann ich die Messwerte meiner Augen von vor der Operation mitnehmen?'],
      flags: ['niemand nach trockenen Augen, Kontaktlinsen oder Ihren bisherigen Brillenwerten fragt', 'man jüngeren Patienten einen Linsentausch aufdrängt', 'für den Tag danach keine Kontrolle geplant ist', 'ein Preis „nur heute“ gilt'],
      faq: [
        ['Wann darf ich nach dem Augenlasern schwimmen?', 'Britische Chirurgen nennen meist eine Woche. Der US-Fachverband nennt nach LASIK mindestens zwei Wochen. Halten Sie sich im Strandurlaub an die längere Zeit und halten Sie Sand und Sonnencreme von den Augen fern.'],
        ['Kann ich nach einer Operation des Grauen Stars fliegen?', 'Laut US-Fachverband könnten die meisten am nächsten Tag fliegen. Die britische Luftfahrtbehörde empfiehlt nach Operationen im Augeninneren eine Woche. Wichtiger ist, dass Sie für die ersten Kontrollen in der Nähe Ihres Chirurgen sind.'],
        ['Lieber am Anfang oder am Ende der Reise?', 'Eher am Anfang, damit die ersten Kontrollen vor Ort stattfinden. Aber nur, wenn Sie den Rest der Reise gern auf das Wasser verzichten.'],
        ['Warum sollte ich meine alten Messwerte aufheben?', 'Lasern verändert die Form des Auges. Spätere Untersuchungen auf Grauen und Grünen Star sind dann schwerer zu deuten. Ihr Augenarzt wird die Werte von „vorher“ brauchen.']
      ],
      src: ['laser', 'lens', 'cataract', 'aaoSwim', 'aaoFly', 'aaoLasik', 'caa', 'fcdo']
    },
    'check-a-clinic': {
      nav: 'Klinik prüfen', title: 'So prüfen Sie eine Klinik in Antalya', sub: 'Sechs Prüfungen, bevor Sie eine Anzahlung leisten',
      seo_title: 'Klinik in Antalya prüfen: 6 Schritte vor der Zahlung',
      seo_description: 'Gibt es die Klinik in Antalya wirklich und ist sie zugelassen? Sechs Schritte: Listen des Ministeriums, Zertifikat, Arzt, Versicherung, Angebot, Nachsorge.',
      card: 'Sechs Prüfungen, bevor Sie eine Anzahlung überweisen.',
      lead: 'Eine schöne Instagram-Seite sagt nichts über eine Klinik. Diese Prüfungen dauern etwa eine halbe Stunde, und Sie schaffen alle vom Sofa aus.',
      glance: [['1 Liste', 'vom Ministerium, Stand 25. November 2026'], ['1 Zertifikat', 'für die Behandlung ausländischer Patienten'], ['24/7', 'offizielle Hotline, auch auf Deutsch: +90 850 288 38 38'], ['2 Wochen', 'Bedenkzeit verlangt das österreichische Gesetz vor Schönheits-OPs. Nehmen Sie sich diese Zeit auch']],
      blocks: [
        { h: 'Sechs Prüfungen', items: [
          ['Die Klinik auf der Liste des Ministeriums suchen', `Das türkische Gesundheitsministerium veröffentlicht Listen von ${a('lists', 'Krankenhäusern, medizinischen Zentren und Praxen')}, die Patienten aus dem Ausland behandeln dürfen. Suchen Sie nach dem amtlichen Namen in der Zulassung, nicht nach der Marke.`],
          ['Nach dem Zertifikat fragen', 'Es heißt „International Health Tourism Authorization Certificate“. Zugelassene Häuser müssen es auf ihrer Website zeigen und das Logo HealthTürkiye verwenden. Agenturen brauchen ein eigenes.'],
          ['Die Namen vergleichen', 'Auf Zertifikat, Rechnung, Bankkonto und Türschild sollte derselbe Name stehen. Geht das Geld an eine Privatperson oder eine andere Firma, hören Sie auf.'],
          ['Mit dem Arzt sprechen', 'Fragen Sie nach vollem Namen und Fachgebiet der Person, die Sie behandelt, und nach einem Videogespräch mit ihr. Eine Koordinatorin oder ein Koordinator kann Sie nicht medizinisch beraten.'],
          ['Nach der Komplikationsversicherung fragen', `Nach türkischen Regeln müssen Kliniken und Krankenhäuser ${a('tourLaw', 'Eingriffe an Gesundheitsreisenden')} im Operationssaal gegen Komplikationen versichern. Lassen Sie sich die Police zeigen und lesen Sie, was sie ausschließt.`],
          ['Alles schriftlich geben lassen', 'Was enthalten ist und was nicht, die Regeln zur Rückzahlung, die Nachsorge und wer zahlt, wenn Sie noch einmal operiert werden müssen. Sie haben Anspruch auf eine aufgeschlüsselte Rechnung.']
        ] },
        { h: 'Was ein Siegel bedeutet und was nicht', html: `<p>Eine Zulassung heißt: Das Haus erfüllt die staatlichen Regeln. Ein Gütesiegel wie JCI heißt: Es hat eine Prüfung bestanden. Ein gutes Ergebnis verspricht keines von beiden, bei Gütesiegeln sagt das auch die ${a('cdc', 'US-Behörde CDC')}. Bewertungen auch nicht: Man kann sie kaufen, und kaum jemand schreibt über Probleme, die erst nach sechs Monaten auftreten.</p>` },
        { title: 'Wenn hier etwas schiefgeht', html: '<p>Im Notfall rufen Sie zuerst die 112. Sonst rufen Sie den Arzt der Klinik an, danach die Hotline des Ministeriums für ausländische Patienten unter <a href="tel:+908502883838">+90 850 288 38 38</a>, Tag und Nacht in sechs Sprachen erreichbar, auch auf Deutsch. Heben Sie alle Papiere, Fotos und Nachrichten auf.</p>', href: '/de/health/hospitals/', link: 'Krankenhaus finden' },
        { h: 'Versicherung, einfach erklärt', html: `<p>Die Europäische Krankenversicherungskarte (EHIC) gilt in der Türkei nicht. Die ${a('aa', 'Bescheinigung T/A 11')} der deutschen Krankenkassen ist für akute Notfälle da, ${a('adac', 'nicht für geplante Eingriffe')}. Auch normale Reiseversicherungen schließen geplante Operationen und ihre Folgen meist aus. Sagen Sie Ihrer Versicherung, was Sie machen lassen, und lassen Sie sich die Antwort per E-Mail geben.</p><p>Das Konsulat ${a('aa', 'übernimmt keine Rechnungen')}. Einen Streit mit der Klinik müssen Sie in der Regel selbst klären.</p>` }
      ],
      ask: ['Welcher amtliche Name steht in Ihrer Zulassung und im Zertifikat?', 'In welchem Krankenhaus werde ich behandelt, und steht es auf der Liste des Ministeriums?', 'Wer ist mein Arzt, und wann sprechen wir?', 'Was passiert, wenn ich es mir am Tag vorher anders überlege?', 'Bekomme ich vor der Abreise alle Unterlagen auf Deutsch oder Englisch?'],
      flags: ['die Adresse ein Hotel oder Büro ist oder „nach der Zahlung geschickt“ wird', 'man Krankenhaus oder Arzt nicht nennen will', 'Sie die Anzahlung per Kryptowährung, per Geschenkkarte oder auf ein Privatkonto leisten sollen', 'alle Bewertungen perfekt sind und aus demselben Monat stammen', 'es ein Angebot ohne Untersuchung gibt'],
      faq: [
        ['Prüft Travel Antalya Kliniken?', 'Nein. Wir listen zugelassene Krankenhäuser aus dem Verzeichnis der Gesundheitsdirektion Antalya mit Adresse und Telefonnummer, alphabetisch sortiert. Das ist keine Empfehlung, und wir haben keines davon besichtigt.'],
        ['Kann ich einer Agentur vertrauen, die alles organisiert?', 'Manche sind zugelassen, andere nicht. Eine Agentur braucht ein eigenes Zertifikat und sollte das Krankenhaus nennen, das Sie behandelt. Prüfen Sie beides in den Listen des Ministeriums.'],
        ['Soll ich eine Anzahlung leisten?', 'Erst wenn Sie den amtlichen Namen, den Arzt und die Regeln zur Rückzahlung kennen. Zahlen Sie möglichst mit Karte, dann können Sie sie notfalls bei Ihrer Bank reklamieren.'],
        ['Ist günstiger immer schlechter?', 'Nein. Ein niedriger Preis kann einfach an niedrigeren Kosten liegen. Aber ein Preis weit unter allen anderen muss irgendwo herkommen. Fragen Sie, woher.']
      ],
      src: ['lists', 'ht', 'line', 'tourLaw', 'adLaw', 'aa', 'adac', 'austriaLaw', 'evz', 'dgaepc', 'fcdo', 'fcdoHospital', 'checklist', 'abroad', 'choosing', 'cdc', 'rcs']
    },
    'flying-home': {
      nav: 'Rückflug & Erholung', title: 'Rückflug und Erholung in Antalya', sub: 'Wann Sie fliegen können, und ruhige Tage bis dahin',
      seo_title: 'Wann darf man nach einer OP fliegen? Antalya',
      seo_description: 'Wie lange Sie nach einer Operation, Zahn- oder Augenbehandlung in Antalya bis zum Flug warten sollten, Warnzeichen einer Thrombose und ruhige Orte.',
      card: 'Wie lange Sie vor dem Flug warten sollten, und ruhige Orte zum Erholen.',
      lead: 'Buchen Sie ein Ticket, das Sie ändern können. Heilung hält sich an keinen Fahrplan. Eine Klinik, die Ihnen vor der Operation ein Rückflugdatum verspricht, rät nur.',
      glance: [['24–72 Stunden', 'allermindestens nach den meisten Zahnbehandlungen. Besser ist eine Woche'], ['5–7 Tage', 'nach Brust-OP oder Fettabsaugung'], ['7–10 Tage', 'nach Operationen im Gesicht'], ['Mind. 10 Tage', 'nach Bauchdeckenstraffung oder anderen Bauchoperationen']],
      blocks: [
        { h: 'Wie lange Sie warten sollten', intro: 'Die kürzesten Wartezeiten laut medizinischen Quellen und Luftfahrtbehörden. Nennt Ihr Chirurg eine längere Zeit, gilt diese. Nennt er eine kürzere, fragen Sie nach dem Grund.', head: ['Nach', 'Warten Sie mindestens', 'Wer das sagt'], rows: [
          ['Füllung', '24 Stunden', a('dentalFly', 'British Dental Journal')], ['Implantat, operative Zahnentfernung, Wurzelbehandlung', '72 Stunden', a('dentalFly', 'British Dental Journal')], ['Sinuslift', '6 Wochen empfohlen, nie unter 2', a('dentalFly', 'British Dental Journal')], ['Brust-OP, Fettabsaugung', '5 bis 7 Tage', a('abroad', 'NHS')], ['Nase, Lider, Facelift', '7 bis 10 Tage', a('abroad', 'NHS')], ['Operation im Augeninneren', '1 Woche. Mit einer Gas- oder Luftblase im Auge erst, wenn Ihr Chirurg bestätigt, dass sie weg ist', a('caa', 'Britische Luftfahrtbehörde')], ['Bauchdeckenstraffung', '10 Tage', `${a('caa', 'Britische Luftfahrtbehörde')}, ${a('cdc', 'US-Behörde CDC')}`], ['Haartransplantation', 'Keine offizielle Zahl', 'Fragen Sie Ihren Chirurgen']
        ], note: 'Für Füllungen, Zahnentfernungen und Implantate empfiehlt die Arbeit eine Woche. Fluggesellschaften können ein ärztliches Schreiben verlangen. Klären Sie das vor der Fahrt zum Flughafen.' },
        { h: 'Die Zeichen eines Blutgerinnsels', items: [
          ['Im Bein', `Pochender Schmerz oder Schwellung in ${a('dvt', 'einem Bein')}, meist in Wade oder Oberschenkel. Gehen Sie noch am selben Tag zum Arzt.`],
          ['In der Lunge', `Plötzliche Atemnot, Brustschmerzen, Bluthusten oder Ohnmacht. ${a('gbPe', 'Das ist ein Notfall')}: Rufen Sie die 112.`]
        ] },
        { h: 'Im Flugzeug', html: '<p>Operationen und lange Flüge erhöhen beide das Risiko für Blutgerinnsel, zusammen noch mehr. Tragen Sie lockere Kleidung, trinken Sie Wasser, lassen Sie den Alkohol weg, bewegen Sie jede halbe Stunde die Füße und stehen Sie etwa einmal pro Stunde auf. Fragen Sie Ihren Chirurgen, ob Sie Kompressionsstrümpfe oder Medikamente brauchen.</p>' },
        { h: 'Ruhige Orte für langsame Tage', intro: 'Für die Zeit, in der Ihr Chirurg kurze Spaziergänge erlaubt. Gehen Sie früh oder spät, bleiben Sie im Schatten und gehen Sie nicht ins Wasser.', items: [
          { href: '/de/things-to-do/karaalioglu-park/', t: 'Karaalioğlu-Park', x: 'Schattige Wege und Bänke über dem Meer, gleich neben der Altstadt.' },
          { href: '/de/things-to-do/konyaalti-beach/', t: 'Promenade von Konyaaltı', x: 'Ein langer, flacher Weg mit Cafés auf der ganzen Strecke.' },
          { href: '/de/things-to-do/kaleici-old-town/', t: 'Hafen von Kaleiçi', x: 'Ein Sitzplatz mit Blick auf die Boote. Achtung: Kopfsteinpflaster und Stufen.' }
        ] },
        { h: 'Reisemonat und Unterkunft', html: '<p>Von Juni bis September ist es heiß. Dann ist es anstrengender, sich im Freien auszuruhen und Kompressionskleidung zu tragen. <a href="/de/wetter-antalya/">Frühling und Herbst</a> sind angenehmer. Suchen Sie eine ruhige Unterkunft mit Aufzug und Apotheke in der Nähe, lieber nah an der Klinik als nah am Strand. Unser <a href="/distances/">Entfernungsrechner</a> zeigt die Fahrzeit, das <a href="/where-to-stay/">Quiz zur passenden Gegend</a> hilft beim Rest (beide auf Englisch).</p>' }
      ],
      ask: ['Wann kann ich voraussichtlich fliegen, und was würde das ändern?', 'Schreiben Sie mir eine Bescheinigung, dass ich flugtauglich bin?', 'Brauche ich Kompressionsstrümpfe oder Blutverdünner?', 'Wer zieht die Fäden, und wann?', 'In welches Krankenhaus soll ich nachts gehen?'],
      flags: ['Ihr Rückflug für den Tag nach der Operation gebucht ist', 'niemand fragt, wie lange Ihr Flug dauert', 'es vor der Abreise keine Kontrolle gibt', 'man Sie nach einer Vollnarkose allein reisen lassen will'],
      faq: [
        ['Darf ich mich während der Erholung sonnen?', 'Nein. Der NHS rät nach einer Operation von Sonnenbädern ab, ebenso von Alkohol, Schwimmen und langen Besichtigungstagen. Bedecken Sie sich, bleiben Sie im Schatten und fragen Sie Ihren Chirurgen nach Narben und Sonnencreme.'],
        ['Sollte mich jemand begleiten?', 'Ja, wenn es um mehr als eine kleine Zahnbehandlung geht. Sie brauchen Hilfe mit Gepäck, Medikamenten und dem Weg zur Klinik und jemanden, der im Notfall Hilfe ruft.'],
        ['Was gehört ins Handgepäck?', 'Ihre Unterlagen auf Deutsch oder Englisch, Ihre Medikamente in den Originalpackungen und eine Liste davon, die Nummer Ihres Chirurgen und Ihre Versicherungsdaten.'],
        ['Was, wenn ich mich zu Hause krank fühle?', 'Gehen Sie sofort zum Arzt und sagen Sie, was wo gemacht wurde. Manche Infektionen zeigen sich erst Wochen später.']
      ],
      src: ['abroad', 'caa', 'cdc', 'dentalFly', 'aaoFly', 'gbDvt', 'gbPe', 'dvt', 'pe', 'fcdoHospital', 'bapras']
    }
  },
  hospitals: {
    seo_title: 'Krankenhäuser in Antalya: Notruf & Apotheken',
    seo_description: 'Krank im Urlaub? Im Notfall 112. Krankenhäuser in Antalya, Side, Belek, Kemer, Alanya und Kaş auf der Karte, mit Telefon, Notdienstapotheke und T/A 11.',
    faq: [
      ['Welche Nummer hat der Rettungsdienst in Antalya?', 'Rufen Sie die 112. Sie ist von jedem Telefon kostenlos und Tag und Nacht für Rettungswagen, Polizei und Feuerwehr da. Können Sie sich nicht verständigen, bitten Sie das Hotelpersonal oder jemanden in der Nähe anzurufen. Die Patientenhotline des Gesundheitsministeriums unter +90 850 288 38 38 dolmetscht solche Anrufe rund um die Uhr, auch auf Deutsch. Wählen Sie im Notfall aber immer zuerst die 112.'],
      ['Werde ich behandelt, wenn ich nicht im Voraus zahlen kann?', 'Im Notfall ja. Nach türkischen Regeln müssen Notfallpatienten ohne Bedingungen und ohne Verzögerung aufgenommen und behandelt werden, die Rechnung kommt erst danach. In allen anderen Fällen können Privatkliniken Vorauszahlung verlangen.'],
      ['Gilt meine Krankenkassenkarte (EHIC) in der Türkei?', `Nein. Gesetzlich Versicherte aus Deutschland brauchen stattdessen die ${a('aa', 'Bescheinigung T/A 11')} ihrer Krankenkasse. Beantragen Sie sie vor der Reise, notfalls lässt sie sich nachreichen. Sie deckt nur akute Notfälle ab, die über die Notaufnahme kommen und dort als dringend gelten, und zwar in staatlichen Krankenhäusern, Universitätskliniken und ${a('adac', 'Privatkliniken mit SGK-Vertrag')}. Mit der Bescheinigung und Ihrem Ausweis bekommen Sie bei einer Zweigstelle der Sozialversicherung SGK eine YUPASS-Nummer. Sie muss dem Krankenhaus innerhalb von 10 Tagen nach der Aufnahme vorliegen, sonst zahlen Sie selbst. Verlangt eine Privatklinik trotzdem Geld, weisen Sie auf das Abkommen hin und wenden Sie sich an die SGK-Zweigstelle.`],
      ['Und wenn ich in Österreich oder der Schweiz versichert bin?', `In Österreich gibt es den ${a('austria', 'Urlaubskrankenschein für die Türkei')}, den Sie vor der Reise vom Arbeitgeber oder von Ihrer Krankenkasse bekommen. In der Türkei tauschen Sie ihn bei der Sozialversicherung SGK gegen einen örtlichen Betreuungsschein. Sind Sie in der Schweiz versichert, fragen Sie Ihre Krankenkasse, was in der Türkei gilt.`],
      ['Brauche ich trotzdem eine Auslandskrankenversicherung?', `Sie ist sinnvoll. Die gesetzliche Kasse zahlt weder Komfortleistungen noch Differenzbeträge, und einen ${a('adac', 'Rücktransport nach Hause')} sichern Sie nur privat ab. Rufen Sie die Versicherung früh an und heben Sie jeden Beleg auf.`],
      ['Wo finde ich nachts eine Apotheke?', 'Die Apotheken wechseln sich im Notdienst ab. Die Apothekerkammer Antalya listet die diensthabenden nach Bezirk. Achten Sie auf das Wort Eczane.'],
      ['Wird mein Rezept von zu Hause angenommen?', `Verlassen Sie sich nicht darauf. Rezepte aus einem EU-Land gelten ${a('euRx', 'in anderen EU-Ländern')}, und die Türkei gehört nicht dazu. Ein Krankenhaus vor Ort kann vielleicht ein türkisches Rezept ausstellen. Nehmen Sie genug für die ganze Reise mit, in den Originalpackungen.`],
      ['Ist diese Liste eine Empfehlung?', 'Nein. Sie ist alphabetisch sortiert, niemand kann sich einen Platz kaufen, und wir haben die Häuser nicht besichtigt. Angaben ändern sich. Rufen Sie an, bevor Sie losfahren, außer im Notfall.']
    ],
    src: ['aa', 'adac', 'austria', 'private', 'foreign', 'line', 'tourLaw', 'pharmacy', 'gbHeat', 'heat', 'gbGut', 'food', 'atRabies', 'thp', 'euRx', 'fcdo', 'usa', 'ht']
  },
  hub: {
    seo_title: 'Gesundheit in Antalya: Klinik, Notruf, Behandlung',
    seo_description: 'Krankenhaus oder Notdienstapotheke in Antalya finden oder Haartransplantation, Zahn-, Augen- und Schönheitsbehandlung planen: Regeln, Risiken, Heilung.',
    faq: [
      ['Wie viele Menschen kommen zur Behandlung nach Antalya?', 'Der Gesundheitsdirektor der Provinz zählte 2025 rund 150.000 Menschen, die für eine geplante Behandlung kamen, und rund 506.000 Gäste, die während ihres Aufenthalts einen Arzt brauchten. Am gefragtesten waren Zahnbehandlungen.'],
      ['Sprechen Ärzte in Antalya Deutsch?', 'Manche, aber rechnen Sie nicht fest damit. Viele Privatkrankenhäuser haben eine Betreuung für ausländische Patienten. Unsere <a href="/de/health/hospitals/">Krankenhaussuche</a> zeigt, welche das auf der eigenen Website angeben. Rufen Sie vorher an und fragen Sie nach Deutsch. Die Hotline des Gesundheitsministeriums unter +90 850 288 38 38 spricht Deutsch und ist rund um die Uhr erreichbar.'],
      ['Ist eine Behandlung hier sicher?', 'Es gibt gut ausgestattete Krankenhäuser und es gibt nachlässige Anbieter, wie an den meisten Orten. Eine verlässliche Komplikationsrate für Antalya gibt es nicht. Beurteilen Sie also Krankenhaus, Arzt und Nachsorge. Beginnen Sie mit <a href="/de/health/check-a-clinic/">unseren sechs Prüfungen</a>.'],
      ['Brauche ich eine besondere Versicherung?', 'Für den Urlaub: gesetzlich Versicherte aus Deutschland nehmen die Bescheinigung T/A 11 mit, dazu eine Auslandskrankenversicherung. Für geplante Behandlungen zahlen normale Policen meist nicht, wenn etwas schiefgeht. Fragen Sie vor der Buchung nach einer passenden Absicherung.']
    ],
    src: ['aa', 'adac', 'line', 'vz', 'adLaw', 'lists', 'private', 'abroad', 'fcdo', 'fcdoHospital', 'interview']
  }
});

// Hospital list: public hospitals get a German name, private ones keep the name on the sign.
const facilities = {
  label: { 'Private hospital': 'Privatkrankenhaus', 'University hospital': 'Universitätskrankenhaus', 'Public hospital': 'Staatliches Krankenhaus', 'Public dental hospital': 'Staatliche Zahnklinik', 'Private eye hospital': 'Private Augenklinik', 'Private women’s and children’s hospital': 'Private Frauen- und Kinderklinik', 'Clinic for foreign nationals': 'Poliklinik für Ausländer' },
  where: { 'Sorgun, near Side': 'Sorgun bei Side', 'Antalya city': 'Antalya-Stadt', 'Çaybaşı, Antalya city': 'Çaybaşı, Antalya-Stadt', 'Şirinyalı, Antalya city': 'Şirinyalı, Antalya-Stadt', 'Kadriye, near Belek': 'Kadriye bei Belek', 'Fener, near Lara': 'Fener bei Lara' },
  note: {
    'Address and phone come from the Health Directorate. We could not read the hospital’s own site.': 'Adresse und Telefon stammen von der Gesundheitsdirektion. Die Website des Krankenhauses konnten wir nicht lesen.',
    'Opened under this name in July 2026.': 'Unter diesem Namen im Juli 2026 eröffnet.',
    'Has an on-duty emergency dentist. Hours are not published, so phone first.': 'Hat einen zahnärztlichen Notdienst. Die Zeiten sind nicht veröffentlicht, rufen Sie also vorher an.',
    'Its own website was last updated in 2017, so call before you go.': 'Die eigene Website wurde zuletzt 2017 aktualisiert. Rufen Sie an, bevor Sie losfahren.',
    'The phone number is misprinted on the official page, so we leave it out.': 'Die Telefonnummer ist auf der amtlichen Seite falsch gedruckt, darum lassen wir sie weg.'
  },
  name: n => n
    .replace(/^Antalya City Hospital$/, 'Stadtkrankenhaus Antalya')
    .replace(/^Antalya Oral and Dental Health Hospital$/, 'Krankenhaus für Mund- und Zahngesundheit Antalya')
    .replace(/^Akdeniz University Hospital$/, 'Universitätskrankenhaus Akdeniz')
    .replace(/^Başkent University Alanya Hospital$/, 'Universitätskrankenhaus Başkent, Alanya')
    .replace(/^(.+) Training and Research Hospital$/, 'Lehr- und Forschungskrankenhaus $1')
    .replace(/^(.+?)(?: District)? State Hospital$/, 'Staatliches Krankenhaus $1')
    .replace(/^(.+) clinic for foreign nationals$/, 'Poliklinik für Ausländer $1')
};
const bases = { city: 'Kaleiçi & Stadtzentrum', cirali: 'Çıralı & Olympos' };

module.exports = { sources, ui, texts, facilities, bases };
