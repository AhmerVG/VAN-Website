/* Product page in tabs: shows 1 panel at a time. A link to a section inside a hidden panel opens that panel first.
   Without JavaScript every panel stays visible, one under the other. */
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.pd-tab'));
  if (!tabs.length) return;
  function panel(t) { return document.getElementById(t.getAttribute('aria-controls')); }
  function show(g) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-g') === g;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panel(t).hidden = !on;
    });
    window.dispatchEvent(new Event('resize'));
  }
  function fromHash(scroll) {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return false;
    var hit = tabs.filter(function (t) { return t.getAttribute('data-g') === id; })[0];
    if (hit) { show(id); return true; }
    var el = document.getElementById(id);
    if (!el) return false;
    var p = el.closest('.pd-panel');
    if (!p) return false;
    show(p.id.replace('panel-', ''));
    if (scroll) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 60);
    return true;
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () {
      show(t.getAttribute('data-g'));
      var bar = document.querySelector('.pd-tabs');
      if (bar.getBoundingClientRect().top < 0 || window.scrollY > bar.offsetTop) window.scrollTo(0, bar.offsetTop - 80);
    });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); n.click();
    });
  });
  if (!fromHash(true)) show(tabs[0].getAttribute('data-g'));
  window.addEventListener('hashchange', function () { fromHash(true); });
})();
