/* Site search, 2 Dec 2026 (Tahir: full site search, with the local words).
   A search button in the menu opens a box that searches every page, crop plan and product of the site.
   The index (flagship/js/search-index.js, window.VAN_SEARCH) is written by the build (assemble.js) from each page's
   own title and description, with the old site's local words for crops and products (source/src/lib/findWords.ts, D-255).
   Matching is the old site's: every typed word must be in the entry; if nothing matches exactly, a word of 4 or more
   letters may be 1 letter off (2 off for 7 or more letters), 2 swapped letters count as 1, and the first letter must be right. */
(function () {
  'use strict';
  var IDX = window.VAN_SEARCH;
  var nav = document.getElementById('nav');
  if (!IDX || !nav) return;
  var pill = nav.querySelector('.nav__pill');
  if (!pill || pill.querySelector('.nav__search')) return;

  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d.push([i]);
    for (j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      var low = Infinity;
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        if (d[i][j] < low) low = d[i][j];
      }
      if (low > max) return max + 1;
    }
    return d[a.length][b.length];
  }
  function words(q) { return q.trim().toLowerCase().split(/\s+/).filter(Boolean); }
  function exact(hay, ws) { return ws.length > 0 && ws.every(function (w) { return hay.indexOf(w) > -1; }); }
  function slip(hay, ws, tokens) {
    var total = 0;
    for (var k = 0; k < ws.length; k++) {
      var w = ws[k];
      if (hay.indexOf(w) > -1) continue;
      if (!/^[a-z]+$/.test(w) || w.length < 4) return -1;
      var max = w.length >= 7 ? 2 : 1, best = max + 1;
      for (var t = 0; t < tokens.length; t++) { var tok = tokens[t]; if (tok[0] === w[0] && tok.length >= 4) best = Math.min(best, distance(w, tok, max)); }
      if (best > max) return -1;
      total += best;
    }
    return total;
  }
  var entries = IDX.map(function (e) {
    var hay = (e.t + ' ' + e.d + ' ' + (e.w || '')).toLowerCase();
    return { e: e, hay: hay, title: e.t.toLowerCase(), tokens: hay.split(/[^0-9a-z؀-ۿ]+/).filter(Boolean) };
  });
  function find(q) {
    var ws = words(q); if (!ws.length) return [];
    var hits = entries.filter(function (x) { return exact(x.hay, ws); }).map(function (x) {
      return { x: x, s: (exact(x.title, ws) ? 0 : 1) + (x.e.k === 'Page' ? 0.5 : 0) };
    });
    if (!hits.length) hits = entries.map(function (x) { var c = slip(x.hay, ws, x.tokens); return c < 0 ? null : { x: x, s: 2 + c }; }).filter(Boolean);
    hits.sort(function (a, b) { return a.s - b.s; });
    return hits.slice(0, 12).map(function (h) { return h.x.e; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* The button, in the menu pill, before the crop plan button */
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'nav__search'; b.setAttribute('aria-label', 'Search the site'); b.setAttribute('aria-haspopup', 'dialog');
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>';
  var cta = pill.querySelector('.btn');
  pill.insertBefore(b, cta || null);

  /* The box */
  var box = document.createElement('div');
  box.className = 'sx'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Search the site');
  box.innerHTML = '<div class="sx__panel"><div class="sx__row"><label class="sx__label" for="sxInput">Search crops, products, articles and pages</label>' +
    '<button type="button" class="sx__close" aria-label="Close the search">×</button></div>' +
    '<input class="sx__input" id="sxInput" type="search" autocomplete="off" spellcheck="false" placeholder="For example: wheat, gandum, urea, soil">' +
    '<p class="sx__note" id="sxNote" aria-live="polite"></p><ul class="sx__list" id="sxList"></ul></div>';
  document.body.appendChild(box);
  var input = box.querySelector('#sxInput'), list = box.querySelector('#sxList'), note = box.querySelector('#sxNote');
  function render() {
    var q = input.value, r = find(q);
    if (!words(q).length) { list.innerHTML = ''; note.textContent = ''; return; }
    note.textContent = r.length ? '' : 'No page matches your search. Try another word.';
    list.innerHTML = r.map(function (e) {
      return '<li><a class="sx__hit" href="' + esc(e.u) + '"' + (e.n ? ' target="_blank" rel="noopener"' : '') + '><span class="sx__kind">' + esc(e.k) + '</span><span class="sx__t">' + esc(e.t) + '</span>' + (e.d ? '<span class="sx__d">' + esc(e.d) + '</span>' : '') + '</a></li>';
    }).join('');
  }
  var last = null;
  function open() { last = document.activeElement; box.hidden = false; document.documentElement.classList.add('sx-open'); input.focus(); input.select(); render(); }
  function close() { box.hidden = true; document.documentElement.classList.remove('sx-open'); if (last && last.focus) last.focus(); }
  b.addEventListener('click', open);
  box.querySelector('.sx__close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  input.addEventListener('input', render);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var a = list.querySelector('a'); if (a) { e.preventDefault(); if (a.target === '_blank') { window.open(a.getAttribute('href'), '_blank', 'noopener'); close(); } else window.location.href = a.getAttribute('href'); } }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !box.hidden) close();
    if (e.key === '/' && box.hidden && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); open(); }
  });
})();
