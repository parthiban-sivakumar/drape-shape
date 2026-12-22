/* Drape Shape: shelves, quick view, enquiry list, panels and forms (no build step, no dependencies) */
(function () {
  'use strict';

  var C = window.SITE_CONFIG || {};
  var PRODUCTS = window.PRODUCTS || [];
  var BRAND = C.brandName || 'Drape Shape';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-US'); };
  var byId = function (id) { return PRODUCTS.find(function (p) { return p.id === id; }); };
  var ICON = function (id) { return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };

  /* ---------------------------------------------------------
     Business details from js/config.js
     --------------------------------------------------------- */
  var waNumber = String(C.whatsappNumber || '').replace(/\D/g, '');
  var phoneHref = String(C.phoneDisplay || '').replace(/[^\d+]/g, '');
  var hasPhone = /[1-9]/.test(phoneHref.slice(-10));
  // A placeholder address (anything @example.com) counts as no email: those links hide and WhatsApp takes over.
  var EMAIL = /@example\.(com|org|net)$/i.test(String(C.email || '')) ? '' : String(C.email || '').trim();

  function waURL(text) {
    if (!waNumber) return '';
    return 'https://wa.me/' + waNumber + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  var track = function (name, params) { if (window.dsTrack) window.dsTrack(name, params); };
  var defaultWaText = 'Hello ' + BRAND + ', I found your website and would like to know more about your cotton cloth.';

  function bindConfig() {
    $$('[data-config]').forEach(function (el) {
      var v = el.dataset.config === 'email' ? EMAIL : C[el.dataset.config];
      if (v) el.textContent = v;
    });
    $$('[data-config-wrap]').forEach(function (el) { el.hidden = !C[el.dataset.configWrap]; });
    $$('[data-link]').forEach(function (el) {
      var type = el.dataset.link;
      if (type === 'whatsapp') {
        var url = waURL(el.dataset.waText || defaultWaText);
        if (url) { el.href = url; el.target = '_blank'; el.rel = 'noopener'; }
        else { el.href = '#contact'; }
      } else if (type === 'phone') {
        el.href = hasPhone ? 'tel:' + phoneHref : '#contact';
      } else if (type === 'email') {
        if (EMAIL) { el.href = 'mailto:' + EMAIL; }
        else if (el.querySelector('[data-config="email"]') || el.closest('.foot-icons')) { (el.closest('li, p') || el).hidden = true; }
        else { el.href = '#contact'; }
      } else if (type === 'maps') {
        if (C.mapsUrl) { el.href = C.mapsUrl; el.target = '_blank'; el.rel = 'noopener'; }
        else { el.hidden = true; }
      }
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------------------------------------------------------
     Product photos, options and colour dots
     --------------------------------------------------------- */
  var CATEGORY = { kerala: 'Kerala kasavu', jari: 'Jari border', classic: 'Classic', colour: 'Colour border', readywear: 'Ready to wear', sets: 'Sets and gifts' };
  var selected = {};

  // The enquiry list, saved in the browser (loaded first: the cards show what is already in it)
  var KEY = 'sat-enquiry-v1';
  var items = [];
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { items = []; }
  items = items.filter(function (i) { return i && byId(i.id); });

  function swatch(c) {
    if (c === 'gold') return 'linear-gradient(180deg,#F2D88E,#C99A3B 55%,#8C6521)';
    if (c === 'silver') return 'linear-gradient(180deg,#F6F7F9,#C3C8D0 50%,#858C97)';
    return c;
  }
  function optionOf(p, idx) { return p.options ? p.options[idx || 0] : null; }
  function optionLabel(p, idx) {
    var o = optionOf(p, idx);
    if (!o) return '';
    return p.swap === 'base' || /kasavu|gold|silver/i.test(o.name) ? o.name : o.name + ' border';
  }
  function imageOf(p, idx) {
    var o = optionOf(p, idx);
    return (o && o.image) || p.image || '';
  }
  function img(p, idx, decorative) {
    var src = imageOf(p, idx);
    return src ? '<img src="' + esc(src) + '" alt="' + (decorative ? '' : esc(p.name)) + '" loading="lazy">' : '';
  }
  // On the shelf a product can show the cloth worn (p.worn); the quick view keeps the product photo
  function cardImg(p, idx) {
    return p.worn ? '<img src="' + esc(p.worn) + '" alt="' + esc(p.name) + ', worn" loading="lazy">' : img(p, idx);
  }
  function spec(p, n) { return p.specs && p.specs[n] ? p.specs[n][1] : ''; }
  function size(p) {
    var s = (p.specs || []).filter(function (x) { return /size|length/i.test(x[0]); })[0];
    return s ? s[1] : spec(p, 1);
  }
  function subLine(p) {
    var idx = selected[p.id] || 0;
    return p.options ? optionLabel(p, idx) : size(p);
  }
  function dotsHTML(p, extraClass) {
    if (!p.options) return '';
    var idx = selected[p.id] || 0;
    var kind = p.swap === 'base' ? 'Colour' : 'Border';
    return '<div class="dots' + (extraClass ? ' ' + extraClass : '') + '" role="radiogroup" aria-label="' + kind + ' for ' + esc(p.name) + '">' +
      p.options.map(function (o, i) {
        return '<button type="button" class="dot" role="radio" aria-checked="' + (i === idx) + '" tabindex="' + (i === idx ? 0 : -1) + '" data-dot="' + i + '" aria-label="' + esc(o.name) + '" title="' + esc(o.name) + '">' +
          '<i style="--sw:' + swatch(o.c) + '"></i></button>';
      }).join('') + '</div>';
  }

  /* ---------------------------------------------------------
     Shelves: tabs, a row of cards, arrows
     --------------------------------------------------------- */
  function cardHTML(p) {
    var idx = selected[p.id] || 0;
    var badge = p.tag === 'New design' ? '<span class="pc-badge">New design</span>' : '';
    return '<article class="pcard" id="p-' + esc(p.id) + '" data-product="' + esc(p.id) + '">' +
      '<div class="pc-media">' +
        '<button class="pc-open" type="button" data-quick="' + esc(p.id) + '" aria-label="Quick view, ' + esc(p.name) + '">' + cardImg(p, idx) + '</button>' +
        badge +
        '<button class="pc-add" type="button" data-add>' + ICON('plus') + '<span>Add to enquiry</span></button>' +
      '</div>' +
      '<p class="pc-row"><span>' + esc(p.tag || CATEGORY[p.category] || '') + '</span><b>' + esc(spec(p, 0)) + '</b></p>' +
      '<button class="pc-title" type="button" data-quick="' + esc(p.id) + '">' + esc(p.name) + '</button>' +
      '<p class="pc-sub" data-sub>' + esc(subLine(p)) + '</p>' +
      dotsHTML(p) +
    '</article>';
  }

  function inList(p, idx) { return items.some(function (i) { return i.key === itemKey(p, idx); }); }

  function syncCard(card) {
    var p = byId(card.dataset.product);
    if (!p) return;
    var idx = selected[p.id] || 0;
    var media = $('.pc-open', card);
    var want = p.worn || imageOf(p, idx);
    var im = $('img', media);
    if (want && (!im || im.getAttribute('src') !== want)) media.innerHTML = cardImg(p, idx);
    $$('[data-dot]', card).forEach(function (d) {
      var on = +d.dataset.dot === idx;
      d.setAttribute('aria-checked', String(on));
      d.tabIndex = on ? 0 : -1;
    });
    var sub = $('[data-sub]', card);
    if (sub) sub.textContent = subLine(p);
    var added = inList(p, idx);
    var btn = $('[data-add]', card);
    btn.classList.toggle('is-added', added);
    $('span', btn).textContent = added ? 'In your enquiry' : 'Add to enquiry';
  }
  function syncAll() {
    $$('.pcard').forEach(syncCard);
    if (quickId) renderQuick(quickId, true);
  }

  var shelves = $$('.shelf').map(function (sec) {
    var rail = $('[data-rail]', sec);
    var box = $('.rail-box', sec);
    var prev = $('[data-rail-prev]', sec);
    var next = $('[data-rail-next]', sec);
    var tabs = $$('[data-tab]', sec);
    var shelf = { sec: sec, rail: rail, box: box, tabs: tabs, cats: rail.dataset.rail.split(',') };

    function arrows() {
      var max = rail.scrollWidth - rail.clientWidth;
      box.classList.toggle('no-scroll', max < 4);
      prev.disabled = rail.scrollLeft < 4;
      next.disabled = rail.scrollLeft > max - 4;
      var m = $('.pc-media', rail);
      if (m) box.style.setProperty('--arrow-y', Math.round(m.offsetHeight / 2) + 'px');
    }
    shelf.arrows = arrows;

    shelf.show = function (cats, instant) {
      var key = cats.join(',');
      tabs.forEach(function (t) {
        var on = t.dataset.tab === key;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      var list = PRODUCTS.filter(function (p) { return cats.indexOf(p.category) > -1; });
      rail.innerHTML = list.map(cardHTML).join('');
      $$('.pcard', rail).forEach(syncCard);
      rail.style.scrollBehavior = 'auto';
      rail.scrollLeft = 0;
      rail.style.scrollBehavior = '';
      if (!instant) rail.animate && rail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
      requestAnimationFrame(arrows);
    };

    shelf.goto = function (id) {
      var card = document.getElementById('p-' + id);
      if (!card || !rail.contains(card)) return;
      var pad = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
      var x = rail.scrollLeft + card.getBoundingClientRect().left - rail.getBoundingClientRect().left - pad;
      rail.scrollTo({ left: Math.max(0, x), behavior: 'smooth' });
    };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { shelf.show(t.dataset.tab.split(',')); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        n.focus(); n.click();
      });
    });
    prev.addEventListener('click', function () { rail.scrollBy({ left: -rail.clientWidth, behavior: 'smooth' }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: rail.clientWidth, behavior: 'smooth' }); });
    rail.addEventListener('scroll', function () { requestAnimationFrame(arrows); }, { passive: true });
    window.addEventListener('resize', arrows);

    rail.addEventListener('click', function (e) {
      var card = e.target.closest('[data-product]');
      if (!card) return;
      var p = byId(card.dataset.product);
      var dot = e.target.closest('[data-dot]');
      if (dot) { selected[p.id] = +dot.dataset.dot; syncCard(card); return; }
      if (e.target.closest('[data-add]')) {
        var idx = selected[p.id] || 0;
        if (inList(p, idx)) openPanel(drawer);
        else addItem(p, idx);
      }
    });
    rail.addEventListener('keydown', dotKeys);

    var first = tabs.filter(function (t) { return t.classList.contains('is-on'); })[0] || tabs[0];
    shelf.show(first.dataset.tab.split(','), true);
    return shelf;
  });

  function dotKeys(e) {
    var dot = e.target.closest('[data-dot]');
    if (!dot || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
    e.preventDefault();
    var dots = $$('[data-dot]', dot.parentNode);
    var i = dots.indexOf(dot) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    var n = dots[(i + dots.length) % dots.length];
    n.click();
    n.focus();
  }

  // Links that pick a tab (and a piece) on a shelf before the page scrolls to it.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-show]');
    if (!a) return;
    var cats = a.dataset.show.split(',');
    var shelf = shelves.filter(function (s) { return s.cats.indexOf(cats[0]) > -1; })[0];
    if (!shelf) return;
    var key = cats.join(',');
    var tab = shelf.tabs.filter(function (t) { return t.dataset.tab === key; })[0];
    var isOn = tab && tab.classList.contains('is-on');
    if (!isOn) {
      // pick the tab that holds these pieces, or the first one that holds the first category
      if (!tab) tab = shelf.tabs.filter(function (t) { return t.dataset.tab.split(',').indexOf(cats[0]) > -1; })[0];
      if (tab && !tab.classList.contains('is-on')) shelf.show(tab.dataset.tab.split(','), true);
    }
    if (a.dataset.goto) setTimeout(function () { shelf.goto(a.dataset.goto); }, 450);
  });

  /* ---------------------------------------------------------
     Quick view
     --------------------------------------------------------- */
  var quick = $('#quick');
  var quickId = null;

  function renderQuick(id, keepScroll) {
    var p = byId(id);
    if (!p) return;
    quickId = id;
    var idx = selected[p.id] || 0;
    var added = inList(p, idx);
    var specs = (p.specs || []).map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('');
    var label = p.options ? (p.swap === 'base' ? 'Colour' : 'Border') + ': <b>' + esc(optionOf(p, idx).name) + '</b>' : '';
    var waText = 'Hello ' + BRAND + ', please quote for the ' + p.name + (p.options ? ' (' + optionLabel(p, idx) + ')' : '') + '.';
    $('[data-quick-kicker]', quick).textContent = CATEGORY[p.category] || '';
    var body = $('[data-quick-body]', quick);
    var y = body.scrollTop;
    body.innerHTML =
      '<div class="qv-media">' + img(p, idx) + (p.tag === 'New design' ? '<span class="pc-badge">New design</span>' : '') + '</div>' +
      '<p class="qv-cat">' + esc(p.tag || '') + '</p>' +
      '<h2 class="qv-name" id="quick-title">' + esc(p.name) + '</h2>' +
      '<p class="qv-desc">' + esc(p.desc) + '</p>' +
      (label ? '<p class="qv-opt-label">' + label + '</p>' + dotsHTML(p, 'qv-dots') : '') +
      '<dl class="rows qv-specs">' + specs + '<div><dt>Minimum</dt><dd>500 pieces a design</dd></div></dl>' +
      '<div class="qv-actions">' +
        '<button class="btn btn-ink btn-block" type="button" data-qv-add>' + (added ? 'In your enquiry: view list' : 'Add to enquiry') + '</button>' +
        (waNumber ? '<a class="btn btn-line btn-block" href="' + esc(waURL(waText)) + '" target="_blank" rel="noopener">Ask on WhatsApp</a>' : '') +
      '</div>' +
      '<p class="qv-note">The photograph shows a typical piece. Border, width and length can be changed, and we send a sample before bulk.</p>';
    if (keepScroll) body.scrollTop = y;
  }

  quick.addEventListener('click', function (e) {
    if (!quickId) return;
    var p = byId(quickId);
    var dot = e.target.closest('[data-dot]');
    if (dot) {
      selected[p.id] = +dot.dataset.dot;
      renderQuick(p.id, true);
      var again = $('[data-dot="' + dot.dataset.dot + '"]', quick);
      if (again) again.focus();
      $$('.pcard[data-product="' + p.id + '"]').forEach(syncCard);
      return;
    }
    if (e.target.closest('[data-qv-add]')) {
      var idx = selected[p.id] || 0;
      if (inList(p, idx)) { openPanel(drawer); return; }
      addItem(p, idx);
    }
  });
  quick.addEventListener('keydown', dotKeys);

  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-quick]');
    if (!q || !byId(q.dataset.quick)) return;
    e.preventDefault();
    renderQuick(q.dataset.quick);
    openPanel(quick);
    $('[data-quick-body]', quick).scrollTop = 0;
  });

  /* ---------------------------------------------------------
     Enquiry list (saved in the browser)
     --------------------------------------------------------- */
  function itemKey(p, idx) { return p.id + '#' + (p.options ? (idx || 0) : 0); }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* private mode */ }
    renderEnquiry();
  }

  function addItem(p, idx) {
    items.push({ key: itemKey(p, idx), id: p.id, opt: p.options ? (idx || 0) : null, qty: 500 });
    persist();
    $$('[data-open-drawer].chip').forEach(function (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    var label = optionLabel(p, idx);
    toast(p.name + (label ? ' (' + label + ')' : '') + ' added', 'View list', function () { openPanel(drawer); });
    track('add_to_enquiry', { item_id: p.id, item_name: p.name + (label ? ' (' + label + ')' : '') });
  }

  function itemLines() {
    return items.map(function (i) {
      var p = byId(i.id);
      var label = optionLabel(p, i.opt);
      return '• ' + p.name + (label ? ' (' + label + ')' : '') + ': ' + fmt(i.qty) + ' pcs';
    });
  }

  var drawer = $('#enquiry-drawer');
  var contact = $('#contact');
  var buyers = $('#buyers');
  var menu = $('#menu');
  var veil = $('.veil');
  var list = $('[data-drawer-list]');

  function renderEnquiry() {
    var count = items.length;
    var total = items.reduce(function (a, i) { return a + (+i.qty || 0); }, 0);
    $$('[data-enquiry-count]').forEach(function (b) { b.textContent = count; });
    $$('.chip[data-open-drawer]').forEach(function (t) {
      t.setAttribute('aria-label', 'Your enquiry list, ' + count + ' item' + (count === 1 ? '' : 's'));
    });

    list.innerHTML = items.map(function (i) {
      var p = byId(i.id);
      var label = optionLabel(p, i.opt);
      return '<li data-key="' + esc(i.key) + '">' +
        '<div class="drawer-thumb">' + img(p, i.opt, true) + '</div>' +
        '<div><h3>' + esc(p.name) + '</h3><small>' + esc(label || size(p) || 'Standard') + '</small>' +
        '<div class="qty-row"><div class="qty">' +
        '<button type="button" data-step="-100" aria-label="Decrease quantity">−</button>' +
        '<input type="number" min="1" step="50" inputmode="numeric" value="' + (+i.qty || 1) + '" data-qty aria-label="Quantity in pieces for ' + esc(p.name) + '">' +
        '<button type="button" data-step="100" aria-label="Increase quantity">+</button>' +
        '</div><span class="qty-unit">pieces</span></div></div>' +
        '<button type="button" class="remove-btn" data-remove aria-label="Remove ' + esc(p.name) + '">Remove</button>' +
        '</li>';
    }).join('');

    $('[data-drawer-empty]').hidden = count > 0;
    $('[data-drawer-foot]').hidden = count === 0;
    $('[data-drawer-total]').textContent = fmt(total) + ' pcs';

    $('[data-form-items]').hidden = count === 0;
    $('[data-form-items-list]').innerHTML = items.map(function (i) {
      var p = byId(i.id);
      var label = optionLabel(p, i.opt);
      return '<li><span>' + esc(p.name) + (label ? ' · ' + esc(label) : '') + '</span><span>' + fmt(i.qty) + ' pcs</span></li>';
    }).join('');

    syncAll();
  }

  list.addEventListener('click', function (e) {
    var row = e.target.closest('[data-key]');
    if (!row) return;
    var item = items.find(function (i) { return i.key === row.dataset.key; });
    if (!item) return;
    var step = e.target.closest('[data-step]');
    if (step) {
      item.qty = Math.max(100, (+item.qty || 0) + (+step.dataset.step));
      persist();
      var again = $('[data-key="' + item.key + '"] [data-step="' + step.dataset.step + '"]', list);
      if (again) again.focus();
    } else if (e.target.closest('[data-remove]')) {
      items = items.filter(function (i) { return i !== item; });
      persist();
      var first = $('[data-remove]', list) || $('.panel-close', drawer);
      if (first) first.focus();
    }
  });
  list.addEventListener('change', function (e) {
    if (!e.target.matches('[data-qty]')) return;
    var row = e.target.closest('[data-key]');
    var item = items.find(function (i) { return i.key === row.dataset.key; });
    item.qty = Math.max(1, Math.round(+e.target.value || 0));
    persist();
  });

  /* ---------------------------------------------------------
     Side panels: menu, quick view, for buyers, contact, enquiry list
     --------------------------------------------------------- */
  var openP = null;
  var lastFocus = null;

  function openPanel(panel, focusSel, scrollTo) {
    if (!panel) return;
    if (panel.id === 'contact' && openP !== panel) track('open_quote_form');
    if (openP && openP !== panel) closePanel(false, true);
    if (!openP) lastFocus = document.activeElement;
    if (toastEl) { clearTimeout(toastTimer); toastEl.classList.remove('is-visible'); }
    openP = panel;
    veil.hidden = false;
    requestAnimationFrame(function () { veil.classList.add('is-open'); });
    panel.classList.add('is-open');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('is-locked');
    $$('[aria-controls="' + panel.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var body = $('.panel-body', panel);
    if (body) {
      var target = scrollTo && $(scrollTo, panel);
      body.scrollTop = target ? target.offsetTop - 12 : 0;
    }
    setTimeout(function () {
      var f = (focusSel && $(focusSel, panel)) || $('.panel-close', panel);
      if (f) f.focus({ preventScroll: true });
    }, 80);
  }
  function closePanel(restoreFocus, keepVeil) {
    if (!openP) return;
    var was = openP;
    was.classList.remove('is-open');
    was.setAttribute('aria-hidden', 'true');
    $$('[aria-controls="' + was.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (was === quick) quickId = null;
    openP = null;
    if (!keepVeil) {
      veil.classList.remove('is-open');
      setTimeout(function () { if (!openP) veil.hidden = true; }, 450);
      document.documentElement.classList.remove('is-locked');
    }
    if (restoreFocus !== false && lastFocus && document.contains(lastFocus) && lastFocus.focus) {
      lastFocus.focus({ preventScroll: true });
    }
  }

  $$('[data-open-drawer]').forEach(function (b) { b.addEventListener('click', function () { openPanel(drawer); }); });
  $$('[data-open-menu]').forEach(function (b) { b.addEventListener('click', function () { openPanel(menu); }); });
  $$('[data-close-panel]').forEach(function (b) {
    b.addEventListener('click', function () { closePanel(b.tagName !== 'A'); });
  });

  // "#contact", "#buyers", "#export" and "#faq" open their panel instead of jumping.
  // Any other "#" link inside a panel (the menu) closes the panel, then the page scrolls.
  var PANEL_LINKS = { '#contact': [contact, '#f-name'], '#buyers': [buyers], '#export': [buyers, null, '#export'], '#faq': [buyers, null, '#faq'] };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var hash = a.getAttribute('href');
    var hit = PANEL_LINKS[hash];
    if (hit) {
      e.preventDefault();
      var pre = a.dataset.prefill;
      if (pre && hash === '#contact') {
        var msg = $('#f-message');
        if (!msg.value.trim() || msg.dataset.prefilled === msg.value) { msg.value = pre; msg.dataset.prefilled = pre; }
      }
      openPanel(hit[0], hit[1], hit[2]);
      return;
    }
    if (openP && openP.contains(a) && hash.length > 1) closePanel(false);
  });

  document.addEventListener('keydown', function (e) {
    if (!openP) return;
    if (e.key === 'Escape') { closePanel(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href], input, select, textarea, summary', openP).filter(function (el) { return !el.closest('[hidden]') && el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  $('[data-drawer-quote]').addEventListener('click', function () { openPanel(contact, '#f-name'); });
  $('[data-drawer-wa]').addEventListener('click', function () {
    var text = 'Hello ' + BRAND + ', please quote for the following:\n\n' + itemLines().join('\n') + '\n\nThank you.';
    var url = waURL(text);
    if (url) { window.open(url, '_blank', 'noopener'); return; }
    openPanel(contact, '#f-name');
  });

  // A "Request a quote" link from a range or market page ("/?want=...#contact")
  // fills in the message, then the address is tidied back to "/#contact".
  var want = new URLSearchParams(location.search).get('want');
  if (want) {
    want = want.slice(0, 200);
    var wantMsg = $('#f-message');
    if (wantMsg && !wantMsg.value.trim()) { wantMsg.value = want; wantMsg.dataset.prefilled = want; }
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
  }

  // Opening the page at #contact, #buyers, #export or #faq opens that panel.
  if (PANEL_LINKS[location.hash]) {
    var h = PANEL_LINKS[location.hash];
    setTimeout(function () { openPanel(h[0], h[1], h[2]); }, 300);
  }

  /* ---------------------------------------------------------
     Form service (FormSubmit), sent in the background as before.
     It answers 200 even when the form still needs activating, so
     success is read from the reply. After a send, the visitor goes
     to /thank-you/, which offers the brochure and product catalogue.
     (FormSubmit's _autoresponse email needs its own page instead,
     and that page answered "500 Server Error" on 15 Dec 2026.)
     --------------------------------------------------------- */
  function sendForm(fields) {
    var payload = { _template: 'table', _captcha: 'false' };
    Object.keys(fields).forEach(function (k) { if (fields[k]) payload[k] = fields[k]; });
    return fetch(C.formEndpoint, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error('Request failed');
      return res.json().catch(function () { return {}; });
    }).then(function (j) {
      if (j && j.success !== undefined && String(j.success) !== 'true') throw new Error(j.message || 'Not sent');
      return j;
    });
  }
  function thanks(kind, mailed) { location.href = '/thank-you/?form=' + kind + (mailed ? '&mail=1' : ''); }

  // First choice: our Google Apps Script (it also emails the customer a thank-you with both PDFs).
  // Sent as plain text so the browser needs no pre-check. If it is not set up or fails, FormSubmit sends.
  function sendScript(data) {
    if (!C.enquiryScript) return Promise.reject(new Error('No script'));
    return fetch(C.enquiryScript, { method: 'POST', body: JSON.stringify(data) })
      .then(function (res) { return res.json(); })
      .then(function (j) { if (!j || String(j.success) !== 'true') throw new Error((j && j.message) || 'Not sent'); return j; });
  }
  function send(scriptData, formData) {
    return sendScript(scriptData).then(function () { return true; }, function () {
      return sendForm(formData).then(function () { return false; });
    });
  }

  // While a form is sending: fields and buttons are locked and dimmed, the
  // send button says what is happening, and repeat presses are ignored.
  // Returns the function that unlocks it again.
  function lockForm(f, label) {
    var els = $$('input, select, textarea, button', f).filter(function (el) { return !el.disabled; });
    var btn = $('[type="submit"]', f);
    var oldLabel = btn ? btn.innerHTML : '';
    els.forEach(function (el) { el.disabled = true; });
    if (btn && label) btn.textContent = label;
    f.classList.add('is-sending');
    f.setAttribute('aria-busy', 'true');
    return function () {
      els.forEach(function (el) { el.disabled = false; });
      if (btn && label) btn.innerHTML = oldLabel;
      f.classList.remove('is-sending');
      f.removeAttribute('aria-busy');
    };
  }

  /* ---------------------------------------------------------
     Quote form
     --------------------------------------------------------- */
  var form = $('#quote-form');
  var statusEl = $('.form-status', form);

  function setStatus(msg, type) {
    statusEl.textContent = msg || '';
    statusEl.className = 'form-status' + (type ? ' is-' + type : '');
  }

  function validate(names) {
    var firstBad = null;
    $$('[required]', form).forEach(function (inp) {
      if (names && names.indexOf(inp.name) < 0) { inp.closest('.field').classList.remove('has-error'); return; }
      var ok = inp.value.trim() !== '' && inp.checkValidity();
      inp.closest('.field').classList.toggle('has-error', !ok);
      inp.setAttribute('aria-invalid', String(!ok));
      if (!ok && !firstBad) firstBad = inp;
    });
    if (firstBad) {
      firstBad.focus();
      setStatus(names ? 'Please add your name and country.' : 'Please add your name, a valid email address and your country.', 'error');
      return false;
    }
    return true;
  }
  form.addEventListener('input', function (e) {
    var field = e.target.closest('.field');
    if (field && field.classList.contains('has-error') && e.target.checkValidity() && e.target.value.trim()) {
      field.classList.remove('has-error');
      e.target.removeAttribute('aria-invalid');
    }
  });

  function collect() {
    var d = {};
    new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
    return d;
  }

  function buildMessage(d) {
    var L = ['Enquiry for ' + BRAND, ''];
    L.push('Name: ' + d.name);
    if (d.company) L.push('Company: ' + d.company);
    if (d.country) L.push('Country: ' + d.country);
    if (d.email) L.push('Email: ' + d.email);
    if (d.phone) L.push('Phone / WhatsApp: ' + d.phone);
    if (d.buyerType) L.push('Buyer type: ' + d.buyerType);
    if (d.quantity) L.push('Estimated quantity: ' + d.quantity);
    if (d.currency) L.push('Quote currency: ' + d.currency);
    var lines = itemLines();
    if (lines.length) { L.push('', 'Products requested:'); L.push.apply(L, lines); }
    if (d.products) L.push('', 'Products of interest: ' + d.products);
    if (d.message) L.push('', 'Message:', d.message);
    return L.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.classList.contains('is-sending')) return;
    if (!validate()) return;
    var d = collect();
    var body = buildMessage(d);
    var subject = 'Enquiry from ' + d.name + (d.company ? ' (' + d.company + ')' : '') + ', ' + d.country;

    var openMail = function () {
      if (!EMAIL) { setStatus('Please send your enquiry on WhatsApp.', 'error'); return; }
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      setStatus('Your email app should now open with the enquiry ready. Just press send. If it does not, write to us at ' + EMAIL + '.', 'success');
    };

    if (!C.formEndpoint) { openMail(); return; }

    var unlock = lockForm(form, 'Sending…');
    setStatus('Sending your enquiry. This can take up to a minute.');
    send({
      kind: 'enquiry', name: d.name, company: d.company, country: d.country, email: d.email, phone: d.phone,
      buyerType: d.buyerType, quantity: d.quantity, currency: d.currency, items: itemLines().join('\n'),
      products: d.products, message: d.message
    }, {
      'Name': d.name,
      'Company': d.company,
      'Country': d.country,
      'email': d.email,
      'Phone / WhatsApp': d.phone,
      'Buyer type': d.buyerType,
      'Estimated quantity': d.quantity,
      'Quote currency': d.currency,
      'Products requested': itemLines().join('\n'),
      'Products of interest': d.products,
      'Message': d.message,
      _subject: subject,
      _replyto: d.email
    }).then(function (mailed) {
      track('generate_lead', { form_name: 'enquiry', buyer_type: d.buyerType || '', products_in_list: items.length });
      items = [];
      persist();
      thanks('enquiry', mailed);
    }, function () {
      unlock();
      openMail();
    });
  });

  // No email and no form service yet: WhatsApp becomes the one way to send.
  if (!EMAIL && !C.formEndpoint && waNumber) {
    $('[type="submit"]', form).hidden = true;
    var waBtn = $('[data-wa-submit]', form);
    waBtn.classList.remove('btn-line');
    waBtn.classList.add('btn-ink');
    $('.form-note', form).textContent = 'This only sends a request for a quotation, on WhatsApp. No payment is taken, and your details are used only to reply to you.';
  }

  $('[data-wa-submit]').addEventListener('click', function () {
    if (!validate(['name', 'country'])) return;
    var url = waURL(buildMessage(collect()));
    if (!url) { setStatus('WhatsApp is not set up yet. Please use Send enquiry instead.', 'error'); return; }
    window.open(url, '_blank', 'noopener');
    track('whatsapp_click', { link_location: 'enquiry_form' });
    setStatus('WhatsApp should open with your enquiry ready to send.', 'success');
  });

  /* ---------------------------------------------------------
     Price list (footer)
     --------------------------------------------------------- */
  var priceForm = $('#price-form');
  if (priceForm) {
    var pStatus = $('.news-status', priceForm);
    var byWa = !EMAIL && !C.formEndpoint && !!waNumber;
    if (byWa) {
      $('.news-lead', priceForm).textContent = 'Get our price list and new designs on WhatsApp.';
      $('.news-field', priceForm).innerHTML = '<button type="submit" class="btn btn-white btn-block">Ask for the price list on WhatsApp</button>';
    }
    var pSay = function (msg, bad) { pStatus.textContent = msg; pStatus.classList.toggle('is-error', !!bad); };
    priceForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (priceForm.classList.contains('is-sending')) return;
      var kind = ($('input[name="kind"]:checked', priceForm) || {}).value || '';
      if (byWa) {
        window.open(waURL('Hello ' + BRAND + ', please send me your price list and new designs. I am ' + (/^[aeiou]/i.test(kind) ? 'an ' : 'a ') + kind.toLowerCase() + '.'), '_blank', 'noopener');
        return;
      }
      var email = $('#news-email');
      if (!email.value.trim() || !email.checkValidity()) { email.focus(); pSay('Please add a valid email address.', true); return; }
      var subject = 'Price list request (' + kind + ')';
      var body = 'Hello ' + BRAND + ',\n\nPlease send me your price list and new designs.\n\nI am a: ' + kind + '\nMy email: ' + email.value.trim() + '\n\nThank you.';
      var mail = function () {
        if (!EMAIL) { pSay('Please ask for the price list on WhatsApp.', true); return; }
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        pSay('Your email app should open with the request ready. Just press send.');
      };
      if (!C.formEndpoint) { mail(); return; }
      var unlock = lockForm(priceForm);
      pSay('Sending…');
      send({ kind: 'price', email: email.value.trim(), buyerType: kind, message: 'Please send the price list and new designs' }, {
        'Request': 'Please send the price list and new designs',
        'Buyer type': kind,
        'email': email.value.trim(),
        _subject: subject,
        _replyto: email.value.trim()
      }).then(function (mailed) {
        track('generate_lead', { form_name: 'price_list', buyer_type: kind });
        thanks('price', mailed);
      }, function () {
        unlock();
        mail();
      });
    });
  }

  /* ---------------------------------------------------------
     WhatsApp tab on the right edge
     --------------------------------------------------------- */
  var side = $('[data-side-tab]');
  if (side) {
    try { if (sessionStorage.getItem('ds-side-tab') === 'off') side.classList.add('is-gone'); } catch (err) { /* ignore */ }
    $('[data-side-close]', side).addEventListener('click', function () {
      side.classList.add('is-gone');
      try { sessionStorage.setItem('ds-side-tab', 'off'); } catch (err) { /* ignore */ }
    });
  }

  /* ---------------------------------------------------------
     Toast
     --------------------------------------------------------- */
  var toastEl = $('[data-toast]');
  var toastTimer;
  function toast(msg, actionLabel, action) {
    toastEl.textContent = msg;
    if (actionLabel && action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = actionLabel;
      b.addEventListener('click', function () { toastEl.classList.remove('is-visible'); action(); });
      toastEl.appendChild(b);
    }
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 3600);
  }

  /* ---------------------------------------------------------
     Start
     --------------------------------------------------------- */
  bindConfig();
  renderEnquiry();
})();
