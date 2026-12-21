// Blog: "/blog/" (+ /blog/sayfa/N/), "/blog/categories/<slug>/" (+ /sayfa/N/), "/post/<slug>/".
// Adresler canlı sitedekiyle aynıdır (slug'lar Türkçe harf içerebilir; yüzde-kodsuz, NFC yazılır).
//
// İçerik src/content/blog/*.json içinde durur ve tools/import-blog.mjs ile canlı siteden alınmıştır.
// Bu dosya yalnızca dizer: metne sözcük eklemez, çıkarmaz, değiştirmez. Yaptığı işaretleme dönüşümleri:
//   - gövdedeki iç bağlantılar yeni sitedeki adrese çevrilir (üretilen sayfa → kendisi; redirects.json'da
//     karşılığı olan eski adres → oradaki hedef; hiçbir karşılığı olmayan → bağlantı kalkar, yazısı kalır)
//   - görseller depodaki kopyadan (src/assets/blog-*, tools/fetch-blog-images.mjs) lazy yüklenir
//   - tablolar kendi kutusunda yana kayar; video gömmeleri bağlantıya döner (site dış kaynak yüklemez)
//   - yalnızca tek bağlantıdan oluşan paragraf (canlıdaki düğme) oklu bağlantı görünümü alır
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { toolForPost, toolFrame } from './tools.mjs';

const CONTENT = new URL('../content/', import.meta.url);
const readJson = async (rel) => JSON.parse(await readFile(new URL(rel, CONTENT), 'utf8'));

const PER_PAGE = 24;
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Canlıda başka bir yazıya 301 olan adresler (ör. /post/ankara-cocuk-yuzme-kursu-csk) içe aktarılmaz
// (tools/import-blog.mjs → content/blog/_redirected.json); redirects.json'da 301 satırı olarak durur.
// Aynı metin yeni sitede yasal sayfa olarak da var: yazı üretilir, canonical'ı yasal sayfadır.
const CANONICAL_PAGE = {
  'çukurambar-spor-kulübü-web-sitesi-gizlilik-ve-kvkk-bilgilendirmesi': '/kvkk/',
};
// Wix "html" gömmesi olarak eklenmiş YouTube videoları (canlıda iframe; burada bağlantı).
const HTML_EMBED_YOUTUBE = { 'yuzmede-motivasyon-dopamin': 'y24yLdJWWDs' };
// Türkçe olmayan yazılar (JSON'da dil alanı yok).
const LANGS = {
  'durus-al-sibaha-fi-ankara': { lang: 'ar', dir: 'rtl' },
  'uroki-plavaniya-v-ankare': { lang: 'ru' },
  'how-much-slower-was-the-second-25-m-in-backstroke': { lang: 'en' },
  'can-freestyle-and-backstroke-have-the-same-median-over-50-m': { lang: 'en' },
  'how-well-does-a-personal-best-represent-five-25-m-swims': { lang: 'en' },
  // 21 Aralık 2026 aktarımında gelen İngilizce yazılar (iki dilli "TR / EN" yazılar Türkçe sayılır)
  'medley-swimming-relay-team-optimizer': { lang: 'en' },
  'swimming-athlete-progress-curve-calculator': { lang: 'en' },
  'swimming-pace-split-css-calculator': { lang: 'en' },
  'swimming-race-time-scenario-calculator': { lang: 'en' },
  'swimming-swolf-dps-stroke-efficiency-calculator': { lang: 'en' },
  'swimming-training-load-session-rpe-planner': { lang: 'en' },
  'yigit-gursoy-en': { lang: 'en' },
};
// Başka bir yazıyla aynı başlığı taşıyan yabancı dildeki yazının <title>'ına dil adı eklenir (sekme başlığı tekil olsun).
const LANG_NAMES = { en: 'English', ru: 'Русский', ar: 'العربية' };
// Kulüp arması 8 yazıda og:image yedeği olarak geçer; kapak görseli sayılmaz.
const CREST_FILE = 'a8e271_edb641553b4a465a8c238fb4c4ee13a2';

const nfc = (p) => {
  try {
    return decodeURI(p).normalize('NFC');
  } catch {
    return p.normalize('NFC');
  }
};

