#!/usr/bin/env node
// import-blog.mjs — Node 22, bağımlılık yok.
// Canlı (Wix) sitedeki blog yazılarını indirir ve src/content/blog/ altına temiz JSON olarak yazar.
//
//   node web/tools/import-blog.mjs               eksik sayfaları indirir, hepsini dönüştürür
//   node web/tools/import-blog.mjs --offline     ağa çıkmaz; yalnızca önbellekteki HTML'i dönüştürür
//   node web/tools/import-blog.mjs --refresh     önbelleği yok sayar, her sayfayı yeniden indirir
//   node web/tools/import-blog.mjs --sitemap     yazı listesini (blog-posts.xml) canlı siteden yeniden indirir
//   node web/tools/import-blog.mjs --only=slug   tek yazı (dizin dosyaları yeniden yazılmaz)
//   node web/tools/import-blog.mjs --dry         dosya yazmaz, yalnızca özet basar (indirme yine yapılır)
//   node web/tools/import-blog.mjs --check       hiçbir şey yazmaz; canlı site haritasını içe aktarılmış yazılarla
//                                                karşılaştırır (yeni / kalkan / lastmod'u değişen); fark varsa 1 ile çıkar
//
// Önbellekteki bir sayfa, site haritasındaki lastmod tarihi dosyanın indirilme zamanından yeniyse yeniden indirilir
// (--offline hariç). Canlıda başka bir yazıya yönlenen (301) adres yazı olarak alınmaz; özetin sonunda
// "YÖNLENDİRME eski → yeni" satırı olarak yazılır (redirects.json'a 301 satırı olarak girmeli).
//
// Ortam: CSK_IMPORT_DIR  önbellek klasörü (varsayılan: web/.cache/import — depoya girmez, bkz. web/.gitignore)
//        HTTPS_PROXY     curl kendiliğinden kullanır (Node fetch kullanmaz, o yüzden indirme curl ile)
//
// Kurallar: yalnızca GET; aynı anda tek istek; istekler arası ~300 ms; indirilen HTML veri olarak işlenir,
// hiçbir parçası çalıştırılmaz. Metin değiştirilmez; yalnızca işaretleme sadeleştirilir (izin listesi).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'src', 'content', 'blog');
const DEFAULT_CACHE = join(ROOT, '.cache', 'import');
const CACHE = process.env.CSK_IMPORT_DIR || DEFAULT_CACHE;
const SITEMAP = join(CACHE, 'sitemaps', 'blog-posts.xml');
const POSTS_DIR = join(CACHE, 'posts');

const ORIGIN = 'https://www.cukurambarsporkulubu.com';
const OWN_HOSTS = new Set(['www.cukurambarsporkulubu.com', 'cukurambarsporkulubu.com', 'www.cukurambaryuzmekulubu.com', 'cukurambaryuzmekulubu.com']);
const PAUSE_MS = 300;
const RETRIES = 4;
const MIN_BYTES = 50_000; // gerçek bir yazı sayfası yüzlerce KB; daha küçüğü hata sayfasıdır

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const OFFLINE = flag('offline');
const REFRESH = flag('refresh');
const DRY = flag('dry');
const CHECK = flag('check');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').slice(7);

// ---------------------------------------------------------------------------------------------
// İndirme
// ---------------------------------------------------------------------------------------------
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// Yalnızca GET. curl HTTPS_PROXY ve sistem CA ayarlarını kendisi okur.
function download(url, file) {
  const part = `${file}.part`;
  let last = '';
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const out = execFileSync(
        'curl',
        ['-sS', '-L', '--compressed', '--max-time', '90', '-A', 'csk-blog-import/1.0', '-o', part, '-w', '%{http_code} %{url_effective}', url],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
      ).trim();
      const [code, finalUrl = url] = out.split(' ');
      const size = existsSync(part) ? statSync(part).size : 0;
      if (code === '200' && size >= MIN_BYTES) {
        renameSync(part, file);
        sleep(PAUSE_MS);
        return { ok: true, finalUrl };
      }
      last = `HTTP ${code}, ${size} bayt`;
      if (code === '404' || code === '410') break; // yeniden denemek anlamsız
    } catch (e) {
      last = String(e.stderr || e.message).trim().split('\n').pop().slice(0, 200);
    }
    sleep(PAUSE_MS + attempt * 1500);
  }
  rmSync(part, { force: true });
  return { ok: false, reason: last };
}

const slugOfUrl = (url) => decodeURIComponent(url.split('/post/')[1]).normalize('NFC');
const urlOfSlug = (slug) => `${ORIGIN}/post/${encodeURIComponent(slug)}`;
const cacheFile = (slug) => join(POSTS_DIR, `${encodeURIComponent(slug)}.html`);

