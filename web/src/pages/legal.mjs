// Yasal metinler: "/privacy-policy/" ve "/kvkk/".
// Metinler src/content/legal/*.json içinde, canlı siteden BİREBİR alınmış bloklar hâlinde durur.
// Bu dosya yalnızca dizer; metne sözcük eklemez, çıkarmaz, değiştirmez. Metni burada ya da JSON’da elle düzeltme:
// kulüp canlı metni güncellerse kaynağından yeniden al (README → "Yasal metinler").
import { readFile } from 'node:fs/promises';

const read = async (name) => JSON.parse(await readFile(new URL(`../content/legal/${name}.json`, import.meta.url), 'utf8'));

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** "2026-10-20" → "20 Ekim 2026" */
const trDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

export default async function legal({ data, layout, components: c }) {
  const { esc } = layout;
  const { site, routes, legalNav } = data;

  // Metindeki e-posta adresi tıklanabilir olur; görünen yazı değişmez.
  const inline = (text) => esc(text).replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m) => `<a href="mailto:${m}">${m}</a>`);

  const block = (b) => {
    const lines = b.lines || [b.text];
    if (b.role === 'updated') return `<p class="legal__updated">${inline(b.text)}</p>`;
    if (b.type === 'h2') return `<h2 class="legal__h2">${inline(b.text)}</h2>`;
    if (b.type === 'h3') return `<h3 class="legal__h3">${inline(b.text)}</h3>`;
    if (b.type === 'p') return `<p>${lines.map(inline).join('<br>\n')}</p>`;
    if (b.type === 'li') return `<ul><li>${lines.map(inline).join('<br>\n')}</li></ul>`;
    if (b.type === 'table') {
      const [head, ...rows] = b.rows;
      return `<div class="legal__table-wrap"><table class="legal__table">
<thead><tr>${head.map((cell) => `<th scope="col">${inline(cell.text)}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((cell, i) => (i === 0 && cell.strong ? `<th scope="row">${inline(cell.text)}</th>` : `<td>${inline(cell.text)}</td>`)).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
    }
    throw new Error(`legal: bilinmeyen blok türü → ${b.type}`);
  };

  const page = ({ doc, nav, description }) => {
    // Yayın/güncelleme tarihi kaynağın kendi kaydından (yalnızca varsa) yazılır.
    const dates = [doc.datePublished && `Yayın: ${trDate(doc.datePublished)}`, doc.dateModified && `Güncelleme: ${trDate(doc.dateModified)}`].filter(Boolean);
    // Metnin kendi "Son güncelleme" satırı varsa başlığın altında durur (sözcükleri aynen).
    const updated = doc.blocks.filter((b) => b.role === 'updated');
    const body = doc.blocks.filter((b) => b.role !== 'updated');
    const other = legalNav.filter((l) => l.path !== nav.path);
    const html = `
<section class="section section--crumb">
<div class="container legal">
${c.breadcrumb([{ label: 'Ana sayfa', path: routes.home }, { label: nav.label }])}
<article class="legal__article">
<header class="legal__head">
<p class="eyebrow">Yasal metin</p>
<h1 class="legal__title">${esc(doc.title)}</h1>
${[...updated.map(block), dates.length ? `<p class="legal__updated">${esc(dates.join(' · '))}</p>` : ''].filter(Boolean).join('\n')}
</header>
<div class="legal__body">
${body.map(block).join('\n')}
</div>
</article>
<aside class="legal__more" aria-label="Diğer yasal metin">
${other.map((l) => `<a class="legal__more-link" href="${l.path}">${layout.icon('arrow')}<span>${esc(l.label)}</span></a>`).join('\n')}
</aside>
</div>
</section>
`;
    return { path: nav.path, section: nav.section, title: layout.pageTitle(nav.label), description, html };
  };

  const [privacy, kvkk] = await Promise.all([read('privacy-policy'), read('kvkk')]);
  return [
    page({ doc: privacy, nav: legalNav[0], description: `${site.name} gizlilik politikası: kulübün yayımladığı metnin tamamı.` }),
    page({ doc: kvkk, nav: legalNav[1], description: `${site.name} web sitesi gizlilik ve KVKK bilgilendirmesi: kulübün yayımladığı metnin tamamı.` }),
  ];
}