/** Sözcük sınırında kısaltır; kısaldıysa "…" ekler. */
function clip(text, max) {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s.,;:·–—-]+$/, '')}…`;
}

/** ISO (UTC) → Türkiye saatiyle gün (UTC+3, yaz saati yok). */
function localDate(iso) {
  const d = new Date(new Date(iso).getTime() + 3 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), key: d.toISOString().slice(0, 10) };
}
const trDate = (iso) => {
  const { y, m, d } = localDate(iso);
  return `${d} ${MONTHS[m]} ${y}`;
};

// build her sayfa modülünü bir kez çağırır; ana sayfa da kart ister → sonuç bellekte tutulur.
let built = null;
const build = (ctx) => (built ||= hasContent() ? buildBlog(ctx) : emptyBlog(ctx));

// İçerik depoda değilse (src/content/blog/ git dışında tutulur: yazılarda çocuk sporcuların adları ve
// fotoğrafları var, kulüp onayı olmadan herkese açık depoya girmez) blog tek bir bilgi sayfası olarak üretilir
// ve ana sayfadaki "Son yazılar" bölümü kalkar. İçeriği getirmek için: node web/tools/import-blog.mjs --sitemap
// ve node web/tools/fetch-blog-images.mjs (README → Blog).
const hasContent = () => existsSync(new URL('blog/_index.json', CONTENT));

async function emptyBlog({ data, layout, components: c }) {
  const { site, routes } = data;
  const live = 'https://www.cukurambarsporkulubu.com/blog';
  const html = `
<section class="section section--crumb">
${c.pageHero({ crumbs: [{ label: 'Ana sayfa', path: routes.home }, { label: 'Blog' }], pillText: '', title: 'Blog', lead: 'Kulübün yazıları şimdilik canlı sitede okunuyor.' })}
</section>

<section class="section section--tight">
<div class="container">
<div class="blog-empty">
<img class="blog-empty__mark" src="${site.crestSmall.src}" alt="" width="${site.crestSmall.width}" height="${site.crestSmall.height}">
<div class="blog-empty__actions">
${c.button({ href: live, label: 'Yazıları canlı sitede oku' })}
${c.button({ href: routes.araclar, label: 'Yüzme araçlarını aç', variant: 'outline' })}
</div>
</div>
</div>
</section>

<section class="section">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;
  const pages = [{
    path: routes.blog,
    section: 'blog',
    title: layout.pageTitle('Blog'),
    description: `${site.name} blogu: yazılar şimdilik canlı sitede.`,
    html,
  }];
  return { pages, listed: [], postCard: () => '' };
}

export default async function blog(ctx) {
  return (await build(ctx)).pages;
}

/** Ana sayfa için: en yeni n yazının kartları (HTML). */
export async function latestPostCards(ctx, n = 3) {
  const { listed, postCard } = await build(ctx);
  return listed.slice(0, n).map((p) => postCard(p, { headingLevel: 3 }));
}

