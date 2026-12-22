// layout.mjs — sayfa kabuğu ve en temel yardımcılar.
//
// KURAL: Sayfa ve bileşen HTML’inde bütün iç bağlantılar ve görseller KÖK-MUTLAK yazılır
// ("/programlar/", "/assets/arma.png"). renderPage() bunları sayfa derinliğine göre göreli yola çevirir.
//
// Dışa açılanlar:
//   esc(s)                         HTML kaçışı
//   t(s)                           esc + "\n" → <br> + "Or-An…" ve "19.00–20.30" gibi parçaları satırda bölünmez yapar
//   attrs(obj)                     { id:'x', hidden:true } → ' id="x" hidden'
//   icon(name, {size, className})  satır içi SVG (aria-hidden). Adlar: users, clock, calendar, pin, check, arrow, arrow-left, whatsapp, phone, menu, close
//   waLink(message?)               https://wa.me/… (mesaj verilirse ön-dolu)
//   telLink()                      tel:+90…
//   pageTitle(name?)               "Ad · Çukurambar Spor Kulübü"
//   button({...})                  bkz. aşağıda
//   siteHeader / siteFooter / actionBar   kabuk parçaları (renderPage kendisi çağırır)
//   renderPage(page, options)      tam HTML belgesi (yalnızca build.mjs çağırır)
//   relativize(html, pagePath)     kök-mutlak → göreli

import { site, nav, legalNav, routes } from './data.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** HTML kaçışı. null/undefined → ''. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"]/g, (c) => ESC[c]);
}

/** Görünen metin: kaçış + satır sonu → <br> + bölünmemesi gereken parçalar (Or-An, saat aralıkları). */
export function t(value) {
  return esc(value)
    .replace(/Or-An(’\p{L}+)?|\d{2}\.\d{2}–\d{2}\.\d{2}/gu, '<span class="nowrap">$&</span>')
    .replace(/\n/g, '<br>');
}

