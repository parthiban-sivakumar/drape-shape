/* Range, market and buyer pages: the year in the footer and the spec-sheet print button. */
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
})();
