// Araçlar sayfası ("/araclar/"): ÇSK Performance Lab ve canlı blog yazılarındaki ÇSK Lab araçları.
//
// Araçların kendisi src/assets/ içinde kendi başına çalışan HTML belgeleridir (canlı sitedeki Wix "html"
// gömmelerinin ve Performance Lab sayfasının kopyası; sunucuya veri göndermezler). Liste: src/content/araclar.json.
// Sayfada sandbox iframe ile gösterilir; yükseklik araç belgesinden postMessage ile gelir (src/js/site.js).
import { readFile } from 'node:fs/promises';

const manifest = async () => JSON.parse(await readFile(new URL('../content/araclar.json', import.meta.url), 'utf8'));

/** Tek aracın iframe'i. Blog yazısı da bunu kullanır (blog.mjs).
 *  allow-forms: iki araç hesabı formun gönderilmesiyle yapar ("Hesapla" düğmesi, Enter); bu izin olmadan tarayıcı
 *  gönderimi daha olay doğmadan engeller ve düğme hiçbir şey yapmaz. Araçlar sunucuya veri göndermez.
 *  allow="clipboard-write": baraj hesaplayıcısının "kopyala" düğmeleri panoya yazabilsin (izin olmadan tarayıcı
 *  çağrıyı reddedip konsola hata yazıyor, araç eski yedek yöntemle kopyalıyordu). */
export function toolFrame(tool, { esc }) {
  return `<div class="tool-embed">
<iframe class="tool-embed__frame" src="/assets/${esc(tool.file)}" title="${esc(`${tool.title} — ÇSK Lab aracı`)}" height="${tool.height.phone}" loading="lazy" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" allow="clipboard-write" data-tool-frame></iframe>
</div>`;
}

/** Yazı slug'ına göre araç (yoksa null). */
export async function toolForPost(slug) {
  const { tools } = await manifest();
  return tools.find((x) => x.post === slug) || null;
}

export default async function toolsPage({ data, layout, components: c }) {
  const { site, routes } = data;
  const { tools } = await manifest();
  const live = (slug) => `${site.baseUrl}/post/${encodeURI(slug)}`;
  // Sıra: önce "nereden başlamalı", sonra hesaplayıcılar, en sonda teknik sorular (vuruşa göre iki alt başlık).
  const groups = [
    { id: 'rehber', key: 'rehber', title: 'Rehber', lead: 'Ne üzerinde çalışmak istediğini seç; ilgili yazıya git.', split: true },
    { id: 'hesaplayicilar', key: 'hesap', title: 'Hesaplayıcılar', lead: 'Kulaç, tempo, SWOLF, baraj ve deneme karşılaştırmaları. Örnek değerleri değiştir; veriler kaydedilmez.' },
    {
      id: 'teknik-sorular', key: 'soru', title: 'Teknik sorular', lead: 'Serbest ve sırtüstü için kısa sorular: bir yanıt seç, nedenini gör.',
      sub: [{ id: 'teknik-serbest', stroke: 'serbest', title: 'Serbest stil' }, { id: 'teknik-sirtustu', stroke: 'sirtustu', title: 'Sırtüstü' }],
    },
  ];
  const jump = [
    { href: '#performance-lab', label: 'Performance Lab' },
    { href: '#rehber', label: 'Nereden başlamalı?' },
    { href: '#hesaplayicilar', label: 'Hesaplayıcılar' },
    { href: '#teknik-serbest', label: 'Serbest' },
    { href: '#teknik-sirtustu', label: 'Sırtüstü' },
  ];
  // Büyük araçlar ("size": "wide") ızgarada tam satır kaplar; manifestte grubun sonunda dururlar.
  const card = (tool, level = 3) => `<article class="tool-card${tool.size === 'wide' ? ' tool-card--wide' : ''}">
<h${level} class="tool-card__title">${c.esc(tool.title)}</h${level}>
${toolFrame(tool, layout)}
<p class="tool-card__more">${c.arrowLink({ href: live(tool.post), label: 'Yazıyı oku' })}</p>
</article>`;
  const grid = (list, level) => `<div class="tool-grid">
${list.map((x) => card(x, level)).join('\n')}
</div>`;

  const html = `
<section class="section section--crumb">
${c.pageHero({
  crumbs: [{ label: 'Ana sayfa', path: routes.home }, { label: 'Araçlar' }],
  pillText: 'ÇSK Lab',
  title: 'Yüzme araçları',
  lead: 'Ücretsiz, reklamsız; hesaplamalar cihazında yapılır. Kişisel bilgi girme.',
})}
</section>

<nav class="tool-jump" aria-label="Bölümler">
<div class="container tool-jump__inner">
${jump.map((j) => `<a class="tool-jump__link" href="${j.href}">${c.esc(j.label)}</a>`).join('\n')}
</div>
</nav>

<section class="section section--tight" id="performance-lab">
<div class="container container--panel">
<div class="tool-lab">
<div class="tool-lab__text">
${c.wave({ className: 'tool-lab__wave' })}
<p class="eyebrow">18 araç · TR / EN</p>
<h2 class="tool-lab__title">ÇSK Performance Lab</h2>
<p>Tempo ve split, CSS, kulaç verimliliği, bayrak takımı, antrenman yükü, start, dönüş ve sualtı analizi, TYF baraj takibi, yarış stratejisi ve daha fazlası. Örnekler kurgusaldır.</p>
</div>
${c.button({ href: '/assets/performance-lab.html', label: 'Performance Lab’ı aç', variant: 'light' })}
</div>
</div>
</section>
${groups.map((g) => {
  const list = tools.filter((x) => x.group === g.key);
  if (!list.length) return '';
  const body = g.sub
    ? g.sub.map((s) => {
      const part = list.filter((x) => x.stroke === s.stroke);
      return part.length ? `<div class="tool-sub">
<h3 class="tool-sub__title" id="${s.id}">${c.esc(s.title)}</h3>
${grid(part, 4)}
</div>` : '';
    }).join('\n')
    : grid(list, 3);
  return `
<section class="section tool-group${g.split ? ' tool-group--split' : ''}" id="${g.id}">
<div class="container stack">
${c.sectionHead({ title: g.title, lead: g.lead, size: 'md' })}
${body}
</div>
</section>`;
}).join('\n')}

<section class="section">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;

  return {
    path: routes.araclar,
    section: 'araclar',
    title: layout.pageTitle('Yüzme araçları'),
    description: `${site.name} ÇSK Lab: Performance Lab'ın 18 aracı ve rehber yazılarındaki ${tools.length} hesaplayıcı ve teknik soru. Ücretsiz, veriler kaydedilmez.`,
    html,
  };
}
