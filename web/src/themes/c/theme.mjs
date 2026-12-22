// Tema C · "Sürreal havuz" — sitenin ikinci, ayrı görünümü.
//   node web/build.mjs --theme=c   →  web/site-c/   (web/site/ ve ortak kaynaklar değişmez)
//
// Bu klasör:
//   theme.mjs        tema ayarı (bu dosya): çıktı klasörü, gövde sınıfı, sayfa başındaki "pencere", ek betikler
//   shots.mjs        iç sayfaların pencereleri (kamera konumları)
//   pages/*.mjs      ortak sayfanın yerine geçen tema sayfaları (yalnızca ana sayfa)
//   css/*.css        ortak CSS'in ardından, ad sırasıyla eklenir (00-tokens → 10-chrome → 11-backdrop → 20-components → 30-home → 4x sayfalar)
//   js/*.js          /assets/ altına yazılır (c-scene.js: WebGL sahnesi, c-journey.js: ana sayfa yolculuğu, c-site.js: küçük arayüz davranışları)
//
// İçerik (metin, saat, adres, program) ortak data.mjs / pages/ kaynaklarından gelir; tema yalnızca görünümü değiştirir.
import home from './pages/home.mjs';
import { shotFor } from './shots.mjs';

const isHome = (page) => page.section === 'home';

/**
 * İç sayfaların başındaki pencere: sayfanın üst kısmının arkasında duran, dünyanın bir yerine bakan sahne.
 * Tamamen süs (aria-hidden); WebGL yoksa ya da hareket azaltılmışsa CSS posteri kalır. Görünüm: css/11-backdrop.css.
 */
function backdrop(page) {
  const shot = shotFor(page);
  if (!shot) return '';
  const cls = `c-backdrop c-backdrop--${shot.kind} c-backdrop--${shot.id}`;
  if (shot.still) {
    return `<div class="${cls} c-backdrop--still" aria-hidden="true"><div class="c-backdrop__poster"></div><div class="c-backdrop__scrim"></div></div>\n`;
  }
  const n = shot.narrow || {};
  const data = [
    'data-c-scene="shot"',
    `data-c-cam="${shot.cam.join(',')}"`,
    `data-c-look="${shot.look.join(',')}"`,
    `data-c-night="${shot.night}"`,
    `data-c-fov="${shot.fov}"`,
    `data-c-drift="${shot.drift ?? 0}"`,
    shot.shift ? `data-c-shift="${shot.shift.join(',')}"` : '',
    // dar pencere (telefon) için ayrı kadraj
    n.cam ? `data-c-cam-n="${n.cam.join(',')}"` : '',
    n.look ? `data-c-look-n="${n.look.join(',')}"` : '',
    n.fov ? `data-c-fov-n="${n.fov}"` : '',
    n.shift ? `data-c-shift-n="${n.shift.join(',')}"` : '',
    shot.crest === false ? 'data-c-crest="0"' : '',
    shot.live === false ? 'data-c-live="0"' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<div class="${cls}" ${data} aria-hidden="true"><div class="c-backdrop__poster"></div><canvas class="c-backdrop__gl"></canvas><div class="c-backdrop__scrim"></div></div>\n`;
}

// Sayfa başındaki satır içi betik (ilk çizimden önce çalışır):
//  1) <html>'e c-js ("betikler çalışıyor") ekler: üst bant sayfa açılırken cam görünüp sönmesin (css/10-chrome.css).
//  2) c-site.js gelene kadar c-scrolled'ı da bu betik tutar (yavaş ağda, betikler yüklenirken kaydırılan sayfada bant
//     cam olsun); c-site.js çalışınca (window.CSKSite) iş ona geçer. c-site.js hiç gelmediyse sayfa yüklenince iki
//     sınıf da geri alınır; bant JS'siz hâline döner.
//  3) Araç çerçevesi olan sayfada (INLINE_TOOLS) çerçevelerin yükseklik bildirimi buradan da dinlenir. Ortak site.js
//     dinleyicisini sayfa ayrıştırılınca kurar; ekrana yakın çerçeveler ondan önce bildirirse bildirim kaçar ve
//     çerçeve yedek yüksekliğinde kalır (boş panel ya da kesik araç). Gövde src/js/site.js'teki dinleyiciyle aynıdır;
//     aynı yüksekliğin iki kez yazılması zararsızdır.
// Betik stil dosyalarının ardında durur ve orada kalmalıdır: tarayıcı onu çalıştırmak için stilleri bekler, böylece
// ertelenmiş betikler (site.js, c-*.js) her tarayıcıda stil uygulanmış sayfada çalışır. c-site.js'in "bu öğe ekranda
// mı" ölçümü buna dayanır. Satır içi betiğe izin vermeyen bir sunucuda c-js'i c-site.js ekler.
const INLINE =
  '(function(d,w){d.classList.add("c-js");function s(){w.CSKSite?w.removeEventListener("scroll",s):d.classList.toggle("c-scrolled",w.pageYOffset>12)}w.addEventListener("scroll",s,{passive:true});w.addEventListener("load",function(){w.CSKSite||(w.removeEventListener("scroll",s),d.classList.remove("c-js","c-scrolled"))})})(document.documentElement,window)';
const INLINE_TOOLS =
  'addEventListener("message",function(e){var h=e.data&&e.data.cskEmbedHeight,f,i;if(typeof h!=="number"||!isFinite(h))return;f=document.querySelectorAll("iframe[data-tool-frame]");for(i=0;i<f.length;i++)if(f[i].contentWindow===e.source){f[i].height=String(Math.max(120,Math.min(4000,Math.ceil(h))));return}})';

export default {
  id: 'c',
  outDir: 'site-c',
  themeColor: '#031820', // css/00-tokens.css --k-deep ile aynı
  pages: { 'pages/home.mjs': home },
  bodyClass: (page) => `theme-c c-page--${page.section || 'none'}${isHome(page) ? ' c-home' : ''}`,
  head: (page) =>
    `<meta name="color-scheme" content="dark">\n<script>${INLINE}${/data-tool-frame/.test(page.html || '') ? ';' + INLINE_TOOLS : ''}</script>\n`,
  beforeHeader: backdrop,
  scripts: (page) => {
    const shot = shotFor(page);
    const scene = isHome(page) || (shot && !shot.still);
    return [...(scene ? ['/assets/c-scene.js'] : []), ...(isHome(page) ? ['/assets/c-journey.js'] : []), '/assets/c-site.js'];
  },
};
