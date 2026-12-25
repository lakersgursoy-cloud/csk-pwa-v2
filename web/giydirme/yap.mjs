// Giydirme dosyalarını üretir: node web/giydirme/yap.mjs
// Kaynak: Tema C'nin renk/sahne dosyaları (src/themes/c) + bu klasördeki kaynak/su-wix.css ve kaynak/su.js → cikti/su.css, cikti/su.js
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { SHOTS, SHOTS_BY_PATH } from '../src/themes/c/shots.mjs';

const BURASI = new URL('.', import.meta.url);
const oku = (yol) => fs.readFileSync(new URL(yol, BURASI), 'utf8');
const yaz = (yol, metin) => { fs.writeFileSync(new URL(yol, BURASI), metin); return Buffer.byteLength(metin); };

const kadrajlar = {};
for (const k of [...Object.values(SHOTS), ...Object.values(SHOTS_BY_PATH)]) kadrajlar[k.id] = k;

// Sahne motoru aynen kullanılır; yalnızca dört yerde canlı sayfanın yapısına uyarlanır. Yer bulunamazsa derleme durur.
let sahne = oku('../src/themes/c/js/c-scene.js');
function degis(eski, yeni) {
  if (sahne.split(eski).length !== 2) throw new Error('c-scene.js değişmiş, uyarlama yeri bulunamadı: ' + eski);
  sahne = sahne.replace(eski, () => yeni);
}
// 1) pencere sonradan da eklenebilir: başlatıcı yeniden çağrılabilir olur
degis(
  `[].forEach.call(document.querySelectorAll('[data-c-scene="shot"]'), function (el) {`,
  `(window.__cskSuSahne = function () { [].forEach.call(document.querySelectorAll('[data-c-scene="shot"]:not([data-c-on])'), function (el) {\n    el.setAttribute('data-c-on', '');`,
);
// 2) ölçek ve kalite adresten değil, yalnızca window.__cskSuAyar'dan okunur
degis(`function param(name) {`, `function param(name) {\n    if (!window.__cskSuAyar || !(name in window.__cskSuAyar)) return null; // canlı sitede adresten ayar okunmaz\n    return window.__cskSuAyar[name];\n  }\n  function adresAyari(name) {`);
// 3) ve 4) yazının altındaki koyulaştırma canlı sayfanın menüsünü ve başlık bandını tanır
degis(
  `S.shade(document.querySelector('.site-header'));`,
  `if (el.id === 'csk-su-acilis') { S.shade(el.parentElement); return; }\n    S.shade(document.querySelector('.csk-toplinks') || document.querySelector('.site-header')); S.shade(document.querySelector('#cs-cover')); S.shade(document.querySelector('#csk-ders-yolu'));`,
);
degis(`S.shade(document.querySelector('main'));\n  });`, `S.shade(document.querySelector('main'));\n  }); })();`);

fs.mkdirSync(new URL('cikti/', BURASI), { recursive: true });
const css = yaz('cikti/su.css', [oku('../src/themes/c/css/00-tokens.css'), oku('../src/themes/c/css/11-backdrop.css'), oku('kaynak/su-wix.css')].join('\n'));
const js = yaz('cikti/su.js', oku('kaynak/su.js').replace('/*SHOTS*/{}', () => JSON.stringify(kadrajlar)) + '\n' + sahne);
console.log(`cikti/su.css ${(css / 1024).toFixed(0)} KB · cikti/su.js ${(js / 1024).toFixed(0)} KB`);

// Canlı siteye konan küçük yükleyici: node web/giydirme/yap.mjs --yukleyici <kayıt kimliği>
// Dosyaları o kayıttan (commit) okur ve imzasını taşır; dosyalar o kayıttakinden farklıysa durur.
const i = process.argv.indexOf('--yukleyici');
if (i > 0) {
  const surum = process.argv[i + 1] || '';
  fs.rmSync(new URL('cikti/yukleyici.html', BURASI), { force: true }); // yarıda kalırsa eskisi sanılmasın
  if (!/^[0-9a-f]{40}$/.test(surum)) throw new Error('40 haneli kayıt kimliği gerekli');
  const kayittaki = (yol) => execFileSync('git', ['show', `${surum}:web/giydirme/${yol}`], { cwd: BURASI, maxBuffer: 1 << 26 });
  if (!fs.readFileSync(new URL('kaynak/yukleyici.html', BURASI)).equals(kayittaki('kaynak/yukleyici.html'))) throw new Error('yukleyici.html bu kayıttakinden farklı: önce kaydet');
  const imza = {};
  for (const ad of ['su.css', 'su.js']) {
    const burada = fs.readFileSync(new URL('cikti/' + ad, BURASI));
    if (!burada.equals(kayittaki('cikti/' + ad))) throw new Error(ad + ' bu kayıttakinden farklı: önce kaydet');
    imza[ad] = 'sha384-' + createHash('sha384').update(burada).digest('base64');
  }
  const html = oku('kaynak/yukleyici.html').replaceAll('%SURUM%', surum).replaceAll('%KISA%', surum.slice(0, 7)).replace('%IMZA_CSS%', imza['su.css']).replace('%IMZA_JS%', imza['su.js']);
  if (/%[A-Z_]+%/.test(html)) throw new Error('yükleyicide doldurulmamış yer kaldı');
  if (html.length > 15000) throw new Error('Wix en çok 15.000 karakter alır: ' + html.length);
  yaz('cikti/yukleyici.html', html);
  console.log(`cikti/yukleyici.html ${html.length} karakter · ${surum.slice(0, 7)}`);
}
