// site.js — yalnızca mobil menü. Menü <details> olduğu için JS olmadan da açılır;
// burada sadece Escape, dışarı tıklama, klavye odağı menüden çıkınca ve geniş ekrana geçişte kapatma var.
(function () {
  var menu = document.querySelector('[data-menu]');
  if (!menu) return;
  var toggle = menu.querySelector('summary');

  function close(focusToggle) {
    if (!menu.open) return;
    menu.open = false;
    if (focusToggle && toggle) toggle.focus();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close(true);
  });

  document.addEventListener('click', function (e) {
    if (!menu.contains(e.target)) close(false);
  });

  // Tab ile menüden çıkılınca açık panel sayfanın üstünü örtmesin
  menu.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) close(false);
  });

  menu.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a')) close(false);
  });

  if (window.matchMedia) {
    var wide = window.matchMedia('(min-width: 1120px)');
    var onChange = function () {
      if (wide.matches) close(false);
    };
    if (wide.addEventListener) wide.addEventListener('change', onChange);
    else if (wide.addListener) wide.addListener(onChange);
  }
})();
