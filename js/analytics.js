/* Drape Shape: cookie choice and Google Analytics.
 * Nothing from Google loads until the visitor taps Accept. The choice is kept in
 * this browser and can be changed any time with "Cookie settings" in the footer.
 * Set gaId in js/config.js (a "G-…" measurement ID) to switch this on. */
(function () {
  'use strict';

  var C = window.SITE_CONFIG || {};
  var ID = String(C.gaId || '').trim();
  var KEY = 'ds-cookies';            // 'yes' or 'no'
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function choice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function remember(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } }

  function load() {
    if (!ID) return;
    window['ga-disable-' + ID] = false;
    if (loaded) return;
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    // Only the live site reports to Google; local previews just say what would happen.
    if (!/(^|\.)drapeshape\.com$/.test(location.hostname)) { console.info('[analytics] preview: would load ' + ID); return; }
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  // Remove Google Analytics cookies after a visitor declines.
  function clearCookies() {
    window['ga-disable-' + ID] = true;
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  // Count one action. Does nothing unless the visitor accepted.
  window.dsTrack = function (name, params) {
    if (!loaded || window['ga-disable-' + ID]) return;
    gtag('event', name, params || {});
    if (!/(^|\.)drapeshape\.com$/.test(location.hostname)) console.info('[analytics] event', name, JSON.stringify(params || {}));
  };

  function placeOf(a) {
    if (a.closest('footer')) return 'footer';
    if (a.closest('header')) return 'header';
    var p = a.parentElement && a.parentElement.closest('[id]');
    return p ? p.id : '';
  }

  if (!ID) return;

  /* ---------- The notice ---------- */
  var bar;
  function hide() { if (bar) { bar.hidden = true; } }
  function show() {
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'cookie';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Cookie choice');
      bar.innerHTML =
        '<p class="cookie-text">We would like to count visits with Google Analytics cookies. <a href="/privacy.html">Privacy</a></p>' +
        '<div class="cookie-btns">' +
          '<button type="button" class="btn btn-s btn-line" data-cookie="no">Decline</button>' +
          '<button type="button" class="btn btn-s btn-ink" data-cookie="yes">Accept</button>' +
        '</div>';
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cookie]');
        if (!b) return;
        var yes = b.dataset.cookie === 'yes';
        remember(yes ? 'yes' : 'no');
        hide();
        if (yes) { load(); } else { clearCookies(); }
      });
      document.body.appendChild(bar);
    }
    bar.hidden = false;
  }

  var c = choice();
  if (c === 'yes') load();
  else if (c === 'no') window['ga-disable-' + ID] = true;

  function ready() {
    if (c !== 'yes' && c !== 'no') show();
    document.querySelectorAll('[data-cookie-settings]').forEach(function (el) {
      el.hidden = false;
      el.addEventListener('click', function () { show(); var a = bar.querySelector('[data-cookie="yes"]'); if (a) a.focus(); });
    });

    // Taps on WhatsApp, call, email and catalogue links, wherever they are on the page.
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      var place = placeOf(a);
      if (/^https:\/\/wa\.me\//.test(href)) window.dsTrack('whatsapp_click', { link_location: place });
      else if (/^tel:/.test(href)) window.dsTrack('phone_click', { link_location: place });
      else if (/^mailto:/.test(href)) window.dsTrack('email_click', { link_location: place });
      else if (/\.pdf$/.test(href)) window.dsTrack('catalogue_download', { link_location: place });
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
