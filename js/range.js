/* Range, market and buyer pages: the year in the footer, the spec-sheet print button and the phone menu. */
(function () {
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  var body = document.body;
  Array.prototype.forEach.call(document.querySelectorAll('[data-print]'), function (b) {
    b.addEventListener('click', function () {
      body.classList.add('print-spec');
      if (window.dsTrack) window.dsTrack('print_spec_sheet', { page_path: location.pathname });
      window.print();
    });
  });
  window.addEventListener('afterprint', function () { body.classList.remove('print-spec'); });

  // The menu on phones and tablets: slides in from the left
  var menu = document.getElementById('menu');
  var opener = document.querySelector('[data-open-menu]');
  var veil = document.querySelector('.veil[data-close-menu]');
  if (menu && opener && veil) {
    var root = document.documentElement;
    var openMenu = function () {
      veil.hidden = false;
      menu.removeAttribute('inert');
      menu.setAttribute('aria-hidden', 'false');
      opener.setAttribute('aria-expanded', 'true');
      root.style.overflow = 'hidden';
      requestAnimationFrame(function () { veil.classList.add('is-open'); menu.classList.add('is-open'); });
      setTimeout(function () { var c = menu.querySelector('button[data-close-menu]'); if (c) c.focus(); }, 60);
    };
    var closeMenu = function (back) {
      if (!menu.classList.contains('is-open')) return;
      veil.classList.remove('is-open');
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      menu.setAttribute('inert', '');
      opener.setAttribute('aria-expanded', 'false');
      root.style.overflow = '';
      setTimeout(function () { if (!menu.classList.contains('is-open')) veil.hidden = true; }, 420);
      if (back) opener.focus();
    };
    opener.addEventListener('click', openMenu);
    Array.prototype.forEach.call(document.querySelectorAll('[data-close-menu]'), function (b) {
      b.addEventListener('click', function () { closeMenu(true); });
    });
    Array.prototype.forEach.call(menu.querySelectorAll('.menu-links a'), function (a) {
      if (a.getAttribute('href') === location.pathname) a.setAttribute('aria-current', 'page');
      a.addEventListener('click', function () { closeMenu(false); });
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeMenu(true); });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 1024px)');
      var onWide = function () { if (wide.matches) closeMenu(false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    }
  }
})();
