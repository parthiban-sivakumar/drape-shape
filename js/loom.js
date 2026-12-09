/* Video and photos of your own looms, set in js/config.js.
   millVideo: a video file plays behind "Woven in Erode. Worn everywhere."; a YouTube link adds a "Watch the looms" button.
   millPhotos: your own photos lead the "From our mill" row, in place of the illustrations. */
(function () {
  'use strict';

  var C = window.SITE_CONFIG || {};
  var q = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };

  var video = String(C.millVideo || '').trim();
  var media = q('[data-feel-media]');
  if (video && media) {
    var yt = video.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (yt) {
      var watch = q('[data-feel-watch]');
      watch.href = 'https://www.youtube.com/watch?v=' + yt[1];
      watch.hidden = false;
    } else {
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var pic = media.querySelector('img');
      var poster = pic ? pic.getAttribute('src') : '';
      media.innerHTML = '<video src="' + esc(video) + '" poster="' + esc(poster) + '" muted playsinline loop preload="metadata"' + (still ? '' : ' autoplay') + ' aria-label="Our powerlooms at work"></video>';
    }
  }

  var photos = (C.millPhotos || []).filter(Boolean);
  var strip = q('[data-strip]');
  if (photos.length && strip) {
    var cells = strip.children;
    photos.slice(0, cells.length).forEach(function (photo, i) {
      var src = typeof photo === 'string' ? photo : photo.src;
      var alt = (typeof photo === 'string' ? '' : photo.alt) || 'Cloth from our mill in Nasiyanur, Erode';
      var a = document.createElement('a');
      a.className = 'strip-ph';
      a.href = src;
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">';
      strip.replaceChild(a, cells[i]);
    });
  }
})();
