// Yarış takımı ("/yaris-takimi/"). Tasarım: B-Takim-telefon / B-Takim-masaustu.
export default function team({ data, layout, components: c }) {
  const { site, routes, extras } = data;
  const p = data.programmeById['yaris-takimi'];
  const gelisim = data.programmeById.gelisim;
  const masters = data.programmeById.masters;

  // Üstteki üç kutu: saat (geniş), tesis, süre.
  const byIcon = (name) => p.facts.find((f) => f.icon === name);
  const stats = [byIcon('calendar'), byIcon('pin'), byIcon('clock')]
    .filter(Boolean)
    .map(
      (f, i) =>
        `<li class="team-stats__item${i === 0 ? ' team-stats__item--wide' : ''}"><strong class="team-stats__value">${c.t(f.value)}</strong><span class="team-stats__label">${c.t(f.label)}</span></li>`,
    )
    .join('\n');

  // Üç aşama: gelişim grubu → altyapı → yarış takımı.
  const stages = [
    { title: `${gelisim.name} grubu`, tag: gelisim.tag, facts: gelisim.facts, more: { href: gelisim.path, label: 'Programı gör', aria: `${gelisim.name} programını gör` } },
    { title: extras.altyapi.name, tag: extras.altyapi.tag, facts: extras.altyapi.facts },
    { title: p.name, tag: p.tag, facts: p.facts, current: true },
  ];
  const stageHtml = stages
    .map(
      (s, i) => `<li class="team-path__item${s.current ? ' team-path__item--current' : ''}">
<span class="team-path__num" aria-hidden="true">${i + 1}</span>
<div class="team-path__card">
<div class="team-path__head"><h3 class="team-path__title">${c.t(s.title)}</h3>${c.pill(s.tag, { className: 'team-path__pill' })}</div>
${c.factList(s.facts)}
${s.more ? c.arrowLink({ href: s.more.href, label: s.more.label, className: 'team-path__more', attrs: { 'aria-label': s.more.aria } }) : ''}
</div>
</li>`,
    )
    .join('\n');

  // Takımın yanındaki iki kart (WhatsApp’a gider).
  const sideCards = [
    { title: `${masters.name} ${masters.tag}`, pill: 'Yetişkin', facts: masters.facts.filter((f) => f.icon !== 'users'), waMessage: masters.waMessage },
    extras.sporcuOzelDers,
  ];

  // Takım fotoğrafı yalnızca varsa basılır (photos.takim); yokken kartlardan doğrudan "Seçmeler"e geçilir.
  const teamPhoto = data.photos.takim
    ? `
<section class="section team-photo">
<div class="container container--panel">
${c.photoOrFallback(data.photos.takim, { ratio: '16x9', className: 'team-photo__img' })}
</div>
</section>`
    : '';

  const html = `
<section class="team-hero" id="takim">
<div class="container team-hero__inner">
<div class="team-hero__top">
<h1 class="team-hero__title">Yarış <br class="team-hero__br">takımı</h1>
<div class="team-hero__intro">
${c.wave({ className: 'team-hero__wave' })}
<p class="team-hero__line">${c.t(site.lines.herKulac)}</p>
${c.pill(p.tag, { className: 'team-hero__pill' })}
<p class="team-hero__lead">${c.t(p.lead)}</p>
<div class="team-hero__action">${c.waButton({ message: p.waMessage, label: p.waLabel, variant: 'light', className: 'team-hero__btn' })}</div>
</div>
</div>
<ul class="team-stats">
${stats}
</ul>
</div>
</section>

<section class="section" id="yol">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Üç aşama', title: 'Takıma giden yol', lead: 'Önce gelişim grubu, sonra altyapı. Takıma seçmeyle geçilir.', split: true })}
${c.dots()}
<ol class="team-path">
${stageHtml}
</ol>
</div>
</section>

<section class="section" id="diger">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Takımın yanında', title: site.lines.herSeviye })}
<div class="grid grid--two team-side">
${sideCards.map((card) => c.programCard(card)).join('\n')}
</div>
</div>
</section>
${teamPhoto}

<section class="team-cta" id="secmeler">
<div class="container team-cta__inner">
<div class="team-cta__main">
<p class="eyebrow team-cta__eyebrow">Seçmeler</p>
<h2 class="team-cta__title">Seçmeye gelmek <span class="nowrap">ister misin?</span></h2>
<p class="team-cta__text">${c.t(p.contactText)}</p>
<div class="team-cta__actions">
${c.waButton({ message: p.waMessage, label: p.waLabel, variant: 'light', grow: true })}
${c.phoneButton({ grow: true, className: 'team-cta__phone' })}
</div>
</div>
<div class="team-cta__slogan">
${c.wave({ className: 'team-cta__wave' })}
<p class="team-cta__big">${c.t(site.sloganLines.join('\n'))}</p>
</div>
</div>
</section>
`;

  return {
    path: routes.yarisTakimi,
    section: 'takim',
    title: layout.pageTitle('Yarış takımı'),
    description: `${site.name} yarış takımı: takıma seçmeyle girilir. Antrenman ${p.schedule.map((s) => s.text).join(', ')}, ${data.venueById[p.venueIds[0]].locative}. Seçmeler için WhatsApp’tan yaz.`,
    waMessage: p.waMessage,
    flushEnd: true,
    html,
  };
}
