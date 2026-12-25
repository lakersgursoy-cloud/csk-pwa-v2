// Giydirme dosyalarını üretir: node web/giydirme/yap.mjs
// Kaynak: Tema C'nin renk/sahne dosyaları (src/themes/c) + bu klasördeki kaynak/su-wix.css ve kaynak/su.js → cikti/su.css, cikti/su.js
import fs from 'node:fs';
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
// 2) ölçek ve kalite adres yerine window.__cskSuAyar ile verilebilir
degis(`function param(name) {`, `function param(name) {\n    if (window.__cskSuAyar && name in window.__cskSuAyar) return window.__cskSuAyar[name];`);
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
