// Ana sayfa ("/"). Tasarım: B-Su-telefon / B-Su-masaustu.
import { latestPostCards } from './blog.mjs';

/** Ana sayfa giriş cümlesi (tema ana sayfaları da kullanır: src/themes/c/pages/home.mjs). */
export const HOME_LEAD = '4 yaştan yetişkine, Ankara’da üç tesiste yüzme dersleri. Önce kimin yüzeceğini söyle, gerisini birlikte planlayalım.';

export default async function home(ctx) {
  const { data, components: c } = ctx;
  const { site, homeCards } = data;
  const latest = await latestPostCards(ctx, 3);
  // slogan iki satır; telefonda ilk satır "bir"den sonra bir kez daha bölünür
  const [sloganA, sloganB] = site.sloganLines.map(c.esc);
  const h1 = `${sloganA.replace(' bir ', ' bir <br class="home-hero__br">')}<br>${sloganB}`;

  const html = `
<section class="section section--first home-hero" id="kim">
<div class="container home-hero__inner">
<div class="home-hero__top">
<div class="home-hero__headline">
<p class="eyebrow">${c.t(`${site.city} · ${site.since.year}’den beri`)}</p>
<h1 class="home-hero__title">${h1}</h1>
</div>
<div class="home-hero__intro">
${c.wave()}
<p class="home-hero__lead">${c.t(HOME_LEAD)}</p>
</div>
</div>
<div class="home-who">
${c.sectionHead({ title: 'Kim yüzecek?', lead: 'Birini seç, WhatsApp’ta o programdan başlayalım.', split: true, size: 'md' })}
<div class="grid grid--cards">
${homeCards.map((card) => c.programCard(card)).join('\n')}
</div>
<p class="home-who__more">${c.arrowLink({ href: data.routes.programlar, label: 'Bütün programları gör' })}</p>
</div>
</div>
</section>

<section class="section section--tight" id="soz">
<div class="container container--panel">
${c.promiseBlock()}
</div>
</section>

<section class="section" id="tesisler">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Nerede?', title: site.lines.tekArma, lead: data.copy.venuesLead })}
${c.venueGrid()}
</div>
</section>

<section class="section" id="adimlar">
<div class="container stack">
${c.stepsSection()}
</div>
</section>

${latest.length ? `<section class="section" id="blog">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Blog', title: 'Son yazılar', size: 'md' })}
<div class="grid blog-grid home-blog">
${latest.join('\n')}
</div>
<p class="home-blog__more">${c.arrowLink({ href: data.routes.blog, label: 'Bütün yazıları gör' })}</p>
</div>
</section>` : ''}

<section class="section" id="iletisim">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;

  return {
    path: data.routes.home,
    section: 'home',
    title: `${site.name} · Ankara’da yüzme dersleri`,
    description: site.defaultDescription,
    html,
  };
}
