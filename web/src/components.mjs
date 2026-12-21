// components.mjs — beş tasarımın ortak parçaları. Hepsi HTML metni döndürür.
//
// KURALLAR
// - Metin parametreleri t() ile işlenir (HTML kaçışı yapılır; "\n" satır sonu olur). Ham HTML verme.
// - Bağlantı ve görsel yolları kök-mutlak yazılır ("/tesisler/or-an/"); build göreliye çevirir.
// - headingLevel parametresi başlık etiketini (h2/h3…) değiştirir; görünüm aynı kalır.
//
// İÇİNDEKİLER
//   wave()  dots()                           süs: dalga çizgisi, noktalı kulvar çizgisi
//   pill(text, {tone})                       küçük etiket
//   button() waButton() phoneButton()        düğmeler
//   arrowLink({href,label})                  oklu metin bağlantısı
//   sectionHead({eyebrow,title,lead,…})      bölüm başlığı
//   factList(items)                          ikonlu kısa bilgi satırları
//   programCard(item, {link})                program kartı (WhatsApp’a ya da sayfaya gider)
//   photoOrFallback(photo, {ratio})          fotoğraf ya da sakin, yazısız yer tutucu panel
//   venueCard(venue, {link})                 tesis kartı
//   promiseBlock({waMessage})                yeşil "öğrenme sözü" paneli
//   steps({highlightFirst})                  dört adım
//   stepsSection({eyebrow,title,lead,…})     "Dört adım" bölümü (başlık + noktalı çizgi + adımlar)
//   venueGrid({ids,link,…})                  tesis kartları ızgarası
//   hoursCard({title})                       saatler kartı
//   contactBlock({title,text,waMessage,…})   açık mavi iletişim paneli (düğmeler + saatler)
//   breadcrumb(items)  backLink({href,label})  sayfa yolu
//   pageHero({crumbs,pillText,title,lead})   sayfa yollu iç sayfa girişi (tesisler, iletişim)
//   priceBlock({waMessage})                  ücret alanı (rakam yok)

import data from './data.mjs';
import { esc, t, attrs, icon, waLink, telLink, button } from './layout.mjs';

export { esc, t, attrs, icon, button };

const h = (level) => `h${Math.min(6, Math.max(1, level))}`;

/** Dalga süsü (132×14). Başlık altı ve panel üstünde kullanılır. */
export function wave({ className = '' } = {}) {
  return `<svg class="${['wave', className].filter(Boolean).join(' ')}" aria-hidden="true" focusable="false" width="132" height="14" viewBox="0 0 132 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M2 7c11-7 22-7 33 0s22 7 33 0 22-7 33 0 22 7 29 0"/></svg>`;
}

/** Noktalı kulvar çizgisi: tam genişlik, mavi/yeşil sırayla. "Dört adım" başlığının altında durur. */
export function dots({ className = '' } = {}) {
  return `<svg class="${['dots', className].filter(Boolean).join(' ')}" aria-hidden="true" focusable="false" width="100%" height="10" fill="none" stroke-width="6" stroke-linecap="round"><line class="dots__a" x1="5" y1="5" x2="100%" y2="5" stroke-dasharray="0.1 31.9"/><line class="dots__b" x1="21" y1="5" x2="100%" y2="5" stroke-dasharray="0.1 31.9"/></svg>`;
}

/** Küçük etiket. tone: 'water' (açık mavi, varsayılan) | 'green' (açık yeşil). */
export function pill(text, { tone = 'water', className = '' } = {}) {
  return `<span class="${['pill', `pill--${tone}`, className].filter(Boolean).join(' ')}">${t(text)}</span>`;
}

/**
 * WhatsApp düğmesi. waButton({ message?, label = 'WhatsApp’tan yaz', variant = 'primary', size, block, grow })
 * variant 'light' koyu (yeşil) zemin üstünde kullanılır.
 */
