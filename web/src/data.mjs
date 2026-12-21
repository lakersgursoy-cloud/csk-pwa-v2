// data.mjs — sitenin TEK veri kaynağı. Sayfalar ve bileşenler yalnızca buradan okur.
// Buraya onaylanmamış bilgi (isim, ücret, sonuç, sayı, yorum) EKLENMEZ.
//
// ŞEKİL (hepsi adlandırılmış export, ayrıca default export hepsini tek nesnede toplar)
//
// site        { name, tagline, city, baseUrl, lang, phoneDisplay, phoneE164, whatsappNumber,
//               slogan, sloganLines[2], motto, lines{herSeviye, herKulac, yerYesil, tekArma},
//               since{year, lessons, club}, footerNote, defaultDescription, crest{src,width,height}, crestSmall{…} }
// routes      { home, programlar, minikler, … notFound }  → kök-mutlak yol ("/programlar/")
// nav         [{ label, path, section, desktop? }]  üst ve alt menü (desktop:false → masaüstü üst bantta yok); section = sayfa nesnesindeki `section`
// legalNav    [{ label, path, section }]            alt banttaki yasal metin bağlantıları
// photos      { anahtar: null | { src, width, height, alt } }   null = fotoğraf henüz yok
// messages    { anahtar: "WhatsApp'a ön-dolu mesaj" }           layout.waLink(mesaj) ile bağlantıya çevrilir
// programmes  [{ id, path, section, name, tag, audience('cocuk'|'yetiskin'|'takim'), isChild, hasLevels,
//               teachesFromScratch, groupMax|null, durationMin|null, schedule[{days,time,text}], venueIds[],
//               venuesLabel, lead, waMessage, waLabel, contactText,
//               — türetilenler —
//               facts[{icon,label,value,text,short?{label,value}}]   "Kısaca" kartı ve kart satırları
//               listLines[{icon,text}]                               tesis sayfasındaki kısa satırlar }]
//               Sayı ve saatler RAW içindeki alanlardan okunur; facts/listLines/lead elle yazılmaz.
// programmeById   { id: programme }
// extras      { altyapi{name,tag,schedule[],facts[]}, sporcuOzelDers{name,tag,facts[],waMessage} }
// copy        { venuesLead }                        veriden kurulan ortak cümleler
// homeCards   [{ id, title, pill, facts[{icon,text}], waMessage }]   ana sayfadaki "Kim yüzecek?" dört kartı
// venues      [{ id, path, name, place, address, tag, restriction|null, lead, locative, photoKey, photo,
//               mapQuery, mapUrl, programmeIds[], waMessage, waLabel, contactTitle, contactText }]
// venueById   { id: venue }
// promise     { eyebrow, title, quote, items[{value,label}] }
// steps       [{ n, title, text }]
// levels      ["Kıvılcım", …]            çocukların sırayla geçtiği beş seviye
// hours       [{ label, value }]
// timeline    [{ date, title, text }]    kulüp sayfasındaki kısa hikâye
// price       { eyebrow, text, cta }     ücret alanı (rakam YOK)

const BASE_URL = 'https://www.cukurambarsporkulubu.com';

export const site = {
  name: 'Çukurambar Spor Kulübü',
  tagline: 'Yüzme · Ankara',
  city: 'Ankara',
  baseUrl: BASE_URL,
  lang: 'tr',
  phoneDisplay: '0530 853 18 55',
  phoneE164: '+905308531855',
  whatsappNumber: '905308531855',
  slogan: 'Yüzme bir başlangıç. Gerisi karakter.',
  sloganLines: ['Yüzme bir başlangıç.', 'Gerisi karakter.'],
  motto: 'Non Frangor — Kırılmam.',
  lines: {
    herSeviye: 'Her seviyeye bir kulvar.',
    herKulac: 'Her kulaç bir iz bırakır.',
    yerYesil: 'Yer yeşil. Gök beyaz.',
    tekArma: 'Tek arma. Üç tesis.',
  },
  since: { year: '2022', lessons: '24 Temmuz 2022', club: '27 Şubat 2023' },
  footerNote:
    'Çukurambar Spor Kulübü · Ankara. Dersler 24 Temmuz 2022’den, tescilli kulüp 27 Şubat 2023’ten beri.',
  defaultDescription:
    'Çukurambar Spor Kulübü: 4 yaştan yetişkine, Ankara’da üç tesiste yüzme dersleri. Bilgi için WhatsApp’tan yaz.',
  crest: { src: '/assets/arma.png', width: 851, height: 1000 },
  crestSmall: { src: '/assets/arma-160.png', width: 136, height: 160 },
};

