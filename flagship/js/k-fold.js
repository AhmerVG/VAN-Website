/* Long article pages: sections fold on phones. 2 Dec 2026 (Tahir), first used on brands/vital-urea.html; same behaviour as the
   Soil Atlas (js/pages/soil-fold.js). On a phone (up to 700 px) every section of an <article data-fold> shows its heading and
   opening lines, then a button opens it. Wider screens and print show everything.
   Nothing is moved: the rest of a folded section is only hidden (class kf-hide), so the page scripts keep their elements.
   A link to anything inside a folded section (the section bar, an in-page link, an address with #…) opens that section first.
   Added to a page by Re-skin tools\articlefold.py, with css/k-fold.css. */
(function () {
  'use strict';
  var art = document.querySelector('article[data-fold]'); if (!art) return;
  var mq = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false };
  var folds = [];

  Array.prototype.forEach.call(art.children, function (sec) {
    if (sec.tagName !== 'SECTION' || !sec.id) return;
    // The heading: the first h2 or h3, or, in a section with none, its first label (k-upper or k-eyebrow).
    var head = sec.querySelector('h2, h3') || sec.querySelector('.k-upper, .k-eyebrow'); if (!head) return;
    // What stays visible: the small block that holds the heading (label, heading, opening line), or the heading alone.
    var keep = head, par = head.parentElement;
    if (par && par !== sec && par.children.length <= 4) keep = par;
    var hide = [], n = keep;
    while (n && n !== sec) {
      for (var s = n.nextElementSibling; s; s = s.nextElementSibling) hide.push(s);
      n = n.parentElement;
    }
    if (!hide.length) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'kf-toggle';
    btn.setAttribute('aria-controls', sec.id);
    keep.insertAdjacentElement('afterend', btn);
    var f = { sec: sec, hide: hide, btn: btn, open: false };
    folds.push(f);
    btn.addEventListener('click', function () { set(f, !f.open); });
  });
  if (!folds.length) return;

  function set(f, open) {
    f.open = open;
    var shut = mq.matches && !open;
    f.hide.forEach(function (x) { x.classList.toggle('kf-hide', shut); });
    f.sec.classList.toggle('kf-folded', shut);
    f.btn.hidden = !mq.matches;
    f.btn.setAttribute('aria-expanded', String(!shut));
    f.btn.textContent = shut ? 'Open this section' : 'Close this section';
    if (!shut && mq.matches) window.dispatchEvent(new Event('resize'));
  }
  function openFor(el) { folds.forEach(function (f) { if (!f.open && f.sec.contains(el)) set(f, true); }); }
  function openHash(h) {
    if (!h || h.length < 2) return;
    var el; try { el = document.getElementById(decodeURIComponent(h.slice(1))); } catch (e) { el = null; }
    if (el) openFor(el);
  }

  // A link's target opens before the page scrolls to it (capture phase, before the page's own link handlers).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a) return;
    var u = a.getAttribute('href'), i = u.indexOf('#');
    if (i > 0 && u.slice(0, i).replace(/^.*\//, '') !== location.pathname.replace(/^.*\//, '')) return;
    openHash(u.slice(i));
  }, true);
  window.addEventListener('hashchange', function () { openHash(location.hash); });
  window.addEventListener('beforeprint', function () { folds.forEach(function (f) { f.hide.forEach(function (x) { x.classList.remove('kf-hide'); }); }); });
  window.addEventListener('afterprint', function () { folds.forEach(function (f) { set(f, f.open); }); });
  var refold = function () { folds.forEach(function (f) { set(f, f.open); }); };
  if (mq.addEventListener) mq.addEventListener('change', refold); else if (mq.addListener) mq.addListener(refold);

  folds.forEach(function (f) { set(f, false); });
  openHash(location.hash);
})();
