/* Tema C · ana sayfa yolculuğu (c-scene.js çekirdeğinin sürücüsü). Kaydırma kamerayı gökten kulvara, portaldan
   derindeki ışık katedraline taşır; metin bölümleri, derinlik göstergesi ve "kaydır" ipucu aynı ilerlemeyi izler.
   Uçuş bu betikle başlar: raya "is-live" yazılır, ray ancak o zaman uzar (JS'siz tarayıcıda tek ekranlık poster kalır).
   Hareket azaltılmışsa is-live yazılmaz ve ilerleme 0'da kalır; WebGL yoksa 30-home.css yolculuğu yine tek ekrana
   indirir (arkada CSS posteri).
   Beklenen yapı (pages/home.mjs): #c-track > #c-stage > .c-poster, canvas#c-gl, [data-ch] × 3 (giriş, motto, derin),
   #c-gauge, .c-hint. Bölümlere satır içi opacity/transform ve silikken "is-off" sınıfı, #c-gauge'a --p (0…1) yazılır.
   İlk kare: dik ve kareye yakın ekranda (en/boy ≤ 6/5; 30-home.css'teki "dizili düzen") havuz, düğmelerin altı ile
   alttaki satırın arasında kalan boşluğa oturtulur (kamera uzaklığı + görüntü kayması); aynı değerler postere de
   yazılır ki tuval gelince görüntü yerinden oynamasın.
   Bu yapı yoksa (başka bir sayfa) betik hiçbir şey yapmaz. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var track = document.getElementById('c-track');
  var stage = document.getElementById('c-stage');
  if (!track || !stage) return;
  var canvas = document.getElementById('c-gl');
  var chapters = [].slice.call(stage.querySelectorAll('[data-ch]'));
  var gauge = document.getElementById('c-gauge');
  var hint = stage.querySelector('.c-hint');
  var poster = stage.querySelector('.c-poster');
  var intro = chapters[0], btns = intro && intro.querySelector('.c-btns'), skip = intro && intro.querySelector('.c-skip');
  var promise = stage.querySelector('.c-promise');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stacked = window.matchMedia('(max-aspect-ratio: 6/5)');
  var S = null;

  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ---------- kaydırma → ilerleme (0…1) → metin bölümleri; WebGL olmadan da çalışır ---------- */
  var RANGES = [[-1, 0.1], [0.35, 0.5], [0.88, 2]]; // bölümün göründüğü ilerleme aralığı: başı, sonu
  var sTarget = 0, sCam = -1, sText = -1, chOp = [1, 0, 0], settling = false;
  // uçuş betikle başlar: ray ancak şimdi uzar (30-home.css: is-live). Hareket azaltılmışsa tek ekran kalır.
  function arm() { track.classList.toggle('is-live', !rm.matches); }
  arm();
  function progress() {
    if (rm.matches) return 0;
    // sahne (yapışkan) kulvarının içinde ne kadar yol aldı
    var t = track.getBoundingClientRect(), s = stage.getBoundingClientRect(), span = t.height - s.height;
    return span > 1 ? clamp((s.top - t.top) / span, 0, 1) : 0;
  }
  // Yarı saydam yazı sahnenin üstünde okunmaz (ölçüm: opaklık 0,5–0,8 arasında karşıtlık 3:1'in altında kalır). Bu
  // yüzden yazı kaydırmayla birlikte soluklaşmaz: bölüm aralığına girince kısa sürede (~0,4 sn) kendisi belirir,
  // aralıktan çıkınca aynı hızla söner. Duran ekranda yazı ya tamdır ya da hiç yoktur; silik bir iz kalmaz.
  // dt yoksa (sahne çalışmıyor ya da sabit ölçek) değer doğrudan yazılır.
  // Hızlı geçişte (savurma, atlama, "Sahneyi geç") okunamayacak yazı yanıp sönmesin diye üç koşul daha vardır:
  // 1) bölüm, yalnızca kaydırmanın kendisi de aralıktaysa belirir (geçip giden kamera yetmez). Görünen bölüm için
  //    0,02 pay vardır (kamera kaydırmanın gerisinden gelir; yazı ondan önce sönmesin); görünmeyen bölüm için pay
  //    yoktur, yoksa aralığın hemen dışında duran sayfada yazı bir yanıp söner.
  // 2) bölüm, kamera kaydırmaya yetişmek üzereyken (fark < 0,06) belirmeye başlar: aralıktan hızla geçen savurmada
  //    kamera geride kalır, yazı hiç başlamaz. Belirmeye başlamış bölüm bu koşula bakmaz.
  // 3) görünen bölüm sönmeden yenisi başlamaz (iki yazı üst üste binmez).
  function text(s, dt) {
    if (s === sText && !settling) return;
    sText = s;
    settling = false;
    var top = 0;
    for (var k = 1; k < chOp.length; k++) if (chOp[k] > chOp[top]) top = k;
    chapters.forEach(function (el, i) {
      var r = RANGES[i], o = chOp[i];
      var tol = o > 0.5 ? 0.02 : 0;
      var want = s >= r[0] && s <= r[1] && sTarget >= r[0] - tol && sTarget <= r[1] + tol && (o > 0.06 || Math.abs(sTarget - s) < 0.06) ? 1 : 0;
      if (dt && want && i !== top && chOp[top] > 0.06) {
        settling = true; // sıra bekliyor: görünen bölüm sönünce belirecek
        return;
      }
      o = dt && Math.abs(want - o) > 0.01 ? o + (want - o) * Math.min(1, dt * 7) : want;
      if (o !== want) settling = true;
      chOp[i] = o;
      el.style.opacity = o.toFixed(3);
      el.style.transform = 'translate3d(0,' + ((1 - o) * (s > (r[0] + r[1]) / 2 ? -24 : 24)).toFixed(1) + 'px,0)';
      el.classList.toggle('is-off', o < 0.5); // sönük yazı tıklanmaz; odak gelirse sayfa bölüme döner
    });
    if (gauge) gauge.style.setProperty('--p', s.toFixed(4));
    if (hint) hint.style.opacity = Math.max(0, 1 - s * 14).toFixed(2);
  }
  // yolculuk sürerken (ray uzun, sahne yapışık) <html> c-journey alır: bant cam olmaz (10-chrome.css). Sahne yukarı
  // kaymaya başlayınca sınıf kalkar; yoksa söz ve arma camsız bandın altından, marka yazısının içinden geçer.
  function mark() {
    doc.classList.toggle('c-journey', track.classList.contains('is-live') && !doc.classList.contains('c-nogl') && track.getBoundingClientRect().bottom > stage.offsetHeight - 1);
  }
  // kare gelmeyen durumlarda (sahne ekran dışında, bağlam kayıp) yazı da kamera da doğrudan yerine oturur: yarıda kalan
  // belirme/sönme donmasın, sahne geri gelince kamera eski yerinden uçup yazıyı bir an söndürmesin
  function settle() {
    text(sTarget);
    if (S) sCam = sTarget;
  }
  function onScroll() {
    sTarget = progress();
    mark();
    if (!S || !S.live) settle(); // sahne çalışırken metin kamerayla birlikte, yumuşatılmış ilerler
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      if (!en[en.length - 1].isIntersecting) settle();
    }).observe(stage);
  }
  if (canvas) canvas.addEventListener('webglcontextlost', settle);
  // klavye: silik bir bölümdeki bağlantıya odaklanınca sayfa o bölümün konumuna döner
  chapters.forEach(function (el, i) {
    el.addEventListener('focusin', function () {
      if (!el.classList.contains('is-off')) return;
      var t = track.getBoundingClientRect();
      window.scrollTo(0, t.top + window.pageYOffset + (i ? t.height - stage.offsetHeight : 0));
    });
  });
  onScroll();

  /* ---------- kamera yolu: [konum, bakılan nokta] ---------- */
  var K = [
    [[8.4, 6.4, 18.6], [0, -2, -2]], // bulutların üstü: süzülen havuz
    [[0, 1.35, 10.6], [0, 0.2, -30]], // kulvar hizası: kulvarlar güneşe uzanır
    [[0, 3.9, 0.6], [0, -2.2, -3.4]], // portalın üstü
    [[0, -3.2, -1.9], [0, -9, -24]], // portaldan dalış
    [[0, -10, 16], [0, -6.6, -40]] // geri süzülüş: derindeki ışık katedrali
  ];
  var KT = [0, 0.34, 0.64, 0.79, 1];
  function fov(a) { return a < 0.85 ? clamp(0.36 / a, 0.62, 0.9) : 0.52; } // dikey görüş açısının tanjantı

  /* ---------- yerleşime göre çerçeve: ilk karede havuz, son karede arma yazının bıraktığı boşlukta durur ---------- */
  // sığdırılan noktalar: su yüzeyinin dört köşesi ve yakın şelalenin ilk bir buçuk birimi
  var POOL = [[-3, 0, 7.5], [3, 0, 7.5], [-3, 0, -7.5], [3, 0, -7.5], [-3, -1.5, 7.5], [3, -1.5, 7.5]];
  var CREST = [[0, 3.6, -72], [0, -7.6, -72]]; // armanın üst ve alt ucu (c-scene.js: z = -72 düzlemi, merkez y = -2)
  var fit = null; // ilk kare (dizili düzen): { k: kameranın hedefe uzaklık çarpanı, x, y: görüntü kayması }
  var lift = 0; // son kare: görüntünün yukarı kayması (alçak ekranda arma sözün arkasında kalmasın)
  // kameradan [sağ, yukarı] ekran koordinatı veren işlev; birim: yarım sahne yüksekliği, merkez ortada
  function lens(P, L, tan) {
    var f = norm([L[0] - P[0], L[1] - P[1], L[2] - P[2]]), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    return function (p, c) {
      var v = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], z = dot(v, f) * tan;
      return [dot(v, r) / z, dot(v, u) / z];
    };
  }
  function frame0() {
    var W = stage.clientWidth, H = stage.clientHeight, ps = poster && poster.style, tan = fov(W / H || 1), see, i;
    fit = null;
    lift = 0;
    if (!W || !H) return;
    if (promise) {
      see = lens(K[4][0], K[4][1], tan);
      var head = document.querySelector('.site-header'), up = (1 - see(CREST[0], K[4][0])[1]) * H / 2, low = (1 - see(CREST[1], K[4][0])[1]) * H / 2;
      lift = clamp(low + 12 - promise.offsetTop, 0, Math.max(0, up - (head ? head.offsetHeight : 0) - 8)) / (H / 2);
    }
    if (stacked.matches && btns && skip) {
      var o = intro.getBoundingClientRect(), P = K[0][0], L = K[0][1];
      // boşluk: düğmelerin altı … alttaki satırın ("Sahneyi geç"; tek ekran düzeninde yoktur) üstü
      var top = btns.getBoundingClientRect().bottom - o.top + Math.max(14, H * 0.03);
      var row = skip.getBoundingClientRect(), bottom = row.height ? row.top - o.top - 10 : intro.offsetHeight - parseFloat(getComputedStyle(intro).paddingBottom) - 16;
      bottom = Math.max(top + 60, bottom);
      var fw = W * 0.94 / (H / 2), fh = (bottom - top) / (H / 2), k = 1, b;
      see = lens(P, L, tan);
      var box = function (k) {
        var c = lerp3(L, P, k), q = [1e9, -1e9, 1e9, -1e9];
        POOL.forEach(function (p) {
          var xy = see(p, c);
          q = [Math.min(q[0], xy[0]), Math.max(q[1], xy[0]), Math.min(q[2], xy[1]), Math.max(q[3], xy[1])];
        });
        return q;
      };
      for (i = 0; i < 4; i++) {
        b = box(k);
        k = clamp(k * Math.max((b[1] - b[0]) / fw, (b[3] - b[2]) / fh), 0.8, 2.6);
      }
      b = box(k);
      fit = { k: k, x: -(b[0] + b[1]) / 2, y: (H - top - bottom) / H - (b[2] + b[3]) / 2 };
    }
    if (!ps) return;
    // poster aynı kameradan bakar (30-home.css, 4. bölüm)
    if (fit) {
      var c = lerp3(K[0][1], K[0][0], fit.k);
      ps.setProperty('--f', (H / 2 / tan).toFixed(1) + 'px');
      ps.setProperty('--ox', (W / 2 + fit.x * H / 2).toFixed(1) + 'px');
      ps.setProperty('--oy', (H / 2 - fit.y * H / 2).toFixed(1) + 'px');
      ps.setProperty('--cx', c[0].toFixed(3));
      ps.setProperty('--cy', c[1].toFixed(3));
      ps.setProperty('--cz', c[2].toFixed(3));
      ps.setProperty('--ou', 'calc(var(--su) / ' + fit.k.toFixed(3) + ')');
    } else ['--f', '--ox', '--oy', '--cx', '--cy', '--cz', '--ou'].forEach(function (n) { ps.removeProperty(n); });
  }
  function relayout() {
    frame0();
    onScroll();
    if (S && S.redraw) S.redraw();
  }
  window.addEventListener('resize', relayout);
  // kutular gerçekten değişince yeniden ölç: sahne (hareket azaltılmışken resize anında vh'li yükseklikler eskidir)
  // ve ray (WebGL sonradan düşerse tek ekrana iner; c-journey kalkar)
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(relayout);
    ro.observe(stage);
    ro.observe(track);
  }
  if (rm.addEventListener) rm.addEventListener('change', function () { arm(); relayout(); });
  window.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  frame0();

  if (!canvas || !window.CSKScene) return;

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
    var early = 1 - smooth(0, 0.3, s);
    // kulvar hizası. Dar ekran: havuzun yakın kenarına yaklaş; alt kenarı şelale değil su doldursun.
    // Geniş ekran: bakış biraz yukarı kalkar, ufuk iner; motto göğün koyu yerinde, güneşin üstünde kalır.
    if (tall) {
      w = smooth(0, 1, 1 - Math.abs(s - KT[1]) / 0.2);
      pos = [pos[0], pos[1] + 0.25 * w, pos[2] - 2.6 * w];
    } else look = [look[0], look[1] + 1.8 * smooth(0, 1, 1 - Math.abs(s - 0.38) / 0.24), look[2]];
    // derinde kamera nefte ağır ağır süzülmeyi sürdürür
    w = smooth(0.85, 1, s);
    if (w > 0) {
      pos = [pos[0] + Math.sin(t * 0.09) * 0.9 * w, pos[1] + Math.sin(t * 0.13) * 0.35 * w, pos[2] - (0.5 - 0.5 * Math.cos(t * 0.05)) * 3 * w];
      look = [look[0] + Math.sin(t * 0.07 + 1) * 1.6 * w, look[1], look[2]];
    }
    // girişte havuz metne yer açar: dizili düzende ölçülen boşluğa (frame0), geniş ekranda sağa kayar
    if (fit) pos = lerp3(look, pos, 1 + (fit.k - 1) * early);
    S.pos = pos;
    S.look = look;
    S.tan = fov(a);
    S.shift = fit ? [fit.x * early, fit.y * early] : [0.5 * early, -0.06 * early];
    S.shift[1] += lift * smooth(0.8, 1, s);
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
      // kamera hedefe yaklaşır ama kendiliğinden varmaz: son adımda tam yerine oturur (aralığın sınırında duran
      // sayfada bölüm, kamera sınırı geçemediği için sönük kalmasın)
      if (Math.abs(sTarget - sCam) < 1e-4) sCam = sTarget;
      text(sCam, S.live && !S.fixed ? dt : 0);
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
