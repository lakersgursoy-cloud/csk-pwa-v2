/* Kanal kartları (açılış ve kapanış): canlı havuz sahnesinin üstünde arma ve imza.
   Sahne sitenin kendi motorudur (/assets/c-scene.js); burada yalnızca kamera ve yazıların zaman çizelgesi yürütülür.
   Kavramlar (kamera yolu, yerleşim, süreler) kanal-kavramlar.js içindedir: window.CSKKartlar[ad][acilis | kapanis].

   Adres parametreleri
     k=a        kavram (kanal-kavramlar.js'teki ad)
     t=1.6      zaman çizelgesini bu saniyede dondurur (tek kare denemeleri; kare.js bunu __kart.seek ile yapar)
     alt=…      imzanın altına isteğe bağlı kısa satır (ör. dizinin adı); yoksa satır çizilmez
     yazi=0     arma ve yazılar gizlenir: yalnızca sahne (yazı ve grafik ekranlarının arkası için)
     scale, q, akis   sahne motorunun kendi parametreleri (kayıtta: scale=1.5&q=1&akis=1)

   Zaman: çizelge, sahnenin döngüsü çalışmaya başladığı ilk karede 0'dan başlar. Motor önce ekranın kare aralığını ölçtüğü
   için bu, ilk çizimden 10 kadar kare sonradır; kayıt bu yüzden __kart.started olana dek bekler, sonra __kart.arm() ile
   çizelgeyi yeniden kurar: sonraki kare tam t = 0'dır. Sahnenin kendi saati de t = 0'da hep aynı değere alınır; suyun ve
   ışığın hareketi her kayıtta aynıdır. Yazıların hareketi CSS animasyonu değil, her karede yazılan --p değişkenidir
   (0 → 1); bu yüzden kare kare kayıtta da, tek kare denemesinde de aynı sonucu verir.
   WebGL yoksa kart yine oynar: sahnenin yerinde marka yeşili zemin kalır, arma ve yazılar aynı çizelgeyle gelir.
   Cihazda hareket azaltılmışsa kart oynamaz, son hâliyle durur. */