/** Nitelik nesnesini HTML’e çevirir; false/null/undefined atlanır, true değersiz yazılır. */
export function attrs(obj = {}) {
  return Object.entries(obj)
    .filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`))
    .join('');
}

// İkon seti: [viewBox kenarı, çizgi kalınlığı, yollar]. Hepsi stroke, currentColor.
const ICONS = {
  users: [18, 1.7, '<circle cx="6.5" cy="6" r="2.5"/><path d="M2 15c0-2.5 2-4.5 4.5-4.5S11 12.5 11 15"/><circle cx="12.5" cy="7" r="2"/><path d="M13 10.8c1.8.3 3 1.9 3 4.2"/>'],
  // clock = süre ya da saat aralığı; calendar = haftanın günü + saat satırları
  clock: [18, 1.7, '<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5V9l2.5 1.5"/>'],
  calendar: [18, 1.7, '<rect x="2.5" y="3.5" width="13" height="12" rx="2"/><path d="M2.5 7.5h13M6 2v3M12 2v3"/>'],
  pin: [18, 1.7, '<path d="M9 16s5-4.6 5-8.5a5 5 0 0 0-10 0C4 11.400 9 16 9 16z"/><circle cx="9" cy="7.5" r="1.8"/>'],
  check: [18, 1.7, '<circle cx="9" cy="9" r="6.5"/><path d="M6 9.2l2 2 4-4.4"/>'],
  arrow: [18, 2, '<path d="M3 9h12M10 4l5 5-5 5"/>'],
  'arrow-left': [18, 2, '<path d="M15 9H3M8 4L3 9l5 5"/>'],
  whatsapp: [20, 1.8, '<path d="M3 17l1.2-3.6A7 7 0 1 1 7 16.2L3 17z"/><path d="M7.5 8.2c.4 2 1.9 3.6 4.3 4.3"/>'],
  phone: [20, 1.8, '<path d="M4 3h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A14.5 14.5 0 0 1 2.5 4.6 1.5 1.5 0 0 1 4 3z"/>'],
  menu: [22, 2, '<path d="M4 7h14M4 15h14"/>'],
  close: [22, 2, '<path d="M5 5l12 12M17 5L5 17"/>'],
};

const ICON_NAMES = Object.keys(ICONS);

/** Satır içi SVG ikon. size verilmezse ikonun doğal boyu (18/20/22). Renk: currentColor (CSS ile değişir). */
export function icon(name, { size, className = '' } = {}) {
  const def = ICONS[name];
  if (!def) throw new Error(`Bilinmeyen ikon: ${name} (var olanlar: ${ICON_NAMES.join(', ')})`);
  const [box, stroke, paths] = def;
  const s = size || box;
  const cls = ['icon', `icon--${name}`, className].filter(Boolean).join(' ');
  return `<svg class="${cls}" aria-hidden="true" focusable="false" width="${s}" height="${s}" viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

/** WhatsApp bağlantısı. message verilirse ?text=… ile ön-dolu gelir. */
export function waLink(message) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function telLink() {
  return `tel:${site.phoneE164}`;
}

/** Benzersiz <title> üretir: pageTitle('Minikler') → "Minikler · Çukurambar Spor Kulübü". */
export function pageTitle(name) {
  return name ? `${name} · ${site.name}` : site.name;
}

/**
 * Düğme görünümlü bağlantı.
 * button({ href, label, icon?: ikon adı, variant?: 'primary'|'outline'|'light', size?: 'md'|'sm',
 *          block?: bool (tam genişlik), grow?: bool (flex satırında eşit paylaşır), className?, attrs?: {} })
 * Dış bağlantılara (http…) rel="noopener" eklenir. label t() ile işlenir.
 */
export function button({ href, label, icon: iconName, variant = 'primary', size = 'md', block = false, grow = false, className = '', attrs: extra = {} }) {
  const cls = ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', grow && 'btn--grow', className]
    .filter(Boolean)
    .join(' ');
  const rel = /^https?:/.test(href) ? { rel: 'noopener' } : {};
  return `<a class="${cls}" href="${esc(href)}"${attrs({ ...rel, ...extra })}>${iconName ? icon(iconName) : ''}<span>${t(label)}</span></a>`;
}

function brand() {
  const c = site.crestSmall;
  return `<a class="brand" href="${routes.home}">
<img class="brand__crest" src="${c.src}" alt="${esc(site.name)} arması" width="${c.width}" height="${c.height}">
<span class="brand__text"><span class="brand__name">${esc(site.name)}</span><span class="brand__tag">${esc(site.tagline)}</span></span>
</a>`;
}

function navLinks(section, className, { desktop = false } = {}) {
  return nav
    .filter((item) => !desktop || item.desktop !== false)
    .map((item) => `<a class="${className}" href="${item.path}"${item.section === section ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`)
    .join('\n');
}

/**
 * Üst bant: arma + ad, masaüstü menü (≥1120px), telefon + WhatsApp, küçük ekranda <details> ile açılan menü
 * (JS olmadan çalışır; site.js yalnızca Escape/dışarı tıklama ile kapatmayı ekler).
 */
export function siteHeader({ section = 'none', waMessage } = {}) {
  return `<header class="site-header">
<div class="container site-header__inner">
${brand()}
<nav class="site-nav" aria-label="Ana menü">
${navLinks(section, 'site-nav__link', { desktop: true })}
</nav>
<div class="site-header__actions">
<a class="site-header__phone" href="${telLink()}" title="${esc(site.phoneDisplay)}">${icon('phone', { size: 18 })}<span>Ara: ${esc(site.phoneDisplay)}</span></a>
${button({ href: waLink(waMessage), label: 'WhatsApp’tan yaz', icon: 'whatsapp', size: 'sm', className: 'site-header__wa' })}
<details class="menu" data-menu>
<summary class="menu__toggle" aria-label="Menü">${icon('menu', { className: 'menu__icon-open' })}${icon('close', { className: 'menu__icon-close' })}</summary>
<nav class="menu__panel" aria-label="Mobil menü">
<div class="container menu__list">
<a class="menu__link" href="${routes.home}"${section === 'home' ? ' aria-current="page"' : ''}>Ana sayfa</a>
${navLinks(section, 'menu__link')}
<a class="menu__link menu__link--phone" href="${telLink()}">${icon('phone', { size: 18 })}<span>${esc(site.phoneDisplay)}</span></a>
</div>
</nav>
</details>
</div>
</div>
</header>`;
}

/** Alt bant: arma, motto, kısa kulüp notu, alt menü ve yasal metin bağlantıları. */
export function siteFooter({ section = 'none' } = {}) {
  const c = site.crestSmall;
  return `<footer class="site-footer">
<div class="container site-footer__inner">
<div class="site-footer__brand">
<img class="site-footer__crest" src="${c.src}" alt="" width="${c.width}" height="${c.height}" loading="lazy">
<div class="site-footer__text"><p class="site-footer__motto">${esc(site.motto)}</p><p class="site-footer__note">${esc(site.footerNote)}</p></div>
</div>
<nav class="site-footer__nav" aria-label="Alt menü">
${navLinks(section, 'site-footer__link')}
</nav>
<nav class="site-footer__legal" aria-label="Yasal metinler">
${legalNav.map((item) => `<a class="site-footer__legal-link" href="${item.path}"${item.section === section ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`).join('\n')}
</nav>
</div>
</footer>`;
}

/** Küçük ekranlarda (768px altı) sayfanın altına yapışan tek eylem çubuğu: Ara + WhatsApp’tan yaz. */
export function actionBar({ waMessage } = {}) {
  return `<nav class="action-bar" aria-label="Hızlı iletişim">
${button({ href: telLink(), label: 'Ara', icon: 'phone', variant: 'outline', size: 'sm' })}
${button({ href: waLink(waMessage), label: 'WhatsApp’tan yaz', icon: 'whatsapp', size: 'sm' })}
</nav>`;
}

/** Sayfa yolundaki klasör sayısı: "/" → 0, "/programlar/minikler/" → 2, "/404.html" → 0. */
export function depthOf(pagePath) {
  return pagePath.split('/').filter(Boolean).length - (pagePath.endsWith('/') ? 0 : 1);
}

/**
 * Kök-mutlak href/src/srcset değerlerini sayfaya göre göreli yapar ("/tesisler/" → "../../tesisler/").
 * basePath verilirse (ör. 404 sayfası) göreli yerine o ön ek kullanılır ("/" ya da "/alt-yol/").
 * explicitIndex: "/" ile biten bağlantılar (href) "index.html" ile biter ("../tesisler/index.html#adres");
 * klasör adresini kendiliğinden index.html'e çevirmeyen barındırma için (build.mjs --explicit-index).
 */
export function relativize(html, pagePath, basePath, { explicitIndex = false } = {}) {
  const prefix = basePath ?? '../'.repeat(depthOf(pagePath));
  const fix = (p) => {
    const out = prefix + p.slice(1);
    return out === '' ? './' : out;
  };
  const fixLink = (p) => {
    if (!explicitIndex) return fix(p);
    const out = prefix + p.slice(1);
    const cut = out.search(/[?#]/);
    const path = cut < 0 ? out : out.slice(0, cut);
    const rest = cut < 0 ? '' : out.slice(cut);
    return path === '' || path.endsWith('/') ? `${path}index.html${rest}` : out;
  };
  return html
    .replace(/\b(href|src|poster)="(\/(?!\/)[^"]*)"/g, (_, a, p) => `${a}="${a === 'href' ? fixLink(p) : fix(p)}"`)
    .replace(/\bsrcset="([^"]*)"/g, (_, v) => `srcset="${v.replace(/(^|,\s*)(\/(?!\/)\S*)/g, (m, sep, p) => sep + fix(p))}"`);
}

/**
 * Tam HTML belgesi. Yalnızca build.mjs çağırır.
 * page: { path, title, description, html, section?, waMessage?, flushEnd?, absoluteLinks?, noindex? }
 *   waMessage     üst banttaki ve alt çubuktaki WhatsApp düğmesinin ön-dolu mesajı (sayfa bağlamı)
 *   flushEnd      true ise <main> alt boşluğu kalkar (son bölümü alt banda yaslanan sayfalar)
 *   canonical     aynı içeriğin asıl adresi başka bir sayfaysa o sayfanın yolu (blogdaki yinelenen yazılar)
 *   ogType        'article' (blog yazısı); verilmezse 'website'
 *   ogImage       og:image için kök-mutlak varlık yolu; verilmezse arma
 *   jsonLd        <head> içine yazılacak yapılandırılmış veri nesneleri dizisi
 *   noindex       true ise sayfa her zaman noindex kalır; canonical ve og:url yazılmaz (404)
 *   absoluteLinks true ise bağlantılar göreli değil basePath ile yazılır (404 her adresten sunulduğu için)
 *   scripts       ek betikler (kök-mutlak varlık yolları; defer ile yüklenir) — temanın ana sayfa sahnesi gibi
 * options: { index: bool (false → noindex), version: önbellek kırıcı, basePath: '/',
 *            explicitIndex: bool (bkz. relativize),
 *            theme?: { themeColor, bodyClass(page) → sınıf, beforeHeader(page) → HTML, scripts(page) → ek betik yolları,
 *                      head(page) → <head> sonuna eklenecek HTML } — verilmezse çıktı temasız sitedir }
 */
export function renderPage(page, { index = false, version = '', basePath = '/', explicitIndex = false, theme = null } = {}) {
  const section = page.section || 'none';
  // ASCII olmayan yollar (blog) yüzde-kodlanır. page.canonical: aynı içeriğin asıl adresi başka bir sayfaysa onun yolu.
  const canonical = site.baseUrl + encodeURI(page.canonical || page.path);
  const ogImage = page.ogImage || site.crest.src;
  // JSON-LD: "<" kaçışlanır ki metin içindeki "</script>" belgeyi bozmasın.
  const jsonLd = (page.jsonLd || []).map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>\n`).join('');
  const v = version ? `?v=${version}` : '';
  const robots = index && !page.noindex ? '' : '\n<meta name="robots" content="noindex, nofollow">';
  const doc = `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">${robots}
${page.noindex ? '' : `<link rel="canonical" href="${esc(canonical)}">
`}<meta property="og:type" content="${page.ogType === 'article' ? 'article' : 'website'}">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
${page.noindex ? '' : `<meta property="og:url" content="${esc(canonical)}">
`}<meta property="og:image" content="${esc(site.baseUrl + ogImage)}">
${theme ? `<meta name="theme-color" content="${esc(theme.themeColor)}">` : '<meta name="theme-color" content="#0f5c36"><!-- tokens.css --c-green ile aynı -->'}
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&amp;family=Figtree:wght@400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="/assets/site.css${v}">
<script src="/assets/site.js${v}" defer></script>
${[...(page.scripts || []), ...((theme && theme.scripts && theme.scripts(page)) || [])].map((src) => `<script src="${esc(src)}${v}" defer></script>\n`).join('')}${theme && theme.head ? theme.head(page) : ''}${jsonLd}</head>
<body${theme ? attrs({ class: theme.bodyClass(page) || false }) : ''}>
<a class="skip-link" href="#icerik">İçeriğe geç</a>
${theme && theme.beforeHeader ? theme.beforeHeader(page) : ''}${siteHeader({ section, waMessage: page.waMessage })}
<main id="icerik" class="site-main${page.flushEnd ? ' site-main--flush' : ''}">
${page.html}
</main>
${siteFooter({ section })}
${actionBar({ waMessage: page.waMessage })}
</body>
</html>
`;
  return relativize(doc, page.path, page.absoluteLinks ? basePath : undefined, { explicitIndex });
}

export default { esc, t, attrs, icon, waLink, telLink, pageTitle, button, siteHeader, siteFooter, actionBar, depthOf, relativize, renderPage };
