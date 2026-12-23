/* Tema C sitesinin sayfalarını sanal saatle kare kare kaydeder; kareler doğrudan ffmpeg'e aktarılır.
   Kullanım: node capture.js <iş.json> --site=<site-c klasörü> --out=<çıktı klasörü> [--only=ad,ad] [--quick] [--kartlar=<klasör>]
   iş: { defaults:{w,h,dsf,fps,mobile,scale,q}, clips:[{ name, path, dur, warm?, scroll?:[[sn, konum]…], glide?, samples?:[sn…], night?, raw?, sahne?, bulanik? }] }
     konum: sayı (px) | {p: 0…1 ana sayfa yolculuğunun ilerlemesi} | {vh: ekran yüksekliği katı} | {px} — verilenler toplanır
     warm:  sahne canlandıktan sonra kayıt başlamadan beklenen süre (sn); yoksa kayıt sayfa açılır açılmaz başlar
     glide: { at, v, ramp, until?, out? } — "at" saniyesinden sonra kare başına v CSS pikseli hızla aşağı süzülür
     sahne: true — canlı sahne kullanan kart sayfası (cards/acilis.html gibi): sahne parametreleri ona da eklenir ve
            kartın çizelgesi kaydın ilk karesinde t = 0 olacak biçimde yeniden kurulur (window.__kart.arm)
     bulanik: hareket bulanıklığı (yalnızca sahne: true olan kartta; ortala.js): true ya da { aci: 180, adim: 4, en: 1, cok: 32 }
            aci: obtüratör açısı · adim: ara kareler arasındaki en büyük yol (piksel) · en / cok: ara kare sayısının sınırları.
            --quick denemelerinde kapalıdır (kayıt birkaç kat hızlı biter)
   Çıktı: <out>/clips/<ad>.mp4 ve .json (kare sayısı, hatalar), <out>/frames/<ad>-NNNN.png (samples).
   Gerekenler: Node 22, Playwright + Chromium, ffmpeg. Ayrıntı: README.md */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (k) => (args.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
if (!args[0] || !opt('site') || !opt('out')) { console.error('Kullanım: node capture.js <iş.json> --site=<site-c klasörü> --out=<çıktı klasörü> [--only=ad,ad] [--quick]'); process.exit(64); }
const job = JSON.parse(fs.readFileSync(args[0], 'utf8'));
const SITE = path.resolve(opt('site')), OUT = path.resolve(opt('out')), CARDS = path.resolve(opt('kartlar') || path.join(__dirname, 'cards'));
const only = opt('only').split(',').filter(Boolean);
const QUICK = args.includes('--quick');
const DEBUG = !!process.env.CAPDEBUG;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// zaman aşımı bekçisi: söz yerine gelince sayacı siler (silinmezse süreç son adımdan sonra iki dakika açık kalır)
const to = (p, label, ms = 120000) => {
  let h;
  return Promise.race([p, new Promise((_, rej) => { h = setTimeout(() => rej(new Error('ZAMAN AŞIMI: ' + label)), ms); })]).finally(() => clearTimeout(h));
};

// küçük dosya sunucusu: /_v/… → cards/, gerisi → site klasörü
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]), root = SITE;
      if (p.startsWith('/_v/')) { root = CARDS; p = p.slice(3); }
      if (p.endsWith('/')) p += 'index.html';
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

// tekdüze kübik (Fritsch–Carlson): anahtar konumlar arasında hız kesilmeden, taşma yapmadan geçer
function pchip(xs, ys) {
  const n = xs.length, h = [], d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] > 0) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