export const routes = {
  home: '/',
  programlar: '/programlar/',
  minikler: '/programlar/minikler/',
  gelisim: '/programlar/gelisim/',
  yetiskinBireBir: '/programlar/yetiskin-bire-bir/',
  yetiskinTeknikGrup: '/programlar/yetiskin-teknik-grup/',
  masters: '/programlar/masters/',
  yarisTakimi: '/yaris-takimi/',
  tesisler: '/tesisler/',
  orAn: '/tesisler/or-an/',
  hosdere: '/tesisler/hosdere/',
  sogutozu: '/tesisler/sogutozu/',
  kulup: '/kulup/',
  iletisim: '/iletisim/',
  araclar: '/araclar/',
  blog: '/blog/', // canlı sitedeki adresle aynı; yazılar /post/<slug>/, kategoriler /blog/categories/<slug>/
  gizlilik: '/privacy-policy/', // canlı sitedeki adresle aynı
  kvkk: '/kvkk/',
  notFound: '/404.html',
};

// section değerleri: 'home' | 'programlar' | 'tesisler' | 'takim' | 'kulup' | 'araclar' | 'blog' | 'iletisim' | 'none'
export const nav = [
  { label: 'Programlar', path: routes.programlar, section: 'programlar' },
  { label: 'Tesisler', path: routes.tesisler, section: 'tesisler' },
  { label: 'Yarış takımı', path: routes.yarisTakimi, section: 'takim' },
  { label: 'Kulüp', path: routes.kulup, section: 'kulup' },
  { label: 'Araçlar', path: routes.araclar, section: 'araclar', desktop: false }, // üst bantta yer yok (≥1280'de iki satıra iter); menü ve alt bantta var
  { label: 'Blog', path: routes.blog, section: 'blog' },
  { label: 'İletişim', path: routes.iletisim, section: 'iletisim' },
];

// Alt banttaki yasal metin bağlantıları (sayfalar: src/pages/legal.mjs, metinler: src/content/legal/).
export const legalNav = [
  { label: 'Gizlilik Politikası', path: routes.gizlilik, section: 'gizlilik' },
  { label: 'KVKK Bilgilendirmesi', path: routes.kvkk, section: 'kvkk' },
];

// Fotoğraflar. null olanlar henüz yok; dosyayı src/assets/ içine koyup buradaki anahtarı doldur (README’ye bak).
export const photos = {
  orAn: { src: '/assets/or-an-havuz.webp', width: 720, height: 405, alt: 'Or-An MoveOn havuzu' },
  sogutozu: { src: '/assets/sogutozu-havuz.webp', width: 720, height: 540, alt: 'Söğütözü Grand Mercure havuzu' },
  hosdere: null, // hosdere-havuz.webp
  takim: null, // takim.webp
  antrenorler: null, // antrenorler.webp
  minikler: null, // minikler-grup.webp
  gelisim: null, // gelisim-grup.webp
};

// WhatsApp ön-dolu mesajları (tasarımlardaki metinler).
export const messages = {
  minikler: 'Merhaba, 4–7 yaş (Minikler) için bilgi almak istiyorum.',
  gelisim: 'Merhaba, 7–12 yaş (Gelişim) için bilgi almak istiyorum.',
  yetiskin: 'Merhaba, yetişkin yüzme dersleri için bilgi almak istiyorum.',
  yetiskinBireBir: 'Merhaba, yetişkin bire bir yüzme dersi için bilgi almak istiyorum.',
  yetiskinTeknikGrup: 'Merhaba, yetişkin teknik grup için bilgi almak istiyorum.',
  masters: 'Merhaba, Masters 25+ için bilgi almak istiyorum.',
  yarisTakimi: 'Merhaba, yarış takımı seçmeleri için bilgi almak istiyorum.',
  sporcuOzelDers: 'Merhaba, sporcu özel ders için randevu almak istiyorum.',
  orAn: 'Merhaba, Or-An (MoveOn) için yer sormak istiyorum.',
  hosdere: 'Merhaba, Hoşdere (Portakal Çiçeği Rezidans) için yer sormak istiyorum.',
  sogutozu: 'Merhaba, Söğütözü (Grand Mercure Ankara) için yer sormak istiyorum.',
};