export function waButton({ message, label = 'WhatsApp’tan yaz', ...rest } = {}) {
  return button({ href: waLink(message), label, icon: 'whatsapp', ...rest });
}

/** Telefon düğmesi (numarayı gösterir). phoneButton({ label?, variant = 'outline', size, block, grow }) */
export function phoneButton({ label = data.site.phoneDisplay, variant = 'outline', ...rest } = {}) {
  return button({ href: telLink(), label, icon: 'phone', variant, ...rest });
}

/** Oklu metin bağlantısı ("Yol tarifi al →"). arrowLink({ href, label, className?, attrs? }) */
export function arrowLink({ href, label, className = '', attrs: extra = {} }) {
  const rel = /^https?:/.test(href) ? { rel: 'noopener' } : {};
  return `<a class="${['arrow-link', className].filter(Boolean).join(' ')}" href="${esc(href)}"${attrs({ ...rel, ...extra })}><span>${t(label)}</span>${icon('arrow')}</a>`;
}

/**
 * Bölüm başlığı: küçük üst yazı + başlık + giriş cümlesi.
 * sectionHead({ eyebrow?, title, lead?, headingLevel = 2, id?: başlığın id’si,
 *               split?: true → geniş ekranda başlık solda, lead sağ altta (program/tesis sayfalarındaki düzen),
 *               size?: 'lg' (varsayılan, 32→48px) | 'md' (28→34px, koyu renk; "Kim yüzecek?" gibi) })
 */
export function sectionHead({ eyebrow, title, lead, headingLevel = 2, id, split = false, size = 'lg', className = '' }) {
  const cls = ['section-head', split && 'section-head--split', size === 'md' && 'section-head--md', className].filter(Boolean).join(' ');
  const tag = h(headingLevel);
  return `<div class="${cls}">
<div class="section-head__main">
${eyebrow ? `<p class="eyebrow">${t(eyebrow)}</p>` : ''}
<${tag} class="section-head__title"${attrs({ id })}>${t(title)}</${tag}>
</div>
${lead ? `<p class="section-head__lead">${t(lead)}</p>` : ''}
</div>`;
}

/** İkonlu kısa bilgi satırları. items: [{ icon: ikon adı, text }] (programme.facts doğrudan verilebilir). */
export function factList(items, { className = '' } = {}) {
  return `<ul class="${['fact-list', className].filter(Boolean).join(' ')}">
${items.map((f) => `<li class="fact-list__item">${icon(f.icon || 'check')}<span>${t(f.text)}</span></li>`).join('\n')}
</ul>`;
}

/**
 * Program kartı (kartın tamamı tek bağlantı).
 * item: data.homeCards[i] ya da data.programmes[i] ya da { title, pill, facts[{icon,text}], waMessage, path }.
 *       Programlarda başlık = name, etiket = tag.
 * options.link: 'whatsapp' (varsayılan; ön-dolu mesajla WhatsApp, alt yazı "Bu programı sor")
 *               | 'page' (item.path’e gider, alt yazı "Programı gör")
 * options.cta: alt yazıyı değiştirir. options.headingLevel: başlık etiketi (varsayılan 3).
 */
export function programCard(item, { link = 'whatsapp', cta, headingLevel = 3 } = {}) {
  const title = item.title || item.name;
  const label = item.pill || item.tag;
  const href = link === 'page' ? item.path : waLink(item.waMessage);
  const text = cta || (link === 'page' ? 'Programı gör' : 'Bu programı sor');
  const tag = h(headingLevel);
  return `<a class="program-card" href="${esc(href)}"${link === 'page' ? '' : ' rel="noopener"'}>
<div class="program-card__head"><${tag} class="program-card__title">${t(title)}</${tag}>${label ? pill(label) : ''}</div>
${factList(item.facts)}
<div class="program-card__cta"><span>${t(text)}</span>${icon('arrow')}</div>
</a>`;
}

