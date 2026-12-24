/*
 * The retail store (drapeshape.com/store/): cart, PIN check and checkout.
 * Prices and delivery come from js/store-products.js (window.STORE).
 * An order goes to the Google Apps Script (SITE_CONFIG.enquiryScript), which emails it to us, emails the customer
 * a receipt and adds a row to the Orders sheet. The customer then confirms on WhatsApp and pays there by UPI.
 */
(function () {
  'use strict';
  var S = window.STORE, C = window.SITE_CONFIG || {};
  if (!S) return;
  var KEY = 'ds-store-cart-v2', PIN = 'ds-store-pin', MAX = 20;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var each = function (s, fn, r) { Array.prototype.forEach.call((r || document).querySelectorAll(s), fn); };
  var rs = function (n) { return '\u20b9' + Number(n).toLocaleString('en-IN'); };
  var track = function (n, p) { if (window.dsTrack) window.dsTrack(n, p || {}); };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var put = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: the cart lasts for this page only */ } };
  var byId = {};
  S.products.forEach(function (p) { byId[p.id] = p; });

  /* ---------- PIN codes: every one in India. The first two digits give the zone, and so the charge and the days ---------- */
  function zone(v) {
    if (!/^\d{6}$/.test(v)) return null;
    if (v >= '682551' && v <= '682559') return S.zones[1];        // Lakshadweep: a Kerala number, but a far island
    return S.zones.filter(function (z) { return z.pins.split(' ').indexOf(v.slice(0, 2)) >= 0; })[0] || null;
  }
  /* The India Post list (19,568 PIN codes): loaded only when somebody types a PIN code. tell(null): not in the list. tell(undefined): the list did not load. */
  var list;
  function lookup(v, tell) {
    list = list || fetch(S.pins).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    list.then(function (d) {
      var hit = (d.pins[v.slice(0, 3)] || []).filter(function (g) { for (var i = 0; i < g[2].length; i += 3) if (g[2].substr(i, 3) === v.slice(3)) return true; return false; })[0];
      tell(hit ? { state: d.states[hit[0]], district: hit[1] } : null);
    }).catch(function () { list = null; tell(); });
  }
  var here = zone(get(PIN) || '') ? get(PIN) : '';
  function setPin(v) { here = v; put(PIN, v); render(); }
  var fees = S.zones.map(function (z) { return z.fee; }), fromTo = rs(Math.min.apply(null, fees)) + ' or ' + rs(Math.max.apply(null, fees));

  /* ---------- Cart: a list of { id, qty } ---------- */
  var cart = [];
  function read() {
    var list; try { list = JSON.parse(get(KEY)); } catch (e) { list = null; }
    cart = (Array.isArray(list) ? list : []).filter(function (it) { return it && byId[it.id] && !byId[it.id].soldOut && it.qty > 0; })
      .map(function (it) { return { id: it.id, qty: Math.min(MAX, Math.floor(it.qty)) }; });
  }
  function save() { put(KEY, JSON.stringify(cart)); render(); }
  function add(id, qty) {
    var p = byId[id]; if (!p || p.soldOut) return;
    var line = cart.filter(function (it) { return it.id === id; })[0];
    if (line) line.qty = Math.min(MAX, line.qty + qty); else cart.push({ id: id, qty: Math.min(MAX, qty) });
    save();
    track('add_to_cart', { item_id: p.code, item_name: p.name, quantity: qty, value: p.price * qty, currency: 'INR' });
  }
  function sums() {
    var sub = cart.reduce(function (a, it) { return a + byId[it.id].price * it.qty; }, 0);
    var free = sub >= S.freeDeliveryAbove, z = zone(here), fee = free ? 0 : z ? z.fee : null;
    return { sub: sub, free: free, fee: fee, total: sub + (fee || 0), open: fee == null };       // open: no PIN code yet, so the charge is not known
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function row(it) {
    var p = byId[it.id], li = el('li'), pic = el('a', 'drawer-thumb'), img = el('img'), mid = el('div'), q = el('div', 'qty'), end = el('div', 'st-end');
    pic.href = p.url; pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true'); img.src = p.img; img.alt = ''; pic.appendChild(img);
    var h = el('h3'), a = el('a', '', p.name); a.href = p.url; h.appendChild(a); mid.appendChild(h); mid.appendChild(el('small', '', p.border));
    [['-1', '\u2212', 'One less'], ['1', '+', 'One more']].forEach(function (b, i) {
      var btn = el('button', '', b[1]); btn.type = 'button'; btn.setAttribute('data-line', it.id); btn.setAttribute('data-by', b[0]); btn.setAttribute('aria-label', b[2] + ': ' + p.name);
      if (i) q.appendChild(el('output', '', it.qty)); q.appendChild(btn);
    });
    var r = el('div', 'qty-row'); r.appendChild(q); mid.appendChild(r);
    var rm = el('button', 'remove-btn', 'Remove'); rm.type = 'button'; rm.setAttribute('data-line', it.id); rm.setAttribute('data-by', '0'); rm.setAttribute('aria-label', 'Remove ' + p.name);
    end.appendChild(el('b', '', rs(p.price * it.qty))); end.appendChild(rm);
    li.appendChild(pic); li.appendChild(mid); li.appendChild(end); return li;
  }
  function render() {
    var n = cart.reduce(function (a, it) { return a + it.qty; }, 0), t = sums();
    each('[data-cart-count]', function (x) { x.textContent = n; });
    each('[data-cart-list]', function (ul) {
      var had = document.activeElement && ul.contains(document.activeElement) ? [document.activeElement.getAttribute('data-line'), document.activeElement.getAttribute('data-by')] : null;
      ul.textContent = ''; cart.forEach(function (it) { ul.appendChild(row(it)); });
      if (had) { var again = $('[data-line="' + had[0] + '"][data-by="' + had[1] + '"]', ul) || $('button', ul); if (again) again.focus(); }     // the keyboard stays where it was
    });
    each('[data-cart-sums]', function (box) {
      box.textContent = '';
      var line = function (a, b, cls) { var p = el('p', 'st-line' + (cls ? ' ' + cls : '')); p.appendChild(el('span', '', a)); p.appendChild(el('span', '', b)); box.appendChild(p); };
      line(n === 1 ? '1 item' : n + ' items', rs(t.sub));
      line(here ? 'Delivery to ' + here : 'Delivery', t.free ? 'Free' : t.open ? fromTo + ', by PIN code' : rs(t.fee));
      if (!t.free) box.appendChild(el('p', 'st-tip', more(t.sub)));
      line('Total', rs(t.total) + (t.open ? ' + delivery' : ''), 'is-total');
    });
    note();
    each('[data-cart-empty]', function (x) { x.hidden = n > 0; });
    each('[data-cart-foot]', function (x) { x.hidden = !n; });
    if ($('[data-co]') && $('[data-co-done]').hidden) { $('[data-co]').hidden = !n; $('[data-co-empty]').hidden = n > 0; }
  }

  function more(sub) { return 'Add ' + rs(S.freeDeliveryAbove - sub) + ' more for free delivery.'; }
  /* A product page: the delivery charge and the full total, for the PIN code, the quantity chosen and what is already in the cart */
  function note() {
    var box = $('[data-deliver]'), z = zone(here); if (!box) return;
    var q = Math.max(1, Math.min(MAX, parseInt(($('[data-qty]') || {}).value, 10) || 1)), sub = sums().sub, mine = byId[box.getAttribute('data-deliver')].price * q, all = sub + mine;
    var free = all >= S.freeDeliveryAbove, text = free ? (sub ? ' It joins the ' + (cart.length === 1 && cart[0].qty === 1 ? 'item' : 'items') + ' already in your cart.' : ' You pay ' + rs(mine) + ' in all.') : z ? 'With ' + rs(z.fee) + ' delivery to ' + here + ', you pay ' + rs(all + z.fee) + ' in all. ' : 'All India delivery: ' + rs(S.zones[0].fee) + ' in the South, ' + rs(S.zones[1].fee) + ' in other states. ';
    box.textContent = free ? '' : text; box.appendChild(el('b', '', free ? 'Free delivery all over India.' : more(all))); if (free) box.appendChild(document.createTextNode(text));
  }

  /* ---------- The cart panel ---------- */
  var panel = $('#cart'), veil = $('.st-veil'), from = null;
  var rest = function (on) { each('body > header, body > main, body > footer, body > nav', function (x) { if (on) x.setAttribute('inert', ''); else x.removeAttribute('inert'); }); };
  function open() {
    if ($('[data-co]') && cart.length) { $('.st-sum').scrollIntoView({ block: 'center' }); return; }       // checkout: the order is already on the page
    from = document.activeElement; veil.hidden = false; panel.removeAttribute('inert'); panel.setAttribute('aria-hidden', 'false'); document.documentElement.style.overflow = 'hidden'; rest(true);
    requestAnimationFrame(function () { veil.classList.add('is-open'); panel.classList.add('is-open'); });
    setTimeout(function () { $('[data-cart-close]', panel).focus(); }, 60);
  }
  function close() {
    if (!panel.classList.contains('is-open')) return;
    veil.classList.remove('is-open'); panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); panel.setAttribute('inert', ''); document.documentElement.style.overflow = ''; rest(false);
    setTimeout(function () { if (!panel.classList.contains('is-open')) veil.hidden = true; }, 420);
    if (from && from.focus) from.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  var qty = $('[data-qty]');
  var amount = function () { var n = Math.max(1, Math.min(MAX, parseInt(qty && qty.value, 10) || 1)); if (qty) qty.value = n; return n; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, .st-veil'); if (!b) return;
    if (b.hasAttribute('data-cart-open')) open();
    else if (b.hasAttribute('data-cart-close')) close();
    else if (b.hasAttribute('data-step')) { qty.value = amount() + Number(b.getAttribute('data-step')); amount(); note(); }
    else if (b.hasAttribute('data-add')) {
      add(b.getAttribute('data-add'), b.hasAttribute('data-use-qty') ? amount() : 1);
      if (b.hasAttribute('data-now')) location.href = '/store/checkout/'; else open();
    } else if (b.hasAttribute('data-line')) {
      var id = b.getAttribute('data-line'), by = Number(b.getAttribute('data-by'));
      cart = cart.map(function (it) { return it.id !== id ? it : { id: id, qty: by ? Math.min(MAX, it.qty + by) : 0 }; }).filter(function (it) { return it.qty > 0; });
      save();
      if (!cart.length && panel.classList.contains('is-open')) $('[data-cart-close]', panel).focus();
    }
  });
  if (qty) qty.addEventListener('input', note);
  window.addEventListener('storage', function (e) { if (e.key === KEY) { read(); render(); } });      // the same cart in every tab
  window.addEventListener('pageshow', function (e) { if (e.persisted) { read(); render(); } });

  /* ---------- A product page: "Delivery charge and date" ---------- */
  /* "29 to 31 December": working days from today, without Saturdays and Sundays */
  function when(z) {
    var day = function (n) { var d = new Date(); while (n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; };
    var a = day(z.from), b = day(z.to), show = function (d, o) { return d.toLocaleDateString('en-GB', o); }, full = { day: 'numeric', month: 'long' };
    return show(a, a.getMonth() === b.getMonth() ? { day: 'numeric' } : full) + ' to ' + show(b, full);
  }
  var pinForm = $('[data-pin]');
  if (pinForm) {
    var out = $('[data-pin-out]'), field = pinForm.pin;
    var tell = function () {
      var v = field.value.trim(), z = zone(v);
      var show = function (text, bad) { out.textContent = text; out.classList.toggle('is-bad', !!bad); };
      var yes = function (place) { show('Yes, we deliver to ' + v + (place ? ', ' + place : '') + '. The charge is ' + rs(z.fee) + ', or free above ' + rs(S.freeDeliveryAbove) + '. Order and pay today, and it should reach you around ' + when(z) + '.'); };
      if (!z) { show(/^\d{6}$/.test(v) ? 'We cannot find this PIN code. Please check it.' : 'Please type a 6-digit PIN code.', true); return z; }
      setPin(v); yes('');
      lookup(v, function (p) { if (field.value.trim() !== v) return; if (p) yes(p.district === p.state ? p.state : p.district + ', ' + p.state); else if (p === null) show('This PIN code is not in the India Post list. Please check it, or ask us on WhatsApp.', true); });
      return z;
    };
    field.value = get(PIN) || ''; if (field.value) tell();
    pinForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var z = tell();
      track('pin_check', { result: z ? z.name : 'not found' });
    });
  }

  /* ---------- Checkout ---------- */
  var form = $('[data-co-form]');
  if (form) {
    var LAST = 'ds-store-last';
    var thanks = function (o) {
      $('[data-done-id]').textContent = o.id ? 'Order ' + o.id : 'Almost done';
      $('[data-done-wa]').href = o.wa; $('[data-done-mail]').hidden = !o.mail;
      $('[data-co]').hidden = $('[data-co-empty]').hidden = true; $('[data-co-done]').hidden = false; $('main h1').textContent = 'Thank you';
    };
    var status = $('[data-co-status]'), button = $('[type="submit"]', form);
    var say = function (t) { status.textContent = t; };
    form.pin.value = here;
    /* The state, from the PIN code. The customer can change it. */
    var guess = '';
    var place = function () {
      var v = form.pin.value.trim(); if (!zone(v)) { if (here) { here = ''; render(); } return; }
      if (v !== here) setPin(v);
      lookup(v, function (p) { if (p && form.pin.value.trim() === v && (!form.state.value || form.state.value === guess)) form.state.value = guess = p.state; });
    };
    form.pin.addEventListener('input', place); place();
    var check = function (d) {
      if (!d.name) return ['name', 'Please add your name.'];
      if (!/^(\+?91|0)?[6-9]\d{9}$/.test(d.phone)) return ['phone', 'Please add a 10-digit mobile number.'];
      if (d.email && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(d.email)) return ['email', 'Please check the email address.'];
      if (!d.address) return ['address', 'Please add your house, street and area.'];
      if (!zone(d.pin)) return ['pin', 'Please check the PIN code.'];
      if (!d.city) return ['city', 'Please add your town or city.'];
      if (!d.state) return ['state', 'Please choose your state.'];
      return null;
    };
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f && f.classList.contains('has-error')) { f.classList.remove('has-error'); e.target.removeAttribute('aria-invalid'); say(''); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.classList.contains('is-sending')) return;
      var d = {};
      new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
      d.phone = d.phone.replace(/[\s()-]/g, '').replace(/^0(?=\d{10}$)/, '');
      each('.has-error', function (f) { f.classList.remove('has-error'); }, form);
      var bad = check(d);
      if (bad) { var inp = form.elements[bad[0]]; inp.closest('.field').classList.add('has-error'); inp.setAttribute('aria-invalid', 'true'); inp.focus(); say(bad[1]); return; }
      read(); if (!cart.length) { render(); return; }
      setPin(d.pin);
      var t = sums(), z = zone(d.pin), town = d.city + ', ' + d.state, fee = t.free ? 'Free' : t.open ? 'to be confirmed' : rs(t.fee), total = rs(t.total) + (t.open ? ' + delivery' : '');
      var order = { kind: 'order', name: d.name, phone: d.phone, email: d.email, address: d.address, city: town, pin: d.pin, notes: d.notes,
        items: cart.map(function (it) { var p = byId[it.id]; return { code: p.code, name: p.name, size: p.border, colour: '', qty: it.qty, price: p.price, amount: p.price * it.qty }; }),
        subtotal: t.sub, delivery: t.fee, deliveryText: fee, deliveryDays: z.from + ' to ' + z.to + ' working days', total: t.total, totalText: total };
      var text = function (id) {
        return ['Hello Drape Shape, I have placed an order on your website' + (id ? ' (order ' + id + ')' : '') + '.', '']
          .concat(order.items.map(function (it) { return '- ' + it.code + ' ' + it.name + ' x ' + it.qty + ' = ' + rs(it.amount); }))
          .concat(['', 'Items: ' + rs(t.sub), 'Delivery: ' + fee, 'Total: ' + total, '', 'Name: ' + d.name, 'Mobile: ' + d.phone, 'Address: ' + d.address + ', ' + town + ' ' + d.pin])
          .concat(d.notes ? ['Note: ' + d.notes] : []).concat(['', 'Please send me the UPI payment details.']).join('\n');
      };
      var done = function (id) {
        var last = { id: id, mail: !!(id && d.email), wa: 'https://wa.me/' + (C.whatsappNumber || '918610849174') + '?text=' + encodeURIComponent(text(id)) };
        thanks(last); try { sessionStorage.setItem(LAST, JSON.stringify(last)); } catch (e) { /* only for coming back to this page */ }
        cart = []; save(); form.reset(); form.classList.remove('is-sending'); button.disabled = false; say('');
        window.scrollTo(0, 0); $('[data-co-done]').focus({ preventScroll: true });
        track('purchase', { transaction_id: id || '', value: t.total, currency: 'INR', items: order.items.length });
        /* WhatsApp opens by itself with the order typed in; the customer presses Send. If the browser stops the new tab, phones go there in this one. */
        var tab = window.open(last.wa, '_blank');
        if (tab) { try { tab.opener = null; } catch (e) { /* already another site */ } } else if (window.matchMedia('(pointer: coarse)').matches) location.href = last.wa;
      };
      form.classList.add('is-sending'); button.disabled = true; say('Placing your order…');
      if (!C.enquiryScript) { done(''); return; }
      fetch(C.enquiryScript, { method: 'POST', body: JSON.stringify(order) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || String(j.success) !== 'true') throw new Error('Not saved'); done(j.orderId || ''); })
        .catch(function () { done(''); });        // the order still reaches us: WhatsApp opens with all of it typed in
    });
  }

  /* ---------- Phones: the buy bar shows whenever the real buttons are off the screen ---------- */
  var bar = $('[data-bar]'), buy = $('.st-buy');
  if (bar && buy && window.IntersectionObserver) {
    bar.setAttribute('inert', '');
    new IntersectionObserver(function (list) {
      var on = !list[list.length - 1].isIntersecting;
      bar.classList.toggle('is-on', on); if (on) bar.removeAttribute('inert'); else bar.setAttribute('inert', '');
    }).observe(buy);
  }

  read(); render();
  if (form && !cart.length) { try { var before = JSON.parse(sessionStorage.getItem('ds-store-last')); if (before && /^https:\/\/wa\.me\//.test(before.wa)) thanks(before); } catch (e) { /* no order in this tab */ } }       // back from WhatsApp: the thank-you is still here
})();
