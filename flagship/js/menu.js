/* 13 Dec 2026 (Tahir approved, by panel): dropdowns for Vitalytics, Our science and About, and on phones a tab bar
   (Plan, Products, Vitalytics, Buy, More). Without this script the menu shows every link as a plain list. */
(function () {
  var nav = document.getElementById('nav'); if (!nav) return;
  var links = nav.querySelector('.nav__links'); if (!links) return;
  var grps = [].slice.call(links.querySelectorAll('.nav__grp'));
  function close(except) { grps.forEach(function (g) { if (g !== except) { g.classList.remove('is-open'); var b = g.querySelector('.nav__gb'); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  grps.forEach(function (g) {
    var b = g.querySelector('.nav__gb'); if (!b) return;
    b.addEventListener('click', function (e) { e.stopPropagation(); var open = !g.classList.contains('is-open'); close(g); g.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (g.querySelector('a[aria-current="page"]')) g.classList.add('is-here');
  });
  document.addEventListener('click', function (e) { if (!links.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  // Phone tab bar. Its addresses are read from the menu links, so they work from a page at any depth.
  function href(sel) { var a = nav.querySelector(sel); return a ? a.getAttribute('href') : null; }
  var plan = href('.btn[href$="crops.html"]') || (href('a[href$="products.html"]') || 'products.html').replace(/products\.html$/, 'crops.html');
  var tabs = [
    ['Plan', plan, '<path d="M12 21V10"/><path d="M12 13c-4 0-6-2.5-6-6 4 0 6 2.5 6 6z"/><path d="M12 11c0-3.5 2-6 6-6 0 3.5-2 6-6 6z"/>'],
    ['Products', href('.nav__links > a[href$="products.html"]'), '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4"/><path d="M12 12v9"/>'],
    ['Vitalytics', href('.nav__dd a[href$="vitalytics.html"]'), '<path d="M4 19h16"/><path d="M6 16l4-5 3 3 5-7"/>'],
    ['Buy', href('.nav__mob[href$="where-to-buy.html"]'), '<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>']
  ];
  if (tabs.some(function (t) { return !t[1]; })) return;
  var bar = document.createElement('nav'); bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Quick menu');
  var here = location.pathname.replace(/\/$/, '/index.html');
  tabs.forEach(function (t) {
    var a = document.createElement('a'); a.href = t[1];
    if (a.pathname === here) a.setAttribute('aria-current', 'page');
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + t[2] + '</svg><span>' + t[0] + '</span>';
    bar.appendChild(a);
  });
  var more = document.createElement('button'); more.type = 'button'; more.setAttribute('aria-expanded', 'false');
  more.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg><span>More</span>';
  more.addEventListener('click', function (e) {
    e.stopPropagation();
    var t = nav.querySelector('.nav__toggle'); if (!t) { location.href = href('.nav__links > a[href$="products.html"]'); return; }
    t.click(); window.scrollTo({ top: 0 });
  });
  new MutationObserver(function () { more.setAttribute('aria-expanded', nav.classList.contains('is-open') ? 'true' : 'false'); }).observe(nav, { attributes: true, attributeFilter: ['class'] });
  bar.appendChild(more);
  document.body.appendChild(bar); document.body.classList.add('has-tabbar');
})();
