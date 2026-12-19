#!/usr/bin/env node
// build.mjs — Node 22, bağımlılık yok.
//   node web/build.mjs            src/ → site/ üretir ve doğrular
//   node web/build.mjs --check    yalnızca doğrular, dosya yazmaz; site/ kaynakla aynı değilse hata verir
//   node web/build.mjs --index    arama motorlarına açık üretir (noindex kalkar, sitemap.xml yazılır)
//   node web/build.mjs --strict   rotada tanımlı ama henüz üretilmemiş sayfaya giden bağlantı da hata sayılır
//   node web/build.mjs --base=/alt-yol/   404 sayfasındaki kök-mutlak bağlantıların ön eki (varsayılan "/")
import { readdir, readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'site');
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const INDEX = args.includes('--index');
const STRICT = args.includes('--strict');
const BASE = (args.find((a) => a.startsWith('--base=')) || '--base=/').slice(7).replace(/\/?$/, '/');

const load = (rel) => import(pathToFileURL(join(SRC, rel)).href);
const data = (await load('data.mjs')).default;
const layout = await load('layout.mjs');
const components = await load('components.mjs');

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

// ---- css / js / varlıklar -------------------------------------------------------------------
const cssDir = join(SRC, 'css');
const cssAll = (await readdir(cssDir)).filter((f) => f.endsWith('.css'));
const cssFirst = ['tokens.css', 'base.css', 'components.css'];
const cssOrder = [...cssFirst.filter((f) => cssAll.includes(f)), ...cssAll.filter((f) => !cssFirst.includes(f)).sort()];
let css = '';
for (const f of cssOrder) css += `/* ==== ${f} ==== */\n${(await readFile(join(cssDir, f), 'utf8')).trim()}\n\n`;
const js = await readFile(join(SRC, 'js', 'site.js'), 'utf8');
const assetFiles = (await readdir(join(SRC, 'assets'))).filter((f) => !f.startsWith('.'));
const version = createHash('sha1').update(css).update(js).digest('hex').slice(0, 8);

// site/ içinde var olacak kök-mutlak yollar
const assetPaths = new Set(['/assets/site.css', '/assets/site.js', ...assetFiles.map((f) => `/assets/${f}`)]);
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
  if (byTitle.has(page.title)) errors.push(`Aynı <title> iki sayfada: "${page.title}" (${byTitle.get(page.title)}, ${page.path})`);
  byTitle.set(page.title, page.path);
}

const declaredRoutes = new Set(Object.values(data.routes));
for (const r of declaredRoutes) if (!byPath.has(r)) notices.push(`Rota tanımlı ama sayfası henüz yok: ${r}`);

const rendered = new Map();
for (const page of pages) {
  if (typeof page.html !== 'string') continue;
  rendered.set(page.path, layout.renderPage(page, { index: INDEX, version, basePath: BASE }));
}

const FORBIDDEN = ['{{', '[ÜCRET', 'data-picture-slot', 'undefined', '[object Object]', 'NaN'];
const pendingLinks = new Set();

for (const page of pages) {
  const at = page.path;
  const full = rendered.get(at);
  if (!full) continue;
  // tam belge kök-mutlak hâliyle denetlenir
  const raw = layout.renderPage({ ...page, absoluteLinks: true }, { index: INDEX, version, basePath: '/' });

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
          const targetHtml = layout.renderPage(target, { basePath: '/' });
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

// ---- --check: site/ güncel mi? ---------------------------------------------------------------
// Aynı bayraklarla (--index, --base) üretilmiş site/ ile kaynak karşılaştırılır.
if (CHECK && !errors.length && existsSync(OUT)) {
  const expected = new Map([...rendered].map(([path, html]) => [fileOf(path).slice(1), html]));
  expected.set('assets/site.css', css);
  expected.set('assets/site.js', js);
  for (const [rel, content] of expected) {
    const file = join(OUT, rel);
    if (!existsSync(file)) errors.push(`site/ güncel değil: ${rel} yok (node web/build.mjs çalıştır)`);
    else if ((await readFile(file, 'utf8')) !== content) errors.push(`site/ güncel değil: ${rel} (node web/build.mjs çalıştır)`);
  }
  const walk = async (dir, pre = '') => {
    for (const e of await readdir(join(OUT, dir), { withFileTypes: true })) {
      const rel = `${pre}${e.name}`;
      if (e.isDirectory()) await walk(join(dir, e.name), `${rel}/`);
      else if (rel.endsWith('.html') && !expected.has(rel)) errors.push(`site/ güncel değil: ${rel} artık üretilmiyor`);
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
  await writeFile(join(OUT, '.nojekyll'), '');
  if (INDEX) {
    const urls = [...byPath.keys()].filter((p) => p.endsWith('/')).sort();
    await writeFile(
      join(OUT, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${data.site.baseUrl}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
    );
    await writeFile(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${data.site.baseUrl}/sitemap.xml\n`);
  } else {
    await writeFile(join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  }
}

// ---- rapor ----------------------------------------------------------------------------------
const mode = `${CHECK ? 'denetim' : 'üretim'}${INDEX ? ' · index açık' : ' · önizleme (noindex)'}${STRICT ? ' · strict' : ''}`;
console.log(`csk web · ${mode}`);
console.log(`  ${pages.length} sayfa · css: ${cssOrder.join(', ')} · ${assetFiles.length} varlık · v=${version}`);
for (const p of [...byPath.keys()].sort()) console.log(`  ${p}`);
if (notices.length) {
  console.log(`\nBilgi (hata değil; --strict ile hata olur):`);
  for (const n of notices) console.log(`  · ${n}`);
  if (pendingLinks.size) console.log(`  · Bu sayfalara bağlantı var: ${[...pendingLinks].sort().join(', ')}`);
}
if (errors.length) {
  console.error(`\n${errors.length} HATA:`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  console.error(CHECK ? '' : '\nsite/ yazılmadı.');
  process.exit(1);
}
if (STRICT && notices.length) {
  console.error('\n--strict: tanımlı rotaların hepsi üretilmiş olmalı.');
  process.exit(1);
}
console.log(CHECK ? '\nDenetim temiz.' : `\nTamam → ${OUT}`);
