// Tema C ana sayfası ("/"): bütün yolculuk (gök → kulvar → portal → derin) ve ardından derindeki içerik.
// Metinler ortak kaynaklardan gelir (data.mjs, pages/home.mjs → HOME_LEAD, components.mjs); burada yalnızca dizilir.
// Sahnenin iskeleti js/c-journey.js ile sözleşmedir: kimlikleri ve sınıfları değiştirme. Görünüm: css/30-home.css.
import { HOME_LEAD } from '../../../pages/home.mjs';
import { latestPostCards } from '../../../pages/blog.mjs';

/** Metnin ilk cümlesi ve kalanı: "A. B c." → ['A.', 'B c.'] */
const firstSentence = (text) => {
  const [head, ...rest] = text.split(/(?<=[.!?])\s+/);
  return [head, rest.join(' ')];
};

export default async function home(ctx) {
  const { data, components: c } = ctx;
  const { site, homeCards, promise, venues } = data;
  const latest = await latestPostCards(ctx, 3);

  const [sloganA, sloganB] = site.sloganLines.map(c.esc);
  // giriş cümlesi: ilk cümle sahnenin üstünde, ikincisi derindeki ilk bölümün başında
  const [leadA, leadB] = firstSentence(HOME_LEAD);
  // motto: "Non Frangor — Kırılmam." → Latince söz + karşılığı
  const [mottoA, mottoB] = site.motto.split(' — ');
  // söz cümlesi verideki metnin ilk cümlesidir; rakamlar olduğu gibi vurgulanır
  const promiseLine = c.esc(firstSentence(promise.quote)[0]).replace(/\d+(?:\sders)?/g, '<b>$&</b>');
  // köprü cümlesi virgülden ikiye bölünür (ikinci yarı vurgulu)
  const comma = leadB.indexOf(', ');
  const bridge = comma > 0 ? `${c.esc(leadB.slice(0, comma + 1))} <span>${c.esc(leadB.slice(comma + 2))}</span>` : c.esc(leadB);

  const journey = `
<section class="c-track" id="c-track" aria-label="Giriş">
<div class="c-stage" id="c-stage">
<div class="c-poster" aria-hidden="true">
<div class="c-poster__sky"><i class="c-poster__stars"></i><i class="c-poster__sun"></i><i class="c-poster__rays"></i><i class="c-poster__ridge"></i></div>
<div class="c-poster__sea"><i></i><i></i><i></i></div>
<div class="c-poster__world">
<i class="c-poster__clouds"></i><i class="c-poster__clouds c-poster__clouds--hi"></i>
<div class="c-poster__pool"><i class="c-poster__lanes"></i><i class="c-poster__water"></i><i class="c-poster__ring"></i><i class="c-poster__fall c-poster__fall--near"></i><i class="c-poster__fall c-poster__fall--side"></i></div>
</div>
<i class="c-poster__mist"></i>
<i class="c-poster__orb c-poster__orb--a"></i><i class="c-poster__orb c-poster__orb--b"></i><i class="c-poster__orb c-poster__orb--c"></i>
</div>
<canvas id="c-gl" aria-hidden="true"></canvas>
<div class="c-scrim" aria-hidden="true"></div>

<div class="c-ch c-ch--intro" data-ch>
<div class="c-ch__box">
<p class="c-eyebrow">${c.t(`${site.city} · ${site.since.year}’den beri`)}</p>
<h1 class="c-title"><span class="c-title__a">${sloganA}</span> <span class="c-title__b">${sloganB}</span></h1>
<p class="c-lead">${c.t(leadA)}</p>
<div class="c-btns">
${c.waButton()}
${c.button({ href: data.routes.programlar, label: 'Programları gör', variant: 'outline' })}
</div>
<a class="c-skip" href="#kim"><span>Sahneyi geç</span>${c.icon('arrow')}</a>
</div>
</div>

<div class="c-ch c-ch--motto" data-ch aria-hidden="true">
<p class="c-motto"><em lang="la">${c.esc(mottoA)}</em>${mottoB ? ` <span>— ${c.esc(mottoB)}</span>` : ''}</p>
</div>

<div class="c-ch c-ch--deep" data-ch aria-hidden="true">
<p class="c-promise">${promiseLine}</p>
<p class="c-places">${venues.map((v) => `<span>${c.esc(v.name)}</span>`).join('')}</p>
</div>

<div class="c-gauge" id="c-gauge" aria-hidden="true">
<span>Gök</span><span>Kulvar</span><span>Portal</span><span>Derin</span>
<i></i>
</div>
<p class="c-hint" aria-hidden="true">Kaydır, suya dal</p>
</div>
</section>`;

  const html = `${journey}

<div class="c-ascent">
<section class="section c-arrive" id="kim">
<div class="container c-arrive__inner">
${leadB ? `<p class="c-bridge">${bridge}</p>` : ''}
${c.sectionHead({ title: 'Kim yüzecek?', lead: 'Birini seç, WhatsApp’ta o programdan başlayalım.', split: true, size: 'md' })}
<div class="grid grid--cards">
${homeCards.map((card) => c.programCard(card)).join('\n')}
</div>
<p class="c-arrive__more">${c.arrowLink({ href: data.routes.programlar, label: 'Bütün programları gör' })}</p>
</div>
</section>

<section class="section" id="soz">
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
</div>
`;

  return {
    path: data.routes.home,
    section: 'home',
    title: `${site.name} · Ankara’da yüzme dersleri`,
    description: site.defaultDescription,
    flushEnd: true, // son bölümün alt boşluğunu .c-ascent verir (yüzeye çıkış bandı alt banda yaslanır)
    html,
  };
}
