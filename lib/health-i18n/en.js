'use strict';
// Fixed wording around the health pages: headings, buttons, the hospital finder.
// The German and Russian files (de.js, ru.js) have the same keys under `ui`.
// {links.x} is replaced by the address of source x (see _data/health.js).
module.exports = {
  ui: {
    lang: 'en', base: '/health/', home: { href: '/', label: 'Home' }, crumb: 'Health',
    navAria: 'Health guides', navHospitals: 'Hospitals & pharmacies',
    faqTitle: 'Questions people ask',
    src: { summary: 'Where this comes from', before: 'We opened these pages on', date: '24 December 2026', after: 'Rules and advice change, so check the original before you decide.' },
    aside: 'General information, not medical advice. Your own doctor’s advice comes first. We don’t arrange treatment, take commission or rank clinics.',
    detail: { aria: 'Before you book', ask: 'Ask this first', flags: 'Walk away if', more: 'Keep planning', all: 'All health guides' },
    hub: {
      h1: 'Health in Antalya', sub: 'Ill on holiday, or here for treatment',
      now: { h: 'Need help now?', html: 'Call <a href="tel:112"><strong>112</strong></a> for an ambulance. For anything else, find the nearest hospital or tonight’s pharmacy.', btn: 'Find a hospital' },
      treat: { h: 'Coming for treatment', sub: 'What to know before you book, in plain English' },
      safe: 'Two things to read before you pay',
      how: { h: 'How we write these pages', items: [
        ['book', 'From medical sources', 'The NHS, surgeons’ colleges, aviation authorities and Turkish law. Never clinic adverts.'],
        ['users', 'No “best clinic” lists', 'Turkish rules bar steering patients to a clinic, and no website can judge a surgeon.'],
        ['wallet', 'Nobody pays to be here', 'No commission, no paid places, and we don’t collect or pass on your details.'],
        ['calendar', 'Dated', 'Every page says when it was checked and links to where each fact comes from.']
      ] }
    },
    finder: {
      h1: 'Ill or hurt in Antalya?', sub: 'Who to call, where to go, what it costs', nowAria: 'What to do now',
      e: { kick: 'Emergency', text: 'Ambulance, police and fire. Free, day and night.' },
      not: { h: 'Not an emergency', html: 'Ask your hotel for a doctor, or pick a hospital below and ring first. Call your insurer before you go if you can.', btn: 'Find a hospital' },
      pharm: { h: 'Just need a pharmacy', html: 'Look for <strong>Eczane</strong>. They take turns to open out of hours.', btn: 'Tonight’s list' },
      h2: 'Find one near you', formAria: 'Filter hospitals', base: 'I’m staying in', any: 'Anywhere', show: 'Show',
      kinds: [['', 'All'], ['private', 'Private'], ['public', 'Public'], ['clinic', 'Foreigners’ clinics']],
      need: 'It should have', e24: '24-hour emergency', intl: 'International patient desk',
      count: 'places, in alphabetical order', map: 'Map', website: 'Website', entry: 'Official entry', more: 'Show all', mapAria: 'Hospitals on the map',
      small: 'Names come from the <a href="{links.private}" target="_blank" rel="noopener">Antalya Health Directorate</a>, details from each hospital’s own site, checked 24 December 2026. “24-hour emergency” means the hospital says so itself. Others may have one too, so ring. This is a list, not a recommendation, and nobody can pay to be on it. A few places have no pin because we couldn’t confirm their exact position.',
      pay: { h: 'What it costs, and who pays', items: [
        ['heart', 'Emergencies come first', 'By law you must be <a href="{links.tourLaw}" target="_blank" rel="noopener">treated without delay</a>. The bill comes once you’re stable.'],
        ['wallet', 'Care isn’t free', 'Visitors pay in public hospitals too. EHIC and GHIC cards <a href="{links.fcdo}" target="_blank" rel="noopener">don’t work here</a>.'],
        ['car', 'Hurt in a road accident?', 'The same rules say you can’t be charged for that treatment yourself, whatever your nationality. Your travel insurer can be billed.'],
        ['book', 'Keep the paper', 'Ask for an itemised bill and a report. Don’t hand over your passport as security.']
      ] },
      usual: { h: 'The holiday usuals', items: [
        ['Too much sun', 'Dizzy, sick, sweating, cramps: get into the shade, drink and cool the skin. <strong>Not better in 30 minutes</strong>, or confused, passing out, having a fit, or hot with dry skin? That’s <a href="{links.heat}" target="_blank" rel="noopener">heatstroke</a>. Call 112.'],
        ['Bad stomach', 'Rest and small sips. See a doctor if there’s blood, you can’t keep fluids down, vomiting lasts over two days or diarrhoea <a href="{links.food}" target="_blank" rel="noopener">over a week</a>. Sooner for babies and older people. Vomiting blood? Call 112.'],
        ['A bite or scratch', '<a href="{links.thp}" target="_blank" rel="noopener">Rabies exists in Türkiye</a>. Wash any animal bite, scratch or lick on broken skin well with soap and water, then see a doctor straight away, even if it looks like nothing.']
      ] },
      say: { h: 'Show this on your phone', items: [['I need a doctor', 'Doktora ihtiyacım var'], ['Please call an ambulance', 'Lütfen ambulans çağırın'], ['It hurts here', 'Burası ağrıyor'], ['I’m allergic to penicillin', 'Penisiline alerjim var'], ['Where is the nearest pharmacy?', 'En yakın eczane nerede?'], ['Emergency department', 'Acil servis']] },
      end: 'Here for treatment?'
    }
  }
};
