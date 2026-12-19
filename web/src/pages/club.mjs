// Kulüp sayfası ("/kulup/"). Tasarım: B-Kulup-telefon / B-Kulup-masaustu.
export default function club({ data, layout, components: c }) {
  const { site, routes, timeline, photos } = data;
  const crest = site.crest;
  const last = timeline.length - 1;

  // "Non Frangor — Kırılmam." → tire ikinci parçayla birlikte kalır
  const [mottoA, mottoB] = site.motto.split(' — ');
  const motto = mottoB
    ? `${c.esc(mottoA)} <span class="nowrap">— ${c.esc(mottoB)}</span>`
    : c.t(site.motto);

  // "Takım ve antrenörler": yalnızca fotoğrafı olan kartlar basılır; ikisi de yoksa bölüm hiç çıkmaz.
  // photos.takim / photos.antrenorler doldurulunca kendiliğinden görünür (README: Eksik fotoğraflar).
  const people = [
    { photo: photos.takim, title: 'Takım', text: 'Aynı arma, aynı kulvar.' },
    { photo: photos.antrenorler, title: 'Antrenör kadrosu', text: 'Havuz başında seni karşılayan ekip.' },
  ].filter((p) => p.photo);
  const peopleSection = !people.length
    ? ''
    : `
<section class="section" id="ekip">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Havuz başında', title: people.length === 2 ? 'Takım ve antrenörler.' : `${people[0].title}.` })}
<div class="grid ${people.length === 2 ? 'grid--two' : 'club-people--single'} club-people">
${people
  .map(
    (p) => `<figure class="club-person">
${c.photoOrFallback(p.photo, { ratio: '3x2', className: 'club-person__photo' })}
<figcaption class="club-person__caption"><strong>${c.t(p.title)}</strong><br>${c.t(p.text)}</figcaption>
</figure>`,
  )
  .join('\n')}
</div>
</div>
</section>`;

  const html = `
<section class="section section--first" id="kulup">
<div class="container club-hero">
<div class="club-hero__crest">
<img src="${crest.src}" alt="${c.esc(site.name)} arması" width="${crest.width}" height="${crest.height}" decoding="async">
</div>
<div class="club-hero__text">
<p class="eyebrow club-hero__eyebrow">${c.t(`Kulüp · ${site.city}`)}</p>
<h1 class="club-hero__title">${c.t(site.lines.tekArma.replace('. ', '.\n'))}</h1>
${c.wave()}
<p class="club-hero__line">${c.t(site.lines.yerYesil)}</p>
<p class="club-hero__lead">${c.t(`${site.name}, ${site.city}’da üç tesiste aynı armayla yüzme öğretiyor. Kısa hikâyemiz aşağıda.`)}</p>
</div>
</div>
</section>

<section class="section" id="hikaye">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Hikâyemiz', title: 'İlk dersten bugüne.' })}
<ol class="club-timeline">
${timeline
  .map(
    (item, i) => `<li class="club-timeline__item${i === last ? ' club-timeline__item--now' : ''}">
<span class="club-timeline__rail" aria-hidden="true"><span class="club-timeline__dot"></span><span class="club-timeline__bar"></span></span>
<div class="club-timeline__body">
<p class="eyebrow club-timeline__date">${c.t(item.date)}</p>
<h3 class="club-timeline__title">${c.t(item.title)}</h3>
<p class="club-timeline__text">${c.t(item.text)}</p>
</div>
</li>`,
  )
  .join('\n')}
</ol>
</div>
</section>

<section class="section" id="soz">
<div class="container container--panel club-words">
<figure class="club-slogan">
${c.wave({ className: 'club-slogan__wave' })}
<blockquote class="club-slogan__quote">${c.t(site.sloganLines.join('\n'))}</blockquote>
<figcaption class="club-slogan__caption">Kulübümüzün sloganı</figcaption>
</figure>
<div class="club-motto">
<p class="eyebrow">Motto</p>
<p class="club-motto__text">${motto}</p>
<p class="club-motto__note">Bu söz kulübümüzün mottosu.</p>
</div>
</div>
</section>
${peopleSection}

<section class="section" id="adimlar">
<div class="container stack">
${c.stepsSection({ eyebrow: 'Öğretim yaklaşımımız' })}
</div>
</section>

<section class="section" id="tesisler">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Üç tesis', title: 'Hangi havuzda buluşalım?', lead: data.copy.venuesLead })}
${c.venueGrid()}
</div>
</section>

<section class="section" id="iletisim">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;

  return {
    path: routes.kulup,
    section: 'kulup',
    title: layout.pageTitle('Kulüp'),
    description: `${site.lines.tekArma} İlk ders ${site.since.lessons}, tescilli kulüp ${site.since.club}. ${site.slogan}`,
    html,
  };
}
