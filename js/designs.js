/* Dhoti border designs: the colour filter on the listing, and the picture switcher on each design.
   Without this script every design still shows, and each small picture opens as a normal link. */
(function () {
  'use strict';
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  var chips = document.querySelector('.dz-chips');
  if (chips) {
    var buttons = chips.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('.dz-grid .dz-card');
    var count = document.querySelector('[data-count]');
    var show = function (key, remember) {
      var shown = 0;
      each(cards, function (c) { var on = key === 'all' || c.getAttribute('data-group') === key; c.hidden = !on; if (on) shown += 1; });
      each(buttons, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === key)); });
      if (count) count.textContent = shown + ' designs shown';
      if (remember) history.replaceState(null, '', key === 'all' ? location.pathname : '#' + key);
    };
    each(buttons, function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-filter'), true); }); });
    chips.hidden = false;
    var start = location.hash.slice(1);
    if (start && chips.querySelector('[data-filter="' + start.replace(/[^a-z-]/g, '') + '"]')) show(start, false);
  }

  var main = document.querySelector('[data-main]');
  if (main) {
    var cap = document.querySelector('[data-cap-out]');
    var thumbs = document.querySelectorAll('.dz-thumb');
    each(thumbs, function (t) {
      t.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        main.src = t.getAttribute('href');
        main.width = +t.getAttribute('data-w'); main.height = +t.getAttribute('data-h');
        main.alt = t.getAttribute('data-alt');
        main.classList.toggle('is-border', /-border\.jpg/.test(t.getAttribute('href')));
        if (cap) cap.textContent = t.getAttribute('data-cap');
        each(thumbs, function (o) { if (o === t) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
      });
    });
  }
})();
