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
     css / cssDar   yerleşim değişkenleri (kanal.css): --cx, --cy armanın merkezi, --tx yazının ekseni, --ty yazının üst kenarı,
              --aw arma genişliği
     an       yazıların çizelgesi: ad → [başlangıç sn, süre sn] (arma, imza, cizgi, alt, motto, abone)
     halka    armadan yayılan halkalar: { n (en çok 3), at, gap, dur }; yazı okunurken bitmiş olmalı
     drift    kameranın çok yavaş süzülme genliği (0 = sabit);  dip: true → su yüzeyinden geçerken parlama
     zaman    sahnenin kendi saati (sn), kartın t = 0 anında (öntanımlı 14): suyun ve ışığın hangi anda yakalandığını belirler
     capa / capaDar   dünya noktası [x, y, z]: verilirse arma (ve halkalar) ekranda her karede bu noktanın üstünde durur
              (--cx ve --cy'yi kanal.js yazar); yazının yeri armaya bağlanacaksa: '--ty': 'calc(var(--cy) + 26vh)'
     anahtarlarda ayrıca  arma: armanın ölçek çarpanı (1 = --aw) */
window.CSKKartlar = {
  /* A · Dalış: havuzun üstünden portala iner, yüzeyi geçer; arma derinde, ışığın toplandığı yerde belirir */
  a: {
    ad: 'Dalış',
    acilis: {
      sure: 3, dip: true, drift: 0.12,
      /* tek hareket: y ve z baştan sona aynı yönde (geri dönüş yok); ilk kare dik bakış, gökyüzü kadrajın dışında */
      cam: [
        { t: -0.25, pos: [0, 3.3, 0.6], look: [0, -2.2, -2.6], tan: 0.6, night: 0.8, ton: 0.6, perde: 0.15, shift: [0, 0] },
        { t: 0.5, pos: [0, 0.7, -0.5], look: [0, -4.5, -7] },
        { t: 0.95, pos: [0, -1.7, -1.3], look: [0, -7.5, -18], ton: 0.6, perde: 0.6 },
        { t: 1.6, pos: [0, -3.3, -2.0], look: [0, -8.8, -26], perde: 1, shift: [0, 0.2] },
        { t: 3.0, pos: [0, -4.0, -2.4], look: [0, -8.6, -32] }
      ],
      /* dikey: arma, yazı ve dünyanın ekseni ekranın %46'sında; kayma su yüzeyindeki parlamanın içinde olur */
      camDar: [
        { t: -0.25, pos: [0, 3.3, 0.6], look: [0, -2.2, -2.6], tan: 0.62, night: 0.8, ton: 0.6, perde: 0.15, shift: [0, 0] },
        { t: 0.5, pos: [0, 0.7, -0.5], look: [0, -4.5, -7] },
        { t: 0.95, pos: [0, -1.7, -1.3], look: [0, -7.5, -18], ton: 0.6, perde: 0.6, shift: [-0.045, 0] },
        { t: 1.6, pos: [0, -3.3, -2.0], look: [0, -8.8, -26], tan: 0.78, perde: 1, shift: [-0.045, 0.2] },
        { t: 3.0, pos: [0, -4.0, -2.4], look: [0, -8.6, -32] }
      ],
      an: { arma: [0.9, 0.8], imza: [1.15, 0.7], cizgi: [1.3, 0.6], alt: [1.45, 0.7] },
      halka: { at: 0.9, gap: 0.22, dur: 1.2 }
    },
    kapanis: {
      sure: 5, drift: 0.4,
      /* açılışın son karesindeki yerden başlar; kamera dalış kuyusunun ekseninde ağır ağır batar, bakış ışığın odağında kalır
         (anahtarlar kartın dışına taşar: kart boyunca hareket hiç durmaz; kuyunun halkaları kadraja girmez) */
      cam: [
        { t: -0.8, pos: [0, -4.0, -2.4], look: [0, -8.6, -32], tan: 0.6, night: 0.8, ton: 0.6, perde: 1, shift: [0, 0.3] },
        { t: 6.5, pos: [0, -6.6, -2.0], look: [0, -10.4, -34] }
      ],
      camDar: [
        { t: -0.8, pos: [0, -4.0, -2.4], look: [0, -8.6, -32], tan: 0.78, night: 0.8, ton: 0.6, perde: 1, shift: [-0.045, 0.3] },
        { t: 6.5, pos: [0, -6.6, -2.0], look: [0, -10.4, -34] }
      ],
      an: { arma: [0.1, 0.9], imza: [0.4, 0.8], cizgi: [0.6, 0.7], motto: [0.75, 0.8], abone: [1.0, 0.8] },
      halka: { at: 0.1, gap: 0.22, dur: 1.2 },
      css: { '--cy': '30%', '--ty': '54%', '--aw': '26vh' }, cssDar: { '--cy': '29%', '--ty': '46.5%', '--aw': '38vw' }
    }
  },

  /* B · Katedral: bütünüyle suyun altında; ışık nefinde ağır bir yaklaşma.
     Arma nefin ucundaki dünya noktasına (capa) bağlıdır: kemerler armanın çevresinde iç içe hale olur.
     Kamera dalış kuyusunun ışığının içinden geçer (kuyunun halkaları arkada kalır) ve nefin içinde yavaşlar;
     kapanış aynı hareketin daha ağır devamıdır. */
  b: {
    ad: 'Katedral',
    acilis: {
      sure: 3, drift: 0.22,
      capa: [0, -6.5, -72],
      /* üstel yavaşlama, sert fren yok: z = -20 + 34·e^(-1,3t) (y, tan, shift ve arma ölçeği de aynı eğriyle yerine oturur) */
      cam: [
        { t: -0.3, pos: [0, -12.81, 30.22], look: [0, -6.5, -72], night: 0.3, ton: 0.6, tan: 0.456, shift: [0, 0.196], arma: 0.823, perde: 0.3 },
        { t: 0, pos: [0, -11.9, 14], tan: 0.48, shift: [0, 0.22], arma: 0.88, perde: 0.3 },
        { t: 0.3, pos: [0, -11.29, 3.02], tan: 0.496, shift: [0, 0.236], arma: 0.919, perde: 0.3 },
        { t: 0.6, pos: [0, -10.87, -4.41], tan: 0.507, shift: [0, 0.247], arma: 0.945, perde: 0.53 },
        { t: 0.9, pos: [0, -10.59, -9.45], tan: 0.514, shift: [0, 0.254], arma: 0.963, perde: 0.77 },
        { t: 1.2, pos: [0, -10.4, -12.86], tan: 0.519, shift: [0, 0.259], arma: 0.975, perde: 1 },
        { t: 1.6, pos: [0, -10.24, -15.75], tan: 0.524, shift: [0, 0.264], arma: 0.985, perde: 1 },
        { t: 2.1, pos: [0, -10.12, -17.78], tan: 0.527, shift: [0, 0.267], arma: 0.992, perde: 1 },
        { t: 2.7, pos: [0, -10.06, -18.98], tan: 0.529, shift: [0, 0.269], arma: 0.996, perde: 1 },
        { t: 3.6, pos: [0, -10.02, -19.68], tan: 0.53, shift: [0, 0.27], arma: 0.999, perde: 1 }
      ],
      camDar: [
        { t: -0.3, pos: [0, -12.81, 30.22], look: [0, -6.5, -72], night: 0.3, ton: 0.6, tan: 0.687, shift: [-0.045, 0.196], arma: 0.823, perde: 0.3 },
        { t: 0, pos: [0, -11.9, 14], tan: 0.73, shift: [-0.045, 0.22], arma: 0.88, perde: 0.3 },
        { t: 0.3, pos: [0, -11.29, 3.02], tan: 0.759, shift: [-0.045, 0.236], arma: 0.919, perde: 0.3 },
        { t: 0.6, pos: [0, -10.87, -4.41], tan: 0.779, shift: [-0.045, 0.247], arma: 0.945, perde: 0.53 },
        { t: 0.9, pos: [0, -10.59, -9.45], tan: 0.792, shift: [-0.045, 0.254], arma: 0.963, perde: 0.77 },
        { t: 1.2, pos: [0, -10.4, -12.86], tan: 0.801, shift: [-0.045, 0.259], arma: 0.975, perde: 1 },
        { t: 1.6, pos: [0, -10.24, -15.75], tan: 0.809, shift: [-0.045, 0.264], arma: 0.985, perde: 1 },
        { t: 2.1, pos: [0, -10.12, -17.78], tan: 0.814, shift: [-0.045, 0.267], arma: 0.992, perde: 1 },
        { t: 2.7, pos: [0, -10.06, -18.98], tan: 0.817, shift: [-0.045, 0.269], arma: 0.996, perde: 1 },
        { t: 3.6, pos: [0, -10.02, -19.68], tan: 0.819, shift: [-0.045, 0.27], arma: 0.999, perde: 1 }
      ],
      css: { '--ty': 'calc(var(--cy) + 25vh)' }, cssDar: { '--ty': 'calc(var(--cy) + 19.5vh)' },
      /* arma, kuyunun ışığının içinden geçilen anda (0,6–0,8 sn) belirir */
      an: { arma: [0.6, 0.85], imza: [0.95, 0.75], cizgi: [1.15, 0.6], alt: [1.25, 0.6] },
      halka: { at: 0.7, gap: 0.22, dur: 1.2 }
    },
    kapanis: {
      sure: 5, drift: 0.3,
      capa: [0, -6.5, -72],
      cam: [
        { t: -1.2, pos: [0, -10, -19.2], look: [0, -6.5, -72], tan: 0.53, night: 0.3, ton: 0.6, perde: 1, shift: [0, 0.4] },
        { t: 7.5, pos: [0, -9.2, -27] }
      ],
      camDar: [
        { t: -1.2, pos: [0, -10, -19.2], look: [0, -6.5, -72], tan: 0.82, night: 0.3, ton: 0.6, perde: 1, shift: [-0.045, 0.44] },
        { t: 7.5, pos: [0, -9.2, -27] }
      ],
      an: { arma: [0.1, 0.9], imza: [0.4, 0.8], cizgi: [0.6, 0.7], motto: [0.75, 0.8], abone: [1.0, 0.8] },
      halka: { at: 0.1, gap: 0.22, dur: 1.2 },
      css: { '--ty': 'calc(var(--cy) + 25vh)', '--aw': '28vh' }, cssDar: { '--ty': 'calc(var(--cy) + 16.6vh)', '--aw': '37vw' }
    }
  },

  /* C · Portal: havuza tam yukarıdan bakış; portal halkası armanın çerçevesidir (arma halkanın merkezine, [0, 0, -2], bağlı).
     Açılış: yüksekten, hafif dönerek iner; halka armanın çevresinde büyür (arma ölçeği halkayla birlikte: arma = son uzaklık / uzaklık).
     Kapanış: aynı bakış, çok ağır bir alçalma. Kamera halkanın 83° üstündedir. Yatayda havuzun uzun kenarı kadrajı doldurur ve
     kulvarlar yazıya paraleldir (kamera +x yanında); dikeyde kulvarlar yukarı uzanır (kamera +z yanında).
     Süzülme yoktur: dik bakışta yanal kayma dönme demektir, kulvarlar eğik görünürdü; suyun kendisi hep canlıdır. */
  c: {
    ad: 'Portal',
    acilis: {
      sure: 3, drift: 0, capa: [0, 0, -2],
      cam: [
        { t: -0.4, pos: [1.26, 11.414, -2.614], arma: 0.4, look: [0, 0, -2], tan: 0.5, shift: [0, 0.24], night: 0.85, ton: 0.65, perde: 0.45 },
        { t: 0, pos: [0.961, 8.148, -2.277], arma: 0.56 },
        { t: 0.4, pos: [0.773, 6.366, -2.119], arma: 0.717 },
        { t: 0.8, pos: [0.661, 5.397, -2.045], arma: 0.846 },
        { t: 1.2, pos: [0.603, 4.913, -2.012], arma: 0.929, perde: 1 },
        { t: 1.8, pos: [0.58, 4.726, -2], arma: 0.966 },
        { t: 3.8, pos: [0.561, 4.566, -2], arma: 1 }
      ],
      camDar: [
        { t: -0.4, pos: [0.665, 12.353, -0.637], arma: 0.4, look: [0, 0, -2], tan: 0.6, shift: [-0.045, 0.33], night: 0.85, ton: 0.65, perde: 0.45 },
        { t: 0, pos: [0.3, 8.818, -0.96], arma: 0.56 },
        { t: 0.4, pos: [0.129, 6.89, -1.164], arma: 0.717 },
        { t: 0.8, pos: [0.049, 5.841, -1.284], arma: 0.846 },
        { t: 1.2, pos: [0.013, 5.318, -1.347], arma: 0.929, perde: 1 },
        { t: 1.8, pos: [0, 5.114, -1.372], arma: 0.966 },
        { t: 3.8, pos: [0, 4.941, -1.393], arma: 1 }
      ],
      css: { '--aw': '28vh', '--ty': '73%' }, cssDar: { '--aw': '38vw', '--ty': '58.5%' },
      an: { arma: [0.35, 1], imza: [0.9, 0.8], cizgi: [1.05, 0.7], alt: [1.2, 0.7] },
      halka: { at: 0.5, gap: 0.22, dur: 1.2 }
    },
    kapanis: {
      sure: 5, drift: 0, capa: [0, 0, -2],
      cam: [
        { t: -1.2, pos: [0.651, 5.3, -2], look: [0, 0, -2], tan: 0.5, shift: [0, 0.36], night: 0.85, ton: 0.65, perde: 1, arma: 0.935 },
        { t: 7, pos: [0.608, 4.953, -2], arma: 1 }
      ],
      camDar: [
        { t: -1.2, pos: [0, 6.462, -1.207], look: [0, 0, -2], tan: 0.6, shift: [-0.045, 0.434], night: 0.85, ton: 0.65, perde: 1, arma: 0.935 },
        { t: 7, pos: [0, 6.039, -1.258], arma: 1 }
      ],
      an: { arma: [0.1, 0.9], imza: [0.4, 0.8], cizgi: [0.6, 0.7], motto: [0.75, 0.8], abone: [1.0, 0.8] },
      halka: { at: 0.1, gap: 0.22, dur: 1.2 },
      css: { '--aw': '25.5vh', '--ty': '60.5%' }, cssDar: { '--aw': '31.5vw', '--ty': '47.5%' }
    }
  }
};