(function () {
  'use strict';
  var doc = document.documentElement, body = document.body, Q = new URLSearchParams(location.search);
  var kind = body.dataset.kart === 'kapanis' ? 'kapanis' : 'acilis';
  var all = window.CSKKartlar || {}, name = Object.keys(all).indexOf(Q.get('k')) >= 0 ? Q.get('k') : Object.keys(all)[0];
  var def = (all[name] || {})[kind] || {};
  var canvas = document.getElementById('sahne');
  var freeze = Q.has('t') ? parseFloat(Q.get('t')) || 0 : null;
  // cihazda "hareketi azalt" açıksa sahne tek kare çizer, döngü kurulmaz: kart oynamaz, doğrudan son hâliyle durur
  if (freeze == null && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) freeze = def.sure || 3;
  var T = freeze || 0, started = false, S = null, frames = 0;

  body.classList.add('k-' + name);
  if (Q.get('k') && Q.get('k') !== name) console.error('Kanal kartı: "' + Q.get('k') + '" adlı kavram yok, "' + name + '" gösteriliyor.');
  if (Q.get('yazi') === '0') body.classList.add('yazisiz');
  var altEl = document.querySelector('.alt'), altTxt = (Q.get('alt') || '').slice(0, 40);
  if (altEl && altTxt) { altEl.textContent = altTxt; altEl.hidden = false; }

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function out(p) { p = clamp(p, 0, 1); return 1 - Math.pow(1 - p, 3); } // yumuşak varış

  /* tekdüze kübik (Fritsch–Carlson): anahtarlar arasında taşma yapmadan, hız kesilmeden geçer; uçlarda durur */
  function curve(xs, ys) {
    var n = xs.length, h = [], d = [], m = [], i;
    if (n === 1) return function () { return ys[0]; };
    for (i = 0; i < n; i++) m[i] = 0;
    for (i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
    for (i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] > 0) { var w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
    }
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      var j = 0;
      while (x > xs[j + 1]) j++;
      var t = (x - xs[j]) / h[j], t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[j] + (t3 - 2 * t2 + t) * h[j] * m[j] + (-2 * t3 + 3 * t2) * ys[j + 1] + (t3 - t2) * h[j] * m[j + 1];
    };
  }
  /* anahtar listesi → zamanın işlevi. Alan bir anahtarda yoksa bir önceki değer sürer; sayı ya da [x, y, z] olabilir */
  function track(keys, field, fallback) {
    var ts = [], vals = [], last = fallback, i, k;
    for (i = 0; i < keys.length; i++) { last = keys[i][field] != null ? keys[i][field] : last; ts.push(keys[i].t); vals.push(last); }
    if (!ts.length) return function () { return fallback; };
    if (typeof vals[0] === 'number') return curve(ts, vals);
    var fs = [];
    for (k = 0; k < vals[0].length; k++) fs.push(curve(ts, vals.map(function (v) { return v[k]; })));
    return function (x) { return fs.map(function (f) { return f(x); }); };
  }

  /* ---------- yazıların çizelgesi: ad → [başlangıç sn, süre sn] ---------- */
  var AN = { arma: [0.15, 1.0], imza: [0.5, 0.9], cizgi: [0.75, 0.8], alt: [0.95, 0.9], motto: [0.9, 0.9], abone: [1.25, 0.9] };
  var RING = { n: 2, at: 0.15, gap: 0.3, dur: 1.6 };
  var k0;
  for (k0 in def.an || {}) AN[k0] = def.an[k0];
  for (k0 in def.halka || {}) RING[k0] = def.halka[k0];
  var els = [].slice.call(document.querySelectorAll('[data-an]'));
  var rings = [].slice.call(document.querySelectorAll('.halka i'));
  var tonEl = document.querySelector('.ton'), perdeEl = document.querySelector('.perde');

  function overlay(t) {
    els.forEach(function (el) {
      var a = AN[el.dataset.an] || [0, 0.01];
      el.style.setProperty('--p', out((t - a[0]) / a[1]).toFixed(4));
    });
    rings.forEach(function (el, i) {
      var p = i < RING.n ? clamp((t - RING.at - i * RING.gap) / RING.dur, 0, 1) : 0, e = out(p);
      el.style.setProperty('--s', (0.55 + 2.55 * e).toFixed(4));
      el.style.setProperty('--o', (p <= 0 || p >= 1 ? 0 : 0.55 * smooth(0, 0.14, p) * (1 - smooth(0.14, 1, p))).toFixed(4));
    });
    if (tonEl) tonEl.style.opacity = tonF(t).toFixed(3);
    if (perdeEl) perdeEl.style.opacity = perdeF(t).toFixed(3);
    doc.dataset.t = t.toFixed(3);
  }

  /* ---------- yerleşim: kavramın geniş (yatay) ve dar (dikey) CSS değişkenleri ---------- */
  var wide = window.innerWidth >= window.innerHeight;
  var css = (wide ? def.css : def.cssDar || def.css) || {};
  for (k0 in css) doc.style.setProperty(k0, css[k0]);
  var keys = (wide ? def.cam : def.camDar || def.cam) || [{ t: 0, pos: [0, -10, 16], look: [0, -6.6, -40] }];
  var posF = track(keys, 'pos', [0, -10, 16]), lookF = track(keys, 'look', [0, -6.6, -40]);
  var tanF = track(keys, 'tan', 0.52), shiftF = track(keys, 'shift', [0, 0]), nightF = track(keys, 'night', 0.3);
  var tonF = track(keys, 'ton', def.ton != null ? def.ton : 0), perdeF = track(keys, 'perde', def.perde != null ? def.perde : 1);
  var kF = track(keys, 'arma', 1); // armanın ölçek çarpanı (1 = --aw)
  var drift = def.drift != null ? def.drift : 0.4;
  var clock0 = def.zaman != null ? def.zaman : 14; // sahnenin kendi saati (sn), kartın t = 0 anında
  var anchor = (wide ? def.capa : def.capaDar || def.capa) || null; // dünya noktası: arma ekranda bu noktanın üstünde durur

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  /* dünya noktası → ekran (CSS pikseli). Sahnenin izdüşümüyle aynıdır: ışın = r·x·tan + u·y·tan + f, merkez shift kadar kayar */
  function project(P) {
    var f = norm(sub(S.look, S.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub(P, S.pos), z = dot(d, f);
    if (z < 0.05) return null;
    var H = window.innerHeight;
    return [window.innerWidth / 2 + (dot(d, r) / (z * S.tan) + S.shift[0]) * H / 2, H / 2 - (dot(d, u) / (z * S.tan) + S.shift[1]) * H / 2];
  }

  var kay = [0, 0]; // kayıtta ara karelerin piksel içi kaydırması (CSS pikseli), ortala.js yazar
  function camera(t) {
    var p = posF(t), l = lookF(t), w = S.time - clock0;
    // çok yavaş süzülme: kamera hiçbir karede tam durmaz (kapanış uzatılınca da sahne canlı kalır)
    var y = p[1] + Math.sin(w * 0.13) * 0.3 * drift;
    if (y * p[1] < 0.25 * p[1] * p[1]) y = p[1] * 0.5; // süzülme kamerayı su yüzeyinin öbür yanına geçirmez
    S.pos = [p[0] + Math.sin(w * 0.09) * 0.9 * drift, y, p[2] + Math.sin(w * 0.05) * 1.2 * drift];
    S.look = [l[0] + Math.sin(w * 0.07) * 0.8 * drift, l[1], l[2]];
    S.tan = tanF(t);
    S.shift = shiftF(t);
    if (kay[0] || kay[1]) S.shift = [S.shift[0] + 2 * kay[0] / window.innerHeight, S.shift[1] + 2 * kay[1] / window.innerHeight];
    S.night = nightF(t);
    S.dip = def.dip ? Math.exp(-S.pos[1] * S.pos[1] * 6) : 0; // su yüzeyinden geçerken parlama
    doc.style.setProperty('--ak', kF(t).toFixed(4));
    if (anchor) {
      var q = project(anchor);
      if (q) {
        doc.style.setProperty('--cx', q[0].toFixed(2) + 'px'); doc.style.setProperty('--cy', q[1].toFixed(2) + 'px');
        // arma ve halkalar left/top ile değil dönüşümle taşınır: tarayıcı left/top'u tam piksele yuvarlar, ağır kamera hareketi titrer
        doc.style.setProperty('--ax', q[0].toFixed(3) + 'px'); doc.style.setProperty('--ay', q[1].toFixed(3) + 'px');
        doc.style.setProperty('--x0', '0px'); doc.style.setProperty('--y0', '0px');
      }
    }
  }

  /* h saniyede ekrandaki en hızlı noktanın aldığı yol (CSS pikseli). Kayıt, hareket bulanıklığının ara kare sayısını buradan
     seçer. Noktalar: havuzun yüzeyi, portalın halkası ve kemerler (ölçüler c-scene.js'teki dünyanındır) */
  var izler = null;
  function yol(t, h) {
    var i, j, k, en = 0, W = window.innerWidth, H = window.innerHeight;
    if (!izler) {
      izler = [];
      for (i = 0; i < 24; i++) izler.push([1.15 * Math.cos(i * Math.PI / 12), 0, -2 + 1.15 * Math.sin(i * Math.PI / 12)]);
      for (i = -3; i <= 3; i++) for (j = -15; j <= 15; j++) izler.push([i, 0, j * 0.5]); // sık: kameraya en yakın su da izlensin
      for (k = 0; k < 9; k++) [[0, -2.2], [6, -6.5], [-6, -6.5], [8.5, -14], [-8.5, -14], [8.5, -18], [-8.5, -18]].forEach(function (p) { izler.push([p[0], p[1], 10 - k * 10]); });
    }
    function icinde(p) { return p && p[0] > -0.1 * W && p[0] < 1.1 * W && p[1] > -0.1 * H && p[1] < 1.1 * H; }
    camera(t - h / 2);
    var once = izler.map(project);
    camera(t + h / 2);
    izler.forEach(function (P, n) {
      var a = once[n], b = project(P);
      if (a && b && (icinde(a) || icinde(b))) en = Math.max(en, Math.hypot(a[0] - b[0], a[1] - b[1]));
    });
    camera(T);
    return en;
  }

  /* bir kare: dt saniye ilerle, kamerayı ve yazıları yaz */
  function advance(dt) {
    if (freeze != null) { T = freeze; S.time = clock0 + T; } // tek kare, klibin o saniyesindeki karesiyle aynıdır (su dahil)
    else if (!started) { started = true; T = 0; S.time = clock0; }
    else T += dt;
    camera(T);
    overlay(T);
  }
  /* sahnesiz oynatma: WebGL yoksa, gölgelendirici derlenemezse ya da bağlam yolda kaybolursa çizelgeyi bu döngü yürütür */
  function plain(now) {
    if (!scene || lost || doc.classList.contains('c-nogl')) {
      doc.classList.add('k-sahnesiz');
      var dt = plain.last == null ? 0 : Math.min(0.1, (now - plain.last) / 1000);
      plain.last = now;
      S.time += dt;
      advance(dt);
    } else plain.last = null;
    window.requestAnimationFrame(plain);
  }
  var lost = false;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', function () { lost = true; });
    canvas.addEventListener('webglcontextrestored', function () { lost = false; doc.classList.remove('k-sahnesiz'); });
  }

  var scene = canvas && window.CSKScene ? window.CSKScene.create(canvas, {
    scale: 1.5, quality: 1, crest: false, parallax: 0, ripple: 0.5,
    onFrame: function (dt) {
      frames++;
      if (freeze == null && !started && !(S && S.live)) { camera(0); overlay(0); return; } // döngü henüz başlamadı: ilk kare bekler
      advance(dt);
    }
  }) : null;
  S = scene || { pos: [0, -10, 16], look: [0, -6.6, -40], tan: 0.52, shift: [0, 0], night: 0, dip: 0, time: clock0, redraw: function () {} };
  if (scene) scene.keepClear('body'); // su küreleri kartta görünmez: bütün ekran "uzak dur" bölgesidir
  camera(T);
  overlay(T);
  window.requestAnimationFrame(plain);
  window.__kart = {
    name: name, kind: kind, dur: def.sure || 3,
    get t() { return T; },
    get frames() { return frames; }, // çizilen kare sayısı (kare.js yeni durumun çizildiğini buradan anlar)
    get started() { return started; },
    yol: yol,
    get kay() { return kay; },
    set kay(v) { kay = v; },
    arm: function () { freeze = null; started = false; }, // kayıt: bir sonraki kare tam t = 0 olur
    seek: function (t) { freeze = t; T = t; camera(T); overlay(T); S.redraw(); } // tek kare denemesi
  };
})();
