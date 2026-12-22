/* Tema C · küçük arayüz davranışları. Bağımlılık yok; bu dosya hiç çalışmasa da site eksiksizdir.
   1) <html> durum sınıfları: c-js (betikler çalışıyor; sayfa başındaki satır içi betik de ekler, bkz. theme.mjs),
      c-ready (ilk kareler çizildi → üst bandın geçişleri açılır), c-scrolled (sayfa kaydırıldı → üst bant cam olur;
      bu betik gelene kadar satır içi betik tutar).
   2) Pencerenin kaydırma çubuğu tema renklerini alır (renkler css/00-tokens.css'ten okunur).
   3) Araçlar sayfası: yana kayan geçiş şeridinde odaklanan etiket görünür yere kaydırılır; şerit sayfanın sonunda çekilir.
   4) Belirme: ekranın altında kalan bölüm parçaları görünür olunca yumuşakça gelir. Gizli durum yalnızca buradan,
      yalnızca yüklenince ekranda OLMAYAN öğelere eklenir; hareket azaltılmışsa ya da IntersectionObserver yoksa hiç eklenmez. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var body = document.body;
  if (!body || !body.classList.contains('theme-c')) return;
  doc.classList.add('c-js');
  // üst bandın geçişleri ilk çizimden sonra açılır: c-js'in eklenmesi açılışta bir geçiş başlatmasın (css/10-chrome.css)
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      doc.classList.add('c-ready');
    });
  });

  // ---- 1) kaydırma durumu ----
  var SCROLLED_AFTER = 12; // px
  var ticking = false;
  function readScroll() {
    ticking = false;
    doc.classList.toggle('c-scrolled', (window.pageYOffset || doc.scrollTop || 0) > SCROLLED_AFTER);
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(readScroll);
  }
  readScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pageshow', readScroll);
  window.CSKSite = true; // sayfa başındaki satır içi betiğe işaret: kaydırma durumu izleniyor, c-js kalabilir

  // ---- 2) kaydırma çubuğu ----
  try {
    var cs = window.getComputedStyle(body);
    var thumb = cs.getPropertyValue('--k-teal').trim();
    var track = cs.getPropertyValue('--k-abyss').trim();
    if (thumb && track) doc.style.scrollbarColor = thumb + ' ' + track;
  } catch (e) {
    /* renkler okunamazsa tarayıcının koyu çubuğu kalır */
  }

  // ---- 3) Araçlar: yana kayan geçiş şeridi ----
  // Odaklanan etiket şeridin sönen sağ ucunda (css/44-tools-blog-legal.css: 36px) ya da sol kenarın dışında kalmasın.
  var jump = document.querySelector('.tool-jump__inner');
  if (jump) {
    jump.addEventListener('focusin', function (e) {
      var chip = e.target && e.target.closest ? e.target.closest('a') : null;
      if (!chip) return;
      window.requestAnimationFrame(function () {
        if (jump.scrollWidth <= jump.clientWidth) return; // şerit sığıyor: kaydırılacak bir şey yok
        var b = jump.getBoundingClientRect(), c = chip.getBoundingClientRect();
        var over = c.right - (b.right - 42), under = b.left + 6 - c.left;
        if (under > 0) jump.scrollLeft -= under;
        else if (over > 0) jump.scrollLeft += Math.min(over, -under); // etiketin başı görünür kalsın
      });
    });
    // Sayfanın sonu: son araç grubundan sonraki bölüm (kapanış çağrısı) şeridin altına gelince atlanacak yer kalmaz;
    // şerit çağrının üstünde asılı durmasın diye çekilir (css/44-tools-blog-legal.css: .is-past). Odak şeritteyse
    // görünür kalır. Ölçü: bölümün başı pencerenin üst beşte birine girdi mi. Konum kaydırmada, pencere ve içerik
    // boyu değişince yeniden okunur (karede en çok bir kez). Kesişim gözlemcisi kullanılmaz: sayfa sonundan başa tek
    // hamlede dönülünce (Home tuşu, başa dön hareketi) bölüm gözlem alanını atlar, gözlemci haber vermez, şerit
    // sayfanın başında gizli kalırdı; başka bir sayfaya gömülü önizlemede kök payı da uygulanmaz.
    var bar = jump.parentElement, groups = document.querySelectorAll('.tool-group');
    var end = groups.length ? groups[groups.length - 1].nextElementSibling : null;
    if (end) {
      var past = false, queued = 0;
      var showBar = function () { bar.classList.toggle('is-past', past && !bar.contains(document.activeElement)); };
      var measure = function () {
        queued = 0;
        // görüntülenmeyen bölümün kutusu 0,0'dır: "geçildi" sayılıp şeridi sayfanın tamamında gizlemesin
        past = end.getClientRects().length > 0 && end.getBoundingClientRect().top < window.innerHeight * 0.2;
        showBar();
      };
      var queue = function () { if (!queued) queued = window.requestAnimationFrame(measure); };
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      if ('ResizeObserver' in window) new ResizeObserver(queue).observe(end.parentElement); // araç çerçevesi boy değiştirdi
      queue();
      bar.addEventListener('focusin', showBar);
      bar.addEventListener('focusout', function () { window.setTimeout(showBar, 0); });
    }
  }

  // ---- 4) belirme ----
  var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if ((rm && rm.matches) || !('IntersectionObserver' in window)) return;

  var SKIP = '.c-track, .c-stage, [data-c-noreveal]'; // ana sayfa yolculuğu kendi hareketini yönetir
  var main = document.querySelector('main');
  if (!main) return;

  // Birim: bölüm kabının doğrudan çocukları (başlık, liste, panel); ızgaralarda kartların kendisi.
  var units = [];
  function add(el) {
    if (el.nodeType !== 1 || units.indexOf(el) >= 0) return;
    if (el.closest(SKIP) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName)) return;
    units.push(el);
  }
  var containers = main.querySelectorAll('.section > .container');
  for (var i = 0; i < containers.length; i++) {
    var kids = containers[i].children;
    for (var j = 0; j < kids.length; j++) {
      var kid = kids[j];
      if (kid.classList.contains('grid') && kid.children.length > 1) {
        for (var k = 0; k < kid.children.length; k++) add(kid.children[k]);
      } else {
        add(kid);
      }
    }
  }
  var marked = main.querySelectorAll('[data-c-reveal]');
  for (var m = 0; m < marked.length; m++) add(marked[m]);
  if (!units.length) return;

  var vh = window.innerHeight || doc.clientHeight;
  var pending = [];
  for (var u = 0; u < units.length; u++) {
    // yüklenince ekranda olan (ya da ekranın üstünde kalan) öğeye dokunulmaz
    if (units[u].getBoundingClientRect().top > vh * 0.96) pending.push(units[u]);
  }
  if (!pending.length) return;

  var seen = false;
  var io = null;

  // Geçiş bitince sınıflar kaldırılır: öğe bileşenin kendi geçişlerine (üzerine gelme) geri döner.
  function clean(el) {
    el.classList.remove('c-reveal', 'is-in');
    el.style.removeProperty('--c-reveal-delay');
  }

  function show(el, delay) {
    if (!el.classList.contains('c-reveal') || el.classList.contains('is-in')) return;
    if (io) io.unobserve(el);
    if (delay) el.style.setProperty('--c-reveal-delay', delay + 'ms');
    el.classList.add('is-in');
    window.setTimeout(function () {
      clean(el);
    }, 900 + (delay || 0));
  }

  function showAll() {
    for (var n = 0; n < pending.length; n++) {
      if (io) io.unobserve(pending[n]);
      clean(pending[n]);
    }
  }

  // Kök yukarı doğru çok uzatılır: ekranın üstünde kalan (hızlı kaydırmada ya da sayfa sonuna atlamada geçilen)
  // birimler de "kesişiyor" sayılır ve beklemeden, hareketsiz görünür.
  io = new IntersectionObserver(
    function (entries) {
      seen = true;
      var order = 0;
      for (var n = 0; n < entries.length; n++) {
        var entry = entries[n];
        if (!entry.isIntersecting) continue;
        if (entry.boundingClientRect.bottom < 0) {
          io.unobserve(entry.target);
          clean(entry.target);
        } else {
          show(entry.target, Math.min(order, 5) * 70); // aynı anda görünenler sırayla gelir
          order++;
        }
      }
    },
    { rootMargin: '100000px 0px -8% 0px', threshold: 0.01 }
  );

  for (var p = 0; p < pending.length; p++) {
    pending[p].classList.add('c-reveal');
    io.observe(pending[p]);
  }

  // Güvenlik: gözlemci hiç haber vermediyse, yazdırmada ya da hareket tercihi değişince her şey görünür.
  window.setTimeout(function () {
    if (!seen) showAll();
  }, 2500);
  window.addEventListener('beforeprint', showAll);
  if (rm) {
    var onRm = function (e) {
      if (e.matches) showAll();
    };
    if (rm.addEventListener) rm.addEventListener('change', onRm);
    else if (rm.addListener) rm.addListener(onRm);
  }
  // klavye odağı gizli bir birimin içine girerse hemen görünür
  main.addEventListener('focusin', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.c-reveal') : null;
    if (el) show(el, 0);
  });
})();
