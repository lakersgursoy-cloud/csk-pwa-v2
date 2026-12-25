/* ÇSK · "Su" giydirmesi. Sayfanın içeriğine dokunmaz: yalnızca <html>'e sınıf, öğelere data-su işareti ve sayfanın başına
   süs sahnesi ekler. __cskSu.kapat() hepsini geri alır. */
(function () {
  'use strict';
  if (window.__cskSu) return;
  var H = document.documentElement, SHOTS = {"kulvar":{"id":"kulvar","kind":"sky","cam":[0,2,7.4],"look":[0,-3.85,-11.73],"night":0,"fov":0.66,"drift":0.25,"narrow":{"cam":[0,1.7,7],"look":[0,-4.15,-12.13],"fov":0.7}},"gok":{"id":"gok","kind":"sky","cam":[11,5.5,22],"look":[0,-3.5,-2],"night":0.15,"fov":0.5,"drift":0.5,"shift":[0.42,0.05],"narrow":{"shift":[0,0.26]}},"gece-kulvar":{"id":"gece-kulvar","kind":"sky","cam":[0,1.6,11],"look":[0,-0.49,-8.89],"night":0.95,"fov":0.5,"drift":0.3,"shift":[-0.3,0.1],"narrow":{"cam":[0,1.5,10.2],"look":[0,-5.01,-8.71],"fov":0.6}},"katedral":{"id":"katedral","kind":"deep","cam":[0,-10,16],"look":[0,-6.6,-40],"night":0.3,"fov":0.52,"drift":0.8},"dalis":{"id":"dalis","kind":"deep","cam":[0,-3.2,-1.9],"look":[0,-9,-24],"night":0.3,"fov":0.6,"drift":0.6,"shift":[0.45,-0.12],"narrow":{"shift":[0,0.06]}},"ufuk":{"id":"ufuk","kind":"sky","cam":[-70,7,30],"look":[-67.62,2.67,10.62],"night":0.12,"fov":0.55,"drift":0.5,"narrow":{"look":[-70,2.67,10.47],"shift":[0,0.17]}},"portal":{"id":"portal","kind":"sky","cam":[0,3.9,0.6],"look":[0,-2.2,-3.4],"night":0.35,"fov":0.6,"drift":0.5,"shift":[0.34,0],"narrow":{"fov":0.9,"shift":[0.25,0.44]}},"bos-gok":{"id":"bos-gok","kind":"sky","cam":[-9,5,22],"look":[0,0,-10],"night":0.7,"fov":0.55,"drift":0.5},"sig":{"id":"sig","kind":"sky","cam":[-2.3,1,6.6],"look":[5.81,-0.4,-11.63],"night":0,"fov":0.55,"drift":0.2,"shift":[-0.3,0.1],"narrow":{"cam":[-1.5,1.3,6.9],"look":[0.83,-4.55,-12.08],"fov":0.7}},"altin":{"id":"altin","kind":"sky","cam":[0.5,1.5,3],"look":[-7.6,-0.24,-15.2],"night":0.06,"fov":0.55,"drift":0.2,"shift":[0.3,0.1],"narrow":{"cam":[0.5,1.6,3.4],"look":[-1.83,-4.25,-15.58],"fov":0.7}},"tek-kulvar":{"id":"tek-kulvar","kind":"sky","cam":[1.5,0.8,7.2],"look":[1.5,0.1,-12.79],"night":0.45,"fov":0.36,"drift":0.12,"shift":[0.7,0.15],"narrow":{"cam":[1.5,0.9,7.2],"look":[1.5,-3.6,-12.29],"fov":0.5}},"capraz":{"id":"capraz","kind":"sky","cam":[-3.6,2.5,8.2],"look":[9.33,-2.68,-6.16],"night":0.25,"fov":0.55,"drift":0.25,"narrow":{"cam":[-3.4,2.6,8.4],"look":[5.74,-5.53,-7.42],"fov":0.75}},"alacakaranlik":{"id":"alacakaranlik","kind":"sky","cam":[-2,2.6,9],"look":[6.09,0.51,-9.17],"night":0.72,"fov":0.55,"drift":0.2,"shift":[-0.3,0.1],"narrow":{"cam":[0.8,2.2,8.6],"look":[2.82,-2.98,-10.61],"fov":0.7}},"selale":{"id":"selale","kind":"sky","cam":[10,0.9,12],"look":[0,-4.5,0],"night":0.08,"fov":0.55,"drift":0.3,"shift":[0.4,0.02],"narrow":{"cam":[15,1.4,18],"look":[0,-4.5,0],"fov":0.7,"shift":[0,0.3]}},"uzak-uc":{"id":"uzak-uc","kind":"sky","cam":[5.5,3.2,-15],"look":[0.5,-2,0],"night":0.3,"fov":0.55,"drift":0.4,"shift":[0.42,0],"narrow":{"shift":[0,0.3]}},"kusbakisi":{"id":"kusbakisi","kind":"sky","cam":[-8,13,15],"look":[1,-3,-1],"night":0.55,"fov":0.5,"drift":0.4,"shift":[0.34,0.08],"narrow":{"shift":[0,0.3]}}}, FONT = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap';
  function yol() { try { return decodeURIComponent(location.pathname).toLowerCase().replace(/\/+$/, '') || '/'; } catch (e) { return location.pathname; } }
  // sayfa → pencere (Tema C'deki kadrajlar)
  var ESLE = [[/hikayemiz/, 'ufuk'], [/hosdere/, 'uzak-uc'], [/sogutozu/, 'kusbakisi'], [/oran-/, 'selale'], [/cukurambar-yuzme/, 'gok'], [/gelişim|geli%/, 'altin'], [/minik|5-yas|kids|korkan/, 'sig'], [/masters/, 'alacakaranlik'], [/takım|takimi|sporcu|yaris/, 'gece-kulvar'], [/özel|birebir-yuzme/, 'tek-kulvar'], [/yeti/, 'capraz'], [/birebir-ders/, 'kulvar'], [/lab|tempo|\/post\//, 'dalis'], [/blog/, 'ufuk'], [/about/, 'katedral'], [/linkler/, 'dalis'], [/yer-ay|bulucu|booking/, 'portal'], [/pricing|plans/, 'kulvar']];
  // insanın hemen iş yapmaya geldiği sayfalar (randevu, fiyat, araçlar): açılış kısa, içerik ilk ekranda
  var KISA = /yer-ay|bulucu|booking|pricing|plans|tempo|lab-/;
  function kadraj() { var y = yol(); for (var i = 0; i < ESLE.length; i++) if (ESLE[i][0].test(y)) return SHOTS[ESLE[i][1]] || SHOTS['bos-gok']; return SHOTS['bos-gok']; }
  function renk(s) { var m = /^rgba?\(([^)]+)\)/.exec(s), v, k = 255; if (m) v = m[1].split(/[ ,/]+/).map(parseFloat); else { m = /^color\(srgb ([^)]+)\)/.exec(s); if (!m) return null; v = m[1].split(/[ /]+/).map(parseFloat); k = 1; } var a = v.length > 3 ? v[3] : 1; v = [v[0] / k, v[1] / k, v[2] / k]; var l = v.map(function (x) { return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return { a: a, L: 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2], S: Math.max(v[0], v[1], v[2]) - Math.min(v[0], v[1], v[2]) }; }
  var ATLA = '.csk-su-pencere, .csk-su-pencere *, #cs-cover, #cs-cover *:not(a), svg, svg *, iframe, img, picture, wow-image, video, canvas, script, style, noscript, template, input, textarea, select, option, #csk-contact-pair, #csk-contact-pair *, .csk-toplinks a';
  var bekleyen = new Set(), sira = 0, vw = 0, kapali = false, gozcu = [];
  // başlığı ve açıklaması olan bağlantı düğme değil, karttır
  function dugmeMi(e, r) { return r.height <= 96 && r.height >= 24 && (/^(BUTTON)$/.test(e.tagName) || e.getAttribute('role') === 'button' || (e.tagName === 'A' && r.width < 520 && !(r.height > 58 && e.querySelector('small,p,h2,h3,h4')))); }
  // seçilen gün ve saatin görünümü takvimin kendi durumundan okunur (su-wix.css): işaret bir kez konur, seçim ise değişir
  var DURUMLU = '[data-hook="calendar"] *, .DayPicker *, [class*="DayPicker-"], [data-hook="box-selection-option-wrapper"], [data-hook="box-selection-option-wrapper"] *';
  // öğenin giysiden önceki zemini: işaret konduktan sonra sayfadan okunamaz
  var asil = new WeakMap();
  function zeminL(e) { var b = asil.get(e) || renk(getComputedStyle(e).backgroundColor); return b && b.a > 0.7 ? b.L : -1; }
  // öğenin arkasındaki ilk dolu zeminin parlaklığı (Wix'te zemin, içeriğin kardeşi olan ayrı katmandır)
  function arkaL(e) { for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) { var l = zeminL(p); if (l >= 0) return l; var k = p.firstElementChild; if (k && k.getAttribute('data-testid') === 'internal-container-background-layer' && k.firstElementChild && (l = zeminL(k.firstElementChild)) >= 0) return l; } return 1; }
  // fotoğrafın ya da video karesinin üstünde mi: kendi zemini olan etiket saydam yapılmaz
  function gorselUstunde(e) { for (var p = e.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) if (/url\(/.test(getComputedStyle(p).backgroundImage) || p.querySelector(':scope > img, :scope > picture, :scope > wow-image, :scope > video')) return true; return false; }
  // Önce hepsi OKUNUR (karar haritası), sonra topluca YAZILIR: okuma ile yazma iç içe olursa tarayıcı stili her öğede yeniden hesaplar.
  var karar = null; // Map: öğe → data-su değeri
  function isaret(e) { return karar.get(e) || e.getAttribute('data-su') || ''; }
  function ustte(e, re) { for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) if (re.test(isaret(p))) return p; return null; }
  function isaretle(e) {
    if (e.hasAttribute('data-su')) return;
    var c = getComputedStyle(e), bg = renk(c.backgroundColor), gi = c.backgroundImage, g = gi !== 'none' && /gradient/.test(gi) && !/url\(/.test(gi), dolu = (bg && bg.a > 0.06) || g;
    var kenar = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' && (renk(c.borderTopColor) || { a: 0 }).a > 0.05;
    if (!dolu && !kenar) return; // öğelerin çoğu burada elenir; seçici denetimi (pahalı) yalnız kalanlara yapılır
    if (e.matches(ATLA) || e.matches(DURUMLU)) return;
    if (dolu && bg) asil.set(e, bg);
    if (g && /text/.test(c.webkitBackgroundClip || c.backgroundClip)) return; // renk geçişli yazı
    var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    if (ustte(e, /^(ana|ikincil)$/)) return void (dolu && karar.set(e, r.height <= 6 ? 'cubuk' : 'bos')); // düğmenin içi: ince çubuk (menü simgesi) yazı renginde, gerisi saydam
    if (e.tagName === 'A' && e.closest('.hamburger-menu nav')) return void karar.set(e, 'bos'); // telefon menüsündeki satır düğme değildir
    if (dolu && e.matches('[role="alert"],[data-hook="toast"]')) return void karar.set(e, 'uyari'); // "gönderildi", "olmadı" şeridi
    if (bg && bg.a > 0.5 && bg.L < 0.1 && r.height <= 60 && r.width < 320 && !e.closest('header') && /\S/.test(e.textContent) && gorselUstunde(e)) return void karar.set(e, 'etiket');
    if (dugmeMi(e, r)) {
      // koyu bölümdeki beyaz dolgulu düğme de o bölümün ana düğmesidir
      if (dolu && (g || bg.L < 0.72 || bg.S > 0.16 || (!kenar && bg.a > 0.9 && arkaL(e) < 0.12)) && (!e.closest('header') || e.closest('#cs-cover'))) karar.set(e, 'ana'); else if (r.width > 36) karar.set(e, 'ikincil');
      return;
    }
    if (r.width >= 10 && r.width <= 30 && Math.abs(r.width - r.height) < 4 && kenar && !/\S/.test(e.textContent)) return void karar.set(e, 'kutucuk'); // onay kutusu
    if (!dolu) { cerceve.push(e); return; }
    // tablo: başlık hücresi ve ilk sütun bugünkü dolgusundan tanınır
    if (/^(TD|TH|TR|TABLE|TBODY|THEAD)$/.test(e.tagName)) return void karar.set(e, e.tagName === 'TH' || e.tagName === 'THEAD' || g || bg.L < 0.8 ? 'tablo-bas' : bg.L < 0.96 && bg.S > 0.01 ? 'tablo-yan' : 'tablo');
    if (r.width <= 12 && r.height <= 12 && Math.abs(r.width - r.height) < 3 && !/\S/.test(e.textContent)) return void karar.set(e, g || bg.S > 0.3 ? 'nokta-acik' : 'nokta'); // kaydırma noktası
    if (r.height <= 6 || r.width <= 6) return void karar.set(e, 'cizgi');
    // açılır pencere ve telefon menüsü: altındaki sayfa görünmesin diye en dıştaki dolu kutu saydam yapılmaz
    if (r.width > 200 && r.height > 120 && e.closest('[role="dialog"],[aria-modal="true"]') && !ustte(e, /^panel$/)) return void karar.set(e, 'panel');
    // açılan liste: altındaki yazıyla karışmasın
    if (r.height > 40 && !e.closest('header,footer') && (e.matches(LISTE) || (e.querySelector(LISTE) && r.height < 560 && r.width < 560 && ustundeMi(e))) && !ustte(e, /^panel$/)) return void karar.set(e, 'panel');
    // ekranı kaplayan sabit katman (giriş penceresinin zemini, açılır pencerenin tülü): sayfa zemini değildir. Açık renk ve dolu ise koyu dolu kalır, tül ise olduğu gibi
    if (r.width >= vw * 0.9 && r.height >= innerHeight * 0.6 && sabitMi(e)) return void karar.set(e, bg && bg.a > 0.85 && bg.L > 0.35 ? 'panel' : 'tul');
    // ekranın altına ya da üstüne yapışık dolu şerit: altından geçen sayfa görünmesin
    if (r.width >= vw * 0.9 && bg && bg.a > 0.5 && !e.closest('header,main') && sabitMi(e)) return void karar.set(e, 'panel');
    if (r.width >= vw * 0.94 && !(vw < 760 && parseFloat(c.borderTopLeftRadius) > 6)) return void karar.set(e, 'zemin');
    if (r.height > 1200 && r.width > vw * 0.55) return void karar.set(e, r.width < vw * 0.92 && tabloKabi(e) ? 'kart' : 'zemin'); // sayfa boyu kap: kart değil, zemin (telefonda alt alta dizilen tablo dışında)
    if (e.querySelector('img') && !/\S/.test(e.textContent)) return; // görselin üstündeki tül / görsel kutusunun zemini
    if (r.height <= 46 && r.width < 420 && /\S/.test(e.textContent)) return void karar.set(e, e.closest('header') ? 'bos' : 'rozet');
    if (r.width * r.height < 900) return;
    var ic = r.height < 110 && e.querySelector('button,a'), ir = ic && ic.getBoundingClientRect(); if (ir && Math.abs(ir.width - r.width) < 5 && Math.abs(ir.height - r.height) < 5) return void karar.set(e, 'bos'); // düğmeyi tam saran kutu ikinci bir çerçeve çizmez
    if (!/\S/.test(e.textContent) && !e.closest('[data-testid="internal-container-background-layer"]') && r.width < 420 && !e.querySelector('a,button,input')) return; // yazısız küçük çizim (grafik çubuğu, süs): kendi rengi kalır
    // beyaz sayfada beyaz, çizgisiz, gölgesiz kutu ve yazısı tam kenarında: bugün görünmeyen bir kap, kart değil (sepet)
    if (!g && !kenar && bg.L > 0.97 && c.boxShadow === 'none' && arkaL(e) > 0.97 && yaziKenarda(e, r)) return void karar.set(e, 'bos');
    karar.set(e, !ustte(e, /^(kart|ic)$/) && !arkaKartMi(e) ? 'kart' : hucreMi(e, r, c) ? (bg && bg.a > 0.5 && bg.L < 0.3 ? 'hucre-bas' : bg && bg.L < 0.96 && bg.S > 0.02 ? 'hucre-yan' : 'hucre') : 'ic');
  }
  function yaziKenarda(e, r) { var w = document.createTreeWalker(e, 4), n, a = document.createRange(); while ((n = w.nextNode())) if (/\S/.test(n.nodeValue) && !/^(STYLE|SCRIPT)$/.test(n.parentElement.tagName)) { a.selectNodeContents(n); var q = a.getBoundingClientRect(); if (q.width > 2 && q.height > 2) return q.left - r.left < 6 && getComputedStyle(n.parentElement).textAlign !== 'center'; } return false; }
  var LISTE = '[role="listbox"],[role="menu"]';
  function ustundeMi(e) { for (var p = e, i = 0; p && i < 4; p = p.parentElement, i++) if (/absolute|fixed/.test(getComputedStyle(p).position)) return true; return false; }
  function sabitMi(e) { for (var p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true; return false; }
  // kutulardan kurulmuş tablo: aynı kapta yan yana duran en az altı köşeli kutu. Hücrenin kendi köşesi ve çizgisi olmaz
  function hucreMi(e, r, c) { if (r.height > 170 || parseFloat(c.borderTopLeftRadius) > 1) return false; var k = e.closest('[data-testid="internal-container-root"]'), dis = k && k.parentElement && k.parentElement.parentElement; return !!dis && dis.getAttribute('data-testid') === 'internal-container-root' && dis.children.length >= 7; }
  // tablonun kabı: içindeki kutuların en az ikisi koyu (başlık), en az ikisi açık (değer), hiçbiri yuvarlak değil
  function tabloKabi(e) { var k = e.closest('[data-testid="internal-container-background-layer"]'), d = k && k.parentElement; if (!d || d.children.length < 7) return false; var a = 0, b = 0; for (var i = 0; i < d.children.length; i++) { var q = d.children[i].querySelector('[data-testid="internal-container-background-layer"] > *'); if (!q || d.children[i] === k) continue; var c = getComputedStyle(q), l = zeminL(q); if (parseFloat(c.borderTopLeftRadius) > 1) return false; if (l >= 0 && l < 0.3) a++; else if (l > 0.8) b++; } return a >= 2 && b >= 2; }
  // Wix'te kartın zemini, içeriğin kardeşi olan ayrı bir katmandır; iç içe kutuda ikinci zemin "ic" olsun
  function arkaKartMi(e) { var k = e.closest('[data-testid="internal-container-background-layer"]'); if (!k) return false; for (var p = k.parentElement && k.parentElement.parentElement; p && p.tagName !== 'MAIN'; p = p.parentElement) for (var q = p.firstElementChild; q; q = q.nextElementSibling) if (q.getAttribute('data-testid') === 'internal-container-background-layer' && q !== k && q.firstElementChild && isaret(q.firstElementChild) === 'kart') return true; return false; }
  var sureler = []; var cerceve, dolgu, cizim, resimler, buyuk;
  function ikiRenkli(v) { var x = v.querySelectorAll('path,circle,rect,polygon,ellipse'), a = 0, k = 0; if (x.length < 2 || x.length > 12) return false; for (var i = 0; i < x.length; i++) { var f = renk(getComputedStyle(x[i]).fill); if (f && f.a > 0.5) { if (f.L > 0.6) a = 1; else if (f.L < 0.3) k = 1; } } return !!(a && k); }
  function sekil(e) { var c = getComputedStyle(e), f = renk(c.fill), s = renk(c.stroke), v = e.ownerSVGElement; if (v && v.querySelector('[data-su-dolgu]') === null && ikiRenkli(v)) return; /* koyu daire içinde beyaz üçgen: iki renk de kalır */ if (f && f.S > 0.5 && f.L > 0.1 && e.closest('[role="dialog"]')) return; /* giriş penceresindeki Google ve Facebook simgesi kendi renginde kalır */ if (f && f.a > 0.1 && f.L < 0.3) dolgu.push(e); if (s && s.a > 0.1 && s.L < 0.3) cizim.push(e); }
  function resim(e) { if (e.closest('[data-su-resim],header,footer,.csk-su-pencere')) return; var r = e.getBoundingClientRect(); if (r.width < 120 || r.height < 90) return; var sol = r.left <= 8, sag = r.right >= vw - 8; if (sol && sag) return;
    // karta sığan tam genişlik görsel kartla birlikte kesilir, kendi köşesi olmaz
    for (var p = e.parentElement; p && p.tagName !== 'SECTION'; p = p.parentElement) { var q = p.firstElementChild; if (p.getAttribute('data-testid') === 'internal-container-root' && q && q.firstElementChild && isaret(q.firstElementChild) === 'kart' && r.width >= p.getBoundingClientRect().width * 0.96) return; if (isaret(p) === 'kart' && r.width >= p.getBoundingClientRect().width * 0.94) return; }
    var k = e.closest('wow-image'); resimler.push([k ? (k.closest('.builder-root') || k) : e, sag ? 'sag' : sol ? 'sol' : '']); }
  function tara(kok) {
    if (kapali) return;
    var t0 = performance.now(); vw = H.clientWidth; karar = new Map(); cerceve = []; dolgu = []; cizim = []; resimler = []; buyuk = []; var i, a;
    // açılırken incecik ölçülmüş kutu büyüdüyse çizgi değildir: yeniden bakılır
    a = kok.querySelectorAll('[data-su="cizgi"],[data-su="cubuk"]'); for (i = 0; i < a.length; i++) { var b = a[i].getBoundingClientRect(); if (b.width > 12 && b.height > 12) a[i].removeAttribute('data-su'); }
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
    var ustluk = []; karar.forEach(function (v, e) { if (v !== 'kart') return; var k = e.closest('[data-testid="internal-container-background-layer"]'); k = k && k.parentElement; if (k && !k.hasAttribute('data-su-ustluk') && parseFloat(getComputedStyle(k).borderTopWidth) > 1.5) ustluk.push(k); });
    karar.forEach(function (v, e) { e.setAttribute('data-su', v); }); buyuk.forEach(function (e) { e.setAttribute('data-su-buyuk', ''); }); if (sureler.length < 60) sureler.push(+(performance.now() - t0).toFixed(1));
    ustluk.forEach(function (e) { e.setAttribute('data-su-ustluk', ''); }); cerceve.forEach(function (x) { x[0].setAttribute('data-su-cerceve', x[1]); }); dolgu.forEach(function (e) { e.setAttribute('data-su-dolgu', ''); }); cizim.forEach(function (e) { e.setAttribute('data-su-cizim', ''); }); resimler.forEach(function (x) { x[0].setAttribute('data-su-resim', x[1]); });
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
  // kapak başlığı olmayan sayfa (yazı, sözleşme, takvim, sepet, 404): içerik doğrudan sahnenin üstünde, altına koyu tül gerekir
  function yalin() { H.classList.toggle('csk-su-yalin', !kapsayan() && !document.getElementById('cs-cover') && !document.querySelector('.club-hero')); }
  function sahne() { if (!document.querySelector('.club-hero')) kur('csk-su-sahne', kadraj(), document.body); } // fotoğraflı açılışı olan sayfada fotoğraf kalır
  function acilis() { var c = document.querySelector('#csk-new-home-v1 > .cs26'); if (c) kur('csk-su-acilis', ACILIS, c); }
  // sayfa yenilenmeden adres değişirse (Wix'in kendi iç geçişleri) sahne yeni sayfanınki olur
  var sonYol = yol();
  function birak(s) { if (!s) return; var t = s.querySelector('canvas'), g = t && H.classList.contains('c-gl') && t.getContext('webgl'), x = g && g.getExtension('WEBGL_lose_context'); s.remove(); if (x) x.loseContext(); }
  function adres() { if (yol() === sonYol) return; sonYol = yol(); birak(document.getElementById('csk-su-sahne')); H.classList.toggle('csk-su-kisa', !kapsayan() && KISA.test(sonYol)); if (!kapsayan()) sahne(); sonra(); }
  function planla(n) { bekleyen.add(n); if (sira) return; sira = 1; Promise.resolve().then(function () { sira = 0; var b = Array.from(bekleyen); bekleyen.clear(); if (kapsayan()) return acilis(); b.forEach(function (k) { if (k.isConnected) tara(k.nodeType === 1 ? k : k.parentElement || document.body); }); }); }
  // seçilince rengi değişen düğme ve etiket: işareti kaldırılır, bugünkü rengi okunur, yeniden işaretlenir
  var DURUM = ['class', 'disabled', 'aria-disabled', 'aria-pressed', 'aria-selected', 'aria-checked', 'data-checked', 'data-selected'], degisen = new Set(), sayac = new WeakMap();
  function degisti(e) { if (!e.hasAttribute('data-su') || !/^(ana|ikincil|rozet|nokta|nokta-acik|kart|ic|bos|etiket)$/.test(e.getAttribute('data-su')) || e.closest('.csk-su-pencere,#csk-contact-pair')) return; var n = (sayac.get(e) || 0) + 1; if (n > 60) return; sayac.set(e, n); if (!degisen.size) requestAnimationFrame(yenile); degisen.add(e); }
  function yenile() { var l = Array.from(degisen); degisen.clear(); if (kapali || kapsayan()) return; l.forEach(function (e) { if (!e.isConnected || e.querySelectorAll('*').length > 60) return; e.setAttribute('data-su-oku', ''); var k = [e].concat([].slice.call(e.querySelectorAll('[data-su]'))); k.forEach(function (x) { x.removeAttribute('data-su'); asil.delete(x); }); tara(e); e.removeAttribute('data-su-oku'); }); }
  // eklenen öğe henüz ölçüsüz ya da stilsiz olabilir (geç gelen listeler): değişiklik durulunca bir kez daha bak
  var z1 = 0, z2 = 0; function hepsi() { if (kapsayan()) acilis(); else { yalin(); tara(document.body); } }
  function sonra() { clearTimeout(z1); clearTimeout(z2); z1 = setTimeout(hepsi, 220); z2 = setTimeout(hepsi, 1400); }
  function basla() {
    if (!document.body) return;
    if (!document.getElementById('csk-su-font')) { var l = document.createElement('link'); l.id = 'csk-su-font'; l.rel = 'stylesheet'; l.href = FONT; document.head.appendChild(l); }
    var ac = function () { var e = !kapsayan(); H.classList.toggle('csk-su', e); H.classList.toggle('csk-su-ana', !e); H.classList.toggle('csk-su-kisa', e && KISA.test(yol())); document.body.classList.add('theme-c'); yalin(); if (e) { sahne(); tara(document.body); } else acilis(); };
    ac(); var go = new MutationObserver(ac); go.observe(H, { attributes: true, attributeFilter: ['data-csk-site'] });
    var mo = new MutationObserver(function (l) { adres(); for (var i = 0; i < l.length; i++) if (l[i].type === 'attributes') degisti(l[i].target); else for (var j = 0; j < l[i].addedNodes.length; j++) { var n = l[i].addedNodes[j]; if (n.nodeType === 1 && !n.closest('.csk-su-pencere')) { planla(n); sonra(); } } }); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: DURUM }); gozcu = [go, mo];
    // stiller ve görseller geç gelir: birkaç kez yeniden bak
    [300, 900, 1800, 3500, 6000].forEach(function (t) { setTimeout(function () { if (!kapsayan() && !kapali) hepsi(); }, t); }); window.addEventListener('load', function () { if (!kapsayan() && !kapali) hepsi(); });
  }
  window.__cskSu = { sureler: sureler, tara: function () { tara(document.body); }, kapat: function () {
    kapali = true; gozcu.forEach(function (g) { g.disconnect(); }); ['csk-su', 'csk-su-ana', 'csk-su-kisa', 'csk-su-yalin', 'c-gl'].forEach(function (s) { H.classList.remove(s); }); document.body.classList.remove('theme-c');
    [].forEach.call(document.querySelectorAll('.csk-su-pencere'), birak);
    ['', '-cerceve', '-dolgu', '-cizim', '-resim', '-buyuk', '-ustluk', '-oku'].forEach(function (a) { a = 'data-su' + a; [].forEach.call(document.querySelectorAll('[' + a + ']'), function (e) { e.removeAttribute(a); }); });
  } };
  basla();
})();

/* Tema C · WebGL sahnesi: gökte süzülen havuz, kulvarlar, portal ve altındaki ışık katedrali. Ham WebGL, bağımlılık yok.
   Bu dosya ÇEKİRDEKTİR (gölgelendirici, çizim, uyarlanır çözünürlük, duraklatma, dalgacıklar) ve iç sayfaların
   pencerelerini ([data-c-scene="shot"], dosyanın sonunda) kendisi başlatır. Ana sayfa yolculuğu: c-journey.js.

   window.CSKScene.create(tuval, ayar) → sahne | null (WebGL yoksa; <html> c-nogl alır)
     ayar   scale / minScale / maxScale   tuval çözünürlüğü = CSS boyutu × ölçek (başlangıç, alt ve üst sınır)
            quality   0 | 1 ayrıntı düzeyi;  boost: true → cihaz açıkça hızlıysa 0'dan 1'e çıkar
            fps       kare hızı üst sınırı (yoksa sınırsız). Hedef, ekranın ölçülen kare aralığından hızlı olamaz
            freeze    true → en düşük ayarda bile yavaşsa takılmak yerine tek karede donar
            still     true → tek kare çizilir (animasyon yok)
            crest     true → arma dokusu yüklenir (yalnızca su altında görünür)
            parallax  imleç / eğim ile bakışın kayma miktarı;  ripple: dalgacık şiddeti çarpanı
            power     WebGL powerPreference
            scrim     tuvalin üstündeki tül öğesi; `color` değeri (renk + alfa) tülün koyuluğu sayılır (bkz. shade)
            onFrame(dt)   her kareden önce çağrılır; sürücü kamerayı burada yazar
     sahne  pos, look [x, y, z] · tan (dikey görüş açısının tanjantı) · shift [x, y] (görüntü merkezinin kayması;
            birim: yarım tuval yüksekliği) · night 0…1 · dip (su yüzeyinden geçiş parlaması) · par {tx, ty} (bakış
            kaymasının hedefi, −1…1) — sürücü yazar;  time · aspect · live (döngü çalışıyor) · fixed (?scale= verildi, ?akis=1 yok) —
            sürücü okur;  redraw() tek kare ister;  keepClear(seçici, ağırlık?) su küreleri bu öğelerden uzak durur
            (ağırlık: 0…1 döndüren işlev; yoksa 1);  shade(kök) kökün içinde doğrudan sahnenin üstünde duran yazıların
            (en çok 10 satır) arkasında parlaklık, yazı okunur kalacak kadar kısılır (renk grileşmez, koyulaşır);
            küreler de bu yazılardan uzak durur.
   Dünya: havuz yüzeyi y = 0 (|x| ≤ 3, |z| ≤ 7.5), kulvarlar −z yönünde güneşe uzanır; y < 0 suyun altıdır.
   <html> durum sınıfları: c-gl sahne görünür (ilk kare çizildi; bağlam kaybolunca kalkar, geri gelince yeniden eklenir) ·
   c-nogl WebGL baştan yok (oturumun ortasında eklenmez) · c-rm hareket azaltılmış.
   Deneme için adres parametreleri: ?scale=0.5 sabit ölçek · ?q=1 sabit ayrıntı · ?night=0.3 sabit gece · ?akis=1 sabit ölçekte de yumuşak geçişler (kayıt). */
(function () {
  'use strict';
  var doc = document.documentElement;
  var me = document.currentScript;
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var UP = [0, 1, 0];

  function param(name) {
    if (!window.__cskSuAyar || !(name in window.__cskSuAyar)) return null; // canlı sitede adresten ayar okunmaz
    return window.__cskSuAyar[name];
  }
  function adresAyari(name) {
    var m = new RegExp('[?&]' + name + '=([\\d.]+)').exec(location.search);
    return m ? parseFloat(m[1]) : null;
  }
  var pScale = param('scale'), pQ = param('q'), pNight = param('night'), pFlow = param('akis');

  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, r, i) { return a[0] * r[i] + a[1] * r[i + 1] + a[2] * r[i + 2]; }
  function onRm(fn) { if (rm.addEventListener) rm.addEventListener('change', fn); }
  function nums(s) { return ((s || '').match(/-?[\d.]+/g) || []).map(Number); }
  // getComputedStyle renk dizgisi → [bağıl parlaklık, alfa]
  function tone(c) {
    var v = nums(c), k = /^rgb/.test(c) ? 255 : 1;
    return [0.2126 * Math.pow(v[0] / k, 2.2) + 0.7152 * Math.pow(v[1] / k, 2.2) + 0.0722 * Math.pow(v[2] / k, 2.2), v.length > 3 ? v[3] : 1];
  }

  // tercih yalnızca olayla güncellenir: rm.matches her karede okunursa Chromium saklı değeri sessizce yeniler ve
  // change olayı hiç gelmez (sayfa açıkken açılan "hareketi azalt" yok sayılırdı)
  var reduced = rm.matches;
  doc.classList.toggle('c-rm', reduced);
  onRm(function (e) { reduced = e.matches; doc.classList.toggle('c-rm', reduced); });

  var UNIFORMS = ['uRes', 'uTime', 'uCam', 'uRot', 'uTan', 'uShift', 'uRip', 'uUnder', 'uNight', 'uSun', 'uOrb', 'uOrbA', 'uQ', 'uDip', 'uCrest', 'uCrestOn', 'uShade', 'uShadeL', 'uShadeK'];
  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uCam;
uniform mat3 uRot;
uniform float uTan;
uniform vec2 uShift;
uniform vec4 uRip[4];
uniform float uUnder;
uniform float uNight;
uniform vec3 uSun;
uniform vec4 uOrb[3];
uniform float uOrbA[3];
uniform float uQ;
uniform float uDip;
uniform sampler2D uCrest;
uniform float uCrestOn;
uniform vec4 uShade[10];
uniform float uShadeL[10];
uniform float uShadeK;
#ifdef HAS_D
#define FW(x) min(fwidth(x), 0.6)
#else
#define FW(x) 0.012
#endif
#define W 3.0
#define L 7.5
#define D 1.05
#define YB -1.3
#define CY -14.0
#define PR 1.15
#define FY -30.0
const vec2 PC = vec2(0.0, -2.0);
const vec3 MINT = vec3(0.62, 1.0, 0.86);
const vec3 AQUA = vec3(0.08, 0.72, 0.78);
vec3 gSunC;
float gDay;
float gPix;
vec4 gCrest;
float lum(vec3 c){ return dot(pow(max(c, 0.0), vec3(2.2)), vec3(0.2126, 0.7152, 0.0722)); }
float h12(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float vn1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }
float vn(vec2 p){
vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p, int oct){
float s = 0.0, a = 0.5;
for (int i = 0; i < 5; i++) { if (i >= oct) break; s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
return s;
}
float caustic(vec2 p, float t){
p = p * 2.6 - 240.0;
vec2 i = p; float c = 1.0;
for (int n = 0; n < 4; n++) {
float tt = t * 0.55 * (1.0 - 3.5 / float(n + 1));
i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
c += 1.0 / length(vec2(p.x / (sin(i.x + tt) * 180.0), p.y / (cos(i.y + tt) * 180.0)));
}
c = 1.17 - pow(c * 0.25, 1.4);
return min(pow(abs(c), 9.0) * 1.7, 1.8);
}
float caus(vec2 p, float t){
float a = caustic(p, t);
float m = 0.55 + 0.9 * vn(p * 0.32 + vec2(t * 0.05, -t * 0.03));
if (uQ < 0.5) return a * m;
float b = caustic(mat2(0.8, -0.6, 0.6, 0.8) * p * 1.73 + 5.3, t * 1.31 + 2.0);
return (a * 0.62 + b * 0.5) * m;
}
vec3 horizonCol(vec3 rd){
float s = max(dot(normalize(vec3(rd.x, 0.0, rd.z) + 1e-5), vec3(0.0, 0.0, -1.0)), 0.0);
vec3 a = mix(vec3(0.44, 0.22, 0.46), vec3(0.12, 0.1, 0.27), uNight);
vec3 b = mix(vec3(1.0, 0.56, 0.3), vec3(0.62, 0.27, 0.3), uNight);
return mix(a, b, pow(s, 2.2 + uNight * 3.0));
}
float domes(float a, float F){
float x = a * F, k = floor(x), h = 0.0;
for (int i = -1; i <= 1; i++) {
float c = k + float(i);
float cx = c + 0.15 + 0.7 * h11(c * 3.1 + 1.0);
float r = 0.6 + 0.7 * h11(c * 7.7 + 2.0);
float dx = x - cx;
h = max(h, sqrt(max(r * r - dx * dx, 0.0)) * (0.35 + 0.65 * h11(c * 1.3 + 9.0)));
}
return h / F;
}
float bankEnv(float a){
float env = 0.004 + 0.012 * vn1(a * 5.0 + 2.0);
env += 0.045 * exp(-pow((a + 0.09) / 0.075, 4.0));
env += 0.028 * exp(-pow((a - 0.3) / 0.1, 4.0)) + 0.022 * exp(-pow((a + 0.62) / 0.15, 4.0)) + 0.018 * exp(-pow((a - 0.85) / 0.13, 4.0));
return env;
}
float bankH(float a){
return bankEnv(a) + domes(a, 26.0) * 0.6 + domes(a + 7.0, 70.0) * 0.5 + domes(a + 3.0, 160.0) * 0.3;
}
float bankC(vec3 d){
float a = atan(d.x, -d.z);
float e = bankEnv(a) + domes(a, 26.0) * 0.75;
return 1.0 - smoothstep(-0.003, 0.003, d.y - e);
}
float bankMask(vec3 d, out float top){
float a = atan(d.x, -d.z);
top = bankH(a);
float e = top + 0.003 * (vn(vec2(a * 90.0, d.y * 90.0)) - 0.5);
return 1.0 - smoothstep(-0.002, 0.002, d.y - e);
}
vec3 sky(vec3 rd, bool full){
float y = rd.y;
vec3 hor = horizonCol(rd);
vec3 low = mix(vec3(0.38, 0.18, 0.42), vec3(0.15, 0.1, 0.3), uNight);
vec3 mid = mix(vec3(0.09, 0.1, 0.3), vec3(0.035, 0.05, 0.16), uNight);
vec3 zen = mix(vec3(0.01, 0.03, 0.09), vec3(0.004, 0.01, 0.04), uNight);
vec3 col = mix(hor, low, smoothstep(0.0, 0.14, y));
col = mix(col, mid, smoothstep(0.08, 0.4, y));
col = mix(col, zen, smoothstep(0.34, 0.95, y));
if (y < 0.0) col = mix(hor, hor * 0.55, smoothstep(0.0, -0.4, y));
float s = max(dot(rd, uSun), 0.0);
col += gSunC * (pow(s, 5.0) * 0.32 + pow(s, 40.0) * 0.45 + pow(s, 300.0) * 1.1) * gDay;
col += vec3(1.35, 0.95, 0.62) * (smoothstep(0.99972, 0.99988, s) * 2.6 + pow(s, 3000.0) * 2.0) * gDay;
if (y > 0.02 && full) {
vec2 sp = rd.xz / (y + 0.06);
float c = vn(sp * vec2(0.35, 2.4) + vec2(uTime * 0.01, 0.0)) * 0.6 + vn(sp * vec2(0.9, 5.0)) * 0.4;
c = smoothstep(0.55, 0.95, c) * smoothstep(0.02, 0.15, y) * (1.0 - smoothstep(0.4, 0.8, y));
vec3 cc = mix(mix(vec3(0.85, 0.45, 0.5), vec3(0.3, 0.2, 0.42), uNight), mix(vec3(1.0, 0.75, 0.55), vec3(0.8, 0.4, 0.45), uNight), pow(s, 3.0));
col = mix(col, cc, c * (0.55 - 0.2 * uNight));
vec3 q = rd * 160.0; vec3 cell = floor(q);
float h = h12(cell.xy + cell.z * 3.71);
float st = step(0.992 - 0.012 * uNight, h) * smoothstep(0.55, 0.0, length(fract(q) - 0.5));
float vis = smoothstep(0.18 - 0.12 * uNight, 0.6 - 0.3 * uNight, y) * (1.0 - c);
col += vec3(0.9, 0.95, 1.0) * st * vis * (0.6 + 0.4 * sin(uTime * 2.0 + h * 90.0)) * (0.7 + 0.8 * uNight);
}
return col;
}
vec3 withBank(vec3 col, vec3 rd){
float y = rd.y, s = max(dot(rd, uSun), 0.0);
vec3 hor = horizonCol(rd);
if (y > -0.03 && y < 0.15) {
float top;
float cm = bankMask(rd, top);
if (cm > 0.0) {
float a = atan(rd.x, -rd.z);
float depth = max(top - y, 0.0);
float rim = exp(-depth * 140.0);
float near = pow(s, 120.0) * 2.6 + pow(max(cos(a), 0.0), 24.0) * 0.35;
vec3 bc = mix(vec3(0.46, 0.26, 0.44), vec3(0.13, 0.09, 0.22), uNight);
float pf = domes(a + 3.0, 60.0) * 60.0;
bc *= 0.72 + 0.3 * smoothstep(0.0, 1.0, pf * (1.0 - smoothstep(0.0, 0.05, depth))) + 0.12 * vn(vec2(a * 50.0, y * 60.0));
bc = mix(bc, hor * 1.05 + gSunC * pow(s, 20.0) * 0.4 * gDay, (1.0 - smoothstep(-0.025, 0.03, y)) * 0.85);
bc += gSunC * rim * (0.18 + near) * gDay;
bc += gSunC * exp(-depth * 22.0) * pow(s, 40.0) * 0.7 * gDay;
col = mix(col, bc, cm);
}
}
return col;
}
float godrays(vec3 rd){
float s = dot(rd, uSun);
if (s < 0.7) return 0.0;
vec3 dp = rd - uSun * s;
float ang = length(dp);
vec3 dir = dp / max(ang, 1e-5);
int n = uQ > 0.5 ? 5 : 3;
float acc = 0.0, wsum = 0.0;
for (int i = 0; i < 5; i++) {
if (i >= n) break;
float r = min(ang, 0.012 * pow(2.0, float(i) * 5.0 / float(n)));
float wt = 1.0 / (1.0 + float(i) * 0.6);
acc += (1.0 - bankC(normalize(uSun + dir * r))) * wt;
wsum += wt;
}
acc /= wsum;
vec2 pd = vec2(dot(dir, vec3(1.0, 0.0, 0.0)), dot(dir, normalize(cross(uSun, vec3(1.0, 0.0, 0.0)))));
float streak = 0.55 + 0.45 * vn(pd * 9.0 + vec2(uTime * 0.03, 0.0)) * vn(pd * 23.0 - vec2(0.0, uTime * 0.05));
float fall = (pow(s, 12.0) * 0.8 + pow(s, 3.0) * 0.18) * smoothstep(0.7, 0.86, s);
return acc * acc * streak * fall;
}
vec3 ghostLanes(vec3 ro, vec3 rd, float tLimit){
if (abs(rd.y) < 1e-4) return vec3(0.0);
float t = -ro.y / rd.y;
if (t < 0.0 || t > tLimit) return vec3(0.0);
vec3 p = ro + rd * t;
float az = abs(p.z);
if (az < L + 0.25 || abs(p.x) > W) return vec3(0.0);
float fw = t * gPix;
float w = max(0.035, fw * 1.2);
float dx = abs(p.x - floor(p.x + 0.5));
float k = floor(p.x + 0.5);
float z = p.z + uTime * 0.6 * sign(p.z);
float bead = smoothstep(0.5, 0.15, abs(fract(z * 1.4) - 0.5));
float g = exp(-dx * dx / (w * w)) * (0.035 / w) * mix(0.35, 1.0, bead);
float fade = exp(-(az - L) * (p.z > 0.0 ? 0.6 : 0.012)) * smoothstep(L + 0.25, L + 1.6, az);
vec3 c = mix(MINT, vec3(1.0, 0.82, 0.55), smoothstep(10.0, 80.0, az) * gDay);
if (abs(k) > 2.5) g = 0.0;
return c * g * fade * 1.6;
}
vec3 abyss(vec3 ro, vec3 rd){
float up = rd.y;
vec3 deep = vec3(0.0, 0.018, 0.04);
vec3 water = mix(deep, vec3(0.02, 0.3, 0.36), smoothstep(-0.7, 0.95, up));
float fwd = max(-rd.z, 0.0);
// ufuk parıltısı: abs() yerine yuvarlatılmış tepe; abs'in kırığı ufukta ekranı boydan boya kesen sert bir çizgi yapıyordu
water += vec3(0.04, 0.3, 0.28) * exp(-sqrt((up + 0.02) * (up + 0.02) + 0.0025) * 6.0) * pow(fwd, 5.0);
water += vec3(0.3, 0.9, 0.75) * exp(-sqrt((up + 0.01) * (up + 0.01) + 0.0009) * 22.0) * pow(fwd, 40.0) * 0.5;
vec3 col; float tmax;
if (up > 0.0) {
float t = -ro.y / up; tmax = t;
vec3 q = ro + rd * t;
float pd = length(q.xz - PC);
vec3 s = vec3(0.03, 0.3, 0.34) * (0.35 + 0.9 * caus(q.xz * 0.6, uTime * 0.7));
vec3 win = sky(normalize(vec3(rd.x, rd.y * 2.0 + 0.2, rd.z)), true) * 1.7 + vec3(0.45, 0.55, 0.45);
float pe = FW(pd) + 0.01;
s = mix(s, win, 1.0 - smoothstep(PR - pe, PR + pe, pd));
s += MINT * exp(-pow(pd - PR, 2.0) * 300.0) * 1.6;
col = mix(s, water, 1.0 - exp(-t * 0.06));
} else {
float t = (FY - ro.y) / up; tmax = t;
vec3 q = ro + rd * t;
float fade = exp(-t * 0.02);
vec3 bed = vec3(0.015, 0.09, 0.11) * (0.45 + 0.9 * caus(q.xz * 0.42, uTime * 0.6) * fade);
vec2 tg = abs(fract(q.xz * 0.5) - 0.5);
float gw = FW(q.x * 0.5) + FW(q.z * 0.5);
bed *= 1.0 - 0.35 * smoothstep(0.47 - gw, 0.49, max(tg.x, tg.y)) * (1.0 - smoothstep(0.05, 0.3, gw));
float lx = abs(fract(q.x) - 0.5);
float fx = FW(q.x), fz = FW(q.z);
float lane = (1.0 - smoothstep(0.07 - fx, 0.07 + fx, lx)) * step(abs(q.x), W);
float dz = abs(fract(q.z / 25.0) - 0.5) * 25.0;
float bar = (1.0 - smoothstep(0.12 - fz, 0.12 + fz, dz)) * step(abs(q.x), W - 0.4) * step(lx, 0.38);
float gut = 1.0 - smoothstep(0.05 - fx, 0.05 + fx, abs(abs(q.x) - W - 0.5));
float mk = max(lane, max(bar * 0.8, gut * 0.7));
bed = mix(bed, MINT * 0.75, mk * 0.85);
vec2 lc = PC + vec2(0.0, -(-FY) * 0.22);
float pd = length((q.xz - lc) * vec2(1.0, 0.7));
bed += MINT * (exp(-pd * pd * 0.012) * 0.55 + exp(-pow(pd - 9.0, 2.0) * 0.08) * 0.12);
col = mix(bed, water, 1.0 - exp(-t * 0.028));
col += MINT * mk * 0.8 * exp(-t * 0.02);
}
if (rd.z < -0.02) {
float z0 = floor(ro.z / 10.0) * 10.0;
vec3 nv = vec3(0.0);
for (int i = 0; i < 7; i++) {
float zc = z0 - float(i) * 10.0;
float t = (zc - ro.z) / rd.z;
if (t <= 0.05 || t > tmax) continue;
vec3 q = ro + rd * t;
float pw = t * gPix;
float dcol = q.y < -14.0 ? abs(abs(q.x) - 8.5) : 9.0;
float la = length(q.xy - vec2(-sign(q.x) * 4.0, -14.0));
float darc = (q.y >= -14.0 && abs(q.x) < 8.6) ? min(abs(la - 12.5), abs(la - 11.7) + 0.02) : 9.0;
float d = min(dcol, darc);
vec2 spr = vec2(abs(q.x) - 8.5, q.y + 14.0);
nv += MINT * exp(-dot(spr, spr) * 2.0) * 0.5 * exp(-t * 0.03);
float w = 0.05 + pw;
float g = exp(-d * d / (w * w)) * (0.05 / w) * 0.9 + exp(-d * 1.4) * 0.05;
nv += mix(MINT, vec3(0.8, 1.0, 0.95), 0.4) * g * exp(-t * 0.03) * smoothstep(5.0, 14.0, t);
}
col += nv;
}
float crestA = 0.0;
if (rd.z < -0.05) {
float tc = (-72.0 - ro.z) / rd.z;
vec3 q = ro + rd * tc;
vec2 o = q.xy - vec2(0.0, -2.0);
float rr = length(o * vec2(1.0, 0.9));
col += vec3(0.5, 1.0, 0.85) * (exp(-rr * 0.2) * 0.4 + exp(-rr * rr * 0.04) * 0.35 + exp(-rr * 0.045) * 0.16) * uCrestOn;
col += vec3(0.9, 1.0, 0.95) * exp(-rr * rr * 0.12) * 0.25 * uCrestOn;
vec2 cuv = o / 16.0 + 0.5;
if (uCrestOn > 0.0 && cuv.x > 0.0 && cuv.x < 1.0 && cuv.y > 0.0 && cuv.y < 1.0) {
vec4 tx = texture2D(uCrest, cuv);
gCrest = tx * uCrestOn;
crestA = gCrest.a;
}
}
vec3 acc = vec3(0.0);
int n = uQ > 0.5 ? 20 : 12;
vec3 bmin = vec3(-9.5, FY, -18.5), bmax = vec3(9.5, 0.0, 7.5);
vec3 ia = (bmin - ro) / rd, ib = (bmax - ro) / rd;
vec3 tlo = min(ia, ib), thi = max(ia, ib);
float t0 = max(max(max(tlo.x, tlo.y), tlo.z), 0.0), t1 = min(min(min(thi.x, thi.y), thi.z), tmax);
vec3 V = normalize(vec3(0.0, -1.0, -0.22));
vec3 w0 = ro - vec3(PC.x, 0.0, PC.y);
float bb = dot(rd, V), den = 1.0 - bb * bb;
{
float dn = max(den, 0.01);
float tcl = (bb * dot(V, w0) - dot(rd, w0)) / dn;
float dyc = clamp(-(ro.y + rd.y * tcl), 0.0, -FY);
float hw = (PR * 0.9 + dyc * 0.34) * 1.15 / sqrt(dn);
float k = smoothstep(0.02, 0.12, den);
t0 = mix(t0, max(t0, tcl - hw), k); t1 = mix(t1, min(t1, tcl + hw), k);
}
float stp = max(t1 - t0, 0.0) / float(n);
float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
for (int i = 0; i < 20; i++) {
if (i >= n || stp <= 0.0) break;
float s = t0 + (float(i) + j) * stp;
vec3 q = ro + rd * s;
float dy = max(-q.y, 0.0);
vec2 c = PC + vec2(0.0, -dy * 0.22);
float R = PR * 0.9 + dy * 0.34;
vec2 dq = q.xz - c;
float r = length(dq) + 1e-3;
float cone = 1.0 - smoothstep(R * 0.5, R, r);
vec2 dir = dq / r;
float beams = vn(dir * 2.6 + vec2(uTime * 0.07, 3.0)) * 0.6 + vn(dir * 6.5 + vec2(9.0, uTime * 0.11)) * 0.4;
beams = smoothstep(0.45, 0.8, beams) * smoothstep(0.1, 0.55, r / R);
float core = exp(-r * r / (R * R) * 3.0);
float dens = cone * (0.3 * core + 2.4 * beams) * exp(-dy * 0.03);
acc += vec3(0.6, 1.0, 0.9) * dens * stp * exp(-s * 0.025);
}
vec3 Ld = normalize(vec3(0.0, 1.0, -0.6));
float sl = dot(rd, Ld);
vec3 lp = rd - Ld * sl;
vec2 p2 = vec2(lp.x, dot(lp, normalize(cross(Ld, vec3(1.0, 0.0, 0.0))))) / max(length(lp), 1e-4);
float rays = vn(p2 * 5.0 + vec2(uTime * 0.04, 1.0)) * vn(p2 * 11.0 - vec2(0.0, uTime * 0.06) + 4.0);
rays = smoothstep(0.12, 0.6, rays) * smoothstep(-0.45, 0.5, sl) * (1.0 - smoothstep(0.6, 0.92, sl));
col += vec3(0.22, 0.85, 0.85) * rays * 0.3 * (1.0 - crestA * 0.8);
float dn = smoothstep(-0.95, -0.4, rd.y);
col += acc * 0.12 * (1.0 - crestA * 0.85) * mix(vec3(0.12, 0.42, 0.45), vec3(1.0), dn);
if (abs(rd.y) > 1e-3) {
float ph = fract(uTime * 0.06);
int nr = uQ > 0.5 ? 6 : 4;
for (int k = 0; k < 6; k++) {
if (k >= nr) break;
float dy = (float(k) + ph) * 3.2 + 0.6;
float tk = (-dy - ro.y) / rd.y;
if (tk <= 0.05 || tk > tmax) continue;
vec3 q = ro + rd * tk;
vec2 c = PC + vec2(0.0, -dy * 0.22);
float dd = length(q.xz - c) - PR * (0.78 + dy * 0.012);
float w = 0.035 + tk * gPix * 1.3;
float g = exp(-dd * dd / (w * w)) * min(1.0, 0.07 / w) + exp(-abs(dd) * 3.0) * 0.06;
float lf = smoothstep(0.6, 2.5, dy) * exp(-dy * 0.06) * (1.0 - smoothstep(13.0, 19.0, dy)) * smoothstep(2.0, 7.0, tk);
col += mix(MINT, vec3(1.0, 0.92, 0.75), 0.25) * g * lf * 0.9 * (1.0 - crestA);
}
}
for (int k = 0; k < 5; k++) {
float d = 1.3 + float(k) * 2.3;
vec3 q = (ro + rd * d) * 1.2;
q.y += uTime * 0.22; q.x += sin(uTime * 0.3 + float(k)) * 0.3;
vec3 c = floor(q);
float h = h12(c.xz + c.y * 7.13 + float(k) * 1.7);
vec3 f = fract(q) - 0.5 - 0.3 * (vec3(h12(c.xy), h, h12(c.zy)) - 0.5);
float tw = 0.55 + 0.45 * sin(uTime * 2.0 + h * 50.0);
col += mix(MINT, vec3(1.0), 0.3) * step(0.82, h) * exp(-dot(f, f) * 110.0) * 0.7 * tw * exp(-d * 0.07) * (1.0 - crestA);
}
return col;
}
vec2 wgrad(vec2 p, float fade){
vec2 g = vec2(0.0);
vec2 k;
k = vec2(1.3, 0.4);   g += 0.020 * k * cos(dot(k, p) - 1.1 * uTime);
k = vec2(-0.7, 1.6);  g += 0.014 * k * cos(dot(k, p) - 1.4 * uTime);
k = vec2(2.9, -1.7);  g += 0.007 * k * cos(dot(k, p) - 2.0 * uTime);
k = vec2(-3.7, -2.9); g += 0.005 * k * cos(dot(k, p) - 2.6 * uTime);
k = vec2(6.1, 4.3);   g += 0.0025 * k * cos(dot(k, p) - 3.3 * uTime);
g *= fade;
for (int i = 0; i < 4; i++) {
vec4 r = uRip[i];
float age = uTime - r.z;
if (r.w > 0.0 && age > 0.0 && age < 7.0) {
vec2 d = p - r.xy; float dist = length(d) + 1e-3;
float env = exp(-abs(dist - age * 1.5) * 2.4) * exp(-age * 0.5) * r.w;
g += (d / dist) * cos(dist * 9.0 - age * 13.5) * env * 0.085 * (0.4 + 0.6 * fade);
}
}
vec2 dp = p - PC; float pr = length(dp) + 1e-3;
if (pr > PR) g += (dp / pr) * cos(pr * 7.0 - uTime * 2.2) * 0.035 * exp(-(pr - PR) * 0.8);
return g;
}
float ripGlow(vec2 p){
float s = 0.0;
for (int i = 0; i < 4; i++) {
vec4 r = uRip[i];
float age = uTime - r.z;
if (r.w > 0.0 && age > 0.0 && age < 7.0) {
float dist = length(p - r.xy);
float fr = dist - age * 1.5;
float env2 = exp(-abs(fr) * 3.5) * exp(-age * 0.45) * r.w;
s += env2 * 0.8 * smoothstep(0.55, 1.0, cos(dist * 9.0 - age * 13.5)) + exp(-fr * fr * 60.0) * exp(-age * 0.5) * r.w * 0.9;
}
}
return s;
}
vec3 poolInterior(vec3 p, vec3 r, float fade){
float tF = (-D - p.y) / r.y;
float tX = abs(r.x) < 1e-4 ? 1e4 : ((r.x > 0.0 ? W : -W) - p.x) / r.x;
float tZ = abs(r.z) < 1e-4 ? 1e4 : ((r.z > 0.0 ? L : -L) - p.z) / r.z;
float t = min(tF, min(tX, tZ));
vec3 q = p + r * t;
vec2 uv; float fl = 0.0;
if (t == tF) { uv = q.xz; fl = 1.0; } else if (t == tX) uv = q.zy; else uv = q.xy;
vec2 tg = abs(fract(uv * 4.0) - 0.5);
float gw = FW(uv.x * 4.0) + FW(uv.y * 4.0);
float grout = smoothstep(0.46 - gw, 0.49, max(tg.x, tg.y)) * (1.0 - smoothstep(0.08, 0.35, gw));
vec3 base = vec3(0.62, 0.9, 0.92) * (0.9 + 0.1 * h12(floor(uv * 4.0)));
base = mix(base, vec3(0.38, 0.66, 0.7), grout * 0.7);
float c = caus(uv * 1.1, uTime * 0.9);
if (fl > 0.5) {
float lx = abs(fract(q.x + W) - 0.5);
float fx = FW(q.x) * 1.2 + 0.004, fz = FW(q.z) * 1.2 + 0.004;
float lane = (1.0 - smoothstep(0.1 - fx, 0.1 + fx, lx)) * (1.0 - smoothstep(L - 1.0 - fz, L - 1.0 + fz, abs(q.z)));
float tb = (1.0 - smoothstep(0.1 - fz, 0.1 + fz, abs(abs(q.z) - (L - 1.0)))) * (1.0 - smoothstep(0.42 - fx, 0.42 + fx, lx));
base = mix(base, vec3(0.02, 0.24, 0.17), max(lane, tb));
float pd = length(q.xz - PC);
base += MINT * exp(-pow(pd - PR, 2.0) * 60.0) * 0.8;
}
vec3 col = base * (0.42 + 1.25 * c * fade);
if (fl < 0.5) {
vec2 lp = vec2((fract(uv.x / 2.5) - 0.5) * 2.5, uv.y + D * 0.45);
col += vec3(0.8, 1.0, 1.0) * exp(-dot(lp, lp) * 22.0) * 3.0;
}
col *= vec3(0.5, 0.98, 1.05);
col = col * exp(-t * vec3(0.6, 0.16, 0.12)) + vec3(0.02, 0.42, 0.47) * (1.0 - exp(-t * 0.5));
return col;
}
vec3 shadeWater(vec3 p, vec3 rd, float t){
float fade = exp(-t * 0.035);
vec2 g = wgrad(p.xz, fade);
vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
vec3 rf = reflect(rd, n); rf.y = abs(rf.y);
vec3 refl = sky(rf, false);
float fres = 0.05 + 0.95 * pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
vec3 rr = refract(rd, n, 0.75);
float pd = length(p.xz - PC);
vec3 under = pd < PR ? abyss(vec3(p.x, -0.01, p.z), rr) * mix(0.35, 1.15, smoothstep(PR, PR * 0.2, pd)) + AQUA * 0.08 : poolInterior(p, rr, fade);
vec3 col = mix(under, refl, fres);
float sd = max(dot(rf, uSun), 0.0);
col += gSunC * 1.2 * pow(sd, 350.0) * 5.0 * fade * gDay;
vec2 gq = p.xz * vec2(9.0, 24.0), gc = floor(gq), gf = fract(gq) - 0.5;
float hh = h12(gc + floor(uTime * 2.5 + h12(gc + 3.1) * 9.0) * 0.173);
col += gSunC * pow(sd, 40.0) * step(0.88, hh) * exp(-dot(gf, gf) * 30.0) * 2.2 * fade * gDay;
float rg = ripGlow(p.xz);
col += (MINT * 0.85 + vec3(0.15)) * rg * 1.3 * (0.6 + 0.4 * fade);
float k = floor(p.x + 0.5);
float dx = abs(p.x - k);
float fx = FW(p.x) * 1.1 + 0.002;
float rope = (1.0 - smoothstep(0.045 - fx, 0.045 + fx, dx)) * step(abs(k), 2.5);
float fz = FW(p.z) + 0.002;
rope *= 1.0 - smoothstep(L - 0.08 - fz, L - 0.08 + fz, abs(p.z));
rope *= smoothstep(PR + 0.05, PR + 0.25, pd);
rope *= min(1.0, 0.09 / (0.09 + fx * 1.5)) * 0.4 + 0.6;
float sz = p.z * 3.2;
float seg = floor(sz);
float sw = FW(sz);
float bead = 0.65 + 0.35 * smoothstep(0.5, 0.2, abs(fract(sz) - 0.5));
float alt = smoothstep(0.5 - sw, 0.5 + sw, abs(fract(sz * 0.5) - 0.5) * 2.0);
alt = mix(alt, 0.5, smoothstep(0.2, 0.6, sw));
vec3 rcA = vec3(0.95, 0.97, 0.95), rcB = vec3(0.05, 0.42, 0.26);
if (abs(p.z) > L - 1.6) rcB = vec3(0.9, 0.3, 0.25);
vec3 rc = mix(rcB, rcA, alt);
rc *= vec3(0.45, 0.6, 0.6) + 0.25 * gDay;
col = mix(col, rc * bead + refl * 0.15, rope * fade);
float ring = pd - PR;
float rw = FW(pd) + 0.004;
col += step(pd, PR) * (MINT * exp(-pd * pd * 2.5) * 0.35 + vec3(1.0, 0.85, 0.6) * exp(-pd * pd * 12.0) * 0.25);
col += MINT * exp(-ring * ring / (rw * rw + 0.0006)) * 2.0 * min(1.0, 0.03 / (rw + 0.005)) + vec3(1.0, 0.8, 0.5) * exp(-ring * ring * 50.0) * 0.25;
float a = atan(p.z - PC.y, p.x - PC.x);
float d2 = pd - PR - 0.16;
float dash = smoothstep(0.35, 0.5, abs(fract(a * 3.8197 + uTime * 0.08) - 0.5));
col += MINT * exp(-d2 * d2 / (rw * rw + 0.00035)) * dash * 1.1 * min(1.0, 0.025 / (rw + 0.004));
float e = min(W - abs(p.x), L - abs(p.z));
float lw = 0.03 + t * gPix * 1.2;
col = mix(col, vec3(0.78, 0.96, 1.0), exp(-e / lw) * 0.7);
return col;
}
vec4 curtain(vec3 q, vec3 rd, vec3 n, float u){
float v = -q.y;
if (v < -0.02 || v > -CY) return vec4(0.0);
float t = uTime;
float det = 1.0 - smoothstep(0.3, 0.9, FW(u) * 11.0);
float n1 = mix(0.5, vn(vec2(u * 11.0, (v - t * 2.4) * 0.45)), det);
float n2 = vn(vec2(u * 3.0 + 7.0, (v - t * 1.6) * 0.18));
float rib = vn(vec2(u * 1.1 + 3.3, v * 0.05 - t * 0.04));
float br = smoothstep(2.4, 9.0, v);
float mask = mix(1.0, smoothstep(0.42 + 0.2 * br, 0.62 + 0.2 * br, rib * 0.8 + n2 * 0.35), smoothstep(1.2, 4.0, v));
float a = (0.26 + 0.55 * n1 * n2 + 0.2 * n1) * mask;
float spray = smoothstep(4.5, 11.5, v);
float sp = vn(vec2(u * 1.6 - 3.0, (v - t * 2.6) * 0.5)) * 0.65 + vn(vec2(u * 4.5, (v - t * 3.4) * 1.1)) * 0.35;
a = mix(a, (0.12 + 0.5 * sp) * mix(mask, 1.0, 0.6), spray);
a *= exp(-v * 0.03) * (1.0 - smoothstep(9.5, 13.8, v));
float fres = 0.04 + 0.96 * pow(1.0 - abs(dot(rd, n)), 4.0);
vec3 c = AQUA * (0.55 + 1.3 * n1 * n2) * exp(-v * 0.09) + MINT * pow(n1, 6.0) * 0.8;
c = mix(c, mix(vec3(0.45, 0.75, 0.8), vec3(0.85, 0.95, 1.0), sp) * (0.55 + 0.3 * gDay), spray * 0.75);
c += sky(reflect(rd, n), false) * fres * 0.6;
c += gSunC * max(dot(n, uSun), 0.0) * 0.35 * n1 * gDay;
float foam = (1.0 - smoothstep(0.0, 0.95, v)) * (0.55 + 0.7 * vn(vec2(u * 15.0, v * 5.0 - t * 4.5)) * det);
c += vec3(0.95, 1.0, 1.0) * foam * 1.1;
a = max(a, foam * 0.85);
vec2 gq = vec2(u * 24.0, (v - t * 7.0) * 4.0), gc = floor(gq), gf = (fract(gq) - 0.5) * vec2(1.0, 0.55);
float hh = h12(gc);
float drop = step(0.935, hh) * exp(-dot(gf, gf) * 45.0) * smoothstep(1.2, 4.5, v) * (1.0 - smoothstep(10.0, 13.0, v)) * det;
vec3 glint = mix(MINT, gSunC * 1.6, smoothstep(-0.2, 0.6, dot(n, uSun)) * gDay);
c += glint * drop * 2.2;
a = max(a, drop * 0.85);
return vec4(c, clamp(a, 0.0, 0.95));
}
vec4 curtainAt(vec3 ro, vec3 rd, float t){
vec3 q = ro + rd * t;
vec3 n; float u;
if (abs(abs(q.x) - W) < 1e-3 * (1.0 + t)) { n = vec3(sign(q.x), 0.0, 0.0); u = q.z; }
else { n = vec3(0.0, 0.0, sign(q.z)); u = q.x + 20.0; }
return curtain(q, rd, n, u);
}
vec3 background(vec3 ro, vec3 rd){
vec3 col;
float tl = 1e5;
int oct = uQ > 0.5 ? 5 : 4;
if (rd.y < -0.002) {
vec2 wind = vec2(uTime * 0.012, 0.0);
float t1 = (CY - 1.6 - ro.y) / rd.y;
vec3 p1 = ro + rd * t1;
float db = fbm(p1.xz * 0.06 + wind * 0.7 + 7.3, oct - 1);
vec3 under = mix(mix(vec3(0.1, 0.06, 0.17), vec3(0.03, 0.03, 0.09), uNight), mix(vec3(0.42, 0.24, 0.42), vec3(0.12, 0.1, 0.24), uNight), smoothstep(0.3, 0.75, db));
float t = (CY + 0.6 - ro.y) / rd.y; tl = t;
vec3 p = ro + rd * t;
vec2 cq = p.xz * 0.085 + wind;
float d = fbm(cq, oct);
float d2 = fbm(cq + vec2(0.0, -0.13), oct - 2);
vec2 rq = max(abs(p.xz) - vec2(W, L), 0.0);
float rd2 = length(rq);
d += exp(-rd2 * 0.45) * 0.22;
float lit = clamp((d - d2) * 4.5 + 0.45, 0.0, 1.0);
float puff = smoothstep(0.36, 0.7, d);
float thick = smoothstep(0.5, 0.95, d);
vec3 shade = mix(vec3(0.13, 0.08, 0.24), vec3(0.04, 0.04, 0.12), uNight);
vec3 body = mix(vec3(0.62, 0.36, 0.54), vec3(0.18, 0.15, 0.34), uNight);
vec3 cc = mix(shade, body, puff) * (1.0 - thick * 0.3);
float az = max(dot(normalize(rd.xz), vec2(0.0, -1.0)), 0.0);
cc += gSunC * lit * puff * (0.55 + 0.6 * pow(az, 8.0)) * gDay;
cc += gSunC * pow(az, 300.0) * (0.25 + 0.6 * puff) * gDay;
cc += gSunC * pow(1.0 - puff, 2.0) * puff * 2.2 * pow(az, 30.0) * gDay;
col = mix(under, cc, smoothstep(0.2, 0.6, puff + 0.25));
float glow = 1.0 + uNight * 0.8;
col += AQUA * (exp(-rd2 * 0.35) * 0.9 + exp(-rd2 * 0.08) * 0.25) * (0.6 + 0.4 * puff) * glow;
float fo = fbm(p.xz * 0.9 + vec2(0.0, uTime * 0.35), 3) + 0.4 * vn(p.xz * 2.5 - uTime * 0.6);
col += (MINT * 0.5 + vec3(0.42)) * smoothstep(0.55, 1.05, fo) * exp(-rd2 * 1.1) * 0.9;
col = mix(col, horizonCol(rd) * 0.95, 1.0 - exp(-t * 0.008));
} else col = sky(rd, true);
col = mix(col, horizonCol(rd) * 1.05 + gSunC * pow(max(dot(rd, uSun), 0.0), 20.0) * 0.4 * gDay, exp(-abs(rd.y) * 45.0) * 0.75);
col = withBank(col, rd);
col += ghostLanes(ro, rd, tl);
vec3 mist = vec3(0.0);
for (int i = 0; i < 3; i++) {
if (uQ < 0.5 && i > 1) break;
float y = -8.5 - float(i) * 1.8;
float tm = (y - ro.y) / rd.y;
if (tm > 0.0 && tm < tl) {
vec3 q = ro + rd * tm;
vec2 e = max(abs(q.xz) - vec2(W, L), 0.0);
float dd = length(e);
float nn = vn(q.xz * 0.8 + vec2(float(i) * 3.1, uTime * 0.35 + float(i)));
mist += exp(-dd * (1.1 - float(i) * 0.25)) * (0.3 + 0.9 * nn) * (0.5 + float(i) * 0.3);
}
}
col += (MINT * 0.45 + vec3(0.3, 0.32, 0.36)) * mist * 0.13;
return col;
}
vec2 slab(float o, float d, float lo, float hi){
float a = (lo - o) / d, b = (hi - o) / d;
return vec2(min(a, b), max(a, b));
}
vec3 render(vec3 ro, vec3 rd){
vec2 sx = slab(ro.x, rd.x, -W, W);
vec2 sz = slab(ro.z, rd.z, -L, L);
float tin = max(sx.x, sz.x), tout = min(sx.y, sz.y);
bool tube = tout > max(tin, 0.0);
vec2 sy = slab(ro.y, rd.y, YB, 0.0);
float bin = max(tin, sy.x), bout = min(tout, sy.y);
bool box = tube && bout > max(bin, 0.0) && bin > 0.0;
float covT = tube ? clamp((tout - max(tin, 0.0)) / (max(tin, 0.5) * gPix * 2.2), 0.0, 1.0) : 0.0;
float covB = box ? clamp((bout - bin) / (bin * gPix * 2.2), 0.0, 1.0) : 0.0;
vec3 col = background(ro, rd);
float tHit = 1e5;
if (tube && !box && tout > 0.0) {
vec4 c = curtainAt(ro, rd, tout);
col = mix(col, c.rgb, c.a * covT);
}
if (box) {
tHit = bin;
vec3 p = ro + rd * bin;
vec3 bc;
if (bin == sy.x && rd.y < 0.0) bc = shadeWater(p, rd, bin);
else if (bin == sy.x) {
vec2 e = vec2(W, L) - abs(p.xz);
float edge = min(e.x, e.y);
bc = vec3(0.05, 0.06, 0.09) + AQUA * (exp(-edge * 4.0) * 0.6 + exp(-abs(fract(edge * 1.2) - 0.5) * 30.0) * 0.12);
} else {
vec3 n = abs(abs(p.x) - W) < 1e-3 * (1.0 + bin) ? vec3(sign(p.x), 0.0, 0.0) : vec3(0.0, 0.0, sign(p.z));
float str = vn(vec2((n.x != 0.0 ? p.z : p.x) * 0.6, p.y * 9.0));
bc = vec3(0.72, 0.62, 0.58) * (0.85 + 0.15 * str);
bc *= vec3(0.25, 0.22, 0.32) + gSunC * max(dot(n, uSun), 0.0) * 0.9 * gDay;
}
col = mix(col, bc, covB);
}
if (tube && tin > 0.0) {
vec3 q = ro + rd * tin;
if (q.y < 0.0) {
vec4 c = curtainAt(ro, rd, tin);
col = mix(col, c.rgb, c.a * covT);
}
}
vec3 c0 = vec3(0.0, -1.0, 0.0);
vec3 sc = vec3(1.0, 1.0, W / L);
vec3 o2 = (ro - c0) * sc, d2 = normalize(rd * sc);
float tc = max(-dot(o2, d2), 0.0);
float dd = length(o2 + d2 * tc);
col += AQUA * (exp(-dd * 0.55) * 0.22 + exp(-dd * 2.0) * 0.12) * smoothstep(6.0, 14.0, length(ro - c0)) * (1.0 + uNight * 0.6);
for (int i = 0; i < 3; i++) {
float al = uOrbA[i];
if (al < 0.01) continue;
vec3 c = uOrb[i].xyz; float r = uOrb[i].w;
vec3 oc = ro - c;
float b = dot(oc, rd);
float perp = sqrt(max(dot(oc, oc) - b * b, 0.0));
float tcen = -b;
if (tcen > 0.0 && tcen < tHit && perp < r + tcen * gPix) {
float cov = clamp((r - perp) / (tcen * gPix * 1.4) + 0.5, 0.0, 1.0);
float pr = min(perp, r * 0.999);
vec3 n = normalize(oc + rd * (tcen - sqrt(r * r - pr * pr)));
float fres = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 4.0);
vec3 tr = sky(refract(rd, n, 0.72) * vec3(1.0, -1.0, 1.0), false) * vec3(0.55, 1.0, 1.0);
vec3 oc2 = mix(tr, sky(reflect(rd, n), false), fres);
oc2 += AQUA * max(-n.y, 0.0) * 0.9 + gSunC * pow(max(dot(reflect(rd, n), uSun), 0.0), 120.0) * 3.0 * gDay;
oc2 += MINT * pow(1.0 - abs(dot(rd, n)), 2.5) * 0.7 + AQUA * 0.15;
vec3 oc3 = mix(col, oc2, 0.55 + 0.4 * fres) + MINT * pow(1.0 - abs(dot(rd, n)), 6.0) * 0.4;
col = mix(col, oc3, cov * al);
}
}
col += gSunC * godrays(rd) * 0.75 * gDay;
return col;
}
void main(){
gSunC = mix(vec3(1.0, 0.6, 0.32), vec3(1.0, 0.42, 0.36), uNight);
gDay = 1.0 - 0.8 * uNight;
gPix = 2.0 * uTan / uRes.y;
gCrest = vec4(0.0);
vec2 uv0 = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 2.0;
vec2 du = vec2(0.0); float sr = 0.0;
for (int i = 0; i < 4; i++) {
vec4 r = uRip[i];
float age = uTime - r.z;
if (r.w < 0.0 && age > 0.0 && age < 4.0) {
vec2 d = uv0 - r.xy; float dist = length(d) + 1e-3;
float fr = dist - age * 0.6;
float wv = cos(dist * 30.0 - age * 18.0);
float env = exp(-abs(fr) * 12.0) * exp(-age * 0.8) * (-r.w);
du += (d / dist) * wv * env * 0.03;
sr += env * (0.3 + 0.7 * max(wv, 0.0)) + exp(-fr * fr * 1800.0) * exp(-age * 0.9) * (-r.w) * 0.8;
}
}
vec2 uv = uv0 + du - uShift;
vec3 rd = normalize(uRot * vec3(uv * uTan, 1.0));
vec3 col = uUnder > 0.5 ? abyss(uCam, rd) : render(uCam, rd);
col += (MINT * 0.8 + 0.2) * sr * 0.35;
col = mix(col, vec3(0.75, 1.0, 0.95), uDip * 0.55);
vec3 raw = max(col, 0.0);
col = 1.0 - exp(-col * 1.35);
vec2 sc = gl_FragCoord.xy / uRes - 0.5;
col *= 1.0 - dot(sc, sc) * 0.55;
float inv = 0.0;
for (int i = 0; i < 10; i++) {
vec2 d = max(abs(uv0 - uShade[i].xy) - uShade[i].zw, 0.0);
inv = max(inv, exp(-dot(d, d) * uShadeK) * uShadeL[i]);
}
if (inv > 0.0) {
float l = lum(col), x = l * inv;
x *= x;
float s = pow(1.0 + x * x, -0.25);
vec3 m = mix(raw * pow(l / max(lum(raw), 1e-4), 0.4545), col, s);
col = m * pow(l * s / max(lum(m), 1e-5), 0.4545);
}
col += (h12(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
if (uUnder > 0.5) col = col * (1.0 - gCrest.a) + gCrest.rgb;
gl_FragColor = vec4(col, 1.0);
}
`;

  function create(canvas, o) {
    o = o || {};
    var gl = null;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: o.power || 'default' });
    } catch (e) { gl = null; }
    if (!gl) { doc.classList.add('c-nogl'); return null; }

    var S = { pos: [8.4, 6.4, 18.6], look: [0, -2, -2], tan: 0.52, shift: [0, 0], night: 0, dip: 0, par: { tx: 0, ty: 0 }, time: 14, aspect: 1, live: false, fixed: pScale != null && !pFlow };
    var scale = pScale || o.scale || 1, minScale = pScale || o.minScale || 0.35, maxScale = pScale || o.maxScale || scale, startScale = scale;
    var quality = pQ != null ? pQ : o.quality || 0, boost = !!o.boost && pQ == null, boosted = false;
    var cap = o.fps || 0, budget = 1 / (cap || 60);
    var ready = false, probing = true, lost = false, dead = false, frozen = false, drawn = false, shownOnce = false, shown = !document.hidden, onScreen = true;
    var U = {}, tex = null, crestCv = null, crestT = 0, crestOn = 0;
    var cssW = 0, cssH = 0, W = 1, H = 1;
    var rot = new Float32Array(9), px = 0, py = 0;
    var rips = new Float32Array(16), ripI = 0, ripAt = 0;
    var orbs = new Float32Array(12), orbA = new Float32Array([1, 1, 1]);
    var clear = [], shades = [], stale = true, rects = [], rectsAt = 0;
    var shaded = [], shade = new Float32Array(40), shadeL = new Float32Array(10);
    var raf = 0, last = 0, winAt = 0, calls = 0, draws = 0, strikes = 0, fast = 0, good = 0, hold = 2, tried = false;

    function calm() { return reduced || !!o.still || frozen; } // kalıcı durağan: tek kare

    /* ---------- program: derleme arka planda biter, ilk boyamayı tutmaz ---------- */
    function build() {
      var hasD = !!gl.getExtension('OES_standard_derivatives'); // türev varsa çizgiler analitik yumuşatılır
      var par = gl.getExtension('KHR_parallel_shader_compile');
      var prog = gl.createProgram(), fs;
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, (hasD ? '#extension GL_OES_standard_derivatives : enable\n#define HAS_D 1\n' : '') + FRAG]].forEach(function (s) {
        fs = gl.createShader(s[0]);
        gl.shaderSource(fs, s[1]);
        gl.compileShader(fs);
        gl.attachShader(prog, fs);
      });
      gl.linkProgram(prog);
      requestAnimationFrame(function wait() {
        if (lost) return;
        if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) { setTimeout(wait, 40); return; }
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          if (!shownOnce) { dead = true; doc.classList.add('c-nogl'); }
          if (window.console) console.warn('Sahne başlatılamadı; durağan görünüm kullanılıyor.', gl.getProgramInfoLog(prog) || gl.getShaderInfoLog(fs));
          return;
        }
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        UNIFORMS.forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
        tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        gl.uniform1i(U.uCrest, 0);
        if (crestCv) crest();
        ready = true;
        measure();
        sync();
      });
    }

    /* ---------- arma: derinde, değiştirilmeden bir doku olarak ---------- */
    function crest() {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, crestCv);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      crestT = 1;
      redraw();
    }
    if (o.crest && me && me.src) {
      var img = new Image();
      img.onload = function () {
        // yalnızca mip-map için ikinin kuvveti bir tuvale ortalanır (ölçeklenir; çizimi ve rengi değişmez)
        var n = 512, h = n * 0.94, w = h * img.naturalWidth / img.naturalHeight;
        crestCv = document.createElement('canvas');
        crestCv.width = crestCv.height = n;
        var c2 = crestCv.getContext('2d');
        c2.imageSmoothingQuality = 'high';
        c2.drawImage(img, (n - w) / 2, (n - h) / 2, w, h);
        if (ready) crest();
      };
      img.src = new URL('arma.png', me.src).href;
    }

    /* ---------- boyut ---------- */
    function measure() {
      cssW = canvas.clientWidth;
      cssH = canvas.clientHeight;
      stale = true;
      redraw();
    }
    function fit() {
      // durağan karede hareketin gizlediği pürüz görünür: tek kare daha keskin çizilir (en çok ~1.6 MP)
      var s = calm() && !frozen && !S.fixed ? Math.min(maxScale, Math.sqrt(1.6e6 / (cssW * cssH))) : scale;
      var w = Math.max(1, Math.round(cssW * s)), h = Math.max(1, Math.round(cssH * s));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      if (W !== w || H !== h) gl.viewport(0, 0, W = w, H = h);
      S.aspect = w / h;
    }

    /* ---------- korunan öğeler. keepClear: su küreleri bu öğelerin üstüne binmez. shade: kökün içindeki, kendi zemini
       olmayan yazıların arkasında sahnenin parlaklığı, yazının karşıtlığı korunacak kadar kısılır (4,5:1; büyük yazıda
       3:1); üstteki tülün payı (ayar.scrim öğesinin `color` değeri) hesaba katılır. ---------- */
    // kökteki çıplak yazı satırları → [öğe, tuvalde izin verilen en yüksek parlaklık]
    function bare(root, veil) {
      var out = [], walk = document.createTreeWalker(root, 4), b = canvas.getBoundingClientRect(), miss = 0, n, e, a, p, cs, q, t, g, size, need, i;
      while ((n = walk.nextNode()) && out.length < 8 && miss < 24) {
        if (!n.nodeValue.trim()) continue;
        e = n.parentElement;
        q = e.getBoundingClientRect();
        if (q.width < 4) continue;
        if (q.top > b.bottom || q.bottom < b.top) { miss++; continue; }
        for (a = e; a !== root; a = a.parentElement) {
          cs = getComputedStyle(a);
          if (tone(cs.backgroundColor)[1] > 0.3 || (cs.backgroundImage !== 'none' && !/text/.test(cs.webkitBackgroundClip))) break;
        }
        if (a !== root) continue;
        cs = getComputedStyle(e);
        t = tone(cs.color);
        size = parseFloat(cs.fontSize);
        // saydam renk = geçiş dolgulu başlık: dolgunun en koyu durağı yazının rengi sayılır
        if (t[1] < 0.5) {
          g = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(function (c) { return tone(c)[0]; });
          t = [g.length ? Math.min.apply(null, g) : 0.55];
        }
        // yazının arkasında izin verilen parlaklık
        need = (t[0] + 0.05) / (size >= 24 || (size >= 18.6 && cs.fontWeight >= 700) ? 3 : 4.5) - 0.05;
        if (need < 0.02) continue;
        // biraz pay bırakılır; tülün altındaki tuvalde karşılığı
        need = Math.pow(Math.max(0.2, (Math.pow(need * 0.9, 1 / 2.2) - veil[1] * Math.pow(veil[0], 1 / 2.2)) / (1 - veil[1])), 2.2);
        // satır içi parçalar ve aynı satırdaki komşular (ör. kırıntı yolu) tek kutuda toplanır
        for (p = e.parentElement; p !== root && (cs.display === 'inline' || p.offsetHeight <= e.offsetHeight + 16); p = e.parentElement) {
          e = p;
          cs = getComputedStyle(e);
        }
        for (i = 0; i < out.length && out[i][0] !== e; i++);
        out[i] = [e, Math.min(need, out[i] ? out[i][1] : 9)];
      }
      return out;
    }

    // yerler saniyede dört kez ölçülür; öğe listeleri yalnızca yerleşim değişince yenilenir
    function survey() {
      var now = performance.now(), b, range, n = 0, v;
      if (!stale && now - rectsAt < 250) return;
      rectsAt = now;
      b = canvas.getBoundingClientRect();
      range = document.createRange();
      rects = [];
      function add(el, w) {
        range.selectNodeContents(el);
        var q = range.getBoundingClientRect();
        if (q.width && q.height) rects.push([q.left - b.left, q.top - b.top, q.right - b.left, q.bottom - b.top, w]);
        return q;
      }
      clear.forEach(function (c) {
        if (stale) c.els = document.querySelectorAll(c.sel);
        for (var j = 0; j < c.els.length; j++) add(c.els[j], c.w);
      });
      if (stale) {
        v = o.scrim ? tone(getComputedStyle(o.scrim).color) : [0, 0];
        if (v[1] > 0.8) v = [0, 0];
        shaded = [];
        shades.forEach(function (root) { shaded = shaded.concat(bare(root, v)); });
      }
      shadeL.fill(0);
      shaded.forEach(function (c) {
        var q = add(c[0]);
        if (!q.width || n > 9) return;
        // gölgelendiricinin ekran birimi: yarım tuval yüksekliği, merkez ortada
        shade.set([(q.left + q.right - b.left * 2 - b.width) / b.height, (b.height + b.top * 2 - q.top - q.bottom) / b.height, (q.width + 20) / b.height, (q.height + 12) / b.height], n * 4);
        shadeL[n++] = 1 / c[1];
      });
      stale = false;
    }

    /* ---------- su küreleri ---------- */
    function orbStep(dt) {
      var i, k;
      for (i = 0; i < 3; i++) {
        var t = S.time, rad = 0.28 + 0.14 * i;
        var c = [Math.sin(t * 0.13 + i * 2.1) * 2.1, 1.5 + i * 0.55 + 0.35 * Math.sin(t * 0.5 + i * 1.7), -1.5 + Math.cos(t * 0.11 + i * 2.4) * 4.2];
        orbs.set([c[0], c[1], c[2], rad], i * 4);
        var v = [c[0] - S.pos[0], c[1] - S.pos[1], c[2] - S.pos[2]], z = dot(v, rot, 6), want = z > -1 ? 0 : 1;
        if (z > 0.2) {
          var x = cssW / 2 + (dot(v, rot, 0) / (z * S.tan) + S.shift[0]) * cssH / 2;
          var y = cssH / 2 - (dot(v, rot, 3) / (z * S.tan) + S.shift[1]) * cssH / 2;
          var pr = rad / (z * S.tan) * cssH / 2 * 1.15 + 10;
          want = 1 - smooth(0.08, 0.13, pr / cssH); // merceğin dibindeki dev küre görüntüyü boğmasın
          for (k = 0; k < rects.length; k++) {
            var q = rects[k], w = q[4] ? q[4]() : 1;
            if (w < 0.02) continue;
            var dx = Math.max(q[0] - x, 0, x - q[2]), dy = Math.max(q[1] - y, 0, y - q[3]);
            want = Math.min(want, 1 - w * (1 - smooth(0, 56, Math.sqrt(dx * dx + dy * dy) - pr)));
          }
        }
        orbA[i] += (want - orbA[i]) * (S.live && !S.fixed ? Math.min(1, dt * 7) : 1);
      }
    }

    /* ---------- imleç / dokunuş dalgacıkları ---------- */
    function ripple(cx, cy, amp) {
      if (!S.live) return;
      var b = canvas.getBoundingClientRect();
      if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) return;
      amp *= o.ripple || 1;
      var u = ((cx - b.left) / b.width - 0.5) * 2 * b.width / b.height, v = (0.5 - (cy - b.top) / b.height) * 2;
      var x = (u - S.shift[0]) * S.tan, y = (v - S.shift[1]) * S.tan;
      var d = norm([rot[0] * x + rot[3] * y + rot[6], rot[1] * x + rot[4] * y + rot[7], rot[2] * x + rot[5] * y + rot[8]]);
      var hit = [u, v, S.time, -amp]; // suyu ıskalarsa (gök, bulut, derin) görüntünün kendisi dalgalanır
      if (S.pos[1] > 0 && d[1] < -1e-3) {
        var t = -S.pos[1] / d[1], wx = S.pos[0] + d[0] * t, wz = S.pos[2] + d[2] * t;
        if (Math.abs(wx) <= 3 && Math.abs(wz) <= 7.5) hit = [wx, wz, S.time, amp];
      }
      rips.set(hit, ripI * 4);
      ripI = (ripI + 1) % 4;
    }
    function trail(x, y) {
      var now = performance.now();
      if (now - ripAt > 260) { ripAt = now; ripple(x, y, 0.55); }
    }
    // sayfa içeriği tuvalin üstünde durduğu için pencere dinlenir; tuvalin dışındaki noktalar yok sayılır
    window.addEventListener('pointermove', function (e) {
      if (!S.live) return;
      if (e.pointerType === 'mouse') { S.par.tx = (e.clientX / window.innerWidth - 0.5) * 2; S.par.ty = (e.clientY / window.innerHeight - 0.5) * 2; }
      trail(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', function (e) { if (S.live && e.touches[0]) trail(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    window.addEventListener('pointerdown', function (e) { ripple(e.clientX, e.clientY, 1); }, { passive: true });
    doc.addEventListener('pointerleave', function () { S.par.tx = S.par.ty = 0; });
    // kaydırırken korunan yazıların yeri her karede ölçülür: kısılan bölge yazının peşinden gecikmeyle gelmesin
    window.addEventListener('scroll', function () { rectsAt = 0; }, { passive: true });

    /* ---------- çizim ---------- */
    function draw(dt) {
      var f = norm([S.look[0] - S.pos[0], S.look[1] - S.pos[1], S.look[2] - S.pos[2]]), r = norm(cross(f, UP)), u = cross(r, f), a = o.parallax || 0;
      if (a) {
        // bakış kayması: hedefin çevresinde küçük bir dönüş
        f = norm([f[0] + (r[0] * px - u[0] * py) * a, f[1] + (r[1] * px - u[1] * py) * a, f[2] + (r[2] * px - u[2] * py) * a]);
        r = norm(cross(f, UP));
        u = cross(r, f);
      }
      rot.set([r[0], r[1], r[2], u[0], u[1], u[2], f[0], f[1], f[2]]);
      survey();
      if (S.pos[1] > 0) orbStep(dt);
      crestOn = S.live && !S.fixed ? Math.min(crestT, crestOn + dt * 1.5) : crestT;
      var nt = pNight != null ? pNight : S.night, el = 0.045 - 0.09 * smooth(0.1, 0.9, nt);
      gl.uniform2f(U.uRes, W, H);
      gl.uniform1f(U.uTime, S.time);
      gl.uniform3f(U.uCam, S.pos[0], S.pos[1], S.pos[2]);
      gl.uniformMatrix3fv(U.uRot, false, rot);
      gl.uniform1f(U.uTan, S.tan);
      gl.uniform2f(U.uShift, S.shift[0], S.shift[1]);
      gl.uniform4fv(U.uRip, rips);
      gl.uniform1f(U.uUnder, S.pos[1] < 0 ? 1 : 0);
      gl.uniform1f(U.uNight, nt);
      gl.uniform3f(U.uSun, 0, Math.sin(el), -Math.cos(el));
      gl.uniform4fv(U.uOrb, orbs);
      gl.uniform1fv(U.uOrbA, orbA);
      gl.uniform1f(U.uQ, calm() && !frozen && pQ == null ? 1 : quality);
      gl.uniform1f(U.uDip, S.dip);
      gl.uniform1f(U.uCrestOn, crestOn);
      gl.uniform4fv(U.uShade, shade);
      gl.uniform1fv(U.uShadeL, shadeL);
      gl.uniform1f(U.uShadeK, cssH * cssH * 0.0001); // kısma, kutunun ~40 px dışında yarıya iner
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* ---------- uyarlanır çözünürlük: saniyede bir, kare aralığına göre ---------- */
    function adapt(now) {
      draws++;
      if (now < winAt) { calls = draws = 0; return; }
      var span = (now - winAt) / 1000;
      if (span < 1) return;
      var perDraw = span / draws, perCall = span / calls;
      winAt = now;
      calls = draws = 0;
      if (perDraw > budget * 1.4) {
        fast = good = 0;
        if (tried) { hold = Math.min(64, hold * 2); tried = false; } // deneme tutmadı: bir sonrakini daha geç yap
        if (boosted) { quality = 0; boosted = boost = false; }
        else if (scale > minScale) scale = Math.max(minScale, scale * clamp(Math.sqrt(budget * 1.2 / perDraw), 0.5, 0.9));
        else if (quality > 0 && pQ == null) quality = 0;
        else if (o.freeze && ++strikes > 1) { frozen = true; scale = startScale; sync(); redraw(); }
      } else {
        strikes = 0;
        tried = false; // son deneme tuttu
        if (perCall > (cap ? 0.02 : 0.0145)) {
          fast = 0;
          // sınırsız sahne (ana sayfa) 60 Hz'de buraya düşer: bir takılmadan sonra, art arda iyi geçen saniyelerin
          // ardından başlangıç ölçeğine doğru adım adım geri çıkar; tutmazsa bekleme iki katına çıkar (en çok 64 sn)
          if (!cap && scale < startScale && ++good >= hold) { scale = Math.min(startScale, scale * 1.15); good = 0; tried = true; }
          else if (!cap && scale >= startScale && hold > 2 && ++good >= 20) { hold = 2; good = 0; } // başlangıç ölçeği 20 sn tuttu: bekleme sıfırlanır
        }
        else if (scale < maxScale) scale = Math.min(maxScale, scale * 1.08);
        else if (boost && ++fast > 2) { quality = 1; boosted = true; }
      }
    }

    /* ---------- döngü: ekran dışında, sekme gizliyken ve durağan kipte çalışmaz ---------- */
    function frame(now) {
      raf = S.live ? requestAnimationFrame(frame) : 0;
      if (!ready || !cssW || !cssH) return;
      var el = last ? (now - last) / 1000 : 0.016;
      calls++;
      // kare hızı sınırı; sınır verilmemiş sahne de yüksek tazelemeli ekranda (90 Hz üstü) her kareyi çizmez: 120 → 60, 144 → 72
      if (S.live && last && el < (cap ? budget - 0.004 : 0.0105)) return;
      last = S.live ? now : 0;
      var dt = Math.min(0.1, el);
      if (S.live) S.time += dt;
      px += (S.par.tx - px) * Math.min(1, dt * 3);
      py += (S.par.ty - py) * Math.min(1, dt * 3);
      fit();
      if (o.onFrame) o.onFrame(dt);
      draw(dt);
      if (!drawn) { drawn = shownOnce = true; doc.classList.add('c-gl'); }
      if (S.live && !S.fixed) adapt(now);
    }
    function redraw() {
      if (ready && !raf) raf = requestAnimationFrame(frame);
    }
    function sync() {
      var want = ready && !probing && shown && onScreen && !calm();
      if (want !== S.live) {
        S.live = want;
        last = 0;
        winAt = performance.now() + 700; // açılıştaki ve dönüşteki takılmalar ölçüme girmesin
        if (!want) { cancelAnimationFrame(raf); raf = 0; }
      }
      if (want || calm()) redraw();
    }

    // ekranın kare aralığı ilk on boş kareden ölçülür, döngü ondan sonra başlar: pil tasarrufunda 30 kare/sn'ye inen
    // tarayıcıda hedef de ona iner (yoksa çözünürlük boşuna en alta düşer)
    (function probe(prev, n, gap) {
      requestAnimationFrame(function (t) {
        if (prev) gap = Math.min(gap, (t - prev) / 1000);
        if (n) return probe(t, n - 1, gap);
        budget = clamp(gap * 0.95, budget, 0.034);
        probing = false;
        if (!calm()) sync();
      });
    })(0, 10, 1);
    document.addEventListener('visibilitychange', function () { shown = !document.hidden; sync(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { onScreen = en[en.length - 1].isIntersecting; sync(); }).observe(canvas);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(canvas);
    else window.addEventListener('resize', measure);
    onRm(sync);
    // Bağlam ilk kareden SONRA kaybolursa yalnızca c-gl kalkar: tuval gizlenir, poster geri gelir, yerleşim değişmez
    // (c-nogl oturumun ortasında eklenmez; ana sayfa o sınıfla yolculuğunu tek ekrana indirir, sayfa sıçrardı).
    // Hiç kare çizilemeden kaybolursa bu, WebGL'in baştan olmaması sayılır: c-nogl eklenir ve oturum boyunca kalır.
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); // geri gelebilsin
      lost = true;
      ready = drawn = false;
      sync();
      doc.classList.remove('c-gl');
      if (!shownOnce) { dead = true; doc.classList.add('c-nogl'); }
    });
    canvas.addEventListener('webglcontextrestored', function () {
      if (dead) return;
      lost = false;
      build();
    });

    S.redraw = redraw;
    S.keepClear = function (selector, weight) { clear.push({ sel: selector, w: weight, els: [] }); stale = true; };
    S.shade = function (root) { if (root) shades.push(root); stale = true; };
    // yazı tipi gelince kutular değişir
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { stale = true; redraw(); });
    build();
    return S;
  }

  window.CSKScene = { create: create };

  /* ---------- iç sayfa pencereleri: <div class="c-backdrop" data-c-scene="shot" data-c-…> (bkz. theme.mjs, shots.mjs) ----------
     Ucuz ayar: düşük başlangıç ölçeği, ayrıntı 0 (cihaz hızlıysa 1), en çok 30 kare/sn; yetmezse tek karede donar.
     Sayfa başlığındaki yazıların arkası kendiliğinden kısılır (shade); tülün koyuluğu .c-backdrop__scrim'den okunur.
     Kamera: data-c-cam / data-c-look / data-c-fov; data-c-shift="x,y" bakılan noktayı ekranda kaydırır (x: yarım pencere
     genişliği, y: yarım pencere yüksekliği). Dar pencere (telefon) için ayrı kadraj verilebilir: data-c-cam-n / -look-n /
     -fov-n / -shift-n; pencerenin en/boy oranı 0.75'in altında o, 1.25'in üstünde geniş kadraj, arası ikisinin karışımıdır.
     Dar kadraj verilmemişse aynı kamera kullanılır, görüş açısı en çok 1.5 katına genişler.
     data-c-drift: kameranın çok yavaş süzülmesi (ilk kare tam verilen konumdur). data-c-crest="0": derinde arma yok. */
  (window.__cskSuSahne = function () { [].forEach.call(document.querySelectorAll('[data-c-scene="shot"]:not([data-c-on])'), function (el) {
    el.setAttribute('data-c-on', '');
    var canvas = el.querySelector('.c-backdrop__gl'), d = el.dataset;
    if (!canvas) return;
    var cam = nums(d.cCam), look = nums(d.cLook), shift = nums(d.cShift), fov = +d.cFov || 0.52, drift = +d.cDrift || 0;
    var camN = nums(d.cCamN), lookN = nums(d.cLookN), shiftN = nums(d.cShiftN), fovN = +d.cFovN || 0;
    var two = camN.length > 2 || lookN.length > 2 || shiftN.length > 1 || fovN > 0;
    if (camN.length < 3) camN = cam;
    if (lookN.length < 3) lookN = look;
    if (shiftN.length < 2) shiftN = two ? [0, 0] : shift;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5), small = Math.min(window.innerWidth, window.innerHeight) < 600;
    var S = create(canvas, {
      scale: dpr * (small ? 0.5 : 0.55), minScale: 0.34, maxScale: dpr * 0.8, quality: 0, boost: true, fps: 30, freeze: true,
      still: d.cLive === '0', crest: cam[1] < 0 && d.cCrest !== '0', parallax: 0.02, ripple: 0.55,
      scrim: el.querySelector('.c-backdrop__scrim'),
      onFrame: function () {
        var k = smooth(0.75, 1.25, S.aspect), t = S.time - 14; // k: 0 = dar kadraj … 1 = geniş kadraj
        function mix(n, w, i) { return n[i] + (w[i] - n[i]) * k; }
        var c = [mix(camN, cam, 0), mix(camN, cam, 1), mix(camN, cam, 2)], y = c[1] + Math.sin(t * 0.13) * 0.3 * drift;
        if (y * c[1] < 0.5 * c[1] * c[1]) y = c[1] * 0.5; // süzülme kamerayı su yüzeyine yaklaştırmaz
        S.pos = [c[0] + Math.sin(t * 0.09) * 0.9 * drift, y, c[2] + Math.sin(t * 0.05) * 1.2 * drift];
        S.look = [mix(lookN, look, 0) + Math.sin(t * 0.07) * 0.8 * drift, mix(lookN, look, 1), mix(lookN, look, 2)];
        var wide = fov * clamp(0.95 / S.aspect, 1, 1.5);
        S.tan = fovN ? fovN + (wide - fovN) * k : wide;
        S.shift = [(shiftN[0] || 0) * S.aspect + ((shift[0] || 0) - (shiftN[0] || 0)) * S.aspect * k, (shiftN[1] || 0) + ((shift[1] || 0) - (shiftN[1] || 0)) * k];
      }
    });
    if (!S) return;
    S.night = +d.cNight || 0;
    S.keepClear('.site-header__actions');
    if (el.id === 'csk-su-acilis') { S.shade(el.parentElement); return; }
    S.shade(document.querySelector('.csk-toplinks') || document.querySelector('.site-header')); S.shade(document.querySelector('#cs-cover')); S.shade(document.querySelector('#csk-ders-yolu'));
    S.shade(document.querySelector('main'));
  }); })();
})();
