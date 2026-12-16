/* Crop plan pages: the balance group of tools, ported from the old React site (30 Nov 2026).
   - Nutrient balance (#balance): nutrients applied per acre, against the nutrients taken out at the reader's yield.
   - Water use (#water): FAO-56 crop water use for the chosen district, from the sowing date if one is entered.
   - The farmer form ("Or leave your details here"): builds the same WhatsApp message and email link as the old form.
   - Wheat only: the stage walk (#walk) and the deficiency flip cards.
   - Simple view: on a phone (or with localStorage "van.plain" = "1") the same blocks fold as on the old site.
   Data: window.VAN_BALANCE (balance-data.js). The figures, words and rounding are the old site's.
   Shared state (read only here): localStorage "van.sown.<slug>" (ISO date, or "not-sown" / "unknown"), and the
   window event "van:sown" that js/crop-tools/sowing.js sends when it changes. localStorage "van.plain" as on the old site. */
(function () {
  'use strict';
  var D = window.VAN_BALANCE;
  if (!D) return;
  var m = /\/crops\/([a-z0-9-]+)\.html/.exec(location.pathname);
  var slug = m ? m[1] : null;
  var C = slug && D.crops[slug];
  if (!C) return;
  var LBL = D.label;

  /* ---------- small helpers ---------- */
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) { var c = arguments[i]; if (c === null || c === undefined || c === false) continue; p.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } return p; }
  function b(t) { return el('b', null, t); }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, a) { var n = document.createElementNS(SVGNS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  /* planRange.ts: fmt, fmtPair, fmtRange */
  var TOL = 0.05;
  function fmt(v, digits) { if (digits === undefined) digits = 1; var p = Math.pow(10, digits); return (Math.round(v * p + (v >= 0 ? 1e-9 : -1e-9)) / p).toFixed(digits); }
  function fmtPair(a, c, unit, digits) {
    if (unit === undefined) unit = ' kg'; if (digits === undefined) digits = 1;
    var lo = Math.min(a, c), hi = Math.max(a, c), small = 0.5 / Math.pow(10, digits);
    if (hi - lo <= TOL) return hi > 0 && hi < small ? 'under ' + fmt(small * 2, digits) + unit : fmt(hi, digits) + unit;
    if (hi < small) return 'under ' + fmt(small * 2, digits) + unit;
    if (lo < small) return 'up to ' + fmt(hi, digits) + unit;
    if (fmt(lo, digits) === fmt(hi, digits)) return fmt(hi, digits) + unit;
    return fmt(lo, digits) + ' to ' + fmt(hi, digits) + unit;
  }
  function fmtRange(r) { return r ? fmtPair(r[0], r[1]) : 'n/a'; }

  /* ================================================================================================
     1. NUTRIENT BALANCE
     ================================================================================================ */
  function notCounted(B, where) {
    var out = [];
    if (B.unc.length) {
      var names = [];
      B.unc.forEach(function (u) { var n = u[0]; if (names.indexOf(n) < 0) names.push(n); });
      var list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
      var bio = B.unc.filter(function (u) { return /bio-?stimulant/i.test(u[1] || '') }).map(function (u) { return u[0] }).filter(function (v, i, a) { return a.indexOf(v) === i });
      out.push(el('p', 'k-cap', (bio.length ? (bio.length > 1 ? bio.slice(0, -1).join(', ') + ' and ' + bio[bio.length - 1] + ' are bio-stimulants. ' : bio[0] + ' is a bio-stimulant. ') + (names.length > 1 ? 'They have' : 'It has') : list + ' ' + (names.length > 1 ? 'have' : 'has')) + ' no nutrient figure, so ' + (names.length > 1 ? 'they are' : 'it is') + ' not counted' + (bio.length ? ' in these totals.' : '.')));
    }
    if (B.plant.length) {
      var pl = B.plant.length > 1 ? B.plant.slice(0, -1).join(', ') + ' or ' + B.plant[B.plant.length - 1] : B.plant[0];
      out.push(add(el('p', 'k-cap'), (where === 'in the total above' ? 'The total above' : 'The total ' + where) + ' does not include ' + pl + '. These doses are published per plant, not per acre. To turn a dose into kg of product per acre, multiply it by the number of trees per acre.'));
    }
    return out;
  }
  function bandWords(B) { return B.band ? ', for the ' + B.band.replace(' · ', ' (') + ') age band' : ''; }

  function supplyOnly(box, B) {
    clear(box);
    var perPlant = B.plant.length > 0;
    add(box, el('span', 'k-eyebrow', 'Nutrients applied'),
      el('h3', null, perPlant ? 'Nutrients from the per-acre rows of the ' + C.lower + ' plan' + bandWords(B) + ' (per-plant doses not included)' : 'Nutrients applied per acre by the ' + C.lower + ' plan' + bandWords(B)));
    var rows = ['N', 'P', 'K', 'S', 'Zn', 'B', 'Mg'].filter(function (n) { return (B.per[n] || 0) > 0; });
    if (!rows.length) box.appendChild(el('p', 'k-small', 'The published ' + C.lower + ' plan gives no nutrient analysis that can be totalled.'));
    else {
      if (perPlant) box.appendChild(el('p', 'k-cap', 'These totals are per acre and include only the rows published per acre. Each figure is the published rate multiplied by the product’s nutrient analysis.'));
      var row = el('div', 'k-row cb-figs');
      rows.forEach(function (n) {
        var v = B.rng && B.rng[n] ? fmtRange(B.rng[n]) : fmtPair(B.per[n], B.per[n]);
        row.appendChild(add(el('div'), el('div', 'k-pull', v), el('div', 'k-cap', LBL[n])));
      });
      box.appendChild(row);
      if (!perPlant) box.appendChild(el('p', 'k-cap', 'These totals are per acre, ' + (B.band ? 'for the ' + B.band.replace(' · ', ' (') + ') age band' : 'for the whole plan') + '. Each figure is the published rate multiplied by the product’s nutrient analysis.'));
    }
    notCounted(B, 'in the total above').forEach(function (p) { box.appendChild(p); });
    box.appendChild(el('p', 'k-cap', 'No figure for the nutrients taken out in the harvested ' + C.lower + ' is available that can be compared with this plan.' + (B.gap ? ' ' + B.gap : '')));
  }

  function balanceTool(host, B) {
    var R = B.rem;
    var state = { y: B.dy ? String(B.dy) : '', res: false };
    // keep the published lead (the first .k-row), rebuild the rest
    var kids = [].slice.call(host.children);
    kids.forEach(function (k, i) { if (!(i === 0 && k.classList.contains('k-row'))) host.removeChild(k); });

    var panel = el('div', 'k-card cp-panel cb-bal');
    var top = el('div', 'k-row cb-bal__top');
    var lab = el('label', 'k-grid k-grid--1');
    var inp = el('input', 'k-fig cp-input cb-yield');
    inp.setAttribute('inputmode', 'decimal'); inp.setAttribute('aria-label', 'Expected ' + C.lower + ' yield in maunds per acre'); inp.placeholder = 'maunds'; inp.value = state.y;
    var note = el('span', 'k-cap cb-rust');
    add(lab, el('span', 'k-cap', 'What yield are you expecting?'), add(el('span', 'k-row cb-yieldrow'), inp, el('span', 'k-cap', 'maunds per acre')), note);
    top.appendChild(lab);
    var chk = null;
    if (R.res) {
      chk = el('input'); chk.type = 'checkbox';
      top.appendChild(add(el('label', 'k-row cb-check'), chk, el('span', null, 'I take the ' + R.res.label.toLowerCase() + ' off the field too')));
    }
    var hint = el('p', 'k-small', 'Enter your expected yield to see the nutrients taken out in the harvested crop beside the nutrients applied. Until you do, the table shows only what the plan applies.');
    var wrap = el('div', 'k-tablewrap cp-fits');
    add(panel, top, hint, wrap, el('p', 'k-cap', 'All figures in this table are per acre, per season. A minus means the crop takes more of that nutrient than the plan applies. The soil makes up the difference. This is why a soil test matters.'));
    notCounted(B, 'on the left').forEach(function (p) { panel.appendChild(p); });
    var upBox = el('div', 'k-card k-card--soft cb-uptake');
    var src = add(el('p', 'k-cap'), b('Sources.'), ' ', b('Nutrients applied:'), ' VAN’s published ' + C.lower + ' plan.' + (B.note ? ' ' + B.note : '') + ' ', b('Nutrients taken out in the harvested crop:'),
      ' no Pakistani table of the nutrients taken out in the harvested crop has been published, so these figures are estimated from the ' + D.src.name.replace('IPNI nutrient uptake and removal tables', 'nutrient uptake and removal tables of the International Plant Nutrition Institute (IPNI)') + ' (' + R.region + '), for “' + R.verbatim + '”, per ' + R.basis + '. IPNI’s note: “' + D.src.footnote + '”');
    add(host, panel, upBox, src);

    function draw() {
      var y = state.y, num = y === '' ? 0 : Number(y);
      var t = num > 0 ? (num * D.maund) / 1000 : 0;
      note.textContent = B.dy && String(B.dy) === y ? 'The yield already entered, ' + B.dy + ' maunds per acre, is VAN’s assumed yield for a good progressive farmer. Type the yield you expect.' : '';
      note.hidden = !note.textContent;
      hint.hidden = t !== 0;
      var taken = {};
      ['N', 'P', 'K', 'S'].forEach(function (n) {
        var grain = R[n] || 0, res = state.res && R.res ? (R.res[n] || 0) : 0;
        if (grain || res) taken[n] = (grain + res) * t;
      });
      var rows = ['N', 'P', 'K', 'S'].filter(function (n) { return (B.per[n] || 0) > 0 || (taken[n] || 0) > 0; });
      var tb = el('table', 'k-table cp-tbl cb-baltbl');
      var hr = el('tr');
      add(hr, el('th', null, 'Nutrient'), el('th', 'k-r', 'Applied by the plan'), el('th', 'k-r', t > 0 ? 'Taken out in the harvested crop at ' + y + ' maunds per acre (estimated)' : 'Taken out in the harvested crop (estimated)'), el('th', 'k-r', 'Applied minus taken out (estimated)'));
      tb.appendChild(add(el('thead'), hr));
      var body = el('tbody');
      rows.forEach(function (n) {
        var r = B.rng && B.rng[n], on = B.per[n] || 0;
        var lo = r && r[2] ? r[0] : on, hi = r && r[2] ? r[1] : on, off = taken[n] || 0;
        var r1 = function (v) { return Number(fmt(v)); };
        var balLo = r1(lo) - r1(off), balHi = r1(hi) - r1(off);
        var sign = function (v) { return (v > 0 ? '+' : '') + v.toFixed(1).replace('-', '−'); };
        var bal = el('td', 'k-r k-fig k-b', t > 0 && off ? (Math.abs(balHi - balLo) > 0.05 ? sign(balLo) + ' to ' + sign(balHi) + ' kg' : sign(balHi) + ' kg') : 'n/a');
        if (t > 0 && off) { if (balHi < 0) bal.classList.add('cb-rust'); else if (balLo > 0) bal.classList.add('cb-green'); }
        body.appendChild(add(el('tr'), el('td', 'k-b', LBL[n]), el('td', 'k-r k-fig', hi ? fmtPair(lo, hi) : 'n/a'), el('td', 'k-r k-fig', t > 0 && off ? fmt(off) + ' kg' : 'n/a'), bal));
      });
      tb.appendChild(body);
      clear(wrap); wrap.appendChild(tb);
      // uptake by the whole crop
      clear(upBox);
      upBox.hidden = !(B.up && t > 0);
      if (B.up && t > 0) {
        var parts = ['N', 'P', 'K'].map(function (n) { return ((B.up[n] || 0) * t).toFixed(0) + ' kg of ' + LBL[n].replace(/.*\(|\)/g, ''); }).join(', ').replace(/, ([^,]*)$/, ' and $1');
        add(upBox, el('span', 'k-eyebrow', 'Uptake by the whole crop'),
          add(el('p'), 'The table above shows the nutrients ', b('taken out in the harvested crop'), '. The whole crop takes up more of each nutrient than is taken out in the harvested crop. The difference is held in the crop residue.' + (R.res ? ' For ' + C.lower + ', the crop residue is the ' + R.res.label.toLowerCase() + '.' : '') + ' At ' + y + ' maunds per acre, ' + C.lower + ' takes up an estimated ' + parts + ' per acre, counting both the harvested crop and the residue. If the residue stays in the field, the nutrients in it return to the soil. If the residue is taken off the field, those nutrients go with it.'));
      }
    }
    inp.addEventListener('input', function () {
      var v = inp.value.replace(/[^\d.]/g, '');
      if (v !== inp.value) inp.value = v;
      state.y = v; draw();
    });
    if (chk) chk.addEventListener('change', function () { state.res = chk.checked; draw(); });
    draw();
  }

  function initBalance() {
    var host = document.getElementById('balance');
    if (!host || !C.bal) return;
    if (C.bal.rem) balanceTool(host, C.bal); else supplyOnly(host, C.bal);
  }

  /* ================================================================================================
     2. WATER USE (FAO-56, Hargreaves), from lib/water.ts and data/climate.ts
     ================================================================================================ */
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function normalTemp(st, doy, series) {
    var mids = [], acc = 0, mm;
    for (mm = 0; mm < 12; mm++) { mids.push(acc + DIM[mm] / 2); acc += DIM[mm]; }
    var v = st[series], d = ((doy % 365) + 365) % 365;
    if (d < mids[0] || d >= mids[11]) { var span = 365 - mids[11] + mids[0]; var f = ((d - mids[11] + 365) % 365) / span; return v[11] + (v[0] - v[11]) * f; }
    for (mm = 0; mm < 11; mm++) if (d >= mids[mm] && d < mids[mm + 1]) { var f2 = (d - mids[mm]) / (mids[mm + 1] - mids[mm]); return v[mm] + (v[mm + 1] - v[mm]) * f2; }
    return v[11];
  }
  function dayOfYear(date) { var n = 0; for (var mm = 0; mm < date.getMonth(); mm++) n += DIM[mm]; return n + date.getDate() - 1; }
  function ra(lat, doy) {
    var phi = (Math.PI / 180) * lat, J = ((doy % 365) + 365) % 365 + 1;
    var dr = 1 + 0.033 * Math.cos((2 * Math.PI * J) / 365), delta = 0.409 * Math.sin((2 * Math.PI * J) / 365 - 1.39);
    var x = -Math.tan(phi) * Math.tan(delta); x = Math.max(-1, Math.min(1, x));
    var ws = Math.acos(x);
    return ((24 * 60) / Math.PI) * 0.0820 * dr * (ws * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(ws));
  }
  function eto(st, doy) {
    var tmax = normalTemp(st, doy, 'tmax'), tmin = normalTemp(st, doy, 'tmin');
    return 0.0023 * ((tmax + tmin) / 2 + 17.8) * Math.sqrt(Math.max(0, tmax - tmin)) * 0.408 * ra(st.lat, doy);
  }
  function rain(st, doy) {
    var d = ((doy % 365) + 365) % 365, acc = 0;
    for (var mm = 0; mm < 12; mm++) { if (d < acc + DIM[mm]) return st.precip[mm] / DIM[mm]; acc += DIM[mm]; }
    return st.precip[11] / 31;
  }
  function seasonWater(model, st, sown) {
    var L = model.lengths, total = L[0] + L[1] + L[2] + L[3];
    var bounds = [L[0], L[0] + L[1], L[0] + L[1] + L[2], total];
    var stages = ['Initial', 'Development', 'Mid-season', 'Late season'].map(function (s, i) { return { stage: s, days: L[i], etc: 0, rain: 0 }; });
    var etc = 0, rn = 0, kc = model.kc;
    for (var d = 0; d < total; d++) {
      var k, idx;
      if (d < bounds[0]) { k = kc.ini; idx = 0; }
      else if (d < bounds[1]) { k = kc.ini + (kc.mid - kc.ini) * ((d - bounds[0]) / Math.max(1, L[1])); idx = 1; }
      else if (d < bounds[2]) { k = kc.mid; idx = 2; }
      else { k = kc.mid + (kc.end - kc.mid) * ((d - bounds[2]) / Math.max(1, L[3])); idx = 3; }
      var day = eto(st, sown + d) * k, r = rain(st, sown + d);
      etc += day; rn += r; stages[idx].etc += day; stages[idx].rain += r;
    }
    return { stages: stages, etcMm: etc, rainMm: rn, irrigationMm: Math.max(0, etc - rn), seasonDays: total };
  }
  function parseIso(iso) {
    var mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!mm) return null;
    var d = new Date(Number(mm[1]), Number(mm[2]) - 1, Number(mm[3]));
    return isNaN(d.getTime()) ? null : d;
  }
  function prettyDate(iso) { var d = parseIso(iso); return d ? d.getDate() + ' ' + MONTHS_LONG[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : iso; }
  /* lib/sowing.ts wheatStageDays: degree days from the sowing date on the Lahore normals */
  var WHEAT_GDD = [0, 150, 450, 900, 1400];
  function lerpMonthly(arr, d) {
    var y = d.getFullYear(), anchors = [];
    [y - 1, y, y + 1].forEach(function (yy) { for (var mm = 0; mm < 12; mm++) anchors.push([Date.UTC(yy, mm, 15), arr[mm]]); });
    var t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    for (var i = 0; i < anchors.length - 1; i++) { var a = anchors[i], c = anchors[i + 1]; if (t >= a[0] && t < c[0]) return a[1] + (c[1] - a[1]) * (t - a[0]) / (c[0] - a[0]); }
    return arr[d.getMonth()];
  }
  function wheatStageDays(iso) {
    var d0 = parseIso(iso); if (!d0) return null;
    var st = D.stations.LAHORE, out = [0], acc = 0, day = 0, d = new Date(d0);
    while (out.length < WHEAT_GDD.length && day < 400) {
      acc += Math.max(0, (lerpMonthly(st.tmax, d) + lerpMonthly(st.tmin, d)) / 2 - 10);
      day++; d.setDate(d.getDate() + 1);
      if (acc >= WHEAT_GDD[out.length]) out.push(day);
    }
    return out.length === WHEAT_GDD.length ? out : null;
  }
  function readSown() {
    try { var raw = localStorage.getItem('van.sown.' + slug); return raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null; } catch (e) { return null; }
  }
  var SEASON_DAYS = { maize: 125, onion: 210, lentil: 170 };
  var WATER_WINDOW = { guava: { month: 8, day: 1, days: 181 } };

  function fig(v, l, tone) { return add(el('div', 'k-card k-card--soft cb-fig'), el('div', 'k-pull cb-' + tone, v), el('div', 'k-cap', l)); }

  function initWater() {
    var host = document.getElementById('water');
    var W = C.water;
    if (!host || !W) return;
    // the first card is the tool; the lead before it and the "Limits" card after it are kept as published
    var cards = [].slice.call(host.children).filter(function (k) { return k.classList.contains('k-card') && !k.classList.contains('k-card--soft'); });
    var old = cards[0];
    var panel = el('div', 'k-card cp-panel cb-water');
    if (old) host.replaceChild(panel, old); else host.appendChild(panel);
    var state = { district: '', sown: null };

    var sel = el('select', 'cp-input cb-district');
    sel.setAttribute('aria-label', 'Your district');
    var o0 = el('option', null, 'Choose your district…'); o0.value = ''; sel.appendChild(o0);
    D.profiles.forEach(function (p) { var o = el('option', null, p[1]); o.value = p[0]; sel.appendChild(o); });
    var when = el('p', 'k-cap cb-when');
    add(panel, add(el('div', 'k-row cb-water__top'), add(el('label', 'k-grid k-grid--1'), el('span', 'k-cap', 'Your district'), sel), when));
    var out = el('div', 'cb-water__out');
    panel.appendChild(out);

    var ww = WATER_WINDOW[slug];
    var fallbackDoy = ww ? dayOfYear(new Date(2025, ww.month, ww.day)) : W.win.length ? dayOfYear(new Date(2025, W.win[0].start, 15)) : null;

    function draw() {
      var sownIso = state.sown;
      var sownDoy = sownIso ? dayOfYear(parseIso(sownIso)) : fallbackDoy;
      clear(when);
      if (sownIso) add(when, 'Counting from your own date, ', b(prettyDate(sownIso)), '.');
      else if (ww) when.textContent = 'You have not entered a ' + W.date + ' at the top of the page, so the water figures are calculated from 1 September to the end of February, the months of VAN’s ' + C.lower + ' crop plan. To calculate them from your own ' + W.date + ', enter it at the top of the page.';
      else if (W.win.length) when.textContent = 'You have not entered a ' + W.date + ' at the top of the page, so the water figures are calculated from mid-' + MONTHS_LONG[W.win[0].start] + ', the start of VAN’s published ' + W.window + ' for ' + C.lower + '. To calculate them from your own ' + W.date + ', enter it at the top of the page.';

      clear(out);
      var district = state.district;
      var dc = district ? D.districts[district.trim().toUpperCase()] : null;
      var climate = dc ? { st: D.stations[dc[0]], km: dc[1] } : null;
      var model = W.model;
      var result = model && climate && sownDoy !== null ? seasonWater(model, climate.st, sownDoy) : null;
      var partial = null;
      if (!model && climate && sownDoy !== null) {
        var sowIso = sownIso || (fallbackDoy !== null ? new Date(Date.UTC(2025, 0, fallbackDoy, 12)).toISOString().slice(0, 10) : null);
        var wd = slug === 'wheat' && sowIso ? wheatStageDays(sowIso) : null;
        var days = (wd && wd[4] !== undefined ? wd[4] : null) || (ww ? ww.days : null) || SEASON_DAYS[slug] || 120;
        var e = 0, r = 0;
        for (var d = 0; d < days; d++) { e += eto(climate.st, sownDoy + d); r += rain(climate.st, sownDoy + d); }
        partial = { days: days, eto: e, rain: r };
      }
      if (!district) out.appendChild(el('p', 'k-small', 'Choose your district to see the figures. They are calculated from the normals of the nearest weather station that publishes them. Normals are the average weather for each month over 30 years. The page names the station and its distance from your district.'));
      if (climate) add(out, add(el('p', 'k-cap'), 'Nearest station with published normals: ', b(climate.st.name), ', ' + climate.km + ' km away. ' + (climate.km > 100 ? 'At that distance the figures below are regional, not local. ' : '') + D.climate.dataset + ', ' + D.climate.by + '.'));
      if (result && model) {
        add(out, add(el('div', 'k-grid k-grid--3 cb-figs3'),
          fig(result.etcMm.toFixed(0) + ' mm', 'the crop needs over ' + result.seasonDays + ' days', 'navy'),
          fig(result.rainMm.toFixed(0) + ' mm', 'normal rainfall in that window', 'green'),
          fig(result.irrigationMm.toFixed(0) + ' mm', 'has to be irrigated', 'rust')));
        var ir = result.irrigationMm;
        add(out, add(el('p', 'k-small'), 'The irrigation need is ', b((ir / 25.4).toFixed(1) + ' acre-inches'), ', or ', b((ir * 4046.86 / 1000).toFixed(0) + ' thousand litres'), ' per acre. This equals about ', b((ir / 25.4 / 3).toFixed(1) + ' waterings'), ' if each watering applies 3 inches. The 3 inches is a common estimate for a flood irrigation, not a measurement of your own. If your waterings are larger or smaller, the number of waterings changes with them.'));
        var tb = el('table', 'k-table cp-tbl');
        tb.appendChild(add(el('thead'), add(el('tr'), el('th', null, 'Stage'), el('th', 'k-r', 'Days'), el('th', 'k-r', 'Crop needs'), el('th', 'k-r', 'Normal rain'), el('th', 'k-r', 'To irrigate'))));
        var body = el('tbody');
        result.stages.forEach(function (s) {
          body.appendChild(add(el('tr'), el('td', 'k-b', s.stage), el('td', 'k-r k-fig', String(s.days)), el('td', 'k-r k-fig', s.etc.toFixed(0) + ' mm'), el('td', 'k-r k-fig', s.rain.toFixed(0) + ' mm'), el('td', 'k-r k-fig k-b', Math.max(0, s.etc - s.rain).toFixed(0) + ' mm')));
        });
        tb.appendChild(body);
        add(out, add(el('div', 'k-tablewrap cp-fits'), tb));
        add(out, add(el('p', 'k-cap'), 'Stage lengths and crop coefficients are FAO’s, for “' + model.table11 + '” and “' + model.table12 + '”. Region: ', b(model.region), '.'));
      }
      if (partial) {
        add(out, add(el('div', 'k-grid k-grid--2 cb-figs3'),
          fig(partial.eto.toFixed(0) + ' mm', 'reference evapotranspiration over ' + partial.days + ' days', 'navy'),
          fig(partial.rain.toFixed(0) + ' mm', 'normal rainfall in that window', 'green')));
        if (W.kcMid) add(out, add(el('p', 'k-small'), 'At its peak, FAO puts ' + C.lower + '’s water use at ', b(W.kcMid.toFixed(2) + ' times'), ' the reference evapotranspiration, which is about ', b((eto(climate.st, sownDoy + 60) * W.kcMid).toFixed(1) + ' mm a day'), ' in mid-season in your district.'));
        add(out, add(el('p', 'k-cap'), b('Why there is no season total for ' + C.lower + '.'), ' ' + (W.gap || 'FAO does not publish the stage lengths and crop coefficients this calculation needs for this crop.')));
      }
      if (district && !climate) out.appendChild(el('p', 'k-small', 'No weather station is linked to this district yet.'));
      if (district && climate && !result && !partial) out.appendChild(el('p', 'k-small', W.gap || 'FAO Paper 56 does not publish the stage lengths and crop coefficients this calculation needs for ' + C.lower + '.'));
    }
    sel.addEventListener('change', function () { state.district = sel.value; draw(); });
    function sync() { var s = readSown(); if (s !== state.sown) { state.sown = s; draw(); } }
    window.addEventListener('van:sown', function (e) { if (!e.detail || !e.detail.crop || e.detail.crop === slug) setTimeout(sync, 0); });
    window.addEventListener('storage', function (e) { if (e.key === 'van.sown.' + slug) sync(); });
    state.sown = readSown();
    draw();
  }

  /* ================================================================================================
     3. THE FARMER FORM (VanForm with FARMER_FORM). The endpoint is off (FORMS.enabled false on the old
        site), so "Send my details" opens WhatsApp with the message written, and email is the second route.
     ================================================================================================ */
  var FORM_ENABLED = false;
  var FIELDS = [
    { name: 'name', label: 'Your name', required: true, half: true },
    { name: 'phone', label: 'Phone', type: 'tel', required: true, half: true, placeholder: '0300 1234567', ac: 'tel' },
    { name: 'district', label: 'District', half: true, placeholder: 'e.g. Sahiwal', ac: 'address-level2' },
    { name: 'crop', label: 'Crop', half: true, placeholder: 'e.g. wheat' },
    { name: 'acres', label: 'How many acres', half: true, placeholder: 'e.g. 12' },
    { name: 'note', label: 'Anything else', type: 'textarea', placeholder: 'Sowing date, what you applied last season, what went wrong' },
  ];
  var INTRO = 'Hello VAN. I would like a nutrition plan for my field.';
  var SUCCESS = 'A member of VAN’s agronomy team will call you back. If you have a soil report, send a photograph of it to the WhatsApp number above, and the plan will be built on your own soil rather than on a district average.';
  function normalisePkPhone(raw) {
    var n = raw.replace(/[^\d+]/g, '').replace(/^\+/, '');
    if (n.indexOf('0092') === 0) n = n.slice(4); else if (n.indexOf('92') === 0) n = n.slice(2); else if (n.indexOf('0') === 0) n = n.slice(1);
    if (!/^3\d{9}$/.test(n)) return null;
    return '+92 ' + n.slice(0, 3) + ' ' + n.slice(3);
  }
  function looksLikeEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }

  function buildForm(mount) {
    var KEY = 'farmer-plan', to = D.contact.cropEmail, submitLabel = 'Send my details';
    var vals = {}, touched = {}, hp = '', res = null, busy = false;
    FIELDS.forEach(function (f) { vals[f.name] = f.name === 'crop' ? C.form.crop : ''; });
    var labels = {}; FIELDS.forEach(function (f) { labels[f.name] = f.label; });
    function errorFor(f) {
      var v = (vals[f.name] || '').trim();
      if (f.required && !v) return 'We need this to reply';
      if (!v) return null;
      if (f.type === 'email' && !looksLikeEmail(v)) return 'That does not look like an email address';
      if (f.type === 'tel' && !normalisePkPhone(v)) return 'Write it as 0300 1234567 or +92 300 1234567';
      return null;
    }
    function message() {
      var lines = [];
      FIELDS.forEach(function (f) { var v = (vals[f.name] || '').trim(); if (!v) return; if (f.type === 'tel') v = normalisePkPhone(v) || v; lines.push((labels[f.name] || f.name) + ': ' + v.trim()); });
      return INTRO + '\n\n' + lines.join('\n');
    }
    function waHref() { return 'https://wa.me/' + D.contact.waDigits + '?text=' + encodeURIComponent(message()); }
    function mailHref() { return 'mailto:' + to + '?subject=' + encodeURIComponent(C.form.subject) + '&body=' + encodeURIComponent(message()); }

    var form = el('form', 'k-card cp-panel cb-form'); form.noValidate = true;
    var grid = el('div', 'cb-form__grid');
    var parts = {};
    FIELDS.forEach(function (f) {
      var id = KEY + '-' + f.name, cell = el('div', f.half ? 'cb-half' : 'cb-full');
      var lab = el('label', 'cb-label', f.label); lab.htmlFor = id;
      if (!f.required) lab.appendChild(el('span', 'k-cap cb-opt', ' · optional'));
      var inp;
      if (f.type === 'textarea') { inp = el('textarea', 'cp-input'); inp.rows = 3; }
      else {
        inp = el('input', 'cp-input'); inp.type = f.type === 'tel' ? 'tel' : 'text';
        if (f.type === 'tel') inp.setAttribute('inputmode', 'tel');
        inp.setAttribute('autocomplete', f.ac || (f.type === 'tel' ? 'tel' : 'off'));
      }
      inp.id = id; inp.value = vals[f.name]; if (f.placeholder) inp.placeholder = f.placeholder;
      var willBe = el('span', 'k-cap cb-green cb-block'), err = el('span', 'k-cap cb-rust cb-block cb-err'); err.id = id + '-err'; err.setAttribute('role', 'alert');
      add(cell, lab, inp, willBe, err);
      inp.addEventListener('input', function () { vals[f.name] = inp.value; paint(); });
      inp.addEventListener('blur', function () { touched[f.name] = true; paint(); });
      parts[f.name] = { f: f, inp: inp, willBe: willBe, err: err };
      grid.appendChild(cell);
    });
    // the honeypot, off screen and out of the tab order, as on the old form
    var pot = el('div', 'cb-pot'); pot.setAttribute('aria-hidden', 'true');
    var pl = el('label', null, 'Company website'); pl.htmlFor = KEY + '-website';
    var pi = el('input'); pi.id = KEY + '-website'; pi.name = 'company_website'; pi.tabIndex = -1; pi.setAttribute('autocomplete', 'off');
    pi.addEventListener('input', function () { hp = pi.value; });
    add(pot, pl, pi);
    var btn = el('button', 'btn btn--small cb-send', submitLabel); btn.type = 'submit';
    var mail = el('a', 'btn btn--small btn--ghost', 'Send it by email instead');
    var bar = add(el('div', 'k-row cb-form__bar'), btn, mail);
    var said = el('p', 'k-cap', 'The “' + submitLabel + '” button opens WhatsApp with your message already written, addressed to VAN on ' + D.contact.wa + ', so you can check it before you send it. You can also send the same message by email to ' + to + '.');
    var after = el('div');
    add(form, grid, pot, bar, said, after);
    mount.appendChild(form);

    function paint() {
      FIELDS.forEach(function (f) {
        var p = parts[f.name], e = touched[f.name] ? errorFor(f) : null;
        p.err.textContent = e || ''; p.err.hidden = !e;
        if (e) { p.inp.setAttribute('aria-invalid', 'true'); p.inp.setAttribute('aria-describedby', p.err.id); } else { p.inp.setAttribute('aria-invalid', 'false'); p.inp.removeAttribute('aria-describedby'); }
        var nn = f.type === 'tel' && !e ? normalisePkPhone(vals[f.name] || '') : null;
        p.willBe.textContent = nn ? 'Will be sent as ' + nn : ''; p.willBe.hidden = !nn;
      });
      mail.href = mailHref();
      btn.disabled = busy; btn.textContent = busy ? 'Sending…' : submitLabel;
      clear(after);
      if (res && !res.ok && res.reason === 'offline' && !FORM_ENABLED) {
        var box = el('div', 'k-card k-card--soft cb-ready'); box.setAttribute('role', 'status');
        add(box, add(el('p', 'k-small'), b('Your message is written and ready.'), ' It has opened in WhatsApp. If WhatsApp did not open, send it from here, or send it by email to ' + to + '. Both reach the same people.'));
        var w = el('a', 'btn btn--small btn--wa', 'Send on WhatsApp'); w.href = waHref(); w.target = '_blank'; w.rel = 'noopener';
        var em = el('a', 'btn btn--small btn--ghost', 'Send by email'); em.href = mailHref();
        add(box, add(el('div', 'k-row'), w, em));
        after.appendChild(box);
      }
    }
    function sent() {
      var done = el('div', 'k-card cp-panel cb-sent');
      add(done, add(el('div', 'k-row'), el('span', 'cb-tick', '✓'), add(el('div'), el('div', 'k-pull', 'Sent.'))), el('p', 'k-small', SUCCESS), el('p', 'k-cap', 'It went to ' + to + '.'));
      done.firstChild.firstChild.setAttribute('aria-hidden', 'true');
      mount.replaceChild(done, form);
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      FIELDS.forEach(function (f) { touched[f.name] = true; });
      if (busy) { paint(); return; }
      var bad = FIELDS.filter(function (f) { return errorFor(f); });
      var any = FIELDS.some(function (f) { return (vals[f.name] || '').trim(); });
      if (bad.length || !any) {
        paint();
        if (bad.length) { var n = document.getElementById(KEY + '-' + bad[0].name); if (n) { try { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { } try { n.focus({ preventScroll: true }); } catch (e) { } } }
        return;
      }
      if (!FORM_ENABLED && hp.trim() === '') { window.open(waHref(), '_blank', 'noopener'); res = { ok: false, reason: 'offline' }; paint(); return; }
      // a filled honeypot: answered as sent, nothing is posted (lib/forms.ts submitForm)
      busy = true; paint();
      setTimeout(function () { busy = false; if (hp.trim() !== '') { sent(); return; } res = { ok: false, reason: 'offline' }; paint(); }, 0);
    });
    paint();
  }

  function initForm() {
    var btn = [].slice.call(document.querySelectorAll('button')).filter(function (x) { return x.textContent.trim() === 'Or leave your details here'; })[0];
    if (!btn) return;
    var panel = btn.closest('.k-card') || btn.parentNode;
    var mount = el('div', 'cb-formwrap'); mount.hidden = true;
    panel.parentNode.insertBefore(mount, panel.nextSibling);
    var open = false;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      open = !open;
      btn.textContent = open ? 'Close the form' : 'Or leave your details here';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      clear(mount); mount.hidden = !open;
      if (open) buildForm(mount);
    });
  }

  /* ================================================================================================
     4. WHEAT: THE STAGE WALK and THE FLIP CARDS
     ================================================================================================ */
  var G1 = '#2D5A3C', G2 = '#6DA35C', GOLD = '#C88A2E';
  function stagePlant(stage) {
    var s = sv('svg', { viewBox: '0 0 160 160', width: 120, height: 120, 'aria-hidden': 'true' });
    s.appendChild(sv('rect', { x: 0, y: 126, width: 160, height: 34, fill: '#7A5230', opacity: '.7' }));
    var g, i;
    if (stage === 0) {
      for (i = 0; i < 6; i++) s.appendChild(sv('path', { d: 'M' + (10 + i * 26) + ' 132 q13 -8 26 0', stroke: '#5A3A20', 'stroke-width': 3, fill: 'none' }));
      g = sv('g', { 'class': 'a-fade' });
      g.appendChild(sv('path', { d: 'M20 118 h120', stroke: '#A9C7A0', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      g.appendChild(sv('circle', { cx: 50, cy: 118, r: 4, fill: GOLD })); g.appendChild(sv('circle', { cx: 80, cy: 118, r: 4, fill: '#4E7D5B' })); g.appendChild(sv('circle', { cx: 110, cy: 118, r: 4, fill: '#B0841A' }));
      s.appendChild(g);
    }
    if (stage === 1) {
      g = sv('g', { 'class': 'a-grow' });
      g.appendChild(sv('path', { d: 'M80 126 v-26', stroke: G2, 'stroke-width': 4, 'stroke-linecap': 'round' }));
      g.appendChild(sv('path', { d: 'M80 108 c-8 -3 -12 -9 -12 -16 c8 2 12 8 12 16z', fill: G2 }));
      g.appendChild(sv('path', { d: 'M80 104 c8 -3 12 -9 12 -16 c-8 2 -12 8 -12 16z', fill: G2 }));
      s.appendChild(g);
    }
    if (stage === 2) {
      g = sv('g', { 'class': 'a-grow' });
      [-14, 0, 14].forEach(function (dx) {
        var k = sv('g');
        k.appendChild(sv('path', { d: 'M' + (80 + dx) + ' 126 c' + (dx * 0.3) + ' -20 ' + (dx * 0.6) + ' -30 ' + (dx * 0.8) + ' -46', stroke: G1, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }));
        k.appendChild(sv('path', { d: 'M' + (80 + dx * 0.8) + ' 82 c-10 -4 -14 -12 -14 -20 c10 2 14 10 14 20z', fill: G1 }));
        g.appendChild(k);
      });
      s.appendChild(g);
    }
    if (stage === 3) {
      g = sv('g', { 'class': 'a-grow' });
      [-30, -15, 0, 15, 30].forEach(function (dx) {
        var k = sv('g');
        k.appendChild(sv('path', { d: 'M' + (80 + dx * 0.4) + ' 126 c' + (dx * 0.4) + ' -30 ' + (dx * 0.8) + ' -40 ' + dx + ' -76', stroke: G1, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }));
        k.appendChild(sv('path', { d: 'M' + (80 + dx) + ' 52 c-10 -4 -15 -12 -15 -22 c10 2 15 12 15 22z', fill: G1 }));
        k.appendChild(sv('path', { d: 'M' + (80 + dx * 0.7) + ' 90 c10 -4 15 -12 15 -22 c-10 2 -15 12 -15 22z', fill: G2 }));
        g.appendChild(k);
      });
      s.appendChild(g);
    }
    if (stage === 4) {
      g = sv('g', { 'class': 'a-grow' });
      [-36, -18, 0, 18, 36].forEach(function (dx) {
        var k = sv('g');
        k.appendChild(sv('path', { d: 'M' + (80 + dx * 0.4) + ' 126 c' + (dx * 0.3) + ' -30 ' + (dx * 0.7) + ' -50 ' + dx + ' -86', stroke: '#B9A24A', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }));
        var h = sv('g', { transform: 'translate(' + (80 + dx) + ' 40)' });
        for (var e = 0; e < 5; e++) h.appendChild(sv('ellipse', { cx: e % 2 ? 5 : -5, cy: -e * 5, rx: 5, ry: 4, fill: GOLD, stroke: '#B0841A', 'stroke-width': 1 }));
        h.appendChild(sv('path', { d: 'M0 -22 v-10 M5 -20 l4 -9 M-5 -20 l-4 -9', stroke: '#B0841A', 'stroke-width': 1.5 }));
        k.appendChild(h); g.appendChild(k);
      });
      s.appendChild(g);
    }
    return s;
  }
  var METHOD_ICON = [
    [/ring/, '<path d="M12 19v-9"/><circle cx="12" cy="7" r="3"/><ellipse cx="12" cy="19" rx="8" ry="2.2" stroke-width="1.5"/>'],
    [/^apply in lines|kera/, '<path d="M3 19h18"/><path d="M4 16h16" stroke-width="1"/><circle cx="6" cy="16" r="1.3" fill="currentColor"/><circle cx="10" cy="16" r="1.3" fill="currentColor"/><circle cx="14" cy="16" r="1.3" fill="currentColor"/><circle cx="18" cy="16" r="1.3" fill="currentColor"/>'],
    [/placement|drill|basal/, '<path d="M3 19h18M8 19v-7h8v7"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/><path d="M12 12V5"/>'],
    [/broadcast/, '<path d="M3 19h18"/><circle cx="6" cy="14" r="1.3" fill="currentColor"/><circle cx="11" cy="11" r="1.3" fill="currentColor"/><circle cx="16" cy="14" r="1.3" fill="currentColor"/><circle cx="9" cy="16.5" r="1.3" fill="currentColor"/><circle cx="14" cy="16.5" r="1.3" fill="currentColor"/><circle cx="19" cy="11" r="1.3" fill="currentColor"/><path d="M4 8l3-4M8 6l2-3"/>'],
    [/side/, '<path d="M3 19h18"/><path d="M12 19v-8M9 14l3-3 3 3"/><circle cx="6" cy="16.5" r="1.3" fill="currentColor"/><circle cx="18" cy="16.5" r="1.3" fill="currentColor"/>'],
    [/fertigation|drip|pivot/, '<path d="M3 6h14a4 4 0 0 1 4 4v9"/><path d="M8 6v3M13 6v3"/><path d="M8 13c0 2-2 3-2 5a2 2 0 0 0 4 0c0-2-2-3-2-5zM13 13c0 2-2 3-2 5a2 2 0 0 0 4 0c0-2-2-3-2-5z" fill="currentColor" stroke="none"/>'],
    [/spray|foliar|drone/, '<path d="M4 20l6-6M8 10l6 6M6 13l2-2 5 5-2 2z"/><path d="M14 5l1 2M18 4l-1 2M20 8l-2 1M17 9l3 3"/>'],
  ];
  function methodIcon(method) {
    var mm = method.toLowerCase(), inner = '<circle cx="12" cy="12" r="8"/>', round = false;
    for (var i = 0; i < METHOD_ICON.length; i++) if (METHOD_ICON[i][0].test(mm)) { inner = METHOD_ICON[i][1]; round = true; break; }
    var s = sv('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'aria-hidden': 'true' });
    if (round) s.setAttribute('stroke-linecap', 'round');
    s.innerHTML = inner;
    return s;
  }
  function bagLines(label) {
    var lines = [];
    label.split(/\s+/).filter(Boolean).forEach(function (w) { var last = lines[lines.length - 1]; if (last !== undefined && (last + ' ' + w).length <= 9) lines[lines.length - 1] = last + ' ' + w; else lines.push(w); });
    return lines.length > 3 ? [lines[0], lines[1], lines.slice(2).join(' ')] : lines;
  }
  function drawnBag(label, sub, width) {
    var fill = '#D9DDE1', stroke = '#8A968C', lines = bagLines(label);
    var longest = Math.max.apply(null, [1].concat(lines.map(function (l) { return l.length; })));
    var fs = longest <= 6 ? 11 : Math.max(6, Math.floor(62 / longest)), top = 49 - ((lines.length - 1) * (fs + 1)) / 2;
    var s = sv('svg', { width: width, viewBox: '0 0 70 100' });
    if (fs * width / 70 < 11) s.setAttribute('aria-hidden', 'true'); else { s.setAttribute('aria-label', label || 'Commodity input'); s.setAttribute('role', 'img'); }
    s.appendChild(sv('path', { d: 'M12 12h46l4 8v66a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V20z', fill: fill, stroke: stroke, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    s.appendChild(sv('path', { d: 'M12 12l-4 8h54l-4-8', fill: 'none', stroke: stroke, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    s.appendChild(sv('rect', { x: 10, y: 30, width: 50, height: 38, rx: 3, fill: '#C3C9CE' }));
    lines.forEach(function (l, i) { var t = sv('text', { x: 35, y: top + i * (fs + 1) + fs / 3, 'text-anchor': 'middle', 'font-family': 'Public Sans, sans-serif', 'font-weight': 700, 'font-size': fs, fill: stroke }); t.textContent = l; s.appendChild(t); });
    if (sub) { var t2 = sv('text', { x: 35, y: 80, 'text-anchor': 'middle', 'font-family': 'Public Sans, sans-serif', 'font-size': 8, fill: stroke }); t2.textContent = sub; s.appendChild(t2); }
    return s;
  }
  function bagCard(r) {
    var card;
    if (r.slug) {
      card = el('a', 'k-card cp-panel cp-bag'); card.href = '../brands/' + r.slug + '.html';
      var img = el('img', 'k-pack'); img.alt = r.product; img.src = '../img/packs/' + r.slug + '.webp?v=2'; img.loading = 'lazy';
      card.appendChild(add(el('div', 'cp-pic'), img));
    } else {
      card = el('div', 'k-card cp-panel cp-bag cb-grey'); card.title = 'Ordinary urea, not made by VAN';
      card.appendChild(add(el('div', 'cp-pic'), drawnBag(r.product, r.analysis && /\d/.test(r.analysis) ? r.analysis.trim() : undefined, 62)));
    }
    var key = add(el('span', 'k-small k-muted k-key'), methodIcon(r.method), r.method);
    card.appendChild(add(el('div'), el('div', 'k-cap k-upper k-b' + (r.commodity ? ' cb-muted' : ''), r.band), el('div', 'k-pull', r.product),
      el('div', 'k-cap', r.analysis + (r.commodity ? ' · ordinary urea, not made by VAN' : '')), add(el('div', 'k-row'), el('span', 'k-fig', r.rate), key)));
    return card;
  }

  function initWalk() {
    var sec = document.getElementById('walk');
    if (!sec || slug !== 'wheat') return;
    var W = D.wheat, N = W.stages.length;
    var root = sec.querySelector('[role="tablist"]');
    root = root && root.parentNode;
    if (!root) return;
    var ctr = root.children[0], tablist = root.querySelector('[role="tablist"]'), rail = root.querySelector('.cp-rail i');
    var playBtn = ctr.querySelector('button'), nav = ctr.querySelectorAll('button[aria-label]');
    var tabs = [].slice.call(tablist.querySelectorAll('button'));
    var panel = root.querySelector('.k-grid--split');
    var rm = reduced(), i = 0, playing = !rm, inView = false, timer = 0;

    function detail() {
      var g = W.gdd[i], rows = W.plan.filter(function (r) { return r.stage === W.stages[i]; });
      var grid = el('div', 'k-grid k-grid--split cb-walkpanel');
      var left = el('div', 'k-card cp-panel cp-st' + i);
      var tags = el('div', 'k-row');
      if (/\d/.test(g.gdd)) { var tg = el('span', 'k-tag k-tag--navy', 'Growing degree days ' + g.gdd); tg.title = 'Growing degree days, base 10 °C'; tags.appendChild(tg); }
      tags.appendChild(el('span', 'k-tag k-tag--navy', 'Days after sowing (DAS): ' + g.das));
      left.appendChild(add(el('div', 'k-row'), stagePlant(i), add(el('div'), el('span', 'k-eyebrow', 'Stage ' + (i + 1) + ' of ' + N), el('h3', null, W.stages[i]), tags)));
      var tb = el('table', 'k-table cp-tbl');
      add(tb, add(el('thead'), add(el('tr'), el('th', null, 'Sown 20 Oct'), el('th', null, 'Sown 1 Nov'), el('th', null, 'Sown 20 Nov'))),
        add(el('tbody'), add(el('tr'), el('td', 'k-sb', g.oct20), el('td', 'k-sb', g.nov1), el('td', 'k-sb', g.nov20))));
      add(left, tb, el('p', 'k-small', g.events));
      var right = el('div');
      right.appendChild(add(el('div', 'k-row k-row--between'), el('div', 'k-b', 'Applied at this stage · per acre'), el('div', 'k-cap k-nowrap', rows.length + ' product' + (rows.length === 1 ? '' : 's'))));
      var cards = el('div', 'k-grid k-grid--2');
      rows.forEach(function (r) { cards.appendChild(bagCard(r)); });
      right.appendChild(cards);
      if (!rows.length) right.appendChild(add(el('div', 'k-card k-card--soft'), el('p', 'k-b', 'The published plan applies nothing new at this stage.'), el('p', 'k-small k-muted', 'All of the season’s applications are made in the 4 stages before this one.')));
      return add(grid, left, right);
    }
    function paint() {
      root.className = 'cp-st' + i + (inView ? ' is-on' : '');
      playBtn.textContent = playing ? '❚❚ Pause' : '▶ Play through the stages';
      playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      playBtn.classList.toggle('btn--amber', !playing);
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.classList.toggle('is-on', k === i); });
      if (rail) rail.style.width = ((i + 1) / N * 100) + '%';
      var fresh = detail();
      panel.parentNode.replaceChild(fresh, panel); panel = fresh;
      loop();
    }
    function loop() {
      clearInterval(timer); timer = 0;
      if (!inView || !playing || rm) return;
      timer = setInterval(function () { i = (i + 1) % N; paint(); }, 5200);
    }
    function pick(k) { i = k; playing = false; paint(); }
    playBtn.addEventListener('click', function () { playing = !playing; paint(); });
    if (nav[0]) nav[0].addEventListener('click', function () { pick((i - 1 + N) % N); });
    if (nav[1]) nav[1].addEventListener('click', function () { pick((i + 1) % N); });
    tabs.forEach(function (t, k) { t.addEventListener('click', function () { pick(k); }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v !== inView) { inView = v; root.classList.toggle('is-on', v); loop(); } }, { threshold: 0.15 }).observe(root);
    }
    paint();
  }

  function initFlips() {
    var cards = [].slice.call(document.querySelectorAll('button.cp-flip'));
    if (!cards.length) return;
    document.body.classList.add('cb-flip-live');
    var on = null;
    function paint() { cards.forEach(function (c, k) { c.classList.toggle('is-on', on === k); c.setAttribute('aria-pressed', on === k ? 'true' : 'false'); }); }
    cards.forEach(function (c, k) { c.addEventListener('click', function () { on = on === k ? null : k; paint(); }); });
    paint();
  }

  /* ================================================================================================
     5. SIMPLE VIEW: the old site's <Detail> blocks fold on a phone (lib/phonePlain.ts, lib/readingMode.ts)
     ================================================================================================ */
  function plainMode() {
    try {
      var v = localStorage.getItem('van.plain');
      if (v === null && window.innerWidth < 768 && window.matchMedia('(hover: none) and (pointer: coarse)').matches) { localStorage.setItem('van.plain', '1'); return true; }
      return v === '1';
    } catch (e) { return false; }
  }
  function fold(nodes, label, bare) {
    nodes = nodes.filter(Boolean);
    if (!nodes.length) return;
    var d = el('details', 'cb-fold' + (bare ? ' cb-fold--bare' : ''));
    var s = el('summary', 'k-card cp-panel cb-fold__sum', label);
    var body = el('div', 'cb-fold__body');
    nodes[0].parentNode.insertBefore(d, nodes[0]);
    nodes.forEach(function (n) { body.appendChild(n); });
    add(d, s, body);
  }
  function sectionByTitle(re) {
    return [].slice.call(document.querySelectorAll('section')).filter(function (s) { var h = s.querySelector('h2'); return h && re.test(h.textContent.trim()); })[0] || null;
  }
  function initFolds() {
    if (!plainMode()) return;
    var prog = document.getElementById('programme'), t = prog && prog.querySelector('.cp-plan');
    if (t && C.fold.table) { var box = t; while (box.parentNode !== prog) box = box.parentNode; fold([box], C.fold.table, true); }
    var water = document.getElementById('water');
    if (water) { var ws = water.closest('section'); fold([].slice.call(ws.children), 'Water use and irrigation for this crop', true); }
    if (slug === 'wheat') {
      fold([document.getElementById('walk'), document.getElementById('gdd')], 'The 5 stages in detail: growing degree days, days after sowing and calendar dates');
      fold([sectionByTitle(/^Nutrient deficiency symptoms in wheat/)], 'Nutrient deficiency symptoms and how to recognise them');
    }
    fold([sectionByTitle(/application methods named in the plan/)], 'What each application method means');
    if (C.fold.brands) fold([sectionByTitle(/^VAN’s .* brands$/)], C.fold.brands);
  }

  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('crop tool:', e); } }
  function start() { safe(initBalance); safe(initWater); safe(initForm); safe(initWalk); safe(initFlips); safe(initFolds); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