function readPostList() {
  if (flag('sitemap') && !OFFLINE) {
    mkdirSync(dirname(SITEMAP), { recursive: true });
    const tmp = `${SITEMAP}.new`;
    try {
      execFileSync('curl', ['-sS', '-L', '--compressed', '--max-time', '60', '-f', '-o', tmp, `${ORIGIN}/blog-posts-sitemap.xml`], { stdio: 'pipe' });
      if (readFileSync(tmp, 'utf8').includes('/post/')) renameSync(tmp, SITEMAP);
    } catch (e) {
      console.error(`Uyarı: site haritası indirilemedi, eldeki kullanılıyor (${String(e.message).split('\n')[0]})`);
    }
    rmSync(tmp, { force: true });
    sleep(PAUSE_MS);
  }
  if (!existsSync(SITEMAP)) throw new Error(`Yazı listesi yok: ${SITEMAP} (--sitemap ile indir ya da CSK_IMPORT_DIR ver)`);
  return parsePostList(readFileSync(SITEMAP, 'utf8'));
}

function parsePostList(xml) {
  const list = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1];
    if (!loc || !loc.includes('/post/')) continue;
    const lastmod = (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || null;
    list.push({ slug: slugOfUrl(decodeEntities(loc.trim())), lastmod });
  }
  return list;
}

// ---------------------------------------------------------------------------------------------
// Küçük HTML ayrıştırıcı (yalnızca ağaç kurar; hiçbir şey çalıştırmaz)
// ---------------------------------------------------------------------------------------------
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', middot: '·', bull: '•', copy: '©', reg: '®', trade: '™', times: '×', deg: '°' };
const unknownEntities = new Set();
function decodeEntities(s) {
  if (!s.includes('&')) return s;
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (all, body) => {
    if (body[0] === '#') {
      const cp = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : all;
    }
    if (Object.hasOwn(NAMED, body)) return NAMED[body];
    unknownEntities.add(body);
    return all;
  });
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAWTEXT = new Set(['script', 'style', 'textarea', 'title', 'noscript']);
const TAG_RE = /[^\s/>]+/y;
const ATTR_RE = /\s*([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/y;

function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [], parent: null };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const addText = (raw) => {
    if (raw) top().children.push({ text: decodeEntities(raw) });
  };
  let i = 0;
  const n = html.length;
  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt < 0) {
      addText(html.slice(i));
      break;
    }
    if (lt > i) addText(html.slice(i, lt));
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end < 0 ? n : end + 3;
    } else if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt);
      i = end < 0 ? n : end + 1;
    } else if (html[lt + 1] === '/') {
      const end = html.indexOf('>', lt);
      if (end < 0) break;
      const name = html.slice(lt + 2, end).trim().toLowerCase();
      for (let s = stack.length - 1; s > 0; s--) {
        if (stack[s].tag === name) {
          stack.length = s;
          break;
        }
      }
      i = end + 1;
    } else if (/[a-zA-Z]/.test(html[lt + 1] || '')) {
      TAG_RE.lastIndex = lt + 1;
      const tag = TAG_RE.exec(html)[0].toLowerCase();
      let p = TAG_RE.lastIndex;
      const attrs = {};
      let selfClose = false;
      for (;;) {
        while (p < n && /\s/.test(html[p])) p++;
        if (html[p] === '>') {
          p++;
          break;
        }
        if (html[p] === '/' && html[p + 1] === '>') {
          selfClose = true;
          p += 2;
          break;
        }
        if (p >= n) break;
        ATTR_RE.lastIndex = p;
        const m = ATTR_RE.exec(html);
        if (!m || m[0].length === 0) {
          p++;
          continue;
        }
        const value = m[2] ?? m[3] ?? m[4] ?? '';
        const key = m[1].toLowerCase();
        if (!Object.hasOwn(attrs, key)) attrs[key] = decodeEntities(value);
        p = ATTR_RE.lastIndex;
      }
      const node = { tag, attrs, children: [], parent: top() };
      top().children.push(node);
      if (RAWTEXT.has(tag)) {
        const closeRe = new RegExp(`</${tag}`, 'gi');
        closeRe.lastIndex = p;
        const cm = closeRe.exec(html);
        const close = cm ? cm.index : -1;
        const endAt = close < 0 ? n : close;
        node.raw = html.slice(p, endAt);
        const gt = html.indexOf('>', endAt);
        i = close < 0 || gt < 0 ? n : gt + 1;
      } else {
        if (!VOID.has(tag) && !selfClose) stack.push(node);
        i = p;
      }
    } else {
      addText('<');
      i = lt + 1;
    }
  }
  return root;
}

function* walk(node) {
  for (const c of node.children || []) {
    if (c.tag) {
      yield c;
      yield* walk(c);
    }
  }
}
const find = (node, test) => {
  for (const c of walk(node)) if (test(c)) return c;
  return null;
};
const findAll = (node, test) => [...walk(node)].filter(test);
const hook = (name) => (nd) => nd.attrs['data-hook'] === name;
// Görünür metin (script/style hariç)
function textOf(node) {
  if (node.text !== undefined) return node.text;
  if (RAWTEXT.has(node.tag) || node.tag === 'svg') return '';
  let s = '';
  for (const c of node.children) s += textOf(c);
  return s;
}

// ---------------------------------------------------------------------------------------------
// Gövde dönüştürme: Wix "ricos" işaretlemesi → izin listesindeki sade HTML
// ---------------------------------------------------------------------------------------------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');

