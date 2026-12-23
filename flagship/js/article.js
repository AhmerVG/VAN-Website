/* Knowledge articles, 26 Nov 2026.
   1. Mounts every interactive lens with the original engine (js/lens-engine.js) and its data (data/lenses.json).
   2. Marks the section in view in the side list.
   3. Shows the values of the lifted drawings on hover or tap (js/article-charts.js adds them per chart). */
(function () {
  'use strict';
  var me = document.currentScript;
  var base = me ? me.src : location.href;

  /* 1. Lenses */
  var lenses = document.querySelectorAll('.k-lens');
  if (lenses.length && window.d3 && window.mountLens) {
    fetch(new URL('../data/lenses.json?v=3', base).href)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (D) {
        lenses.forEach(function (el) {
          var spec = JSON.parse(el.getAttribute('data-lens'));
          try { window.mountLens(el, D, window.d3, spec.specs, { countries: spec.countries }); }
          catch (e) { fail(el); if (window.console) console.error(e); }
        });
      })
      .catch(function () { lenses.forEach(fail); });
  } else if (lenses.length) { lenses.forEach(fail); }
  function fail(el) { el.innerHTML = '<p class="lz-fail">This chart could not load. Please refresh the page.</p>'; }

  /* 2. Side list */
  var links = {}, toc = document.querySelector('.k-toc:not(.k-secbar)');
  if (toc && 'IntersectionObserver' in window) {
    toc.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting ? e.boundingClientRect.top : null; });
      var best = null, top = Infinity;
      Object.keys(seen).forEach(function (id) { if (seen[id] !== null && seen[id] < top) { top = seen[id]; best = id; } });
      if (!best) return;
      Object.keys(links).forEach(function (id) { links[id].toggleAttribute('aria-current', id === best); });
    }, { rootMargin: '-90px 0px -55% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
})();

/* On a phone the side list starts closed, so the article starts on screen; a tap on "In this article" opens it,
   and choosing a section closes it again. */
(function () {
  var box = document.querySelector('.k-toc__box');
  if (!box || !window.matchMedia) return;
  var mq = window.matchMedia('(max-width: 1023px)');
  if (mq.matches) box.removeAttribute('open');
  box.addEventListener('click', function (e) { if (mq.matches && e.target.closest('a')) box.removeAttribute('open'); });
})();

/* 27 Nov 2026: the section bar of the partner pages sits just under the floating menu, whose height differs
   between a phone and a computer, and the highlighted link is kept in view inside the bar. */
(function () {
  var bar = document.querySelector('.k-secbar'), pill = document.querySelector('.nav__pill');
  if (!bar) return;
  function place() {
    var b = pill ? pill.getBoundingClientRect().bottom : 70;
    bar.style.top = Math.round(Math.max(b, 0) + 8) + 'px';
    document.documentElement.style.setProperty('--secbar-top', Math.round(b + 70) + 'px');
  }
  place(); window.addEventListener('resize', place);
  /* the current section is the last one whose top has passed under the bar */
  var items = [].map.call(bar.querySelectorAll('a[href^="#"]'), function (a) { return [a, document.getElementById(a.getAttribute('href').slice(1))]; })
    .filter(function (x) { return x[1]; });
  var ticking = false;
  function mark() {
    ticking = false;
    var line = bar.getBoundingClientRect().bottom + 40, cur = null;
    items.forEach(function (x) { if (x[1].getBoundingClientRect().top <= line) cur = x[0]; });
    items.forEach(function (x) { x[0].toggleAttribute('aria-current', x[0] === cur); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
  if ('MutationObserver' in window) new MutationObserver(function () {
    var a = bar.querySelector('a[aria-current]'), ol = bar.querySelector('ol');
    if (a && ol) ol.scrollTo({ left: ol.scrollLeft + a.getBoundingClientRect().left - ol.getBoundingClientRect().left - 16, behavior: 'smooth' });
  }).observe(bar, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
})();

/* 1 Dec 2026 (design audit 3): on screens up to 1000 px the menu links sit behind a Menu button.
   Without this script the links stay visible as a row, as before. */
(function () {
  var nav = document.getElementById('nav'); if (!nav) return;
  var pill = nav.querySelector('.nav__pill'), links = nav.querySelector('.nav__links');
  if (!pill || !links || pill.querySelector('.nav__toggle')) return;
  if (!links.id) links.id = 'navLinks';
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'nav__toggle';
  b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', links.id);
  b.innerHTML = '<span class="nav__bars" aria-hidden="true"></span><span class="nav__word">Menu</span>';
  pill.insertBefore(b, links);
  nav.classList.add('has-toggle');
  function set(open) { nav.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) nav.classList.remove('is-hidden'); }
  b.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
  links.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); b.focus(); } });
  document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !pill.contains(e.target)) set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1000) set(false); });
})();

/* Product name kept on one line (Tahir, 17 Dec 2026): "VL-NPK" never breaks as "VL-" / "NPK"; a break is allowed only
   before "(Gurilla)". Works on the page text and on text that scripts draw later. Loaded from site.js and article.js;
   the flag makes it run once when a page loads both. textContent is unchanged. */
(function () {
  if (window.__vanNameHold) return; window.__vanNameHold = true;
  var NAME = 'VL-NPK', SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, NOSCRIPT: 1 };
  function held(p) { return p.nodeType === 1 && p.hasAttribute('data-hold') || (p.style && p.style.whiteSpace === 'nowrap' && p.textContent === NAME); }
  function fix(t) {
    var p = t.parentNode;
    if (!p || p.nodeType !== 1 || SKIP[p.nodeName] || held(p) || t.nodeValue.indexOf(NAME) < 0) return;
    if (p.closest && p.closest('svg,[contenteditable]')) return;
    var f = document.createDocumentFragment();
    t.nodeValue.split(/(VL-NPK)/).forEach(function (s, i) {
      if (!s) return;
      if (s === NAME) { var sp = document.createElement('span'); sp.setAttribute('data-hold', ''); sp.style.whiteSpace = 'nowrap'; sp.textContent = s; f.appendChild(sp); }
      else { if (i > 0 && s.charAt(0) === '(') f.appendChild(document.createElement('wbr')); f.appendChild(document.createTextNode(s)); }
    });
    p.replaceChild(f, t);
  }
  function sweep(root) {
    if (root.nodeType === 3) { fix(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(NAME) > -1) list.push(n);
    list.forEach(fix);
  }
  function start() {
    sweep(document.body);
    if (!window.MutationObserver) return;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') fix(m.target);
        else m.addedNodes.forEach(function (n) { sweep(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
