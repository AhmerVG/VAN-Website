/* About page, 8 Dec 2026 (Tahir approved, by panel). Made from the test file about-board.js in the concepts folder.
   Tahir (6 Dec 2026): "make board panel more powerful and interactive and like a drawer opening softly".
   Each director becomes a card. The first line of his profile (for example "With VAN since the beginning") moves up into the card,
   under his name, so it shows while the card is closed. The rest of the profile sits in a drawer that opens softly
   (the styles are in css/about-alive.css). Opening 1 card closes the one that was open. No word is changed.
   js/about.js still opens and closes the cards; this script only arranges them, keeps the closed text away from screen readers,
   closes the other cards and keeps the opened card in view. Calm mode: the drawer opens at once. */
(function () {
  'use strict';
  var rows = [].slice.call(document.querySelectorAll('.people__list li.has-brief.can-fold'));
  if (!rows.length) return;
  var calm = document.documentElement.classList.contains('calm');
  rows.forEach(function (li) {
    var brief = li.querySelector('.people__brief'), name = li.querySelector('.people__name'), role = li.querySelector('.people__role'), tog = li.querySelector('.people__toggle');
    if (!brief || !name || !tog) return;
    var head = document.createElement('div'); head.className = 'pb-head';
    if (role) head.appendChild(role);
    head.appendChild(name);
    var first = brief.querySelector('p');
    if (first) { first.classList.add('pb-tag'); head.appendChild(first); }
    li.insertBefore(head, tog);
    var inner = document.createElement('div'); inner.className = 'pb-in';
    while (brief.firstChild) inner.appendChild(brief.firstChild);
    brief.appendChild(inner);
    li.classList.add('pb');
    if (li.parentNode) li.parentNode.classList.add('pb-list');
    shut(li, !li.classList.contains('is-open'));
  });
  function shut(li, closed) {
    var br = li.querySelector('.people__brief'); if (!br) return;
    if (closed) { br.setAttribute('aria-hidden', 'true'); br.inert = true; } else { br.removeAttribute('aria-hidden'); br.inert = false; }
  }
  function keepInView(li) {
    var r = li.getBoundingClientRect(), top = 96;
    if (r.top >= top && r.top < window.innerHeight - 160) return;
    var y = window.pageYOffset + r.top - top, L = window.VANSite && window.VANSite.lenis;
    if (L && L.scrollTo) L.scrollTo(y, { duration: 0.9 }); else window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
  }
  var mo = new MutationObserver(function (list) {
    list.forEach(function (m) {
      var li = m.target, open = li.classList.contains('is-open');
      shut(li, !open);
      if (!open) return;
      rows.forEach(function (o) { if (o !== li && o.classList.contains('is-open')) { var t = o.querySelector('.people__toggle'); if (t) t.click(); } });
      setTimeout(function () { keepInView(li); }, calm ? 0 : 780);
    });
  });
  rows.forEach(function (li) { mo.observe(li, { attributes: true, attributeFilter: ['class'] }); });
})();
