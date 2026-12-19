// Programlar dizini ("/programlar/") ve beş program sayfası ("/programlar/<slug>/").
// Tasarım: B-Program-telefon / B-Program-masaustu (Minikler örneği). Hepsi tek şablondan, data.mjs’ten üretilir.
// Bölümler programa göre açılıp kapanır:
//   - dört adım + öğrenme sözü: yüzmeyi öğrettiğimiz programlar (çocuk grupları, yetişkin bire bir)
//   - seviye merdiveni: yalnızca çocuk programları (hasLevels)
//   - grup fotoğrafı: yalnızca data.photos[program.id] DOLU ise (fotoğraf yokken blok hiç basılmaz)

const COUNT_WORDS = { 2: 'iki', 3: 'üç' };

export default function programs({ data, layout, components: c }) {
  const { programmes, routes, site, levels, photos } = data;
  const templated = programmes.filter((p) => p.path.startsWith(routes.programlar) && p.path !== routes.programlar);

  // ---- parçalar ----

  // Bir bilginin etiketi + değeri. short varsa şeritte (dar ekran) kısa hâli, kartta (geniş ekran) tam hâli görünür.
  const pair = (label, value, mod = '') =>
    `<span class="program-facts__text${mod}"><span class="program-facts__label">${c.t(label)}</span> <strong class="program-facts__value">${c.t(value)}</strong></span>`;
  const factText = (f) =>
    f.short ? pair(f.short.label, f.short.value, ' program-facts__text--short') + pair(f.label, f.value, ' program-facts__text--full') : pair(f.label, f.value);

  /** "Kısaca" kartı: küçük ekranda üç sütunlu şerit, geniş ekranda başlıklı dikey kart. */
  const quickFacts = (p) => `<div class="program-facts">
<h2 class="program-facts__title">${c.t(`Kısaca ${p.name}`)}</h2>
<ul class="program-facts__list">
${p.facts
  .map(
    (f) => `<li class="program-facts__item"><span class="program-facts__icon" aria-hidden="true">${c.icon(f.icon, { size: 22 })}</span>${factText(f)}</li>`,
  )
  .join('\n')}
</ul>
</div>`;

  /** Seviye merdiveni: küçük ekranda dikey, geniş ekranda yatay çizgi. */
  const ladder = () => `<div class="program-levels">
${c.sectionHead({
  eyebrow: 'Seviyeler',
  title: `${levels[0]}’dan ${levels[levels.length - 1]}’ya.`,
  lead: 'Çocuklar beş seviyeden sırayla geçer.',
  split: true,
})}
<ol class="program-levels__list">
${levels.map((name, i) => `<li class="program-levels__item${i === levels.length - 1 ? ' program-levels__item--last' : ''}"><span class="program-levels__name">${c.t(name)}</span></li>`).join('\n')}
</ol>
</div>`;

  /** "Sıradaki program" kartı. Altı program sırayla döner; yarış takımı kendi sayfasına gider. */
  const nextCard = (p) => {
    const next = programmes[(programmes.indexOf(p) + 1) % programmes.length];
    return `<a class="program-next" href="${c.esc(next.path)}">
<span class="program-next__text"><span class="eyebrow">Sıradaki program</span><span class="program-next__name">${c.t(next.name)}</span><span class="program-next__tag">${c.t(next.tag)}</span></span>
<span class="program-next__arrow" aria-hidden="true">${c.icon('arrow', { size: 22 })}</span>
</a>`;
  };

  /** "Nerede?" başlığı ve giriş cümlesi; tesis sayısına göre. */
  const whereHead = (p, venues) => {
    const n = venues.length;
    if (n === 1) {
      return { title: `${venues[0].locative}.`, lead: p.schedule.length ? `${p.name}: ${p.schedule.map((s) => s.text).join(', ')}.` : venues[0].lead };
    }
    const names = venues.slice(0, -1).map((v) => v.name).join(', ');
    return {
      title: n >= 3 ? site.lines.tekArma : `${names} ve ${venues[n - 1].locative}.`,
      lead: `${p.name} ${COUNT_WORDS[n] || n} tesiste. Sana yakın olanı seç.`,
    };
  };

  // ---- program sayfası ----

  const programPage = (p) => {
    const venues = p.venueIds.map((id) => data.venueById[id]);
    const teaches = p.teachesFromScratch; // yüzmeyi baştan öğrettiğimiz programlar (data.mjs)
    const photo = photos[p.id] || null;
    const where = whereHead(p, venues);
    const solo = venues.length === 1;
    const long = p.name.length > 10;

    const stepsSection = !teaches
      ? ''
      : p.isChild
        ? `
<section class="section" id="ilk-ders">
<div class="container stack">
${c.stepsSection({ eyebrow: 'Dört adım', title: 'İlk derste ne olur?', lead: 'İlk ders suyla tanışmakla başlar. Sonraki adımlar sırayla gelir.', split: true, highlightFirst: true, note: 'İlk ders burada başlar' })}
</div>
</section>`
        : `
<section class="section" id="adimlar">
<div class="container stack">
${c.stepsSection()}
</div>
</section>`;

    const levelsSection = p.hasLevels
      ? `
<section class="section" id="seviyeler">
<div class="container container--panel">
${ladder()}
</div>
</section>`
      : '';

    const promiseSection = teaches
      ? `
<section class="section${p.hasLevels ? ' program-promise' : ''}" id="soz">
<div class="container container--panel">
${c.promiseBlock({ waMessage: p.waMessage })}
</div>
</section>`
      : '';

    const venueGrid = solo
      ? `<div class="program-solo">${c.venueCard(venues[0], { link: 'both' })}</div>`
      : c.venueGrid({ ids: p.venueIds });

    const html = `
<section class="section section--crumb program-hero">
<div class="container program-hero__inner">
${c.backLink({ href: routes.programlar, label: 'Programlar' })}
<div class="program-hero__grid">
<div class="program-hero__head">
<div class="program-hero__heading">
<h1 class="program-hero__title${long ? ' program-hero__title--long' : ''}">${c.t(p.name)}</h1>
${c.pill(p.tag, { className: 'program-hero__pill' })}
</div>
${c.wave()}
<p class="program-hero__lead">${c.t(p.lead)}</p>
</div>
${quickFacts(p)}
<div class="program-hero__action">${c.waButton({ message: p.waMessage, label: p.waLabel, block: true })}</div>
</div>
</div>
</section>
${stepsSection}${levelsSection}${promiseSection}

<section class="section" id="nerede">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Nerede?', title: where.title, lead: where.lead, split: true })}
${venueGrid}
</div>
</section>

<section class="section" id="ucret">
<div class="container">
<div class="program-more${photo ? ' program-more--media' : ''}">
${photo ? `<div class="program-more__media">${c.photoOrFallback(photo)}</div>` : ''}
<div class="program-more__side">
${c.priceBlock({ waMessage: p.waMessage })}
${nextCard(p)}
</div>
</div>
</div>
</section>

<section class="section" id="iletisim">
<div class="container container--panel">
${c.contactBlock({ waMessage: p.waMessage, text: p.contactText })}
</div>
</section>
`;

    return {
      path: p.path,
      section: p.section,
      title: layout.pageTitle(`${p.name} · ${p.tag}`),
      description: `${p.name} (${p.tag}): ${p.lead} Bilgi için WhatsApp’tan yaz.`,
      waMessage: p.waMessage,
      html,
    };
  };

  // ---- dizin ----

  const indexHtml = `
<section class="section section--crumb program-hero">
<div class="container program-hero__inner">
${c.breadcrumb([{ label: 'Ana sayfa', path: routes.home }, { label: 'Programlar' }])}
<div class="program-index__head">
<h1 class="program-hero__title program-hero__title--index">Programlar</h1>
${c.wave()}
<p class="program-hero__lead">${c.t(`${site.lines.herSeviye} Birini seç, ayrıntısını gör.`)}</p>
</div>
<div class="grid grid--three program-index__grid">
${programmes.map((p) => c.programCard(p, { link: 'page', headingLevel: 2 })).join('\n')}
</div>
</div>
</section>

<section class="section" id="soz">
<div class="container container--panel">
${c.promiseBlock()}
</div>
</section>

<section class="section" id="iletisim">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;

  const index = {
    path: routes.programlar,
    section: 'programlar',
    title: layout.pageTitle('Programlar'),
    description: `${programmes.map((p) => p.name).join(', ')}: ${site.name} yüzme programları. Birini seç, ayrıntısını gör.`,
    html: indexHtml,
  };

  return [index, ...templated.map(programPage)];
}
