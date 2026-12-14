/* Soil Atlas: sections fold on phones. 2 Dec 2026 (Tahir): on phones the hero, the map and the soil test buttons stay open;
   each of the 6 sections below shows its heading and opening lines, and opens on tap. Wider screens and print show everything.
   Nothing is moved in the page: the rest of a folded section is only hidden (class sf-hide), so the page scripts keep their elements.
   A link to anything inside a folded section (the section bar, the hero button, "card 07") opens that section first.
   Added to soil.html by Re-skin tools\soilfold.py. */
(function () {
  'use strict';
  // 14 Dec 2026 (Tahir): All 36 districts compared stays open, so it is not folded.
  var IDS = ['soil-relations', 'soil-outlook', 'soil-analytes', 'soil-built', 'soil-method'];
  // 3 Dec 2026 (overnight, for Tahir's review): the 6 sections now fold on laptops too (the page was 17 laptop screens long).
  // To go back to "phones only", set WIDE to false.
  var WIDE = true;
  var mq = WIDE ? { matches: true } : (window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false });
  var folds = [];

  IDS.forEach(function (id) {
    var sec = document.getElementById(id); if (!sec) return;
    var head = sec.querySelector('h2, h3'); if (!head) return;
    // The block that stays visible: the section header (eyebrow, heading, lead), or, with no header, the heading and what comes before it.
    var keep = head.parentElement.classList.contains('k-sec__head') ? head.parentElement : head;
    var hide = [], n = keep;
    while (n && n !== sec) {
      for (var s = n.nextElementSibling; s; s = s.nextElementSibling) hide.push(s);
      n = n.parentElement;
    }
    if (!hide.length) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sf-toggle';
    btn.setAttribute('aria-controls', id);
    keep.insertAdjacentElement('afterend', btn);
    hide = hide.filter(function (x) { return x !== btn; });
    folds.push({ sec: sec, hide: hide, btn: btn, open: false });
    btn.addEventListener('click', function () { set(fold(sec), !fold(sec).open); });
  });
  if (!folds.length) return;

  function fold(sec) { for (var i = 0; i < folds.length; i++) if (folds[i].sec === sec) return folds[i]; return null; }
  function set(f, open) {
    f.open = open;
    var shut = mq.matches && !open;
    f.hide.forEach(function (x) { x.classList.toggle('sf-hide', shut); });
    f.sec.classList.toggle('sf-folded', shut);
    f.btn.hidden = !mq.matches;
    f.btn.setAttribute('aria-expanded', String(!shut));
    f.btn.textContent = shut ? 'Open this section' : 'Close this section';
    if (!shut) window.dispatchEvent(new Event('resize'));
  }
  function openFor(el) {
    for (var i = 0; i < folds.length; i++) if (folds[i].sec.contains(el) && !folds[i].open) set(folds[i], true);
  }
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
  window.addEventListener('beforeprint', function () { folds.forEach(function (f) { f.hide.forEach(function (x) { x.classList.remove('sf-hide'); }); }); });
  window.addEventListener('afterprint', function () { folds.forEach(function (f) { set(f, f.open); }); });
  if (mq.addEventListener) mq.addEventListener('change', function () { folds.forEach(function (f) { set(f, f.open); }); });

  folds.forEach(function (f) { set(f, false); });
  openHash(location.hash);
  // A link that the page script scrolls to by itself opens its section first: ?rel= (the relations chart), ?district= (the district table).
  if (/[?&]rel=/.test(location.search)) openHash('#soil-relations');
  else if (/[?&]district=/.test(location.search) && !/[?&]from=/.test(location.search)) openHash('#soil-districts');
})();