/**
 * Fotoğraf varsa <img>, yoksa sakin renkli panel (ortada soluk arma, YAZI YOK) basar.
 * photo: data.photos.x → { src, width, height, alt } | null
 * options: { ratio = '4x3' | '16x9' | '3x2' (kırpma oranı; sınıf olarak basılır: photo--16x9),
 *            lazy = true (ilk ekranda görünen görselde false ver), className? }
 * Görsel object-fit: cover ile orana kırpılır.
 * Yer tutucu yalnızca tesis kartlarında kullanılır (ızgara hizası bozulmasın diye); tek başına duran
 * fotoğraf blokları fotoğraf yokken hiç basılmaz (sayfa modüllerinde `photo ? … : ''`).
 */
const RATIOS = ['4x3', '16x9', '3x2'];
export function photoOrFallback(photo, { ratio = '4x3', lazy = true, className = '' } = {}) {
  if (!RATIOS.includes(ratio)) throw new Error(`photoOrFallback: bilinmeyen oran "${ratio}" (${RATIOS.join(', ')})`);
  const base = ['photo', `photo--${ratio}`];
  if (photo && photo.src) {
    return `<img class="${[...base, className].filter(Boolean).join(' ')}" src="${esc(photo.src)}" alt="${esc(photo.alt || '')}" width="${photo.width}" height="${photo.height}"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
  }
  const c = data.site.crestSmall;
  return `<div class="${[...base, 'photo--fallback', className].filter(Boolean).join(' ')}" aria-hidden="true"><img class="photo__mark" src="${c.src}" alt="" width="${c.width}" height="${c.height}" loading="lazy"></div>`;
}

/**
 * Tesis kartı: fotoğraf (ya da yer tutucu), etiket, ad, yer + adres, bağlantı.
 * venue: data.venues[i]
 * options.link: 'map' (varsayılan, "Yol tarifi al") | 'page' ("Tesisi gör", venue.path) | 'both'
 * options.headingLevel (varsayılan 3), options.lazy (fotoğraf için, varsayılan true)
 */
export function venueCard(venue, { link = 'map', headingLevel = 3, lazy = true } = {}) {
  const tag = h(headingLevel);
  const links = [];
  if (link === 'page' || link === 'both') links.push(arrowLink({ href: venue.path, label: 'Tesisi gör', attrs: { 'aria-label': `${venue.name} tesisini gör` } }));
  if (link === 'map' || link === 'both') links.push(arrowLink({ href: venue.mapUrl, label: 'Yol tarifi al', attrs: { 'aria-label': `${venue.name} için yol tarifi al` } }));
  return `<article class="venue-card">
<div class="venue-card__media">${photoOrFallback(venue.photo, { lazy })}</div>
<div class="venue-card__body">
${pill(venue.tag, { tone: 'green' })}
<${tag} class="venue-card__title">${t(venue.name)}</${tag}>
<p class="venue-card__address"><strong>${t(venue.place)}</strong><br><span>${t(venue.address)}</span></p>
<div class="venue-card__links">${links.join('')}</div>
</div>
</article>`;
}

/**
 * Yeşil "öğrenme sözü" paneli: başlık, üç kutu (8 ders / 5 ders / ücretsiz özel ders), sözün tam metni, WhatsApp düğmesi.
 * promiseBlock({ waMessage?, headingLevel = 2, id? })
 * Küçük ekranda kenarlara yaklaşması için `.container.container--panel` içine koy.
 */
export function promiseBlock({ waMessage, headingLevel = 2, id } = {}) {
  const p = data.promise;
  const tag = h(headingLevel);
  return `<div class="promise"${attrs({ id })}>
<div class="promise__head">
<p class="promise__eyebrow">${t(p.eyebrow)}</p>
<${tag} class="promise__title">${t(p.title)}</${tag}>
</div>
<ul class="promise__items">
${p.items.map((i) => `<li class="promise__item"><strong class="promise__value">${t(i.value)}</strong><span class="promise__label">${t(i.label)}</span></li>`).join('\n')}
</ul>
<p class="promise__quote">“${t(p.quote)}”</p>
<div class="promise__action">${waButton({ message: waMessage, variant: 'light' })}</div>
</div>`;
}

/**
 * Dört adım (data.steps). Küçük ekranda alt alta satırlar, geniş ekranda sütunlar.
 * steps({ highlightFirst = false → 1. adımın numarası dolu yeşil olur,
 *         note?: 1. adımın altına küçük etiket (ör. 'İlk ders burada başlar'), headingLevel = 3 })
 * Üstüne noktalı çizgi istersen ayrıca dots() koy.
 */
export function steps({ highlightFirst = false, note, headingLevel = 3 } = {}) {
  const tag = h(headingLevel);
  return `<ol class="steps">
${data.steps
  .map((s, i) => {
    const first = i === 0;
    return `<li class="steps__item${first && highlightFirst ? ' steps__item--current' : ''}">
<span class="steps__num" aria-hidden="true">${s.n}</span>
<div class="steps__body"><${tag} class="steps__title">${t(s.title)}</${tag}><p class="steps__text">${t(s.text)}</p>${first && note ? pill(note, { tone: 'green', className: 'steps__note' }) : ''}</div>
</li>`;
  })
  .join('\n')}
</ol>`;
}

/**
 * "Dört adım" bölümünün içi: başlık + noktalı çizgi + adımlar. `.container.stack` içine koy.
 * stepsSection({ eyebrow = 'Nasıl öğretiyoruz?', title?, lead?, split?, highlightFirst?, note? })
 */
export function stepsSection({ eyebrow = 'Nasıl öğretiyoruz?', title = `Dört adım.\n${data.site.lines.herKulac}`, lead, split = false, highlightFirst = false, note } = {}) {
  return `${sectionHead({ eyebrow, title, lead, split })}
${dots()}
${steps({ highlightFirst, note })}`;
}

/**
 * Tesis kartları ızgarası.
 * venueGrid({ ids = ['or-an','hosdere','sogutozu'], link = 'both', headingLevel = 3, eagerFirst = false })
 * İki tesis iki sütun, üç tesis üç sütun. eagerFirst: ilk kartın fotoğrafı ilk ekrandaysa true.
 */
export function venueGrid({ ids = ['or-an', 'hosdere', 'sogutozu'], link = 'both', headingLevel = 3, eagerFirst = false } = {}) {
  return `<div class="grid ${ids.length === 2 ? 'grid--two' : 'grid--venues'}">
${ids.map((id, i) => venueCard(data.venueById[id], { link, headingLevel, lazy: !(eagerFirst && i === 0) })).join('\n')}
</div>`;
}

/** Beyaz saatler kartı (data.hours). hoursCard({ title = 'Saatler', headingLevel = 3 }) */
export function hoursCard({ title = 'Saatler', headingLevel = 3 } = {}) {
  const tag = h(headingLevel);
  return `<div class="hours">
<${tag} class="hours__title">${t(title)}</${tag}>
<dl class="hours__list">
${data.hours.map((r) => `<div class="hours__row"><dt>${t(r.label)}</dt><dd>${t(r.value)}</dd></div>`).join('\n')}
</dl>
</div>`;
}

/**
 * Açık mavi iletişim paneli: dalga, başlık, cümle, WhatsApp + telefon düğmeleri, yanında saatler kartı.
 * contactBlock({ title = 'İlk dersi birlikte planlayalım.', text = 'Yaşı ve seviyeyi yaz; …',
 *                eyebrow?, waMessage?, waLabel = 'WhatsApp’tan yaz', hoursTitle = 'Saatler',
 *                showHours = true, headingLevel = 2, id?,
 *                heading = true → false: dalga, başlık ve cümle basılmaz (sayfanın h1’i aynı işi görüyorsa; /iletisim/) })
 * `.container.container--panel` içine koy.
 */
export function contactBlock({
  title = 'İlk dersi birlikte planlayalım.',
  text = 'Yaşı ve seviyeyi yaz; uygun tesisi ve saati biz önerelim.',
  eyebrow,
  waMessage,
  waLabel = 'WhatsApp’tan yaz',
  hoursTitle = 'Saatler',
  showHours = true,
  headingLevel = 2,
  id,
  heading = true,
} = {}) {
  const tag = h(headingLevel);
  const head = heading ? `${wave()}
${eyebrow ? `<p class="eyebrow">${t(eyebrow)}</p>` : ''}
<${tag} class="contact__title">${t(title)}</${tag}>
<p class="contact__text">${t(text)}</p>
` : '';
  return `<div class="${heading ? 'contact' : 'contact contact--bare'}"${attrs({ id })}>
<div class="contact__main">
${head}<div class="contact__actions">
${waButton({ message: waMessage, label: waLabel, grow: true })}
${phoneButton({ grow: true })}
</div>
</div>
${showHours ? hoursCard({ title: hoursTitle, headingLevel: heading ? headingLevel + 1 : headingLevel }) : ''}
</div>`;
}

/**
 * Sayfa yolu. items: [{ label, path? }] — sonuncu (path’siz) geçerli sayfadır.
 * breadcrumb([{ label: 'Ana sayfa', path: '/' }, { label: 'Tesisler', path: '/tesisler/' }, { label: 'Or-An' }])
 */
export function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="Sayfa yolu"><ol class="breadcrumb__list">
${items
  .map((it, i) => {
    const last = i === items.length - 1;
    return `<li class="breadcrumb__item">${it.path && !last ? `<a href="${esc(it.path)}">${t(it.label)}</a>` : `<span aria-current="page">${t(it.label)}</span>`}</li>`;
  })
  .join('\n')}
</ol></nav>`;
}

/**
 * Sayfa yolu olan iç sayfaların girişi: sayfa yolu, (etiket), h1, dalga, giriş cümlesi.
 * pageHero({ crumbs: breadcrumb öğeleri, pillText?, title, lead })
 * `<section class="section section--crumb">` içine koy; bütün sayfa yollu sayfalar aynı üst boşluğu kullanır.
 */
export function pageHero({ crumbs, pillText, title, lead }) {
  return `<div class="container page-hero">
${breadcrumb(crumbs)}
<div class="page-hero__top">
<div class="page-hero__headline">
${pillText ? pill(pillText, { tone: 'green' }) : ''}
<h1 class="page-hero__title">${t(title)}</h1>
</div>
<div class="page-hero__intro">
${wave()}
<p class="page-hero__lead">${t(lead)}</p>
</div>
</div>
</div>`;
}

/** Tek adımlık geri bağlantısı ("← Programlar"). backLink({ href, label }) */
export function backLink({ href, label }) {
  return `<nav class="breadcrumb" aria-label="Sayfa yolu"><a class="back-link" href="${esc(href)}">${icon('arrow-left')}<span>${t(label)}</span></a></nav>`;
}

/**
 * Ücret alanı. Rakam YOK: "Güncel ücret ve kontenjan için WhatsApp’tan sor." + düğme.
 * priceBlock({ waMessage?, headingLevel = 2 })
 */
export function priceBlock({ waMessage, headingLevel = 2 } = {}) {
  const p = data.price;
  const tag = h(headingLevel);
  return `<div class="price">
<${tag} class="eyebrow">${t(p.eyebrow)}</${tag}>
<p class="price__text">${t(p.text)}</p>
${waButton({ message: waMessage, label: p.cta })}
</div>`;
}

export default {
  esc, t, attrs, icon, button,
  wave, dots, pill, waButton, phoneButton, arrowLink, sectionHead, factList, programCard,
  photoOrFallback, venueCard, venueGrid, promiseBlock, steps, stepsSection, hoursCard, contactBlock, breadcrumb, pageHero, backLink, priceBlock,
};