async function buildBlog({ data, layout, components: c }) {
  const { esc } = layout;
  const { site, routes } = data;
  const ROOT = routes.blog;
  const postPath = (slug) => `/post/${slug}/`;
  const catPath = (slug) => `${ROOT}categories/${slug}/`;
  const paged = (base, n) => (n === 1 ? base : `${base}sayfa/${n}/`);

  const [index, categoryList, images, redirectTable] = await Promise.all([
    readJson('blog/_index.json'),
    readJson('blog/_categories.json'),
    readJson('blog-images.json'),
    JSON.parse(await readFile(new URL('../../redirects.json', import.meta.url), 'utf8')),
  ]);
  const posts = new Map();
  for (const item of index) posts.set(item.slug, await readJson(`blog/${item.slug}.json`));
  const catName = new Map(categoryList.map((k) => [k.slug, k.name]));

  // Listelerde görünen yazılar: en yeni önce (_index.json sırası).
  const listed = index.map((i) => posts.get(i.slug));
  const byCategory = new Map(categoryList.map((k) => [k.slug, listed.filter((p) => p.categories.some((x) => x.slug === k.slug))]));

  // ---- adres çözümü ---------------------------------------------------------------------------
  const pageCount = (n) => Math.max(1, Math.ceil(n / PER_PAGE));
  const generated = new Set([...Object.values(routes), ROOT, ...[...posts.keys()].map(postPath), ...categoryList.map((k) => catPath(k.slug))].map(nfc));
  const redirects = new Map(redirectTable.redirects.map((r) => [nfc(r.from).replace(/(.)\/$/, '$1'), r.to]));
  const unresolved = new Map(); // yol → yazı sayısı (yalnızca bilgi; build çıktısına yazılmaz)

  /** Gövdedeki kök-mutlak bağlantı → yeni sitedeki yol ya da null (karşılığı yok). Sorgu ve # atılır. */
  function resolve(href, slug) {
    const path = nfc(href.split('#')[0].split('?')[0]);
    const bare = path.length > 1 ? path.replace(/\/$/, '') : path;
    const asRoute = bare === '/' ? '/' : `${bare}/`;
    if (generated.has(asRoute)) return asRoute;
    const to = redirects.get(bare);
    if (to && generated.has(nfc(to))) return to;
    if (!unresolved.has(bare)) unresolved.set(bare, new Set());
    unresolved.get(bare).add(slug);
    return null;
  }

  // ---- görseller ------------------------------------------------------------------------------
  const localImage = (src) => {
    const hit = images[src.split('/v1/')[0]];
    if (!hit) throw new Error(`blog: görsel depoda yok → ${src} (node web/tools/fetch-blog-images.mjs çalıştır)`);
    return hit;
  };
  /** Kapak: og:image; arma değilse. */
  const coverOf = (post) => {
    if (!post.cover || post.cover.src.includes(CREST_FILE)) return null;
    return { ...localImage(post.cover.src), alt: post.cover.alt || '', inBody: post.cover.inBody };
  };

  // ---- gövde ----------------------------------------------------------------------------------
  function embedHtml(embed, tool, post) {
    if (!embed) return '';
    // Wix "html" gömmesi: içeriği canlı sayfanın HTML'inde yok; ÇSK Lab aracıysa depodaki kopyası gösterilir
    // (src/content/araclar.json, src/pages/tools.mjs). YouTube'a giden gömmeler bağlantıya döner.
    if (embed.type === 'html' && tool) return toolFrame(tool, layout);
    if (embed.type === 'html' && HTML_EMBED_YOUTUBE[post.slug]) embed = { type: 'youtube', id: HTML_EMBED_YOUTUBE[post.slug] };
    if (embed.type === 'youtube') {
      return `<p class="post__link"><a href="https://www.youtube.com/watch?v=${esc(embed.id)}" rel="noopener"><span>Videoyu YouTube’da izle</span>${layout.icon('arrow')}</a></p>`;
    }
    if (embed.type === 'video' && embed.src) {
      return `<p class="post__link"><a href="${esc(embed.src)}" rel="noopener"><span>Videoyu aç</span>${layout.icon('arrow')}</a></p>`;
    }
    return ''; // aracı bilinmeyen Wix "html" gömmesi: aktarılamadı
  }

  function bodyHtml(post, tool) {
    let html = post.body;
    html = html.replace(/<!--embed:(\d+)-->/g, (_, n) => embedHtml(post.embeds[Number(n)], tool, post));
    html = html.replace(/<img\b[^>]*>/g, (tag) => {
      const src = /\ssrc="([^"]*)"/.exec(tag)[1];
      const alt = (/\salt="([^"]*)"/.exec(tag) || [, ''])[1];
      const img = localImage(src);
      return `<img src="${img.src}" alt="${alt}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async">`;
    });
    // iç bağlantılar
    html = html.replace(/<a href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, inner) => {
      const to = resolve(href.replace(/&amp;/g, '&'), post.slug);
      return to ? `<a href="${esc(to)}">${inner}</a>` : inner;
    });
    // tek bağlantılı paragraf (canlıdaki düğme)
    html = html.replace(/<p>(<a [^>]*>)((?:(?!<\/a>)[\s\S])*)<\/a><\/p>/g, (_, open, inner) => `<p class="post__link">${open}<span>${inner}</span>${layout.icon('arrow')}</a></p>`);
    // tablo kendi kutusunda yana kayar; üç ve daha çok sütunlu olan dar ekranda sıkışmaz (--wide).
    // Kutunun adı sayfada tekil olsun diye birden çok tablo varsa numaralanır ("Tablo 1", "Tablo 2"…).
    const tableCount = (html.match(/<table>/g) || []).length;
    let tableNo = 0;
    html = html.replace(/<table>([\s\S]*?)<\/table>/g, (_, inner) => {
      const cols = ((/<tr>([\s\S]*?)<\/tr>/.exec(inner) || [, ''])[1].match(/<t[hd][\s>]/g) || []).length;
      tableNo += 1;
      const label = tableCount > 1 ? `Tablo ${tableNo}` : 'Tablo';
      return `<div class="post__table${cols > 2 ? ' post__table--wide' : ''}" role="region" aria-label="${label}" tabindex="0"><table>${inner}</table></div>`;
    });
    // okunur kaynak: blok başına bir satır
    return html.replace(/(<\/(?:p|h2|h3|h4|ul|ol|blockquote|figure|div)>)(?=<)/g, '$1\n');
  }

  // ---- parçalar -------------------------------------------------------------------------------
  const langAttrs = (slug) => {
    const l = LANGS[slug];
    return l ? ` lang="${l.lang}"${l.dir ? ` dir="${l.dir}"` : ''}` : '';
  };
  const timeTag = (iso) => `<time datetime="${localDate(iso).key}">${trDate(iso)}</time>`;
  const readTime = (post) => (post.readingMinutes ? `${post.readingMinutes} dakikada okunur` : '');
  const catPills = (post, { tone = 'water' } = {}) =>
    post.categories.length
      ? `<p class="post-cats">${post.categories.map((k) => `<a class="pill pill--${tone} post-cats__link" href="${catPath(k.slug)}">${esc(k.name)}</a>`).join('')}</p>`
      : '';

  /** Liste kartı. Kapak yoksa yalnızca yazı. */
  function postCard(post, { headingLevel = 2, lazy = true } = {}) {
    const cover = coverOf(post);
    const tag = `h${headingLevel}`;
    const meta = [timeTag(post.published), readTime(post)].filter(Boolean).join('<span aria-hidden="true"> · </span>');
    return `<article class="post-card${cover ? ' post-card--cover' : ''}">
${cover ? `<img class="post-card__img" src="${cover.src}" alt="" width="${cover.width}" height="${cover.height}"${lazy ? ' loading="lazy"' : ''} decoding="async">\n` : ''}<div class="post-card__body">
<p class="post-card__meta">${meta}</p>
<${tag} class="post-card__title"${langAttrs(post.slug)}><a href="${postPath(post.slug)}">${esc(post.title)}</a></${tag}>
<p class="post-card__excerpt"${langAttrs(post.slug)}>${esc(clip(post.excerpt || post.description, 170))}</p>
${catPills(post)}
</div>
</article>`;
  }

  /** Kategori şeridi: Tümü + kategoriler (yazı sayısıyla). */
  const catNav = (current) => `<nav class="blog-cats" aria-label="Kategoriler"><ul class="blog-cats__list">
<li><a class="blog-cats__link" href="${ROOT}"${current === null ? ' aria-current="page"' : ''}>Tümü <span class="blog-cats__count">${listed.length}</span></a></li>
${categoryList
  .map((k) => `<li><a class="blog-cats__link" href="${catPath(k.slug)}"${current === k.slug ? ' aria-current="page"' : ''}>${esc(k.name)} <span class="blog-cats__count">${byCategory.get(k.slug).length}</span></a></li>`)
  .join('\n')}
</ul></nav>`;

  function pagination(base, page, total) {
    if (total < 2) return '';
    const link = (n, label, cls, rel) => `<a class="pager__${cls}" href="${paged(base, n)}"${rel ? ` rel="${rel}"` : ''}>${label}</a>`;
    const nums = [];
    for (let n = 1; n <= total; n += 1) {
      nums.push(n === page ? `<li><span class="pager__num" aria-current="page"><span class="visually-hidden">Sayfa </span>${n}</span></li>` : `<li>${link(n, `<span class="visually-hidden">Sayfa </span>${n}`, 'num')}</li>`);
    }
    return `<nav class="pager" aria-label="Sayfalar">
${page > 1 ? link(page - 1, `${layout.icon('arrow-left')}<span>Daha yeni</span>`, 'step', 'prev') : '<span class="pager__step pager__step--off" aria-hidden="true"></span>'}
<ol class="pager__list">
${nums.join('\n')}
</ol>
${page < total ? link(page + 1, `<span>Daha eski</span>${layout.icon('arrow')}`, 'step', 'next') : '<span class="pager__step pager__step--off" aria-hidden="true"></span>'}
</nav>`;
  }

  // ---- liste sayfaları ------------------------------------------------------------------------
  const pages = [];

  function listPages({ base, items, category }) {
    const total = pageCount(items.length);
    for (let n = 1; n <= total; n += 1) {
      const slice = items.slice((n - 1) * PER_PAGE, n * PER_PAGE);
      const name = category ? category.name : 'Blog';
      const crumbs = [{ label: 'Ana sayfa', path: routes.home }];
      if (category) crumbs.push({ label: 'Blog', path: ROOT });
      crumbs.push({ label: name });
      const lead = category ? `Bu kategoride ${items.length} yazı var. En yeni en üstte.` : `Kulübün yayımladığı ${items.length} yazı. En yeni en üstte.`;
      const pageNote = total > 1 ? `Sayfa ${n} / ${total}` : '';
      const html = `
<section class="section section--crumb">
${c.pageHero({ crumbs, pillText: category ? 'Blog' : '', title: name, lead })}
</section>

<section class="section section--tight">
<div class="container blog-list">
${catNav(category ? category.slug : null)}
${pageNote ? `<p class="blog-list__page">${pageNote}</p>` : ''}
<div class="grid blog-grid">
${slice.map((p, i) => postCard(p, { lazy: i > 2 })).join('\n')}
</div>
${pagination(base, n, total)}
</div>
</section>

<section class="section">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;
      const label = category ? `${category.name} — Blog` : 'Blog';
      const about = category ? `${site.name} blogu, ${category.name} kategorisi: ${items.length} yazı` : `${site.name} blogu: kulübün yayımladığı ${items.length} yazı`;
      pages.push({
        path: paged(base, n),
        section: 'blog',
        title: layout.pageTitle(n === 1 ? label : `${label} — Sayfa ${n}`),
        description: n === 1 ? `${about}. En yeni en üstte.` : `${about}. Sayfa ${n} / ${total}.`,
        html,
      });
    }
  }

  listPages({ base: ROOT, items: listed });
  for (const k of categoryList) listPages({ base: catPath(k.slug), items: byCategory.get(k.slug), category: k });

  // ---- yazı sayfaları -------------------------------------------------------------------------
  /** İlgili yazılar: aynı kategoride bu yazıdan sonra gelen (daha eski) 3 yazı; sona gelince baştan sürer. */
  function related(post) {
    const key = post.slug;
    const pool = post.categories.length ? byCategory.get(post.categories[0].slug) : listed;
    const others = pool.filter((p) => p.slug !== key);
    if (!others.length) return [];
    const at = pool.findIndex((p) => p.slug === key);
    const start = at < 0 ? 0 : at % others.length;
    return [0, 1, 2].filter((i) => i < others.length).map((i) => others[(start + i) % others.length]);
  }

  for (const post of posts.values()) {
    const tool = await toolForPost(post.slug);
    const path = postPath(post.slug);
    const cover = coverOf(post);
    const first = post.categories[0];
    const crumbs = [{ label: 'Ana sayfa', path: routes.home }, { label: 'Blog', path: ROOT }];
    if (first) crumbs.push({ label: first.name, path: catPath(first.slug) });
    crumbs.push({ label: post.title });
    const updated = localDate(post.modified).key > localDate(post.published).key ? `Güncelleme: ${timeTag(post.modified)}` : '';
    const meta = [timeTag(post.published), readTime(post), updated].filter(Boolean).join('<span aria-hidden="true"> · </span>');
    const more = related(post);
    const canonical = CANONICAL_PAGE[post.slug];
    const canonicalUrl = site.baseUrl + encodeURI(canonical || path);
    const lang = LANGS[post.slug];

    const jsonLd = [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.description || post.excerpt,
        datePublished: post.published,
        dateModified: post.modified,
        inLanguage: lang ? lang.lang : 'tr',
        mainEntityOfPage: canonicalUrl,
        ...(cover ? { image: site.baseUrl + cover.src } : {}),
        publisher: { '@type': 'Organization', name: site.name, url: `${site.baseUrl}/`, logo: site.baseUrl + site.crest.src },
      },
    ];
    // Sık sorulan sorular gövdenin içinde zaten yazılı; burada yalnızca yapılandırılmış veri olarak yinelenir.
    if (post.faq.length) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: post.faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      });
    }

    const html = `
<article class="post">
<section class="section section--crumb">
<div class="container post__top">
${c.breadcrumb(crumbs)}
<header class="post__head">
${catPills(post, { tone: 'green' })}
<h1 class="post__title"${langAttrs(post.slug)}>${esc(post.title)}</h1>
${c.wave()}
<p class="post__meta">${meta}</p>
</header>
</div>
</section>

<section class="section section--tight">
<div class="container post__layout">
<div class="post__main">
${cover && !cover.inBody ? `<figure class="post__cover${cover.height > cover.width ? ' post__cover--tall' : ''}"><img src="${cover.src}" alt="${esc(cover.alt)}" width="${cover.width}" height="${cover.height}" decoding="async"></figure>\n` : ''}<div class="post__body"${langAttrs(post.slug)}>
${bodyHtml(post, tool)}
</div>
</div>
<aside class="post__aside" aria-label="Blog kategorileri">
<h2 class="post__aside-title">Kategoriler</h2>
<ul class="post__aside-list">
${categoryList.map((k) => `<li><a href="${catPath(k.slug)}"><span>${esc(k.name)}</span><span class="post__aside-count">${byCategory.get(k.slug).length}</span></a></li>`).join('\n')}
</ul>
${c.arrowLink({ href: ROOT, label: 'Bütün yazılar' })}
</aside>
</div>
</section>
</article>
${
  more.length
    ? `
<section class="section">
<div class="container stack">
${c.sectionHead({ title: first ? 'İlgili yazılar' : 'Diğer yazılar', size: 'md' })}
<div class="grid blog-grid">
${more.map((p) => postCard(p, { headingLevel: 3 })).join('\n')}
</div>
</div>
</section>
`
    : ''
}
<section class="section">
<div class="container container--panel">
${c.contactBlock()}
</div>
</section>
`;
    // Yazı başlıkları çoğunlukla kulübün adını ya da "ÇSK"yi zaten taşır; taşımıyorsa eklenir.
    // Sitenin kendi sayfasıyla aynı adı taşıyan yazı (ör. "Gizlilik Politikası") <title> içinde ayırt edilir.
    const clash = [...data.nav, ...data.legalNav].some((item) => item.label === post.title);
    const twin = lang && [...posts.values()].some((p) => p !== post && p.title === post.title);
    const shown = twin ? `${post.title} — ${LANG_NAMES[lang.lang] || lang.lang}` : post.title;
    const title = /ÇSK|Çukurambar/.test(shown) ? shown : layout.pageTitle(clash ? `${shown} — Blog yazısı` : shown);
    pages.push({
      path,
      section: 'blog',
      title,
      description: clip(post.description || post.excerpt, 180),
      html,
      ogType: 'article',
      ...(cover ? { ogImage: cover.src } : {}),
      ...(canonical ? { canonical } : {}),
      jsonLd,
    });
  }

  // Karşılığı olmayan gövde bağlantıları: CSK_BLOG_LINKS=1 ile dökülür (README → Blog).
  if (process.env.CSK_BLOG_LINKS) {
    for (const [p, set] of [...unresolved].sort((a, b) => b[1].size - a[1].size)) console.error(`blog: karşılığı yok → ${p} (${set.size} yazı)`);
  }
  return { pages, listed, postCard };
}