const DROP = new Set(['script', 'style', 'svg', 'button', 'noscript', 'form', 'input', 'select', 'textarea', 'template', 'object', 'embed', 'link', 'meta', 'colgroup', 'col', 'audio', 'canvas']);
const BLOCK = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'table', 'hr', 'figure', 'iframe', 'video', 'pre']);
const HEADING = { h1: 'h2', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h4', h6: 'h4' };
const WIX_MEDIA = /^https:\/\/static\.wixstatic\.com\/media\//;

// Bir bağlantıyı sınıflandırır: iç (kök-mutlak yol), dış (rel="noopener"), ya da bırakılacak (null)
function cleanHref(raw, pageUrl) {
  const value = (raw || '').trim();
  if (!value) return null;
  if (/^(mailto:|tel:)/i.test(value)) return { href: value, kind: 'contact' };
  if (value.startsWith('#')) return null; // Wix'in sayfa içi çapaları; hedef id'ler taşınmıyor
  let u;
  try {
    u = new URL(value, pageUrl);
  } catch {
    return null;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  if (OWN_HOSTS.has(u.hostname.toLowerCase())) {
    let path = u.pathname || '/';
    try {
      path = decodeURI(path).normalize('NFC');
    } catch {
      /* bozuk kodlama: olduğu gibi kalsın */
    }
    return { href: `${path}${u.search}${u.hash}`, kind: 'internal' };
  }
  return { href: u.href, kind: 'external' };
}

// Wix görsel bileşeni: asıl dosya ve ölçüler data-image-info / data-pin-media / src içinde
function imageInfo(img) {
  let src = '';
  let width = null;
  let height = null;
  const mediaUrl = (uri) => (/^https?:/.test(uri) ? uri : `https://static.wixstatic.com/media/${uri}`);
  for (let p = img; p && !src; p = p.parent) {
    const info = p.attrs && p.attrs['data-image-info'];
    if (info) {
      try {
        const d = JSON.parse(info).imageData || {};
        if (d.uri) {
          src = mediaUrl(d.uri);
          width = d.width || null;
          height = d.height || null;
        }
      } catch {
        /* yok say */
      }
    }
    if (p !== img && BLOCK.has(p.tag)) break;
  }
  const candidates = [img.attrs['data-pin-media'], img.attrs.src, img.attrs['data-src']].filter(Boolean);
  if (!src) {
    for (const c of candidates) {
      const m = c.match(/^(https:\/\/static\.wixstatic\.com\/media\/[^/?#]+)/);
      if (m) {
        src = m[1];
        break;
      }
    }
  }
  if (!src) src = candidates.find((c) => /^https:\/\//.test(c)) || '';
  if (!width || !height) {
    for (const c of candidates) {
      const m = c.match(/\/v1\/[a-z]+\/(?:[^/]*?)w_(\d+),h_(\d+)/);
      if (m) {
        width = width || Number(m[1]);
        height = height || Number(m[2]);
        break;
      }
    }
    width = width || Number(img.attrs.width) || null;
    height = height || Number(img.attrs.height) || null;
  }
  return { src, width, height, alt: img.attrs.alt || '' };
}

function convertBody(bodyNode, pageUrl) {
  const stats = { images: 0, tables: 0, embeds: [], links: { internal: [], external: [] }, dropped: {}, headings: 0 };
  const noteDrop = (what) => {
    stats.dropped[what] = (stats.dropped[what] || 0) + 1;
  };

  const isBlockEl = (nd) => {
    if (!nd.tag) return false;
    if (BLOCK.has(nd.tag) || nd.tag === 'img' || nd.tag === 'wow-image') return true;
    if (nd.attrs['data-ricos-paragraph'] !== undefined) return true;
    if (nd.attrs['data-hook'] === 'html-component') return true;
    return false;
  };
  const hasBlock = (nd) => {
    if (!nd.tag || DROP.has(nd.tag)) return false;
    if (isBlockEl(nd)) return true;
    return nd.children.some(hasBlock);
  };

  // ---- satır içi ----
  function inline(nodes) {
    let out = '';
    for (const nd of nodes) {
      if (nd.text !== undefined) {
        out += esc(nd.text);
        continue;
      }
      if (DROP.has(nd.tag)) {
        if (nd.tag !== 'colgroup' && nd.tag !== 'col') noteDrop(nd.tag);
        continue;
      }
      if (nd.tag === 'br') {
        out += '<br>';
        continue;
      }
      const inner = inline(nd.children);
      if (nd.tag === 'a') {
        const link = cleanHref(nd.attrs.href, pageUrl);
        if (!inner.replace(/<br>/g, '').trim()) continue;
        // bağlantı kalkar, metin kalır: geçersiz adres, görselin kendisine giden bağlantı,
        // Wix'in "#39" gibi yazılara kendiliğinden eklediği etiket bağlantısı (/blog/hashtags/…)
        if (!link || (link.kind !== 'contact' && WIX_MEDIA.test(link.href)) || (link.kind === 'internal' && link.href.startsWith('/blog/hashtags/'))) {
          out += inner;
          continue;
        }
        if (link.kind === 'internal') stats.links.internal.push(link.href);
        if (link.kind === 'external') stats.links.external.push(link.href);
        out += `<a href="${escAttr(link.href)}"${link.kind === 'external' ? ' rel="noopener"' : ''}>${inner}</a>`;
      } else if (nd.tag === 'strong' || nd.tag === 'b') {
        out += inner.trim() ? `<strong>${inner}</strong>` : inner;
      } else if (nd.tag === 'em' || nd.tag === 'i') {
        out += inner.trim() ? `<em>${inner}</em>` : inner;
      } else {
        out += inner; // span, u, sup, sub, code… : yalnızca metin kalır
      }
    }
    return out;
  }
  const trimBr = (s) => s.replace(/^(?:\s*<br>)+/, '').replace(/(?:<br>\s*)+$/, '');
  const isBlank = (s) => !s.replace(/<br>/g, '').replace(/[\s\u00a0\u200b\ufeff]/g, '');

  function paragraph(nodes) {
    const s = trimBr(inline(nodes));
    return isBlank(s) ? '' : `<p>${s}</p>`;
  }

  // tek <p> içeren kap (li, td, figcaption) sade metne iner
  const unwrapSingleP = (html) => {
    const m = html.match(/^<p>([\s\S]*)<\/p>$/);
    return m && !m[1].includes('<p>') ? m[1] : html;
  };

  function figure(imgNode, captionNodes) {
    const info = imageInfo(imgNode);
    if (!info.src) {
      noteDrop('img-without-src');
      return '';
    }
    stats.images++;
    const size = info.width && info.height ? ` width="${info.width}" height="${info.height}"` : '';
    const cap = captionNodes ? trimBr(inline(captionNodes)) : '';
    return `<figure><img src="${escAttr(info.src)}" alt="${escAttr(info.alt)}"${size}>${isBlank(cap) ? '' : `<figcaption>${cap}</figcaption>`}</figure>`;
  }

  // Wix tablolarında başlık hücresi yok; başlık satırı/sütunu yalnızca kalın yazıdır (<td><strong>…</strong></td>).
  // Bir hücrenin bütün içeriği tek bir <strong> ise "başlık gibi" sayılır. İlk satırın bütün dolu hücreleri böyleyse
  // o satır <thead> içinde <th scope="col"> olur; gövdedeki her satırın ilk hücresi böyleyse o hücre
  // <th scope="row"> olur. Metin değişmez; yalnızca sarmalayan <strong> kalkar (th zaten kalın gösterilir).
  const strongOnly = (html) => {
    const m = html.match(/^<strong>([\s\S]*)<\/strong>$/);
    return m && !/<\/strong>/.test(m[1]) ? m[1] : null;
  };
  const isEmptyCell = (html) => isBlank(html);

  function table(nd) {
    const trs = findAll(nd, (x) => x.tag === 'tr' && closest(x, 'table') === nd);
    const rows = [];
    for (const tr of trs) {
      const cells = [];
      for (const c of tr.children) {
        if (c.tag !== 'td' && c.tag !== 'th') continue;
        let span = '';
        for (const a of ['colspan', 'rowspan']) if (Number(c.attrs[a]) > 1) span += ` ${a}="${Number(c.attrs[a])}"`;
        cells.push({ tag: c.tag, span, html: unwrapSingleP(blocks(c.children)) });
      }
      if (!cells.length) continue;
      const allTh = cells.every((c) => c.tag === 'th');
      rows.push({ cells, head: Boolean(closest(tr, 'thead', nd)) || (allTh && rows.every((r) => r.head)) });
    }
    if (!rows.length) return '';

    const allBold = (r) => r.cells.every((c) => isEmptyCell(c.html) || c.tag === 'th' || strongOnly(c.html) !== null);
    // ilk satır kalın, altındakilerden en az biri değilse: başlık satırı (tek sütunlu "künye" kutusu da dahil)
    if (!rows.some((r) => r.head) && rows.length > 1 && rows[0].cells.some((c) => !isEmptyCell(c.html)) && allBold(rows[0]) && !rows.slice(1).every(allBold)) {
      rows[0].head = true;
    }
    const bodyRows = rows.filter((r) => !r.head);
    const rowHeads =
      bodyRows.length > 0 &&
      bodyRows.every((r) => r.cells.length > 1 && (r.cells[0].tag === 'th' || strongOnly(r.cells[0].html) !== null)) &&
      // bütün hücreleri kalın olan tablo "satır başlıklı" sayılmaz
      !bodyRows.every((r) => r.cells.every((c) => isEmptyCell(c.html) || strongOnly(c.html) !== null));

    const cellHtml = (c, kind) => {
      if (kind === 'td' || isEmptyCell(c.html)) return `<td${c.span}>${c.html}</td>`;
      const inner = strongOnly(c.html) ?? c.html;
      return `<th scope="${kind}"${c.span}>${inner}</th>`;
    };
    let head = '';
    let body = '';
    for (const r of rows) {
      if (r.head) {
        head += `<tr>${r.cells.map((c) => cellHtml(c, 'col')).join('')}</tr>`;
      } else {
        body += `<tr>${r.cells.map((c, i) => (c.tag === 'th' || (i === 0 && rowHeads) ? cellHtml(c, 'row') : cellHtml(c, 'td'))).join('')}</tr>`;
      }
    }
    stats.tables++;
    return `<table>${head ? `<thead>${head}</thead>` : ''}${body ? `<tbody>${body}</tbody>` : ''}</table>`;
  }
  function closest(nd, tag, stop) {
    for (let p = nd.parent; p && p !== stop?.parent; p = p.parent) if (p.tag === tag) return p;
    return null;
  }

  function embed(nd) {
    if (nd.tag === 'video') {
      const source = find(nd, (x) => x.tag === 'source');
      const src = (nd.attrs.src || (source && source.attrs.src) || '').trim();
      const entry = { type: 'video', src: /^https:\/\//.test(src) ? src : null };
      if (/^https:\/\//.test(nd.attrs.poster || '')) entry.poster = nd.attrs.poster;
      stats.embeds.push(entry);
      return `<!--embed:${stats.embeds.length - 1}-->`;
    }
    const frame = nd.tag === 'iframe' ? nd : find(nd, (x) => x.tag === 'iframe');
    const src = frame ? (frame.attrs.src || frame.attrs['data-src'] || '').trim() : '';
    let entry;
    if (/^https:\/\//.test(src)) {
      const yt = src.match(/^https:\/\/(?:www\.)?(?:youtube(?:-nocookie)?\.com\/embed\/|youtu\.be\/)([\w-]{6,})/);
      entry = yt ? { type: 'youtube', id: yt[1], src } : { type: 'iframe', src };
    } else {
      entry = { type: 'html', src: null }; // içerik sayfada yok (tarayıcıda sonradan yükleniyor)
    }
    stats.embeds.push(entry);
    return `<!--embed:${stats.embeds.length - 1}-->`;
  }

  // ---- blok ----
  function blocks(nodes) {
    let out = '';
    let run = [];
    const flush = () => {
      if (run.length) out += paragraph(run);
      run = [];
    };
    for (const nd of nodes) {
      if (nd.text !== undefined) {
        run.push(nd);
        continue;
      }
      if (DROP.has(nd.tag)) {
        if (nd.tag !== 'colgroup' && nd.tag !== 'col') noteDrop(nd.tag);
        continue;
      }
      if (!hasBlock(nd)) {
        run.push(nd);
        continue;
      }
      flush();
      out += block(nd);
    }
    flush();
    return out;
  }

  function block(nd) {
    const tag = nd.tag;
    if (nd.attrs['data-hook'] === 'html-component' || tag === 'iframe' || tag === 'video') return embed(nd);
    if (HEADING[tag]) {
      const s = trimBr(inline(nd.children));
      if (isBlank(s)) return '';
      stats.headings++;
      return `<${HEADING[tag]}>${s}</${HEADING[tag]}>`;
    }
    if (tag === 'p' || nd.attrs['data-ricos-paragraph'] !== undefined) {
      return nd.children.some(hasBlock) ? blocks(nd.children) : paragraph(nd.children);
    }
    if (tag === 'ul' || tag === 'ol') {
      let items = '';
      let loose = '';
      for (const c of nd.children) {
        if (c.tag === 'li') {
          const inner = unwrapSingleP(blocks(c.children));
          if (inner) items += `<li>${inner}</li>`;
        } else if (c.tag && hasBlock(c)) loose += block(c);
      }
      return (items ? `<${tag}>${items}</${tag}>` : '') + loose;
    }
    if (tag === 'li') {
      const inner = unwrapSingleP(blocks(nd.children));
      return inner ? `<ul><li>${inner}</li></ul>` : '';
    }
    if (tag === 'blockquote') {
      const inner = blocks(nd.children);
      return inner ? `<blockquote>${inner}</blockquote>` : '';
    }
    if (tag === 'pre') return paragraph(nd.children);
    if (tag === 'table') return table(nd);
    if (tag === 'hr') return '<hr>';
    if (tag === 'img') return figure(nd, null);
    if (tag === 'figure' || tag === 'wow-image') {
      const imgs = findAll(nd, (x) => x.tag === 'img');
      if (tag === 'figure' && find(nd, (x) => x.tag === 'video')) return blocks(nd.children);
      if (tag === 'wow-image' || imgs.length === 1) {
        const cap = find(nd, (x) => x.tag === 'figcaption');
        return imgs.length ? figure(imgs[0], cap ? cap.children : null) : '';
      }
      return blocks(nd.children);
    }
    // kap (div, section, span…): tek görsel + altyazı ise figure, değilse içine in
    if (nd.attrs['role'] === 'separator' || /(^|[\s_-])divider/i.test(nd.attrs['data-hook'] || '')) return '<hr>';
    return blocks(nd.children);
  }

  let html = blocks(bodyNode.children);
  // art arda iki <hr> ya da baştaki/sondaki <hr> yalnızca boşluk işidir; metne dokunmaz
  html = html.replace(/(?:<hr>){2,}/g, '<hr>');
  return { html, stats };
}

// ---------------------------------------------------------------------------------------------
// Bir yazı sayfasından alanları çıkar
// ---------------------------------------------------------------------------------------------
const WS = /[\s\u00a0\u200b\ufeff]+/g;
const norm = (s) => s.replace(WS, ' ').trim();

function jsonLd(doc) {
  const out = [];
  for (const s of findAll(doc, (x) => x.tag === 'script' && (x.attrs.type || '').toLowerCase() === 'application/ld+json')) {
    try {
      const v = JSON.parse(s.raw);
      for (const item of [v].flat()) if (item && typeof item === 'object') out.push(item);
    } catch {
      /* bozuk JSON-LD: yok say */
    }
  }
  return out;
}
const typeIs = (item, t) => [item['@type']].flat().includes(t);
const str = (v) => (typeof v === 'string' ? v : '');

function extractPost(html, slug, sitemapLastmod) {
  const pageUrl = urlOfSlug(slug);
  const doc = parseHtml(html);
  const warnings = [];
  const meta = (key) => {
    const m = find(doc, (x) => x.tag === 'meta' && (x.attrs.property === key || x.attrs.name === key));
    return m ? str(m.attrs.content) : '';
  };
  // Canlıda başka bir yazıya 301 olan adres: curl yönlendirmeyi izlediği için önbellekte hedef yazının sayfası
  // durur ve canonical'ı başka bir slug'dır. Bu yazı alınmaz (yinelenen sayfa olurdu); çağıran yönlendirme sayar.
  const canonical = find(doc, (x) => x.tag === 'link' && (x.attrs.rel || '').toLowerCase() === 'canonical');
  const canonicalHref = canonical ? str(canonical.attrs.href) : meta('og:url');
  if (canonicalHref.includes('/post/')) {
    const target = slugOfUrl(canonicalHref.split(/[?#]/)[0]);
    if (target && target !== slug) {
      const e = new Error(`canlıda /post/${target} adresine yönleniyor`);
      e.redirectTo = target;
      throw e;
    }
  }
  const ld = jsonLd(doc);
  const posting = ld.find((x) => typeIs(x, 'BlogPosting') || typeIs(x, 'Article') || typeIs(x, 'NewsArticle')) || {};

  const article = find(doc, hook('post')) || doc;
  const h1 = find(article, (x) => x.tag === 'h1');
  const title = (h1 ? textOf(h1) : '') || str(posting.headline) || meta('og:title');
  if (!title) throw new Error('başlık bulunamadı');

  const bodyNode = find(article, hook('post-description'));
  if (!bodyNode) throw new Error('gövde (data-hook="post-description") bulunamadı');
  const { html: body, stats } = convertBody(bodyNode, pageUrl);
  // doğruluk denetimi: canlı gövdenin görünür metni ile dönüştürülmüş gövdenin metni, boşluklar atılarak karşılaştırılır
  const bodyText = norm(decodeEntities(body.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')));
  const squash = (s) => s.replace(WS, '');
  const liveText = squash(textOf(bodyNode));
  const sameText = liveText === squash(bodyText);

  // kategoriler: yazının altındaki "Post categories" listesi (ad + canlı adresteki yazımıyla slug)
  const categories = [];
  const catList = find(article, (x) => x.tag === 'ul' && x.attrs['aria-label'] === 'Post categories');
  for (const a of catList ? findAll(catList, (x) => x.tag === 'a') : []) {
    const m = (a.attrs.href || '').match(/\/blog\/categories\/([^/?#]+)/);
    if (!m) continue;
    let catSlug = m[1];
    try {
      catSlug = decodeURIComponent(catSlug);
    } catch {
      /* olduğu gibi */
    }
    categories.push({ slug: catSlug.normalize('NFC'), name: norm(textOf(a)) });
  }

  // etiketler (varsa)
  const tags = [];
  for (const a of findAll(article, (x) => x.tag === 'a' && /\/blog\/tags\//.test(x.attrs.href || ''))) {
    const m = a.attrs.href.match(/\/blog\/tags\/([^/?#]+)/);
    let tagSlug = m[1];
    try {
      tagSlug = decodeURIComponent(tagSlug);
    } catch {
      /* olduğu gibi */
    }
    if (!tags.some((t) => t.slug === tagSlug)) tags.push({ slug: tagSlug.normalize('NFC'), name: norm(textOf(a)) });
  }

  // paylaşım/kapak görseli: canlı sayfada görünür bir kapak bileşeni yoksa og:image / JSON-LD görseli alınır.
  // Adres ve ölçüler kaynağın verdiği gibi (Wix dönüştürme ekiyle) tutulur; ölçü o adrese aittir.
  let cover = null;
  const hero = find(article, hook('post-hero-image'));
  const heroImg = hero ? find(hero, (x) => x.tag === 'img') : null;
  if (heroImg) {
    const info = imageInfo(heroImg);
    if (info.src) cover = { ...info, source: 'hero' };
  }
  if (!cover) {
    const ogUrl = meta('og:image');
    const ldImage = [posting.image].flat().filter(Boolean)[0];
    if (/^https:\/\//.test(ogUrl)) {
      cover = { src: ogUrl, width: Number(meta('og:image:width')) || null, height: Number(meta('og:image:height')) || null, alt: '', source: 'og:image' };
    } else if (ldImage) {
      const o = typeof ldImage === 'object' ? ldImage : { url: ldImage };
      if (/^https:\/\//.test(str(o.url))) cover = { src: o.url, width: Number(o.width) || null, height: Number(o.height) || null, alt: '', source: 'json-ld' };
    }
  }
  if (cover) {
    const mediaId = (cover.src.match(/^https:\/\/static\.wixstatic\.com\/media\/([^/?#]+)/) || [])[1] || null;
    const inBody = mediaId ? body.match(new RegExp(`<img src="[^"]*${mediaId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^"]*" alt="([^"]*)"`)) : null;
    if (inBody && !cover.alt) cover.alt = decodeEntities(inBody[1]);
    cover = { src: cover.src, width: cover.width, height: cover.height, alt: cover.alt, source: cover.source, inBody: Boolean(inBody) };
  }

  const readEl = find(article, hook('time-to-read'));
  const readText = readEl ? norm(textOf(readEl)) : '';
  const readMin = (readText.match(/(\d+)/) || [])[1];

  const faq = [];
  for (const page of ld.filter((x) => typeIs(x, 'FAQPage'))) {
    for (const q of [page.mainEntity].flat().filter(Boolean)) {
      const question = str(q.name);
      const answer = str(q.acceptedAnswer && q.acceptedAnswer.text);
      if (question && answer) faq.push({ question, answer });
    }
  }
  const howTo = [];
  for (const h of ld.filter((x) => typeIs(x, 'HowTo'))) {
    const steps = [h.step].flat().filter(Boolean).map((s) => ({ ...(str(s.name) ? { name: str(s.name) } : {}), text: str(s.text) })).filter((s) => s.text || s.name);
    if (steps.length) howTo.push({ name: str(h.name), steps });
  }

  const published = meta('article:published_time') || str(posting.datePublished);
  const modified = meta('article:modified_time') || str(posting.dateModified) || published;
  if (!published) warnings.push('yayın tarihi yok');
  if (!categories.length) warnings.push('kategori yok');
  if (!body) warnings.push('gövde boş');
  if (!sameText) warnings.push('metin farkı: canlı gövde ile dönüştürülmüş gövdenin görünür metni aynı değil');

  const description = meta('description') || str(posting.description) || meta('og:description');
  const uniq = (a) => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'tr'));

  const post = {
    slug,
    url: `/post/${slug}`,
    title,
    published: published || null,
    modified: modified || null,
    description,
    excerpt: meta('og:description') || description,
    categories,
    tags,
    cover,
    readingMinutes: readMin ? Number(readMin) : null,
    body,
    faq,
    howTo,
    embeds: stats.embeds,
    stats: {
      words: bodyText ? bodyText.split(' ').length : 0,
      images: stats.images,
      tables: stats.tables,
      headings: stats.headings,
    },
    internalLinks: uniq(stats.links.internal),
    source: { url: pageUrl, sitemapLastmod: sitemapLastmod || null },
  };
  return { post, warnings, liveText, bodyText: squash(bodyText), dropped: stats.dropped, external: stats.links.external };
}

// ---------------------------------------------------------------------------------------------
// Çalıştır
// ---------------------------------------------------------------------------------------------
function main() {
  let list = readPostList();
  if (ONLY) list = list.filter((p) => p.slug === ONLY);
  if (!list.length) throw new Error('İşlenecek yazı yok');
  mkdirSync(POSTS_DIR, { recursive: true });

  const failures = [];
  const posts = [];
  const warned = [];
  const dropped = {};
  const redirected = [];
  let fetched = 0;
  for (const { slug, lastmod } of list) {
    const file = cacheFile(slug);
    const cached = existsSync(file) && statSync(file).size >= MIN_BYTES;
    // önbellekteki kopya canlıdaki son değişiklikten eskiyse bayattır
    // (yalnızca gün yazan lastmod o günün sonu sayılır: aynı gün indirilen kopya o günkü değişiklikten önce olabilir)
    const changedAt = lastmod ? Date.parse(lastmod) + (/^\d{4}-\d{2}-\d{2}$/.test(lastmod) ? 86_400_000 : 0) : NaN;
    const stale = cached && changedAt > statSync(file).mtimeMs;
    if ((!cached || stale || REFRESH) && !OFFLINE) {
      const r = download(urlOfSlug(slug), file);
      if (r.ok) fetched++;
      else if (!cached) {
        failures.push({ slug, reason: `indirilemedi: ${r.reason}` });
        continue;
      }
    } else if (!cached) {
      failures.push({ slug, reason: 'önbellekte yok (--offline)' });
      continue;
    }
    try {
      const r = extractPost(readFileSync(file, 'utf8'), slug, lastmod);
      posts.push(r.post);
      if (r.warnings.length) warned.push({ slug, warnings: r.warnings });
      for (const [k, v] of Object.entries(r.dropped)) dropped[k] = (dropped[k] || 0) + v;
    } catch (e) {
      if (e.redirectTo) redirected.push({ slug, to: e.redirectTo });
      else failures.push({ slug, reason: `ayrıştırılamadı: ${e.message}` });
    }
  }

  // en yeni önce; aynı tarihte slug sırası (kararlı çıktı)
  posts.sort((a, b) => (b.published || '').localeCompare(a.published || '') || a.slug.localeCompare(b.slug, 'tr'));

  const index = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    date: p.published,
    modified: p.modified,
    categories: p.categories.map((c) => c.slug),
    excerpt: p.excerpt,
    cover: p.cover,
    readingMinutes: p.readingMinutes,
  }));

  const catMap = new Map();
  for (const p of posts) {
    for (const c of p.categories) {
      if (!catMap.has(c.slug)) catMap.set(c.slug, { slug: c.slug, name: c.name, url: `/blog/categories/${c.slug}`, count: 0, posts: [] });
      const entry = catMap.get(c.slug);
      entry.count++;
      entry.posts.push(p.slug);
    }
  }
  const categories = [...catMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'));

  const count = (fn) => posts.filter(fn).length;
  const summary = {
    listed: list.length,
    imported: posts.length,
    redirected: redirected.length,
    failed: failures.length,
    fetchedNow: fetched,
    categories: categories.length,
    withCover: count((p) => p.cover),
    withFaq: count((p) => p.faq.length),
    withHowTo: count((p) => p.howTo.length),
    withImages: count((p) => p.stats.images),
    withTables: count((p) => p.stats.tables),
    withEmbeds: count((p) => p.embeds.length),
    emptyBodies: count((p) => !p.body),
    textMismatches: warned.filter((w) => w.warnings.some((x) => x.startsWith('metin farkı'))).length,
  };

  if (!DRY) {
    mkdirSync(OUT, { recursive: true });
    const write = (name, value) => writeFileSync(join(OUT, name), `${JSON.stringify(value, null, 2)}\n`);
    if (!ONLY) {
      // artık listede olmayan yazıların dosyalarını temizle
      const keep = new Set(posts.map((p) => `${p.slug}.json`));
      for (const f of readdirSync(OUT)) if (f.endsWith('.json') && !f.startsWith('_') && !keep.has(f.normalize('NFC'))) rmSync(join(OUT, f));
      write('_index.json', index);
      write('_categories.json', categories);
      // site haritasında olup canlıda başka yazıya yönlenen adresler (--check bunları "yeni" saymaz)
      write('_redirected.json', redirected.sort((a, b) => a.slug.localeCompare(b.slug, 'tr')));
    }
    for (const p of posts) write(`${p.slug}.json`, p);
  }

  console.log(JSON.stringify(summary, null, 2));
  if (Object.keys(dropped).length) console.log('Atılan öğeler:', JSON.stringify(dropped));
  if (unknownEntities.size) console.log('Çözülemeyen HTML varlıkları:', [...unknownEntities].join(', '));
  for (const w of warned) console.log(`UYARI ${w.slug}: ${w.warnings.join('; ')}`);
  for (const r of redirected) console.log(`YÖNLENDİRME /post/${r.slug} → /post/${r.to} (yazı alınmadı; redirects.json'da 301 olmalı)`);
  for (const f of failures) console.log(`HATA ${f.slug}: ${f.reason}`);
  if (failures.length) process.exitCode = 1;
}

// --check: canlı site haritası ile içe aktarılmış yazılar aynı mı? (yalnızca okur; önbelleğe ve depoya yazmaz)
function check() {
  let xml;
  try {
    xml = execFileSync('curl', ['-sS', '-L', '--compressed', '--max-time', '60', '-f', '-A', 'csk-blog-import/1.0', `${ORIGIN}/blog-posts-sitemap.xml`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch (e) {
    console.error(`Canlı site haritası indirilemedi: ${String(e.stderr || e.message).trim().split('\n').pop()}`);
    process.exitCode = 2;
    return;
  }
  const live = new Map(parsePostList(xml).map((p) => [p.slug, p.lastmod]));
  const redirectedFile = join(OUT, '_redirected.json');
  for (const r of existsSync(redirectedFile) ? JSON.parse(readFileSync(redirectedFile, 'utf8')) : []) live.delete(r.slug);
  const local = new Map();
  for (const f of readdirSync(OUT)) {
    if (!f.endsWith('.json') || f.startsWith('_')) continue;
    const p = JSON.parse(readFileSync(join(OUT, f), 'utf8'));
    local.set(p.slug, p.source && p.source.sitemapLastmod);
  }
  const added = [...live.keys()].filter((s) => !local.has(s));
  const removed = [...local.keys()].filter((s) => !live.has(s));
  const changed = [...live].filter(([s, m]) => local.has(s) && local.get(s) !== m);
  console.log(JSON.stringify({ live: live.size, imported: local.size, added: added.length, removed: removed.length, changed: changed.length }, null, 2));
  for (const s of added) console.log(`YENİ ${s}`);
  for (const s of removed) console.log(`KALKTI ${s} (canlıda yönlendirme olabilir; redirects.json'a bak)`);
  for (const [s, m] of changed) console.log(`DEĞİŞTİ ${s}: ${local.get(s)} → ${m}`);
  if (added.length || removed.length || changed.length) {
    console.log('İçe aktarma güncel değil: node web/tools/import-blog.mjs --sitemap, sonra fetch-blog-images.mjs ve build.');
    process.exitCode = 1;
  }
}

if (CHECK) check();
else main();
