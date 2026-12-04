/* Farm discipline simulator, page code. 4 Dec 2026 (second version, after the independent code, design and data-safety reviews).
   Needs: data/sim-model.js (VAN_SIM_MODEL), js/sim-engine.js (VAN_SIM_ENGINE), js/crop-tools/balance-data.js (VAN_BALANCE:
   stations, districts), data/crop-plans.js (VAN_DATA.simulator.potato: the potato scorecard). Test hook: ?sim=<crop>.
   The form is built once per crop. Answers change the state in place and redraw the results only, so focus is never lost. */
(function () {
  'use strict';
  var app = document.getElementById('fsApp');
  if (!app) return;
  var M = window.VAN_SIM_MODEL, E = window.VAN_SIM_ENGINE, B = window.VAN_BALANCE, D = window.VAN_DATA;
  if (!M || !E || !B) { app.innerHTML = '<p class="warn">The simulator could not load. Reload the page. If it still does not open, write to info@van.com.pk.</p>'; return; }
  var POT = D && D.simulator && D.simulator.potato;
  var POTMISS = !POT;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  // Maunds: whole numbers from 10 up, steps of 0.5 below 10. Rupees: nearest 1,000.
  function rm(x) { return x >= 10 ? Math.round(x) : Math.round(x * 2) / 2; }
  function fmt(x) { return rm(x).toLocaleString('en-PK'); }
  function range(lo, hi) { var a = fmt(Math.min(lo, hi)), b = fmt(Math.max(lo, hi)); return a === b ? a : a + ' to ' + b; }
  function rs(lo, hi) { var a = Math.round(Math.min(lo, hi) / 1000) * 1000, b = Math.round(Math.max(lo, hi) / 1000) * 1000;
    return 'Rs ' + (a === b ? a.toLocaleString('en-PK') : a.toLocaleString('en-PK') + ' to ' + b.toLocaleString('en-PK')); }
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dname(d, yr) { return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + (yr ? ' ' + d.getUTCFullYear() : ''); }
  var uid = 0; function id(p) { uid++; return 'fs' + p + uid; }
  function plural(n, a, b) { return n === 1 ? a : b; }
  function lower(t) { return t.charAt(0).toLowerCase() + t.slice(1); }

  /* ---------- state ---------- */
  var q = /[?&]sim=([a-z-]+)/.exec(location.search);
  var S = { crop: q && M.order.indexOf(q[1]) >= 0 ? q[1] : 'wheat', district: 'LAHORE', soil: 'loam', price: '' };
  var per = {};
  // Answers are kept in this browser tab only (sessionStorage), so a reload or the phone's Back button does not lose them.
  var KEY = 'vanFarmSim2', saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.v === 2 && saved.S && saved.per && typeof saved.per === 'object') {
    if (B.districts[saved.S.district]) S.district = saved.S.district;
    if (M.soils.some(function (x) { return x.v === saved.S.soil; })) S.soil = saved.S.soil;
    if (typeof saved.S.price === 'string' || typeof saved.S.price === 'number') S.price = saved.S.price;
    if (!q && M.order.indexOf(saved.S.crop) >= 0) S.crop = saved.S.crop;
    Object.keys(saved.per).forEach(function (c) {
      var x = saved.per[c], ok = M.crops[c] && x && typeof x === 'object' && x.answers && typeof x.answers === 'object' && typeof x.sow === 'string' && E.parseIso(x.sow)
        && (x.irr == null || (Array.isArray(x.irr) && x.irr.every(function (d) { return typeof d === 'string'; })))
        && (x.count == null || typeof x.count === 'number' || typeof x.count === 'string')
        && (x.score == null || typeof x.score === 'object') && (x.meas == null || typeof x.meas === 'object');
      if (ok) { if (!x.score) x.score = {}; per[c] = x; }
    });
    if (saved.S.crop !== S.crop) { if (per[saved.S.crop]) per[saved.S.crop].price = S.price; S.price = per[S.crop] && per[S.crop].price != null ? per[S.crop].price : ''; }
  }
  // Each crop keeps its own price per maund (4 Dec 2026, after the review: a wheat price must not be used for cotton).
  function switchCrop(v) { stateOf(S.crop).price = S.price; S.crop = v; var p = stateOf(v).price; S.price = p == null ? '' : p; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ v: 2, S: S, per: per, crop: S.crop, cur: cur })); } catch (e) { /* storage off: answers stay for this page view only */ } }
  function today() { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())); }
  // The questions are in the past tense, so the default season is the latest one whose sowing date has passed.
  function defaultSow(C) {
    var t = today(), sm = +C.sowMin.slice(0, 2), best = null;
    [-2, -1, 0, 1].forEach(function (k) { var d = E.seasonDate(C.sowDefault, sm, t.getUTCFullYear() + k); if (d <= t && (!best || d > best)) best = d; });
    return best;
  }
  function stateOf(c) {
    if (per[c]) return per[c];
    var C = M.crops[c];
    return (per[c] = { sow: E.iso(defaultSow(C)), answers: {}, irr: null, count: null, weed: 'phalaris', score: {} });
  }
  function station() { var m = B.districts[S.district]; return B.stations[m ? m[0] : 'LAHORE']; }
  function taw() { return M.soils.filter(function (x) { return x.v === S.soil; })[0].taw; }
  function sowDate() { return E.parseIso(stateOf(S.crop).sow); }
  function soilIrr() { return E.soilDates(M, { crop: S.crop, station: station(), sow: sowDate(), taw: taw() }); }
  function irrList() { var s = stateOf(S.crop); return s.irr ? s.irr : soilIrr(); } // the farmer's own dates once he edits them
  function inputs() {
    var s = stateOf(S.crop);
    return { crop: S.crop, station: station(), sow: sowDate(), taw: taw(), count: s.count, weed: s.weed, score: s.score, potato: POT, answers: s.answers, irr: irrList() };
  }
  function season() { return E.seasonInfo(M, inputs()); }
  function usesWeather(C) { return C.water.mode === 'balance' || C.water.mode === 'count'; }
  function usesDate(C) {
    return C.water.mode === 'balance' || C.water.mode === 'count' || C.drivers.some(function (d) { return (d.input === 'sowdate' && (d.curve || d.window)) || d.byDate || d.input === 'heat'; });
  }
  // Questions the farmer can answer, and how many he has answered.
  function progress() {
    var C = M.crops[S.crop], s = stateOf(S.crop), n = 0, done = 0;
    C.drivers.forEach(function (d) {
      if (d.input === 'sowdate' || d.input === 'heat' || d.byDate) return;
      n++;
      if (d.input === 'irrigation' ? !!s.irr : d.input === 'count' ? s.count != null : (s.answers[d.id] != null && s.answers[d.id] !== '') || (d.input === 'ece' && d.tehsil && s.saltSrc === 'tehsil' && s.saltEce != null)) done++;
    });
    if (C.scorecard && POT) POT.levers.forEach(function (lv, i) { n++; if (s.score[i]) done++; });
    return { n: n, done: done };
  }

  /* ---------- layout ---------- */
  // 4 Dec 2026 (Tahir): step by step, 1 question per screen, with Back and Next; the full result comes at the end.
  var card = el('div', 'console fs-card'), con = el('div', 'fs-steps'), led = el('div', 'ledger fs-ledger');
  led.id = 'fsResult'; led.tabIndex = -1; led.hidden = true;
  var strip = el('div', 'fs-strip'), stripTier = el('p', 'fs-strip__tier'), stripCount = el('p', 'fs-strip__count fig');
  var stripBar = add(el('div', 'fs-strip__bar'), el('span')), stripY = el('p', 'fs-strip__y');
  add(strip, add(el('div', 'fs-strip__top'), stripTier, stripCount), stripBar, stripY);
  var navRow = el('div', 'fs-nav'), backBtn = el('button', 'btn btn--ghost fs-nav__back', 'Back'), nextBtn = el('button', 'btn fs-nav__next', 'Next');
  backBtn.type = 'button'; nextBtn.type = 'button'; add(navRow, backBtn, nextBtn);
  var resNav = el('div', 'fs-resnav'), toQ = el('button', 'btn btn--ghost btn--small', 'Change an answer'), toStart = el('button', 'btn btn--ghost btn--small', 'Clear my answers for this crop');
  toQ.type = 'button'; toStart.type = 'button'; add(resNav, toQ, toStart);
  add(card, strip, con, navRow);
  add(app, card, resNav, led);
  resNav.hidden = true;
  var steps = [], cur = 0, depth = 0, seenResult = false, trail = [0], lastTap = 0;
  var calm = document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  stripCount.setAttribute('aria-live', 'polite');
  stripBar.setAttribute('role', 'progressbar'); stripBar.setAttribute('aria-label', 'Progress through the steps');
  var toRes = el('button', 'btn btn--ghost btn--small fs-nav__res', 'See your result'); toRes.type = 'button'; toRes.hidden = true;
  navRow.insertBefore(toRes, nextBtn);
  var ansBox = el('div', 'fs-answers'); ansBox.hidden = true; app.appendChild(ansBox);
  function labelText(st) { var l = st.querySelector('.cstep__label'); return l ? l.textContent.replace(/^\s*\d+\s*/, '').trim() : ''; }
  // A step counts as answered when it has a chosen answer, a typed figure, or only a list to pick from (district, soil).
  function isAnswered(st) {
    if (st.querySelector('.fs-irr')) return true; // the list always holds dates: his own, or the simulator's
    if (st.querySelector('[aria-checked="true"]')) return true;
    if (Array.prototype.some.call(st.querySelectorAll('select'), function (x) { var h = x.closest('[hidden]'); return (!h || h === st) && x.value === ''; })) return false;
    var ins = Array.prototype.filter.call(st.querySelectorAll('input'), function (i) { var h = i.closest('[hidden]'); return !h || h === st; });
    if (ins.length) return ins.some(function (i) { return i.value !== ''; });
    if (st.querySelector('[role="radiogroup"]')) return false;
    return true;
  }
  function wizard() {
    var tier = 'Your crop and field', hint = null, tierSteps = [], dateStep = null; steps = [];
    function placeHint() {
      if (!hint || !tierSteps.length) return;
      var t = tierSteps.filter(function (x) { return /threshold/i.test(labelText(x)); })[0];
      if (t) t.insertBefore(hint, t.children[1] || null); else hint.hidden = true;
      hint = null;
    }
    Array.prototype.slice.call(con.children).forEach(function (ch) {
      if (ch.classList.contains('fs-tier')) { placeHint(); tierSteps = []; tier = ch.textContent; ch.hidden = true; return; }
      if (ch.classList.contains('fs-tier__hint')) { hint = ch; return; }
      if (ch.classList.contains('console__title')) { ch.hidden = true; return; }
      if (!ch.classList.contains('cstep')) return;
      if (!dateStep && ch.querySelector('input[type=date]')) dateStep = ch;
      // A screen with nothing to answer (planting season, heat at flowering) is not a question: its note goes to the date step.
      if (!ch.querySelector('input, select, button') && dateStep) {
        Array.prototype.forEach.call(ch.querySelectorAll('.cstep__hint'), function (h) { dateStep.appendChild(h); });
        ch.hidden = true; return;
      }
      ch.setAttribute('data-tier', tier); steps.push(ch); tierSteps.push(ch);
    });
    placeHint();
  }
  function refreshNav() {
    if (cur >= steps.length) return;
    var last = cur === steps.length - 1;
    nextBtn.textContent = last ? 'See your result' : isAnswered(steps[cur]) ? 'Next' : 'Skip';
    toRes.hidden = !seenResult || last;
  }
  function answerText(st) {
    if (st.querySelector('.fs-irr')) return stateOf(S.crop).irr.map(function (x) { var d = E.parseIso(x); return d ? dname(d) : ''; }).filter(Boolean).join(', ') || 'No irrigation';
    if (st.querySelector('.fs-salt') && stateOf(S.crop).saltSrc === 'tehsil') { var so = st.querySelector('.fs-salt .fs-meas__out').textContent; return so ? so.split('. ')[0] : 'Not answered'; }
    var mo = st.querySelector('.fs-meas__out'); if (mo && mo.textContent.indexOf('=') === 0) return mo.textContent.replace(/^=\s*/, '').split('. ')[0].replace(/\.$/, '');
    var c = st.querySelector('[aria-checked="true"]');
    if (c) { var t = c.textContent.replace(/^✓\s*/, ''), m = /^(Best|OK|Bad):/.exec(t); if (m) return m[1];
      var wsel = st.querySelector('select'); if (wsel && !wsel.closest('[hidden]')) t += ', ' + wsel.options[wsel.selectedIndex].text; return t; }
    var parts = [];
    Array.prototype.forEach.call(st.querySelectorAll('select, input'), function (x) {
      var h = x.closest('[hidden]'); if (h && h !== st) return;
      if (x.tagName === 'SELECT') { if (!x.closest('.fs-meas') || parts.length === 0) parts.push(x.options[x.selectedIndex] ? x.options[x.selectedIndex].text : ''); }
      else if (x.value !== '') { var un = x.parentNode.querySelector('.fs-unit'); parts.push(x.type === 'date' ? dname(E.parseIso(x.value), true) : x.value + (un ? ' ' + un.textContent : '')); }
    });
    return parts.join(', ') || 'Answered';
  }
  function drawAnswers() {
    ansBox.innerHTML = '';
    add(ansBox, el('h3', 'lsec__h', 'Your answers'));
    add(ansBox, el('p', 'lnote', 'Tap a question to change your answer. A question you did not answer is counted at its best.'));
    var ol = el('ol', 'fs-answers__list');
    steps.forEach(function (st, i) {
      var ok = isAnswered(st), b = el('button', 'fs-answers__q' + (ok ? '' : ' is-open')); b.type = 'button';
      var stat = st.querySelector('.fs-irr') && !stateOf(S.crop).irr ? 'The simulator’s dates' : ok ? answerText(st) : 'Not answered';
      add(b, el('span', null, labelText(st)), el('span', 'fs-answers__s', stat));
      b.addEventListener('click', function () { go(i); });
      ol.appendChild(add(el('li'), b));
    });
    var again = el('button', 'btn btn--ghost btn--small', 'Clear my answers for this crop'); again.type = 'button'; again.addEventListener('click', startAgain);
    add(ansBox, ol, add(el('div', 'fs-resnav'), again));
  }
  function show(move) {
    if (cur > steps.length) cur = steps.length; if (cur < 0) cur = 0;
    var atEnd = cur === steps.length;
    if (atEnd) seenResult = true;
    steps.forEach(function (st, i) { st.hidden = i !== cur; });
    card.hidden = atEnd; resNav.hidden = !atEnd; led.hidden = !atEnd; ansBox.hidden = !atEnd;
    if (atEnd) drawAnswers();
    else {
      stripTier.textContent = steps[cur].getAttribute('data-tier');
      stripCount.textContent = 'Step ' + (cur + 1) + ' of ' + steps.length;
      stripBar.firstChild.style.width = (100 * cur / steps.length) + '%';
      stripBar.setAttribute('aria-valuemin', '0'); stripBar.setAttribute('aria-valuemax', String(steps.length)); stripBar.setAttribute('aria-valuenow', String(cur));
      backBtn.disabled = cur === 0;
      refreshNav();
    }
    if (!atEnd) snap = notesOf(steps[cur]);
    save();
    if (!move) return;
    var target = atEnd ? led : steps[cur].querySelector('.cstep__label');
    if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
    var top = (atEnd ? resNav : card).getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * 0.4) window.scrollTo({ top: window.scrollY + top - 96, behavior: calm ? 'auto' : 'smooth' });
  }
  // Before leaving a step: commit the field the farmer is in. If that shows him a new note (a corrected figure, a date put back), stay so he sees it.
  var NOTES = '.fs-fieldnote, .fs-irr__msg', snap = []; // the measure result line changes as he types, so it is not a note that holds the step
  function notesOf(st) { return Array.prototype.map.call(st.querySelectorAll(NOTES), function (n) { return n.textContent; }); }
  function canLeave() {
    if (cur >= steps.length) return true;
    var st = steps[cur], a = document.activeElement; if (a && st.contains(a) && a.blur) a.blur();
    var after = notesOf(st), stay = false;
    for (var i = 0; i < after.length; i++) if (after[i] && after[i] !== snap[i]) { st.querySelectorAll(NOTES)[i].setAttribute('role', 'status'); stay = true; }
    snap = after; // the farmer has now seen these notes: the next tap moves on
    return !stay;
  }
  function go(n) {
    if (!canLeave()) return;
    cur = n; depth++; trail.length = depth; trail.push(cur); try { history.pushState({ fs: cur, d: depth, c: S.crop }, ''); } catch (e) {}
    show(true);
  }
  function startAgain() {
    delete per[S.crop]; buildConsole(); render(); go(0);
  }
  window.addEventListener('beforeprint', function () { if (!steps.length) return; drawAnswers(); });
  window.addEventListener('popstate', function (e) {
    if (!e.state || typeof e.state.fs !== 'number') return;
    if (e.state.c && e.state.c !== S.crop && M.crops[e.state.c]) { switchCrop(e.state.c); buildConsole(); render(); }
    cur = e.state.fs; depth = e.state.d || 0; trail.length = depth + 1; trail[depth] = cur; show(true);
  });
  backBtn.addEventListener('click', function () {
    if (Date.now() - lastTap < 350) return; lastTap = Date.now();
    // When the step before this one is the previous entry in the browser history, step back through it, so the phone's Back stays in order.
    if (depth > 0 && trail[depth - 1] === cur - 1 && canLeave()) history.back(); else go(cur - 1);
  });
  nextBtn.addEventListener('click', function () { if (Date.now() - lastTap < 350) return; lastTap = Date.now(); go(cur + 1); }); // a fast double tap must not skip a question
  toRes.addEventListener('click', function () { go(steps.length); });
  toQ.addEventListener('click', function () { var t = ansBox.querySelector('.is-open') || ansBox.querySelector('.fs-answers__q'); ansBox.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); if (t) t.focus({ preventScroll: true }); });
  toStart.addEventListener('click', startAgain);
  con.addEventListener('input', refreshNav); con.addEventListener('change', refreshNav); con.addEventListener('click', function () { setTimeout(refreshNav, 0); });
  // Enter moves to the next box in the same step; from the last box it moves to the next step. Irrigation dates: Enter does nothing.
  con.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || cur >= steps.length) return;
    e.preventDefault();
    if (e.target.closest('.fs-irr')) return;
    var ins = Array.prototype.filter.call(steps[cur].querySelectorAll('input'), function (i) { return i.offsetParent !== null; });
    var k = ins.indexOf(e.target);
    var empty = ins.filter(function (i) { return i.value === ''; })[0];
    if (k >= 0 && k < ins.length - 1) ins[k + 1].focus();
    else if (ins.length > 1 && empty) empty.focus(); // a box is still empty: stay so that the farmer fills it
    else go(cur + 1);
  });
  var live = el('p', 'fs-sr'); live.setAttribute('aria-live', 'polite'); app.appendChild(live); // short summary for screen readers

  function step(label, hint, forId) {
    var f = el('div', 'cstep'), l = el(forId ? 'label' : 'p', 'cstep__label');
    if (forId) l.htmlFor = forId;
    add(l, el('span', 'fig'), document.createTextNode(' ' + label)); l.id = id('lb');
    add(f, l); if (hint) add(f, el('p', 'cstep__hint', hint));
    return f;
  }
  function number() { var k = 0; con.querySelectorAll('.cstep__label > .fig').forEach(function (s) { s.textContent = String(++k); }); }
  function select(opts, val, onchange) {
    var w = el('div', 'field'), s = el('select');
    opts.forEach(function (o) { var op = el('option', null, o.label); op.value = o.v; if (o.v === val) op.selected = true; s.appendChild(op); });
    s.addEventListener('change', function () { onchange(s.value); });
    w.appendChild(s); return { wrap: w, sel: s };
  }
  // Answer buttons as a radio group: every answer shown in full; arrow keys move and choose; nothing is rebuilt.
  function radios(opts, val, onchange, labelId) {
    var g = el('div', 'fs-opts'); g.setAttribute('role', 'radiogroup'); if (labelId) g.setAttribute('aria-labelledby', labelId);
    var btns = [];
    function choose(i, focus) {
      btns.forEach(function (b, j) { b.setAttribute('aria-checked', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      if (focus) btns[i].focus();
      onchange(opts[i].v);
    }
    opts.forEach(function (o, i) {
      var b = el('button', 'fs-opt', o.label); b.type = 'button'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(o.v === val)); b.tabIndex = (o.v === val || (val == null && i === 0)) ? 0 : -1;
      b.addEventListener('click', function () { choose(i, false); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, j = k === 'ArrowDown' || k === 'ArrowRight' ? i + 1 : k === 'ArrowUp' || k === 'ArrowLeft' ? i - 1 : null;
        if (j == null) return; e.preventDefault(); choose((j + opts.length) % opts.length, true);
      });
      g.appendChild(b); btns.push(b);
    });
    return g;
  }
  function numberField(min, max, stepv, unit, get, set, placeholder) {
    var i = el('input', 'tinput fig'); i.type = 'number'; i.inputMode = 'decimal'; i.min = min; i.max = max; i.step = stepv;
    var v = get(); i.value = v == null ? '' : v; if (placeholder) i.placeholder = placeholder;
    var note = el('p', 'fs-fieldnote'); note.id = id('n'); i.setAttribute('aria-describedby', note.id);
    i.addEventListener('input', function () {
      var x = i.value === '' ? null : +i.value;
      note.textContent = x != null && (x < min || x > max) ? 'Enter a number from ' + min.toLocaleString('en-PK') + ' to ' + max.toLocaleString('en-PK') + '. The simulator uses ' + Math.min(max, Math.max(min, x)).toLocaleString('en-PK') + '.' : '';
      set(i.value === '' ? null : i.value); render();
    });
    i.addEventListener('blur', function () { if (i.value !== '' && stepv === 1 && +i.value !== Math.round(+i.value)) { i.value = Math.round(+i.value); set(i.value); render(); }
      if (i.value !== '' && (+i.value < min || +i.value > max)) { var was = i.value; i.value = Math.min(max, Math.max(min, +i.value)); set(i.value); note.textContent = 'You entered ' + was + '. The simulator takes figures from ' + min.toLocaleString('en-PK') + ' to ' + max.toLocaleString('en-PK') + '. It uses ' + (+i.value).toLocaleString('en-PK') + '.'; render(); } });
    var row = add(el('div', 'fs-row'), i, unit ? el('span', 'fs-unit', unit) : null);
    return { row: add(el('div'), row, note), input: i };
  }

  var irrBox = null;
  function buildConsole() {
    con.innerHTML = ''; irrBox = null;
    var C = M.crops[S.crop], s = stateOf(S.crop), f;
    add(con, el('p', 'console__title', 'Your season'));
    if (C.scorecard && POTMISS) add(con, el('p', 'warn', 'The potato practices could not load. Reload the page. Until then, the potato figure leaves them out.'));

    // crop: a radio group with arrow keys
    f = step('Crop');
    var cropOpts = M.order.map(function (c) { return { v: c, label: M.crops[c].name }; });
    var g = radios(cropOpts, S.crop, function (v) {
      if (S.crop === v) return;
      var keep = document.activeElement && con.contains(document.activeElement);
      switchCrop(v); buildConsole(); render();
      if (keep) { var b = con.querySelector('.fs-crops [aria-checked="true"]'); if (b) b.focus(); }
    }, f.firstChild.id);
    g.className = 'fs-crops'; Array.prototype.forEach.call(g.children, function (b) { b.className = 'cropbtn'; });
    add(con, add(f, g));

    if (usesWeather(C)) {
    var dId = id('d'); f = step('District', 'The simulator uses the weather normals of the weather station nearest to your district. Weather normals are the average weather of 1991 to 2020.', dId);
    var ds = B.profiles.map(function (p) { return { v: p[0], label: p[1] }; }).filter(function (p) { return B.districts[p.v]; });
    var sd = select(ds, S.district, function (v) { S.district = v; drawIrr(); render(); }); sd.sel.id = dId;
    add(con, add(f, sd.wrap));
    var soId = id('s'); f = step('Soil texture', null, soId);
    var ss = select(M.soils, S.soil, function (v) { S.soil = v; drawIrr(); render(); }); ss.sel.id = soId;
    add(con, add(f, ss.wrap));
    }

    if (usesDate(C)) {
      var swId = id('w'); f = step('Date of ' + C.sowWord, null, swId);
      var di = el('input', 'tinput fig'); di.type = 'date'; di.id = swId; di.value = s.sow;
      var sm = +C.sowMin.slice(0, 2), y = E.seasonYear(C.sowDefault, sm, sowDate());
      di.min = E.iso(E.seasonDate(C.sowMin, sm, y)); di.max = E.iso(E.seasonDate(C.sowMax, sm, y));
      var sowNote = el('p', 'fs-fieldnote');
      di.addEventListener('change', function () {
        var d = E.parseIso(di.value);
        if (!d) return;
        var lo = E.parseIso(di.min), hi = E.parseIso(di.max);
        if (d < lo || d > hi) { sowNote.textContent = 'The simulator covers ' + C.sowWord + ' from ' + dname(lo, true) + ' to ' + dname(hi, true) + '.'; return; }
        sowNote.textContent = ''; s.sow = di.value; drawIrr(); render();
      });
      di.addEventListener('blur', function () { if (di.value !== s.sow) { var bad = di.value; di.value = s.sow; if (bad) sowNote.textContent += ' The simulator kept ' + dname(sowDate(), true) + '.'; } });
      add(con, add(f, add(el('div', 'field'), di), sowNote));
    }

    var tiers = [['defining', 'Seed, sowing and plant stand'], ['limiting', 'Water, nutrients, soil and weather'], ['reducing', 'Weeds, pests, diseases and harvest']];
    if (C.scorecard && POT) tiers.splice(1, 0, ['scorecard', 'Your practices']);
    tiers.forEach(function (t) {
      var list = t[0] === 'scorecard' ? POT.levers : C.drivers.filter(function (d) { return d.tier === t[0] && d.input !== 'sowdate'; });
      if (!list.length) return;
      add(con, el('p', 'fs-tier', t[1]));
      if (t[0] === 'reducing') add(con, el('p', 'cstep__hint fs-tier__hint', 'A threshold is the number of pests at which control pays for its cost.'));
      list.forEach(function (d, i) { add(con, t[0] === 'scorecard' ? leverStep(d, i, s) : driverStep(d, s, C)); });
    });

    add(con, el('p', 'fs-tier', 'Expected price at harvest'));
    var pId = id('p'); f = step('What price do you expect for 1 maund at harvest? (optional)', 'Enter the price you expect to get at harvest. The simulator then shows your yield loss in rupees. If you leave the price empty, the simulator shows your yield loss in maunds only.', pId);
    var pf = numberField(0, 1000000, 50, 'Rs per maund', function () { return S.price === '' ? null : S.price; }, function (v) { S.price = v == null ? '' : v; }, 'Optional');
    pf.input.id = pId; pf.input.inputMode = 'numeric';
    add(con, add(f, pf.row));
    number();
    wizard(); show(false);
  }

  function leverStep(lv, i, s) {
    var f = step(lv.name), opts = [{ v: 'best', label: 'Best: ' + lv.best }, { v: 'ok', label: 'OK: ' + lv.ok }, { v: 'bad', label: 'Bad: ' + lv.bad }];
    return add(f, radios(opts, s.score[i] || null, function (v) { s.score[i] = v; render(); }, f.firstChild.id));
  }

  function driverStep(d, s, C) {
    var A = s.answers, did = id('x'), f;
    switch (d.input) {
      case 'choice':
        if (d.byDate) return step('Planting season', 'The season follows your planting date. Planting from August to November is autumn planting. Planting in the other months is spring planting.');
        f = step(d.ask);
        var sub = null;
        add(f, radios(d.opts, A[d.id] == null ? null : A[d.id], function (v) {
          A[d.id] = v; if (sub) sub.hidden = (v === d.opts[0].v); render();
        }, f.firstChild.id));
        if (d.weeds) {
          var wid = id('wd'), wl = el('label', 'fs-sub', 'Main weed'); wl.htmlFor = wid;
          var ws = select(d.weeds, s.weed, function (v) { s.weed = v; render(); }); ws.sel.id = wid;
          sub = add(el('div'), wl, ws.wrap); sub.hidden = A[d.id] == null || A[d.id] === d.opts[0].v; add(f, sub);
        }
        return f;
      case 'number':
        if (d.measure) return measureStep(d, s);
        f = step(d.ask, null, did);
        var nf = numberField(d.num.min, d.num.max, d.num.step, d.num.unit, function () { return A[d.id]; }, function (v) { A[d.id] = v; }, 'Not entered');
        nf.input.id = did; return add(f, nf.row);
      case 'ece':
        f = step(d.ask, d.hint || 'ECe is the electrical conductivity of the saturated soil extract, in decisiemens per metre (dS/m). It measures the salt in your soil.', did);
        if (!d.tehsil && s.saltSrc === 'tehsil') { s.saltSrc = 'report'; A[d.id] = null; s.saltEce = null; }
        var ef = numberField(0, 40, 0.1, 'dS/m', function () { return s.saltSrc === 'tehsil' ? null : A[d.id]; }, function (v) { A[d.id] = v; }, 'Not known');
        ef.input.id = did;
        if (!SALT || !d.tehsil) return add(f, ef.row); // the tehsil option only for crops whose salt limit a tehsil figure can reach (Tahir ruling 4 Dec 2026)
        return add(f, saltBox(d, s, ef));
      case 'count':
        f = step(d.ask, null, did);
        var cf = numberField(C.water.count.min, C.water.count.max, 1, 'irrigations', function () { return s.count; }, function (v) { s.count = v; }, 'Not entered');
        cf.input.id = did; cf.input.inputMode = 'numeric'; return add(f, cf.row);
      case 'heat':
        return step(d.name, 'The simulator works out the days above 35°C at tasselling and silking from your sowing date and district.');
      case 'irrigation':
        f = step(d.ask); irrBox = el('div', 'fs-irr'); drawIrr(); return add(f, irrBox);
    }
    return el('div');
  }

  // 4 Dec 2026 (Tahir): a farmer with no soil report can take his tehsil's typical salinity (median ECe of the Punjab soil record).
  var SALT = window.VAN_SALT && window.VAN_SALT.tehsils ? window.VAN_SALT.tehsils : null;
  function ece1(x) { return Math.round(x * 10) / 10; }
  function saltAdvice(d, name, ece) {
    ece = ece1(ece); var thr = d.sal.thr, crop = lower(M.crops[S.crop].name);
    return ece >= thr
      ? 'The typical ECe in ' + name + ' tehsil is ' + (ece === thr ? 'at ' : 'above ') + thr + ' dS/m, the level at which ' + crop + ' starts to lose yield. Many fields in your tehsil may lose yield to salt. The simulator adds no yield loss when you use your tehsil’s typical ECe. Test the soil of your field to know its ECe.'
      : 'The typical ECe in ' + name + ' tehsil is below ' + thr + ' dS/m, the level at which ' + crop + ' starts to lose yield. The ECe of some fields in your tehsil can be above ' + thr + ' dS/m. Test the soil of your field to know its ECe.';
  }
  function saltBox(d, s, ef) {
    var A = s.answers, w = el('div', 'fs-salt');
    var srcId = id('ss'), sl = el('label', 'fs-sub', 'Where your figure comes from'); sl.htmlFor = srcId;
    var src = select([{ v: 'report', label: 'My soil report' }, { v: 'tehsil', label: 'No report: my tehsil’s typical figure' }], s.saltSrc || 'report', function (v) {
      s.saltSrc = v; A[d.id] = null; s.saltEce = null; ef.input.value = ''; if (v === 'tehsil') pickT(s.saltTehsil || ''); draw(); render();
    }); src.sel.id = srcId;
    var rep = el('div'), teh = el('div'), out = el('p', 'fs-meas__out'); out.setAttribute('aria-live', 'polite');
    add(rep, ef.row);
    var dId = id('sd'), dl = el('label', 'fs-sub', 'District'); dl.htmlFor = dId;
    var ds = B.profiles.map(function (p) { return { v: p[0], label: p[1] }; }).filter(function (p) { return SALT.some(function (r) { return r[0] === p.v; }); });
    var dsel = select(ds, s.saltDistrict || S.district, function (v) { s.saltDistrict = v; s.saltTehsil = ''; A[d.id] = null; s.saltEce = null; fillT(); draw(); render(); }); dsel.sel.id = dId;
    var tId = id('st'), tl = el('label', 'fs-sub', 'Tehsil'); tl.htmlFor = tId;
    var tsel = el('select'); tsel.id = tId; var tw = add(el('div', 'field'), tsel);
    tsel.addEventListener('change', function () { pickT(tsel.value); draw(); render(); });
    add(teh, dl, dsel.wrap, tl, tw);
    function fillT() {
      var dist = s.saltDistrict || S.district; tsel.innerHTML = '';
      var o0 = el('option', null, 'Pick your tehsil'); o0.value = ''; tsel.appendChild(o0);
      SALT.filter(function (r) { return r[0] === dist; }).forEach(function (r) { var o = el('option', null, r[2]); o.value = r[1]; if (r[1] === s.saltTehsil) o.selected = true; tsel.appendChild(o); });
    }
    function row() { var dist = s.saltDistrict || S.district; return SALT.filter(function (r) { return r[0] === dist && r[1] === s.saltTehsil; })[0]; }
    // The tehsil figure gives advice only and no yield loss (Tahir ruling 4 Dec 2026): it is not a test of his field.
    function pickT(k) { s.saltDistrict = s.saltDistrict || S.district; s.saltTehsil = k; var r = row(); A[d.id] = null; s.saltEce = r ? r[3] : null; s.saltName = r ? r[2] : ''; }
    function draw() {
      var t = s.saltSrc === 'tehsil'; rep.hidden = t; teh.hidden = !t;
      var r = t ? row() : null;
      out.textContent = r ? 'Typical ECe in ' + r[2] + ' tehsil: ' + ece1(r[3]) + ' dS/m. This is the median of ' + r[4].toLocaleString('en-PK') + ' samples in the Punjab government’s soil test record, about 2016 to 2018. Half the samples were above this figure and half were below. The ECe of your own field can be higher or lower. A soil test of your field gives the ECe of your own field. ' + saltAdvice(d, r[2], r[3]) : '';
    }
    fillT();
    if (s.saltSrc === 'tehsil') { var r0 = row(); A[d.id] = null; s.saltEce = r0 ? r0[3] : null; s.saltName = r0 ? r0[2] : ''; } // never keep a figure the screen does not show
    draw();
    return add(w, sl, src.wrap, rep, teh, out);
  }

  // A measured answer: the target, a method, and the units the farmer knows (4 Dec 2026, Tahir).
  // Whatever unit he uses, the simulator works out the value in the model's own unit and shows it to him.
  var FN = {
    share: function (v) { return v.a != null && v.t > 0 ? 100 * v.a / v.t : null; },
    rowcount: function (v) { return v.n != null && v.r > 0 ? (v.n / 10) / (v.r / 100) * 4046.86 : null; },
    spacing: function (v) { return v.r > 0 && v.p > 0 ? 4046.86 / ((v.r / 100) * (v.p / 100)) : null; },
    nbags: function (v, u) { var any = v.u != null || v.d != null || v.c != null || v.np != null || v.np18 != null; if (!any) return null;
      var n = 50 * (0.46 * (v.u || 0) + 0.18 * (v.d || 0) + 0.26 * (v.c || 0) + 0.22 * (v.np || 0) + 0.18 * (v.np18 || 0)); return { base: 100 * n / u.planN, n: n }; }
  };
  function limitText(x, u) { return ' The simulator takes figures up to ' + withUnit(x, u) + '. It uses ' + withUnit(x, u) + ' in place of your figure.'; }
  function withUnit(x, u) { return numText(x) + (u.charAt(0) === '%' ? '' : ' ') + u; }
  function numText(x) { return x >= 1000 ? (Math.round(x / 100) * 100).toLocaleString('en-PK') : x >= 10 ? Math.round(x).toLocaleString('en-PK') : (Math.round(x * 10) / 10).toLocaleString('en-PK'); }
  function measureStep(d, s) {
    var A = s.answers, M2 = d.measure, f = step(d.ask);
    s.meas = s.meas || {};
    var st = s.meas[d.id] || (s.meas[d.id] = { unit: M2.units[0].v, vals: {} });
    if (M2.target) add(f, el('p', 'cstep__hint', M2.target));
    var uid2 = id('u'), ul = el('label', 'fs-sub', 'How you measured it'); ul.htmlFor = uid2;
    var us = select(M2.units, st.unit, function (v) { st.unit = v; st.vals = {}; A[d.id] = null; drawFields(); render(); }); us.sel.id = uid2;
    var box = el('div', 'fs-meas'), out = el('p', 'fs-meas__out'); out.setAttribute('aria-live', 'polite');
    add(f, ul, us.wrap, box, out);
    var det = el('details', 'fs-how'); add(det, el('summary', null, 'How to measure it'));
    var ol = el('ol'); M2.how.forEach(function (t) { ol.appendChild(el('li', null, t)); }); add(det, ol);
    add(f, det, el('p', 'cstep__hint fs-unknown', M2.unknown));
    function unit() { return M2.units.filter(function (u) { return u.v === st.unit; })[0]; }
    function compute() {
      var u = unit(), v = st.vals, base = null, extra = '';
      if (u.fn) { var r = FN[u.fn](v, u); if (r && typeof r === 'object') { extra = 'about ' + numText(r.n) + ' kg of nitrogen (N) per acre, '; base = r.base; } else base = r; }
      else if (v.x != null) {
        if (u.range) { var lo = v.x * u.range[0], hi = v.x * u.range[1]; base = (lo + hi) / 2;
          out.textContent = '= about ' + numText(lo) + ' to ' + withUnit(hi, d.num.unit) + '.' + (u.note ? ' ' + u.note : '') +
            (base > d.num.max ? limitText(d.num.max, d.num.unit) : ''); A[d.id] = base; return; }
        base = v.x * u.factor;
      }
      if (base == null) {
        var some = Object.keys(v).some(function (k) { return v[k] != null; });
        var pos = (u.fields || []).some(function (x) { return x.unit === 'cm' || x.id === 't'; });
        out.textContent = some ? 'Fill in every box to see the result.' + (pos ? ' Distances and total acres must be above 0.' : '') + ' Until then, ' + (M2.assume || 'the simulator uses its own figure.') : '';
        A[d.id] = null; return; }
      var shown = Math.min(d.num.max, Math.max(d.num.min, base));
      out.textContent = (u.factor === 1 && !u.fn ? '' : '= ' + extra + 'about ' + withUnit(base, d.num.unit) + '.') +
        (shown !== base ? limitText(shown, d.num.unit) : '');
      A[d.id] = base;
    }
    function drawFields() {
      box.innerHTML = ''; var u = unit();
      var fields = u.fields || [{ id: 'x', label: u.label, unit: '' }];
      fields.forEach(function (fd) {
        var i = el('input', 'tinput fig'), iid = id('m'), lb = el('label', 'fs-sub', fd.label); lb.htmlFor = iid;
        i.type = 'number'; i.inputMode = 'decimal'; i.min = '0'; i.step = 'any'; i.id = iid; i.placeholder = 'Not entered';
        if (st.vals[fd.id] != null) i.value = st.vals[fd.id];
        i.setAttribute('aria-describedby', out.id || (out.id = id('o')));
        i.addEventListener('input', function () { st.vals[fd.id] = i.value === '' || +i.value < 0 ? null : +i.value; compute();
          if (i.value !== '' && +i.value < 0) out.textContent = 'Enter a number of 0 or more.'; render(); });
        add(box, add(el('div', 'fs-mf'), lb, add(el('div', 'fs-row'), i, fd.unit ? el('span', 'fs-unit', fd.unit) : null)));
      });
      box.classList.toggle('fs-meas--grid', fields.length > 2);
      compute();
    }
    drawFields();
    return f;
  }

  // The irrigation list. Until the farmer edits it, it follows the dates the soil asks for (district, soil and sowing date).
  // Once he edits it, his dates are kept as calendar dates and do not move when other answers change.
  function drawIrr() {
    if (!irrBox) return;
    var s = stateOf(S.crop), list = irrList(), info = season(), sow = sowDate(), last = E.parseIso(info.lastIrr), C = M.crops[S.crop];
    irrBox.innerHTML = '';
    var rauni = 'The simulator takes it that the soil was wet at ' + C.sowWord + ' from a pre-sowing irrigation (rauni). Rain is added from the weather normals.';
    add(irrBox, el('p', 'cstep__hint', s.irr ? 'These are your irrigation dates. ' + rauni
      : 'The list starts with the irrigation dates that the simulator works out for the soil and weather of your district. Change, add or remove dates to match what you did. ' + rauni));
    var ol = el('ol', 'fs-irr__list');
    function own() { if (!s.irr) s.irr = list.slice(); return s.irr; }
    list.forEach(function (iso, i) {
      var li = el('li'), lid = id('i'), lab = el('label', 'fs-irr__n', 'Irrigation ' + (i + 1)); lab.htmlFor = lid;
      var inp = el('input', 'tinput fig'); inp.type = 'date'; inp.id = lid; inp.value = iso; inp.min = E.iso(sow); inp.max = info.lastIrr;
      inp.addEventListener('change', function () { if (E.parseIso(inp.value)) { own()[i] = inp.value; render(); markIrr(); } });
      var rmb = el('button', 'link-btn fs-irr__rm', 'Remove'); rmb.type = 'button'; rmb.setAttribute('aria-label', 'Remove irrigation ' + (i + 1));
      rmb.addEventListener('click', function () { own().splice(i, 1); drawIrr(); render(); var b = irrBox.querySelector('.fs-irr__add'); if (b) b.focus(); });
      var msg = el('p', 'fs-irr__msg'), wd = el('p', 'fs-irr__w');
      function words() { var d = E.parseIso(inp.value); wd.textContent = d ? dname(d, true) + (d > today() ? ' (a date still to come)' : '') : ''; }
      inp.addEventListener('change', words); words();
      add(ol, add(li, lab, inp, rmb, wd, msg));
    });
    add(irrBox, ol);
    var row = el('div', 'fs-irr__btns');
    var ad = el('button', 'chip fs-irr__add', '+ Add an irrigation'); ad.type = 'button';
    function nextDate() {
      var cur = (s.irr || list).slice().sort(), lastGiven = cur.length ? E.parseIso(cur[cur.length - 1]) : E.addDays(sow, 6);
      var nx = lastGiven < sow ? E.addDays(sow, 21) : E.addDays(lastGiven, 15);
      return nx > last ? last : nx;
    }
    if (list.indexOf(E.iso(nextDate())) >= 0) { ad.disabled = true; ad.title = 'No date is left before the crop matures.'; }
    ad.addEventListener('click', function () { var L = own(); L.sort(); L.push(E.iso(nextDate())); drawIrr(); render(); var ins = irrBox.querySelectorAll('input[type=date]'); if (ins.length) ins[ins.length - 1].focus(); });
    var rs2 = el('button', 'chip', 'Use the simulator’s dates'); rs2.type = 'button';
    rs2.addEventListener('click', function () { s.irr = null; drawIrr(); render(); });
    rs2.hidden = !s.irr;
    add(irrBox, add(row, ad, rs2));
    add(irrBox, el('p', 'fs-fieldnote', 'In this model the crop matures on about ' + dname(E.parseIso(info.harvest), true) + '.'));
    markIrr();
  }
  // Each date outside the season, or given twice, gets a note beside it: the simulator does not count it.
  function markIrr() {
    if (!irrBox) return;
    var sow = sowDate(), info = season(), last = E.parseIso(info.lastIrr), seen = {}, C = M.crops[S.crop];
    irrBox.querySelectorAll('.fs-irr__list li').forEach(function (li) {
      var inp = li.querySelector('input'), msg = li.querySelector('.fs-irr__msg'), d = E.parseIso(inp.value), t = '';
      if (!d) t = 'Enter a date.';
      else if (d < sow) t = 'This date is before ' + C.sowWord + '. The simulator does not count it.';
      else if (d > last) t = 'This date is after the crop matures. The simulator does not count it.';
      else if (seen[inp.value]) t = 'This date is already in the list. The simulator counts it once.';
      if (d) seen[inp.value] = true;
      msg.textContent = t;
    });
  }

  /* ---------- results ---------- */
  function render() {
    var C = M.crops[S.crop], inp = inputs(), r = E.run(M, inp), price = parseFloat(S.price), pr = progress();
    var name = (B.profiles.filter(function (p) { return p[0] === S.district; })[0] || [0, S.district])[1];
    led.innerHTML = '';
    var head = el('div', 'ledger__head');
    add(head, el('span', 'dcard__h', usesWeather(C) ? C.name + ' · ' + name : C.name));
    add(head, el('p', 'ledger__title', pr.done ? 'Indicative yield from your season' : 'Indicative yield before you answer the questions'));
    led.appendChild(head);

    var big1 = el('div', 'fs-big');
    add(big1, add(el('p', 'fs-big__v'), el('span', 'fig', range(r.lo, r.hi)), el('span', 'fs-big__u', ' ' + C.unit)));
    if (!pr.done) add(big1, el('p', 'fs-big__g', 'Answer the questions about your season to see what your practices could cost. Until you answer a question, the simulator counts that practice at its best. ' + (usesWeather(C) ? 'The figure already counts the weather of your district and your date of ' + C.sowWord + '.' : '')));
    else {
      add(big1, el('p', 'fs-big__c', 'You have answered ' + pr.done + ' of the ' + pr.n + ' practice questions. The simulator counts each practice you have not answered at its best. Your answers are listed below the result.'));
      add(big1, el('p', 'fs-big__c', 'The ceiling, with every practice at its best, is ' + fmt(C.ceiling) + ' ' + C.unit + '.'));
      var gapLo = C.ceiling - r.hi, gapHi = C.ceiling - r.lo;
      if (gapHi >= 0.5) add(big1, el('p', 'fs-big__g', 'Your answers so far could cost ' + range(gapLo, gapHi) + ' ' + C.unit + (price > 0 ? ', about ' + rs(gapLo * price, gapHi * price) + ' per acre.' : '.')));
      else add(big1, el('p', 'fs-big__g', 'Your answers so far cost less than 1 maund per acre.'));
    }
    add(big1, bar(C.ceiling, r.lo, r.hi));
    if (r.hi - r.lo >= 0.5) add(big1, el('p', 'fs-bar__key', 'The solid part of the bar is the lowest estimate. The striped part is the rest of the range.'));
    var unsized = r.lines.filter(function (l) { return l.adviceOnly && l.flag; });
    if (unsized.length) add(big1, el('p', 'fs-big__w', 'Your answers show ' + unsized.length + ' ' + plural(unsized.length, 'practice', 'practices') + ' that may cost more yield than this figure shows. The simulator gives advice for ' + plural(unsized.length, 'it', 'them') + ' under "Every practice".'));
    led.appendChild(big1);

    var sec = el('div', 'lsec'), h = el('h3', 'lsec__h'), num = 0;
    add(h, el('span', 'fig', String(++num)), document.createTextNode(' Where you could gain the most'));
    add(sec, h);
    var top = r.ranked.filter(function (l) { return l.recover >= 0.5; }).slice(0, 3);
    if (!top.length) add(sec, el('p', 'lnote', pr.done ? 'None of your answers so far costs 1 maund per acre or more.' : 'Answer the questions to see where you could gain.'));
    else add(sec, el('p', 'lnote', 'Each figure is the yield you could get back by correcting that 1 practice, with your other answers unchanged.'));
    var ol = el('ol', 'fs-top');
    top.forEach(function (l) {
      var li = el('li'), t = el('p', 'fs-top__t'), lo = Math.min(l.recoverLo, l.recoverHi), hi = Math.max(l.recoverLo, l.recoverHi);
      var dr = C.drivers.filter(function (x) { return x.id === l.id; })[0], lead = dr && dr.gain ? dr.gain : 'Best practice for ' + lower(l.name);
      if (l.id === 'water' && dr && dr.input === 'irrigation' && !stateOf(S.crop).irr) lead = 'More water at the stages where the crop ran short';
      add(t, el('b', null, l.name), el('br'), document.createTextNode(lead.replace(/,$/, '') + (lead.slice(-1) === ',' ? ',' : '') + ' could give back ' + range(lo, hi) + ' ' + C.unit + (price > 0 ? ', about ' + rs(lo * price, hi * price) + ' per acre.' : '.')));
      add(li, t, el('p', 'fs-top__a', l.advice));
      ol.appendChild(li);
    });
    add(sec, ol); led.appendChild(sec);

    if (C.water.mode === 'balance') led.appendChild(waterPanel(C, inp, r, ++num));

    sec = el('div', 'lsec'); h = el('h3', 'lsec__h'); add(h, el('span', 'fig', String(++num)), document.createTextNode(' Every practice'));
    add(sec, h);
    var tb = el('div', 'fs-all');
    var hr = el('div', 'fs-all__row fs-all__row--head'); add(hr, el('span', null, 'Practice'), el('span', null, 'Yield you could get back, ' + C.unit));
    tb.appendChild(hr);
    r.lines.filter(function (l) { return !(l.id === 'sow' && !usesDate(C)); }).forEach(function (l) {
      var lo = Math.min(l.recoverLo, l.recoverHi), hi = Math.max(l.recoverLo, l.recoverHi), v, cls = '';
      if (l.adviceOnly) v = 'Advice only';
      else if (l.unknown) v = 'Not entered (counted as no loss)';
      else if (hi >= 0.5) { v = range(lo, hi); cls = ' is-loss'; }
      else v = '0';
      var nm = l.id === 'season' && l.choice ? l.name + ' (' + (l.choice === 'autumn' ? 'autumn planting' : 'spring planting') + ')' : l.name;
      if (l.id === 'water' && C.water.mode === 'count' && stateOf(S.crop).count == null) v = 'Not entered (counted as ' + C.water.count.def + ' irrigations)';
      var sst = stateOf(S.crop), sdr = l.id === 'salt' ? C.drivers.filter(function (x) { return x.id === 'salt'; })[0] : null, saltAdv = null;
      if (SALT && sdr && sdr.tehsil && sst.saltSrc === 'tehsil' && sst.saltEce != null) { v = 'Advice only'; cls = ''; saltAdv = 'Typical ECe in ' + sst.saltName + ' tehsil: ' + ece1(sst.saltEce) + ' dS/m. ' + saltAdvice(sdr, sst.saltName, sst.saltEce); }
      var row = el('div', 'fs-all__row' + cls); add(row, el('span', null, nm), el('span', 'fig', v));
      tb.appendChild(row);
      if (l.adviceOnly && l.flag) tb.appendChild(el('p', 'fs-all__adv', l.advice));
      if (saltAdv) tb.appendChild(el('p', 'fs-all__adv', saltAdv));
    });
    add(sec, tb);
    add(sec, el('p', 'lnote', '"Advice only" marks a practice where the simulator gives advice and no figure. Where your answer shows a risk, the advice is printed under the practice.'));
    led.appendChild(sec);

    add(led, el('p', 'lnote', 'Each figure is an indicative estimate. It is not a forecast for your field. The method is under "About the figures on this page".'));

    stripY.innerHTML = ''; add(stripY, document.createTextNode(pr.done ? 'Indicative yield now: ' : 'Before your answers: '), el('b', 'fig', range(r.lo, r.hi)), document.createTextNode(' ' + C.unit));
    live.textContent = 'Indicative yield ' + range(r.lo, r.hi) + ' ' + C.unit + '.';
    save();
  }

  function bar(ceil, lo, hi) {
    var w = el('div', 'fs-bar'); w.setAttribute('aria-hidden', 'true');
    var a = el('span', 'fs-bar__sure'), b = el('span', 'fs-bar__maybe');
    a.style.width = (100 * lo / ceil) + '%'; b.style.width = (100 * (hi - lo) / ceil) + '%';
    add(w, a, b); return w;
  }

  function waterPanel(C, inp, r, num) {
    var sec = el('div', 'lsec'), h = el('h3', 'lsec__h');
    add(h, el('span', 'fig', String(num)), document.createTextNode(' Irrigation dates and water stress'));
    add(sec, h);
    var cv = E.countVersusTiming(M, inp);
    if (!cv) return sec;
    function m(x) { return x < 0.5 ? 'less than 1 maund per acre' : 'about ' + fmt(x) + ' ' + C.unit; }
    var p1 = el('p', 'fs-cv'), own = !!stateOf(S.crop).irr;
    if (!own) p1.textContent = 'The irrigation list holds the simulator’s ' + cv.count + ' dates for your district. On these dates, water stress could cost ' + m(cv.mineMaunds) + '. Change the list to your own dates to see what your timing costs.';
    else if (cv.count === 0) p1.textContent = 'You entered no irrigation after ' + C.sowWord + '. Water stress could cost ' + m(cv.mineMaunds) + '.';
    else p1.textContent = 'You gave ' + cv.count + ' ' + plural(cv.count, 'irrigation', 'irrigations') + '. On your dates, water stress could cost ' + m(cv.mineMaunds) + '. The same number of irrigations on the best dates could cost ' + m(cv.bestMaunds) + '. The date of each irrigation decides the loss, as well as the number of irrigations.';
    add(sec, p1);
    if (own) {
      var sw = sowDate(), lastI = E.parseIso(season().lastIrr), seenD = {}, nOut = 0;
      stateOf(S.crop).irr.forEach(function (iso) { var d = E.parseIso(iso); if (!d || d < sw || d > lastI || seenD[iso]) nOut++; if (d) seenD[iso] = true; });
      if (nOut) add(sec, el('p', 'fs-big__w', nOut + ' of your irrigation dates ' + plural(nOut, 'is', 'are') + ' not counted. ' + plural(nOut, 'It falls', 'They fall') + ' before ' + C.sowWord + ', after the crop matures, or ' + plural(nOut, 'is', 'are') + ' entered twice. Change ' + plural(nOut, 'it', 'them') + ' under "Your answers".'));
    }
    if (own && cv.count > 0 && cv.mineMaunds - cv.bestMaunds >= 0.5)
      add(sec, el('p', 'fs-cv__d', 'The best dates for ' + cv.count + ' ' + plural(cv.count, 'irrigation', 'irrigations') + ' are ' + cv.bestDates.map(function (x) { return dname(E.parseIso(x)); }).join(', ') + '.'));
    var wl = r.lines.filter(function (l) { return l.id === 'water'; })[0];
    if (wl && wl.stages) {
      var ul = el('ul', 'fs-stages');
      wl.stages.forEach(function (st) {
        var lo = st.cri ? st.lo : st.loss, hi = st.cri ? st.hi : st.loss;
        var li = el('li'); add(li, el('span', null, 'Water stress at ' + st.label), el('span', 'fig', hi * C.ceiling >= 0.5 ? range(lo * C.ceiling, hi * C.ceiling) : '0'));
        ul.appendChild(li);
      });
      add(sec, el('p', 'fs-stages__h', 'Loss from water stress at each stage, if water were the only problem, ' + C.unit), ul);
    }
    return sec;
  }


  try { buildConsole(); render(); }
  catch (err) { // a saved state the simulator cannot use: start again with empty answers
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    saved = null; per = {}; buildConsole(); render();
  }
  if (saved && saved.crop === S.crop && typeof saved.cur === 'number' && saved.cur > 0) { cur = saved.cur; show(false); }
  try { history.replaceState({ fs: cur, d: 0, c: S.crop }, ''); } catch (e) {}
})();
