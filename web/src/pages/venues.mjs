// Tesisler: "/tesisler/" dizini + üç tesis sayfası (tek şablon, veri data.mjs’ten).
// Tasarım: B-Tesis-telefon / B-Tesis-masaustu (Or-An örneği).
export default function venues({ data, layout, components: c }) {
  const { site, routes, programmes, programmeById } = data;

  // Türkçe sayı sözcükleri (program sayısına göre giriş cümlesi kurmak için)
  const ALL = { 2: 'İkisi de', 3: 'Üçü de', 4: 'Dördü de', 5: 'Beşi de', 6: 'Altısı da' };
  const PART = { 2: 'ikisi', 3: 'üçü', 4: 'dördü', 5: 'beşi' };
  const TOTAL = { 2: 'İki', 3: 'Üç', 4: 'Dört', 5: 'Beş', 6: 'Altı' };
  const lowerFirst = (s) => s.charAt(0).toLocaleLowerCase('tr') + s.slice(1);

  // Program satırı: ad + etiket + ikonlu satırlar + program sayfasına bağlantı
  const progItem = (p, lines) => `<li class="venue-progs__item">
<div class="venue-progs__head"><h3 class="venue-progs__title">${c.t(p.name)}</h3>${c.pill(p.tag)}</div>
${c.factList(lines)}
${c.arrowLink({ href: p.path, label: 'Programı gör', className: 'venue-progs__link', attrs: { 'aria-label': `${p.name} programını gör` } })}
</li>`;

  const progList = (items) =>
    `<ul class="venue-progs venue-progs--n${Math.min(items.length, 6)}">\n${items.join('\n')}\n</ul>`;


  /* ---------- tek tesis ---------- */
  const venuePage = (v) => {
    const progs = v.programmeIds.map((id) => programmeById[id]);
    const n = progs.length;
    const all = n === programmes.length;
    const hasTeam = progs.some((p) => p.audience === 'takim');

    let where;
    if (v.restriction) where = `${v.locative} ${lowerFirst(v.restriction)} ders var.`;
    else if (all) where = `${ALL[n] || 'Bütün programlar'} ${v.locative}.`;
    else if (PART[n] && TOTAL[programmes.length]) where = `${TOTAL[programmes.length]} programdan ${PART[n]} ${v.locative}.`;
    else where = `${v.locative} ${n} program var.`;
    const progLead = `${where} Ders saatini birlikte belirleriz${hasTeam ? '; takım saatleri sabit' : ''}.`;

    const others = data.venues.filter((o) => o.id !== v.id);

    const html = `
<section class="section section--crumb">
${c.pageHero({
  crumbs: [{ label: 'Ana sayfa', path: routes.home }, { label: 'Tesisler', path: routes.tesisler }, { label: v.name }],
  pillText: v.tag,
  title: v.name,
  lead: v.lead,
})}
<div class="container container--panel venue-top${v.photo ? '' : ' venue-top--nophoto'}">
${v.photo ? `<div class="venue-top__media">${c.photoOrFallback(v.photo, { lazy: false })}</div>` : ''}
<div class="venue-address" id="adres">
<div class="venue-address__text">
<p class="eyebrow">Adres</p>
<h2 class="venue-address__place">${c.t(v.place)}</h2>
<p class="venue-address__line">${c.t(v.address)}</p>
</div>
${
  v.photo
    ? `<div class="venue-address__progs">
<p class="eyebrow">Bu havuzda</p>
<ul class="venue-address__pills">
${progs.map((p) => `<li>${c.pill(p.name)}</li>`).join('\n')}
</ul>
</div>`
    : ''
}
<div class="venue-address__actions">
${c.button({ href: v.mapUrl, label: 'Yol tarifi al', icon: 'pin', variant: 'outline', block: true, attrs: { rel: 'noopener' } })}
${c.waButton({ message: v.waMessage, label: v.waLabel, block: true })}
</div>
</div>
</div>
</section>

<section class="section" id="programlar">
<div class="container stack">
${c.sectionHead({ eyebrow: n === 1 ? 'Program' : 'Programlar', title: n === 1 ? 'Bu havuzda hangi program var?' : 'Bu havuzda hangi programlar var?', lead: progLead, className: 'venue-head' })}
${progList(progs.map((p) => progItem(p, p.listLines)))}
</div>
</section>

<section class="section" id="iletisim">
<div class="container container--panel">
${c.contactBlock({
  title: v.contactTitle,
  text: v.contactText,
  waMessage: v.waMessage,
  waLabel: v.waLabel,
  hoursTitle: 'Kulüp saatleri',
})}
</div>
</section>

<section class="section" id="diger">
<div class="container stack">
${c.sectionHead({ eyebrow: site.lines.tekArma, title: 'Diğer tesisler' })}
<div class="grid grid--two venue-others">
${others.map((o) => c.venueCard(o, { link: 'page' })).join('\n')}
</div>
</div>
</section>
`;

    return {
      path: v.path,
      section: 'tesisler',
      title: layout.pageTitle(`${v.name} · ${v.place}`),
      description: `${v.place}, ${v.address}. ${v.lead}`,
      waMessage: v.waMessage,
      html,
    };
  };

  /* ---------- dizin ---------- */
  const indexHtml = `
<section class="section section--crumb">
${c.pageHero({
  crumbs: [{ label: 'Ana sayfa', path: routes.home }, { label: 'Tesisler' }],
  title: site.lines.tekArma.replace('. ', '.\n'),
  lead: data.copy.venuesLead,
})}
<div class="container venue-index">
${c.venueGrid({ headingLevel: 2, eagerFirst: true })}
</div>
</section>

<section class="section" id="programlar">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Programlar', title: 'Hangi program nerede?', lead: 'Ders saatini birlikte belirleriz; takım saatleri sabit.', className: 'venue-head' })}
${progList(programmes.map((p) => progItem(p, [{ icon: 'pin', text: p.venuesLabel }])))}
</div>
</section>

<section class="section" id="iletisim">
<div class="container container--panel">
${c.contactBlock({ hoursTitle: 'Kulüp saatleri' })}
</div>
</section>
`;

  const indexPage = {
    path: routes.tesisler,
    section: 'tesisler',
    title: layout.pageTitle('Tesisler'),
    description: `Söğütözü, Hoşdere ve Or-An: ${site.name} yüzme derslerinin verildiği üç tesis, adresleri ve yol tarifi.`,
    html: indexHtml,
  };

  return [indexPage, ...data.venues.map(venuePage)];
}
