/* Tema C · ana sayfa yolculuğu (c-scene.js çekirdeğinin sürücüsü). Kaydırma kamerayı gökten kulvara, portaldan
   derindeki ışık katedraline taşır; metin bölümleri, derinlik göstergesi ve "kaydır" ipucu aynı ilerlemeyi izler.
   Metinler WebGL olmadan da kaydırmayı izler (arkada CSS posteri kalır). Hareket azaltılmışsa ilerleme 0'da kalır:
   yalnızca giriş görünür (30-home.css bu durumda ve WebGL yokken yolculuğu tek ekrana indirir).
   Beklenen yapı (pages/home.mjs): #c-track > #c-stage > canvas#c-gl, [data-ch] × 3 (giriş, motto, derin), #c-gauge
   (--p: 0…1), .c-hint. Bölümlere satır içi opacity/transform ve silikken "is-off" sınıfı yazılır.
   Bu yapı yoksa (başka bir sayfa) betik hiçbir şey yapmaz. */
(function () {
  'use strict';
  var track = document.getElementById('c-track');
  var stage = document.getElementById('c-stage');
  if (!track || !stage) return;
  var canvas = document.getElementById('c-gl');
  var chapters = [].slice.call(stage.querySelectorAll('[data-ch]'));
  var gauge = document.getElementById('c-gauge');
  var hint = stage.querySelector('.c-hint');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var S = null;

  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- kaydırma → ilerleme (0…1) → metin bölümleri; WebGL olmadan da çalışır ---------- */
  var RANGES = [[-1, -0.5, 0.1, 0.2], [0.26, 0.34, 0.5, 0.6], [0.8, 0.9, 1.5, 2]]; // belirme başı/sonu, silinme başı/sonu
  var sTarget = 0, sCam = -1, sText = -1, chOp = [1, 0, 0];
  function progress() {
    if (rm.matches) return 0;
    // sahne (yapışkan) kulvarının içinde ne kadar yol aldı
    var t = track.getBoundingClientRect(), s = stage.getBoundingClientRect(), span = t.height - s.height;
    return span > 1 ? clamp((s.top - t.top) / span, 0, 1) : 0;
  }
  function band(s, r) {
    if (s <= r[0] || s >= r[3]) return 0;
    if (s < r[1]) return (s - r[0]) / (r[1] - r[0]);
    return s > r[2] ? (r[3] - s) / (r[3] - r[2]) : 1;
  }
  function text(s) {
    if (Math.abs(s - sText) < 1e-4) return;
    sText = s;
    chapters.forEach(function (el, i) {
      var r = RANGES[i], o = band(s, r);
      chOp[i] = o;
      el.style.opacity = o.toFixed(3);
      el.style.transform = 'translate3d(0,' + ((1 - o) * (s > (r[1] + r[2]) / 2 ? -24 : 24)).toFixed(1) + 'px,0)';
      el.classList.toggle('is-off', o < 0.15);
    });
    if (gauge) gauge.style.setProperty('--p', s.toFixed(4));
    if (hint) hint.style.opacity = Math.max(0, 1 - s * 14).toFixed(2);
  }
  function onScroll() {
    sTarget = progress();
    if (!S || !S.live) text(sTarget); // sahne çalışırken metin kamerayla birlikte, yumuşatılmış ilerler
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (rm.addEventListener) rm.addEventListener('change', onScroll);
  // klavye: silik bir bölümdeki bağlantıya odaklanınca sayfa o bölümün konumuna döner
  chapters.forEach(function (el, i) {
    el.addEventListener('focusin', function () {
      if (!el.classList.contains('is-off')) return;
      var t = track.getBoundingClientRect();
      window.scrollTo(0, t.top + window.pageYOffset + (i ? t.height - stage.offsetHeight : 0));
    });
  });
  onScroll();

  if (!canvas || !window.CSKScene) return;

  /* ---------- kamera yolu: [konum, bakılan nokta] ---------- */
  var K = [
    [[8.4, 6.4, 18.6], [0, -2, -2]], // bulutların üstü: süzülen havuz
    [[0, 1.35, 10.6], [0, 0.2, -30]], // kulvar hizası: kulvarlar güneşe uzanır
    [[0, 3.9, 0.6], [0, -2.2, -3.4]], // portalın üstü
    [[0, -3.2, -1.9], [0, -9, -24]], // portaldan dalış
    [[0, -10, 16], [0, -6.6, -40]] // geri süzülüş: derindeki ışık katedrali
  ];
  var KT = [0, 0.34, 0.64, 0.79, 1];
  function cr(a, b, c, d, t) {
    var t2 = t * t, t3 = t2 * t;
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
  }
  function path(s, which) {
    var n = K.length - 1, i = 0;
    while (i < n - 1 && s > KT[i + 1]) i++;
    var t = (s - KT[i]) / (KT[i + 1] - KT[i]);
    t = t * t * (3 - 2 * t) * 0.5 + t * 0.5;
    var a = K[Math.max(0, i - 1)][which], b = K[i][which], c = K[i + 1][which], d = K[Math.min(n, i + 2)][which];
    return [cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t)];
  }
  function camera(s) {
    var a = S.aspect, tall = a < 0.85, t = S.time, pos = path(s, 0), look = path(s, 1), w;
    var early = 1 - Math.min(1, s / 0.3);
    // dar ekran: kulvar hizasında havuzun yakın kenarına yaklaş; alt kenarı şelale değil su doldursun
    if (tall) {
      w = smooth(0, 1, 1 - Math.abs(s - KT[1]) / 0.2);
      pos = [pos[0], pos[1] + 0.25 * w, pos[2] - 2.6 * w];
    }
    // derinde kamera nefte ağır ağır süzülmeyi sürdürür
    w = smooth(0.85, 1, s);
    if (w > 0) {
      pos = [pos[0] + Math.sin(t * 0.09) * 0.9 * w, pos[1] + Math.sin(t * 0.13) * 0.35 * w, pos[2] - (0.5 - 0.5 * Math.cos(t * 0.05)) * 3 * w];
      look = [look[0] + Math.sin(t * 0.07 + 1) * 1.6 * w, look[1], look[2]];
    }
    if (tall) {
      w = 1 + 0.18 * early;
      pos = [look[0] + (pos[0] - look[0]) * w, look[1] + (pos[1] - look[1]) * w, look[2] + (pos[2] - look[2]) * w];
    }
    S.pos = pos;
    S.look = look;
    S.tan = tall ? clamp(0.36 / a, 0.62, 0.9) : 0.52;
    // girişte havuz metne yer açar: geniş ekranda sağa, dar ekranda aşağı kayar
    S.shift = tall ? [0, -0.3 * early] : a > 1.2 ? [0.5 * early, -0.06 * early] : [0, -0.2 * early];
    S.dip = s > 0.6 ? Math.exp(-pos[1] * pos[1] * 6) : 0;
    // "4. boyut": gök ağır ağır gün batımından ilk yıldızlara döner, geri gelir (~2 dk)
    S.night = 0.5 - 0.5 * Math.cos((t - 14) * 2 * Math.PI / 130);
  }

  var dpr = Math.min(window.devicePixelRatio || 1, 1.5), small = Math.min(window.innerWidth, window.innerHeight) < 600;
  S = window.CSKScene.create(canvas, {
    scale: dpr * (small ? 0.6 : 0.72), minScale: 0.35, maxScale: dpr, quality: small ? 0 : 1,
    crest: true, parallax: 0.035, power: 'high-performance',
    onFrame: function (dt) {
      // ilk karede ve sabit ölçekte (deneme) kamera doğrudan yerine oturur
      sCam = sCam < 0 || S.fixed || !S.live ? sTarget : sCam + (sTarget - sCam) * Math.min(1, dt * 4.5);
      text(sCam);
      camera(sCam);
    }
  });
  if (!S) return;
  // su küreleri görünen metnin, üst bandın ve göstergenin üstüne binmez
  S.keepClear('.c-ch--intro .c-eyebrow, .c-ch--intro .c-title, .c-ch--intro .c-lead, .c-ch--intro .c-btns, .c-ch--intro .c-skip', function () { return chOp[0]; });
  S.keepClear('.c-ch--motto .c-motto', function () { return chOp[1]; });
  S.keepClear('.c-ch--deep .c-promise, .c-ch--deep .c-places', function () { return chOp[2]; });
  S.keepClear('.site-header .brand, .site-nav, .site-header__actions, .c-gauge');
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    S.par.tx = clamp(e.gamma / 25, -1, 1);
    S.par.ty = clamp(((e.beta || 45) - 45) / 25, -1, 1);
  }, { passive: true });
})();
