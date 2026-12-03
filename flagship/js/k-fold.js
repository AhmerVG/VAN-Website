/* Long article pages: sections fold on phones. 2 Dec 2026 (Tahir), first used on brands/vital-urea.html; same behaviour as the
   Soil Atlas (js/pages/soil-fold.js). On a phone (up to 700 px) every section of an <article data-fold> shows its heading and
   opening lines, then a button opens it. Wider screens and print show everything.
   Nothing is moved: the heading block and its parents are marked (class kf-chain) and a style rule hides whatever comes after them
   in a folded section (css/k-fold.css), so parts a page script adds later are folded too, and the page scripts keep their elements.
   A link to anything inside a folded section (the section bar, an in-page link, an address with #…) opens that section first.
   Added to a page by Re-skin tools\articlefold.py, with css/k-fold.css. */
(function () {
  'use strict';
  var art = document.querySelector('article[data-fold]'); if (!art) return;
  // 3 Dec 2026 (overnight, for Tahir's review): a page marked data-fold-wide folds on every screen width, laptops included.
  var wide = art.hasAttribute('data-fold-wide');
  var mq = wide ? { matches: true } : (window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false });
  var folds = [];
  // Sections that stay open on phones (Tahir's ruling per page), as ids in data-fold-keep, for example data-fold-keep="k-1 programme".
  var keepOpen = (art.getAttribute('data-fold-keep') || '').split(/\s+/).filter(Boolean);
  // Addresses a page script scrolls to by itself, as "?param:section-id" or "#prefix:section-id" in data-fold-links. Example: on the
  // wheat plan the Soil Atlas links with ?district= (or #card=), and creator.js scrolls to the Nutrition creator, so it opens first.
  var linkOpen = (art.getAttribute('data-fold-links') || '').split(/\s+/).filter(Boolean).filter(function (e) {
    var i = e.lastIndexOf(':'), key = e.slice(1, i);
    if (e.charAt(0) === '?') { try { return new URLSearchParams(location.search).has(key); } catch (x) { return location.search.indexOf(key + '=') >= 0; } }
    return e.charAt(0) === '#' && location.hash.slice(1).indexOf(key) === 0;
  }).map(function (e) { return e.slice(e.lastIndexOf(':') + 1); });

  // Runs after the page's own scripts have finished building at DOMContentLoaded: on phones, the crop pages' own script
  // (crop-tools/balance.js, initFolds) moves some sections into closed boxes (<details>); those are already folded and are skipped.
  function init() {
  // On a data-fold-wide page, a section without an id that comes after the last section kept open gets an id, so it folds too.
  if (wide) {
    var kids = Array.prototype.slice.call(art.children), last = -1, auto = 0;
    kids.forEach(function (s, i) { if (keepOpen.indexOf(s.id) >= 0) last = i; });
    kids.forEach(function (s, i) { if (i > last && s.tagName === 'SECTION' && !s.id && !/k-sec--end/.test(s.className)) s.id = 'kf-auto-' + (++auto); });
  }
  Array.prototype.forEach.call(art.children, function (sec) {
    if (sec.tagName !== 'SECTION' || !sec.id || keepOpen.indexOf(sec.id) >= 0) return;
    // The heading: the first h2 or h3, or, in a section with none, its first label (k-upper or k-eyebrow).
    var head = sec.querySelector('h2, h3') || sec.querySelector('.k-upper, .k-eyebrow'); if (!head || head.closest('details')) return;
    // What stays visible: the small block that holds the heading (label, heading, opening line), or the heading alone.
    var keep = head, par = head.parentElement;
    if (par && par !== sec && par.children.length <= 4) keep = par;
    var later = false, n = keep;
    while (n && n !== sec) { n.classList.add('kf-chain'); if (n.nextElementSibling) later = true; n = n.parentElement; }
    if (!later) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'kf-toggle';
    btn.setAttribute('aria-controls', sec.id);
    keep.insertAdjacentElement('afterend', btn);
    var f = { sec: sec, btn: btn, open: false };
    folds.push(f);
    btn.addEventListener('click', function () { set(f, !f.open); });
  });
  if (!folds.length) return;
  start();
  }

  function set(f, open) {
    f.open = open;
    var shut = mq.matches && !open;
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
  var refold = function () { folds.forEach(function (f) { set(f, f.open); }); };
  if (mq.addEventListener) mq.addEventListener('change', refold); else if (mq.addListener) mq.addListener(refold);

  function start() {
    folds.forEach(function (f) { set(f, linkOpen.indexOf(f.sec.id) >= 0); });
    openHash(location.hash);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
