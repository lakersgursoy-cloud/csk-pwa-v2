/* Kanal kartlarının kavramları: her biri aynı dünyanın başka bir yerinde açılır.
   Dünya (c-scene.js): havuz yüzeyi y = 0 (|x| ≤ 3, |z| ≤ 7.5), kulvarlar −z yönünde güneşe uzanır; y < 0 suyun altı.
   Derindeki ışık katedralinin odağı z = −72 düzleminde, y = −2 çevresindedir.

   Alanlar (acilis / kapanis)
     sure     kartın süresi (sn); kayıt listesi (kanal.is.json) bununla aynı olmalı
     cam      yatay (16:9) kamera anahtarları: { t, pos, look, tan, shift, night, ton, perde, arma } — bir anahtarda verilmeyen alan
              bir öncekinden sürer. tan: dikey görüş açısının tanjantı; shift [x, y]: bakılan noktayı ekranda kaydırır
              (birim: yarım ekran yüksekliği, y artı = yukarı); night 0 = gün batımı … 1 = gece;
              ton 0…1: sahnenin marka yeşiline çekilmesi; perde 0…1: yazının arkasındaki koyuluk
     camDar   dikey (9:16) için ayrı anahtarlar (yoksa cam kullanılır)
     css / cssDar   yerleşim değişkenleri (kanal.css): --cy armanın merkezi, --ty yazının üst kenarı, --aw arma genişliği
     an       yazıların çizelgesi: ad → [başlangıç sn, süre sn] (arma, imza, cizgi, alt, motto, abone)
     halka    armadan yayılan halkalar: { at, gap, dur }
     drift    kameranın çok yavaş süzülme genliği (0 = sabit);  dip: true → su yüzeyinden geçerken parlama
     capa / capaDar   dünya noktası [x, y, z]: verilirse arma (ve halkalar) ekranda her karede bu noktanın üstünde durur
              (--cx ve --cy'yi kanal.js yazar); yazının yeri armaya bağlanacaksa: '--ty': 'calc(var(--cy) + 26vh)'
     anahtarlarda ayrıca  arma: armanın ölçek çarpanı (1 = --aw) */
window.CSKKartlar = {
  /* A · Dalış: havuzun üstünden portala iner, yüzeyi geçer; arma derinde belirir */
  a: {
    ad: 'Dalış',
    acilis: {
      sure: 3, dip: true, drift: 0.15,
      cam: [
        { t: -0.3, pos: [0, 2.6, 1.4], look: [0, -2.2, -3.4], tan: 0.6, night: 0.4, ton: 0.35, perde: 0.2, shift: [0, 0] },
        { t: 0.55, pos: [0, 0.6, -0.6], look: [0, -4.5, -8] },
        { t: 1.0, pos: [0, -1.6, -1.4], look: [0, -7.5, -18], ton: 0.1, perde: 0.6 },
        { t: 1.7, pos: [0, -3.2, -1.9], look: [0, -9, -24], perde: 1, shift: [0, 0.2] },
        { t: 3.0, pos: [0, -4.4, 0.5], look: [0, -8.4, -30], ton: 0.1 }
      ],
      an: { arma: [1.0, 0.9], imza: [1.35, 0.8], cizgi: [1.55, 0.7], alt: [1.7, 0.8] },
      halka: { at: 1.0, gap: 0.45, dur: 2.6 }
    },
    kapanis: {
      sure: 5, drift: 0.5,
      cam: [
        { t: 0, pos: [0, -4.4, 0.5], look: [0, -8.4, -30], tan: 0.6, night: 0.4, ton: 0.1, perde: 1, shift: [0, 0.3] },
        { t: 5, pos: [0, -6.5, 6], look: [0, -7.6, -36] }
      ],
      css: { '--cy': '30%', '--ty': '54%', '--aw': '26vh' }, cssDar: { '--cy': '31%', '--ty': '50%', '--aw': '38vw' }
    }
  },
  /* B · Katedral: bütünüyle suyun altında; ışık nefinde ağır bir yaklaşma */
  b: {
    ad: 'Katedral',
    acilis: {
      sure: 3, drift: 0.3,
      cam: [
        { t: 0, pos: [0, -10, 25], look: [0, -6.6, -40], tan: 0.52, night: 0.3, ton: 0.1, perde: 1, shift: [0, 0.2] },
        { t: 3, pos: [0, -10, 17], look: [0, -6.6, -40] }
      ],
      camDar: [
        { t: 0, pos: [0, -10, 25], look: [0, -6.6, -40], tan: 0.8, night: 0.3, ton: 0.1, perde: 1, shift: [0, 0.22] },
        { t: 3, pos: [0, -10, 17], look: [0, -6.6, -40] }
      ]
    },
    kapanis: {
      sure: 5, drift: 0.5,
      cam: [
        { t: 0, pos: [0, -10, 17], look: [0, -6.6, -40], tan: 0.52, night: 0.3, ton: 0.1, perde: 1, shift: [0, 0.32] },
        { t: 5, pos: [0, -10, 13], look: [0, -6.6, -40] }
      ],
      css: { '--cy': '30%', '--ty': '54%', '--aw': '26vh' }, cssDar: { '--cy': '31%', '--ty': '50%', '--aw': '38vw' }
    }
  },
  /* C · Portal: havuza yukarıdan bakış; arma portal halkasının ortasında */
  c: {
    ad: 'Portal',
    acilis: {
      sure: 3, drift: 0.12,
      cam: [
        { t: -0.2, pos: [0, 8.6, 3.4], look: [0, -2.2, -3.4], tan: 0.6, night: 0.5, ton: 0.45, perde: 0.9, shift: [0, 0.2] },
        { t: 3, pos: [0, 4.8, 1.3], look: [0, -2.2, -3.4] }
      ]
    },
    kapanis: {
      sure: 5, drift: 0.3,
      cam: [
        { t: 0, pos: [0, 4.8, 1.3], look: [0, -2.2, -3.4], tan: 0.6, night: 0.5, ton: 0.45, perde: 0.9, shift: [0, 0.32] },
        { t: 5, pos: [0, 4.1, 0.8], look: [0, -2.2, -3.4] }
      ],
      css: { '--cy': '30%', '--ty': '54%', '--aw': '26vh' }, cssDar: { '--cy': '31%', '--ty': '50%', '--aw': '38vw' }
    }
  }
};
