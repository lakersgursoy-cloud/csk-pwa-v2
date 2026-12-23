/* Kanal kartlarından (cards/acilis.html, cards/kapanis.html) tek kareler alır: kavram denemeleri ve kontrol tabloları için.
   Kullanım: node kare.js --site=<site-c klasörü> --out=<klasör> [--kart=acilis,kapanis] [--k=a,b,c] [--t=0,0.6,1.2,1.8,2.9]
                          [--bicim=yatay,dikey] [--hizli] [--olcek=2.25] [--kartlar=<klasör>] [--alt=<alt satır>] [--yazi=0]
   Çıktı: <out>/<kart>-<k>-<bicim>-t<sn×100, üç hane>.png
     yatay = 1280×720 görünüm × 1,5 = 1920×1080 · dikey = 720×1280 görünüm × 1,5 = 1080×1920
     --hizli    yarı çözünürlük (deneme)
     --olcek    sahnenin çizim ölçeği (öntanımlı 1,5 = çıktıyla bire bir; 2,25 kenarları yumuşatır, iki kattan uzun sürer)
     --kartlar  cards/ yerine başka bir klasör sunulur (bir kavramı depoya dokunmadan denemek için)
   Her kare, zaman çizelgesi ve sahnenin saati o saniyede dondurularak alınır (window.__kart.seek): klibin
   o andaki karesidir (bulanıklıksız hâliyle).
   Gerekenler: Node 22, Playwright + Chromium. Yazı tipleri Google Fonts'tan yüklenir (ağ gerekir). */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (k, d = '') => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
if (!opt('site') || !opt('out')) { console.error('Kullanım: node kare.js --site=<site-c klasörü> --out=<klasör> [--kart=…] [--k=…] [--t=…] [--bicim=…] [--hizli]'); process.exit(64); }
const SITE = path.resolve(opt('site')), OUT = path.resolve(opt('out')), CARDS = path.resolve(opt('kartlar', path.join(__dirname, 'cards')));
const list = (k, d) => opt(k, d).split(',').filter(Boolean);
const QUICK = args.includes('--hizli'), DSF = QUICK ? 0.75 : 1.5, SCALE = Number(opt('olcek')) || DSF;
const SIZES = { yatay: [1280, 720], dikey: [720, 1280] };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]), root = SITE;
      if (p.startsWith('/_v/')) { root = CARDS; p = p.slice(3); }
      const file = path.join(root, path.normalize(p));
      if (!file.startsWith(root + path.sep)) { rsp.writeHead(403); rsp.end(); return; }
      fs.readFile(file, (err, buf) => {
        if (err) { rsp.writeHead(404); rsp.end('yok'); return; }
        rsp.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
        rsp.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  if (!fs.existsSync(path.join(SITE, 'assets', 'c-scene.js'))) throw new Error(`${SITE} bir Tema C çıktısı değil. Önce: node web/build.mjs --theme=c`);
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
  const times = list('t', '0,0.6,1.2,1.8,2.9').map(Number);
  let bad = 0;
  for (const kart of list('kart', 'acilis')) for (const k of list('k', 'a')) for (const bicim of list('bicim', 'yatay')) {
    const [w, h] = SIZES[bicim] || SIZES.yatay;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: DSF, locale: 'tr-TR' });
    const page = await ctx.newPage(), errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
    page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 160)));
    const extra = (opt('alt') ? '&alt=' + encodeURIComponent(opt('alt')) : '') + (opt('yazi') ? '&yazi=' + opt('yazi') : '');
    await page.goto(`${base}/_v/${kart}.html?k=${k}&t=${times[0]}&scale=${SCALE}&q=1&akis=1${extra}`, { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => (i.decode ? i.decode().catch(() => {}) : null))); });
    const live = await page.waitForFunction(() => document.documentElement.classList.contains('c-gl'), null, { timeout: 90000 }).then(() => true, () => false);
    if (!live) { console.log(`${kart}-${k}-${bicim}: SAHNE CANLANMADI ${errs[0] || ''}`); bad++; await ctx.close(); continue; }
    const ad = await page.evaluate(() => window.__kart.name);
    if (ad !== k) { console.log(`${k}: böyle bir kavram yok (kart "${ad}" ile açıldı), kare alınmadı`); bad++; await ctx.close(); continue; }
    for (const t of times) {
      const f0 = await page.evaluate((tt) => { window.__kart.seek(tt); return window.__kart.frames; }, t);
      await page.waitForFunction((f) => window.__kart.frames >= f + 2, f0, { timeout: 90000 });
      const name = `${kart}-${k}-${bicim}-t${String(Math.round(t * 100)).padStart(3, '0')}.png`;
      await page.screenshot({ path: path.join(OUT, name) });
      console.log(name);
    }
    if (errs.length) { console.log(`  konsol hatası ${errs.length}: ${errs[0]}`); bad++; }
    await ctx.close();
  }
  await browser.close();
  srv.close();
  if (bad) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
