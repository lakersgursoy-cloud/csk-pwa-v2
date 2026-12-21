#!/usr/bin/env node
// fetch-blog-images.mjs — blog yazılarındaki görselleri (gövde + kapak) depoya indirir. Node 22 + curl, bağımlılık yok.
//
//   node web/tools/fetch-blog-images.mjs          eksik dosyaları indirir, src/content/blog-images.json yazar
//   node web/tools/fetch-blog-images.mjs --check  ağa çıkmaz; eksik dosya ya da kayıt varsa 1 ile çıkar
//
// Neden: site dış kaynaktan görsel yüklemez (build bunu hata sayar) ve Wix kapanınca static.wixstatic.com
// adresleri de kapanabilir. Görseller src/assets/blog-<ad>.<uzantı> olarak durur; build onları site/assets/ içine kopyalar.
// Kenarı 1400 pikselden uzun görseller Wix'in kendi küçültme adresiyle (v1/fit) indirilir; içerik değişmez.
// Yalnızca GET; aynı anda tek istek, istekler arası kısa bekleme. Yeni yazı içe aktarılınca yeniden çalıştır.
import { readdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const BLOG = join(WEB, 'src', 'content', 'blog');
const ASSETS = join(WEB, 'src', 'assets');
const MANIFEST = join(WEB, 'src', 'content', 'blog-images.json');
const CHECK = process.argv.includes('--check');
const MAX = 1400;
const HOST = 'https://static.wixstatic.com/media/';

// Kapak adresleri dönüştürme ekiyle gelir (…/v1/fill/…); özgün dosya adresine indirgenir.
const baseOf = (u) => u.split('/v1/')[0];
// Kulüp arması (og:image yedeği olarak 8 yazıda geçer): zaten /assets/arma.png; kapak sayılmaz, indirilmez.
const CREST = 'a8e271_edb641553b4a465a8c238fb4c4ee13a2';
const urls = new Set();
for (const f of (await readdir(BLOG)).filter((n) => n.endsWith('.json') && !n.startsWith('_')).sort()) {
  const post = JSON.parse(await readFile(join(BLOG, f), 'utf8'));
  for (const m of post.body.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) urls.add(baseOf(m[1]));
  if (post.cover && !post.cover.src.includes(CREST)) urls.add(baseOf(post.cover.src));
}

/** JPEG / PNG / WebP boyutu (bayt başlığından). */
function sizeOf(buf) {
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), type: 'png' };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3), type: 'webp' };
    if (kind === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, type: 'webp' };
    if (kind === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { width: 1 + (b & 0x3fff), height: 1 + ((b >> 14) & 0x3fff), type: 'webp' };
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) throw new Error('jpeg bozuk');
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5), type: 'jpg' };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  throw new Error('tanınmayan görsel biçimi');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const manifest = {};
let downloaded = 0;
const problems = [];

for (const url of [...urls].sort()) {
  if (!url.startsWith(HOST) || !/^[\w~.-]+$/.test(url.slice(HOST.length))) {
    problems.push(`beklenmeyen görsel adresi: ${url}`);
    continue;
  }
  const name = url.slice(HOST.length); // a8e271_…~mv2.jpg
  const stem = name.replace(/~mv2/, '').replace(/\.[a-z]+$/i, '').replace(/[^\w-]/g, '');
  let file = (await readdir(ASSETS)).find((f) => f.startsWith(`blog-${stem}.`));
  if (!file) {
    if (CHECK) {
      problems.push(`eksik dosya: ${url}`);
      continue;
    }
    const tmp = join(ASSETS, `.blog-${stem}.tmp`);
    const get = (from) => execFileSync('curl', ['-sS', '--fail', '--retry', '3', '-o', tmp, from], { stdio: ['ignore', 'ignore', 'inherit'] });
    try {
      get(url);
      let info = sizeOf(await readFile(tmp));
      if (Math.max(info.width, info.height) > MAX) {
        await sleep(300);
        get(`${url}/v1/fit/w_${MAX},h_${MAX},q_85/${name}`);
        info = sizeOf(await readFile(tmp));
      }
      // Saydamlığı olmayan büyük PNG (fotoğraf) Wix'ten JPEG olarak istenir: 3 MB yerine ~0,4 MB.
      const raw = await readFile(tmp);
      if (info.type === 'png' && raw.length > 600_000 && raw[25] === 2) {
        await sleep(300);
        get(`${url}/v1/fit/w_${MAX},h_${MAX},q_85/${name.replace(/\.png$/i, '.jpg')}`);
        info = sizeOf(await readFile(tmp));
      }
      file = `blog-${stem}.${info.type}`;
      await rename(tmp, join(ASSETS, file));
      downloaded += 1;
      await sleep(300);
    } catch (e) {
      await rm(tmp, { force: true });
      problems.push(`indirilemedi: ${url} (${e.message})`);
      continue;
    }
  }
  const { width, height } = sizeOf(await readFile(join(ASSETS, file)));
  manifest[url] = { src: `/assets/${file}`, width, height };
}

const out = `${JSON.stringify(manifest, null, 2)}\n`;
if (CHECK) {
  if (!existsSync(MANIFEST) || (await readFile(MANIFEST, 'utf8')) !== out) problems.push('src/content/blog-images.json güncel değil');
} else {
  await writeFile(MANIFEST, out);
}
console.log(`blog görselleri: ${urls.size} adres · ${Object.keys(manifest).length} dosya hazır · ${downloaded} indirildi`);
for (const p of problems) console.error(`  HATA ${p}`);
process.exit(problems.length ? 1 : 0);
