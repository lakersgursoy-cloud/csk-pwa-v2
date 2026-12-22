// Tema C · iç sayfaların "pencere"leri: her sayfa aynı dünyanın başka bir yerine bakar.
// Sahne (js/c-scene.js) bu değerleri <div class="c-backdrop" data-c-…> niteliklerinden okur.
//
// Dünya koordinatları: havuz yüzeyi y = 0, kulvarlar −z yönünde güneşe uzanır, bulutlar aşağıda;
// y < 0 = suyun altı (portalın altındaki ışık katedrali). Ana sayfa yolculuğunun durakları (js/c-journey.js):
//   gökten bakış   cam [8.4, 6.4, 18.6]  → look [0, -2, -2]
//   kulvar hizası  cam [0, 1.35, 10.6]   → look [0, 0.2, -30]
//   portalın üstü  cam [0, 3.9, 0.6]     → look [0, -2.2, -3.4]
//   dalış          cam [0, -3.2, -1.9]   → look [0, -9, -24]
//   katedral       cam [0, -10, 16]      → look [0, -6.6, -40]
//
// Alanlar:
//   id     CSS sınıfı (c-backdrop--<id>) ve hata ayıklama adı
//   kind   'sky' | 'deep' — WebGL yokken gösterilen CSS posterinin türü
//   cam    kamera konumu [x, y, z]      look   baktığı nokta [x, y, z]
//   night  0 = gün batımı … 1 = gece (yıldızlar)
//   fov    görüş açısının tanjantı (yaklaşık 0.45 dar … 0.9 geniş)
//   drift  kameranın çok yavaş süzülme genliği (0 = sabit)
//   shift  [x, y] bakılan noktayı ekranda kaydırır; başlığa yer açmak için. x pencere genişliğinin, y yüksekliğinin
//          yarısı cinsindendir (x: 0.4 = merkezden sağ kenara yolun %40'ı; y artı = yukarı)
//   narrow dar pencere (telefon) için ayrı kadraj: { cam, look, fov, shift } — verilmeyen alan geniş kadrajdan alınır,
//          shift verilmezse [0, 0] olur. Pencerenin en/boy oranı 0.75 … 1.25 arasında iki kadraj birbirine karışır.
//          Telefonda konu, üst bantla başlık arasındaki boşluğa ya da yazının altına yerleştirilir.
//   crest  false ise su altı pencerelerinde arma çizilmez (sayfanın kendi arması varsa)
//   live   false ise tek kare çizilir (animasyon yok)
//
// Gök pencerelerinde kamera suyun üstünde kalır (y > 0); y < 0 su altı olarak çizilir.
// Bir pencerenin kadrajı değişince CSS posteri de onunla değişmelidir: css/11-backdrop.css → "pencereye göre poster".

export const SHOTS = {
  programlar: { id: 'kulvar', kind: 'sky', cam: [0, 2, 7.4], look: [0, -3.85, -11.73], night: 0, fov: 0.66, drift: 0.25,
    narrow: { cam: [0, 1.7, 7], look: [0, -4.15, -12.13], fov: 0.7 } },
  tesisler: { id: 'gok', kind: 'sky', cam: [11, 5.5, 22], look: [0, -3.5, -2], night: 0.15, fov: 0.5, drift: 0.5, shift: [0.42, 0.05],
    narrow: { shift: [0, 0.26] } },
  takim: { id: 'gece-kulvar', kind: 'sky', cam: [0, 1.6, 11], look: [0, -0.49, -8.89], night: 0.95, fov: 0.5, drift: 0.3, shift: [-0.3, 0.1],
    narrow: { cam: [0, 1.5, 10.2], look: [0, -5.01, -8.71], fov: 0.6 } },
  kulup: { id: 'katedral', kind: 'deep', cam: [0, -10, 16], look: [0, -6.6, -40], night: 0.3, fov: 0.52, drift: 0.8 },
  araclar: { id: 'dalis', kind: 'deep', cam: [0, -3.2, -1.9], look: [0, -9, -24], night: 0.3, fov: 0.6, drift: 0.6, shift: [0.45, -0.12],
    narrow: { shift: [0, 0.06] } },
  blog: { id: 'ufuk', kind: 'sky', cam: [-70, 7, 30], look: [-67.62, 2.67, 10.62], night: 0.12, fov: 0.55, drift: 0.5,
    narrow: { look: [-70, 2.67, 10.47], shift: [0, 0.17] } },
  iletisim: { id: 'portal', kind: 'sky', cam: [0, 3.9, 0.6], look: [0, -2.2, -3.4], night: 0.35, fov: 0.6, drift: 0.5, shift: [0.34, 0],
    narrow: { fov: 0.9, shift: [0.25, 0.44] } },
  none: { id: 'bos-gok', kind: 'sky', cam: [-9, 5, 22], look: [0, 0, -10], night: 0.7, fov: 0.55, drift: 0.5 },
};

