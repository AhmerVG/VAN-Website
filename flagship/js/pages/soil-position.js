/* Soil Atlas section 06 (soil.html) and Research section 07 (research.html). Approved by Tahir on 7 Dec 2026 (draft 6).
   1. The full position opens like a drawer (button .sp-open). Opening it moves the page to the start of the drawer.
   2. The side list of the 9 parts marks the part on screen.
   3. The nutrient mix bars and the potash bars grow when they come into view.
   4. Research page: the 4 rights act as tabs over the 4R table.
   Calm mode: the drawer opens at once and nothing grows. Made from concepts/soil-position.js, the test page script Tahir saw. */
(function () {
  'use strict';
  var root = document.documentElement, calm = root.classList.contains('calm');
  if (!calm) root.classList.add('motion');

  /* the gap under the sticky section bar, so a part never starts under it */
  function topGap() {
    var b = document.querySelector('.k-secbar'), r = b && b.getBoundingClientRect();
    return r && r.height > 0 && r.bottom > 0 && r.bottom < window.innerHeight / 2 ? Math.round(r.bottom + 18) : 120;
  }
  function lenisTo(el) {
    var y = window.pageYOffset + el.getBoundingClientRect().top - topGap(), L = window.VANSite && window.VANSite.lenis;
    if (L && L.scrollTo) L.scrollTo(y, { duration: calm ? 0 : 1.1 }); else window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
  }

  /* 1. drawer */
  var full = document.querySelector('.sp-full');
  if (full) {
    var btn = full.querySelector('.sp-open'), dr = full.querySelector('.sp-drawer');
    var set = function (open) {
      full.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { dr.removeAttribute('aria-hidden'); dr.inert = false; } else { dr.setAttribute('aria-hidden', 'true'); dr.inert = true; }
      var t = btn.querySelector('.sp-open__t'); if (t) t.textContent = open ? t.getAttribute('data-close') : t.getAttribute('data-open');
    };
    set(/[?&]open=1/.test(location.search) || location.hash.indexOf('#sp-') === 0);
    btn.addEventListener('click', function () {
      var open = !full.classList.contains('is-open'); set(open);
      if (open) setTimeout(function () { lenisTo(btn); }, calm ? 0 : 120);
      setTimeout(function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }, calm ? 0 : 950);
    });
    full.querySelectorAll('.sp-nav a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var el = document.querySelector(a.getAttribute('href')); if (!el) return;
        e.preventDefault(); lenisTo(el);
      });
    });
    /* the side list stays on screen just under the section bar */
    var setTop = function () { full.style.setProperty('--sp-top', topGap() + 'px'); };
    var ticking = false, onScroll = function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; setTop(); }); };
    setTop(); window.addEventListener('resize', onScroll); window.addEventListener('scroll', onScroll, { passive: true });
    /* 2. the part on screen */
    var links = [].slice.call(full.querySelectorAll('.sp-nav a'));
    if ('IntersectionObserver' in window && links.length) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id); });
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      full.querySelectorAll('.sp-part').forEach(function (p) { io.observe(p); });
    }
  }

  /* 3. bars grow in view */
  var grow = [].slice.call(document.querySelectorAll('.sp-mix, .sp-flow'));
  if (calm || !('IntersectionObserver' in window)) grow.forEach(function (g) { g.classList.add('is-in'); });
  else {
    var gio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); gio.unobserve(en.target); } });
    }, { threshold: 0.4 });
    grow.forEach(function (g) { gio.observe(g); });
  }

  /* 4. Research page: the 4 rights as tabs over the table */
  var r4 = document.querySelector('.r4');
  if (r4) {
    var tabs = [].slice.call(r4.querySelectorAll('.r4-right')), rows = [].slice.call(r4.querySelectorAll('.r4-table tbody tr'));
    var pick = function (k) {
      tabs.forEach(function (t) { var on = t.getAttribute('data-r') === k; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
      rows.forEach(function (r) { r.classList.toggle('is-on', r.getAttribute('data-r') === k); });
      r4.setAttribute('data-pick', k);
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t.getAttribute('data-r')); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; pick(n.getAttribute('data-r')); n.focus();
      });
    });
    pick('source');
  }
})();
