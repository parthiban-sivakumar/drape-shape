/* Drape Shape: the slider at the top and the running line above the header. */
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Running line: enough copies to fill any width, steady speed ---------- */
  var promo = $('.promo');
  function fillPromo() {
    if (!promo) return;
    var track = $('.promo-track', promo);
    var sets = $$('.promo-set', track);
    var w = sets[0].getBoundingClientRect().width;
    if (!w) return;
    var need = Math.ceil(window.innerWidth / w) + 1;
    for (var i = sets.length; i < need; i++) track.appendChild(sets[0].cloneNode(true));
    track.style.setProperty('--promo-shift', w + 'px');
    track.style.setProperty('--promo-time', Math.round(w / 45) + 's');
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fillPromo); else fillPromo();
  window.addEventListener('resize', fillPromo);

  /* ---------- Slider ---------- */
  var hero = $('.hero');
  if (!hero) return;
  var track = $('[data-hero-track]', hero);
  var slides = $$('.slide', track);
  var dotsBox = $('[data-hero-dots]', hero);
  var at = 0;
  var timer = null;
  var DELAY = 6000;

  dotsBox.innerHTML = slides.map(function (s, i) {
    return '<button type="button" aria-label="Show slide ' + (i + 1) + '" data-hero-dot="' + i + '"></button>';
  }).join('');
  var dots = $$('[data-hero-dot]', dotsBox);

  function go(i, user) {
    at = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(' + (-100 * at) + '%)';
    slides.forEach(function (s, n) {
      var on = n === at;
      s.setAttribute('aria-hidden', String(!on));
      if ('inert' in s) s.inert = !on;
    });
    dots.forEach(function (d, n) { d.setAttribute('aria-current', String(n === at)); });
    hero.dataset.tone = slides[at].dataset.tone || 'light';
    if (user) restart();
  }

  function stop() { clearInterval(timer); timer = null; }
  function start() {
    if (still.matches || slides.length < 2 || timer) return;
    timer = setInterval(function () { go(at + 1); }, DELAY);
  }
  function restart() { stop(); start(); }

  $('[data-hero-prev]', hero).addEventListener('click', function () { go(at - 1, true); });
  $('[data-hero-next]', hero).addEventListener('click', function () { go(at + 1, true); });
  dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n, true); }); });

  // Pause while the pointer or keyboard is on it, or while it is off screen.
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); else stop(); }, { threshold: 0.2 }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  // Swipe on touch screens.
  var x0 = null, y0 = 0;
  hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(at + (dx < 0 ? 1 : -1), true);
  });
  hero.addEventListener('keydown', function (e) {
    if (e.target.closest('a')) return;
    if (e.key === 'ArrowRight') go(at + 1, true);
    if (e.key === 'ArrowLeft') go(at - 1, true);
  });

  go(0);
  start();
})();