// Sayfa yoluna özel pencereler (bölüm varsayılanının yerine geçer).
export const SHOTS_BY_PATH = {
  '/programlar/minikler/': { id: 'sig', kind: 'sky', cam: [-2.3, 1, 6.6], look: [5.81, -0.4, -11.63], night: 0, fov: 0.55, drift: 0.2, shift: [-0.3, 0.1],
    narrow: { cam: [-1.5, 1.3, 6.9], look: [0.83, -4.55, -12.08], fov: 0.7 } },
  '/programlar/gelisim/': { id: 'altin', kind: 'sky', cam: [0.5, 1.5, 3], look: [-7.6, -0.24, -15.2], night: 0.06, fov: 0.55, drift: 0.2, shift: [0.3, 0.1],
    narrow: { cam: [0.5, 1.6, 3.4], look: [-1.83, -4.25, -15.58], fov: 0.7 } },
  '/programlar/yetiskin-bire-bir/': { id: 'tek-kulvar', kind: 'sky', cam: [1.5, 0.8, 7.2], look: [1.5, 0.1, -12.79], night: 0.45, fov: 0.36, drift: 0.12, shift: [0.7, 0.15],
    narrow: { cam: [1.5, 0.9, 7.2], look: [1.5, -3.6, -12.29], fov: 0.5 } },
  '/programlar/yetiskin-teknik-grup/': { id: 'capraz', kind: 'sky', cam: [-3.6, 2.5, 8.2], look: [9.33, -2.68, -6.16], night: 0.25, fov: 0.55, drift: 0.25,
    narrow: { cam: [-3.4, 2.6, 8.4], look: [5.74, -5.53, -7.42], fov: 0.75 } },
  '/programlar/masters/': { id: 'alacakaranlik', kind: 'sky', cam: [-2, 2.6, 9], look: [6.09, 0.51, -9.17], night: 0.72, fov: 0.55, drift: 0.2, shift: [-0.3, 0.1],
    narrow: { cam: [0.8, 2.2, 8.6], look: [2.82, -2.98, -10.61], fov: 0.7 } },
  '/tesisler/or-an/': { id: 'selale', kind: 'sky', cam: [10, 0.9, 12], look: [0, -4.5, 0], night: 0.08, fov: 0.55, drift: 0.3, shift: [0.4, 0.02],
    narrow: { cam: [15, 1.4, 18], look: [0, -4.5, 0], fov: 0.7, shift: [0, 0.3] } },
  '/tesisler/hosdere/': { id: 'uzak-uc', kind: 'sky', cam: [5.5, 3.2, -15], look: [0.5, -2, 0], night: 0.3, fov: 0.55, drift: 0.4, shift: [0.42, 0],
    narrow: { shift: [0, 0.3] } },
  '/tesisler/sogutozu/': { id: 'kusbakisi', kind: 'sky', cam: [-8, 13, 15], look: [1, -3, -1], night: 0.55, fov: 0.5, drift: 0.4, shift: [0.34, 0.08],
    narrow: { shift: [0, 0.3] } },
};

// Yasal metinler: sakin belge sayfaları; sahne çalışmaz, yalnızca CSS posteri görünür.
const STILL_SECTIONS = new Set(['gizlilik', 'kvkk']);

/** Sayfanın penceresi. Ana sayfa (kendi sahnesi var) için null döner. */
export function shotFor(page) {
  if (page.section === 'home') return null;
  if (STILL_SECTIONS.has(page.section)) return { id: 'belge', kind: 'deep', still: true };
  return SHOTS_BY_PATH[page.path] || SHOTS[page.section] || SHOTS.none;
}
