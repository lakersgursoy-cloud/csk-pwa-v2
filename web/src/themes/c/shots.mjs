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
//   live   false ise tek kare çizilir (animasyon yok)

export const SHOTS = {
  programlar: { id: 'kulvar', kind: 'sky', cam: [0, 1.35, 10.6], look: [0, 0.2, -30], night: 0.12, fov: 0.52, drift: 0.5 },
  tesisler: { id: 'gok', kind: 'sky', cam: [8.4, 6.4, 18.6], look: [0, -2, -2], night: 0.2, fov: 0.52, drift: 0.6 },
  takim: { id: 'gece-kulvar', kind: 'sky', cam: [0, 0.9, 11.4], look: [0, 0.1, -30], night: 0.95, fov: 0.5, drift: 0.4 },
  kulup: { id: 'katedral', kind: 'deep', cam: [0, -10, 16], look: [0, -6.6, -40], night: 0.3, fov: 0.52, drift: 0.8 },
  araclar: { id: 'dalis', kind: 'deep', cam: [0, -3.2, -1.9], look: [0, -9, -24], night: 0.3, fov: 0.6, drift: 0.6 },
  blog: { id: 'ufuk', kind: 'sky', cam: [-6, 3.2, 20], look: [2, 1.2, -30], night: 0.45, fov: 0.5, drift: 0.5 },
  iletisim: { id: 'portal', kind: 'sky', cam: [0, 3.9, 0.6], look: [0, -2.2, -3.4], night: 0.35, fov: 0.6, drift: 0.5 },
  none: { id: 'bos-gok', kind: 'sky', cam: [-9, 5, 22], look: [0, 0, -10], night: 0.7, fov: 0.55, drift: 0.5 },
};

// Sayfa yoluna özel pencereler (bölüm varsayılanının yerine geçer).
export const SHOTS_BY_PATH = {};

// Yasal metinler: sakin belge sayfaları; sahne çalışmaz, yalnızca CSS posteri görünür.
const STILL_SECTIONS = new Set(['gizlilik', 'kvkk']);

/** Sayfanın penceresi. Ana sayfa (kendi sahnesi var) için null döner. */
export function shotFor(page) {
  if (page.section === 'home') return null;
  if (STILL_SECTIONS.has(page.section)) return { id: 'belge', kind: 'deep', still: true };
  return SHOTS_BY_PATH[page.path] || SHOTS[page.section] || SHOTS.none;
}
