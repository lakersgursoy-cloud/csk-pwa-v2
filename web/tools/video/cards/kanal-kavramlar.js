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
      /* tek hareket: y ve z baştan sona aynı yönde (geri dönüş yok); ilk kare dik bakış, gökyüzü kadrajın dışında. Yüzeyi
         halkanın İÇİNDEN geçer (merkez z = -2, yarıçap 1,15); son anahtar kartın ötesindedir, kamera son karede de süzülür */
      cam: [
        { t: -0.25, pos: [0, 3.3, 0.6], look: [0, -22.68, -14.4], tan: 0.6, night: 0.8, ton: 0.6, perde: 0.15, shift: [0, 0] },
        { t: 0, pos: [0, 2.68, 0.1], look: [0, -22.48, -16.24], perde: 0.15, shift: [0, 0] },
        { t: 0.25, pos: [0, 1.81, -0.48], look: [0, -21.51, -19.36], perde: 0.15, shift: [0, 0] },
        { t: 0.5, pos: [0, 0.69, -1.08], look: [0, -19.38, -23.37], perde: 0.15, shift: [0, 0] },
        { t: 0.65, pos: [0, -0.1, -1.4], look: [0, -17.31, -25.97], perde: 0.25, shift: [0, 0] },
        { t: 0.8, pos: [0, -0.85, -1.63], look: [0, -14.93, -28.12], perde: 0.45, shift: [0, 0.02] },
        { t: 0.95, pos: [0, -1.45, -1.77], look: [0, -12.93, -29.49], perde: 0.65, shift: [0, 0.05] },
        { t: 1.2, pos: [0, -2.2, -1.92], look: [0, -10.97, -30.61], perde: 0.88, shift: [0, 0.11] },
        { t: 1.6, pos: [0, -2.97, -2.05], look: [0, -9.72, -31.28], perde: 1, shift: [0, 0.17] },
        { t: 2.2, pos: [0, -3.58, -2.2], look: [0, -9.2, -31.67], perde: 1, shift: [0, 0.195] },
        { t: 3, pos: [0, -3.97, -2.36], look: [0, -8.87, -31.96], perde: 1, shift: [0, 0.2] },
        { t: 3.7, pos: [0, -4.18, -2.47], look: [0, -8.66, -32.13], perde: 1, shift: [0, 0.2] }
      ],
      /* dikey: arma, yazı ve dünyanın ekseni ekranın %46'sında; kayma su yüzeyindeki parlamanın içinde olur */
      camDar: [
        { t: -0.25, pos: [0, 3.3, 0.6], look: [0, -22.68, -14.4], tan: 0.62, night: 0.8, ton: 0.6, perde: 0.15, shift: [0, 0] },
        { t: 0, pos: [0, 2.68, 0.1], look: [0, -22.48, -16.24], perde: 0.15, shift: [0, 0] },
        { t: 0.25, pos: [0, 1.81, -0.48], look: [0, -21.51, -19.36], perde: 0.15, shift: [0, 0] },
        { t: 0.5, pos: [0, 0.69, -1.08], look: [0, -19.38, -23.37], perde: 0.15, shift: [0, 0] },
        { t: 0.65, pos: [0, -0.1, -1.4], look: [0, -17.31, -25.97], perde: 0.25, shift: [-0.015, 0] },
        { t: 0.8, pos: [0, -0.85, -1.63], look: [0, -14.93, -28.12], tan: 0.63, perde: 0.45, shift: [-0.03, 0.02] },
        { t: 0.95, pos: [0, -1.45, -1.77], look: [0, -12.93, -29.49], tan: 0.65, perde: 0.65, shift: [-0.045, 0.05] },
        { t: 1.2, pos: [0, -2.2, -1.92], look: [0, -10.97, -30.61], tan: 0.71, perde: 0.88, shift: [-0.045, 0.11] },
        { t: 1.6, pos: [0, -2.97, -2.05], look: [0, -9.72, -31.28], tan: 0.76, perde: 1, shift: [-0.045, 0.17] },
        { t: 2.2, pos: [0, -3.58, -2.2], look: [0, -9.2, -31.67], tan: 0.78, perde: 1, shift: [-0.045, 0.195] },
        { t: 3, pos: [0, -3.97, -2.36], look: [0, -8.87, -31.96], tan: 0.78, perde: 1, shift: [-0.045, 0.2] },
        { t: 3.7, pos: [0, -4.18, -2.47], look: [0, -8.66, -32.13], tan: 0.78, perde: 1, shift: [-0.045, 0.2] }
      ],
      an: { arma: [0.9, 0.8], imza: [1.15, 0.7], cizgi: [1.3, 0.6], alt: [1.45, 0.7] },
      halka: { at: 0.9, gap: 0.22, dur: 1.2 }
    },
    kapanis: {
      sure: 5, drift: 0.12, zaman: 35,
      /* açılışın son karesindeki yerden başlar; kamera nefin içine doğru ağır ağır batar, bakış ışığın odağında kalır
         (son anahtar 12. saniyede: kapanış 10 saniyeye uzatılsa da hareket durmaz). shift'in artışı, derin zemindeki kesikli
         enine çizgiyi (z = -37,5) baştan sona "Abone ol" düğmesinin arkasında tutar; yoksa düğmenin altından sıyrılır */
      cam: [
        { t: -1.5, pos: [0, -3.9, -2.4], look: [0, -8.5, -32], tan: 0.6, night: 0.8, ton: 0.6, perde: 1, shift: [0, 0.322] },
        { t: 12, pos: [0, -6.7, -7.9], look: [0, -10.9, -39], shift: [0, 0.425] }
      ],
      camDar: [
        { t: -1.5, pos: [0, -3.9, -2.4], look: [0, -8.5, -32], tan: 0.78, night: 0.8, ton: 0.6, perde: 1, shift: [-0.045, 0.3] },
        { t: 12, pos: [0, -6.7, -7.9], look: [0, -10.9, -39], shift: [-0.045, 0.36] }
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
      sure: 3, drift: 0.22, zaman: 22, /* bu saatte, imza okunurken kameranın önünden toz tanesi geçmez */
      capa: [0, -6.5, -72],
      /* üstel yavaşlama, sert fren yok: z = -20 + 30·e^(-1,5t) (y, tan, shift ve arma ölçeği de aynı eğriyle yerine oturur).
         Kuyunun ışığının içinden 0,25–0,7. saniyede geçilir; imza okunurken kamera neredeyse durmuştur, zerreler yanıp sönmez */
      cam: [
        { t: -0.3, pos: [0, -12.98, 27.05], look: [0, -6.5, -72], night: 0.3, ton: 0.6, tan: 0.452, shift: [0, 0.192], arma: 0.812, perde: 0.3 },
        { t: 0, pos: [0, -11.9, 10], tan: 0.48, shift: [0, 0.22], arma: 0.88, perde: 0.3 },
        { t: 0.2, pos: [0, -11.41, 2.22], tan: 0.493, shift: [0, 0.233], arma: 0.911, perde: 0.65 },
        { t: 0.45, pos: [0, -10.97, -4.73], tan: 0.505, shift: [0, 0.245], arma: 0.939, perde: 1 },
        { t: 0.7, pos: [0, -10.66, -9.5], tan: 0.513, shift: [0, 0.253], arma: 0.958, perde: 1 },
        { t: 1, pos: [0, -10.42, -13.31], tan: 0.519, shift: [0, 0.259], arma: 0.973, perde: 1 },
        { t: 1.4, pos: [0, -10.23, -16.33], tan: 0.524, shift: [0, 0.264], arma: 0.985, perde: 1 },
        { t: 1.9, pos: [0, -10.11, -18.26], tan: 0.527, shift: [0, 0.267], arma: 0.993, perde: 1 },
        { t: 2.6, pos: [0, -10.04, -19.39], tan: 0.529, shift: [0, 0.269], arma: 0.998, perde: 1 },
        { t: 3.6, pos: [0, -10.01, -19.86], tan: 0.53, shift: [0, 0.27], arma: 0.999, perde: 1 }
      ],
      camDar: [
        { t: -0.3, pos: [0, -12.98, 27.05], look: [0, -6.5, -72], night: 0.3, ton: 0.6, tan: 0.679, shift: [-0.045, 0.192], arma: 0.812, perde: 0.3 },
        { t: 0, pos: [0, -11.9, 10], tan: 0.73, shift: [-0.045, 0.22], arma: 0.88, perde: 0.3 },
        { t: 0.2, pos: [0, -11.41, 2.22], tan: 0.753, shift: [-0.045, 0.233], arma: 0.911, perde: 0.65 },
        { t: 0.45, pos: [0, -10.97, -4.73], tan: 0.774, shift: [-0.045, 0.245], arma: 0.939, perde: 1 },
        { t: 0.7, pos: [0, -10.66, -9.5], tan: 0.788, shift: [-0.045, 0.253], arma: 0.958, perde: 1 },
        { t: 1, pos: [0, -10.42, -13.31], tan: 0.799, shift: [-0.045, 0.259], arma: 0.973, perde: 1 },
        { t: 1.4, pos: [0, -10.23, -16.33], tan: 0.808, shift: [-0.045, 0.264], arma: 0.985, perde: 1 },
        { t: 1.9, pos: [0, -10.11, -18.26], tan: 0.814, shift: [-0.045, 0.267], arma: 0.993, perde: 1 },
        { t: 2.6, pos: [0, -10.04, -19.39], tan: 0.817, shift: [-0.045, 0.269], arma: 0.998, perde: 1 },
        { t: 3.6, pos: [0, -10.01, -19.86], tan: 0.819, shift: [-0.045, 0.27], arma: 0.999, perde: 1 }
      ],
      css: { '--ty': '61.6%' }, cssDar: { '--ty': '56.1%' }, /* yazı sabit durur; arma son yerine (%36,5) süzülür */
      /* arma, kuyunun ışığının içinden geçilen anda (0,6–0,8 sn) belirir */
      an: { arma: [0.6, 0.85], imza: [0.95, 0.75], cizgi: [1.15, 0.6], alt: [1.25, 0.6] },
      halka: { at: 0.7, gap: 0.22, dur: 1.2 }
    },
    kapanis: {
      sure: 5, drift: 0.3, zaman: 24,
      capa: [0, -6.5, -72],
      cam: [
        { t: -1.2, pos: [0, -9.6, -23.4], look: [0, -6.5, -72], tan: 0.53, night: 0.3, ton: 0.6, perde: 1, shift: [0, 0.4] },
        { t: 12, pos: [0, -9.1, -28.2] }
      ],
      camDar: [
        { t: -1.2, pos: [0, -9.6, -23.4], look: [0, -6.5, -72], tan: 0.82, night: 0.3, ton: 0.6, perde: 1, shift: [-0.045, 0.44] },
        { t: 12, pos: [0, -9.1, -28.2] }
      ],
      an: { arma: [0.1, 0.9], imza: [0.4, 0.8], cizgi: [0.6, 0.7], motto: [0.75, 0.8], abone: [1.0, 0.8] },
      halka: { at: 0.1, gap: 0.22, dur: 1.2 },
      css: { '--ty': '55%', '--aw': '28vh' }, cssDar: { '--ty': '44.6%', '--aw': '37vw' }
    }
  },

  /* C · Portal: havuza tam yukarıdan bakış; portal halkası armanın çerçevesidir (arma halkanın merkezine, [0, 0, -2], bağlı).
     Açılış: yüksekten, hafif dönerek iner; halka armanın çevresinde büyür (arma ölçeği halkayla birlikte: arma = son uzaklık / uzaklık).
     Kapanış: aynı bakış, çok ağır bir alçalma. Yatayda bakış neredeyse tam diktir (1,5°): kulvarlar yazıya paralel ve düz durur,
     havuzun uç çizgisi kadrajın dışında kalır (kamera +x yanında); dikeyde kulvarlar yukarı uzanır (83°, kamera +z yanında).
     Süzülme yoktur: dik bakışta yanal kayma dönme demektir, kulvarlar eğik görünürdü; suyun kendisi hep canlıdır. */
  c: {
    ad: 'Portal',
    acilis: {
      sure: 3, drift: 0, capa: [0, 0, -2],
      cam: [
        { t: -0.4, pos: [0.179, 7.5334, -2.083], arma: 0.557, look: [0, 0, -2], tan: 0.5, shift: [0, 0.24], night: 0.85, ton: 0.65, perde: 0.45 },
        { t: 0, pos: [0.151, 5.9979, -2.0433], arma: 0.7 },
        { t: 0.3, pos: [0.1374, 5.3411, -2.026], arma: 0.786 },
        { t: 0.6, pos: [0.1283, 4.9312, -2.0147], arma: 0.851 },
        { t: 0.9, pos: [0.1222, 4.6742, -2.0074], arma: 0.898, perde: 0.85 },
        { t: 1.3, pos: [0.1171, 4.4718, -2.002], arma: 0.939, perde: 1 },
        { t: 1.8, pos: [0.1136, 4.3399, -2], arma: 0.967 },
        { t: 2.6, pos: [0.1112, 4.2471, -2], arma: 0.989 },
        { t: 3.8, pos: [0.1097, 4.1885, -2], arma: 1.002 }
      ],
      camDar: [
        { t: -0.4, pos: [0.629, 12.177, -0.644], arma: 0.406, look: [0, 0, -2], tan: 0.6, shift: [-0.045, 0.33], night: 0.85, ton: 0.65, perde: 0.45 },
        { t: 0, pos: [0.297, 8.784, -0.963], arma: 0.562 },
        { t: 0.3, pos: [0.167, 7.337, -1.115], arma: 0.673 },
        { t: 0.6, pos: [0.09, 6.439, -1.215], arma: 0.767 },
        { t: 0.9, pos: [0.044, 5.879, -1.279], arma: 0.84, perde: 0.85 },
        { t: 1.3, pos: [0.011, 5.445, -1.332], arma: 0.907, perde: 1 },
        { t: 1.8, pos: [0, 5.17, -1.365], arma: 0.956 },
        { t: 2.6, pos: [0, 4.994, -1.387], arma: 0.989 },
        { t: 3.8, pos: [0, 4.908, -1.397], arma: 1.007 }
      ],
      css: { '--aw': '30vh', '--ty': '74%' }, cssDar: { '--aw': '38vw', '--ty': '57.8%' },
      an: { arma: [0.35, 1], imza: [0.9, 0.8], cizgi: [1.05, 0.7], alt: [1.2, 0.7] },
      halka: { at: 0.5, gap: 0.22, dur: 1.2 }
    },
    kapanis: {
      sure: 5, drift: 0, capa: [0, 0, -2],
      cam: [
        { t: -1.2, pos: [0.1178, 4.4985, -2], look: [0, 0, -2], tan: 0.5, shift: [0, 0.38], night: 0.85, ton: 0.65, perde: 1, arma: 0.938 },
        { t: 12, pos: [0.1073, 4.0986, -2], arma: 1.029 }
      ],
      camDar: [
        { t: -1.2, pos: [0, 6.462, -1.207], look: [0, 0, -2], tan: 0.6, shift: [-0.045, 0.434], night: 0.85, ton: 0.65, perde: 1, arma: 0.935 },
        { t: 12, pos: [0, 5.832, -1.284], arma: 1.035 }
      ],
      an: { arma: [0.1, 0.9], imza: [0.4, 0.8], cizgi: [0.6, 0.7], motto: [0.75, 0.8], abone: [1.0, 0.8] },
      halka: { at: 0.1, gap: 0.22, dur: 1.2 },
      css: { '--aw': '28vh', '--ty': '62%' }, cssDar: { '--aw': '31.5vw', '--ty': '47%' }
    }
  }
};
