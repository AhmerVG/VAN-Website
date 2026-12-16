/* Your brand page. 27 Nov 2026: the library, the partnership tabs and the brief builder.
   3 Dec 2026 (Tahir chose draft A): the library is a wall of product cards under a finder bar; each card is a drawn pack
   that carries the brand name the visitor types; a drawer shows the facts; a bar at the bottom carries the choice to the
   brief; 5 sections fold. Data: js/library-data.js (window.VAN_LIBRARY). Nothing is sent anywhere: the brief opens
   WhatsApp or the email program with the message filled in, and the visitor sends it. */
(function () {
  'use strict';
  var D = window.VAN_LIBRARY;
  if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  D.LIB.forEach(function (x) { x.shelf = 'lib'; });
  D.OWN.forEach(function (x) { x.shelf = 'own'; x.stage = x.traded ? D.T : D.M; });
  var ALL = D.LIB.concat(D.OWN);
  ALL.forEach(function (x, i) { x.i = i; });
  /* Published detail further down the page (section 05), for the codes that have it */
  var DETAIL = { 'N-26L': 'detail-n26l', 'P-44L': 'detail-p44l', 'PK-82': 'detail-pk82', 'NP-540': 'detail-np', 'NP-838S': 'detail-np' };
  var BADGE = {}; BADGE[D.L] = 'PSQCA licensed · first batch within 60 days'; BADGE[D.V] = 'Validated · first batch in about 3 months'; BADGE[D.M] = 'Made in our plant'; BADGE[D.T] = 'Supplied by us';
  var label = function (x) { return x.shelf === 'lib' ? x.code + ' · ' + x.name : x.name; };
  var formHas = function (x, k) { return (x.form || '').toLowerCase().indexOf(k) > -1; };

  /* ---------- 1. The pack: a drawn bag for a solid, a drawn bottle for a liquid, and both for a formulation ----------
     that VAN can supply in either form (the data's phys field: Tahir's answers of 3 Dec 2026).
     The band takes the colour of the nutrient family and carries the brand name the visitor typed.
     The pack prints the nutrient family under the band. It prints no weight and no analysis (Tahir, 3 Dec 2026):
     each product has its own pack size, and a shortened analysis read as another grade. */
  var bag = { name: 'YOUR BRAND' };
  // The card and the facts panel use the same words for the physical form (editor, 3 Dec 2026).
  var PHYS = { solid: 'Solid', liquid: 'Liquid', either: 'Solid or liquid, as you prefer' };
  var PHYS_LONG = PHYS;
  function txt(x0, y, size, weight, fill, s, extra) { return '<text x="' + x0 + '" y="' + y + '" text-anchor="middle" font-family="Public Sans, sans-serif" font-weight="' + weight + '" font-size="' + size.toFixed(1) + '" fill="' + fill + '"' + (extra || '') + '>' + esc(s) + '</text>'; }
  function bagShape(c) { return '<path d="M15 9h90q6 0 6 6l-5 126q0 9-9 9H23q-9 0-9-9L9 15q0-6 6-6z" fill="#FBF9F4" stroke="rgba(23,26,22,.22)"/><path d="M13 18h94M14 142h92" stroke="rgba(23,26,22,.28)" stroke-dasharray="3 3"/><rect x="11" y="52" width="98" height="36" fill="' + c + '"/>'; }
  function bottleShape(c) { return '<path d="M47 4h26v15q21 9 21 31v96q0 9-9 9H35q-9 0-9-9V50q0-22 21-31z" fill="#FBF9F4" stroke="rgba(23,26,22,.22)"/><rect x="45" y="1" width="30" height="9" rx="2" fill="' + c + '"/><rect x="26" y="62" width="68" height="34" fill="' + c + '"/>'; }
  function pack(x) {
    var c = D.FAMILY[x.fam].color, liq = x.phys === 'liquid', both = x.phys === 'either';
    var b = ((bag.name || '').trim() || 'YOUR BRAND').toUpperCase().slice(0, 20), fam = D.FAMILY[x.fam].name;
    var w = liq ? 60 : 90;
    var fs = Math.max(5, Math.min(13, w / (Math.max(4, b.length) * 0.64))), afs = Math.max(5, Math.min(9.5, w / (Math.max(4, fam.length) * 0.56)));
    var y = liq ? 83 : 75;
    var main = (liq ? bottleShape(c) : bagShape(c)) + txt(60, y, fs, 700, '#fff', b, ' letter-spacing=".04em"') + txt(60, y + 28, afs, 600, '#171A16', fam);
    // Either form: the bag stands behind and a smaller bottle stands in front of it, on the right.
    if (both) main = '<g transform="translate(-8 4) scale(.9)">' + main + '</g><g transform="translate(64 62) scale(.6)">' + bottleShape(c) + '</g>';
    return '<svg viewBox="0 0 120 160" aria-hidden="true" focusable="false">' + main + '</svg>';
  }
  var badge = function (x) { return '<span class="lx-badge' + (x.stage === D.V ? ' is-v' : x.stage === D.L ? ' is-l' : '') + '">' + esc(BADGE[x.stage]) + '</span>'; };

  /* ---------- 2. The product wall: finder, cards, the facts drawer and the bar that carries the choice ---------- */
  var list = $('lxList'), pills = $('lxPills'), card = $('lxCard'), count = $('lxCount'), shelves = $('lxShelves'), bagName = $('bagName');
  var bar = $('lxPick'), barPack = $('lxPickPack'), barBrand = $('lxPickBrand'), barName = $('lxPickName'), barAsk = $('lxPickAsk');
  var st = { shelf: 'lib', fam: 'ALL', filter: 'ALL', sel: -1, open: false, all: false };
  var more = $('lxMore');
  if (more) more.addEventListener('click', function () { st.all = true; buildList(); });
  var FILTERS = {
    lib: [[D.L, BADGE[D.L]], [D.V, BADGE[D.V]], ['phys:solid', 'Supplied as solid'], ['phys:liquid', 'Supplied as liquid'], ['fertigation', 'Fertigation'], ['foliar', 'Foliar']],
    own: [[D.M, BADGE[D.M]], [D.T, BADGE[D.T]], ['phys:solid', 'Supplied as solid'], ['phys:liquid', 'Supplied as liquid'], ['fertigation', 'Fertigation'], ['foliar', 'Foliar']]
  };
  var NOUN = { lib: 'library formulations', own: 'formulations we already sell' };
  /* A formulation that can be supplied in either form matches both the Solid and the Liquid filter. */
  function match(x, f) {
    if (f === 'ALL') return true;
    if (f === D.L || f === D.V || f === D.M || f === D.T) return x.stage === f;
    if (f.indexOf('phys:') === 0) return x.phys === 'either' || x.phys === f.slice(5);
    return formHas(x, f);
  }
  function inShelf() { return ALL.filter(function (x) { return x.shelf === st.shelf; }); }
  function shown() { return inShelf().filter(function (x) { return (st.fam === 'ALL' || x.fam === st.fam) && match(x, st.filter); }); }
  function chip(text, n, on, fam, fn) {
    var b = el('button', 'chip'); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
    if (fam) { b.style.setProperty('--fam', D.FAMILY[fam].color); b.appendChild(el('i')); }
    b.appendChild(el('span', '', text)); b.appendChild(el('b', '', String(n)));
    b.addEventListener('click', fn); pills.appendChild(b);
  }
  function buildPills() {
    pills.textContent = '';
    var items = inShelf(), inFam = items.filter(function (x) { return st.fam === 'ALL' || x.fam === st.fam; });
    chip('All', items.length, st.fam === 'ALL' && st.filter === 'ALL', null, function () { st.fam = 'ALL'; st.filter = 'ALL'; buildPills(); buildList(); });
    Object.keys(D.FAMILY).forEach(function (f) {
      var n = items.filter(function (x) { return x.fam === f; }).length; if (!n) return;
      chip(D.FAMILY[f].name, n, st.fam === f, f, function () { st.fam = st.fam === f ? 'ALL' : f; st.filter = 'ALL'; buildPills(); buildList(); });
    });
    var sep = el('span', 'finder__sep'); sep.setAttribute('aria-hidden', 'true'); pills.appendChild(sep);
    FILTERS[st.shelf].forEach(function (f) {
      var n = inFam.filter(function (x) { return match(x, f[0]); }).length; if (!n) return;
      chip(f[1], n, st.filter === f[0], null, function () { st.filter = st.filter === f[0] ? 'ALL' : f[0]; buildPills(); buildList(); });
    });
  }
  function buildList() {
    list.textContent = '';
    var items = shown();
    /* The wall opens with its first rows only, so the page stays short. 1 button shows the rest.
       A chosen card is always shown. With any filter on, every match is shown. */
    var limit = window.matchMedia('(max-width: 900px)').matches ? 6 : 10;
    var cut = !st.all && st.fam === 'ALL' && st.filter === 'ALL' && items.length > limit && !items.slice(limit).some(function (x) { return x.i === st.sel; });
    (cut ? items.slice(0, limit) : items).forEach(function (x) {
      var b = el('button', 'card'); b.type = 'button'; b.style.setProperty('--fam', D.FAMILY[x.fam].color);
      b.setAttribute('aria-pressed', String(x.i === st.sel));
      b.innerHTML = '<span class="card__pack">' + pack(x) + '</span><span class="card__body"><span class="card__fam"><i></i>' + esc(x.shelf === 'lib' ? x.code : D.FAMILY[x.fam].name) + '</span><span class="card__name">' + esc(x.name) + '</span><span class="card__ana">' + esc(x.analysis || '') + '</span><span class="card__phys">' + esc(PHYS[x.phys]) + '</span><span>' + badge(x) + '</span></span>';
      b.addEventListener('click', function () { if (st.sel !== x.i) pickInBrief(x); st.sel = x.i; st.open = true; buildList(); });
      list.appendChild(b);
    });
    if (!items.length) list.appendChild(el('p', 'note', 'No formulation matches this filter.'));
    if (more) {
      more.hidden = !cut;
      if (cut) more.firstChild.textContent = 'Show all ' + items.length + ' ' + NOUN[st.shelf];
    }
    count.textContent = (cut ? limit : items.length) + ' of ' + inShelf().length + ' ' + NOUN[st.shelf];
    sync();
  }
  function row(k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; }
  function readiness(x) {
    if (x.shelf === 'own') return x.traded ? 'We sell this product now. We can also supply it under your brand.' : 'We make and sell this formulation now. We can also make it for sale under your brand.';
    return x.stage === D.L
      ? 'This formulation already holds a PSQCA licence. If you choose it, we give you the exclusive right to use its licence. You then launch the product under your brand without a new registration. We make its first commercial batch within 60 days of the signed order.'
      : 'We register this formulation with PSQCA under your brand, and then we make it. We make its first commercial batch in about 3 months from the signed order, registration included.';
  }
  function showCard() {
    var x = ALL[st.sel];
    if (!x || !st.open) { card.classList.remove('is-open'); card.setAttribute('aria-hidden', 'true'); return; }
    var fam = D.FAMILY[x.fam], own = x.shelf === 'own';
    card.style.setProperty('--fam', fam.color);
    card.innerHTML =
      '<div class="drawer__top">' + pack(x) + '<button class="drawer__x" id="lxClose" type="button" aria-label="Close">×</button></div>' +
      '<div class="drawer__mid"><div>' + badge(x) + '</div>' +
      '<p class="card__fam"><i></i>' + esc(own ? fam.name : x.code + ' · ' + fam.name) + '</p>' +
      '<h2 class="drawer__name">' + esc(x.name) + '</h2>' +
      '<dl class="drawer__rows">' + row('Analysis', x.analysis) + row('Supplied as', PHYS_LONG[x.phys]) + row('Form', x.form) + row('Use', x.use) + row('Technology', x.tech) + row('Readiness', readiness(x)) + '</dl>' +
      (DETAIL[x.code] ? '<p><a class="link-arrow" href="#' + DETAIL[x.code] + '">Read the published detail on ' + esc(x.code) + '</a></p>' : '') + '</div>' +
      '<div class="drawer__bot"><a class="btn" href="#brief" id="lxAsk"><span>Request this formulation</span></a></div>';
    card.classList.add('is-open'); card.setAttribute('aria-hidden', 'false');
    $('lxClose').addEventListener('click', closeCard);
    $('lxAsk').addEventListener('click', closeCard);
    card.querySelectorAll('a[href^="#detail"]').forEach(function (a) { a.addEventListener('click', closeCard); });
  }
  function closeCard() { st.open = false; showCard(); }
  /* 1 place updates everything that shows the choice: the cards, the drawer and the bar at the bottom.
     The brief form is filled when a card is chosen, and a formulation chosen in the form by hand is shown here too. */
  function sync() {
    var x = ALL[st.sel];
    showCard();
    if (!bar) return;
    bar.classList.toggle('is-on', !!x);
    if (!x) return;
    barPack.innerHTML = pack(x); barBrand.textContent = ((bag.name || '').trim() || 'YOUR BRAND').toUpperCase();
    barName.textContent = label(x) + ' · ' + BADGE[x.stage];
  }
  if (barAsk) barAsk.addEventListener('click', closeCard);
  if (bagName) bagName.addEventListener('input', function () { bag.name = bagName.value.toUpperCase(); buildList(); });
  if (shelves) shelves.querySelectorAll('[data-shelf]').forEach(function (b) {
    b.addEventListener('click', function () {
      st.shelf = b.getAttribute('data-shelf'); st.fam = 'ALL'; st.filter = 'ALL'; st.all = false;
      shelves.querySelectorAll('[data-shelf]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      buildPills(); buildList();
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.open) closeCard(); });
  /* The bar steps aside while the brief form is on screen, so it never covers the form. */
  if (bar && $('brief') && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { bar.classList.toggle('is-away', en[0].isIntersecting); }, { threshold: 0.15 }).observe($('brief'));

  /* ---------- 3. Tabs (keyboard: left and right arrows) ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (bar) {
    var tabs = [].slice.call(bar.querySelectorAll('[role="tab"]'));
    function pick(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; x.classList.toggle('is-on', on);
        var p = $(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); pick(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); pick(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ---------- 4. The partner brief ---------- */
  var fTrack = $('bTrack'), fForm = $('bForm'), fTon = $('bTon'), fCo = $('bCo'), prev = $('bPreview'), wa = $('bWa'), mail = $('bMail');
  var fPhys = $('bPhys'), fPhysField = $('bPhysField');
  if (fForm) {
    var opt = function (v, t) { var o = el('option', '', t); o.value = v; return o; };
    fForm.appendChild(opt('', 'Not decided yet'));
    var g1 = el('optgroup'); g1.label = 'Library formulations';
    D.LIB.forEach(function (x) { g1.appendChild(opt(String(x.i), x.code + ' · ' + x.name)); });
    var g2 = el('optgroup'); g2.label = 'Formulations we already sell';
    D.OWN.forEach(function (x) { g2.appendChild(opt(String(x.i), x.name + ' (' + x.analysis + ')')); });
    fForm.appendChild(g1); fForm.appendChild(g2);
  }
  function pickInBrief(x) {
    if (!fForm) return;
    fForm.value = String(x.i);
    if (fTrack) fTrack.value = x.shelf === 'own' ? 'Formulation we already sell' : x.stage === D.L ? 'Library formulation with a PSQCA licence' : 'Library formulation marked Validated';
    brief();
  }
  function brief() {
    if (!prev) return;
    var x = fForm.value === '' ? null : ALL[+fForm.value];
    var lines = ['Hello VAN. We would like you to make a product under our brand.'];
    if (fCo.value.trim()) lines.push('Company: ' + fCo.value.trim() + '.');
    lines.push('Way of working: ' + fTrack.value + '.');
    lines.push('Formulation: ' + (x ? (x.shelf === 'lib' ? x.code + ', ' + x.name : x.name + ' (' + x.analysis + ')') : 'not decided yet') + '.');
    /* The "Supplied as" choice shows only for a formulation that VAN can supply as a solid or as a liquid (3 Dec 2026). */
    var either = !!(x && x.phys === 'either');
    if (fPhysField) { fPhysField.hidden = !either; if (!either && fPhys) fPhys.value = ''; }
    if (either && fPhys) lines.push('Supplied as: ' + (fPhys.value || 'not decided yet') + '.');
    var t = parseFloat(fTon.value);
    if (t > 0) lines.push('Estimated quantity: ' + t.toLocaleString('en-US') + ' tonnes a year.');
    var msg = lines.join(' ');
    prev.textContent = msg;
    wa.href = 'https://wa.me/923005003041?text=' + encodeURIComponent(msg);
    mail.href = 'mailto:partner@van.com.pk?subject=' + encodeURIComponent('Partner brief: ' + fTrack.value) + '&body=' + encodeURIComponent(msg);
  }
  [fTrack, fForm, fPhys, fTon, fCo].forEach(function (f) { if (f) { f.addEventListener('input', brief); f.addEventListener('change', brief); } });
  brief();
  if (fForm) fForm.addEventListener('change', function () {
    st.sel = fForm.value === '' ? -1 : +fForm.value; st.open = false;
    var x = ALL[st.sel];
    if (x && list) {
      st.shelf = x.shelf; st.fam = 'ALL'; st.filter = 'ALL';
      if (shelves) shelves.querySelectorAll('[data-shelf]').forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-shelf') === st.shelf)); });
      buildPills();
    }
    if (list) buildList();
  });
  // The wall is drawn last, because choosing a card fills in the brief form.
  if (list) { buildPills(); buildList(); }

  /* ---------- 5. Folded sections (3 Dec 2026) ----------
     A section marked pp-fold shows its heading and 1 line, then a button. The words on the button are the ones
     Tahir approved for the folds on other pages. Without this script every section stays open. */
  var folds = [].slice.call(document.querySelectorAll('.pp-fold'));
  function setFold(sec, open) {
    sec.classList.toggle('is-open', open);
    var b = sec.querySelector('.pp-fold__btn'); if (b) { b.setAttribute('aria-expanded', String(open)); b.firstChild.textContent = open ? 'Close this section' : 'Open this section'; }
  }
  folds.forEach(function (sec, k) {
    var body = sec.querySelector('.pp-in'), head = sec.querySelector('.band__head'); if (!body || !head) return;
    if (!body.id) body.id = 'fold-' + (sec.id || k);
    var b = el('button', 'pp-fold__btn'); b.type = 'button'; b.appendChild(el('span', '', 'Open this section'));
    b.setAttribute('aria-controls', body.id); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () { setFold(sec, !sec.classList.contains('is-open')); });
    head.appendChild(b);
    sec.classList.add('can-fold');
  });

  /* ---------- 6. A link to something inside a folded or closed part opens it first ---------- */
  function openFor(hash) {
    if (!hash || hash.length < 2) return;
    var t = document.getElementById(hash.slice(1)); if (!t) return;
    var sec = t.closest('.pp-fold'), d = t.tagName === 'DETAILS' ? t : t.closest('details');
    /* A target inside a tab that is not showing: the tab is opened first (for example #blind-chain). */
    var pn = t.closest('[role="tabpanel"]');
    if (pn && pn.hidden) { var tb = document.querySelector('[role="tab"][aria-controls="' + pn.id + '"]'); if (tb) tb.click(); }
    if (!sec && !d) return false;
    if (sec) setFold(sec, true);
    if (d) d.open = true;
    setTimeout(function () { t.scrollIntoView({ block: 'start' }); }, 30);
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var h = a.getAttribute('href');
    if (openFor(h) === true) { e.preventDefault(); history.replaceState(null, '', h); }
  });
  window.addEventListener('hashchange', function () { openFor(location.hash); });
  if (openFor(location.hash) === false) { var land = document.getElementById(location.hash.slice(1)); setTimeout(function () { land.scrollIntoView({ block: 'start' }); }, 60); }
})();