(async () => {
  if (!fs.existsSync(path.join(SITE, 'assets', 'c-scene.js'))) throw new Error(`${SITE} bir Tema C çıktısı değil (assets/c-scene.js yok). Önce: node web/build.mjs --theme=c`);
  fs.mkdirSync(path.join(OUT, 'clips'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
  for (const c0 of job.clips) {
    if (only.length && !only.includes(c0.name)) continue;
    const c = Object.assign({}, job.defaults, c0);
    if (QUICK) { c.dsf = c.dsf / 2; c.scale = (c.scale || 1) / 2; }
    const fps = c.fps || 30, dt = 1000 / fps, total = Math.round(c.dur * fps);
    const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: c.dsf, isMobile: !!c.mobile, hasTouch: !!c.mobile, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
    await ctx.addInitScript({ path: path.join(__dirname, 'clock.js') });
    const bul = c.bulanik && c.sahne && !QUICK ? Object.assign({ aci: 180, adim: 4, en: 1, cok: 32 }, c.bulanik === true ? {} : c.bulanik, { fps, dpr: c.dsf }) : null;
    if (bul) await ctx.addInitScript({ path: path.join(__dirname, 'ortala.js') });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 200)));
    // ?scale ve ?q çözünürlüğü ve kaliteyi sabitler; akis=1 yumuşak geçişlerin (küreler, arma, kamera) sürmesini sağlar
    // Kart sayfaları (.html) parametre almaz; "sahne": true verilen kart, canlı sahne kullandığı için alır.
    const sq = `scale=${c.scale}&q=${c.q}&akis=1` + (c.night != null ? `&night=${c.night}` : '');
    const qs = c.raw || (c.path.includes('.html') && !c.sahne) ? '' : (c.path.includes('?') ? '&' : '?') + sq;
    await page.goto(base + c.path + qs, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode ? i.decode().catch(() => {}) : null; }));
    });
    await sleep(c.compileWait != null ? c.compileWait : 3500); // gölgelendirici arka planda derlenir (gerçek zaman)
    const cdp = await ctx.newCDPSession(page);
    const geo = await page.evaluate(() => {
      const t = document.getElementById('c-track'), s = document.getElementById('c-stage');
      return { vh: innerHeight, doc: document.documentElement.scrollHeight, track: t ? t.getBoundingClientRect().top + scrollY : 0, span: t && s ? t.offsetHeight - s.offsetHeight : 0 };
    });
    const posOf = (v) => (typeof v === 'number' ? v : (v.p != null ? geo.track + v.p * geo.span : 0) + (v.vh || 0) * geo.vh + (v.px || 0));
    const keys = c.scroll || [[0, 0]];
    const yAt = pchip(keys.map((k) => k[0]), keys.map((k) => Math.min(posOf(k[1]), geo.doc - geo.vh)));
    // süzülme: kare başına TAM piksel hızla kaydırma (tarayıcı kesirli kaydırmayı yuvarlar; hız tam sayı olunca titreme olmaz)
    const ss = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
    const G = c.glide;
    const gv = (t) => {
      if (!G || t < G.at) return 0;
      let k = ss((t - G.at) / (G.ramp || 0.6));
      if (G.until != null) k *= 1 - ss((t - G.until) / (G.out || 0.6));
      return Math.round(G.v * k);
    };
    let gy = 0;
    const yFor = (f) => { if (f > 0) gy += gv(f / fps); return Math.min(Math.round(yAt(f / fps)) + gy, geo.doc - geo.vh); };
    const step = async (y) => {
      if (y != null) { await to(page.evaluate((yy) => { window.scrollTo({ top: yy, behavior: 'instant' }); return window.__vt.frames(1); }, y), 'kaydır ' + y); }
      await to(page.evaluate((d) => { window.__vt.tick(d); return window.__vt.frames(2).then(() => window.__vt.settle()); }, dt), 'adım');
    };
    // ısınma: sahne canlanana kadar (ve istenirse biraz daha) kayıt dışı ilerle
    let warmed = 0, glAt = -1;
    if (c.warm != null) {
      for (let i = 0; i < 400; i++) {
        await step(i === 0 ? yAt(0) : null);
        warmed++;
        const live = await page.evaluate(() => document.documentElement.classList.contains('c-gl') || document.documentElement.classList.contains('c-nogl') || !document.querySelector('canvas'));
        if (live && glAt < 0) glAt = i;
        if (glAt >= 0 && i - glAt >= Math.round(c.warm * fps)) break;
      }
    }
    // canlı sahneli kart: döngü başlayana dek ilerle, sonra çizelgeyi yeniden kur → kaydın ilk karesi tam t = 0
    let armed = -1;
    if (c.sahne) {
      for (armed = 0; armed < 400; armed++) {
        if (await page.evaluate(() => !!(window.__kart && window.__kart.started))) break;
        await step(null);
      }
      await page.evaluate(() => window.__kart.arm());
    }
    const stem = path.join(OUT, 'clips', c.name + (QUICK ? '.quick' : ''));
    fs.rmSync(stem + '.json', { force: true }); // .json yalnızca biten klibin yanında durur: yarım kalan kayıt tamam sanılmaz
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', 'pipe:0',
      '-vf', 'scale=out_color_matrix=bt709:out_range=limited,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '10',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', stem + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const ffDone = new Promise((res) => ff.on('close', res));
    ff.stdin.on('error', (e) => { console.error('ffmpeg kapandı:', e.code); process.exit(2); });
    const samples = (c.samples || []).map((s) => Math.round(s * fps));
    const t0 = Date.now(), ara = [];
    let firstGl = -1;
    for (let f = 0; f < total; f++) {
      if (bul) ara.push(await to(page.evaluate(([t, o]) => { const n = window.__ortala.ciz(t, o); return window.__vt.frames(2).then(() => n); }, [f / fps, bul]), 'ara kareler ' + f, 600000)); // 32 ara kare, koşut kayıtta birkaç dakikayı bulabilir
      else await step(yFor(f));
      if (firstGl < 0 && (await page.evaluate(() => document.documentElement.classList.contains('c-gl')))) firstGl = f;
      // ekran görüntüsü CDP ile alınır: clip.scale verilmezse kare CSS pikseli boyutunda gelir
      const lm = await to(cdp.send('Page.getLayoutMetrics'), 'ölçü');
      const vv = lm.cssVisualViewport || lm.visualViewport;
      const { data } = await to(cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, captureBeyondViewport: false,
        clip: { x: vv.pageX, y: vv.pageY, width: c.w, height: c.h, scale: c.dsf } }), 'görüntü y=' + vv.pageY);
      const buf = Buffer.from(data, 'base64');
      if (!ff.stdin.write(buf)) await to(new Promise((r) => ff.stdin.once('drain', r)), 'ffmpeg');
      if (DEBUG) console.log(`   kare ${f} y=${vv.pageY.toFixed(2)} ${buf.length}`);
      if (samples.includes(f)) fs.writeFileSync(path.join(OUT, 'frames', `${c.name}-${String(f).padStart(4, '0')}.png`), buf);
      if (f % 30 === 29) process.stdout.write(`  ${c.name} ${f + 1}/${total} (${((Date.now() - t0) / (f + 1)).toFixed(0)} ms/kare)\n`);
    }
    ff.stdin.end();
    await ffDone;
    const meta = { name: c.name, frames: total, fps, warmed, armed, glAt, firstGl, ms: Date.now() - t0, geo, ...(bul ? { ara: ara.reduce((a, b) => a + b, 0), araEnCok: Math.max(...ara), tuval: await page.evaluate(() => window.__ortala.boy) } : {}), errs: errs.slice(0, 5), cls: await page.evaluate(() => document.documentElement.className) };
    fs.writeFileSync(stem + '.json', JSON.stringify(meta));
    console.log(JSON.stringify(meta));
    await ctx.close();
  }
  await browser.close();
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
