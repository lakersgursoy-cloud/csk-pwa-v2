// Araçlar sayfası ("/araclar/"): ÇSK Performance Lab ve canlı blog yazılarındaki ÇSK Lab araçları.
//
// Araçların kendisi src/assets/ içinde kendi başına çalışan HTML belgeleridir (canlı sitedeki Wix "html"
// gömmelerinin ve Performance Lab sayfasının kopyası; sunucuya veri göndermezler). Liste: src/content/araclar.json.
// Sayfada sandbox iframe ile gösterilir; yükseklik araç belgesinden postMessage ile gelir (src/js/site.js).
import { readFile } from 'node:fs/promises';

const manifest = async () => JSON.parse(await readFile(new URL('../content/araclar.json', import.meta.url), 'utf8'));

/** Tek aracın iframe'i. Blog yazısı da bunu kullanır (blog.mjs). */
export function toolFrame(tool, { esc }) {
  return `<div class="tool-embed">
<iframe class="tool-embed__frame" src="/assets/${esc(tool.file)}" title="${esc(`${tool.title} — ÇSK Lab aracı`)}" height="${tool.height.phone}" loading="lazy" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" data-tool-frame></iframe>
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
  const groups = [
    { id: 'hesaplayicilar', key: 'hesap', title: 'Hesaplayıcılar', lead: 'Kulaç, tempo, SWOLF, baraj ve deneme karşılaştırmaları. Örnek değerleri değiştir; veriler kaydedilmez.' },
    { id: 'teknik-sorular', key: 'soru', title: 'Teknik sorular', lead: 'Serbest ve sırtüstü için kısa sorular: bir yanıt seç, nedenini gör.' },
    { id: 'rehber', key: 'rehber', title: 'Rehber', lead: 'Ne üzerinde çalışmak istediğini seç; ilgili yazıya git.' },
  ];
  const card = (tool) => `<article class="tool-card">
<h3 class="tool-card__title">${c.esc(tool.title)}</h3>
${toolFrame(tool, layout)}
<p class="tool-card__more">${c.arrowLink({ href: live(tool.post), label: 'Yazıyı oku' })}</p>
</article>`;

  const html = `
<section class="section section--crumb">
${c.pageHero({
  crumbs: [{ label: 'Ana sayfa', path: routes.home }, { label: 'Araçlar' }],
  pillText: 'ÇSK Lab',
  title: 'Yüzme araçları',
  lead: 'Ücretsiz, reklamsız; hesaplamalar cihazında yapılır. Kişisel bilgi girme.',
})}
</section>

<section class="section section--tight" id="performance-lab">
<div class="container">
<div class="tool-lab">
<div class="tool-lab__text">
<p class="eyebrow">18 araç · TR / EN</p>
<h2 class="tool-lab__title">ÇSK Performance Lab</h2>
<p>Tempo ve split, CSS, kulaç verimliliği, bayrak takımı, antrenman yükü, start, dönüş ve sualtı analizi, TYF baraj takibi, yarış stratejisi ve daha fazlası. Örnekler kurgusaldır.</p>
</div>
${c.button({ href: '/assets/performance-lab.html', label: 'Performance Lab’ı aç', icon: 'arrow' })}
</div>
</div>
</section>
${groups.map((g) => {
  const list = tools.filter((x) => x.group === g.key);
  if (!list.length) return '';
  return `
<section class="section section--tight" id="${g.id}">
<div class="container stack">
${c.sectionHead({ title: g.title, lead: g.lead, size: 'md' })}
<div class="tool-grid">
${list.map(card).join('\n')}
</div>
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
