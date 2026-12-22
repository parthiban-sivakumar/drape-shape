/* Dhoti border designs: the colour filter on the listing, and the picture switcher and zoom on each design.
   Without this script every design still shows, and each small picture opens as a normal link. */
(function () {
  'use strict';
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  var chips = document.querySelector('.dz-chips');
  if (chips) {
    var buttons = chips.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('.dz-grid .dz-card');
    var count = document.querySelector('[data-count]');
    var list = document.querySelector('.dz-list');
    var show = function (key, remember) {
      var shown = 0;
      each(cards, function (c) { var on = key === 'all' || c.getAttribute('data-group') === key; c.hidden = !on; if (on) shown += 1; });
      each(buttons, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === key)); });
      if (list) list.classList.toggle('is-filtered', key !== 'all');      // the large cards go back to normal size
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
    var zoom = setUpZoom(main, function () { var t = document.querySelector('.dz-thumb[aria-current]'); return t && t.getAttribute('data-zoom-src'); });
    each(thumbs, function (t) {
      t.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        main.src = t.getAttribute('href');
        main.width = +t.getAttribute('data-w'); main.height = +t.getAttribute('data-h');
        main.alt = t.getAttribute('data-alt');
        main.classList.toggle('is-cover', t.hasAttribute('data-cover'));
        if (cap) cap.textContent = t.getAttribute('data-cap');
        each(thumbs, function (o) { if (o === t) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
        if (zoom) zoom.reset();
      });
    });
  }

  /* Zoom. Mouse: the picture grows under the cursor at 2x, and a click switches to 4x and back.
     Touch: a tap goes 2x, 4x, then back, and a finger moves the zoomed picture.
     Keyboard: the 1x, 2x and 4x buttons. The large picture loads only when someone zooms. */
  function setUpZoom(img, source) {
    var frame = document.querySelector('[data-zoom]');
    var tools = document.querySelector('[data-tools]');
    if (!frame || !tools || !window.PointerEvent) return null;
    var badge = frame.querySelector('[data-badge]');
    var hint = tools.querySelector('[data-hint]');
    var buttons = tools.querySelectorAll('[data-level]');
    var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var level = mouse ? 2 : 1;                    // how far it zooms
    var over = false, held = !mouse, x = 50, y = 50; // over: the cursor is on it; held: it stays zoomed by itself
    var sharp = {}, last = 'mouse', drag = null;

    function load() {
      var url = source();
      if (!url || sharp[url]) return;
      sharp[url] = new Image();
      sharp[url].onload = function () {
        var put = function () { if (source() === url) img.src = url; };
        if (sharp[url].decode) sharp[url].decode().then(put, put); else put();
      };
      sharp[url].src = url;
    }
    function draw() {
      var scale = over || held ? level : 1;
      img.style.transformOrigin = x + '% ' + y + '%';
      img.style.transform = scale > 1 ? 'scale(' + scale + ')' : '';
      frame.classList.toggle('is-max', level === 4);
      frame.classList.toggle('is-pan', !mouse && scale > 1);
      badge.hidden = scale === 1;
      hint.textContent = !mouse ? 'Tap to zoom' : level === 1 ? 'Click the picture to zoom' : 'Move over the picture to zoom, click for ' + (level === 4 ? 2 : 4) + '\u00d7';
      badge.textContent = scale + '\u00d7';
      each(buttons, function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-level') === level)); });
      if (scale > 1) {
        if (sharp[source()] && sharp[source()].complete && img.getAttribute('src') !== source()) img.src = source();
        load();
      }
    }
    function aim(e) {
      var r = frame.getBoundingClientRect();
      x = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
      y = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
    }

    frame.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; over = true; held = false; aim(e); draw(); });
    frame.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; over = false; draw(); });
    frame.addEventListener('pointerdown', function (e) {
      last = e.pointerType;
      if (last !== 'mouse') drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    });
    frame.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { if (over) { aim(e); draw(); } return; }
      if (!drag || drag.id !== e.pointerId || level === 1) return;
      var r = frame.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      x = Math.max(0, Math.min(100, x - dx / (r.width * (level - 1)) * 100));
      y = Math.max(0, Math.min(100, y - dy / (r.height * (level - 1)) * 100));
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      draw();
    });
    frame.addEventListener('click', function (e) {
      if (last === 'mouse') { level = level === 2 ? 4 : 2; aim(e); draw(); return; }
      if (drag && drag.moved > 8) { drag = null; return; }   // that was a drag, not a tap
      drag = null; held = true;
      if (level === 1) aim(e);
      level = level === 1 ? 2 : level === 2 ? 4 : 1;
      draw();
    });
    each(buttons, function (b) {
      b.addEventListener('click', function (e) {
        level = +b.getAttribute('data-level');
        if (!mouse || e.detail === 0) held = level > 1;      // a finger or the keyboard: show it straight away
        draw();
      });
    });

    frame.classList.add('has-zoom');
    tools.hidden = false;
    draw();
    return { reset: function () { x = y = 50; if (!mouse) level = 1; held = false; draw(); } };
  }
})();
