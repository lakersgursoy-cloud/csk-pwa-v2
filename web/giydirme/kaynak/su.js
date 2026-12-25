/* ÇSK · "Su" giydirmesi. Sayfanın içeriğine dokunmaz: yalnızca <html>'e sınıf, öğelere data-su işareti ve sayfanın başına
   süs sahnesi ekler. __cskSu.kapat() hepsini geri alır. */
(function () {
  'use strict';
  if (window.__cskSu) return;
  var H = document.documentElement, SHOTS = /*SHOTS*/{}, FONT = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap';
  function yol() { try { return decodeURIComponent(location.pathname).toLowerCase().replace(/\/+$/, '') || '/'; } catch (e) { return location.pathname; } }
  // sayfa → pencere (Tema C'deki kadrajlar)
  var ESLE = [[/hikayemiz/, 'ufuk'], [/hosdere/, 'uzak-uc'], [/sogutozu/, 'kusbakisi'], [/oran-/, 'selale'], [/cukurambar-yuzme/, 'gok'], [/gelişim|geli%/, 'altin'], [/minik|5-yas|kids|korkan/, 'sig'], [/masters/, 'alacakaranlik'], [/takım|takimi|sporcu|yaris/, 'gece-kulvar'], [/özel|birebir-yuzme/, 'tek-kulvar'], [/yeti/, 'capraz'], [/birebir-ders/, 'kulvar'], [/lab|tempo|\/post\//, 'dalis'], [/blog/, 'ufuk'], [/about/, 'katedral'], [/linkler/, 'dalis'], [/yer-ay|bulucu|booking/, 'portal'], [/pricing|plans/, 'kulvar']];
  // insanın hemen iş yapmaya geldiği sayfalar (randevu, fiyat, araçlar): açılış kısa, içerik ilk ekranda
  var KISA = /yer-ay|bulucu|booking|pricing|plans|tempo|lab-/;
  function kadraj() { var y = yol(); for (var i = 0; i < ESLE.length; i++) if (ESLE[i][0].test(y)) return SHOTS[ESLE[i][1]] || SHOTS['bos-gok']; return SHOTS['bos-gok']; }
  function renk(s) { var m = /^rgba?\(([^)]+)\)/.exec(s), v, k = 255; if (m) v = m[1].split(/[ ,/]+/).map(parseFloat); else { m = /^color\(srgb ([^)]+)\)/.exec(s); if (!m) return null; v = m[1].split(/[ /]+/).map(parseFloat); k = 1; } var a = v.length > 3 ? v[3] : 1; v = [v[0] / k, v[1] / k, v[2] / k]; var l = v.map(function (x) { return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return { a: a, L: 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2], S: Math.max(v[0], v[1], v[2]) - Math.min(v[0], v[1], v[2]) }; }
  var ATLA = '.csk-su-pencere, .csk-su-pencere *, #cs-cover, #cs-cover *:not(a), svg, svg *, iframe, img, picture, wow-image, video, canvas, script, style, noscript, template, input, textarea, select, option, #csk-contact-pair, #csk-contact-pair *, .csk-toplinks a';
  var bekleyen = new Set(), sira = 0, vw = 0, kapali = false, gozcu = [];
  function dugmeMi(e, r) { return r.height <= 96 && r.height >= 24 && (/^(BUTTON)$/.test(e.tagName) || e.getAttribute('role') === 'button' || (e.tagName === 'A' && r.width < 520)); }
  // Önce hepsi OKUNUR (karar haritası), sonra topluca YAZILIR: okuma ile yazma iç içe olursa tarayıcı stili her öğede yeniden hesaplar.
  var karar = null; // Map: öğe → data-su değeri
  function isaret(e) { return karar.get(e) || e.getAttribute('data-su') || ''; }
  function ustte(e, re) { for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) if (re.test(isaret(p))) return p; return null; }
  function isaretle(e) {
    if (e.hasAttribute('data-su') || e.matches(ATLA)) return;
    var c = getComputedStyle(e), bg = renk(c.backgroundColor), gi = c.backgroundImage, g = gi !== 'none' && /gradient/.test(gi) && !/url\(/.test(gi), dolu = (bg && bg.a > 0.06) || g;
    var kenar = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' && (renk(c.borderTopColor) || { a: 0 }).a > 0.05;
    if (!dolu && !kenar) return;
    if (g && /text/.test(c.webkitBackgroundClip || c.backgroundClip)) return; // renk geçişli yazı
    var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    if (ustte(e, /^(ana|ikincil)$/)) return void (dolu && karar.set(e, r.height <= 6 ? 'cubuk' : 'bos')); // düğmenin içi: ince çubuk (menü simgesi) yazı renginde, gerisi saydam
    if (e.tagName === 'A' && e.closest('.hamburger-menu nav')) return void karar.set(e, 'bos'); // telefon menüsündeki satır düğme değildir
    if (dugmeMi(e, r)) {
      if (dolu && (g || bg.L < 0.72 || bg.S > 0.16) && (!e.closest('header') || e.closest('#cs-cover'))) karar.set(e, 'ana'); else if (r.width > 36) karar.set(e, 'ikincil');
      return;
    }
    if (r.width >= 10 && r.width <= 30 && Math.abs(r.width - r.height) < 4 && kenar && !/\S/.test(e.textContent)) return void karar.set(e, 'kutucuk'); // onay kutusu
    if (!dolu) { cerceve.push(e); return; }
    if (/^(TD|TH|TR|TABLE|TBODY|THEAD)$/.test(e.tagName)) return void karar.set(e, 'tablo');
    if (r.height <= 6 || r.width <= 6) return void karar.set(e, 'cizgi');
    // açılır pencere ve telefon menüsü: altındaki sayfa görünmesin diye en dıştaki dolu kutu saydam yapılmaz
    if (r.width > 200 && r.height > 120 && e.closest('[role="dialog"],[aria-modal="true"]') && !ustte(e, /^panel$/)) return void karar.set(e, 'panel');
    // ekranı kaplayan sabit katman (giriş penceresinin zemini, açılır pencerenin tülü): sayfa zemini değildir. Açık renk ve dolu ise koyu dolu kalır, tül ise olduğu gibi
    if (r.width >= vw * 0.9 && r.height >= innerHeight * 0.6 && sabitMi(e)) return void karar.set(e, bg && bg.a > 0.85 && bg.L > 0.35 ? 'panel' : 'tul');
    if (r.width >= vw * 0.94 && !(vw < 760 && parseFloat(c.borderTopLeftRadius) > 6)) return void karar.set(e, 'zemin');
    if (r.height > 1200 && r.width > vw * 0.55) return void karar.set(e, 'zemin'); // sayfa boyu kap: kart değil, zemin
    if (e.querySelector('img') && !/\S/.test(e.textContent)) return; // görselin üstündeki tül / görsel kutusunun zemini
    if (r.height <= 46 && r.width < 420 && /\S/.test(e.textContent)) return void karar.set(e, e.closest('header') ? 'bos' : 'rozet');
    if (r.width * r.height < 900) return;
    if (!/\S/.test(e.textContent) && !e.closest('[data-testid="internal-container-background-layer"]') && r.width < 420 && !e.querySelector('a,button,input')) return; // yazısız küçük çizim (grafik çubuğu, süs): kendi rengi kalır
    karar.set(e, !ustte(e, /^(kart|ic)$/) && !arkaKartMi(e) ? 'kart' : hucreMi(e, r, c) ? 'hucre' : 'ic');
  }
  function sabitMi(e) { for (var p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true; return false; }
  // kutulardan kurulmuş tablo: aynı kapta yan yana duran en az altı köşeli kutu. Hücrenin kendi köşesi ve çizgisi olmaz
  function hucreMi(e, r, c) { if (r.height > 170 || parseFloat(c.borderTopLeftRadius) > 1) return false; var k = e.closest('[data-testid="internal-container-root"]'), dis = k && k.parentElement && k.parentElement.parentElement; return !!dis && dis.getAttribute('data-testid') === 'internal-container-root' && dis.children.length >= 7; }
  // Wix'te kartın zemini, içeriğin kardeşi olan ayrı bir katmandır; iç içe kutuda ikinci zemin "ic" olsun
  function arkaKartMi(e) { var k = e.closest('[data-testid="internal-container-background-layer"]'); if (!k) return false; for (var p = k.parentElement && k.parentElement.parentElement; p && p.tagName !== 'MAIN'; p = p.parentElement) for (var q = p.firstElementChild; q; q = q.nextElementSibling) if (q.getAttribute('data-testid') === 'internal-container-background-layer' && q !== k && q.firstElementChild && isaret(q.firstElementChild) === 'kart') return true; return false; }
  var sureler = []; var cerceve, dolgu, cizim, resimler, buyuk;
  function sekil(e) { var c = getComputedStyle(e), f = renk(c.fill), s = renk(c.stroke); if (f && f.S > 0.5 && f.L > 0.1 && e.closest('[role="dialog"]')) return; /* giriş penceresindeki Google ve Facebook simgesi kendi renginde kalır */ if (f && f.a > 0.1 && f.L < 0.3) dolgu.push(e); if (s && s.a > 0.1 && s.L < 0.3) cizim.push(e); }
  function resim(e) { if (e.closest('[data-su-resim],header,footer,.csk-su-pencere')) return; var r = e.getBoundingClientRect(); if (r.width < 120 || r.height < 90) return; var sol = r.left <= 8, sag = r.right >= vw - 8; if (sol && sag) return;
    // karta sığan tam genişlik görsel kartla birlikte kesilir, kendi köşesi olmaz
    for (var p = e.parentElement; p && p.tagName !== 'SECTION'; p = p.parentElement) { var q = p.firstElementChild; if (p.getAttribute('data-testid') === 'internal-container-root' && q && q.firstElementChild && isaret(q.firstElementChild) === 'kart' && r.width >= p.getBoundingClientRect().width * 0.96) return; if (isaret(p) === 'kart' && r.width >= p.getBoundingClientRect().width * 0.94) return; }
    var k = e.closest('wow-image'); resimler.push([k ? (k.closest('.builder-root') || k) : e, sag ? 'sag' : sol ? 'sol' : '']); }
  function tara(kok) {
    if (kapali) return;
    var t0 = performance.now(); vw = H.clientWidth; karar = new Map(); cerceve = []; dolgu = []; cizim = []; resimler = []; buyuk = []; var i, a;
    if (kok !== document.body) isaretle(kok);
    a = kok.querySelectorAll('*'); for (i = 0; i < a.length; i++) isaretle(a[i]);
    // yazı alanı: çizgisi ve zemini, yalnızca alanı saran kutuya verilir
    a = kok.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="hidden"]), textarea, select'); for (i = 0; i < a.length; i++) { var k = a[i].parentElement, kr = k && k.getBoundingClientRect(); if (kr && kr.height > 20 && kr.height < 260 && !/\S/.test(k.textContent.replace(a[i].textContent, '')) && k.querySelectorAll('input,textarea,select').length === 1) karar.set(k, 'alan'); }
    a = kok.querySelectorAll('svg path, svg circle, svg rect, svg polygon, svg use'); for (i = 0; i < a.length; i++) if (!a[i].closest('.csk-su-pencere') && !a[i].hasAttribute('data-su-dolgu')) sekil(a[i]);
    a = kok.querySelectorAll('main img'); for (i = 0; i < a.length; i++) resim(a[i]);
    // başlık etiketi olmayan ama başlık boyundaki yazı (düzenleyicide paragraf olarak girilmiş) da başlık yazısıyla yazılır
    a = kok.querySelectorAll('main p, main span, main div, main a, body > section p, body > section div'); for (i = 0; i < a.length; i++) { var e = a[i], y = false; if (e.hasAttribute('data-su-buyuk') || e.closest('h1,h2,h3,h4,h5,[data-su-buyuk],.csk-su-pencere')) continue; for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { y = true; break; } if (y && parseFloat(getComputedStyle(e).fontSize) >= 25) buyuk.push(e); }
    // çizgili kutunun içinde aynı genişlikte kart varsa kutunun kendi çizgisi gereksizdir; kart boyundaki boş kutu yuvarlanır
    cerceve = cerceve.map(function (e) { var r = e.getBoundingClientRect(), v = '', q = e.querySelectorAll('*'); for (var j = 0; j < q.length && j < 60; j++) if (/^(kart|ic)$/.test(isaret(q[j])) && q[j].getBoundingClientRect().width > r.width * 0.94) { v = 'bos'; break; } if (!v && r.width > 140 && r.height > 70 && r.width < vw * 0.9 && parseFloat(getComputedStyle(e).borderLeftWidth) > 0) v = 'kutu'; return [e, v]; });
    karar.forEach(function (v, e) { e.setAttribute('data-su', v); }); buyuk.forEach(function (e) { e.setAttribute('data-su-buyuk', ''); }); if (sureler.length < 60) sureler.push(+(performance.now() - t0).toFixed(1));
    cerceve.forEach(function (x) { x[0].setAttribute('data-su-cerceve', x[1]); }); dolgu.forEach(function (e) { e.setAttribute('data-su-dolgu', ''); }); cizim.forEach(function (e) { e.setAttribute('data-su-cizim', ''); }); resimler.forEach(function (x) { x[0].setAttribute('data-su-resim', x[1]); });
  }
  function kapsayan() { return H.getAttribute('data-csk-site') === 'active'; } // tam ekran çerçeveli sayfa: giysi çerçevenin içinde
  // canlı ana sayfanın açılışı ("Senin kulvarın hangisi?"): kulvarlar güneşe uzanır, başlık solda kalır
  var ACILIS = { id: 'kulvar', kind: 'sky', cam: [0, 1.9, 8.2], look: [0, -3.1, -12], night: 0.16, fov: 0.62, drift: 0.35, shift: [0.34, 0.1], narrow: { cam: [0, 1.7, 7.4], look: [0, -4.4, -12.1], fov: 0.78, shift: [0.1, 0.16] } };
  function kur(id, k, yer) {
    if (document.getElementById(id)) return;
    var n = k.narrow || {}, d = document.createElement('div'); d.id = id; d.setAttribute('data-csk-su', ''); d.setAttribute('aria-hidden', 'true'); d.className = 'csk-su-pencere c-backdrop c-backdrop--' + k.kind + ' c-backdrop--' + k.id;
    var v = { cScene: 'shot', cCam: k.cam, cLook: k.look, cNight: k.night, cFov: k.fov, cDrift: k.drift || 0, cShift: k.shift, cCamN: n.cam, cLookN: n.look, cFovN: n.fov, cShiftN: n.shift, cCrest: '0' }; for (var x in v) if (v[x] !== undefined) d.dataset[x] = String(v[x]);
    d.innerHTML = '<div class="c-backdrop__poster"></div><canvas class="c-backdrop__gl"></canvas><div class="c-backdrop__scrim"></div>'; yer.insertBefore(d, yer.firstChild);
    if (window.__cskSuSahne) window.__cskSuSahne();
  }
  function sahne() { if (!document.querySelector('.club-hero')) kur('csk-su-sahne', kadraj(), document.body); } // fotoğraflı açılışı olan sayfada fotoğraf kalır
  function acilis() { var c = document.querySelector('#csk-new-home-v1 > .cs26'); if (c) kur('csk-su-acilis', ACILIS, c); }
  // sayfa yenilenmeden adres değişirse (Wix'in kendi iç geçişleri) sahne yeni sayfanınki olur
  var sonYol = yol();
  function adres() { if (yol() === sonYol) return; sonYol = yol(); var s = document.getElementById('csk-su-sahne'); if (s) s.remove(); H.classList.toggle('csk-su-kisa', !kapsayan() && KISA.test(sonYol)); if (!kapsayan()) sahne(); sonra(); }
  function planla(n) { bekleyen.add(n); if (sira) return; sira = 1; Promise.resolve().then(function () { sira = 0; var b = Array.from(bekleyen); bekleyen.clear(); if (kapsayan()) return acilis(); b.forEach(function (k) { if (k.isConnected) tara(k.nodeType === 1 ? k : k.parentElement || document.body); }); }); }
  // eklenen öğe henüz ölçüsüz ya da stilsiz olabilir (geç gelen listeler): değişiklik durulunca bir kez daha bak
  var z1 = 0, z2 = 0; function hepsi() { if (kapsayan()) acilis(); else tara(document.body); }
  function sonra() { clearTimeout(z1); clearTimeout(z2); z1 = setTimeout(hepsi, 220); z2 = setTimeout(hepsi, 1400); }
  function basla() {
    if (!document.body) return;
    if (!document.getElementById('csk-su-font')) { var l = document.createElement('link'); l.id = 'csk-su-font'; l.rel = 'stylesheet'; l.href = FONT; document.head.appendChild(l); }
    var ac = function () { var e = !kapsayan(); H.classList.toggle('csk-su', e); H.classList.toggle('csk-su-ana', !e); H.classList.toggle('csk-su-kisa', e && KISA.test(yol())); document.body.classList.add('theme-c'); if (e) { sahne(); tara(document.body); } else acilis(); };
    ac(); var go = new MutationObserver(ac); go.observe(H, { attributes: true, attributeFilter: ['data-csk-site'] });
    var mo = new MutationObserver(function (l) { adres(); for (var i = 0; i < l.length; i++) for (var j = 0; j < l[i].addedNodes.length; j++) { var n = l[i].addedNodes[j]; if (n.nodeType === 1 && !n.closest('.csk-su-pencere')) { planla(n); sonra(); } } }); mo.observe(document.body, { childList: true, subtree: true }); gozcu = [go, mo];
    // stiller ve görseller geç gelir: birkaç kez yeniden bak
    [300, 900, 1800, 3500, 6000].forEach(function (t) { setTimeout(function () { if (!kapsayan()) tara(document.body); }, t); }); window.addEventListener('load', function () { if (!kapsayan()) tara(document.body); });
  }
  window.__cskSu = { sureler: sureler, tara: function () { tara(document.body); }, kapat: function () {
    kapali = true; gozcu.forEach(function (g) { g.disconnect(); }); ['csk-su', 'csk-su-ana', 'csk-su-kisa', 'c-gl'].forEach(function (s) { H.classList.remove(s); }); document.body.classList.remove('theme-c');
    [].forEach.call(document.querySelectorAll('.csk-su-pencere'), function (s) { s.remove(); });
    ['', '-cerceve', '-dolgu', '-cizim', '-resim', '-buyuk'].forEach(function (a) { a = 'data-su' + a; [].forEach.call(document.querySelectorAll('[' + a + ']'), function (e) { e.removeAttribute(a); }); });
  } };
  basla();
})();
