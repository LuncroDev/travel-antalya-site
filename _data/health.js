// The /health/ section. Information only: Türkiye's health-promotion rules (Official
// Gazette 12 Nov 2025, no. 33075) bar steering patients to a clinic or doctor, and only
// authorised facilities and facilitators may promote health tourism. So: no rankings,
// no named doctors, no prices, no lead forms, no paid places, no patient photos.
// Every number below comes from a page in that entry's `sources`, opened on `checked`.
// Before editing, read "Health pages" in CONTENT-GUIDE.md. The German and Russian texts are
// in lib/health-i18n/de.js and ru.js: change a fact here and change it there the same day.
const S = {
  fcdo: ['UK government: health advice for Türkiye', 'https://www.gov.uk/foreign-travel-advice/turkey/health'],
  fcdoHospital: ['UK government: in hospital abroad', 'https://www.gov.uk/guidance/in-hospital-abroad'],
  abroad: ['NHS: cosmetic surgery abroad', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/advice/cosmetic-surgery-abroad/'],
  checklist: ['NHS: treatment abroad checklist', 'https://www.nhs.uk/using-the-nhs/healthcare-abroad/going-abroad-for-treatment/treatment-abroad-checklist/'],
  choosing: ['NHS: choosing who will do your procedure', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/advice/choosing-who-will-do-your-procedure/'],
  hair: ['NHS: hair transplant', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/cosmetic-surgery/hair-transplant/'],
  ishrs: ['ISHRS: questions about black-market hair transplants', 'https://fightthefight.ishrs.org/faqs-hair-transplant-black-market/'],
  ishrsSurgery: ['ISHRS: surgical treatments for hair loss', 'https://ishrs.org/patients/treatments-for-hair-loss/surgical-treatments/'],
  asps: ['American Society of Plastic Surgeons: hair transplant recovery', 'https://www.plasticsurgery.org/cosmetic-procedures/hair-transplantation-and-restoration/recovery'],
  hairLaw: ['Türkiye: Regulation on Hair Transplant Units (in Turkish)', 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.40176.doc'],
  hairList: ['Antalya Health Directorate: approved hair transplant centres (in Turkish)', 'https://antalyaism.saglik.gov.tr/TR-308025/onayli-sac-ekim-merkezleri-listesi.html'],
  tourLaw: ['Türkiye: Regulation on International Health Tourism and Tourist Health (in Turkish)', 'https://www.lexpera.com.tr/mevzuat/yonetmelikler/uluslararasi-saglik-turizmi-ve-turistin-sagligi-hakkinda-yonetmelik-4'],
  adLaw: ['Türkiye: Regulation on Promotion and Information in Health Services (in Turkish)', 'https://www.lexpera.com.tr/resmi-gazete/metin/saglik-hizmetlerinde-tanitim-ve-bilgilendirme-faaliyetleri-hakkinda-yonetmelik-33075'],
  lists: ['Turkish Ministry of Health: authorised healthcare providers', 'https://shgmturizmdb.saglik.gov.tr/EN-69289/healthcare-providers-with-international-health-tourism-authorization-certificates.html'],
  ht: ['HealthTürkiye: certified providers and facilitators', 'https://healthturkiye.gov.tr/certificated-health-service-providers'],
  private: ['Antalya Health Directorate: private hospitals (in Turkish)', 'https://www.antalyasm.gov.tr/ozel-hastaneler/tum-ozel-hastaneler'],
  foreign: ['Antalya Health Directorate: clinics for foreign nationals (in Turkish)', 'https://www.antalyasm.gov.tr/yabanci-uyruklular-poliklinikleri/tum-yabanci-uyruklular-poliklinikleri'],
  pharmacy: ['Antalya Chamber of Pharmacists: pharmacies on duty (in Turkish)', 'https://www.antalyaeo.org.tr/tr/nobetci-eczaneler'],
  usa: ['US State Department: Türkiye country information', 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Turkey.html'],
  thp: ['TravelHealthPro: Türkiye', 'https://www.travelhealthpro.org.uk/country/227/turkey'],
  heat: ['NHS: heat exhaustion and heatstroke', 'https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/'],
  food: ['NHS: food poisoning', 'https://www.nhs.uk/conditions/food-poisoning/'],
  rcs: ['Royal College of Surgeons of England: having surgery abroad', 'https://www.rcseng.ac.uk/patient-care/cosmetic-surgery/having-surgery-abroad/'],
  bapras: ['BAPRAS: cosmetic surgery abroad', 'https://www.bapras.org.uk/public/patient-information/cosmetic-surgery/cosmetic-surgery-abroad'],
  baaps: ['BAAPS: cosmetic surgery tourism', 'https://baaps.org.uk/patients/safety_in_surgery/cosmetic_tourism.aspx'],
  isaps: ['ISAPS: planning surgery abroad', 'https://www.isaps.org/discover/patients-home/considering-your-procedure-abroad/make-a-plan/'],
  nose: ['NHS: nose reshaping', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/cosmetic-surgery/nose-reshaping-rhinoplasty/'],
  breast: ['NHS: breast enlargement', 'https://www.nhs.uk/conditions/cosmetic-procedures/cosmetic-surgery/breast-enlargement/'],
  lipo: ['NHS: liposuction', 'https://www.nhs.uk/conditions/cosmetic-procedures/cosmetic-surgery/liposuction/'],
  tuck: ['NHS: tummy tuck', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/cosmetic-surgery/tummy-tuck/'],
  eyelid: ['NHS: eyelid surgery', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/cosmetic-surgery/eyelid-surgery/'],
  face: ['NHS: facelift', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/cosmetic-surgery/facelift/'],
  fat: ['NHS: surgical fat transfer', 'https://www.nhs.uk/tests-and-treatments/cosmetic-procedures/cosmetic-surgery/surgical-fat-transfer/'],
  filler: ['US FDA: dermal filler do’s and don’ts', 'https://www.fda.gov/consumers/consumer-updates/dermal-filler-dos-and-donts-wrinkles-lips-and-more'],
  ecdc: ['ECDC: botulism cases after stomach injections, 2023', 'https://www.ecdc.europa.eu/en/news-events/botulism-iatrogenic-update-cases-europe-march-2023'],
  cdc: ['US CDC Yellow Book: medical tourism', 'https://www.cdc.gov/yellow-book/hcp/health-care-abroad/medical-tourism.html'],
  caa: ['UK Civil Aviation Authority: flying after surgery', 'https://www.caa.co.uk/passengers-and-public/passenger-guidance/health-guidance/guidance-for-health-professionals/surgical-conditions/'],
  dvt: ['NHS: deep vein thrombosis', 'https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/'],
  pe: ['NHS: pulmonary embolism', 'https://www.nhs.uk/conditions/pulmonary-embolism/'],
  crowns: ['Leeds Teaching Hospitals NHS: crowns and veneers', 'https://www.leedsth.nhs.uk/patients/resources/crowns/'],
  implants: ['Cambridge University Hospitals NHS: dental implants', 'https://www.cuh.nhs.uk/patient-information/dental-implants-in-restorative-dentistry/'],
  implantCare: ['Guy’s and St Thomas’ NHS: after a dental implant', 'https://www.guysandstthomas.nhs.uk/health-information/dental-implants/after-having-dental-implant'],
  gdc: ['UK General Dental Council: going abroad for dental treatment', 'https://www.gdc-uk.org/standards-guidance/information-for-patients-public/going-abroad-for-dental-treatment'],
  ohf: ['Oral Health Foundation: treatment overseas', 'https://www.dentalhealth.org/faqs/i-am-thinking-about-getting-treatment-overseas-is-this-a-good-idea'],
  bda: ['British Dental Association: repairs after treatment abroad', 'https://www.bda.org/media-centre/uk-dentists-picking-up-the-pieces-from-dental-tourism-boom/'],
  dentalFly: ['British Dental Journal: flying and dental treatment', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9880927/'],
  laser: ['Royal College of Ophthalmologists: laser vision correction (PDF)', 'https://www.rcophth.ac.uk/wp-content/uploads/2026/08/Laser-vision-correction-patient-information.pdf'],
  lens: ['Royal College of Ophthalmologists: refractive lens exchange (PDF)', 'https://www.rcophth.ac.uk/wp-content/uploads/2026/08/Refractive-lens-exchange-patient-information.pdf'],
  cataract: ['NHS: cataract surgery', 'https://www.nhs.uk/tests-and-treatments/cataract-surgery/'],
  aaoSwim: ['American Academy of Ophthalmology: exercise after eye surgery', 'https://www.aao.org/eye-health/tips-prevention/resume-exercise-sports-after-eye-surgery-injury'],
  aaoFly: ['American Academy of Ophthalmology: flying after cataract surgery', 'https://www.aao.org/eye-health/ask-ophthalmologist-q/when-can-you-fly-after-cataract-surgery'],
  aaoLasik: ['American Academy of Ophthalmology: flying after LASIK', 'https://www.aao.org/eye-health/ask-ophthalmologist-q/will-my-flying-diving-affect-lasik-surgery-healing']
};
const src = (...keys) => keys.map(k => { if (!S[k]) throw new Error('health source ' + k); return { label: S[k][0], url: S[k][1] }; });
const a = (key, text) => `<a href="${S[key][1]}" target="_blank" rel="noopener">${text}</a>`;
const checked = '2026-12-24';
const interview = { label: 'Interview with the Antalya health director, January 2026 (in Turkish)', url: 'https://cumha.com.tr/antalya-il-saglik-muduru-prof-dr-behzat-ozkan-antalya-saglikta-guvenin-ve-kalitenin-akdenize-acilan-kapisidir' };
const aaNews = { label: 'Anadolu Agency: health visitors to Türkiye in 2024, citing USHAŞ (in Turkish)', url: 'https://www.aa.com.tr/tr/saglik/turkiyede-saglik-turizminin-toplam-turizm-geliri-icerisindeki-payi-yuzde-6-9a-ulasti-/3594914' };

const pages = [
  {
    slug: 'hair-transplant', nav: 'Hair transplant', photo: 'commons-antalya-view-from-karaalioglu-park-to-the-sea',
    title: 'Hair transplants in Antalya', sub: 'What the rules say, what healing looks like, what to ask',
    seo_title: 'Hair Transplant in Antalya: Rules & Recovery',
    seo_description: 'Thinking about a hair transplant in Antalya? Who may legally do it, week-by-week recovery, sun and sea, and the questions to ask before you pay.',
    card: 'Who may legally do it, and what the first two weeks are like.',
    lead: 'A hair transplant moves hair you already have, usually from the back of your head, to where it is thin. It cannot make new hair, and it cannot be undone.',
    glance: [['1 day', 'in the clinic, usually. Large areas can need two or more'], ['2 weeks', 'before the grafts are secure'], ['4 months', 'when new hair usually starts to show'], ['10–18 months', 'to see the full result']],
    blocks: [
      { type: 'text', h: 'Is it right for you?', html: `<p>It suits permanent, inherited hair loss. It usually does not suit patchy loss such as alopecia areata, so get a diagnosis at home first. Hair around the transplant can keep thinning, which means some people come back for more.</p><p>You will hear two names. <strong>FUE</strong> takes follicles out one by one and leaves many tiny scars. <strong>FUT</strong> takes a strip of skin and leaves a thin line. “No scars” is not true of either. The surgeons’ society ISHRS says “sapphire” and “nano” are ${a('ishrsSurgery', 'marketing words')}, not separate methods.</p>` },
      { type: 'cards', h: 'Who may do it in Türkiye', intro: `The national ${a('hairLaw', 'hair transplant regulation')} is clear on this, and it helps you spot a problem.`, items: [
        { icon: 'landmark', t: 'Inside a licensed clinic', x: 'Only in a permitted unit of a hospital, medical centre or polyclinic. A hotel room, salon or flat is not legal.' },
        { icon: 'check', t: 'A doctor opens the channels', x: 'The tiny cuts for the grafts must be made by a certified doctor, plastic surgeon or dermatologist.' },
        { icon: 'users', t: 'Certified assistants', x: 'They may collect and place follicles, but only under that doctor’s supervision. From 1 January 2027 none may work without the certificate.' },
        { icon: 'bed', t: 'One patient per room', x: 'Two people being treated side by side in one room breaks the rules.' }
      ] },
      { type: 'timeline', h: 'How healing usually goes', intro: `Based on ${a('hair', 'NHS guidance')}. Your own clinic’s written instructions come first.`, items: [
        ['Days 2 to 5', 'Bandages come off. Don’t touch the grafts.'], ['Around day 6', 'Gentle washing by hand can usually start.'], ['Days 10 to 14', 'Stitches out, if yours don’t dissolve.'], ['Weeks 1 to 2', 'Plan to be off work. Grafts are still loose.'], ['After week 3', `Hard exercise can come back ${a('asps', 'after at least three weeks')}, later if you’re sore.`], ['Weeks after', 'The new hair often falls out. That’s normal. It grows back.']
      ] },
      { type: 'split', photo: 'konyaalti-cliffs', title: 'Not a beach holiday', html: '<p>The NHS advises no sunbathing, swimming or alcohol while you heal from any surgery. So see Antalya <em>before</em> the operation, and plan slow, shaded days after it.</p>', href: '/health/flying-home/', link: 'Flying and recovering' },
      { type: 'text', h: 'What can go wrong', html: `<p>Most people get a tight, sore, swollen scalp and some scabs. Bleeding, infection, a reaction to the anaesthetic, grafts that don’t take and visible scars are less common, but real. With untrained operators the ISHRS warns of ${a('ishrs', 'far worse')}: a donor area stripped bare, dead skin and overdoses of local anaesthetic.</p><p><strong>Fainting, a fit, an uneven heartbeat, trouble breathing or heavy bleeding: call 112.</strong></p>` }
    ],
    ask: ['Which doctor will open the channels, and will they stay in the building all day?', 'Are the assistants certified? Can I see the unit’s permit?', 'How many patients does that doctor have today?', 'How many grafts can my donor area really spare?', 'Who do I call at 2 am, and who looks after me once I’m home?'],
    flags: ['You only ever talk to a salesperson on WhatsApp', 'A price for “maximum grafts”', 'The doctor just says hello', 'A big discount if you pay today', 'Nobody mentions risks'],
    faq: [
      ['How soon can I fly home after a hair transplant?', 'We found no official figure from the NHS, aviation authorities or the surgeons’ society, so we won’t print one. Ask your surgeon, and leave time for the bandages to come off and the first wash to be done with the clinic’s help.'],
      ['When can I swim in the sea or a pool?', 'There is no hair-specific number from a source we trust. The general rule after surgery is to stay out of the water and the sun until you have healed. Ask for a date in writing.'],
      ['Where is the official list of approved centres?', `The Antalya Health Directorate ${a('hairList', 'links to the Ministry’s list')} of approved hair transplant centres. It’s in Turkish. Search for the exact name on the clinic’s licence, not its brand name.`],
      ['Why don’t you recommend a clinic or show prices?', 'Because Turkish rules bar steering patients to a particular clinic, and because we can’t judge a surgeon from a website. We don’t take money from clinics.']
    ],
    sources: src('hair', 'hairLaw', 'hairList', 'ishrs', 'ishrsSurgery', 'asps', 'abroad')
  },
  {
    slug: 'cosmetic-surgery', nav: 'Cosmetic surgery', photo: 'commons-operating-theatre-example',
    title: 'Cosmetic surgery in Antalya', sub: 'Nose, breast, tummy, face, Botox and fillers, without the sales talk',
    seo_title: 'Cosmetic Surgery in Antalya: Before You Book',
    seo_description: 'Nose jobs, breast surgery, tummy tucks, BBL, Botox and fillers in Antalya: real recovery times, when you can fly, the risks and what to ask first.',
    card: 'Real recovery times, the risks, and when you can fly.',
    lead: 'People fly to Türkiye for surgery because it’s often quicker and cheaper than at home. It’s still surgery. Give the healing as much thought as the price.',
    glance: [['1–2 weeks', 'off work after a nose job or breast implants'], ['4–6 weeks', 'off work after a tummy tuck'], ['5–10 days', 'at least, before flying. Longer for some operations'], ['Up to 6 months', 'for swelling to settle after a nose job']],
    blocks: [
      { type: 'table', h: 'How long you’ll really need', intro: `Time off from the NHS, and its ${a('abroad', 'advice on flying after surgery abroad')}. Where sources differ, we show the longer one.`, head: ['Operation', 'Off work', 'Exercise and swimming', 'Before you fly'], rows: [
        [a('nose', 'Nose reshaping'), 'Up to 2 weeks', 'Swimming from about 3 weeks, hard exercise after 4 to 6', '7 to 10 days'],
        [a('breast', 'Breast implants'), '1 to 2 weeks', 'No heavy lifting or hard exercise for at least a month', '5 to 7 days'],
        [a('lipo', 'Liposuction'), 'Depends on the area', 'Gentle at first, hard exercise after 10 to 12 weeks', '5 to 7 days'],
        [a('tuck', 'Tummy tuck'), '4 to 6 weeks', 'None for 4 to 6 weeks', 'At least 10 days'],
        [a('eyelid', 'Eyelid surgery'), 'About 2 weeks', 'No swimming or hard exercise for a few days', '7 to 10 days'],
        [a('face', 'Facelift'), '2 to 4 weeks', 'No hard exercise for at least 2 weeks', '7 to 10 days']
      ], note: `For a tummy tuck the NHS says 7 to 10 days. The ${a('caa', 'UK aviation authority')} and ${a('cdc', 'US CDC')} say 10 after abdominal surgery, so we use that. These are minimums. Your surgeon decides.` },
      { type: 'warn', h: 'Two procedures to think twice about', items: [
        ['Brazilian butt lift (BBL)', `The NHS says it has ${a('fat', 'the highest death rate of all cosmetic procedures')}, mainly because fat can block a blood vessel in the lungs. The British association of aesthetic plastic surgeons (BAAPS) has told its members not to do it.`],
        ['“Stomach Botox” for weight loss', `In 2023, 87 people got botulism after these injections at two hospitals in Istanbul and Izmir. Europe’s disease agency ${a('ecdc', 'advised people to avoid the treatment')} in Türkiye. Antalya was not named.`]
      ] },
      { type: 'cards', h: 'Botox and fillers', intro: 'Quick is not the same as minor.', items: [
        { icon: 'info', t: 'Botox is a medicine', x: 'A qualified prescriber should see you in person first. Ask who that is.' },
        { icon: 'tag', t: 'Know the product', x: 'Ask for the brand and batch, and watch the pack being opened.' },
        { icon: 'clock', t: 'Mostly temporary', x: 'Most fillers fade and need repeating. Never use filler or silicone to shape the body.' },
        { icon: 'heart', t: 'Rare but serious', x: 'Filler in a blood vessel can cause skin death, stroke or blindness. Sudden pain, pale skin or changes in sight: call 112.' }
      ] },
      { type: 'text', h: 'The honest part', html: `<p>The UK government knows of ${a('fcdo', 'seven British people who died in Türkiye in 2025')} after medical procedures. About 1.5 million people came to Türkiye for health care in 2024. How often things go wrong is not known: nobody publishes a reliable complication rate for Antalya. Be wary of anyone who tells you theirs is zero.</p><p>Many problems start after you land. A wound that swells, leaks or won’t close weeks later needs a doctor. Tell them where you had surgery.</p><p><strong>Sudden breathlessness, chest pain, coughing blood or collapse: call 112.</strong> One leg that is swollen or sore needs a doctor the same day.</p>` }
    ],
    ask: ['Can I meet the surgeon who will operate, not just a coordinator, before I pay?', 'Are you a plastic surgery specialist? How many of these did you do last year?', 'What are your infection and re-operation rates?', 'Does the hospital have intensive care?', 'Who pays if I need a second operation, a hotel or a new flight?'],
    flags: ['Surgery sold as part of a holiday package', 'Several big operations in one session, offered as a deal', 'Paid influencers doing the talking', 'No cooling-off time', 'Pressure to pay cash today'],
    faq: [
      ['Can I combine surgery with a beach holiday?', 'Holiday first, surgery second. The NHS says a holiday straight afterwards raises the risk of problems. You’ll need rest, with no sunbathing, swimming, alcohol or long sightseeing days.'],
      ['Will the NHS or my insurer fix problems at home?', 'The NHS treats emergencies, but usually not results you’re unhappy with. Standard travel insurance does not normally cover planned surgery or its complications. Ask about specialist cover, in writing.'],
      ['How long should I stay in Antalya?', 'At least as long as the flying gap above, and until your stitches and first check are done. The international society ISAPS suggests staying near the clinic for at least a week, depending on the operation.'],
      ['Do you work with any clinics?', 'No. We take no commission, we don’t pass on your details and nobody can pay to appear here.']
    ],
    sources: src('abroad', 'nose', 'breast', 'lipo', 'tuck', 'eyelid', 'face', 'fat', 'choosing', 'filler', 'ecdc', 'fcdo', 'fcdoHospital', 'caa', 'cdc', 'isaps', 'bapras', 'baaps', 'pe').concat([aaNews])
  },
  {
    slug: 'dental-treatment', nav: 'Dental treatment', photo: 'commons-dental-chair-example',
    title: 'Dental treatment in Antalya', sub: 'Crowns, veneers and implants, and why the calendar matters',
    seo_title: 'Dental Treatment in Antalya: What to Know',
    seo_description: 'Crowns, veneers and implants in Antalya: how many trips you need, how long they last, when you can fly and the questions to ask before drilling.',
    card: 'Crowns, veneers, implants, and how many trips you need.',
    lead: 'Teeth are the top reason people travel to Antalya for care. The good results come from slow, planned work. The regrets come from healthy teeth cut down in a hurry.',
    glance: [['8–10 years', 'how long a crown or veneer normally lasts'], ['2 visits', 'about two weeks apart for a crown, in NHS practice'], ['3–6 months', 'for an implant to heal into the bone'], ['72 hours', 'at the very least before flying after an implant. A week is better']],
    blocks: [
      { type: 'cards', h: 'Three treatments, three commitments', items: [
        { icon: 'sparkle', t: 'Veneer', x: 'A thin new front for a tooth. Some enamel is taken off. It can chip or come loose.' },
        { icon: 'star', t: 'Crown', x: 'A cap over the whole tooth. Much more tooth is cut away, for good. Not a good idea on healthy teeth just for looks.' },
        { icon: 'check', t: 'Implant', x: 'A titanium screw that holds a new tooth. Allow at least a year from start to finish. A bone graft adds at least four months.' }
      ] },
      { type: 'text', h: '“New smile in five days”?', html: `<p>Whitening or a few fillings can fit a short trip. Implants usually can’t: the screw goes in on one visit and the final tooth ${a('implants', 'three to six months later')}. If someone promises everything in one stay, ask exactly what is temporary.</p><p>Do the sums over a lifetime too. A set of crowns at 25 may need replacing ${a('crowns', 'every eight to ten years')}, and each round is bigger work than the last.</p>` },
      { type: 'table', h: 'Before you fly', intro: `Only if there is no pain, swelling or bleeding. From a ${a('dentalFly', 'review in the British Dental Journal')} whose authors call the evidence limited.`, head: ['Treatment', 'Wait at least'], rows: [['Filling', '24 hours'], ['Simple extraction', '24 to 48 hours'], ['Surgical extraction, implant or root canal', '72 hours'], ['Bone graft', '2 weeks'], ['Sinus lift', '6 weeks is recommended. If you can’t avoid the flight, 2 weeks, and only after asking your surgeon']], note: 'These are minimums. The same paper recommends a week after most dental work.' },
      { type: 'text', h: 'What can go wrong', html: `<p>Too much drilling can hurt or kill the nerve. A bad bite can mean visit after visit. Implants can get infected or fail to join the bone, and smokers lose far more of them. In a survey of 1,000 UK dentists, ${a('bda', 'most had seen patients with problems')} after treatment abroad, mostly crowns and implants. That tells you what goes wrong, not how often.</p><p>After an implant or extraction, <strong>bleeding that won’t stop after 30 minutes of firm pressure needs an emergency department.</strong> Swelling that makes it hard to breathe or swallow: call 112.</p>` }
    ],
    ask: ['Do I need crowns, or would whitening, straightening or veneers do?', 'How much healthy tooth will you remove? Show me on the X-ray.', 'What is temporary, and what is final, when I fly home?', 'Which implant brand and part numbers go on my records?', 'What does the guarantee cover, and who pays for flights?'],
    flags: ['A plan and price from selfies, before any exam', 'Crowns on healthy teeth “for the look”', 'Gum disease ignored', 'Twenty teeth in two days', 'Pressure to sign on the first visit'],
    faq: [
      ['How many days do I need for crowns or veneers?', 'Clinics vary. In NHS practice it takes two visits about two weeks apart, with temporaries in between. Whatever the plan, leave a spare day for a bite check after the final fit.'],
      ['Can I get implants in one trip?', 'You can have the screws placed in one trip, but the bone usually needs three to six months before the final teeth. Most people need two trips.'],
      ['Where can I see an emergency dentist?', 'The public Antalya Oral and Dental Health Hospital in Kepez has an on-duty emergency dentist. Hours are not published, so phone first. You’ll find it in our <a href="/health/hospitals/">hospital finder</a>.'],
      ['What records should I take home?', 'X-rays, the treatment plan, the materials used, implant brand and part numbers, and the dentist’s name and registration. Your own dentist will need them.']
    ],
    sources: src('crowns', 'implants', 'implantCare', 'dentalFly', 'gdc', 'ohf', 'bda', 'fcdo').concat([interview])
  },
  {
    slug: 'eye-treatment', nav: 'Eye treatment', photo: 'konyaalti-coast',
    title: 'Eye treatment in Antalya', sub: 'Laser, lens replacement and cataract surgery',
    seo_title: 'Laser Eye Surgery & Cataracts in Antalya',
    seo_description: 'Laser eye surgery, lens replacement or cataract surgery in Antalya: who it suits, success and risk figures, when you can swim and when you can fly.',
    card: 'Laser, lens or cataract: who it suits and when you can swim.',
    lead: 'Eye surgery heals fast, which makes it look like an easy add-on to a holiday. The check-ups are the part you can’t skip.',
    glance: [['95%+', 'are satisfied after laser surgery'], ['1 in 10', 'may need a second laser treatment'], ['1 in 500', 'risk of permanent, serious sight loss with lens replacement'], ['2 weeks+', 'out of the water after LASIK, to be safe']],
    blocks: [
      { type: 'cards', h: 'Which one is which?', items: [
        { icon: 'sun', t: 'Laser (LASIK, PRK, SMILE)', x: 'Reshapes the front of the eye. For over-18s whose prescription has been steady for two years.' },
        { icon: 'sparkle', t: 'Lens replacement', x: 'Swaps your natural lens for an artificial one so you need glasses less. Generally for people over 50.' },
        { icon: 'info', t: 'Cataract surgery', x: 'The same kind of swap, done because the lens has gone cloudy. You may still need glasses.' }
      ] },
      { type: 'text', h: 'The numbers worth knowing', html: `<p>The UK’s eye surgeons say ${a('laser', 'over 95% of laser patients are satisfied')}, up to 1 in 10 need more surgery and fewer than 1 in 5,000 end up needing a corneal transplant. Dry eyes, glare and halos are common at first and usually fade within months.</p><p>${a('lens', 'Lens replacement')} is a bigger step: about 1 in 500 people permanently lose serious sight, and the risk of a detached retina goes up for years. If you’re under 50 and short-sighted, ask why laser wouldn’t do.</p>` },
      { type: 'table', h: 'Back to normal', intro: 'Sources disagree on some of these, so we show the more careful one.', head: ['', 'Laser (LASIK)', 'Cataract or lens replacement'], rows: [['Work', 'Often the next day. About a week for surface laser (PRK)', 'Ask your surgeon'], ['Driving', 'Not on the day. After that, only once your surgeon says you see well enough. With surface laser that can take a week or longer', 'Not on the day. After that, only once your sight is back to normal and your surgeon agrees'], ['Swimming', '2 weeks or more', 'Up to 4 weeks'], ['Flying', 'No effect on healing, says the US academy', 'A week, to be careful. Some surgeons allow the next day']] },
      { type: 'warn', h: 'Two things never to risk', items: [
        ['A gas or air bubble in the eye', 'After some retina operations the surgeon leaves a bubble inside. Flying with it can blind you. Don’t fly until your surgeon confirms it has gone.'],
        ['Skipping the check-ups', 'Go to every review before you leave Antalya, even if your eyes feel perfect.']
      ] },
      { type: 'text', h: 'Get help the same day if', html: '<p>your eye gets more painful, redder, more sensitive to light or blurrier, or you see <strong>sudden flashes, a shower of new floaters or a dark curtain</strong> across part of your view. That last group can mean the retina is coming loose, and hours matter.</p>' }
    ],
    ask: ['Am I better suited to laser, lens replacement or neither? Why?', 'What is your own re-treatment rate, and your rate of serious sight loss?', 'Who measures my eyes, and will I meet the surgeon before the day?', 'How many check-ups will I have before I fly?', 'Can I take my pre-surgery eye measurements home?'],
    flags: ['No one asks about dry eyes, contact lenses or your prescription history', 'Lens replacement pushed on a younger patient', 'No check-up booked for the day after', 'A “today only” price'],
    faq: [
      ['When can I swim after laser eye surgery?', 'UK surgeons mostly say a week. The American academy says at least two weeks after LASIK. On a beach holiday, go with the longer one, and keep sand and sun cream out of your eyes.'],
      ['Can I fly after cataract surgery?', 'The American academy says most people could fly the next day. The UK aviation authority asks for a week after operations inside the eye. The bigger point is being near your surgeon for the first check-ups.'],
      ['Is it better to do it at the start or end of a trip?', 'Near the start, so the early check-ups happen in person, but only if you’re happy to spend the rest of the trip out of the water.'],
      ['Why should I keep my old measurements?', 'Laser changes the shape of your eye, which makes later cataract and glaucoma tests harder to read. Your future eye doctor will want the “before” numbers.']
    ],
    sources: src('laser', 'lens', 'cataract', 'aaoSwim', 'aaoFly', 'aaoLasik', 'caa', 'fcdo')
  },
  {
    slug: 'check-a-clinic', nav: 'Check a clinic', photo: 'hadrians-gate',
    title: 'How to check a clinic in Antalya', sub: 'Six checks to do before you pay a deposit',
    seo_title: 'How to Check a Clinic in Antalya Before Paying',
    seo_description: 'Is that Antalya clinic real and authorised? Six checks: the Ministry’s lists, the certificate, the doctor, insurance, a written quote and your aftercare.',
    card: 'Six checks to do before you send a deposit.',
    lead: 'A nice Instagram page tells you nothing about a clinic. These checks take about half an hour, and you can do all of them from your sofa.',
    glance: [['1 list', 'the Ministry’s, updated 25 November 2026'], ['1 certificate', 'for treating patients from abroad'], ['24/7', 'official help line: +90 850 288 38 38'], ['2 weeks', 'the usual cooling-off time in the UK. Take it']],
    blocks: [
      { type: 'steps', h: 'Six checks', items: [
        ['Find the clinic on the Ministry’s list', `Türkiye’s Ministry of Health publishes lists of ${a('lists', 'hospitals, medical centres and practices')} authorised to treat patients from abroad. Search for the legal name on the licence, not the brand.`],
        ['Ask for the certificate', 'It’s called the International Health Tourism Authorization Certificate. Authorised places must show it on their website and use the HealthTürkiye logo. Agencies need their own.'],
        ['Match the names', 'The name on the certificate, the invoice, the bank account and the door should be the same. If the money goes to a person or a different company, stop.'],
        ['Talk to the doctor', 'Ask for the full name and specialty of the person who will treat you, and a video call with them. A coordinator can’t give medical advice.'],
        ['Ask about complication insurance', `Turkish rules say clinics and hospitals must insure ${a('tourLaw', 'operations on health tourists')} done in an operating theatre against complications. Ask for the policy, and read what it leaves out.`],
        ['Get it all in writing', 'What’s included, what’s not, the refund rule, aftercare and who pays if you need more surgery. You’re entitled to an itemised invoice.']
      ] },
      { type: 'text', h: 'What a badge does and doesn’t mean', html: `<p>An authorisation means the place meets the state’s rules. A quality mark such as JCI means it passed an audit. Neither promises you a good result: the ${a('cdc', 'US CDC')} says so about quality marks. Reviews don’t either: they can be bought, and few people post about problems that turned up six months later.</p>` },
      { type: 'split', photo: 'commons-emergency-ambulance-turkiye', title: 'If something goes wrong here', html: '<p>In an emergency, call 112 first. Otherwise ring the clinic’s doctor, then the Ministry’s international patient line on <a href="tel:+908502883838">+90 850 288 38 38</a>, open day and night in six languages. Keep every paper, photo and message.</p>', href: '/health/hospitals/', link: 'Find a hospital' },
      { type: 'text', h: 'Insurance, in plain words', html: `<p>European and UK health cards (EHIC and GHIC) ${a('fcdo', 'don’t work in Türkiye')}. Normal travel insurance usually leaves out surgery you planned, and any problems from it. Tell your insurer what you’re having done, and get their answer by email.</p><p>Your embassy can’t pay bills and usually can’t help in a dispute with a clinic.</p>` }
    ],
    ask: ['What is the legal name on your licence and certificate?', 'Which hospital will I be treated in, and is it on the Ministry’s list?', 'Who is my doctor, and when do we speak?', 'What happens if I change my mind the day before?', 'Can I have my full records in English before I leave?'],
    flags: ['The address is a hotel, an office or “sent after payment”', 'They won’t name the hospital or the doctor', 'Deposit by crypto, gift card or to a private account', 'Perfect reviews, all from the same month', 'A quote with no exam'],
    faq: [
      ['Does Travel Antalya check clinics?', 'No. We list licensed hospitals from the Antalya Health Directorate with their address and phone number, in alphabetical order. That isn’t a recommendation, and we have not inspected any of them.'],
      ['Can I trust an agency that arranges everything?', 'Some are authorised and some are not. An agency needs its own certificate and should name the hospital that treats you. Check both on the Ministry’s lists.'],
      ['Should I pay a deposit?', 'Only after you know the legal name, the doctor and the refund rule. Pay by card if you can, so you have a way to dispute it.'],
      ['Is cheaper always worse?', 'No. A low price can just reflect lower costs. But a price far below everyone else’s has to come from somewhere, so ask where.']
    ],
    sources: src('lists', 'ht', 'tourLaw', 'adLaw', 'fcdo', 'fcdoHospital', 'checklist', 'abroad', 'choosing', 'cdc', 'rcs')
  },
  {
    slug: 'flying-home', nav: 'Flying & recovering', photo: 'commons-antalya-airport-ayt-turkey-feb-2022',
    title: 'Flying home and recovering in Antalya', sub: 'When you can fly, and gentle days until then',
    seo_title: 'When Can You Fly After Surgery in Antalya?',
    seo_description: 'How long to wait before flying after surgery, dental or eye treatment in Antalya, the warning signs of a clot, and calm, shady places to recover.',
    card: 'How long to wait before a flight, and calm places to heal.',
    lead: 'Book a ticket you can change. Healing doesn’t follow a timetable, and a clinic that promises a fly-home date before operating is guessing.',
    glance: [['24–72 hours', 'at the very least after most dental work. A week is better'], ['5–7 days', 'after breast surgery or liposuction'], ['7–10 days', 'after surgery on the face'], ['10 days+', 'after a tummy tuck or other abdominal surgery']],
    blocks: [
      { type: 'table', h: 'How long to wait', intro: 'The shortest waits given by medical and aviation sources. If your surgeon says longer, go by that. If they say shorter, ask why.', head: ['After', 'Wait at least', 'Who says so'], rows: [
        ['Filling', '24 hours', a('dentalFly', 'British Dental Journal')], ['Implant, surgical extraction, root canal', '72 hours', a('dentalFly', 'British Dental Journal')], ['Sinus lift', '6 weeks recommended, never under 2', a('dentalFly', 'British Dental Journal')], ['Breast surgery, liposuction', '5 to 7 days', a('abroad', 'NHS')], ['Nose, eyelids, facelift', '7 to 10 days', a('abroad', 'NHS')], ['Operation inside the eye', '1 week. With a gas or air bubble in the eye, not until your surgeon confirms it has gone', a('caa', 'UK aviation authority')], ['Tummy tuck', '10 days', `${a('caa', 'UK aviation authority')}, ${a('cdc', 'US CDC')}`], ['Hair transplant', 'No official figure', 'Ask your surgeon']
      ], note: 'For fillings, extractions and implants the paper recommends a week. Airlines can ask for a letter from your doctor. Check before you travel to the airport.' },
      { type: 'warn', h: 'Know the signs of a clot', items: [
        ['In the leg', `Throbbing pain or swelling in ${a('dvt', 'one leg')}, usually the calf or thigh. See a doctor the same day.`],
        ['In the lungs', `Sudden breathlessness, chest pain, coughing blood or fainting. ${a('pe', 'It’s an emergency')}: call 112.`]
      ] },
      { type: 'text', h: 'On the plane', html: '<p>Surgery and long flights both raise the risk of clots, and together they raise it more. Wear loose clothes, drink water, skip the alcohol, move your feet every half hour and stand up about once an hour. Ask your surgeon whether you need compression socks or medicine.</p>' },
      { type: 'places', h: 'Calm places for slow days', intro: 'For when your surgeon says short walks are fine. Go early or late, stay in the shade and out of the water.', items: [
        { href: '/things-to-do/karaalioglu-park/', photo: 'commons-karaalioglu-park-antalya-turkey-feb-2022-vista', t: 'Karaalioğlu Park', x: 'Shady paths and benches above the sea, next to the old town.' },
        { href: '/things-to-do/konyaalti-beach/', photo: 'konyaalti-beach', t: 'Konyaaltı seafront', x: 'A long, flat walk with cafés all the way.' },
        { href: '/things-to-do/kaleici-old-town/', photo: 'kaleici-marina', t: 'Kaleiçi harbour', x: 'A seat and a view of the boats. Mind the cobbles and steps.' }
      ] },
      { type: 'text', h: 'Picking a month and a bed', html: '<p>June to September is hot, which makes resting outdoors and wearing compression clothes harder. <a href="/blog/antalya-weather-by-months-what-to-expect-before-you-visit/">Spring and autumn</a> are kinder. Choose somewhere quiet with a lift and a pharmacy nearby, close to your clinic rather than close to the beach. Our <a href="/distances/">distance tool</a> shows the drive, and the <a href="/where-to-stay/">area quiz</a> helps with the rest.</p>' }
    ],
    ask: ['What date do you think I can fly, and what would change it?', 'Will you write a fit-to-fly letter?', 'Do I need compression socks or blood thinners?', 'Who takes out my stitches, and when?', 'Which hospital should I go to at night?'],
    flags: ['Return flight booked for you the day after surgery', 'Nobody asks how long your flight is', 'No check-up before you leave', 'They’d let you travel alone after a general anaesthetic'],
    faq: [
      ['Can I sunbathe while I recover?', 'No. The NHS says to avoid sunbathing after surgery, along with alcohol, swimming and long sightseeing days. Cover up, use shade and ask your surgeon about scars and sun cream.'],
      ['Should someone come with me?', 'Yes, if you’re having more than minor dental work. You’ll need help with bags, medicines and getting to the clinic, and someone who can call for help.'],
      ['What should I carry on the plane?', 'Your records in English, your medicines in their original boxes and a list of them, your surgeon’s number, and your insurance details. Keep them in your hand luggage.'],
      ['What if I feel ill once I’m home?', 'See a doctor straight away and tell them what you had done and where. Some infections show up weeks later.']
    ],
    sources: src('abroad', 'caa', 'cdc', 'dentalFly', 'aaoFly', 'dvt', 'pe', 'fcdoHospital', 'bapras')
  }
];
// "Keep planning" cards: the two safety pages first, then a treatment page.
const RELATED = { 'hair-transplant': ['check-a-clinic', 'flying-home', 'cosmetic-surgery'], 'cosmetic-surgery': ['check-a-clinic', 'flying-home', 'hair-transplant'], 'dental-treatment': ['check-a-clinic', 'flying-home', 'eye-treatment'], 'eye-treatment': ['check-a-clinic', 'flying-home', 'dental-treatment'], 'check-a-clinic': ['flying-home', 'cosmetic-surgery', 'dental-treatment'], 'flying-home': ['check-a-clinic', 'cosmetic-surgery', 'eye-treatment'] };
for (const p of pages) { p.checked = checked; p.related = RELATED[p.slug].map(s => { const r = pages.find(x => x.slug === s); return { slug: r.slug, nav: r.nav, card: r.card, photo: r.photo }; }); }

// The hospital finder page (/health/hospitals/).
const hospitals = {
  checked, photo: 'commons-akseki-state-hospital-2',
  faq: [
    ['What number do I call for an ambulance in Antalya?', 'Call 112. It’s free from any phone and works day and night for ambulance, police and fire. If you can’t make yourself understood, ask hotel staff or anyone nearby to make the call.'],
    ['Will a hospital treat me if I can’t pay first?', 'In an emergency, yes. Turkish rules say emergency patients must be accepted and treated without conditions or delay, and the bill comes once you’re stable. For anything else, private hospitals can ask for payment up front.'],
    ['Does my EHIC or GHIC card work?', 'No. European and UK health cards aren’t valid in Türkiye. You need travel insurance. Ring your insurer early and keep every receipt.'],
    ['Where do I find a pharmacy at night?', 'Pharmacies take turns to stay open. The Antalya Chamber of Pharmacists lists the ones on duty by district. The word to look for is Eczane.'],
    ['Will they accept my prescription from home?', 'British prescriptions aren’t accepted in Turkish pharmacies. A hospital here may be able to write a local one. Bring enough for your whole trip, in the original boxes.'],
    ['Is this list a recommendation?', 'No. It’s in alphabetical order, nobody can pay to be on it and we haven’t inspected these places. Details change, so ring before you travel unless it’s an emergency.']
  ],
  sources: src('private', 'foreign', 'tourLaw', 'fcdo', 'usa', 'pharmacy', 'heat', 'food', 'thp', 'ht')
};
// The section's front page (/health/).
const hub = {
  checked,
  faq: [
    ['How many people come to Antalya for treatment?', 'The province’s health director counted about 150,000 people who came for planned care in 2025, and about 506,000 visitors who needed a doctor while they were here. Dental care was the most requested treatment.'],
    ['Do doctors in Antalya speak English?', 'Some do, but don’t count on it. Many private hospitals have an international patient desk. Our <a href="/health/hospitals/">hospital finder</a> shows which ones say so on their own site. Ring first and ask for your language.'],
    ['Is it safe to have treatment here?', 'There are well-equipped hospitals and there are careless operators, as in most places. No reliable complication rate exists for Antalya, so judge the hospital, the doctor and the aftercare. <a href="/health/check-a-clinic/">Our six checks</a> are the place to start.'],
    ['Do I need special insurance?', 'For a holiday, normal travel insurance with medical cover. For planned treatment, normal policies usually don’t pay if it goes wrong, so ask about specialist cover before you book.']
  ],
  sources: src('fcdo', 'adLaw', 'lists', 'private', 'abroad', 'fcdoHospital').concat([interview])
};
// Headings, buttons and the finder's wording live in lib/health-i18n/en.js.
const links = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v[1]]));
const ui = require('../lib/health').fillLinks(require('../lib/health-i18n/en').ui, links);
// `sources` is for the German and Russian versions, see _data/healthI18n.js.
const sources = { ...S, interview: [interview.label, interview.url], aaNews: [aaNews.label, aaNews.url] };
module.exports = { pages, hospitals, hub, checked, links, ui, sources };
