#!/usr/bin/env node
// build.mjs — Node 22, bağımlılık yok.
//   node web/build.mjs            src/ → site/ üretir ve doğrular
//   node web/build.mjs --check    yalnızca doğrular, dosya yazmaz; site/ kaynakla aynı değilse hata verir
//   node web/build.mjs --index    arama motorlarına açık üretir (noindex kalkar, sitemap.xml + açık robots.txt yazılır)
//   node web/build.mjs --strict   rotada tanımlı ama henüz üretilmemiş sayfaya giden bağlantı ve
//                                 redirects.json içinde sayfası henüz üretilmemiş blog hedefi de hata sayılır
//   node web/build.mjs --base=/alt-yol/   404 sayfasındaki kök-mutlak bağlantıların ön eki (varsayılan "/")
//   node web/build.mjs --theme=c  ayrı tema üretimi: src/themes/c/ → site-c/ (site/ dokunulmaz; --check ile de çalışır)
//   node web/build.mjs --explicit-index   iç bağlantılar "/" yerine "index.html" ile biter (klasör adresi sunmayan barındırma)
//   node web/build.mjs --out=<klasör>  çıktıyı başka bir klasöre yazar (göreli yol web/ klasörüne göredir; deneme üretimleri için)
import { readdir, readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const INDEX = args.includes('--index');
const STRICT = args.includes('--strict');
const BASE = (args.find((a) => a.startsWith('--base=')) || '--base=/').slice(7).replace(/\/?$/, '/');
const EXPLICIT_INDEX = args.includes('--explicit-index');
const THEME_ID = (args.find((a) => a.startsWith('--theme=')) || '').slice(8);
const OUT_ARG = (args.find((a) => a.startsWith('--out=')) || '').slice(6);

const load = (rel) => import(pathToFileURL(join(SRC, rel)).href);
const data = (await load('data.mjs')).default;
const layout = await load('layout.mjs');
const components = await load('components.mjs');

// ---- tema (isteğe bağlı) ----------------------------------------------------------------------
// Tema yoksa üretim eskisiyle birebir aynıdır. Tema: src/themes/<id>/theme.mjs (bkz. src/themes/c/theme.mjs).
let theme = null;
if (THEME_ID) {
  const themeFile = join(SRC, 'themes', THEME_ID, 'theme.mjs');
  if (!/^[a-z0-9-]+$/.test(THEME_ID) || !existsSync(themeFile)) {
    console.error(`Bilinmeyen tema: ${THEME_ID} (src/themes/<ad>/theme.mjs yok)`);
    process.exit(1);
  }
  theme = (await import(pathToFileURL(themeFile).href)).default;
}
const OUT = OUT_ARG ? resolve(ROOT, OUT_ARG) : join(ROOT, theme ? theme.outDir : 'site');
const OUT_NAME = OUT_ARG ? relative(ROOT, OUT) || '.' : theme ? theme.outDir : 'site';
// --out ile yanlışlıkla kaynağı ya da depo kökünü silmemek için: hedef web/ klasörünün kendisi, üstü ya da src/ olamaz.
if (OUT_ARG && (OUT === ROOT || ROOT.startsWith(OUT + '/') || OUT === SRC || OUT.startsWith(SRC + '/') || SRC.startsWith(OUT + '/'))) {
  console.error(`--out bu klasör olamaz: ${OUT}`);
  process.exit(1);
}

const errors = [];
const notices = [];

// ---- sayfalar -------------------------------------------------------------------------------
const pageFiles = (await readdir(join(SRC, 'pages'))).filter((f) => f.endsWith('.mjs')).sort();
const pages = [];
for (const file of pageFiles) {
  const mod = await load(`pages/${file}`);
  if (typeof mod.default !== 'function') {
    errors.push(`pages/${file}: default export bir fonksiyon olmalı`);
    continue;
  }
  const result = await mod.default({ data, layout, components });
  for (const page of [result].flat()) {
    if (!page) continue;
    for (const key of ['path', 'title', 'description', 'html']) {
      if (typeof page[key] !== 'string' || !page[key].trim()) errors.push(`pages/${file}: sayfa nesnesinde "${key}" eksik`);
    }
    pages.push({ ...page, source: `pages/${file}` });
  }
}

// Tema sayfaları: aynı path'teki ortak sayfanın yerini alır (ör. temanın ana sayfası).
if (theme) {
  for (const [file, mod] of Object.entries(theme.pages || {})) {
    const result = await mod({ data, layout, components });
    for (const page of [result].flat()) {
      if (!page) continue;
      for (const key of ['path', 'title', 'description', 'html']) {
        if (typeof page[key] !== 'string' || !page[key].trim()) errors.push(`themes/${theme.id}/${file}: sayfa nesnesinde "${key}" eksik`);
      }
      const i = pages.findIndex((p) => p.path === page.path);
      const entry = { ...page, source: `themes/${theme.id}/${file}` };
      if (i >= 0) pages[i] = entry;
      else pages.push(entry);
    }
  }
}

// ---- css / js / varlıklar -------------------------------------------------------------------
const cssDir = join(SRC, 'css');
const cssAll = (await readdir(cssDir)).filter((f) => f.endsWith('.css'));
const cssFirst = ['tokens.css', 'base.css', 'components.css'];
const cssOrder = [...cssFirst.filter((f) => cssAll.includes(f)), ...cssAll.filter((f) => !cssFirst.includes(f)).sort()];
let css = '';
for (const f of cssOrder) css += `/* ==== ${f} ==== */\n${(await readFile(join(cssDir, f), 'utf8')).trim()}\n\n`;
const js = await readFile(join(SRC, 'js', 'site.js'), 'utf8');
const assetFiles = (await readdir(join(SRC, 'assets'))).filter((f) => !f.startsWith('.'));

// Tema: kendi CSS'i ortak CSS'in ARDINDAN eklenir (alfabetik); kendi JS dosyaları ve varlıkları /assets/ altına yazılır.
const themeDir = theme ? join(SRC, 'themes', theme.id) : null;
const themeJs = new Map(); // dosya adı → içerik
const themeAssetFiles = [];
if (theme) {
  const tcss = existsSync(join(themeDir, 'css')) ? (await readdir(join(themeDir, 'css'))).filter((f) => f.endsWith('.css')).sort() : [];
  for (const f of tcss) {
    css += `/* ==== themes/${theme.id}/${f} ==== */\n${(await readFile(join(themeDir, 'css', f), 'utf8')).trim()}\n\n`;
    cssOrder.push(`themes/${theme.id}/${f}`);
  }
  if (existsSync(join(themeDir, 'js'))) {
    for (const f of (await readdir(join(themeDir, 'js'))).filter((f) => f.endsWith('.js')).sort()) themeJs.set(f, await readFile(join(themeDir, 'js', f), 'utf8'));
  }
  if (existsSync(join(themeDir, 'assets'))) themeAssetFiles.push(...(await readdir(join(themeDir, 'assets'))).filter((f) => !f.startsWith('.')));
  for (const f of [...themeJs.keys(), ...themeAssetFiles]) {
    if (assetFiles.includes(f) || f === 'site.js' || f === 'site.css') errors.push(`themes/${theme.id}: ${f} ortak bir varlıkla aynı adı taşıyor`);
  }
}
const versionHash = createHash('sha1').update(css).update(js);
for (const content of themeJs.values()) versionHash.update(content);
const version = versionHash.digest('hex').slice(0, 8);

// site/ içinde var olacak kök-mutlak yollar
const assetPaths = new Set(['/assets/site.css', '/assets/site.js', ...assetFiles.map((f) => `/assets/${f}`)]);
for (const f of [...themeJs.keys(), ...themeAssetFiles]) assetPaths.add(`/assets/${f}`);
const renderOpts = { index: INDEX, version, ...(theme ? { theme } : {}) };
const fileOf = (p) => (p.endsWith('/') ? `${p}index.html` : p);

// ---- doğrulama ------------------------------------------------------------------------------
const byPath = new Map();
const byTitle = new Map();
for (const page of pages) {
  if (typeof page.path !== 'string') continue;
  if (!page.path.startsWith('/') || !(page.path.endsWith('/') || page.path.endsWith('.html'))) {
    errors.push(`${page.source}: path "/" ile başlamalı ve "/" ya da ".html" ile bitmeli → ${page.path}`);
  }
  if (byPath.has(page.path)) errors.push(`Aynı path iki kez üretildi: ${page.path} (${byPath.get(page.path).source}, ${page.source})`);
  byPath.set(page.path, page);
  // Asıl adresi başka sayfa olan yinelenen sayfa (page.canonical) başlık denetimine girmez; hedefi üretilmiş olmalı.
  if (page.canonical && page.canonical !== page.path) continue;
  if (byTitle.has(page.title)) errors.push(`Aynı <title> iki sayfada: "${page.title}" (${byTitle.get(page.title)}, ${page.path})`);
  byTitle.set(page.title, page.path);
}

for (const page of pages) {
  if (page.canonical && !byPath.has(page.canonical)) errors.push(`${page.path}: canonical üretilen bir sayfa değil → ${page.canonical}`);
}

const declaredRoutes = new Set(Object.values(data.routes));
for (const r of declaredRoutes) if (!byPath.has(r)) notices.push(`Rota tanımlı ama sayfası henüz yok: ${r}`);

const rendered = new Map();
for (const page of pages) {
  if (typeof page.html !== 'string') continue;
  rendered.set(page.path, layout.renderPage(page, { ...renderOpts, basePath: BASE, ...(EXPLICIT_INDEX ? { explicitIndex: true } : {}) }));
}

const FORBIDDEN = ['{{', '[ÜCRET', 'data-picture-slot', 'undefined', '[object Object]', 'NaN'];
const pendingLinks = new Set();

for (const page of pages) {
  const at = page.path;
  const full = rendered.get(at);
  if (!full) continue;
  // tam belge kök-mutlak hâliyle denetlenir
  const raw = layout.renderPage({ ...page, absoluteLinks: true }, { ...renderOpts, basePath: '/' });

  const h1 = (raw.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) errors.push(`${at}: ${h1} adet <h1> var (tam 1 olmalı)`);

  if (page.description.length > 180) errors.push(`${at}: description çok uzun (${page.description.length} > 180)`);

  const text = raw.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const bad of FORBIDDEN) {
    // undefined / NaN: sözcük olarak nerede geçerse geçsin ("undefined.", "undefined’da", href içinde…)
    const visible = bad === 'undefined' || bad === 'NaN' ? new RegExp(`\\b${bad}\\b`).test(text) : text.includes(bad);
    if (visible) errors.push(`${at}: yasak dizge bulundu → ${bad}`);
  }

  if (/<img(?![^>]*\balt=)[^>]*>/.test(raw)) errors.push(`${at}: alt niteliği olmayan <img> var`);
  if (/<img(?![^>]*\bwidth=)[^>]*>/.test(raw)) errors.push(`${at}: width/height olmayan <img> var`);

  const ids = new Set([...raw.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const seenIds = new Set();
  for (const m of raw.matchAll(/\sid="([^"]+)"/g)) {
    if (seenIds.has(m[1])) errors.push(`${at}: id iki kez kullanılmış → #${m[1]}`);
    seenIds.add(m[1]);
  }

  const refs = [];
  for (const m of raw.matchAll(/\b(href|src|poster)="([^"]*)"/g)) refs.push([m[1], m[2]]);
  for (const m of raw.matchAll(/\bsrcset="([^"]*)"/g)) for (const part of m[1].split(',')) refs.push(['srcset', part.trim().split(/\s+/)[0]]);

  for (const [attr, value] of refs) {
    const url = value.replace(/&amp;/g, '&');
    if (url === '') {
      errors.push(`${at}: boş ${attr}`);
    } else if (url.startsWith('#')) {
      if (url.length > 1 && !ids.has(url.slice(1))) errors.push(`${at}: sayfa içi bağlantının hedefi yok → ${url}`);
      if (url === '#') errors.push(`${at}: href="#" kullanılmış`);
    } else if (/^(https?:|tel:|mailto:)/.test(url)) {
      if (attr !== 'href' && !url.startsWith('https://fonts.g')) errors.push(`${at}: dış kaynak yüklenemez → ${url}`);
    } else if (url.startsWith('/')) {
      const [pathPart, hash] = url.split('#');
      const clean = pathPart.split('?')[0];
      if (clean.startsWith('/assets/')) {
        if (!assetPaths.has(clean)) errors.push(`${at}: varlık bulunamadı → ${clean} (src/assets/ içinde yok)`);
      } else if (byPath.has(clean)) {
        if (hash) {
          const target = byPath.get(clean);
          const targetHtml = layout.renderPage(target, { basePath: '/', ...(theme ? { theme } : {}) });
          if (!new RegExp(`\\sid="${hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(targetHtml)) errors.push(`${at}: ${clean} sayfasında #${hash} yok`);
        }
      } else if (declaredRoutes.has(clean)) {
        pendingLinks.add(clean);
        if (STRICT) errors.push(`${at}: bağlantının sayfası üretilmemiş → ${clean}`);
      } else {
        errors.push(`${at}: iç bağlantı hiçbir sayfaya gitmiyor → ${url}`);
      }
    } else {
      errors.push(`${at}: göreli yol yazılmış, kök-mutlak yaz ("/…") → ${attr}="${value}"`);
    }
  }
}

for (const f of ['arma.png', 'arma-160.png', 'favicon.png', 'apple-touch-icon.png']) {
  if (!assetFiles.includes(f)) errors.push(`src/assets/${f} eksik`);
}
for (const [key, photo] of Object.entries(data.photos)) {
  if (photo && !assetPaths.has(photo.src)) errors.push(`data.photos.${key}: dosya yok → ${photo.src}`);
}

// ---- yönlendirme tablosu (redirects.json) ------------------------------------------------------
// Tablo veridir; site/ içine yazılmaz. Burada yalnızca tutarlılığı denetlenir:
// her hedef üretilen bir sayfa olmalı. Blog hedefleri (/blog/…, /post/…) blog sayfaları üretilene kadar
// bilgi satırıdır, --strict ile hatadır.
const norm = (p) => {
  try {
    return decodeURI(p).normalize('NFC');
  } catch {
    return p.normalize('NFC');
  }
};
const generated = new Set([...byPath.keys()].map(norm));
const redirectStats = { keep: 0, 301: 0, decisions: 0, pending: 0 };
const redirectsFile = join(ROOT, 'redirects.json');
if (existsSync(redirectsFile)) {
  let table = null;
  try {
    table = JSON.parse(await readFile(redirectsFile, 'utf8'));
  } catch (e) {
    errors.push(`redirects.json okunamadı: ${e.message}`);
  }
  const rows = table && Array.isArray(table.redirects) ? table.redirects : [];
  if (table && !Array.isArray(table.redirects)) errors.push('redirects.json: "redirects" dizisi yok');
  const froms = new Set();
  const isBlogPath = (p) => /^\/(blog|post)\//.test(p);
  for (const r of rows) {
    const where = `redirects.json: ${r && r.from}`;
    if (!r || typeof r.from !== 'string' || !r.from.startsWith('/')) {
      errors.push(`${where}: "from" kök-mutlak bir yol olmalı`);
      continue;
    }
    const from = norm(r.from);
    if (froms.has(from)) errors.push(`${where}: aynı "from" iki kez yazılmış`);
    froms.add(from);
    if (r.kind !== 'keep' && r.kind !== '301') errors.push(`${where}: "kind" yalnızca "keep" ya da "301" olabilir`);
    if (typeof r.reason !== 'string' || !r.reason.trim()) errors.push(`${where}: "reason" eksik`);
    if (r.needsDecision && (typeof r.lost !== 'string' || !r.lost.trim())) errors.push(`${where}: needsDecision için "lost" (ne kaybolur) yazılmalı`);
    if (typeof r.to !== 'string' || !r.to.startsWith('/') || !(r.to.endsWith('/') || r.to.endsWith('.html'))) {
      errors.push(`${where}: "to" yeni sitedeki bir rota olmalı ("/…/") → ${r.to}`);
      continue;
    }
    const to = norm(r.to);
    const fromAsRoute = from.endsWith('/') ? from : `${from}/`;
    if (r.kind === 'keep' && to !== fromAsRoute) errors.push(`${where}: "keep" satırında hedef aynı adres olmalı (${fromAsRoute}) → ${r.to}`);
    if (r.kind === '301' && generated.has(fromAsRoute)) errors.push(`${where}: bu adreste yeni sitede sayfa var; "301" değil "keep" olmalı`);
    if (r.kind === 'keep' || r.kind === '301') redirectStats[r.kind] += 1;
    if (r.needsDecision) redirectStats.decisions += 1;
    if (generated.has(to)) continue;
    if (isBlogPath(to)) redirectStats.pending += 1;
    else errors.push(`${where}: hedef üretilen bir sayfa değil → ${r.to}`);
  }
  if (redirectStats.pending) {
    notices.push(`redirects.json: ${redirectStats.pending} satırın blog hedefi (/blog/…, /post/…) henüz üretilmiyor`);
  }
} else {
  errors.push('redirects.json yok (web/redirects.json)');
}

// ---- sitemap.xml / robots.txt ------------------------------------------------------------------
// --index: dizine girebilen bütün sayfalar (noindex olmayanlar, canonical adresleriyle) + açık robots.txt.
// Önizleme: sitemap yazılmaz, robots.txt her şeyi kapatır.
const sitemapUrls = [...byPath.values()]
  .filter((p) => typeof p.path === 'string' && p.path.endsWith('/') && !p.noindex && (!p.canonical || p.canonical === p.path))
  .map((p) => data.site.baseUrl + encodeURI(p.path))
  .sort();
const xmlEsc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const extraFiles = new Map();
if (INDEX) {
  extraFiles.set(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `<url><loc>${xmlEsc(u)}</loc></url>`).join('\n')}\n</urlset>\n`,
  );
  extraFiles.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${data.site.baseUrl}/sitemap.xml\n`);
} else {
  extraFiles.set('robots.txt', 'User-agent: *\nDisallow: /\n');
}

// ---- --check: site/ güncel mi? ---------------------------------------------------------------
// Aynı bayraklarla (--index, --base) üretilmiş site/ ile kaynak karşılaştırılır.
if (CHECK && !errors.length && existsSync(OUT)) {
  const expected = new Map([...rendered].map(([path, html]) => [fileOf(path).slice(1), html]));
  expected.set('assets/site.css', css);
  expected.set('assets/site.js', js);
  for (const [f, content] of themeJs) expected.set(`assets/${f}`, content);
  for (const [rel, content] of extraFiles) expected.set(rel, content);
  if (!INDEX && existsSync(join(OUT, 'sitemap.xml'))) errors.push(`${OUT_NAME}/ güncel değil: sitemap.xml önizleme üretiminde olmamalı (node web/build.mjs çalıştır)`);
  for (const [rel, content] of expected) {
    const file = join(OUT, rel);
    if (!existsSync(file)) errors.push(`${OUT_NAME}/ güncel değil: ${rel} yok (node web/build.mjs çalıştır)`);
    else if ((await readFile(file, 'utf8')) !== content) errors.push(`${OUT_NAME}/ güncel değil: ${rel} (node web/build.mjs çalıştır)`);
  }
  const walk = async (dir, pre = '') => {
    for (const e of await readdir(join(OUT, dir), { withFileTypes: true })) {
      const rel = `${pre}${e.name}`;
      if (e.isDirectory()) await walk(join(dir, e.name), `${rel}/`);
      else if (rel.endsWith('.html') && !expected.has(rel) && !(rel.startsWith('assets/') && (assetFiles.includes(rel.slice(7)) || themeAssetFiles.includes(rel.slice(7))))) errors.push(`${OUT_NAME}/ güncel değil: ${rel} artık üretilmiyor`);
    }
  };
  await walk('');
}

// ---- yazma ----------------------------------------------------------------------------------
if (!errors.length && !CHECK) {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(OUT, 'assets'), { recursive: true });
  for (const [path, html] of rendered) {
    const file = join(OUT, fileOf(path));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  await writeFile(join(OUT, 'assets', 'site.css'), css);
  await writeFile(join(OUT, 'assets', 'site.js'), js);
  for (const f of assetFiles) await copyFile(join(SRC, 'assets', f), join(OUT, 'assets', f));
  for (const [f, content] of themeJs) await writeFile(join(OUT, 'assets', f), content);
  for (const f of themeAssetFiles) await copyFile(join(themeDir, 'assets', f), join(OUT, 'assets', f));
  await writeFile(join(OUT, '.nojekyll'), '');
  for (const [rel, content] of extraFiles) await writeFile(join(OUT, rel), content);
}

// ---- rapor ----------------------------------------------------------------------------------
const mode = `${CHECK ? 'denetim' : 'üretim'}${INDEX ? ' · index açık' : ' · önizleme (noindex)'}${STRICT ? ' · strict' : ''}${theme ? ` · tema ${theme.id} → ${OUT_NAME}/` : ''}${EXPLICIT_INDEX ? ' · index.html bağlantıları' : ''}`;
console.log(`csk web · ${mode}`);
console.log(`  ${pages.length} sayfa · css: ${cssOrder.join(', ')} · ${assetFiles.length + themeJs.size + themeAssetFiles.length} varlık · v=${version}`);
// blog sayfaları (yüzlerce) tek tek değil sayıyla yazılır
const isBlogPage = (p) => /^\/(blog|post)\//.test(p);
for (const p of [...byPath.keys()].filter((p) => !isBlogPage(p)).sort()) console.log(`  ${p}`);
const blogPaths = [...byPath.keys()].filter(isBlogPage);
if (blogPaths.length) {
  const n = (re) => blogPaths.filter((p) => re.test(p)).length;
  console.log(`  blog: ${n(/^\/post\//)} yazı (/post/…/) · ${n(/^\/blog\/categories\/[^/]+\/$/)} kategori · ${n(/\/sayfa\/\d+\/$/)} devam sayfası (/sayfa/N/)`);
}
console.log(
  `  yönlendirme tablosu: ${redirectStats.keep} aynı adres · ${redirectStats[301]} adet 301 · ${redirectStats.decisions} karar bekliyor` +
    (INDEX ? ` · sitemap: ${sitemapUrls.length} adres` : ' · sitemap yok (önizleme), robots.txt kapalı'),
);
if (notices.length) {
  console.log(`\nBilgi (hata değil; --strict ile hata olur):`);
  for (const n of notices) console.log(`  · ${n}`);
  if (pendingLinks.size) console.log(`  · Bu sayfalara bağlantı var: ${[...pendingLinks].sort().join(', ')}`);
}
if (errors.length) {
  console.error(`\n${errors.length} HATA:`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  console.error(CHECK ? '' : `\n${OUT_NAME}/ yazılmadı.`);
  process.exit(1);
}
if (STRICT && notices.length) {
  console.error('\n--strict: tanımlı rotaların ve yönlendirme hedeflerinin hepsi üretilmiş olmalı.');
  process.exit(1);
}
console.log(CHECK ? '\nDenetim temiz.' : `\nTamam → ${OUT}`);