// Tesis adları: program satırlarındaki "Hoşdere ve Or-An" gibi metinler buradan kurulur.
const VENUE_NAMES = { sogutozu: 'Söğütözü', hosdere: 'Hoşdere', 'or-an': 'Or-An' };
const VENUE_LOCATIVES = { sogutozu: 'Söğütözü’nde', hosdere: 'Hoşdere’de', 'or-an': 'Or-An’da' };
const joinVe = (parts) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ve ${parts[parts.length - 1]}`);
const venueNames = (ids) => joinVe(ids.map((id) => VENUE_NAMES[id]));
/** "Hoşdere ve Or-An’da" */
const venueLocative = (ids) => joinVe(ids.map((id, i) => (i === ids.length - 1 ? VENUE_LOCATIVES[id] : VENUE_NAMES[id])));

// Programların HAM bilgisi. Sayılar ve saatler yalnızca burada yazılır; ekranda görünen bütün satırlar
// (facts, listLines, lead, ana sayfa kartları) aşağıda bu alanlardan türetilir.
//   groupMax: gruptaki en fazla çocuk · durationMin: ders/antrenman süresi (dk) · schedule: [{ days, time }]
//   teachesFromScratch: "Dört adım" ve "Öğrenme sözü" bölümleri bu programın sayfasında gösterilir
const RAW = [
  {
    id: 'minikler',
    path: routes.minikler,
    section: 'programlar',
    name: 'Minikler',
    tag: '4–7 yaş',
    audience: 'cocuk',
    hasLevels: true,
    teachesFromScratch: true,
    groupMax: 8,
    durationMin: 50,
    venueIds: ['hosdere', 'or-an'],
    lead: (p) => `Yüzmeye ilk adım. Küçük grup, ${p.durationMin} dakikalık ders, sana yakın iki tesis.`,
    waMessage: messages.minikler,
    waLabel: 'Minikler için WhatsApp’tan yaz',
    contactText: 'Çocuğunun yaşını yaz; uygun tesisi ve saati biz önerelim.',
  },
  {
    id: 'gelisim',
    path: routes.gelisim,
    section: 'programlar',
    name: 'Gelişim',
    tag: '7–12 yaş',
    audience: 'cocuk',
    hasLevels: true,
    teachesFromScratch: true,
    groupMax: 10,
    durationMin: 50,
    venueIds: ['hosdere', 'or-an'],
    lead: (p) => `${p.tag} için grup dersi. En fazla ${p.groupMax} çocuk, ${p.durationMin} dakikalık ders, sana yakın iki tesis.`,
    waMessage: messages.gelisim,
    waLabel: 'Gelişim için WhatsApp’tan yaz',
    contactText: 'Çocuğunun yaşını yaz; uygun tesisi ve saati biz önerelim.',
  },
  {
    id: 'yetiskin-bire-bir',
    path: routes.yetiskinBireBir,
    section: 'programlar',
    name: 'Yetişkin bire bir',
    tag: 'Üç tesiste',
    audience: 'yetiskin',
    teachesFromScratch: true,
    durationMin: 50,
    venueIds: ['sogutozu', 'hosdere', 'or-an'],
    venuesShort: 'Üç tesiste',
    who: { icon: 'check', label: 'Ders türü', value: 'Bire bir', text: 'Bire bir ders' },
    lead: (p) => `Bire bir ders, ${p.durationMin} dakika. Üç tesisten sana yakın olanında.`,
    waMessage: messages.yetiskinBireBir,
    waLabel: 'Bire bir için WhatsApp’tan yaz',
    contactText: 'Seviyeni yaz; uygun tesisi ve saati biz önerelim.',
  },
  {
    id: 'yetiskin-teknik-grup',
    path: routes.yetiskinTeknikGrup,
    section: 'programlar',
    name: 'Yetişkin teknik grup',
    tag: 'Bilenler için',
    audience: 'yetiskin',
    durationMin: 50,
    venueIds: ['hosdere', 'or-an'],
    who: { icon: 'check', label: 'Kimler için', value: 'Yüzme bilenler', text: 'Yüzme bilenler için' },
    lead: (p) => `Yüzme bilenler için grup dersi. ${p.durationMin} dakika, ${venueLocative(p.venueIds)}.`,
    waMessage: messages.yetiskinTeknikGrup,
    waLabel: 'Teknik grup için WhatsApp’tan yaz',
    contactText: 'Seviyeni yaz; uygun tesisi ve saati biz önerelim.',
  },
  {
    id: 'yaris-takimi',
    path: routes.yarisTakimi, // kendi sayfası: /yaris-takimi/
    section: 'takim',
    name: 'Yarış takımı',
    tag: 'Seçmeyle',
    audience: 'takim',
    durationMin: 90,
    durationNoun: 'antrenman',
    schedule: [{ days: 'Çarşamba ve Cuma', time: '19.00–20.30' }],
    venueIds: ['or-an'],
    venueLabel: 'MoveOn', // "Tesis" yerine yer adı (takım sayfasındaki kutu)
    lead: (p) => `Takıma seçmeyle girilir. Antrenman haftada iki akşam, ${venueLocative(p.venueIds)}.`,
    waMessage: messages.yarisTakimi,
    waLabel: 'Seçmeler için yaz',
    contactText: 'Yaşını ve yüzme geçmişini yaz; gerisini birlikte planlayalım.',
  },
  {
    id: 'masters',
    path: routes.masters,
    section: 'programlar',
    name: 'Masters',
    tag: '25+',
    audience: 'yetiskin',
    schedule: [{ days: 'Çarşamba', time: '20.30–22.00' }],
    venueIds: ['or-an'],
    who: { icon: 'users', label: 'Kimler için', value: '25 yaş ve üstü', text: '25 yaş ve üstü', short: { label: 'Yaş', value: '25+' } },
    lead: (p) => `25 yaş ve üstü yüzücüler için. ${p.schedule[0].text}, ${venueLocative(p.venueIds)}.`,
    waMessage: messages.masters,
    waLabel: 'Masters için WhatsApp’tan yaz',
    contactText: 'Yüzme geçmişini yaz; gerisini birlikte planlayalım.',
  },
];

// Altı programın dışında kalan, yalnızca yarış takımı sayfasında (ve Or-An program listesinde) geçen iki bilgi.
const ALTYAPI_SCHEDULE = [
  { days: 'Cumartesi', time: '11.00–12.30' },
  { days: 'Pazar', time: '15.30–17.00' },
];
const slotText = (s) => `${s.days} ${s.time}`;

/** Ham programdan ekranda görünen satırları kurar. */
function buildProgramme(raw) {
  const p = {
    hasLevels: false,
    teachesFromScratch: false,
    groupMax: null,
    durationMin: null,
    durationNoun: 'ders',
    ...raw,
    isChild: raw.audience === 'cocuk',
    schedule: (raw.schedule || []).map((s) => ({ ...s, text: slotText(s) })),
    venuesLabel: venueNames(raw.venueIds),
  };
  const facts = [];
  const listLines = [];
  if (p.groupMax) {
    const text = `En fazla ${p.groupMax} çocuk`;
    facts.push({ icon: 'users', label: 'Grup', value: text, text, short: { label: 'En fazla', value: `${p.groupMax} çocuk` } });
    listLines.push({ icon: 'users', text });
  }
  if (p.who) facts.push(p.who);
  for (const s of p.schedule) facts.push({ icon: 'calendar', label: s.days, value: s.time, text: s.text });
  if (p.durationMin) {
    const noun = p.durationNoun;
    const label = noun === 'ders' ? 'Ders süresi' : noun.charAt(0).toLocaleUpperCase('tr') + noun.slice(1);
    facts.push({
      icon: 'clock',
      label,
      value: `${p.durationMin} dk`,
      text: `${p.durationMin} dk ${noun}`,
      short: noun === 'ders' ? { label: 'Ders', value: `${p.durationMin} dk` } : undefined,
    });
  }
  // tesis listesindeki kısa satırlar: saat varsa saat (+süre), yoksa süre
  if (p.schedule.length) {
    for (const s of p.schedule) listLines.push({ icon: 'calendar', text: p.durationMin ? `${s.text} · ${p.durationMin} dk` : s.text });
  } else if (p.durationMin) {
    listLines.push({ icon: 'clock', text: `${p.durationMin} dk ${p.durationNoun}` });
  }
  if (p.id === 'yaris-takimi') listLines.push({ icon: 'calendar', text: `Altyapı: ${ALTYAPI_SCHEDULE.map(slotText).join(', ')}` });
  facts.push({ icon: 'pin', label: p.venueLabel || 'Tesis', value: p.venuesShort || p.venuesLabel, text: p.venuesLabel });
  // sıra: kim/grup → saat/süre → tesis (tasarımdaki sıra)
  return { ...p, lead: raw.lead(p), facts, listLines };
}

export const programmes = RAW.map(buildProgramme);

export const programmeById = Object.fromEntries(programmes.map((p) => [p.id, p]));

export const extras = {
  altyapi: {
    name: 'Altyapı',
    tag: 'Takıma hazırlık',
    schedule: ALTYAPI_SCHEDULE,
    facts: ALTYAPI_SCHEDULE.map((s) => ({ icon: 'calendar', text: slotText(s) })),
  },
  sporcuOzelDers: {
    name: 'Sporcu özel ders',
    tag: 'Randevuyla',
    facts: [
      { icon: 'clock', text: '09.00–22.00 arası' },
      { icon: 'check', text: 'Onaylı randevuyla' },
    ],
    waMessage: messages.sporcuOzelDers,
  },
};

// Sık geçen, veriden kurulan cümleler.
const childIds = programmes.find((p) => p.isChild).venueIds;
export const copy = {
  /** "Sana yakın olanı seç. Çocuk grupları Hoşdere ve Or-An’da." */
  venuesLead: `Sana yakın olanı seç. Çocuk grupları ${venueLocative(childIds)}.`,
};

// Ana sayfadaki "Kim yüzecek?" kartları (dört giriş; yetişkin kartı üç programı toplar). Kartlar WhatsApp’a gider.
const cardFacts = (id) => programmeById[id].facts.map(({ icon, text }) => ({ icon, text }));
const pb = programmeById;
export const homeCards = [
  { id: 'minikler', title: pb.minikler.tag, pill: pb.minikler.name, facts: cardFacts('minikler'), waMessage: messages.minikler },
  { id: 'gelisim', title: pb.gelisim.tag, pill: pb.gelisim.name, facts: cardFacts('gelisim'), waMessage: messages.gelisim },
  {
    id: 'yetiskin',
    title: 'Yetişkin',
    pill: 'Bire bir ya da grup',
    facts: [
      { icon: 'check', text: `Bire bir: ${pb['yetiskin-bire-bir'].durationMin} dk, üç tesiste` },
      { icon: 'check', text: `Teknik grup (yüzme bilenler): ${pb['yetiskin-teknik-grup'].durationMin} dk, ${pb['yetiskin-teknik-grup'].venuesLabel}` },
      { icon: 'check', text: `${pb.masters.name} ${pb.masters.tag}: ${pb.masters.schedule[0].text}, ${pb.masters.venuesLabel}` },
    ],
    waMessage: messages.yetiskin,
  },
  {
    id: 'yaris-takimi',
    title: pb['yaris-takimi'].name,
    pill: pb['yaris-takimi'].tag,
    facts: [
      { icon: 'calendar', text: pb['yaris-takimi'].schedule[0].text },
      { icon: 'pin', text: pb['yaris-takimi'].venuesLabel },
    ],
    waMessage: messages.yarisTakimi,
  },
];

const mapUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const venueList = [
  {
    id: 'or-an',
    path: routes.orAn,
    name: VENUE_NAMES['or-an'],
    place: 'MoveOn',
    address: 'İlkbahar Mah. Güneypark Küme Evleri 19B, Çankaya',
    tag: 'Bütün programlar',
    restriction: null,
    lead: 'MoveOn’daki havuzumuz. Miniklerden yarış takımına, bütün programlarımız burada.',
    locative: VENUE_LOCATIVES['or-an'],
    photoKey: 'orAn',
    mapQuery: 'MoveOn İlkbahar Mah. Güneypark Küme Evleri 19B Çankaya Ankara',
    programmeIds: ['minikler', 'gelisim', 'yetiskin-bire-bir', 'yetiskin-teknik-grup', 'yaris-takimi', 'masters'],
    waMessage: messages.orAn,
    waLabel: 'Or-An için yer sor',
    contactTitle: 'Or-An’da sana uyan saati bulalım.',
    contactText: 'Yaşı ve seviyeyi yaz; uygun programı ve saati biz önerelim.',
  },
  {
    id: 'hosdere',
    path: routes.hosdere,
    name: VENUE_NAMES.hosdere,
    place: 'Portakal Çiçeği Rezidans',
    address: 'Aziziye Mah. Pak Sk. No:1, Çankaya',
    tag: 'Çocuk grupları ve yetişkin dersleri',
    restriction: null,
    lead: 'Portakal Çiçeği Rezidans’ın havuzunda çocuk grupları ve yetişkin dersleri veriyoruz.',
    locative: VENUE_LOCATIVES.hosdere,
    photoKey: 'hosdere',
    mapQuery: 'Portakal Çiçeği Rezidans Aziziye Mah. Pak Sk. No:1 Çankaya Ankara',
    programmeIds: ['minikler', 'gelisim', 'yetiskin-bire-bir', 'yetiskin-teknik-grup'],
    waMessage: messages.hosdere,
    waLabel: 'Hoşdere için yer sor',
    contactTitle: 'Hoşdere’de sana uyan saati bulalım.',
    contactText: 'Yaşı ve seviyeyi yaz; uygun programı ve saati biz önerelim.',
  },
  {
    id: 'sogutozu',
    path: routes.sogutozu,
    name: VENUE_NAMES.sogutozu,
    place: 'Grand Mercure Ankara',
    address: 'Beştepeler Mah. Yaşam Cd. 1. Sk. No:7/B',
    tag: 'Yalnızca 18 yaş üstü bire bir',
    restriction: 'Yalnızca 18 yaş üstü bire bir',
    lead: 'Grand Mercure Ankara’nın havuzunda yalnızca 18 yaş üstü bire bir ders veriyoruz.',
    locative: VENUE_LOCATIVES.sogutozu,
    photoKey: 'sogutozu',
    mapQuery: 'Grand Mercure Ankara Beştepeler Mah. Yaşam Cd. 1. Sk. No:7/B',
    programmeIds: ['yetiskin-bire-bir'],
    waMessage: messages.sogutozu,
    waLabel: 'Söğütözü için yer sor',
    contactTitle: 'Söğütözü’nde sana uyan saati bulalım.',
    contactText: 'Seviyeni yaz; uygun saati biz önerelim.',
  },
];

// photo alanı photos kaydından çözülür: photos.hosdere doldurulunca kartlar kendiliğinden fotoğrafı gösterir.
export const venues = venueList.map((v) => ({
  ...v,
  get photo() {
    return photos[v.photoKey] || null;
  },
  mapUrl: mapUrl(v.mapQuery),
}));

export const venueById = Object.fromEntries(venues.map((v) => [v.id, v]));

export const promise = {
  eyebrow: 'Öğrenme sözümüz',
  title: 'Yüzmeyi öğretiriz. Sözümüz yazılı.',
  quote: 'Su korkusu varsa 8 ders, yoksa 5. Öğretilemezse öğrenilene kadar ücretsiz özel ders.',
  items: [
    { value: '8 ders', label: 'Su korkusu varsa' },
    { value: '5 ders', label: 'Su korkusu yoksa' },
    { value: 'Ücretsiz özel ders', label: 'Öğretilemezse, öğrenilene kadar' },
  ],
};

export const steps = [
  { n: 1, title: 'Suyla tanış', text: 'Havuza alışma ve güvenli başlangıç' },
  { n: 2, title: 'Nefesi hisset', text: 'Nefes ritmi ve dengeli vücut pozisyonu' },
  { n: 3, title: 'Kulacı geliştir', text: 'Seviyeye uygun kulaç ve stil gelişimi' },
  { n: 4, title: 'Kendini aş', text: 'İlerlemeyi izleme ve düzenli antrenman' },
];

export const levels = ['Kıvılcım', 'Kanat', 'Yükseliş', 'Uçuş', 'Anka'];

export const hours = [
  { label: 'Hafta içi', value: '10.00–23.00' },
  { label: 'Cumartesi', value: '08.00–20.00' },
  { label: 'Pazar', value: '08.00–21.00' },
];

export const timeline = [
  { date: '24 Temmuz 2022', title: 'İlk ders', text: 'İlk dersimizi bu tarihte verdik.' },
  { date: '27 Şubat 2023', title: 'Tescilli kulüp', text: 'Çukurambar Spor Kulübü olarak tescil edildik.' },
  { date: 'Bugün', title: 'Üç tesis', text: 'Söğütözü, Hoşdere ve Or-An’da aynı arma.' },
];

export const price = {
  eyebrow: 'Ücret',
  text: 'Güncel ücret ve kontenjan için WhatsApp’tan sor.',
  cta: 'WhatsApp’tan sor',
};

export default {
  site,
  routes,
  nav,
  legalNav,
  photos,
  messages,
  programmes,
  programmeById,
  extras,
  copy,
  homeCards,
  venues,
  venueById,
  promise,
  steps,
  levels,
  hours,
  timeline,
  price,
};
