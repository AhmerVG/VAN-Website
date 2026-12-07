/* Soil Atlas, 30 Nov 2026. The interactive parts of the published soil page (source/src/pages/Soil.tsx and
   components/soil/*.tsx), ported from React to plain JavaScript. The words, the figures and the rules are the
   published ones: every figure comes from the old site's own data and helpers (js/pages/soil-data.js).
   Each part renders to HTML text; the build (soilbuild.py) runs the same code to write the page's first state,
   so the page reads the same with and without JavaScript. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : globalThis;
  var X = W.VAN_SOILX;
  if (!X) return;
  var L = X('lib/soil'), SV = X('lib/soilSeverity'), DS = X('data/soil'), MED = X('data/soilMedians');
  var LENS = X('data/soilLens'), RD = X('data/soilReadings'), TH = X('data/soilTehsils'), UR = X('data/soilUrdu');
  var DP = X('data/districtSoil'), RG = X('data/regionalSoil'), CP = X('data/costPlans'), PC = X('lib/planCalc');
  var SA = X('lib/soilAdjustment'), GC = X('lib/gpsCard'), HORSE = X('data/vanHorse'), SITE = X('data/site'), DK = X('lib/districtKey');
  var GRID = L.GRID, SOIL = DS.SOIL, SOIL_GRID = DS.SOIL_GRID, ANALYTES = L.ANALYTES, DISTRICTS = L.DISTRICTS;
  var thousands = L.thousands, districtByKey = L.districtByKey, medianStats = L.medianStats;
  var SOIL_COPY = LENS.SOIL_COPY, SOIL_SOURCE = LENS.SOIL_SOURCE;
  var TEHSILS = TH.TEHSILS, CELL_TEHSIL = TH.CELL_TEHSIL, DISTRICT_UR = TH.DISTRICT_UR;
  var BAND_UR = UR.BAND_UR, phWord = UR.phWord, READING_UR = UR.READING_UR, KHATA_UR = UR.KHATA_UR, GPS_UR = UR.GPS_UR;
  var SOIL_BAND_COLOR = SV.SOIL_BAND_COLOR, SOIL_BAND_LABEL = SV.SOIL_BAND_LABEL, SOIL_BAND_ORDER = SV.SOIL_BAND_ORDER, bandOf = SV.bandOf;
  var wa = SITE.wa;
  var SSR = !!W.VAN_SOIL_SSR || typeof document === 'undefined';

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function at(s) { return esc(s).replace(/"/g, '&quot;'); }
  function noStop(t) { return typeof t === 'string' && /[^.]\.$/.test(t) ? t.slice(0, -1) : t; }
  function pad2(i) { return String(i).padStart(2, '0'); }
  /* The old app wrote its links as '#/path'; the static site turned them into real paths. The same table, for this page. */
  var ROUTES = { '/lab': 'lab/index.html', '/crops/wheat': 'crops/wheat.html', '/soil': 'soil.html', '/partner': 'partner/index.html',
    '/knowledge/why-pakistan-must-shift': 'knowledge/why-pakistan-must-shift.html', '/knowledge/soil-poverty-punjab-potash': 'knowledge/soil-poverty-punjab-potash.html' };
  function real(h) {
    if (!h || h.indexOf('#/') !== 0) return h;
    var rest = h.slice(1), anchor = '', q = '';
    var ai = rest.indexOf('#'); if (ai > -1) { anchor = rest.slice(ai); rest = rest.slice(0, ai); }
    var qi = rest.indexOf('?'); if (qi > -1) { q = rest.slice(qi); rest = rest.slice(0, qi); }
    var t = ROUTES[rest.replace(/\/$/, '')];
    return t ? t + q + anchor : h;
  }
  function inView(el, threshold, cb) {
    if (SSR || !el) return;
    if (typeof IntersectionObserver === 'undefined') { cb(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } }); },
      { threshold: threshold, rootMargin: '0px 0px -5% 0px' });
    io.observe(el);
  }
  function reduced() { return !SSR && !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function desktop() { return SSR ? true : W.innerWidth >= 1024; }
  /* Re-render a part in place, keeping the field the reader is typing in (its focus and caret). */
  function paint(el, html) {
    if (SSR) { el.innerHTML = html; return; }
    var a = document.activeElement, key = a && el.contains(a) && a.getAttribute('data-keep'), s0, s1, kept = {};
    if (key) { try { s0 = a.selectionStart; s1 = a.selectionEnd; } catch (e) { } }
    el.querySelectorAll('[data-keep]').forEach(function (n) { kept[n.getAttribute('data-keep')] = n; });
    el.innerHTML = html;
    // a field keeps its own element (so a key pressed in it still reaches the page), with the new attributes and value
    el.querySelectorAll('[data-keep]').forEach(function (nw) {
      var old = kept[nw.getAttribute('data-keep')]; if (!old || old.tagName !== nw.tagName) return;
      [].slice.call(old.attributes).forEach(function (x) { if (!nw.hasAttribute(x.name)) old.removeAttribute(x.name); });
      [].slice.call(nw.attributes).forEach(function (x) { old.setAttribute(x.name, x.value); });
      var v = nw.tagName === 'TEXTAREA' ? nw.textContent : nw.value;
      nw.replaceWith(old);
      if (old.tagName === 'TEXTAREA' && old.textContent !== v) old.textContent = v;
      if (old.value !== v) old.value = v;
    });
    if (key) {
      var b = el.querySelector('[data-keep="' + key + '"]');
      if (b && document.activeElement !== b) { b.focus({ preventScroll: true }); try { if (s0 != null) b.setSelectionRange(s0, s1); } catch (e) { } }
    }
  }
  function fitWidth(el, designW, minW) {
    if (SSR || !el) return designW;
    var cw = el.getBoundingClientRect().width;
    return cw > 0 ? Math.round(Math.max(minW, Math.min(designW, cw))) : designW;
  }
  function raf(f) { return SSR ? 0 : requestAnimationFrame(f); }

  /* ---------- the page's shared state (Soil.tsx) ---------- */
  var MAPPABLE = ['ph', 'om', 'p', 'k', 'zn', 'caco3', 'b', 'ec'];
  var PG = { sel: null, lens: null, param: 'p', rel: null, district: null, from: null, tehsil: null };
  function mapAnalyte() { return MAPPABLE.indexOf(PG.param) > -1 ? PG.param : undefined; }
  var parts = {};
  function setSel(k) {
    if (PG.sel === k) return;
    PG.sel = k;
    if (parts.map) parts.map.redraw();
    render('side'); render('vitals'); render('matrix'); render('dist', true); render('myground');
  }
  function setParam(k) {
    if (PG.param === k) return;
    PG.param = k;
    if (parts.map) parts.map.drive(mapAnalyte());
    render('mapnote'); render('side'); render('vitals'); render('matrix');
  }
  function render(name, remount) { var p = parts[name]; if (p) p.render(remount); }

  /* ================= SoilMap (components/soil/SoilMap.tsx) ================= */
  var CYCLE_MS = 2500, TRANS_MS = 700, REVEAL_MS = 1900;
  var NUTRIENT_KEYS = ['p', 'k', 'zn', 'b'];
  function SoilMap(el, opts) {
    var self = this;
    this.el = el; this.initial = opts.initial; this.maxHeight = opts.maxHeight; this.urduLabels = opts.urduLabels;
    this.analyte = opts.initial; this.labels = true; this.rm = reduced(); this.playing = !this.rm; this.cycle = null; this.done = false;
    this.tip = null; this.size = { w: 0, h: 0, ch: 0 }; this.timer = 0; this.inView = false; this.desktop = desktop();
    var n = GRID.cells.length;
    this.disp = new Float32Array(n * 3); this.target = new Float32Array(n * 3); this.from = new Float32Array(n * 3); this.nullMask = new Uint8Array(n);
    this.transStart = null; this.revealStart = null; this.revealDone = false; this.rafId = 0;
    this.fillTarget(this.analyte, this.target); this.disp.set(this.target);
    if (SSR) return;
    this.paintAll();
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return;
      var a = b.getAttribute('data-m');
      if (a === 'pick') self.pick(b.getAttribute('data-k'));
      else if (a === 'play') self.togglePlay();
      else if (a === 'labels') { self.labels = !self.labels; self.paintControls(); self.kick(); }
    });
    W.addEventListener('resize', function () { var d = desktop(); if (d !== self.desktop) { self.desktop = d; self.paintControls(); } self.measure(); });
    inView(el.querySelector('.soil-map'), 0.25, function () { self.inView = true; self.onInView(); });
  }
  SoilMap.prototype.fillTarget = function (a, into) {
    for (var i = 0; i < GRID.cells.length; i++) {
      var c = GRID.cells[i], rgb = L.colourFor(a, c[a]);
      if (!rgb) { this.nullMask[i] = 1; into[i * 3] = 236; into[i * 3 + 1] = 238; into[i * 3 + 2] = 240; continue; }
      this.nullMask[i] = 0; into[i * 3] = rgb[0]; into[i * 3 + 1] = rgb[1]; into[i * 3 + 2] = rgb[2];
    }
  };
  SoilMap.prototype.cycling = function () { return this.playing && this.cycle !== null && !this.done; };
  SoilMap.prototype.controlsHtml = function () {
    var self = this, an = this.analyte, cyc = this.cycling();
    function chip(a) { return '<button type="button" role="tab" aria-selected="' + (an === a.key) + '" class="sa-chip' + (an === a.key ? ' soil on' : '') + '" data-m="pick" data-k="' + a.key + '" title="' + at(a.label) + '">' + esc(a.short) + '</button>'; }
    return '<div class="sa-mapctl"><div class="sa-chiprow" role="tablist" aria-label="Analyte">'
      + '<span class="sa-chipgrp"><span class="sa-glabel">Nutrients</span>' + ANALYTES.filter(function (a) { return NUTRIENT_KEYS.indexOf(a.key) > -1; }).map(chip).join('') + '</span>'
      + '<span class="sa-chipgrp"><span class="sa-glabel">Soil properties</span>' + ANALYTES.filter(function (a) { return NUTRIENT_KEYS.indexOf(a.key) < 0; }).map(chip).join('') + '</span></div>'
      + '<div class="sa-playrow"><button type="button" class="btn btn--small' + (cyc ? '' : ' btn--amber') + '" data-m="play" aria-pressed="' + cyc + '">' + (cyc ? '❚❚ Pause' : self.done ? '▶ Play the cycle again' : '▶ Play') + '</button>'
      + '<span class="k-cap sa-hint">▸ Choose a soil test · hover · tap for a district</span>'
      + (this.desktop ? '<button type="button" class="sa-chip sa-push' + (this.labels ? ' on' : '') + '" data-m="labels" aria-pressed="' + this.labels + '">Labels ' + (this.labels ? 'on' : 'off') + '</button>' : '')
      + '</div></div>';
  };
  /* L1 editor 30 Nov 2026 (S11): the units written out in the map key. */
  var UNIT_LONG = { ppm: 'ppm (parts per million)', 'dS/m': 'dS/m (decisiemens per metre)' };
  SoilMap.prototype.footHtml = function () {
    var an = this.analyte, A = L.analyteByKey(an), mid = (A.lo + A.hi) / 2, cyc = this.cycling();
    return '<div class="sa-mapfoot"><div class="sa-maplabel"><div class="sa-b">' + esc(A.label) + (A.unit ? ' · ' + esc(UNIT_LONG[A.unit] || A.unit) : '') + ' <span class="k-cap">· ' + esc(A.note) + '.</span></div>'
      + (cyc ? '<div class="k-cap">cycling · ' + Math.min((this.cycle || 0) + 1, ANALYTES.length) + ' of ' + ANALYTES.length + '</div>' : '') + '</div>'
      + '<div class="sa-legend"><span class="k-fig">' + A.lo.toFixed(A.dec) + '</span><div class="sa-bar" style="background:' + at(L.rampCss(an)) + '"></div><span class="k-fig">' + A.hi.toFixed(A.dec) + (A.unit ? ' ' + esc(A.unit) : '') + '</span></div>'
      + '<div class="sa-legend sa-legend--mid"><span></span><span class="k-fig">' + mid.toFixed(A.dec) + '</span><span></span></div>'
      + '<p class="k-cap">' + esc(SOIL_COPY.mapLead) + ' ' + (an === 'zn' ? 'Hatched squares have no zinc result (Jhelum). ' : '') + 'There are ' + thousands(GRID.cells.length) + ' squares.</p>'
      + '<p class="k-cap"><b>Soil tests without a map. </b>The map has 8 soil tests. Sulfur has no map because the survey did not test it. The list of soil tests below shows the survey’s other tests.</p>'
      + '<p class="k-src"><b>Source ·</b> ' + esc(SOIL_SOURCE.short) + '. <a href="' + real('#/soil#caveats') + '">Read the method and limitations before quoting these figures ›</a></p></div>';
  };
  SoilMap.prototype.tipHtml = function () {
    var t = this.tip; if (!t) return '';
    var A = L.analyteByKey(this.analyte), host = this.el.querySelector('.soil-map');
    var left = t.x + (this.size.w && host ? (host.clientWidth - this.size.w) / 2 : 0);
    return '<div class="soil-tip" style="left:' + left + 'px;top:' + t.y + 'px"><b>' + esc(L.districtName(t.cell.dist)) + '</b> <span class="urdu">' + esc(DISTRICT_UR[t.cell.dist] || '') + '</span> · ' + thousands(t.cell.n) + ' samples<br>'
      + esc(A.label) + ': median ' + esc(L.fmtVal(this.analyte, t.cell[this.analyte])) + ' · mean ' + esc(L.fmtVal(this.analyte, t.cell.mean[this.analyte])) + '</div>';
  };
  SoilMap.prototype.html = function () {
    var A = L.analyteByKey(this.analyte);
    return '<div data-part="ctl">' + this.controlsHtml() + '</div>'
      + '<div class="soil-map" style="min-height:' + (this.size.h || 200) + 'px"><div class="sa-center"><canvas role="img" aria-label="' + at('Map of Punjab soil samples coloured by ' + A.label) + '"></canvas></div><div data-part="tip">' + this.tipHtml() + '</div></div>'
      + '<div data-part="foot">' + this.footHtml() + '</div>';
  };
  SoilMap.prototype.paintAll = function () {
    var self = this;
    this.el.innerHTML = this.html();
    this.cv = this.el.querySelector('canvas');
    this.cv.style.cursor = 'pointer';
    function cellAt(e) {
      var r = self.cv.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
      var gx = Math.floor(cx / (self.size.ch * GRID.xScale)) + GRID.minX, gy = GRID.maxY - Math.floor(cy / self.size.ch);
      return { cell: GRID.byKey.get(gx + ',' + gy) || null, cx: cx, cy: cy };
    }
    this.cv.addEventListener('mousemove', function (e) { var o = cellAt(e); self.setTip(o.cell ? { x: o.cx, y: o.cy, cell: o.cell } : null); });
    this.cv.addEventListener('mouseleave', function () { self.setTip(null); });
    this.cv.addEventListener('click', function (e) { var o = cellAt(e); if (o.cell) { self.setTip({ x: o.cx, y: o.cy, cell: o.cell }); setSel(o.cell.dist); } });
    this.measure();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(function () { self.measure(); }).observe(this.el.querySelector('.soil-map'));
  };
  SoilMap.prototype.paintControls = function () { this.el.querySelector('[data-part="ctl"]').innerHTML = this.controlsHtml(); this.el.querySelector('[data-part="foot"]').innerHTML = this.footHtml(); };
  SoilMap.prototype.setTip = function (t) { this.tip = t; this.el.querySelector('[data-part="tip"]').innerHTML = this.tipHtml(); };
  SoilMap.prototype.measure = function () {
    var host = this.el.querySelector('.soil-map'); if (!host) return;
    var w = host.clientWidth;
    var ch = Math.max(2, Math.min(w / (GRID.cols * GRID.xScale), this.maxHeight / GRID.rows));
    var s = { w: Math.round(GRID.cols * GRID.xScale * ch), h: Math.round(GRID.rows * ch), ch: ch };
    if (s.w === this.size.w && s.h === this.size.h && s.ch === this.size.ch) return;
    this.size = s;
    host.style.minHeight = (s.h || 200) + 'px';
    this.cv.style.width = (s.w || 0) + 'px'; this.cv.style.height = (s.h || 0) + 'px';
    this.kick();
  };
  SoilMap.prototype.kick = function () { var self = this; cancelAnimationFrame(this.rafId); this.rafId = requestAnimationFrame(function (now) { self.draw(now); }); };
  SoilMap.prototype.draw = function (now) {
    var self = this, cv = this.cv, size = this.size;
    if (!cv || !size.w) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var dpr = W.devicePixelRatio || 1;
    if (cv.width !== Math.round(size.w * dpr)) { cv.width = Math.round(size.w * dpr); cv.height = Math.round(size.h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);
    var f = PG.sel, lb = this.labels, dk = this.desktop, ul = this.urduLabels;
    var ch = size.ch, cw = ch * GRID.xScale, n = GRID.cells.length;
    var t = 1;
    if (this.transStart != null) { t = Math.min(1, (now - this.transStart) / TRANS_MS); if (t >= 1) this.transStart = null; }
    var te = 1 - Math.pow(1 - t, 3);
    var rv = 1;
    if (this.revealStart != null) { rv = Math.min(1, (now - this.revealStart) / REVEAL_MS); if (rv >= 1) { this.revealStart = null; this.revealDone = true; } }
    else if (!this.revealDone) rv = 0;
    var d = this.disp, tg = this.target, fr = this.from;
    for (var i = 0; i < n; i++) {
      var c = GRID.cells[i];
      if (t < 1) { d[i * 3] = fr[i * 3] + (tg[i * 3] - fr[i * 3]) * te; d[i * 3 + 1] = fr[i * 3 + 1] + (tg[i * 3 + 1] - fr[i * 3 + 1]) * te; d[i * 3 + 2] = fr[i * 3 + 2] + (tg[i * 3 + 2] - fr[i * 3 + 2]) * te; }
      else { d[i * 3] = tg[i * 3]; d[i * 3 + 1] = tg[i * 3 + 1]; d[i * 3 + 2] = tg[i * 3 + 2]; }
      var px = (c.x - GRID.minX) * cw, py = (GRID.maxY - c.y) * ch;
      var a = 1;
      if (rv < 1) { var rowFrac = (GRID.maxY - c.y) / GRID.rows; a = Math.max(0, Math.min(1, (rv * 1.3 - rowFrac) * 4)); }
      if (f && c.dist !== f) a *= 0.18;
      if (a <= 0) continue;
      ctx.fillStyle = 'rgba(' + (d[i * 3] | 0) + ',' + (d[i * 3 + 1] | 0) + ',' + (d[i * 3 + 2] | 0) + ',' + a + ')';
      ctx.fillRect(px, py, cw + 0.6, ch + 0.6);
      if (this.nullMask[i]) { ctx.fillStyle = 'rgba(23,26,22,' + (0.18 * a) + ')'; ctx.fillRect(px, py, cw + 0.6, ch * 0.5); }
    }
    if (rv >= 1) {
      ctx.textAlign = 'center';
      Object.keys(SOIL_GRID.centroids).forEach(function (key) {
        var ll = SOIL_GRID.centroids[key], lon = ll[0], lat = ll[1];
        var px = (lon / GRID.deg - GRID.minX) * cw + cw / 2, py = (GRID.maxY - lat / GRID.deg) * ch + ch / 2;
        var on = f === key;
        ctx.beginPath(); ctx.arc(px, py, on ? 5 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = on ? '#C88A2E' : '#fff'; ctx.fill();
        ctx.lineWidth = on ? 2 : 1.2; ctx.strokeStyle = '#171A16'; ctx.stroke();
        if (lb && dk) {
          var name = ul ? (DISTRICT_UR[key] || L.districtName(key)) : L.districtName(key);
          ctx.font = ul ? ((on ? 700 : 500) + ' ' + (on ? 14 : 12) + 'px "Noto Nastaliq Urdu", serif') : ((on ? 700 : 600) + ' ' + (on ? 12 : 10.5) + 'px "Public Sans", system-ui, sans-serif');
          ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineJoin = 'round';
          ctx.strokeText(name, px, py - 7);
          ctx.fillStyle = '#171A16'; ctx.fillText(name, px, py - 7);
        }
      });
    }
    if (t < 1 || rv < 1) this.rafId = requestAnimationFrame(function (nw) { self.draw(nw); });
  };
  /* the analyte switch: from the chips, the cycle, or the page (tiles and table) */
  SoilMap.prototype.setAnalyteRaw = function (k) {
    if (k === this.analyte) return;
    this.analyte = k;
    this.from.set(this.disp);
    this.fillTarget(k, this.target);
    this.transStart = this.rm ? null : performance.now();
    if (this.rm) this.disp.set(this.target);
    this.cv.setAttribute('aria-label', 'Map of Punjab soil samples coloured by ' + L.analyteByKey(k).label);
    if (this.tip) this.setTip(this.tip);
    this.kick();
  };
  SoilMap.prototype.setAnalyte = function (k) { this.setAnalyteRaw(k); setParam(k); };
  SoilMap.prototype.drive = function (driven) {
    if (driven && driven !== this.analyte) { this.setAnalyteRaw(driven); this.done = true; this.cycle = null; this.playing = false; this.step(); }
  };
  SoilMap.prototype.redraw = function () { this.kick(); };
  SoilMap.prototype.pick = function (k) { this.setAnalyte(k); this.done = true; this.cycle = null; this.playing = false; this.step(); };
  SoilMap.prototype.togglePlay = function () {
    if (this.playing && this.cycle !== null) { this.playing = false; this.step(); return; }
    this.done = false; var an = this.analyte; this.cycle = ANALYTES.findIndex(function (a) { return a.key === an; }); this.playing = true; this.step();
  };
  SoilMap.prototype.onInView = function () {
    if (!this.revealDone && this.revealStart == null) {
      if (this.rm) { this.revealDone = true; this.kick(); }
      else { this.revealStart = performance.now(); this.kick(); }
    }
    this.step();
  };
  /* The autoplay cycle (once through the soil tests, then rest on the one the page opened on): the effect of SoilMap.tsx. */
  SoilMap.prototype.step = function () {
    var self = this;
    clearTimeout(this.timer);
    this.paintControls();
    if (this.rm || !this.inView || this.done || !this.playing) return;
    if (this.cycle === null) { this.timer = setTimeout(function () { self.cycle = 1; self.step(); }, REVEAL_MS + 900); return; }
    if (this.cycle >= ANALYTES.length) { this.setAnalyte(this.initial); this.done = true; this.cycle = null; this.paintControls(); return; }
    this.setAnalyte(ANALYTES[this.cycle].key);
    this.paintControls();
    this.timer = setTimeout(function () { self.cycle = (self.cycle || 0) + 1; self.step(); }, CYCLE_MS);
  };

  /* the note under the map when the page's soil test has no map layer */
  function mapNoteHtml() { return mapAnalyte() ? '' : '<p class="k-cap sa-rust">Iron, copper and manganese were tested in every district but have no map layer. Their results are in the district table below.</p>'; }

  /* ================= SoilReadingPanel + the focus bar ================= */
  function fmtValP(a, v) { return L.fmtVal(a, v).replace(' %', '%'); }
  function readingPanelHtml(analyte, district) {
    var r = RD.SOIL_READINGS.find(function (x) { return x.key === analyte; }) || RD.SOIL_READINGS[0];
    var A = L.analyteByKey(r.key), P = SOIL.province, pm = medianStats(P, null);
    var medP = fmtValP(r.key, pm[r.key] == null ? null : pm[r.key]);
    var share = r.share ? P[r.share.field] : null;
    var headline = r.share && share != null ? share.toFixed(1) + '% ' + r.share.words + '.' : r.medianHeadline ? r.medianHeadline(medP) : '';
    var d = districtByKey(district);
    var dm = d ? (medianStats(d.summary, d.key)[r.key] == null ? null : medianStats(d.summary, d.key)[r.key]) : null;
    var dShare = d && r.share ? d.summary[r.share.field] : null;
    var h = '<div class="k-card sa-reading" aria-live="polite"><span class="k-eyebrow">About this soil test · <span' + (/[a-z]H\b|pH/.test(r.name) ? ' class="sa-nocase"' : '') + '>' + esc(r.name) + '</span></span>'
      + '<h3>' + esc(noStop(headline)) + '</h3><dl class="rd-list">'
      + '<dt>Colour scale and median</dt><dd>' + esc(A.note.charAt(0).toUpperCase() + A.note.slice(1)) + '.' + (r.noMedianLine ? '' : ' The median was ' + esc(medP) + '. Half of Punjab’s samples were below this value.') + (r.extra ? ' ' + esc(r.extra) : '') + '</dd>'
      + '<dt>Why it matters for the crop</dt><dd>' + esc(r.crop) + '</dd>'
      + '<dt>' + esc(r.groundLabel) + '</dt><dd>' + esc(r.ground) + '</dd>';
    if (d) h += '<dt>In ' + esc(d.name) + '</dt><dd>Median ' + esc(fmtValP(r.key, dm)) + (dShare != null && r.share ? '; ' + dShare.toFixed(1) + '% ' + esc(r.share.words) : '') + '. Punjab: ' + esc(medP) + (share != null && r.share ? ', ' + share.toFixed(1) + '%' : '') + '.</dd>';
    return h + '</dl></div>';
  }
  function sideHtml() {
    var h = readingPanelHtml(mapAnalyte() || 'p', PG.sel);
    if (PG.sel) h += '<div class="k-card sa-focus"><span class="sa-b">In focus: ' + esc(districtByKey(PG.sel).name) + '</span><a class="btn btn--small btn--ghost sa-push" href="#soil-districts">Its distribution ↓</a><button type="button" class="btn btn--small btn--ghost" data-a="showall">Show all</button></div>';
    return h;
  }

  /* ================= SoilVitals ================= */
  var BAND_TEXT = { critical: '#9E2233', weak: '#7E3E20', average: '#6E5208', moderate: '#2F6B2D', healthy: '#2A5E33' };
  var TILES = [
    { key: 'ph', title: 'pH', shareField: 'ph_gt75', shareLabel: 'above pH 7.5' },
    { key: 'om', title: 'Organic matter', shareField: 'om_lt086', shareLabel: 'below 0.86%', line: '0.86%, which Punjab’s working thresholds rate as low' },
    { key: 'p', title: 'Phosphorus', shareField: 'p_lt15', shareLabel: 'below adequate, 15 ppm', line: '15 ppm, the lowest level that Punjab’s working thresholds rate as adequate' },
    { key: 'k', title: 'Potassium', shareField: 'k_lt180', shareLabel: 'below 180 ppm', line: '180 ppm, the lowest level that Punjab’s soil laboratories rate as adequate' },
    { key: 'zn', title: 'Zinc', shareField: 'zn_lt10', shareLabel: 'below 1.0 ppm', line: '1.0 ppm, Punjab’s working threshold for zinc', why: 'On VAN’s scale, the Moderate band for zinc runs from 0.8 ppm up to 1.0 ppm.' },
    { key: 'sulfur', title: 'Sulfur', shareLabel: 'samples tested for sulfur' }];
  function unitOf(c) { return c.unit === '%' ? '%' : c.unit ? ' ' + c.unit : ''; }
  function vitalsHtml() {
    var d = districtByKey(PG.sel), s = d ? d.summary : SOIL.province, sm = medianStats(s, d ? d.key : null), P = SOIL.province;
    var where = d ? d.name : 'Punjab, all 36 districts';
    var h = '<div class="sa-vhead"><span class="k-cap">Showing <b>' + esc(where) + '</b> · <span class="k-fig">' + thousands(s.n) + '</span> samples</span><span class="k-cap">▸ tap a soil test to show it on the map</span></div><div class="sa-vgrid">';
    TILES.forEach(function (t) {
      if (t.key === 'sulfur') {
        h += '<div class="vt vt--none"><span class="vt-h">' + t.title + '</span><span class="vt-n k-fig">0</span><span class="vt-s">' + t.shareLabel + '</span><span class="vt-b vt-b--none">not tested</span></div>';
        return;
      }
      var k = t.key, c = SV.colByKey(k), mean = SV.readVal(s, k), median = SV.readVal(sm, k), band = bandOf(k, median);
      var share = t.shareField ? s[t.shareField] : null, pShare = t.shareField ? P[t.shareField] : null, on = PG.param === k;
      var meanHidesIt = share != null && share >= 50 && (band === 'healthy' || band === 'moderate');
      h += '<button type="button" data-a="param" data-k="' + k + '" aria-pressed="' + on + '" class="vt' + (on ? ' on' : '') + '"' + (band ? ' style="border-top:4px solid ' + SOIL_BAND_COLOR[band] + '"' : '') + ' title="' + at(c.label + ' · press to draw the map on it') + '">'
        + '<span class="vt-h' + (k === 'ph' ? ' sa-nocase' : '') + '">' + esc(t.title) + '</span>'
        + '<span class="vt-n k-fig">' + (share == null ? 'n.d.' : share.toFixed(1) + '%') + '</span>'
        + '<span class="vt-s">' + esc(t.shareLabel) + '</span>'
        + '<span class="vt-m k-fig">median ' + SV.fmt(k, median) + unitOf(c) + ' · mean ' + SV.fmt(k, mean) + unitOf(c) + (d && pShare != null ? '<span class="vt-p"> · Punjab ' + pShare.toFixed(1) + '%</span>' : '') + '</span>'
        + (band ? '<span class="vt-b" style="background:' + SOIL_BAND_COLOR[band] + '22;color:' + BAND_TEXT[band] + ';border:1px solid ' + SOIL_BAND_COLOR[band] + '">VAN band ' + (SOIL_BAND_ORDER.indexOf(band) + 1) + ' of 5: ' + SOIL_BAND_LABEL[band] + '</span>' : '')
        + (meanHidesIt && t.line ? '<span class="vt-w">The median, ' + SV.fmt(k, median) + unitOf(c) + ', is in the ' + SOIL_BAND_LABEL[band] + ' band of VAN’s 5-band soil-test scale but below ' + esc(t.line) + '. ' + esc(t.why || 'The 2 scales draw their lines at different levels.') + '</span>' : '')
        + '</button>';
    });
    h += '</div><p class="k-cap sa-wide">The large percentage is the share of samples below Punjab’s working threshold for that soil test. For pH, it is the share above pH 7.5. For phosphorus, the tile uses the adequate level of 15 ppm. The share below the low level of 7 ppm is ' + (s.p_lt7 == null ? 'not determined' : s.p_lt7.toFixed(1) + '%') + '. Punjab’s working thresholds are the cut-offs this Atlas uses to rate a soil test result. For organic matter, phosphorus and potassium, they are the classes that Punjab’s soil laboratories use. For zinc and boron, they are levels that soil studies in Pakistan use to mark a likely shortage. The band underneath is the band in which the' + (d ? ' district' : ' province') + ' median falls on VAN’s 5-band soil-test scale, the scale used on a VAN soil report. The mean is shown beside the median. A few samples with very high values raise the mean. The percentage and the band can disagree for 2 reasons. First, the percentage counts individual samples, while the band describes only the median. Second, VAN’s bands are not Punjab’s working thresholds.</p>';
    return h;
  }

  /* ================= SoilLenses ================= */
  var LENSES = [
    { key: 'condition', label: 'How widespread each soil problem is', blurb: 'This way of reading the page shows how widespread each soil problem is across Punjab’s 770,160 samples.', beats: [
      { to: '#soil-map', title: 'See the whole province, 1 soil test at a time', why: 'Switch the soil test and the same squares change colour. On pH, almost no square is green.' },
      { to: '#soil-districts', title: 'See which districts are worst and which are better', why: 'Sort the 36 districts by any soil test. The differences between districts are wider than the provincial median suggests.' },
      { to: '#soil-relations', title: 'See how the soil test results relate to each other', why: 'In the survey, calcium carbonate rises steadily with pH. One widely assumed relationship, between phosphorus and pH, does not appear in the data.' },
      { to: '#soil-analytes', title: 'See what was never measured', why: 'The survey ran 13 soil tests in every district, and sulfur was not one of them.' },
      { to: '#soil-built', title: 'See what this soil does to fertiliser', why: 'Above pH 8, part of the nitrogen from urea on the soil surface is lost to the air as ammonia. Calcareous soil binds phosphate, and the same alkalinity makes zinc unavailable.' }],
      close: 'Punjab has most of Pakistan’s cropped area. Pakistan applies more nutrient per acre every year, and less of it reaches the crop. The national page sets out this argument, with every source named.' },
    { key: 'ground', label: 'Find my own area', blurb: 'See your district and the smaller areas inside it, because a district median may not describe your own field.', beats: [
      { to: '#soil-districts', title: 'Start with your district', why: 'Pick it once, and every section below shows that district instead of the whole province.' },
      { to: '#soil-myground', title: 'Then look inside the district', why: 'The soil varies within a district. Its own grid cells can differ by a full point of pH, and by more than that on zinc.' },
      { to: '#soil-map', title: 'See it on the map', why: 'Find your area on the map and read its colour for each soil test.' },
      { to: '#soil-built', title: 'What your soil does to the fertiliser you buy', why: 'How your soil affects urea, phosphate and zinc before the roots can take them up.' }],
      close: 'A district median is only a starting point for your field. If you have a soil report, the crop pages will build your plan from it. If you do not, VAN Lab will test your soil.' },
    { key: 'gap', label: 'Where is a product needed?', blurb: 'For a region, see its soil conditions, the VAN products made for those conditions, and the conditions that no product addresses yet.', beats: [
      { to: '#soil-districts', title: 'Pick a region and read its condition', why: 'Sort by the soil test you are formulating for, and the districts are ranked by need.' },
      { to: '#soil-relations', title: 'Understand the cause in that region', why: 'A shortage caused by carbonate fixation needs a different product from one caused by low organic matter.' },
      { to: '#soil-analytes', title: 'See what was never measured', why: 'Sulfur was never on the testing schedule, so no survey result shows it as short and it cannot enter a plan based on the survey.' },
      { to: '#soil-built', title: 'What VAN already makes for each condition', why: 'Both tiers: VAN’s branded range, and the unbranded formulations available for white labelling or joint development.' }],
      close: 'Where a soil condition is confirmed and no product on either tier is made for it, there is a case for developing one.' }];
  function lensesHtml() {
    var v = PG.lens, active = LENSES.find(function (l) { return l.key === v; }) || null;
    var h = '<div class="sa-lenses">';
    LENSES.forEach(function (l, i) {
      var on = v === l.key;
      h += '<button type="button" data-a="lens" data-k="' + l.key + '" aria-pressed="' + on + '" class="k-card sa-lens' + (on ? ' on' : '') + '">'
        + '<span class="k-eyebrow"><span class="k-n">' + pad2(i + 1) + '</span>' + (on ? 'Reading the page this way' : 'Read the page this way') + '</span>'
        + '<span class="sa-lens-t">' + esc(l.label) + '</span>'
        + (l.key === 'ground' ? '<span class="urdu sa-lens-ur">' + esc(KHATA_UR.lens02) + '</span>' : '')
        + '<span class="k-cap">' + esc(l.blurb) + '</span></button>';
    });
    h += '</div>';
    if (active) {
      h += '<div class="k-card sa-route"><div class="sa-row"><span class="k-eyebrow">Suggested order of sections</span><button type="button" class="btn btn--small btn--ghost" data-a="lensclose">Close this guide</button></div><ol class="sa-beats">';
      active.beats.forEach(function (b, i) { h += '<li><a href="' + b.to + '"><span class="sa-beatn k-fig">' + (i + 1) + '</span><span><b>' + esc(b.title) + '</b><span class="k-cap sa-block">' + esc(b.why) + '</span></span></a></li>'; });
      h += '</ol><p class="k-small">' + esc(active.close) + '</p>';
      if (active.key === 'condition') h += '<a class="btn btn--small" href="' + real('#/knowledge/why-pakistan-must-shift') + '">Why Pakistan must shift from more nitrogen to balanced nutrition →</a>';
      if (active.key === 'ground') h += '<a class="btn btn--small" href="' + real('#/lab') + '">Have your own field tested →</a>';
      if (active.key === 'gap') h += '<a class="btn btn--small" href="' + real('#/partner') + '">Develop a product with VAN →</a>';
      h += '</div>';
    }
    h += '<p class="k-cap sa-wide"><b>These figures cover Punjab only.</b> All ' + esc(LENS.SOIL_HEADLINE.samples) + ' samples come from the province’s own 36 district workbooks. Sindh, Khyber Pakhtunkhwa and Balochistan have not been surveyed in this detail. Punjab has most of Pakistan’s cropped area. Its figures are therefore relevant to Pakistan as a whole, but they are not national figures.</p>';
    return h;
  }

  /* ================= SoilMatrix ================= */
  var MX = { q: '', sort: { key: 'worst', dir: -1 }, extra: false, tip: '', tipStyle: 'display:none' };
  function mxRows() {
    var t = MX.q.trim().toLowerCase(), u = MX.q.trim(), sort = MX.sort;
    var list = DISTRICTS.filter(function (d) { return !t || d.name.toLowerCase().includes(t) || (DISTRICT_UR[d.key] || '').includes(u); });
    return list.slice().sort(function (a, b) {
      if (sort.key === 'name') return a.name.localeCompare(b.name) * sort.dir;
      var ma = medianStats(a.summary, a.key), mb = medianStats(b.summary, b.key);
      if (sort.key === 'worst') return (SV.urgencyScore(ma, a.key) - SV.urgencyScore(mb, b.key)) * sort.dir;
      if (sort.key === 'n') return (a.summary.n - b.summary.n) * sort.dir;
      var va = SV.readVal(ma, sort.key), vb = SV.readVal(mb, sort.key);
      if (va == null) return 1;
      if (vb == null) return -1;
      return (va - vb) * sort.dir;
    });
  }
  function mxArrow(k) { return MX.sort.key === k ? (MX.sort.dir === -1 ? ' ↓' : ' ↑') : ''; }
  function mxCols() { return SV.SOIL_COLS.filter(function (c) { return MX.extra || !c.extra; }); }
  function mxTipLines(name, s, k, c) {
    var sm = medianStats(s, k), v = SV.readVal(sm, c.key), mv = SV.readVal(s, c.key), nc = SV.flaggedOnAtlas(k, c.key);
    var b = nc ? undefined : bandOf(c.key, v), u = c.unit ? (c.unit === '%' ? '%' : ' ' + c.unit) : '';
    var pull = v == null || mv == null || Math.abs(mv - v) < Math.pow(10, -c.dec) / 2 ? 'about the same as the median'
      : mv > v ? 'the simple average, pulled up by a few very high samples' : 'the simple average, pulled down by a few very low samples';
    var lines = [['mx-tip-h', name + ' · ' + c.label],
      ['mx-tip-l', v == null ? 'Not determined in this survey.' : SV.fmt(c.key, v) + u + ' (large) = median, the typical field.' + (nc ? ' No colour band: probably a different laboratory method.' : b ? ' Sets the colour: ' + SOIL_BAND_LABEL[b] + '.' : ' No band on VAN’s scale.')]];
    if (v != null) lines.push(['mx-tip-l', SV.fmt(c.key, mv) + u + ' (small) = mean, ' + pull + '.']);
    return lines;
  }
  function mxRow(name, s, k, bold, cols) {
    var on = PG.sel === k, sm = medianStats(s, k), kk = k == null ? '' : k;
    var h = '<tr class="mx-row' + (on ? ' sel' : '') + '"><th scope="row" class="mx-name' + (bold ? ' sa-b' : '') + '"><button type="button" data-a="mxname" data-k="' + at(kk) + '" aria-pressed="' + on + '">' + esc(name) + '</button><span class="k-cap k-fig">' + thousands(s.n) + '</span></th>';
    cols.forEach(function (c) {
      var v = SV.readVal(sm, c.key), mv = SV.readVal(s, c.key), nc = SV.flaggedOnAtlas(k, c.key), b = nc ? undefined : bandOf(c.key, v), hot = PG.param === c.key;
      var lines = mxTipLines(name, s, k, c), tint = nc ? undefined : SV.bandTint(b);
      h += '<td class="mx-cell' + (hot ? ' hot' : '') + (nc ? ' mx-nc' : '') + '"' + (tint ? ' style="background:' + tint + '"' : '') + '><button type="button" data-a="mxcell" data-k="' + at(kk) + '" data-c="' + c.key + '" data-n="' + at(name) + '" aria-label="' + at(lines.map(function (l) { return l[1]; }).join(' ')) + '">'
        + '<span class="k-fig">' + SV.fmt(c.key, v) + (nc ? '*' : '') + '</span><span class="k-fig mx-mean">' + SV.fmt(c.key, mv) + '</span></button></td>';
    });
    return h + '</tr>';
  }
  function matrixHtml() {
    var cols = mxCols(), rows = mxRows(), sk = MX.sort.key;
    var h = '<div class="sa-mxbar"><input class="sa-input" data-keep="mxq" data-a="mxq" style="max-width:220px" placeholder="My district… · ضلع" value="' + at(MX.q) + '" aria-label="Find a district">'
      + '<button type="button" class="sa-chip' + (sk === 'worst' ? ' on' : '') + '" data-a="mxsort" data-k="worst" aria-pressed="' + (sk === 'worst') + '">Worst overall' + mxArrow('worst') + '</button>'
      + '<button type="button" class="sa-chip' + (sk === 'name' ? ' on' : '') + '" data-a="mxsort" data-k="name" aria-pressed="' + (sk === 'name') + '">A–Z' + mxArrow('name') + '</button>'
      + '<button type="button" class="sa-chip' + (sk === 'n' ? ' on' : '') + '" data-a="mxsort" data-k="n" aria-pressed="' + (sk === 'n') + '">Samples' + mxArrow('n') + '</button>'
      + '<button type="button" class="sa-chip' + (MX.extra ? ' on' : '') + '" data-a="mxextra" aria-pressed="' + MX.extra + '">' + (MX.extra ? 'Fewer columns' : 'Add Cu · Mn · CaCO₃') + '</button>'
      + (PG.sel ? '<button type="button" class="btn btn--small btn--ghost sa-push" data-a="showall">Show all 36</button>' : '') + '</div>'
      + '<div class="mx-tip" role="tooltip" style="' + MX.tipStyle + '">' + MX.tip + '</div>'
      + '<div class="mx-wrap k-tablewrap"><table class="mx-tbl"><thead><tr><th class="mx-name mx-head"><button type="button" data-a="mxsort" data-k="name">District' + mxArrow('name') + '</button></th>';
    cols.forEach(function (c) {
      h += '<th class="mx-head' + (PG.param === c.key ? ' hot' : '') + '" title="' + at(c.label + (c.unit ? ' (' + c.unit + ')' : '') + ' · sort, and read the map on it') + '"><button type="button" data-a="mxsort" data-k="' + c.key + '"><span class="s">' + esc(c.short) + mxArrow(c.key) + '</span><span class="u">' + (c.unit ? esc(c.unit) : '&nbsp;') + '</span></button></th>';
    });
    h += '</tr></thead><tbody>' + mxRow('Punjab · all 36', SOIL.province, null, true, cols);
    rows.forEach(function (d) { h += mxRow(d.name, d.summary, d.key, false, cols); });
    h += '</tbody></table>' + (!rows.length ? '<p class="k-cap sa-pad">No district by that name among the 36.</p>' : '') + '</div>';
    h += '<div class="sa-mxkey"><span class="k-cap">Each cell shows the district median, coloured by its VAN band, with the district mean below it in small type.</span><span class="k-cap sa-b">VAN band</span>';
    SOIL_BAND_ORDER.forEach(function (b, i) { h += '<span class="k-cap sa-key"><i style="background:' + SOIL_BAND_COLOR[b] + '2E;border:2px solid ' + SOIL_BAND_COLOR[b] + '"></i>' + (i + 1) + ' of 5: ' + SOIL_BAND_LABEL[b] + '</span>'; });
    h += '</div><p class="k-cap sa-wide"><b>How the table is ranked and coloured. </b>“Worst overall” ranks districts by the average of their VAN bands on 8 columns: pH, organic matter, P, K, Zn, B, iron (Fe) and EC. Each column counts equally. Cells without a colour band are left out. Tap a column heading to sort by that soil test. Each cell is coloured by the band in which the district median falls on VAN’s 5-band soil-test scale. This is the scale used on a VAN soil report. The district mean is shown under the median. Calcium carbonate has no row on that scale, so it has a value but no colour. Copper and manganese have 3 bands on that scale rather than 5. <b>Some values are missing. </b>N.d. means not determined. Jhelum has no valid zinc data. <b>Some values suggest a different laboratory method. </b>* In Faisalabad, Jhang, Chiniot and Toba Tek Singh, the iron and copper (Cu) values are far lower than elsewhere. Copper is lower than in every other district. Iron is lower than in most districts. The copper values appear under “Add Cu · Mn · CaCO₃”, with manganese (Mn). VAN reads this pattern as the result of a different laboratory method rather than different soil. * Kasur’s phosphorus values are 2.5 to 5 times higher than those of samples within 1 km across the district boundary. Near the Lahore and Okara boundaries, the Kasur median is 14.5 ppm, against 4.2 ppm on the Lahore side and 5.9 ppm on the Okara side. Near the Nankana Sahib boundary, the Kasur median is 16.6 ppm, against 3.2 ppm on the Nankana Sahib side. All 4 Kasur tehsils show the same pattern of high values. This also suggests a different laboratory method. The starred iron and copper values and Kasur’s phosphorus values are shown as surveyed, without a colour band.<b> Tap any cell</b> to show that district and soil test on the map and in the summary tiles above.</p>';
    return h;
  }
  function mxHead(k) {
    MX.sort = MX.sort.key === k ? { key: k, dir: MX.sort.dir === 1 ? -1 : 1 } : { key: k, dir: k === 'name' ? 1 : -1 };
    render('matrix');
    if (k !== 'name' && k !== 'n' && k !== 'worst') setParam(k);
  }
  var mxShownAt = 0;
  function mxShowTip(root, btn) {
    var t = root.querySelector('.mx-tip'); if (!t) return;
    var k = btn.getAttribute('data-k') || null, c = SV.colByKey(btn.getAttribute('data-c')), name = btn.getAttribute('data-n');
    var s = k ? districtByKey(k).summary : SOIL.province;
    t.innerHTML = mxTipLines(name, s, k, c).map(function (l) { return '<div class="' + l[0] + '">' + esc(l[1]) + '</div>'; }).join('');
    var r = btn.getBoundingClientRect(), below = r.top < 150, half = Math.min(130, (W.innerWidth - 32) / 2);
    t.style.left = Math.min(Math.max(r.left + r.width / 2, half + 16), W.innerWidth - half - 16) + 'px';
    t.style.top = (below ? r.bottom + 8 : r.top - 8) + 'px';
    t.style.transform = below ? 'translate(-50%, 0)' : 'translate(-50%, -100%)';
    t.style.display = 'block';
    MX.tip = t.innerHTML; MX.tipStyle = t.getAttribute('style');
    mxShownAt = Date.now();
  }
  function mxHideTip(root) { var t = root.querySelector('.mx-tip'); if (t) { t.style.display = 'none'; MX.tipStyle = t.getAttribute('style'); } }

  /* ================= Distribution (SoilDistricts.tsx) ================= */
  var DIST = { on: false };
  function histHtml(o) {
    var Wd = o.W, H = 130, padB = 22, padT = 8, counts = o.counts, bins = o.bins;
    var total = counts.reduce(function (a, b) { return a + b; }, 0) || 1, max = Math.max.apply(null, counts.concat([1])), bw = Wd / counts.length;
    function x(v) { return ((v - bins[0]) / (bins[bins.length - 1] - bins[0])) * Wd; }
    var h = '<div data-hist="' + o.key + '"><div class="sa-row sa-row--base"><span class="sa-b sa-h14">' + esc(o.title) + '</span><span class="k-cap">' + thousands(total) + ' samples within the chart range · number of samples in each step</span></div>'
      + '<svg viewBox="0 0 ' + Wd + ' ' + H + '" width="100%" class="sa-svg" role="img" aria-label="' + at(o.title + ' distribution') + '"><g>';
    counts.forEach(function (c, i) {
      var hh = (c / max) * (H - padB - padT);
      h += '<rect class="hist-bar" x="' + (i * bw + 0.5) + '" y="' + (H - padB - hh) + '" width="' + Math.max(0.5, bw - 1) + '" height="' + hh + '" fill="' + o.colour + '" opacity="0.85" style="animation-delay:' + (i * 25) + 'ms"><title>' + esc(bins[i] + '–' + bins[i + 1] + o.unit + ': ' + thousands(c) + ' (' + ((c / total) * 100).toFixed(1) + '%)') + '</title></rect>';
    });
    h += '</g><line x1="0" x2="' + Wd + '" y1="' + (H - padB) + '" y2="' + (H - padB) + '" stroke="rgba(23,26,22,0.25)"></line>';
    o.marks.forEach(function (m) { h += '<g><line x1="' + x(m.v) + '" x2="' + x(m.v) + '" y1="' + padT + '" y2="' + (H - padB) + '" stroke="#171A16" stroke-dasharray="3 3" stroke-width="1.2"></line><text x="' + x(m.v) + '" y="' + (H - padB + 14) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#171A16">' + m.l + '</text></g>'; });
    h += '<text x="0" y="' + (H - 2) + '" font-size="11" fill="#4B5148">' + bins[0] + esc(o.unit) + '</text><text x="' + Wd + '" y="' + (H - 2) + '" font-size="11" fill="#4B5148" text-anchor="end">' + bins[bins.length - 1] + esc(o.unit) + '</text></svg></div>';
    return h;
  }
  var TEX_COL = ['#7A5230', '#C9A86A', '#5A3A20', '#A9C7A0', '#4F8A3E', '#E6EEE8', '#8A968C'];
  function distHtml(widths) {
    var d = districtByKey(PG.sel), s = d ? d.summary : SOIL.province, m = medianStats(s, d ? d.key : null), hist = d ? d.hist : L.PROVINCE_HIST;
    var tex = L.textureSplit(d ? d.texture : SOIL.province_texture), num = L.num, iv = DIST.on;
    widths = widths || {};
    var h = '<div class="k-card sa-dist' + (iv ? ' on in' : '') + '"><div class="sa-row sa-row--between"><div><span class="k-eyebrow">' + (d ? 'District' : 'Province') + '</span><h3>' + esc(d ? d.name : 'Punjab, all 36 districts') + '</h3></div>'
      + '<div class="k-cap k-fig">' + thousands(s.n) + ' samples · median / mean: pH ' + num(m.ph) + ' / ' + num(s.ph) + ' · OM ' + num(m.om) + ' / ' + num(s.om) + '% · P ' + num(m.p, 1) + ' / ' + num(s.p, 1) + ' ppm · K ' + num(m.k, 0) + ' / ' + num(s.k, 0) + ' ppm · Zn ' + (s.zn == null ? 'not determined' : num(m.zn) + ' / ' + num(s.zn) + ' ppm') + ' · B ' + num(m.b) + ' / ' + num(s.b) + ' ppm · CaCO₃ ' + num(m.caco3) + ' / ' + num(s.caco3) + '%</div></div>'
      + '<div class="sa-hists">'
      + histHtml({ key: 'ph', W: widths.ph || 320, title: 'pH', bins: SOIL.hist_bins.ph, counts: hist.ph, marks: [{ v: 7.5, l: '7.5' }, { v: 8.0, l: '8.0' }, { v: 8.5, l: '8.5' }], unit: '', colour: '#9C4E2A' })
      + histHtml({ key: 'om', W: widths.om || 320, title: 'Organic matter', bins: SOIL.hist_bins.om, counts: hist.om, marks: [{ v: 0.86, l: '0.86' }], unit: '%', colour: '#7A5230' })
      + histHtml({ key: 'p', W: widths.p || 320, title: 'Available phosphorus', bins: SOIL.hist_bins.p, counts: hist.p, marks: [{ v: 7, l: '7' }, { v: 15, l: '15' }], unit: ' ppm', colour: '#2D5A3C' })
      + '</div><div class="sa-distlow"><div><div class="sa-b sa-h14">Share of samples below Punjab’s working thresholds (above them, for salinity)</div><p class="k-cap">These are shares of samples. They are not a diagnosis of any field.</p><div class="sa-shares">';
    L.shareRows(s).forEach(function (r) {
      h += '<div class="share-row"><span><b>' + esc(r.label) + '</b> <span class="k-cap">' + esc(r.threshold) + '</span></span><span class="track"><i style="width:' + (iv ? (r.v == null ? 0 : r.v) + '%' : '0px') + (r.label === 'Salinity' ? ';background:#171A16' : '') + '"></i></span><span class="v">' + (r.v == null ? 'n.d.' : L.pct(r.v)) + '</span></div>';
    });
    h += '</div>' + (s.zn == null ? '<p class="k-cap sa-rust">Zinc: not determined. The survey has no valid zinc data for this district.</p>' : '') + '</div>'
      + '<div><div class="sa-b sa-h14">Texture, as recorded</div><p class="k-cap">share of the samples that have a recorded texture class</p><div class="sa-texbar">';
    tex.forEach(function (t, i) { h += '<div title="' + at(t.label + ': ' + thousands(t.n) + ' (' + t.share.toFixed(1) + '%)') + '" style="width:' + t.share + '%;background:' + TEX_COL[i % 7] + '"></div>'; });
    h += '</div><div class="sa-texkey k-cap">';
    tex.forEach(function (t, i) { h += '<div><i style="background:' + TEX_COL[i % 7] + '"></i><span>' + esc(t.label) + '</span><span class="k-fig">' + t.share.toFixed(1) + '% · ' + thousands(t.n) + '</span></div>'; });
    h += '</div></div></div><p class="k-src"><b>Source ·</b> ' + esc(SOIL_SOURCE.short) + '. ' + esc(SOIL.meta.thresholds) + '</p></div>';
    return h;
  }

  /* ================= MyGround ================= */
  var SHOWN = ['ph', 'om', 'p', 'k', 'zn', 'b'];
  function mygroundHtml() {
    var d = districtByKey(PG.sel);
    if (!d) {
      return '<div class="k-card" id="soil-myground"><span class="k-eyebrow">Inside your district</span><h3>Pick your district above to see the results inside it</h3>'
        + '<p class="k-small k-muted">The map also shows the soil below district level. It divides Punjab into <b>' + GRID.cells.length.toLocaleString() + ' grid squares</b> of about 5.5 by 4.8 km, roughly 6,500 acres each. Inside a district, the soil in a single square often differs from the district median.</p></div>';
    }
    var cells = GRID.cells.filter(function (c) { return c.dist === d.key; });
    var prof = DP.DISTRICT_PROFILES.find(function (x) { return x.key === d.key; });
    var stats = SHOWN.map(function (k) {
      var a = ANALYTES.find(function (x) { return x.key === k; });
      var vals = cells.map(function (c) { return c[k]; }).filter(function (v) { return v != null; }).sort(function (x, y) { return x - y; });
      var mean = d.summary[k];
      var own = prof && prof.median ? prof.median[k] : undefined;
      var median = own != null ? own : medianStats(d.summary, d.key)[k];
      return { a: a, k: k, lo: vals.length ? vals[0] : null, hi: vals.length ? vals[vals.length - 1] : null, n: vals.length, mean: mean == null ? null : mean, median: median == null ? null : median };
    }).filter(function (s) { return s.n > 1; });
    var widest = stats.filter(function (s) { return s.median && s.lo != null && s.hi != null; })
      .map(function (s) { return Object.assign({}, s, { rel: (s.hi - s.lo) / s.median }); }).sort(function (x, y) { return y.rel - x.rel; })[0];
    var h = '<div class="k-card" id="soil-myground"><div class="sa-row sa-row--between"><span class="k-eyebrow">Inside the district · ' + esc(d.name) + '</span><span class="k-cap">' + cells.length + ' cells · ' + d.summary.n.toLocaleString() + ' samples</span></div>'
      + '<h3>The soil varies within your district</h3>';
    if (widest) h += '<p class="k-lead">' + esc(d.name) + '\'s median ' + esc(widest.a.label.toLowerCase()) + ' is <b>' + esc(L.fmtVal(widest.k, widest.median)) + '</b>. Across the district’s ' + widest.n + ' cells it ranges from <b>' + esc(L.fmtVal(widest.k, widest.lo)) + '</b> to <b>' + esc(L.fmtVal(widest.k, widest.hi)) + '</b>.</p>';
    h += '<div class="k-tablewrap"><table class="k-table sa-mg"><thead><tr><th>Reading</th><th class="k-r">District median</th><th>Band · <span class="urdu">درجہ</span></th><th class="k-r">District mean</th><th class="k-r">Lowest cell</th><th class="k-r">Highest cell</th></tr></thead><tbody>';
    stats.forEach(function (s) {
      var b = s.median == null ? undefined : bandOf(s.k, s.median), w = s.k === 'ph' ? phWord(s.median) : null;
      h += '<tr><td class="k-sb">' + esc(s.a.label) + '</td><td class="k-r k-fig">' + esc(fmtSafe(s.k, s.median) + (s.median != null && s.a.unit ? ' ' + s.a.unit : '')) + '</td><td>'
        + (b ? '<span class="k-nowrap"><span class="urdu sa-b">' + esc(w ? w.ur : BAND_UR[b]) + '</span> <span class="k-cap">' + esc(w ? w.en + ' · ' : '') + SOIL_BAND_LABEL[b] + '</span></span>' : '')
        + '</td><td class="k-r k-fig">' + esc(L.fmtVal(s.k, s.mean)) + '</td><td class="k-r k-fig">' + esc(L.fmtVal(s.k, s.lo)) + '</td><td class="k-r k-fig">' + esc(L.fmtVal(s.k, s.hi)) + '</td></tr>';
    });
    h += '</tbody></table></div><p class="k-small"><b>Each of these numbers is a real survey reading, but none of them is a test of your field.</b> A cell value is the median of the samples taken within about 6,500 acres. Your own field lies somewhere in this range, and only a soil test can show where.</p>'
      + '<div class="sa-row sa-row--wrap"><a class="btn btn--small" href="' + real('#/lab') + '">Have your field tested →</a><a class="btn btn--small btn--amber" href="' + real('#/crops/wheat?district=' + encodeURIComponent(d.key)) + '"><span class="urdu">' + esc(KHATA_UR.planButton) + '</span> <span class="k-cap sa-inherit">· the wheat plan for ' + esc(d.name) + '</span></a></div>'
      + '<p class="k-src"><b>Source ·</b> ' + esc(SOIL_SOURCE.short) + '. Cells of ' + GRID.deg + '° with at least 3 samples. The tehsil readings (' + esc(DISTRICT_UR[d.key]) + ', ' + esc(d.name) + ') are at the top of this page, from the same survey.</p></div>';
    return h;
  }

  /* ================= RelationExplorer (SoilRelations.tsx) ================= */
  var REL = { x: 'phband', y: 'caco3', dist: '', on: false };
  var VERDICT_CLASS = { 'Holds': 'holds', 'Holds, with a limit': 'limit', 'Observed, not explained here': 'observed', 'Does not hold': 'no' };
  function verdictHtml(v) {
    if (!v) return '<span class="verdict none">Observed series, no verdict recorded</span>';
    var icon = v === 'Holds' ? '✓' : v === 'Holds, with a limit' ? '✓' : v === 'Does not hold' ? '✕' : '○';
    return '<span class="verdict ' + VERDICT_CLASS[v] + '"><span aria-hidden="true">' + icon + '</span>' + esc(v) + '</span>';
  }
  function relChartHtml(Wd) {
    var x = REL.x, y = REL.y, d = districtByKey(REL.dist || null), bt = L.bandsFor(x, d), bands = bt.bands;
    var Y = L.Y_AXES.find(function (a) { return a.key === y; }), Xa = L.X_AXES.find(function (a) { return a.key === x; });
    var vals = bands.map(function (b) { return b.stats[y]; }), max = Math.max.apply(null, vals.map(function (v) { return v == null ? 0 : v; }).concat([0.0001]));
    var narrow = Wd < 640 * 0.8, H = 280, padL = 16, padR = 16, padT = narrow ? 68 : 52, padB = 52;
    var bw = (Wd - padL - padR) / Math.max(1, bands.length), tight = bw < 72;
    if (!REL.on) return '<div style="aspect-ratio:' + Wd + ' / ' + H + '"></div>';
    var h = '<svg viewBox="0 0 ' + Wd + ' ' + H + '" width="100%" class="sa-svg" role="img" aria-label="' + at(Y.label + ' by ' + Xa.label) + '"><line x1="' + padL + '" x2="' + (Wd - padR) + '" y1="' + (H - padB) + '" y2="' + (H - padB) + '" stroke="rgba(23,26,22,0.25)"></line>';
    bands.forEach(function (b, i) {
      var v = b.stats[y], hh = v == null ? 0 : (v / max) * (H - padT - padB), cx = padL + i * bw + bw / 2, barW = Math.min(88, bw * 0.62);
      h += '<g><rect class="bar-anim" x="' + (cx - barW / 2) + '" y="' + (H - padB - hh) + '" width="' + barW + '" height="' + hh + '" rx="5" fill="' + Y.colour + '" style="animation-delay:' + (i * 110) + 'ms"><title>' + esc(b.label + ': ' + (v == null ? 'not determined' : v.toFixed(Y.dec) + ' ' + Y.unit) + ' · n = ' + thousands(b.stats.n)) + '</title></rect>'
        + '<text class="lbl-anim" x="' + cx + '" y="' + (H - padB - hh - 8) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#171A16" style="animation-delay:' + (i * 110 + 500) + 'ms">' + (v == null ? 'n.d.' : v.toFixed(Y.dec)) + '</text>'
        + '<text x="' + cx + '" y="' + (H - padB + (tight && i % 2 ? 34 : 18)) + '" text-anchor="middle" font-size="' + (tight ? 11.5 : 12.5) + '" font-weight="700" fill="#171A16">' + esc(b.label) + '</text>'
        + (!tight ? '<text x="' + cx + '" y="' + (H - padB + 34) + '" text-anchor="middle" font-size="11" fill="#4B5148">n = ' + thousands(b.stats.n) + '</text>' : '') + '</g>';
    });
    h += '<text x="' + padL + '" y="16" font-size="11.5" fill="#4B5148">' + esc(Y.label + ' · mean · ' + Y.unit) + '</text><text x="' + (narrow ? padL : Wd - padR) + '" y="' + (narrow ? 33 : 16) + '" font-size="11.5" fill="#4B5148" text-anchor="' + (narrow ? 'start' : 'end') + '">' + esc(Xa.caption) + '</text></svg>';
    return h;
  }
  function relHtml(Wd) {
    var x = REL.x, y = REL.y, d = districtByKey(REL.dist || null), bt = L.bandsFor(x, d), bands = bt.bands, note = bt.note;
    var rel = LENS.SOIL_RELATIONS.find(function (r) { return r.x === x && r.y === y; }) || null;
    var Y = L.Y_AXES.find(function (a) { return a.key === y; }), Xa = L.X_AXES.find(function (a) { return a.key === x; });
    var h = '<div class="k-card sa-rel' + (REL.on ? ' in' : '') + '"><div class="sa-relctl"><div><div class="k-cap sa-ctlh">Group the samples by</div><div class="sa-chiprow" role="tablist" aria-label="X axis">'
      + L.X_AXES.map(function (a) { return '<button type="button" role="tab" aria-selected="' + (x === a.key) + '" class="sa-chip' + (x === a.key ? ' on' : '') + '" data-a="relx" data-k="' + a.key + '">' + esc(a.label) + '</button>'; }).join('')
      + '</div></div><div><div class="k-cap sa-ctlh">and show the mean of</div><div class="sa-chiprow" role="tablist" aria-label="Y axis">'
      + L.Y_AXES.map(function (a) { return '<button type="button" role="tab" aria-selected="' + (y === a.key) + '" class="sa-chip' + (y === a.key ? ' soil on' : '') + '" data-a="rely" data-k="' + a.key + '">' + esc(a.label) + '</button>'; }).join('')
      + '</div></div></div><div class="sa-relbody"><div class="sa-relchart"><div class="sa-row sa-row--between"><h4>Mean ' + esc(Y.label.toLowerCase()) + ' by ' + esc(Xa.key === 'phband' ? 'pH group' : Xa.label.toLowerCase()) + (d ? ' · ' + esc(d.name) : ' · Punjab') + '</h4>'
      + '<label class="k-cap sa-sel">for <select class="sa-input" data-a="reldist" aria-label="Province or district"><option value=""' + (REL.dist ? '' : ' selected') + '>Punjab · all 36 districts</option>'
      + DISTRICTS.map(function (k) { return '<option value="' + at(k.key) + '"' + (REL.dist === k.key ? ' selected' : '') + '>' + esc(k.name) + '</option>'; }).join('') + '</select></label></div>'
      + '<div data-part="relsvg">' + relChartHtml(Wd) + '</div>'
      + (note ? '<p class="k-cap">' + esc(note) + '</p>' : '')
      + (y === 'zn' && bands.some(function (b) { return b.stats[y] == null; }) ? '<p class="k-cap sa-rust">n.d. = zinc not determined for this band.</p>' : '')
      + '</div><div class="a-fade">' + verdictHtml(rel ? rel.verdict : null);
    if (rel) {
      h += '<h3>' + esc(noStop(rel.title)) + '</h3><p class="k-cap k-fig">Punjab, mean by group · ' + esc(rel.series) + '</p><p class="k-small">' + esc(rel.text) + '</p>';
      if (d) h += '<p class="k-cap sa-goldbox">The verdict is recorded for the province series. The bars now show <b>' + esc(d.name) + '</b> on its own. Read them as that district’s observed means, not as a test of the verdict.</p>';
    } else h += '<p class="k-small k-muted">The survey records this series; no relationship has been examined for it. The bars are observed band means with their sample counts.</p>';
    h += '<p class="k-src"><b>Source ·</b> ' + esc(SOIL_SOURCE.short) + '. Observational data: they show conditions, not causes.</p></div></div>'
      + '<div class="sa-reltests"><span class="k-cap">The 6 relationships tested:</span>'
      + LENS.SOIL_RELATIONS.map(function (r) { var on = rel && rel.key === r.key; return '<button type="button" class="sa-chip' + (on ? ' on' : '') + '" data-a="relpick" data-k="' + r.key + '" aria-pressed="' + !!on + '">' + esc(r.title) + '</button>'; }).join('')
      + '</div><p class="k-cap">' + esc(SOIL_COPY.relLead) + '</p></div>';
    return h;
  }

  /* ================= Teesra Khata (components/soil/TeesraKhata.tsx) ================= */
  var STEPS = ['district', 'khata', 'tehsil', 'square', 'card', 'plan'];
  var ROWS = ['p', 'k', 'zn', 'om', 'b'];
  var BAND_TINT = { critical: ['#F3D3D7', '#8E1F30'], weak: ['#F8DED3', '#7E3E20'], average: ['#FBF0CC', '#6E5208'], moderate: ['#E1EFDD', '#2F6B2D'], healthy: ['#D3E6D2', '#1F4B28'] };
  function band(k, v) { return k === 'ec' || v == null ? undefined : bandOf(k, v); }
  function fmtSafe(k, v) {
    if (v == null) return '–';
    var dec = SV.colByKey(k).dec, r = Number(v.toFixed(dec));
    if (k !== 'ec' && band(k, r) !== band(k, v)) return v.toFixed(dec + 1 > 3 ? 3 : dec + 1);
    return r.toFixed(dec);
  }
  function districtVals(key) {
    var p = DP.DISTRICT_PROFILES.find(function (x) { return x.key === key; });
    var m = (p && p.median) || MED.SOIL_MEDIANS.districts[key] || {};
    function g(k) { return m[k] == null ? null : m[k]; }
    return { p: g('p'), k: g('k'), zn: g('zn'), om: g('om'), b: g('b'), ph: g('ph'), ec: g('ec') };
  }
  function cellVals(i) { var c = GRID.cells[i]; return { p: c.p, k: c.k, zn: c.zn, om: c.om, b: c.b, ph: c.ph, ec: c.ec }; }
  function urName(key) { return DISTRICT_UR[key] || (districtByKey(key) ? districtByKey(key).name : key); }
  function chipStyle(b) { return b ? ' style="background:' + BAND_TINT[b][0] + ';color:' + BAND_TINT[b][1] + '"' : ''; }
  function khataHtml(vals, cmp, fmt) {
    fmt = fmt || fmtSafe;
    var ph = vals.ph == null ? null : vals.ph, pw = phWord(ph), phb = band('ph', ph);
    var h = '<div class="tk-khata" dir="ltr">';
    ROWS.forEach(function (k) {
      var v = vals[k] == null ? null : vals[k], b = band(k, v);
      h += '<div class="tk-kr"><span class="tk-chip urdu"' + chipStyle(b) + '>' + esc(b ? BAND_UR[b] : '–') + '</span>'
        + '<span class="tk-v k-fig">' + esc(fmt(k, v) + (v != null && READING_UR[k].unit ? ' ' + READING_UR[k].unit : '')) + (cmp ? '<small>ضلع ' + esc(fmtSafe(k, cmp[k])) + '</small>' : '') + '</span>'
        + '<span class="tk-nm"><span class="urdu">' + esc(READING_UR[k].ur) + '</span><small>' + esc(READING_UR[k].en + (b ? ' · ' + SOIL_BAND_LABEL[b] : '')) + '</small></span></div>';
    });
    h += '<div class="tk-kr"><span class="tk-chip urdu"' + chipStyle(phb) + '>' + esc(pw ? pw.ur : '–') + '</span><span class="tk-v k-fig">' + esc(fmt('ph', ph)) + (cmp ? '<small>ضلع ' + esc(fmtSafe('ph', cmp.ph)) + '</small>' : '') + '</span>'
      + '<span class="tk-nm"><span>pH</span><small>' + esc((pw ? pw.en : '') + (phb ? ' · ' + SOIL_BAND_LABEL[phb] : '')) + '</small></span></div>'
      + '<div class="tk-kr"><span class="tk-chip tk-none"></span><span class="tk-v k-fig">' + esc(fmt('ec', vals.ec)) + ' dS/m' + (cmp ? '<small>ضلع ' + esc(fmtSafe('ec', cmp.ec)) + '</small>' : '') + '</span>'
      + '<span class="tk-nm"><span class="urdu tk-small">' + esc(READING_UR.ec.ur) + '</span><small>' + esc(READING_UR.ec.en) + '</small></span></div>'
      + '<div class="tk-kr"><span class="tk-chip tk-none urdu tk-small">' + esc(KHATA_UR.notTested) + '</span><span class="tk-v"></span><span class="tk-nm"><span class="urdu">' + esc(READING_UR.s.ur) + '</span><small>' + esc(READING_UR.s.en) + '</small></span></div></div>';
    return h;
  }
  var DISTRICT_NAMES = DISTRICTS.slice().sort(function (a, b) { return b.summary.n - a.summary.n; }).reduce(function (o, d) {
    var c = SOIL_GRID.centroids[d.key]; if (c) o.push({ en: d.name, ur: DISTRICT_UR[d.key], lat: c[1], lon: c[0], key: d.key }); return o;
  }, []);
  function vanLabNowrap(text) { var i = text.indexOf('VAN Lab'); return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<span class="k-nowrap">VAN Lab</span>' + esc(text.slice(i + 7)); }
  function urLine(text) {
    var ps = text.split(/([A-Za-z][A-Za-z0-9-]*(?: [A-Z][A-Za-z0-9-]*)*)/);
    return '<span class="urdu">' + ps.map(function (x, i) { return i % 2 ? '<bdi class="tk-prod">' + esc(x) + '</bdi>' : esc(x); }).join('') + '</span>';
  }
  /* map names (lib/mapText.ts) */
  function MAP_LATIN(px) { return '600 ' + px + 'px "Public Sans", system-ui, sans-serif'; }
  function MAP_URDU(px) { return '500 ' + px + 'px "Noto Nastaliq Urdu", serif'; }
  function haloText(g, t, x, y, font, rtl) {
    g.font = font; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(251,249,243,.92)'; g.lineWidth = 3.5; g.strokeText(t, x, y);
    g.fillStyle = '#171A16'; g.fillText(t, x, y); g.direction = 'ltr';
  }
  function boxFree(placed, b) { return !placed.some(function (p) { return b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]; }); }
  var fontsIn = false, fontWaiters = [];
  function whenMapFonts(cb) {
    if (fontsIn || SSR || !document.fonts) { if (!fontsIn) { fontsIn = true; } return; }
    fontWaiters.push(cb);
    if (fontWaiters.length > 1) return;
    Promise.all([document.fonts.load(MAP_LATIN(11), 'Aa'), document.fonts.load(MAP_URDU(13), 'اردو')]).catch(function () { })
      .then(function () { return document.fonts.ready; }).catch(function () { }).then(function () { fontsIn = true; var w = fontWaiters; fontWaiters = []; w.forEach(function (f) { f(); }); });
  }

  /* The small map (MiniMap): 'neutral' paints by district, otherwise by VAN band of that reading. */
  function MiniMap(o) { this.o = o; this.cell = 8; this.hi = null; this.timer = null; }
  MiniMap.prototype.html = function () { return '<canvas class="tk-map" role="img" aria-label="' + at(this.o.label) + '"></canvas>'; };
  MiniMap.prototype.mount = function (cv) {
    var self = this; this.cv = cv;
    cv.addEventListener('click', function (e) { self.pick(e); });
    this.draw();
    if (this.o.names) whenMapFonts(function () { if (self.cv && self.cv.isConnected) self.draw(); });
  };
  MiniMap.prototype.geo = function () {
    var o = this.o, pad = o.names && !o.borders ? 1 : 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    o.idx.forEach(function (i) { var c = GRID.cells[i]; if (c.x < x0) x0 = c.x; if (c.x > x1) x1 = c.x; if (c.y < y0) y0 = c.y; if (c.y > y1) y1 = c.y; });
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    return { x0: x0, x1: x1, y0: y0, y1: y1, cols: x1 - x0 + 1, rows: y1 - y0 + 1 };
  };
  MiniMap.prototype.draw = function () {
    var cv = this.cv, o = this.o, geo = this.geo(), hi = this.hi;
    var host = cv.parentElement, cs = host ? getComputedStyle(host) : null;
    var w = host ? host.clientWidth - (parseFloat((cs && cs.paddingLeft) || '0') + parseFloat((cs && cs.paddingRight) || '0')) : 440;
    var c = Math.max(3, Math.min(26, Math.floor(w / geo.cols)));
    this.cell = c; this.g = geo;
    var Wd = geo.cols * c, H = geo.rows * c, dpr = W.devicePixelRatio || 1;
    cv.width = Wd * dpr; cv.height = H * dpr; cv.style.width = Wd + 'px'; cv.style.height = 'auto';
    var g = cv.getContext('2d'); if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, Wd, H);
    var gap = c > 5 ? 1 : 0, tones = ['#C9A77C', '#B8926A', '#D6B88E'];
    o.idx.forEach(function (i) {
      var cc = GRID.cells[i], col;
      if (o.borders && hi && cc.dist === hi) col = '#7A5A34';
      else if (o.colourBy === 'neutral') col = tones[DISTRICTS.findIndex(function (d) { return d.key === cc.dist; }) % 3];
      else { var b = band(o.colourBy, cc[o.colourBy]); col = b ? SOIL_BAND_COLOR[b] : '#CFCFCF'; }
      g.fillStyle = col; g.fillRect((cc.x - geo.x0) * c, (geo.y1 - cc.y) * c, c - gap, c - gap);
    });
    if (o.borders) {
      var dist = new Map(o.idx.map(function (i) { return [GRID.cells[i].x + ',' + GRID.cells[i].y, GRID.cells[i].dist]; }));
      g.strokeStyle = '#171A16'; g.lineWidth = 1.1; g.beginPath();
      o.idx.forEach(function (i) {
        var cc = GRID.cells[i], px = (cc.x - geo.x0) * c, py = (geo.y1 - cc.y) * c;
        var r = dist.get((cc.x + 1) + ',' + cc.y), u = dist.get(cc.x + ',' + (cc.y + 1));
        if (r !== undefined && r !== cc.dist) { g.moveTo(px + c, py); g.lineTo(px + c, py + c); }
        if (u !== undefined && u !== cc.dist) { g.moveTo(px, py); g.lineTo(px + c, py); }
      });
      g.stroke();
    }
    if (o.sel != null) { var sc = GRID.cells[o.sel]; g.lineWidth = 2.5; g.strokeStyle = '#171A16'; g.strokeRect((sc.x - geo.x0) * c + 1, (geo.y1 - sc.y) * c + 1, c - 3, c - 3); }
    if (o.names && o.names.length) {
      var shown = Math.min(1, (w || Wd) / Wd), k = 1 / shown, latin = MAP_LATIN(11 * k), urdu = MAP_URDU(13 * k), placed = [], hiShown = false, later = [];
      o.names.forEach(function (n) {
        var x = (n.lon / GRID.deg - geo.x0) * c, y = (geo.y1 + 1 - n.lat / GRID.deg) * c;
        if (o.borders) {
          var lines = [[n.en, latin, false, 14 * k]]; if (n.ur) lines.push([n.ur, urdu, true, 21 * k]);
          var wmax = 0; lines.forEach(function (l) { g.font = l[1]; wmax = Math.max(wmax, g.measureText(l[0]).width); });
          var hh = lines.reduce(function (a, l) { return a + l[3]; }, 0);
          var drawAt = function (cx, cy) { var yy = cy - hh / 2; lines.forEach(function (l) { yy += l[3]; haloText(g, l[0], cx, yy - 4 * k, l[1], l[2]); }); };
          var spot = null, tries = [[0, 0], [0, -0.55 * hh], [0, 0.55 * hh], [-0.45 * wmax, 0], [0.45 * wmax, 0], [-0.4 * wmax, -0.45 * hh], [0.4 * wmax, -0.45 * hh], [-0.4 * wmax, 0.45 * hh], [0.4 * wmax, 0.45 * hh]];
          for (var j = 0; j < tries.length; j++) {
            var cx = Math.max(wmax / 2 + 3, Math.min(Wd - wmax / 2 - 3, x + tries[j][0])), cy = Math.max(hh / 2 + 3, Math.min(H - hh / 2 - 3, y + tries[j][1]));
            var bx = [cx - wmax / 2 - 2, cy - hh / 2 - 2, cx + wmax / 2 + 2, cy + hh / 2 + 2];
            if (boxFree(placed, bx)) { spot = [cx, cy]; placed.push(bx); break; }
          }
          if (spot) { drawAt(spot[0], spot[1]); if (n.key === hi) hiShown = true; }
          else if (n.key === hi) {
            var cx2 = Math.max(wmax / 2 + 3, Math.min(Wd - wmax / 2 - 3, x)), cy2 = Math.max(hh / 2 + 3, Math.min(H - hh / 2 - 3, y));
            later.push(function () { drawAt(cx2, cy2); });
          }
        } else {
          if (x < 0 || y < 0 || x > Wd || y > H) return;
          g.fillStyle = '#171A16'; g.beginPath(); g.arc(x, y, 2.6 * k, 0, Math.PI * 2); g.fill();
          g.font = latin;
          var tw = g.measureText(n.en).width, left = Math.max(2, Math.min(Wd - 2 - tw - 6 * k, x - tw / 2 - 3 * k));
          var b = [left, y - 19 * k, left + tw + 6 * k, y - 5 * k];
          if (!boxFree(placed, b) || b[1] < 0) { b = [left, y + 5 * k, left + tw + 6 * k, y + 19 * k]; if (!boxFree(placed, b) || b[3] > H) return; }
          if (b[0] < 0) return;
          placed.push(b); haloText(g, n.en, (b[0] + b[2]) / 2, b[3] - 3 * k, latin);
        }
      });
      if (!hiShown) later.forEach(function (f) { f(); });
    }
  };
  MiniMap.prototype.pick = function (e) {
    var self = this, o = this.o, geo = this.g || this.geo(), cell = this.cell, r = this.cv.getBoundingClientRect();
    var sx = (e.clientX - r.left) * (geo.cols * cell / r.width), sy = (e.clientY - r.top) * (geo.rows * cell / r.height);
    var gx = geo.x0 + Math.floor(sx / cell), gy = geo.y1 - Math.floor(sy / cell), best = -1, bd = Infinity;
    o.idx.forEach(function (i) { var c = GRID.cells[i], d = Math.pow(c.x - gx, 2) + Math.pow(c.y - gy, 2); if (d < bd) { bd = d; best = i; } });
    if (!(best >= 0 && bd <= 4)) return;
    if (!o.borders) { o.onPick(best); return; }
    this.hi = GRID.cells[best].dist; this.draw();
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(function () { o.onPick(best); }, 450);
  };

  /* The soil card: a 1080 px square image in Urdu, no product and no price, the horse in the corner. */
  function drawCard(name, vals, n) {
    var fontsP = Promise.all([document.fonts.load('700 40px "Noto Nastaliq Urdu"'), document.fonts.load('700 40px "Public Sans"')]).catch(function () { });
    return fontsP.then(function () {
      var Wd = 1080, H = 1080, cv = document.createElement('canvas'); cv.width = Wd; cv.height = H;
      var g = cv.getContext('2d');
      g.fillStyle = '#FBF9F3'; g.fillRect(0, 0, Wd, H); g.fillStyle = '#14231A'; g.fillRect(0, H - 150, Wd, 150);
      var TOP = 250, ROW = 70, CARD_ROWS = ROWS.concat(['ph', 'ec', 's']), BOTTOM = TOP + ROW * CARD_ROWS.length;
      g.fillStyle = '#FFFDF6'; g.fillRect(70, TOP, Wd - 140, BOTTOM - TOP);
      g.strokeStyle = '#D9CFB8'; g.lineWidth = 2;
      for (var y = TOP + ROW; y < BOTTOM; y += ROW) { g.beginPath(); g.moveTo(70, y); g.lineTo(Wd - 70, y); g.stroke(); }
      g.strokeStyle = '#C9564A'; g.lineWidth = 3; g.beginPath(); g.moveTo(Wd - 330, TOP); g.lineTo(Wd - 330, BOTTOM); g.stroke();
      g.direction = 'rtl'; g.textAlign = 'right'; g.fillStyle = '#14231A';
      g.font = '700 60px "Noto Nastaliq Urdu", serif'; g.fillText(KHATA_UR.myKhata, Wd - 80, 125);
      g.font = '500 36px "Noto Nastaliq Urdu", serif'; g.fillStyle = '#5B6A5E';
      g.fillText('ضلع ' + name.d + (name.t ? ' · تحصیل ' + name.t : ''), Wd - 80, 208);
      CARD_ROWS.forEach(function (k, i) {
        var top = TOP + i * ROW, base = top + 46;
        g.direction = 'rtl'; g.textAlign = 'right'; g.fillStyle = '#14231A'; g.font = '500 ' + (k === 'ec' ? 24 : 32) + 'px "Noto Nastaliq Urdu", serif';
        g.fillText(READING_UR[k].ur, Wd - 100, base);
        if (k === 's') { g.fillStyle = '#5B6A5E'; g.font = '500 27px "Noto Nastaliq Urdu", serif'; g.fillText(KHATA_UR.notTested, Wd - 380, base); return; }
        var v = vals[k] == null ? null : vals[k], b = band(k, v), word = k === 'ph' ? (phWord(v) || {}).ur : b ? BAND_UR[b] : undefined;
        if (word && k !== 'ec') {
          if (b) { g.fillStyle = BAND_TINT[b][0]; g.fillRect(Wd - 600, top + 8, 220, ROW - 16); }
          g.fillStyle = b ? BAND_TINT[b][1] : '#14231A'; g.textAlign = 'center'; g.font = '500 30px "Noto Nastaliq Urdu", serif'; g.fillText(word, Wd - 490, base);
        }
        g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#14231A'; g.font = '600 34px "Public Sans", sans-serif';
        g.fillText(fmtSafe(k, v) + (v != null && READING_UR[k].unit ? ' ' + READING_UR[k].unit : ''), 110, base - 4);
      });
      g.direction = 'rtl'; g.textAlign = 'right'; g.fillStyle = '#14231A'; g.font = '500 28px "Noto Nastaliq Urdu", serif';
      g.fillText(GPS_UR.areaNotField, Wd - 80, BOTTOM + 48);
      g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#5B6A5E'; g.font = '400 21px "Public Sans", sans-serif';
      g.fillText('Punjab government soil record, about 2016 to 2018, mapped by VAN.', 80, BOTTOM + 84);
      g.fillText(n != null ? 'Square of about 6,500 acres, ' + thousands(n) + ' samples. An area reading, not your field’s test.' : 'An area reading, not your field’s test.', 80, BOTTOM + 110);
      g.fillStyle = '#FBF9F3'; g.font = '700 40px "Public Sans", sans-serif'; g.fillText('van.com.pk/soil.html', 80, H - 60);
      return new Promise(function (res) {
        var img = new Image();
        img.onload = function () { g.drawImage(img, Wd - 300, H - 150, 180, 150); res(); };
        img.onerror = function () { res(); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(HORSE.horseSvg('#FFFFFF', 'card'));
      }).then(function () { return cv.toDataURL('image/png'); });
    });
  }

  /* Back and Forward keep the farmer's place, in this page's own history entry (D-265). */
  var SAVE_KEY = 'vanTeesraKhata2';
  function readSaved() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (!nav || nav.type !== 'back_forward') return null;
      var st = history.state, s = st && typeof st === 'object' ? st[SAVE_KEY] : null;
      if (!s || STEPS.indexOf(s.step) < 0) return null;
      var d = s.d && districtByKey(s.d) ? s.d : null;
      var t = d && typeof s.t === 'number' && TEHSILS[s.t] && TEHSILS[s.t].district === d ? s.t : null;
      var c = d && typeof s.c === 'number' && GRID.cells[s.c] && GRID.cells[s.c].dist === d ? s.c : null;
      var mapKey = ['zn', 'p', 'k', 'ph'].indexOf(s.mapKey) > -1 ? s.mapKey : 'zn';
      var step = !d ? 'district' : s.step === 'tehsil' && t == null ? 'khata' : s.step;
      return { folded: !!s.folded, step: step, d: d, t: t, c: c, mapKey: mapKey };
    } catch (e) { return null; }
  }
  function writeSaved(s) {
    try { var st = history.state && typeof history.state === 'object' ? history.state : {}; var o = Object.assign({}, st); o[SAVE_KEY] = s; history.replaceState(o, ''); } catch (e) { }
  }
  function linkedTehsil(districtKey, raw) {
    if (!districtKey || !raw) return null;
    var sq = function (s) { return s.toUpperCase().replace(/[^A-Z0-9]/g, ''); }, want = sq(raw);
    if (!want) return null;
    var i = TEHSILS.findIndex(function (x) { return x.district === districtKey && (sq(x.en) === want || sq(x.key) === want); });
    return i >= 0 ? i : null;
  }

  function TK(el, props) {
    var self = this;
    this.el = el;
    var linked = districtByKey(props.district), linkedT = linkedTehsil(linked ? linked.key : null, props.tehsil);
    var saved = SSR ? null : readSaved();
    this.folded = saved ? saved.folded : props.englishFirst || !props.campaign;
    this.step = saved ? saved.step : linked ? (linkedT != null ? 'tehsil' : 'khata') : 'district';
    this.d = saved ? saved.d : linked ? linked.key : null;
    this.t = saved ? saved.t : linkedT;
    this.c = saved ? saved.c : null;
    this.q = ''; this.mapKey = saved ? saved.mapKey : 'zn'; this.gpsOn = false; this.atLand = false; this.card = null; this.pendingScroll = null;
    this.gps = null; this.minis = {}; this.cardFor = null;
    if (SSR) return;
    el.addEventListener('click', function (e) { self.click(e); });
    el.addEventListener('input', function (e) { if (e.target.id === 'tk-q') { self.q = e.target.value; self.render(); } });
    var again = function () { if (self.snap) writeSaved(self.snap); };
    W.addEventListener('hashchange', again); W.addEventListener('popstate', again);
    var open = function () { self.folded = false; if (!(self.step === 'district' || !self.d)) { } else self.step = 'district'; self.pendingScroll = 'teesra-khata'; self.render(); };
    var map = function () { self.folded = true; self.pendingScroll = 'soil-map'; self.render(); };
    this.render();
    if (W.__vankhata === 'map') map();
    if (W.__vankhata === 'open') open();
    W.__vankhata = undefined; W.__vankhataReady = true;
    W.addEventListener('vankhata:open', open); W.addEventListener('vankhata:map', map);
  }
  TK.prototype.dist = function () { return districtByKey(this.d); };
  TK.prototype.dCells = function () { var d = this.d; if (!d) return []; if (this._dc && this._dcKey === d) return this._dc; this._dcKey = d; this._dc = GRID.cells.map(function (_, i) { return i; }).filter(function (i) { return GRID.cells[i].dist === d; }); return this._dc; };
  TK.prototype.tehsils = function () { var d = this.d; return TEHSILS.map(function (x, i) { return { x: x, i: i }; }).filter(function (r) { return r.x.district === d; }).sort(function (a, b) { return b.x.n - a.x.n; }); };
  TK.prototype.square = function () {
    var d = this.d, t = this.t, c = this.c, dCells = this.dCells();
    if (!d) return null;
    if (c != null && GRID.cells[c].dist === d) return c;
    var pool = t != null ? dCells.filter(function (i) { return CELL_TEHSIL[i][0] === t; }) : dCells, from = pool.length ? pool : dCells;
    return from.reduce(function (a, b) { return GRID.cells[b].n > GRID.cells[a].n ? b : a; }, from[0]);
  };
  TK.prototype.gpsScope = function () {
    var d = this.d, t = this.t;
    return d && t != null && TEHSILS[t] && TEHSILS[t].district === d ? { district: d, tehsil: TEHSILS[t].en, cells: this.dCells().filter(function (i) { return CELL_TEHSIL[i][0] === t; }) } : null;
  };
  TK.prototype.setPlace = function (d, t, c) { if (d !== this.d || t !== this.t || c !== this.c) this.card = null; this.d = d; this.t = t; this.c = c; };
  TK.prototype.go = function (s) { var self = this; this.step = s; this.render(); raf(function () { var top = self.el.querySelector('.tk-in'); if (top) top.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); };
  TK.prototype.pickDistrict = function (key, ti, ci) { this.setPlace(key, ti == null ? null : ti, ci == null ? null : ci); this.go(ti != null ? 'tehsil' : 'khata'); };
  TK.prototype.shareText = function () {
    var dist = this.dist(), t = this.t;
    return dist ? KHATA_UR.myKhata + ': ' + urName(dist.key) + (t != null ? '، ' + TEHSILS[t].ur : '') + '۔ ' + KHATA_UR.ask + ': https://www.van.com.pk/soil.html?district=' + encodeURIComponent(dist.key) + '&from=mitti-wa' + (t != null ? '#tehsil=' + encodeURIComponent(TEHSILS[t].en) : '') : '';
  };
  TK.prototype.vanText = function () {
    var dist = this.dist(), square = this.square(), t = this.t;
    if (!dist || square == null) return '';
    var cell = GRID.cells[square], vals = cellVals(square);
    var tIdx = t != null ? t : CELL_TEHSIL[square][0] >= 0 ? CELL_TEHSIL[square][0] : null;
    var lat = ((cell.y + 0.5) * GRID.deg).toFixed(2), lon = ((cell.x + 0.5) * GRID.deg).toFixed(2);
    function row(k) {
      var v = vals[k] == null ? null : vals[k], b = band(k, v);
      var word = k === 'ph' ? (phWord(v) || {}).en : k === 'ec' ? undefined : b ? SOIL_BAND_LABEL[b] : undefined;
      return READING_UR[k].en + ': ' + fmtSafe(k, v) + (v != null && READING_UR[k].unit ? ' ' + READING_UR[k].unit : '') + (v != null && word ? ' (' + word + ')' : '');
    }
    return ['Hello VAN. My soil card from the Soil Atlas (Teesra Khata):', 'District: ' + dist.name, 'Tehsil: ' + (tIdx != null ? TEHSILS[tIdx].en : 'not known'),
      'Area: a square of about 6,500 acres around ' + lat + ' N, ' + lon + ' E, ' + thousands(cell.n) + ' samples']
      .concat(ROWS.concat(['ph', 'ec']).map(row))
      .concat([READING_UR.s.en + ': not tested in this survey', 'These are the area readings of the Punjab government soil testing programme, about 2016 to 2018, not a test of my field. Please advise.']).join('\n');
  };
  TK.prototype.share = function () {
    var self = this, card = this.card, text = this.shareText();
    var fallback = function () { W.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); };
    try {
      if (card && navigator.canShare) {
        fetch(card).then(function (r) { return r.blob(); }).then(function (blob) {
          var file = new File([blob], 'teesra-khata.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) return navigator.share({ files: [file], text: text });
          fallback();
        }).catch(fallback);
        return;
      }
    } catch (e) { }
    fallback();
  };
  TK.prototype.html = function () {
    var self = this, step = this.step, dist = this.dist(), gpsOn = this.gpsOn, d = this.d, t = this.t;
    this.miniDefs = {};
    if (this.folded) {
      return '<section class="tk-fold" id="teesra-khata"><div class="tk-fold-in"><span class="tk-name urdu">' + esc(KHATA_UR.name) + '</span><span class="k-cap">Teesra Khata · your area’s soil account, in Urdu</span><button type="button" class="btn btn--small btn--amber sa-push" data-t="unfold"><span class="urdu">' + esc(KHATA_UR.open) + '</span></button></div></section>';
    }
    var stepNo = STEPS.indexOf(step), tObj = t != null ? TEHSILS[t] : null, square = this.square(), sq = square != null ? GRID.cells[square] : null, sqT = square != null ? CELL_TEHSIL[square] : null;
    var dVals = d ? districtVals(d) : {};
    var h = '<section class="tk" id="teesra-khata"><div class="tk-in"><div class="tk-head"><span class="tk-name urdu">' + esc(KHATA_UR.name) + '</span><span class="k-cap">Teesra Khata · the third ledger</span>'
      + '<button type="button" class="tk-link sa-push" data-t="fold"><span class="urdu">' + esc(KHATA_UR.fold) + '</span> · see the whole Punjab Soil Atlas ↓</button></div>'
      + '<div class="tk-steps" aria-hidden="true">' + STEPS.map(function (s, i) { return '<i' + (i <= stepNo ? ' class="on"' : '') + '></i>'; }).join('') + '</div>'
      + (stepNo > 0 && !gpsOn ? '<button type="button" class="tk-link" data-t="back">← <span class="urdu">' + esc(KHATA_UR.back) + '</span></button>' : '');
    if (step === 'district') {
      var s = this.q.trim().toLowerCase(), qq = this.q.trim();
      h += '<div class="tk-screen" id="tk-district"><button type="button" class="btn tk-btn ' + (this.atLand ? 'tk-btn--on' : 'tk-btn--ghost') + '" data-tk="atland" data-t="atland" aria-pressed="' + this.atLand + '"><span class="urdu" dir="rtl">' + esc(GPS_UR.atMyLandNow) + '</span><span class="tk-btn-en">I am at my land now</span></button>'
        + (this.atLand ? '<p class="tk-en" data-tk="atland-hint" role="status">First pick your district and tehsil below. Then your location is read.</p>' : '')
        + '<h2 class="tk-h urdu">' + esc(KHATA_UR.yourDistrict) + '</h2><p class="tk-en">Your district? Search in Urdu or English, or pick your area on the map.</p>'
        + '<input id="tk-q" data-keep="tkq" class="sa-input tk-search" placeholder="ضلع کا نام · district name" value="' + at(this.q) + '" aria-label="Search your district"><div class="tk-list">'
        + DISTRICTS.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).filter(function (x) { return !s || x.name.toLowerCase().includes(s) || (DISTRICT_UR[x.key] || '').includes(qq); })
          .map(function (x) { return '<button type="button" class="tk-row" data-t="district" data-k="' + at(x.key) + '"><span><span class="tk-en-name">' + esc(x.name) + '</span> <span class="k-cap k-fig">' + thousands(x.summary.n) + ' samples</span></span><span class="urdu tk-ur-name">' + esc(DISTRICT_UR[x.key]) + '</span></button>'; }).join('')
        + '</div><p class="urdu tk-sub">' + esc(KHATA_UR.orTapMap) + '</p><p class="tk-en">Or pick your area on the map: it sets your district, tehsil and square.</p>'
        + '<div class="tk-mapwrap">' + this.mini('all', { idx: GRID.cells.map(function (_, i) { return i; }), sel: null, colourBy: 'neutral', borders: true, names: DISTRICT_NAMES, label: "Map of Punjab's soil squares, with district borders and names",
          onPick: function (i) { var tt = CELL_TEHSIL[i][0]; self.atLand = false; self.pickDistrict(GRID.cells[i].dist, tt >= 0 ? tt : null, i); } })
        + '<div class="tk-legend" data-tk="maplegend"><span><i style="background:#C9A77C"></i>survey squares, about 6,500 acres each</span><span><i style="background:#14231A;height:2px"></i>district border, drawn from the squares</span></div></div></div>';
    }
    if ((step === 'khata' || step === 'tehsil') && dist && !gpsOn) {
      h += '<div class="tk-screen" id="tk-district"><span class="k-cap">District · ضلع</span><h2 class="tk-h urdu">' + esc(KHATA_UR.districtKhata(urName(dist.key))) + '</h2><p class="tk-en">' + esc(dist.name) + ' · ' + thousands(dist.summary.n) + ' samples · the district median</p>'
        + khataHtml(dVals) + '<p class="urdu tk-survey">' + esc(KHATA_UR.survey) + '</p><p class="tk-en">This is the Punjab government’s soil testing programme, about 2016 to 2018. It is your area’s account, not your field’s.</p></div>';
      var ts = this.tehsils();
      h += '<div class="tk-screen" id="tk-tehsil"><h2 class="tk-h urdu">' + esc(KHATA_UR.setTehsil) + '</h2>' + (this.atLand ? '<p class="tk-en" data-tk="atland-hint2" role="status">Pick your tehsil. Then your location is read.</p>' : '')
        + '<p class="tk-en">' + esc(dist.name) + ' has ' + ts.length + ' tehsils in the survey, each with its own sample count.</p><div class="tk-list">'
        + ts.map(function (r) { return '<button type="button" class="tk-row' + (r.i === t ? ' on' : '') + '" data-t="tehsil" data-k="' + r.i + '" aria-pressed="' + (r.i === t) + '"><span><span class="tk-en-name">' + esc(r.x.en) + '</span> <span class="k-cap k-fig">' + thousands(r.x.n) + ' samples</span></span><span class="urdu tk-ur-name">' + esc(r.x.ur) + '</span></button>'; }).join('') + '</div>';
      if (tObj) h += '<h3 class="tk-h tk-h3 urdu">' + esc(KHATA_UR.tehsilKhata(tObj.ur)) + '</h3><p class="tk-en">' + esc(tObj.en) + ' · ' + thousands(tObj.n) + ' samples · the tehsil median, with the district’s beside it</p>'
        + khataHtml(tObj.median, dVals) + '<p class="urdu tk-survey">' + esc(KHATA_UR.survey) + '</p><button type="button" class="btn tk-btn" data-t="seearea"><span class="urdu">' + esc(KHATA_UR.seeArea) + '</span><span class="tk-btn-en">See your area, a square of about 6,500 acres</span></button>';
      else h += '<p class="tk-en">Pick your tehsil to see its readings.</p>';
      h += '</div>';
    }
    if (step === 'tehsil' && dist && tObj && this.gpsScope()) h += '<div data-gps-slot></div>';
    if (step === 'square' && dist && sq && square != null) {
      var mk = this.mapKey, dCells = this.dCells();
      h += '<div class="tk-screen"><h2 class="tk-h urdu">' + esc(KHATA_UR.yourArea) + '</h2><p class="tk-en">Pick the square nearest your fields. Each square is about 6,500 acres, the median of the samples inside it.</p><div class="tk-seg" role="tablist">'
        + ['zn', 'p', 'k', 'ph'].map(function (k) { return '<button type="button" role="tab" aria-selected="' + (k === mk) + '" class="sa-chip' + (k === mk ? ' on' : '') + '" data-t="mapkey" data-k="' + k + '">' + esc(READING_UR[k].en) + ' · <span class="urdu">' + esc(READING_UR[k].ur) + '</span></button>'; }).join('')
        + '</div><div class="tk-mapwrap">' + this.mini('sq', { idx: dCells, sel: square, colourBy: mk, label: 'Soil squares of ' + dist.name + ', coloured by ' + READING_UR[mk].en, onPick: function (i) { var tt = CELL_TEHSIL[i][0]; self.setPlace(self.d, tt >= 0 ? tt : null, i); self.render(); } })
        + '<div class="tk-legend">' + ['critical', 'weak', 'average', 'moderate', 'healthy'].map(function (b) { return '<span><i style="background:' + SOIL_BAND_COLOR[b] + '"></i><span class="urdu">' + esc(BAND_UR[b]) + '</span> ' + SOIL_BAND_LABEL[b] + '</span>'; }).join('')
        + '<span><i style="background:#CFCFCF"></i><span class="urdu">' + esc(KHATA_UR.noReading) + '</span> no reading</span><span><i style="background:transparent;outline:2px solid #14231A"></i>your square</span></div></div>'
        + '<p class="tk-en">' + esc(sqT && sqT[0] >= 0 ? 'Square in ' + TEHSILS[sqT[0]].en + ' tehsil' + (sqT[1] < 60 ? ', and partly in a neighbouring tehsil' : '') : 'Square in ' + dist.name) + ' · ' + thousands(sq.n) + ' samples</p>'
        + (sqT && sqT[0] < 0 ? '<p class="urdu tk-note">' + esc(KHATA_UR.border) + '</p>' : '')
        + (sq.n < 10 ? '<p class="urdu tk-note">' + esc(KHATA_UR.fewSamples(sq.n)) + ' <span class="tk-en" dir="ltr">Few samples in this square (' + sq.n + '), so read it with care.</span></p>' : '')
        + khataHtml(cellVals(square), dVals);
      var vs = dCells.map(function (i) { return GRID.cells[i][mk]; }).filter(function (v) { return v != null; });
      if (vs.length) {
        var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
        h += '<div class="tk-compare"><p class="urdu">' + esc(KHATA_UR.rangeLine(urName(dist.key), READING_UR[mk].ur, fmtSafe(mk, lo), fmtSafe(mk, hi))) + '</p><p class="tk-en">Across ' + dCells.length + ' squares in ' + esc(dist.name) + ', ' + esc(READING_UR[mk].en.toLowerCase()) + ' runs from ' + fmtSafe(mk, lo) + ' to ' + fmtSafe(mk, hi) + (READING_UR[mk].unit ? ' ' + esc(READING_UR[mk].unit) : '') + '.</p></div>';
      }
      h += '<p class="urdu tk-strong">' + esc(KHATA_UR.averageNotField) + '</p><button type="button" class="btn tk-btn" data-t="makecard"><span class="urdu">' + esc(KHATA_UR.makeCard) + '</span><span class="tk-btn-en">Make my soil card</span></button></div>';
    }
    if (step === 'card' && dist) {
      var vt = this.vanText(), card = this.card;
      h += '<div class="tk-screen"><h2 class="tk-h urdu">' + esc(KHATA_UR.myKhata) + '</h2><p class="tk-en">Your soil card, sized for WhatsApp. No product and no price.</p>'
        + (card ? '<img class="tk-card" src="' + card + '" alt="' + at('Soil card for ' + dist.name) + '">' : '<div class="tk-card tk-card-wait"></div>')
        + '<button type="button" class="btn tk-btn tk-wa" data-t="share"><span class="urdu">' + esc(KHATA_UR.share) + '</span><span class="tk-btn-en">Send on WhatsApp</span></button>'
        + (vt ? '<a class="btn tk-btn tk-wa tk-wa-van" href="' + at(wa(vt)) + '" target="_blank" rel="noopener"><span class="tk-van">Send my soil card to VAN</span><span class="tk-btn-en">VAN’s WhatsApp, with your area and its readings</span></a>' : '')
        + (card ? '<a class="tk-link" href="' + card + '" download="' + at('teesra-khata-' + dist.key.toLowerCase().replace(/\s+/g, '-') + '.png') + '"><span class="urdu">' + esc(KHATA_UR.saveImage) + '</span> · save the image</a>' : '')
        + '<button type="button" class="btn tk-btn" data-t="plan"><span class="urdu">' + esc(KHATA_UR.planButton) + '</span><span class="tk-btn-en">See the wheat plan by your soil</span></button></div>';
    }
    if (step === 'plan' && dist) h += planHtml(dist.key, dist.name, t != null && TEHSILS[t] && TEHSILS[t].district === dist.key ? TEHSILS[t].key : null);
    return h + '</div></section>';
  };
  TK.prototype.mini = function (id, o) { this.miniDefs[id] = o; return '<canvas class="tk-map" data-mini="' + id + '" role="img" aria-label="' + at(o.label) + '"></canvas>'; };
  TK.prototype.render = function () {
    var self = this;
    // the GPS grid card: kept while its district and tehsil stay, made afresh when they change
    var scope = !this.folded && this.step === 'tehsil' && this.dist() && this.t != null ? this.gpsScope() : null;
    var key = scope ? this.d + '|' + this.t : null;
    if (this.gps && this.gps.key !== key) { var old = this.gps; this.gps = null; old.destroy(); this.gpsOn = false; }
    if (key && !this.gps) {
      var auto = this.atLand;
      this.gps = new GpsCard(key, scope, { autoLocate: auto, onAutoLocate: function () { self.atLand = false; },
        onActive: function (on) { if (self.gpsOn !== on) { self.gpsOn = on; if (self.gps) self.render(); } },
        onDistrictTehsil: function () { self.gpsOn = false; self.setPlace(self.d, null, null); self.go('district'); } });
    }
    var oldMinis = this.minis;
    paint(this.el, this.html());
    this.minis = {};
    Object.keys(this.miniDefs).forEach(function (id) {
      var m = oldMinis[id] && oldMinis[id].o.label === self.miniDefs[id].label ? oldMinis[id] : new MiniMap(self.miniDefs[id]);
      m.o = self.miniDefs[id]; self.minis[id] = m;
      var cv = self.el.querySelector('canvas[data-mini="' + id + '"]'); if (cv) m.mount(cv);
    });
    var slot = this.el.querySelector('[data-gps-slot]');
    if (slot && this.gps) { slot.replaceWith(this.gps.el); if (!this.gps.started) this.gps.start(); }
    this.snap = { folded: this.folded, step: this.step, d: this.d, t: this.t, c: this.c, mapKey: this.mapKey };
    writeSaved(this.snap);
    // the soil card image, made when the card step shows
    var dist = this.dist(), square = this.square();
    if (this.step === 'card' && dist && square != null && !this.card) {
      var want = dist.key + '|' + square + '|' + this.t;
      if (this.cardFor !== want) {
        this.cardFor = want;
        var tt = this.t != null ? TEHSILS[this.t] : null;
        drawCard({ d: urName(dist.key), t: tt ? tt.ur : undefined }, cellVals(square), GRID.cells[square].n).then(function (u) { if (self.cardFor === want && self.step === 'card') { self.card = u; self.render(); } });
      }
    } else if (this.step !== 'card') this.cardFor = null;
    if (this.pendingScroll) {
      var ps = this.pendingScroll; this.pendingScroll = null;
      raf(function () { var e = document.getElementById(ps); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); if (ps === 'teesra-khata') { var q = document.getElementById('tk-q'); if (q) q.focus({ preventScroll: true }); } });
    }
  };
  TK.prototype.click = function (e) {
    var b = e.target.closest('[data-t]'); if (!b || !this.el.contains(b)) return;
    var a = b.getAttribute('data-t'), self = this;
    if (a === 'unfold') { this.folded = false; this.go(this.step); }
    else if (a === 'fold') { this.folded = true; this.render(); raf(function () { var m = document.getElementById('soil-map'); if (m) m.scrollIntoView({ block: 'start' }); }); }
    else if (a === 'back') { if (this.step === 'tehsil') { this.setPlace(this.d, null, null); this.go('khata'); } else this.go(STEPS[Math.max(0, STEPS.indexOf(this.step) - 1)]); }
    else if (a === 'atland') { this.atLand = !this.atLand; this.render(); }
    else if (a === 'district') this.pickDistrict(b.getAttribute('data-k'));
    else if (a === 'tehsil') { this.setPlace(this.d, +b.getAttribute('data-k'), null); this.step = 'tehsil'; this.pendingScroll = 'gps-card'; this.render(); }
    else if (a === 'seearea') { this.setPlace(this.d, this.t, null); this.go('square'); }
    else if (a === 'mapkey') { this.mapKey = b.getAttribute('data-k'); this.render(); }
    else if (a === 'makecard') this.go('card');
    else if (a === 'plan') this.go('plan');
    else if (a === 'share') this.share();
  };

  /* The wheat bundle screen (Plan in TeesraKhata.tsx). */
  var PARAM_UR = { P2O: { ur: 'فاسفورس', en: 'phosphorus' }, K2O: { ur: 'پوٹاش', en: 'potash' }, Zn: { ur: 'زنک', en: 'zinc' }, B: { ur: 'بوران', en: 'boron' },
    OM: { ur: 'نامیاتی مادہ', en: 'organic matter' }, Fe: { ur: 'آئرن', en: 'iron' }, Cu: { ur: 'کاپر', en: 'copper' }, Mn: { ur: 'مینگنیز', en: 'manganese' }, pH: { ur: 'pH', en: 'pH' } };
  function planHtml(dist, distName, tehsilKey) {
    var profile = RG.regionalProfile(dist), inputs = (profile && profile.bands) || {};
    var totals = PC.calcPlan(CP.COST_PLANS.wheat, 1, inputs, 'wheat');
    var q = {}; CP.COST_PLANS.wheat.filter(function (r) { return r.slug; }).forEach(function (r) { q[r.slug] = r.qtyPerAcre; });
    var bumps = SA.computeSoilBumps(inputs, q, 'wheat');
    var pShort = !!profile && profile.bands.P2O !== undefined && profile.bands.P2O !== 'healthy';
    var lines = [];
    totals.lines.forEach(function (l) {
      if (!l.slug || !bumps[l.slug]) return;
      var params = bumps[l.slug].parameters.filter(function (x, i, a) { return a.indexOf(x) === i; }), up = l.soilBumpQtyPerAcre > 0;
      var named = params.filter(function (x) { return (inputs[x] === 'healthy') !== up; });
      var ur = named.map(function (x) { return PARAM_UR[x] ? PARAM_UR[x].ur : x; }).join('، '), en = named.map(function (x) { return PARAM_UR[x] ? PARAM_UR[x].en : x; }).join(', ');
      if (up) lines.push({ ur: l.product + ' بڑھتا ہے: ' + ur + ' کی ریڈنگ کی وجہ سے۔', en: l.product + ' goes up, for the ' + en + ' reading.' });
      else if (l.soilBumpQtyPerAcre < 0) lines.push({ ur: l.product + ' کم ہوتا ہے: ' + ur + ' پوری ہے۔', en: l.product + ' comes down: ' + en + ' reads Healthy.' });
    });
    if (totals.swaps.length) lines.push({ ur: KHATA_UR.vitalUreaPh, en: 'In high-pH ground, Vital Urea (sulfur coated) is better.' });
    totals.advisories.forEach(function (a) { if (a.parameter === 'EC') lines.push({ ur: KHATA_UR.kallar, en: 'Salty ground (EC 4 or more): advice first, no extra bag.' }); });
    var changes = totals.swaps.length > 0 || totals.lines.some(function (l) { return l.slug && bumps[l.slug] && l.soilBumpQtyPerAcre !== 0; });
    return '<div class="tk-screen"><h2 class="tk-h urdu">' + esc(KHATA_UR.planTitle) + '</h2><p class="tk-en">' + esc(distName) + ' district</p>'
      + '<div class="tk-bundle"><p class="urdu tk-strong">' + esc(KHATA_UR.bundle) + '</p><p class="urdu tk-survey">' + esc(KHATA_UR.bundleNote) + '</p><p class="tk-en">VAN’s minimum wheat bundle, per acre; the soil reading adds to it</p>'
      + '<table><tbody><tr><td>Green Phosphate</td><td class="num">35 kg</td></tr><tr><td>Vital Urea</td><td class="num">25 kg</td></tr><tr><td>Vital Potash</td><td class="num">10 kg</td></tr></tbody></table>'
      + (pShort ? '<p class="tk-bline">' + urLine(KHATA_UR.pShort) + '<span class="tk-en">Phosphorus is short in your ground: in the bundle, Green Phosphate goes up to 50 kg (1 bag).</span></p>' : '')
      + '<p class="tk-en" data-bundle-vs-calc>The bundle is VAN’s minimum for this season. The calculator below uses VAN’s recommended wheat plan, so its Green Phosphate is a different figure.</p></div>'
      + '<div class="tk-calc"><p class="urdu tk-strong">' + esc(KHATA_UR.calcTitle) + '</p><p class="urdu tk-strong">' + esc(KHATA_UR.planLine) + '</p><p class="urdu tk-survey">' + esc(KHATA_UR.calcExplain) + '</p>'
      + '<p class="tk-en">This is VAN’s recommended wheat plan. Your district’s soil makes these changes in it; the calculator gives the quantity.</p>'
      + (changes ? '<p class="tk-bline">' + urLine(KHATA_UR.changesLead) + '<span class="tk-en">The products change with the nutrients in the soil reading:</span></p>' : '')
      + '<ul class="tk-adds">' + lines.map(function (l) { return '<li>' + urLine(l.ur) + '<span class="tk-en">' + esc(l.en) + '</span></li>'; }).join('') + '</ul>'
      + (!lines.length ? '<p class="tk-en">Your district’s figures change nothing in the calculator’s plan.</p>' : '')
      + '<p class="urdu tk-survey">' + esc(KHATA_UR.calcDistrict) + '</p><p class="tk-en">The calculator reads your district, not your own land.</p></div>'
      + '<a class="btn btn--amber tk-btn" href="' + at(real('#/crops/wheat?district=' + encodeURIComponent(dist) + (tehsilKey ? '#tehsil=' + encodeURIComponent(tehsilKey) : ''))) + '"><span class="urdu">' + esc(KHATA_UR.planButton) + '</span><span class="tk-btn-en">Open the wheat calculator with your district filled in</span></a>'
      + '<p class="tk-en">Price shows only inside the calculator. For your own field’s soil test, contact <a href="' + real('#/lab') + '">VAN Lab</a> · <span class="urdu" dir="rtl">' + vanLabNowrap(KHATA_UR.ownTest) + '</span></p></div>';
  }

  /* ================= The GPS grid card (components/soil/GpsCard.tsx) ================= */
  var NET_MSG = 'The soil card could not be downloaded. Check your internet connection and try again.';
  var OUTSIDE_MSG = 'Your location is outside Punjab, so the Punjab soil testing programme has no card for it. If your land is in Punjab, find it another way above.';
  var GPS_SAVE = 'vanGpsCard', restoreTried = false;
  function clearSaved() {
    try { var st = history.state; if (st && typeof st === 'object' && GPS_SAVE in st) { var rest = Object.assign({}, st); delete rest[GPS_SAVE]; history.replaceState(rest, ''); } } catch (e) { }
  }
  var VAL_KEYS = ['p', 'k', 'zn', 'om', 'b', 'ph', 'ec'];
  function dName(key) { var d = districtByKey(key); return d ? d.name : key; }
  function districtUr(key) { return DISTRICT_UR[key] || dName(key); }
  function tehsilUr(district, en) { if (!en) return ''; var t = TEHSILS.find(function (x) { return x.district === district && x.en === en; }); return t ? t.ur : en; }
  function ltr(t) { return /[A-Za-z0-9]/.test(t) ? '⁦' + t + '⁩' : t; }
  function fmtKm(r) { return Number.isInteger(r) ? String(r) : r.toFixed(1); }
  function fmtNear(k) { return k < 1 ? 'less than 1 km' : Math.round(k) + ' km'; }
  function squareAcres(lat) { var kmDeg = 111.32 * 0.05; return kmDeg * kmDeg * Math.cos(lat * Math.PI / 180) * 247.105; }

  /* FineMap: the card lattice around a centre (points about 1 km apart). */
  function drawFine(cv, o) {
    var width = Math.min(520, (cv.parentElement && cv.parentElement.clientWidth) || 360);
    o.w = width;
    var dpr = W.devicePixelRatio || 1;
    cv.width = width * dpr; cv.height = width * dpr; cv.style.width = width + 'px'; cv.style.height = width + 'px';
    var g = cv.getContext('2d'); if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var center = o.center, kx = 111.32 * Math.cos((center.lat * Math.PI) / 180), ky = 110.57, s = width / (2 * o.halfKm);
    var Xf = function (lon) { return width / 2 + (lon - center.lon) * kx * s; }, Yf = function (lat) { return width / 2 - (lat - center.lat) * ky * s; };
    g.fillStyle = '#F3EEE2'; g.fillRect(0, 0, width, width);
    var cell = o.cardMap ? Math.max(1.5, Math.min(6, 0.3 * s)) : Math.max(2, Math.min(28, 0.9 * s));
    g.fillStyle = o.cardMap ? '#D9C3A0' : '#C9A77C';
    o.points.forEach(function (p) {
      var ll = GC.latticePos(p.gi, p.gj), x = Xf(ll.lon), y = Yf(ll.lat);
      if (x < -cell || y < -cell || x > width + cell || y > width + cell) return;
      g.fillRect(x - cell / 2, y - cell / 2, cell, cell);
    });
    var pin = o.pin;
    if (o.square && pin) {
      var dd = GRID.deg, sx = Math.floor(pin.lon / dd) * dd, sy = Math.floor(pin.lat / dd) * dd;
      g.strokeStyle = '#171A16'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(Xf(sx), Yf(sy + dd), Xf(sx + dd) - Xf(sx), Yf(sy) - Yf(sy + dd)); g.setLineDash([]);
    }
    if (pin && o.accKm) { g.fillStyle = 'rgba(200,50,60,.10)'; g.strokeStyle = '#C8323C'; g.lineWidth = 2; g.beginPath(); g.arc(Xf(pin.lon), Yf(pin.lat), o.accKm * s, 0, Math.PI * 2); g.fill(); g.stroke(); }
    if (pin && o.circleKm) { g.fillStyle = 'rgba(0,89,148,.12)'; g.strokeStyle = '#005994'; g.lineWidth = 2.5; g.beginPath(); g.arc(Xf(pin.lon), Yf(pin.lat), o.circleKm * s, 0, Math.PI * 2); g.fill(); g.stroke(); }
    if (o.cardMap) {
      var placed = [], steps = [1, 2, 5, 10, 20, 50], bar = steps.find(function (k) { return k * s >= 36; }) || 50;
      var bx = width - 14 - bar * s, by = width - 12;
      placed.push([bx - 6, by - 22, width - 2, width - 2], [width - 34, 4, width - 2, 52]);
      if (pin && o.circleKm) {
        var a = o.circleKm * s * 0.72, cx = Xf(pin.lon) + a, cy = Yf(pin.lat) - a;
        if (cx > 20 && cx < width - 40 && cy > 56 && cy < width - 30) {
          var tx = fmtKm(o.circleKm) + ' km'; g.font = MAP_LATIN(12); var tw = g.measureText(tx).width;
          placed.push([cx - tw / 2 - 3, cy - 13, cx + tw / 2 + 3, cy + 3]); haloText(g, tx, cx, cy, MAP_LATIN(12));
        }
      }
      (o.labels || []).forEach(function (l) {
        var x = Xf(l.lon), y = Yf(l.lat);
        if (x < 6 || y < 6 || x > width - 6 || y > width - 6) return;
        g.fillStyle = '#171A16'; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill();
        g.font = MAP_LATIN(10);
        var tw2 = g.measureText(l.name).width, left = Math.max(2, Math.min(width - 2 - tw2 - 6, x - tw2 / 2 - 3));
        var box = [left, y - 20, left + tw2 + 6, y - 6];
        if (box[1] < 2 || !boxFree(placed, box)) { box = [left, y + 6, left + tw2 + 6, y + 20]; if (box[3] > width - 2 || !boxFree(placed, box)) return; }
        placed.push(box); haloText(g, l.name, (box[0] + box[2]) / 2, box[3] - 3, MAP_LATIN(10));
      });
      g.strokeStyle = '#171A16'; g.lineWidth = 3; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bar * s, by); g.stroke();
      g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, by - 5); g.lineTo(bx, by + 2); g.moveTo(bx + bar * s, by - 5); g.lineTo(bx + bar * s, by + 2); g.stroke();
      haloText(g, bar + ' km', bx + bar * s / 2, by - 6, MAP_LATIN(11));
      var nx = width - 18, ny = 30;
      g.fillStyle = '#171A16'; g.beginPath(); g.moveTo(nx, ny - 16); g.lineTo(nx - 6, ny); g.lineTo(nx + 6, ny); g.closePath(); g.fill();
      haloText(g, 'N', nx, ny + 14, MAP_LATIN(11));
    } else if (o.labels) {
      g.font = '600 11px "Public Sans", sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
      var pl = [];
      o.labels.forEach(function (l) {
        var x = Xf(l.lon), y = Yf(l.lat) - 10, hw = g.measureText(l.name).width / 2 + 3, box = [x - hw, y - 12, x + hw, y + 3];
        if (box[0] < 2 || box[1] < 2 || box[2] > width - 2 || box[3] > width - 2) return;
        if (pl.some(function (b) { return box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]; })) return;
        pl.push(box); g.strokeStyle = 'rgba(243,238,226,.9)'; g.lineWidth = 3; g.strokeText(l.name, x, y); g.fillStyle = '#171A16'; g.fillText(l.name, x, y);
      });
    }
    if (pin) { g.fillStyle = '#C8323C'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(Xf(pin.lon), Yf(pin.lat), 7, 0, Math.PI * 2); g.fill(); g.stroke(); }
  }
  function fineClick(e, cv, o) {
    if (!o.onPick) return;
    var r = cv.getBoundingClientRect(), w = o.w || 360, s = w / (2 * o.halfKm), kx = 111.32 * Math.cos((o.center.lat * Math.PI) / 180), ky = 110.57;
    var x = (e.clientX - r.left) * (w / r.width), y = (e.clientY - r.top) * (w / r.height);
    o.onPick({ lat: o.center.lat - (y - w / 2) / (ky * s), lon: o.center.lon + (x - w / 2) / (kx * s) });
  }
  var DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

  function GpsCard(key, scope, cb) {
    this.key = key; this.scope = scope; this.cb = cb; this.alive = true; this.reqSeq = 0; this.searchSeq = 0; this.restoring = false;
    this.screen = 'ask'; this.pin = null; this.acc = null; this.card = null; this.ri = 0; this.fixedUc = null; this.outside = false; this.lineKm = null;
    this.msg = null; this.retry = null; this.points = []; this.center = null; this.half = 6; this.q = ''; this.hits = []; this.searchFailed = false; this.answered = null;
    this.allUcs = null; this.paste = ''; this.showSquare = false; this.labels = []; this.cardLabels = []; this.near = [];
    this.scopeKey = scope ? scope.district + '|' + scope.tehsil : '';
    this.el = document.createElement('div'); this.el.className = 'gps'; this.el.id = 'gps-card';
    var self = this;
    this.el.addEventListener('click', function (e) { self.click(e); });
    this.el.addEventListener('input', function (e) {
      var g = e.target.getAttribute('data-gps');
      if (g === 'q') self.search(e.target.value);
      else if (g === 'pastebox') { self.paste = e.target.value; self.render(); }
      else if (g === 'radius') { self.ri = Number(e.target.value); self.render(); }
    });
    this.mini = null;
  }
  GpsCard.prototype.start = function () {
    var self = this; this.started = true;
    this.render();
    // Back from the wheat calculator brings the card back (once per page visit).
    if (!restoreTried) {
      restoreTried = true;
      try {
        var nav = performance.getEntriesByType('navigation')[0], st = history.state, s = st && typeof st === 'object' ? st[GPS_SAVE] : null;
        if (s && s.sc !== this.scopeKey) clearSaved();
        else if (nav && nav.type === 'back_forward' && s && Number.isInteger(s.gi) && Number.isInteger(s.gj)) {
          var p = s.pin || GC.latticePos(s.gi, s.gj);
          this.restoring = true;
          (s.uc ? GC.ucById(s.uc).catch(function () { return null; }) : Promise.resolve(null)).then(function (uc) { return self.openCard(p, uc, s.ri | 0); }).then(function () { self.restoring = false; }, function () { self.restoring = false; });
        }
      } catch (e) { }
    }
    if (this.cb.autoLocate) { this.cb.onAutoLocate(); this.locate(); }
  };
  GpsCard.prototype.destroy = function () { this.alive = false; this.cb.onActive(false); clearSaved(); };
  GpsCard.prototype.setScreen = function (s) { if (!this.alive) return; this.screen = s; this.cb.onActive(s !== 'ask'); };
  GpsCard.prototype.go = function (s) { var self = this; this.reqSeq++; this.setScreen(s); this.msg = null; this.retry = null; this.render(); raf(function () { self.el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); };
  GpsCard.prototype.failed = function (again, stay) { if (!stay) this.setScreen('ask'); this.msg = NET_MSG; this.retry = again; this.render(); };
  GpsCard.prototype.loadAround = function (p) {
    var self = this;
    return GC.loadIndex().then(function (idx) {
      var sq = Math.floor(p.lon / idx.deg) + ',' + Math.floor(p.lat / idx.deg), ds = idx.sq[sq] || [], all = [];
      return ds.reduce(function (pr, d) { return pr.then(function () { return GC.districtPoints(d).then(function (pts) { all.push.apply(all, pts); }); }); }, Promise.resolve()).then(function () { self.points = all; });
    });
  };
  GpsCard.prototype.openCard = function (p, uc, startRi) {
    var self = this, my = ++this.reqSeq; uc = uc || null; startRi = startRi || 0;
    var stale = function () { return my !== self.reqSeq || !self.alive; };
    this.pin = p; this.fixedUc = uc; this.showSquare = false; this.render();
    return (uc ? GC.cardAt(uc.gi, uc.gj) : GC.cardNear(p.lat, p.lon)).then(function (c) {
      if (stale()) return;
      if (!c) {
        self.card = null;
        return GC.inPakistan(p.lat, p.lon).then(function (a) { return a && GC.inPunjab(p.lat, p.lon); }).then(function (inside) {
          if (stale()) return;
          if (inside) self.go('thin');
          else { self.setScreen('ask'); self.msg = OUTSIDE_MSG; self.retry = null; self.render(); }
        });
      }
      return (uc ? Promise.resolve(false) : GC.inPunjab(p.lat, p.lon).then(function (x) { return !x; })).then(function (out) {
        if (stale()) return;
        self.outside = out;
        return (out ? GC.kmToPunjab(p.lat, p.lon) : Promise.resolve(null)).then(function (lk) {
          if (stale()) return;
          self.lineKm = lk; self.card = c; self.ri = Math.min(startRi, c.radii.length - 1);
          return self.loadAround(p).catch(function () { self.points = []; }).then(function () { if (stale()) return; self.go('card'); });
        });
      });
    }).catch(function () { if (!stale()) self.failed(function () { self.openCard(p, uc, startRi); }); });
  };
  GpsCard.prototype.locate = function () {
    var self = this;
    if (!('geolocation' in navigator)) { this.msg = 'This browser cannot give a location. Find your land another way above.'; this.retry = null; this.render(); return; }
    this.go('locating');
    var my = ++this.reqSeq, stale = function () { return my !== self.reqSeq || !self.alive; };
    navigator.geolocation.getCurrentPosition(function (g) {
      if (stale()) return;
      var p = { lat: g.coords.latitude, lon: g.coords.longitude };
      if (!(p.lat >= 27 && p.lat <= 35 && p.lon >= 68 && p.lon <= 76)) { self.setScreen('ask'); self.msg = OUTSIDE_MSG; self.retry = null; self.render(); return; }
      self.acc = g.coords.accuracy;
      if (g.coords.accuracy > 1000) {
        self.pin = p; self.center = p; self.half = Math.min(25, Math.max(4, Math.ceil(g.coords.accuracy / 1000) * 1.6));
        self.loadAround(p).then(function () { if (stale()) return; self.go('confirm'); }, function () { if (!stale()) self.failed(function () { self.locate(); }); });
      } else self.openCard(p);
    }, function (err) {
      if (stale()) return;
      self.setScreen('ask'); self.retry = null;
      self.msg = err.code === err.PERMISSION_DENIED ? 'Your location was not shared. Find your land another way above.' : 'Your location could not be read. Find your land another way above.';
      self.render();
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  };
  GpsCard.prototype.search = function (v) {
    var self = this; this.q = v; var n = ++this.searchSeq; this.render();
    var sc = this.scope;
    GC.searchUcs(v, 30, sc ? { district: sc.district, tehsil: sc.tehsil } : undefined).then(function (h) {
      if (n !== self.searchSeq) return; self.hits = h; self.searchFailed = false; self.answered = v; self.render();
    }, function () { if (n !== self.searchSeq) return; self.hits = []; self.searchFailed = true; self.answered = null; self.render(); });
  };
  GpsCard.prototype.pickUc = function (u) {
    var self = this, p = GC.latticePos(u.gi, u.gj);
    if (u.pin) {
      this.fixedUc = null; this.pin = null; this.center = p; this.half = 12;
      var my = ++this.reqSeq;
      this.loadAround(p).then(function () {
        if (my !== self.reqSeq || !self.alive) return;
        self.setScreen('mapfine'); self.retry = null;
        self.msg = 'The samples of ' + u.label + ' are spread over more than 15 km, so its card is built from your own pin: tap your land on the map.';
        self.render();
      }, function () { if (my === self.reqSeq && self.alive) self.failed(function () { self.pickUc(u); }, true); });
      return;
    }
    this.openCard(p, u);
  };
  GpsCard.prototype.pickSquare = function (i) {
    var self = this, c = GRID.cells[i], p = { lat: (c.y + 0.5) * GRID.deg, lon: (c.x + 0.5) * GRID.deg };
    this.pin = null; this.center = p; this.half = 6;
    var my = ++this.reqSeq;
    this.loadAround(p).then(function () { if (my !== self.reqSeq || !self.alive) return; self.go('mapfine'); },
      function () { if (my === self.reqSeq && self.alive) self.failed(function () { self.pickSquare(i); }, true); });
  };
  GpsCard.prototype.derived = function () {
    var self = this, scope = this.scope, allUcs = this.allUcs, q = this.q, hits = this.hits, answered = this.answered;
    var hasChak = !!allUcs && allUcs.some(function (u) { return GC.isChakLabel(u.label); });
    var chakFree = !!scope && !!allUcs && !hasChak, typedNumber = /\d/.test(q);
    var noChakHere = chakFree && typedNumber && (GC.searchKey(q).length < 2 || (answered === q && !hits.length));
    var typing = GC.searchKey(q).length >= 2 && !noChakHere;
    var shown = typing && (hits.length || answered !== q) ? hits : (allUcs || []);
    var examples = null;
    if (allUcs && allUcs.length) {
      var by = allUcs.slice().sort(function (a, b) { return b.samples - a.samples; });
      var named = by.filter(function (u) { return !GC.isChakLabel(u.label); }).map(function (u) { return u.label; }), chaks = by.filter(function (u) { return GC.isChakLabel(u.label); }).map(function (u) { return u.label; });
      var pair = hasChak ? [named[0] != null ? named[0] : chaks[1], chaks[0]] : [named[0], named[1]];
      examples = pair.filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' or ');
    }
    return { hasChak: hasChak, chakFree: chakFree, noChakHere: noChakHere, shown: shown, examples: examples };
  };
  GpsCard.prototype.vanText = function (radius, ucName, outsideKm) {
    var card = this.card;
    if (!card || !radius || !ucName) return '';
    function row(k) {
      var v = radius.vals[k] == null ? null : radius.vals[k], b = k === 'ec' || v == null ? undefined : bandOf(k, v);
      var word = k === 'ph' ? (phWord(v) || {}).en : k === 'ec' ? undefined : b ? SOIL_BAND_LABEL[b] : undefined;
      return READING_UR[k].en + ': ' + GC.cardText(k, v) + (v != null && READING_UR[k].unit ? ' ' + READING_UR[k].unit : '') + (v != null && word ? ' (' + word + ')' : '');
    }
    return ['Hello VAN. The soil card for my area from the Soil Atlas:',
      this.outside ? 'My land is near the border or outside Punjab. Punjab is ' + outsideKm + ' km away. The nearest area in the Punjab soil testing programme is Union Council ' + ucName.label + ', tehsil ' + (ucName.tehsil == null ? 'not known' : ucName.tehsil) + ', district ' + dName(ucName.district)
        : 'Union Council: ' + ucName.label + ', tehsil ' + (ucName.tehsil == null ? 'not known' : ucName.tehsil) + ', district ' + dName(ucName.district),
      'Card point: ' + card.lat.toFixed(3) + ' N, ' + card.lon.toFixed(3) + ' E (the card point nearest my land, about 1 km)',
      'Survey readings within ' + fmtKm(radius.r) + ' km: ' + thousands(radius.n) + ' samples']
      .concat(VAL_KEYS.map(row)).concat([READING_UR.s.en + ': not tested in this survey', 'These are area readings of the Punjab government soil testing programme, about 2016 to 2018, not a test of my field. Please advise.']).join('\n');
  };
  GpsCard.prototype.html = function () {
    var self = this, S = this.screen, scope = this.scope, msg = this.msg, retry = this.retry, dv = this.derived();
    var retryBtn = msg && retry ? '<button type="button" class="sa-chip" data-g="retry" data-gps="retry">Try again</button>' : '';
    var scopeLine = scope ? '<p class="tk-en gps-scope" data-gps="scope">Your tehsil: ' + esc(scope.tehsil) + ', ' + esc(dName(scope.district)) + '</p>' : '';
    var card = this.card, radius = card ? card.radii[this.ri] : null, fixedUc = this.fixedUc, ucName = fixedUc || (card ? card.uc : null), pin = this.pin;
    var h = S !== 'ask' ? '<button type="button" class="tk-link" data-g="toask">← Back to the question</button>' : '';
    this.fine = null;
    if (S === 'ask') {
      h += '<div class="tk-screen gps-ask"><h2 class="tk-h urdu">' + esc(GPS_UR.heading) + '</h2><p class="tk-en">The soil record of the land near you.</p>'
        + (msg ? '<p class="tk-en gps-msg" role="status" data-gps="askmsg">' + esc(msg) + '</p>' : '') + retryBtn
        + '<p class="urdu tk-sub gps-note">' + esc(GPS_UR.note) + '</p><p class="tk-en">The card is the reading of the area near your land. Your location is not checked, and it stays on your phone or computer.</p>'
        + '<p class="tk-en gps-or">' + esc(scope ? 'Now find your land in ' + scope.tehsil + ' tehsil. Each way is more exact than the one above it.' : 'Find your land. Each way is more exact than the one above it.') + '</p>'
        + '<div class="gps-ways"><button type="button" class="btn tk-btn gps-alt" data-g="search" data-gps="search"><span class="urdu">' + esc(dv.chakFree ? GPS_UR.searchUcNoChak : GPS_UR.searchUc) + '</span><span class="tk-btn-en">' + (dv.chakFree ? 'Search the Union Council' : 'Search the Union Council or chak number') + '</span></button>'
        + '<button type="button" class="btn tk-btn gps-alt" data-g="map" data-gps="map"><span class="urdu">' + esc(GPS_UR.clickMap) + '</span><span class="tk-btn-en">Click the place on the map</span></button>'
        + '<button type="button" class="btn tk-btn gps-alt" data-g="paste" data-gps="paste"><span class="urdu">' + esc(GPS_UR.pastePin) + '</span><span class="tk-btn-en">Paste a Google Maps pin</span></button></div>'
        + '<p class="urdu tk-sub tk-strong">' + esc(GPS_UR.atYourLand) + '</p><p class="tk-en">Are you at your land right now?</p>'
        + '<button type="button" class="btn tk-btn" data-g="locate" data-gps="locate"><span class="urdu">' + esc(GPS_UR.useLocation) + '</span><span class="tk-btn-en">Yes: see the record from my location</span></button></div>';
    }
    if (S === 'locating') h += '<div class="tk-screen"><p class="tk-en" role="status">Reading your location on this device. Your browser may ask your permission first.</p></div>';
    var coarse = !!W.matchMedia && W.matchMedia('(pointer: coarse)').matches, accKm = fmtKm(Math.max(1, Math.round((this.acc == null ? 1000 : this.acc) / 1000)));
    if (S === 'confirm' && pin && this.center) {
      this.fine = { points: this.points, center: this.center, halfKm: this.half, pin: pin, accKm: (this.acc || 0) / 1000, labels: this.labels, onPick: function (p) { self.pin = p; self.render(); }, label: 'Map around your location: tap your land to move the pin' };
      h += '<div class="tk-screen">' + (!coarse ? '<p class="urdu tk-sub tk-strong">' + esc(GPS_UR.computerNote(accKm)) + '</p>' : '')
        + '<p class="tk-en" data-gps="acc">Your ' + (coarse ? 'phone' : 'computer') + ' placed you within about ' + accKm + ' km. Tap your fields on the map to move the pin there.</p>'
        + this.fineHtml() + '<button type="button" class="btn tk-btn" data-g="confirm" data-gps="confirm"><span class="urdu">' + esc(GPS_UR.thisIsMyLand) + '</span><span class="tk-btn-en">This is my land</span></button></div>';
    }
    if (S === 'map') {
      var ucNames = scope ? (this.allUcs || []).slice().sort(function (a, b) { return b.samples - a.samples; }).map(function (u) { var ll = GC.latticePos(u.gi, u.gj); return { en: u.label, lat: ll.lat, lon: ll.lon }; }) : undefined;
      var cells = scope && scope.cells.length ? scope.cells : GRID.cells.map(function (_, i) { return i; });
      var lab = scope ? 'Map of the soil squares of ' + scope.tehsil + ' tehsil, with its Union Council names: tap near your land' : "Map of Punjab's soil squares: tap near your land";
      if (!this.mini || this.mini.o.label !== lab) this.mini = new MiniMap({});
      this.mini.o = { idx: cells, sel: null, colourBy: 'neutral', names: ucNames, label: lab, onPick: function (i) { self.pickSquare(i); } };
      h += '<div class="tk-screen"><p class="urdu tk-sub tk-strong">' + esc(GPS_UR.clickMap) + '</p>' + scopeLine + '<p class="tk-en">Tap the square nearest your land. The next map shows that ground about 1 km at a time.</p>'
        + (msg ? '<p class="tk-en gps-msg" role="status">' + esc(msg) + '</p>' : '') + retryBtn
        + '<div class="tk-mapwrap">' + this.mini.html() + '</div></div>';
    }
    if (S === 'mapfine' && this.center) {
      this.fine = { points: this.points, center: this.center, halfKm: this.half, pin: pin, labels: this.labels, onPick: function (p) { self.pin = p; self.render(); }, label: 'Map of the card points around the place you chose: tap your land' };
      h += '<div class="tk-screen"><p class="urdu tk-sub tk-strong">' + esc(GPS_UR.clickMap) + '</p>'
        + (msg ? '<p class="tk-en gps-msg">' + esc(msg) + '</p>' : '<p class="tk-en">Tap your land. Each small square is a card point, about 1 km apart; names are Union Councils.</p>')
        + this.fineHtml() + '<div class="gps-zoom"><button type="button" class="sa-chip" data-g="closer">Closer</button><button type="button" class="sa-chip" data-g="wider">Wider</button></div>'
        + (pin ? '<button type="button" class="btn tk-btn" data-g="mapcard" data-gps="mapcard"><span class="tk-btn-en tk-btn-only">See the card for this place</span></button>' : '') + '</div>';
    }
    if (S === 'search') {
      var q = this.q, all = this.allUcs;
      h += '<div class="tk-screen"><p class="urdu tk-sub tk-strong">' + esc(dv.chakFree ? GPS_UR.searchUcNoChak : GPS_UR.searchUc) + '</p>' + scopeLine
        + (scope && all ? '<p class="tk-en" data-gps="searchhelp">' + esc(scope.tehsil) + ' has ' + all.length + ' Union Council' + (all.length === 1 ? '' : 's') + ' in the survey. Tap yours below, or type ' + (dv.hasChak ? 'its name or chak number' : 'its name') + ' in English letters to narrow the list' + (dv.examples ? ', for example ' + esc(dv.examples) : '') + '.</p>'
          : '<p class="tk-en">Type your Union Council\'s name in English letters.</p>')
        + '<input class="sa-input tk-search" data-keep="gpsq" value="' + at(q) + '" placeholder="' + (dv.chakFree ? 'Union Council' : 'Union Council or chak') + '" aria-label="' + (dv.chakFree ? 'Search the Union Council' : 'Search the Union Council or chak number') + '" data-gps="q">'
        + (dv.noChakHere ? '<p class="tk-en gps-msg" role="status" data-gps="nochak">' + esc(scope.tehsil) + ' has no chak numbers in the survey. Pick your Union Council from the list.</p>' : '')
        + (msg ? '<p class="tk-en gps-msg" role="status">' + esc(msg) + '</p>' : '') + retryBtn
        + (this.searchFailed ? '<p class="tk-en gps-msg" role="status" data-gps="searchfail">The list of Union Councils could not be downloaded. Check your internet connection and try again.</p><button type="button" class="sa-chip" data-g="research" data-gps="retry">Try again</button>' : '')
        + (!this.searchFailed && !dv.noChakHere && this.answered === q && GC.searchKey(q).length >= 2 && !this.hits.length ? '<p class="tk-en" data-gps="notfound">No Union Council' + (dv.chakFree ? '' : ' or chak') + ' by that name ' + esc(scope ? 'in ' + scope.tehsil + ' tehsil' : 'in the survey') + '. Try another spelling, or click the place on the map.' + (scope ? ' Only Union Councils of ' + esc(scope.tehsil) + ' tehsil are searched; if your land is in another tehsil, go back and pick that tehsil.' : '') + '</p>' : '')
        + '<div class="tk-list">' + dv.shown.map(function (u, i) { return '<button type="button" class="tk-row" data-g="uc" data-i="' + i + '" data-uc="' + at(u.id) + '"><span><span class="tk-en-name">' + esc(u.label) + '</span> <span class="k-cap">' + esc(u.tehsil) + ', ' + esc(dName(u.district)) + ' · <span class="k-fig">' + thousands(u.samples) + '</span> samples</span></span></button>'; }).join('') + '</div></div>';
      this.shownUcs = dv.shown;
    }
    if (S === 'paste') {
      var pp = GC.parsePin(this.paste);
      h += '<div class="tk-screen"><p class="urdu tk-sub tk-strong">' + esc(GPS_UR.pastePin) + '</p>' + scopeLine
        + '<p class="tk-en">In Google Maps on your phone, press and hold on your land, copy the numbers that appear (for example 31.651, 74.020) or share the place and copy the link, then paste it here. A short link (maps.app.goo.gl) has no numbers in it: open it in Google Maps and copy the numbers instead.</p>'
        + '<textarea class="sa-input gps-paste" rows="3" data-keep="paste" aria-label="Paste a Google Maps pin or coordinates" data-gps="pastebox">' + esc(this.paste) + '</textarea>'
        + (this.paste.trim() && !pp ? '<p class="tk-en gps-msg">No Punjab coordinates found in that. Paste the 2 numbers, for example 31.651, 74.020.</p>' : '')
        + '<button type="button" class="btn tk-btn" data-g="pastego"' + (pp ? '' : ' disabled') + ' data-gps="pastego"><span class="tk-btn-en tk-btn-only">See the card for this pin</span></button></div>';
    }
    if (S === 'thin') {
      h += '<div class="tk-screen"><p class="tk-en gps-msg" data-gps="thin">The survey has fewer than 20 samples within ' + GC.MAX_KM + ' km of this place, so there is no card here. The district card, or a test of your own field, can help instead.</p>'
        + '<button type="button" class="btn tk-btn gps-alt" data-g="todt"><span class="urdu">' + esc(GPS_UR.pickDistrictTehsil) + '</span><span class="tk-btn-en">Pick district and tehsil</span></button>'
        + '<a class="tk-link" href="' + real('#/lab') + '"><span class="urdu" dir="rtl">' + vanLabNowrap(KHATA_UR.ownTest) + '</span></a></div>';
    }
    if (S === 'card' && card && radius && ucName) {
      var outsideKm = this.lineKm == null ? '' : this.lineKm < 1 ? 'less than 1' : String(Math.round(this.lineKm));
      var outTehsil = !!scope && !fixedUc && !this.outside && !!ucName && ucName.district !== scope.district;
      var cardHalf = Math.max(3, (radius.r == null ? 2 : radius.r) * 1.25);
      var square = pin ? GRID.byKey.get(Math.floor(pin.lon / GRID.deg) + ',' + Math.floor(pin.lat / GRID.deg)) : undefined;
      var near = this.near;
      h += '<div class="tk-screen" data-gps-card="' + card.gi + ',' + card.gj + '">';
      if (this.outside) {
        h += '<p class="tk-en gps-outside" data-gps="outside">Your land is near the border or outside Punjab. Punjab is ' + outsideKm + ' km away. This is the nearest area in the Punjab soil testing programme.</p>'
          + '<p class="tk-en">Nearest area in the Punjab soil testing programme: Union Council ' + esc(ucName.label) + ', tehsil ' + esc(ucName.tehsil) + ', district ' + esc(dName(ucName.district)) + '.</p>';
      } else {
        if (outTehsil && scope) h += '<div class="gps-warn" data-gps="outtehsil" role="status"><p class="urdu tk-sub tk-strong">' + esc(GPS_UR.outsideTehsil) + '</p><p class="tk-en">' + esc('The survey area nearest to this place is in ' + dName(ucName.district) + ' district, not ' + dName(scope.district) + ', the district you picked.') + ' The card is for that area. If it is not your land, go back and find it another way.</p></div>';
        h += '<p class="urdu tk-sub tk-strong gps-for">' + esc(GPS_UR.cardFor(ltr(ucName.label), ltr(tehsilUr(ucName.district, ucName.tehsil)), ltr(districtUr(ucName.district)))) + '</p>'
          + '<p class="tk-en">This card is for the land at: Union Council ' + esc(ucName.label) + ', tehsil ' + esc(ucName.tehsil) + ', district ' + esc(dName(ucName.district)) + '. If that is not your land, go back and find it another way.</p>'
          + (!fixedUc && card.far > 5 ? '<p class="tk-en" data-gps="far">The nearest survey samples are about ' + card.far + ' km from this place, in Union Council ' + esc(card.uc.label) + '.</p>' : '');
      }
      h += '<p class="gps-radius" data-gps="circle">Circle: ' + fmtKm(radius.r) + ' km around your land</p>';
      if (pin) {
        this.fine = { points: this.points, center: pin, halfKm: cardHalf, pin: pin, circleKm: radius.r, square: !!square, labels: this.cardLabels, cardMap: true, label: 'Your land with a circle of ' + fmtKm(radius.r) + ' km around it, the survey square it falls in and the Union Council names around it' };
        h += this.fineHtml()
          + '<div class="tk-legend gps-legend" data-gps="legend"><span><i style="background:#C8323C;border-radius:50%"></i>' + esc(fixedUc ? 'the centre of ' + fixedUc.label : 'your land') + '</span>'
          + '<span><i style="background:rgba(0,89,148,.25);border:2px solid #005994;border-radius:50%"></i>the card’s circle (' + fmtKm(radius.r) + ' km)</span>'
          + (square ? '<span><i style="background:transparent;border:1.5px dashed #14231A"></i>survey square</span>' : '')
          + '<span><i style="background:#D9C3A0;width:7px;height:7px"></i>card points, about 1 km apart</span><span><i style="background:#14231A;border-radius:50%;width:7px;height:7px"></i>Union Council centre</span></div>'
          + '<p class="gps-credit" data-gps="credit">Boundary: OCHA COD-AB Pakistan (WFP)</p>';
        if (!this.outside && near.length > 0) {
          h += '<div class="gps-near" data-gps="near">' + (!fixedUc ? '<p class="urdu tk-sub tk-strong">' + esc(GPS_UR.nearYourLand) + '</p>' : '') + '<p class="gps-near-h">' + esc(fixedUc ? 'Near ' + fixedUc.label : 'Near your land') + '</p><ol>'
            + near.map(function (u) { return '<li>' + esc(u.label + (u.tehsil ? ', ' + u.tehsil : '') + ': ' + fmtNear(u.km) + ' ' + u.dir + (u.own ? ' (this card’s Union Council)' : '')) + '</li>'; }).join('')
            + '</ol><p class="tk-en">' + esc((fixedUc ? 'From the centre of ' + fixedUc.label : 'From your land') + ' to each Union Council’s centre, the middle of its survey samples.' + (!fixedUc && near.length && !near[0].own ? ' The card is named for the survey sample nearest your land, so its Union Council’s centre can be farther away than others.' : '')) + '</p></div>';
        }
      }
      h += '<p class="urdu tk-sub tk-strong" data-gps="count">' + esc(GPS_UR.samplesWithin(fmtKm(radius.r), thousands(radius.n))) + '</p>'
        + '<p class="tk-en">' + thousands(radius.n) + ' samples within ' + fmtKm(radius.r) + ' km of the card point nearest your land' + (card.radii[0].r > 2 ? ': the survey is thin close to your land, so the card starts at ' + fmtKm(card.radii[0].r) + ' km' : '') + '. Card points are about 1 km apart.' + (radius.r > 10 ? ' This card covers a wide area, a circle ' + fmtKm(radius.r * 2) + ' km across, so it can differ a lot from your own field.' : '') + '</p>';
      if (card.radii.length > 1) {
        h += '<div class="gps-slider"><input type="range" min="0" max="' + (card.radii.length - 1) + '" step="1" value="' + this.ri + '" aria-label="Radius of the circle" data-gps="radius" data-keep="radius"><div class="gps-ticks">'
          + card.radii.map(function (r, i) { return '<span' + (i === self.ri ? ' class="on"' : '') + '>' + fmtKm(r.r) + ' km</span>'; }).join('')
          + '</div><p class="urdu tk-sub">' + esc(GPS_UR.dragRadius) + '</p><p class="tk-en">Drag to widen or narrow the circle. Each step is worked out in advance from 20 or more samples.</p></div>';
      }
      var kv = {}; VAL_KEYS.forEach(function (k) { kv[k] = radius.vals[k] == null ? null : radius.vals[k]; });
      h += khataHtml(kv, undefined, GC.cardText)
        + (VAL_KEYS.some(function (k) { return radius.vals[k] == null; }) ? '<p class="tk-en">A row with no reading has fewer than 20 valid survey values inside the circle' + (card.district === 'JHELUM' ? ' (the survey has no valid zinc reading in Jhelum)' : '') + '.</p>' : '')
        + '<p class="tk-en">The rating words on this card are VAN’s soil-test bands. VAN’s bands are not Punjab’s working thresholds. Punjab’s working thresholds are 0.5 ppm for boron and 1.0 ppm for zinc. For available potassium, 180 ppm is the lowest level that Punjab’s soil laboratories rate as adequate.</p>';
      if (square) {
        h += '<div class="gps-square"><p class="tk-en">The survey square your land falls in, about ' + thousands(Math.round(squareAcres(pin ? pin.lat : card.lat) / 100) * 100) + ' acres (the dashed square on the map): ' + thousands(square.n) + ' samples.</p>'
          + '<button type="button" class="sa-chip" data-g="sqtoggle" aria-expanded="' + this.showSquare + '">' + (this.showSquare ? 'Hide the square’s readings' : 'Show the square’s readings') + '</button>'
          + (this.showSquare ? khataHtml({ p: square.p, k: square.k, zn: square.zn, om: square.om, b: square.b, ph: square.ph, ec: square.ec }) : '') + '</div>';
      }
      h += '<p class="urdu tk-survey">' + vanLabNowrap(GPS_UR.areaNotField) + '</p><p class="tk-en">An area reading from the Punjab government soil testing programme, about 2016 to 2018, mapped by VAN. Not a test of your field.</p>'
        + '<a class="btn tk-btn tk-wa tk-wa-van" href="' + at(wa(this.vanText(radius, ucName, outsideKm))) + '" target="_blank" rel="noopener" data-gps="van"><span class="urdu" dir="rtl">' + esc(GPS_UR.sendToVan) + '</span><span class="tk-btn-en">Send this card to VAN to discuss your soil</span></a>'
        + '<p class="tk-en">Your card leaves your device only when you send it.</p>'
        + '<a class="btn tk-btn" href="' + at(real(GC.cardLink(ucName.district, radius))) + '" data-gps="wheat"><span class="urdu">' + esc(GPS_UR.wheatPlan) + '</span><span class="tk-btn-en">Make the wheat plan by this soil card</span></a>'
        + '<a class="btn tk-btn tk-wa" href="' + at('https://wa.me/?text=' + encodeURIComponent(GPS_UR.heading + ': https://www.van.com.pk/soil.html?from=gps-wa')) + '" target="_blank" rel="noopener" data-gps="friend"><span class="urdu">' + esc(KHATA_UR.share) + '</span><span class="tk-btn-en">Share with a friend (the link only, not your place)</span></a></div>';
    }
    return h;
  };
  GpsCard.prototype.fineHtml = function () { var o = this.fine; return '<canvas class="tk-map gps-map' + (o.onPick ? ' gps-map-pick' : '') + '" data-fine role="img" aria-label="' + at(o.label) + '"></canvas>'; };
  GpsCard.prototype.render = function () {
    if (!this.alive) return;
    var self = this;
    paint(this.el, this.html());
    var mc = this.el.querySelector('canvas.tk-map:not([data-fine])');
    if (mc && this.mini && this.screen === 'map') this.mini.mount(mc);
    var fc = this.el.querySelector('canvas[data-fine]');
    if (fc && this.fine) {
      var o = this.fine; drawFine(fc, o);
      fc.addEventListener('click', function (e) { fineClick(e, fc, o); });
      if (o.cardMap) whenMapFonts(function () { if (fc.isConnected) drawFine(fc, o); });
    }
    // the card saved in this page's own history entry
    if (this.screen === 'card' && this.card) {
      try { var st = history.state && typeof history.state === 'object' ? history.state : {}; var o2 = Object.assign({}, st); o2[GPS_SAVE] = { gi: this.card.gi, gj: this.card.gj, ri: this.ri, uc: this.fixedUc ? this.fixedUc.id : null, pin: this.pin, sc: this.scopeKey }; history.replaceState(o2, ''); } catch (e) { }
    } else if (!this.restoring) clearSaved();
    this.async();
  };
  /* the lists that come from the downloaded files: the tehsil's Union Councils, the names on the maps, the 4 nearest */
  GpsCard.prototype.async = function () {
    var self = this, scope = this.scope, S = this.screen;
    if (scope && !this.allUcs && !(this.searchFailed && S !== 'search') && this.ucsFor !== S) {
      this.ucsFor = S;
      GC.tehsilUcs({ district: scope.district, tehsil: scope.tehsil }).then(function (l) { if (!self.alive) return; self.allUcs = l; self.searchFailed = false; self.render(); },
        function () { if (self.alive && self.screen === 'search') { self.searchFailed = true; self.render(); } });
    }
    function labelsFor(center, halfKm, skipPin, first, set, keyName) {
      var k = center ? [center.lat, center.lon, halfKm, skipPin, first].join('|') : '';
      if (self[keyName] === k) return;
      self[keyName] = k;
      if (!center) return;
      GC.loadUcs().then(function (doc) {
        if (self[keyName] !== k || !self.alive) return;
        var out = [];
        doc.ucs.forEach(function (u) {
          var p = GC.latticePos(u[5], u[6]);
          if (Math.abs(p.lat - center.lat) * 110.57 > halfKm || Math.abs(p.lon - center.lon) * 95 > halfKm) return;
          if (skipPin && u[8] === 1) return;
          out.push({ id: u[0], name: u[2], lat: p.lat, lon: p.lon });
        });
        var d = function (l) { return l.id === first ? -1 : GC.km(center.lat, center.lon, l.lat, l.lon); };
        out.sort(function (a, b) { return d(a) - d(b); });
        set(out.slice(0, 60)); self.render();
      }).catch(function () { });
    }
    labelsFor(S === 'mapfine' || S === 'confirm' ? this.center : null, this.half, false, null, function (l) { self.labels = l; }, 'labKey');
    var card = this.card, radius = card ? card.radii[this.ri] : null, ownUcId = !this.fixedUc && card ? card.uc.id : null;
    var cardHalf = Math.max(3, (radius && radius.r != null ? radius.r : 2) * 1.25);
    labelsFor(S === 'card' && this.pin ? this.pin : null, cardHalf, true, ownUcId, function (l) { self.cardLabels = l; }, 'cardLabKey');
    var at0 = S === 'card' && !this.outside ? this.pin : null, skipId = this.fixedUc ? this.fixedUc.id : null;
    var nk = at0 ? [at0.lat, at0.lon, skipId, ownUcId].join('|') : '';
    if (this.nearKey !== nk) {
      this.nearKey = nk;
      if (!at0) { if (this.near.length) { this.near = []; this.render(); } }
      else GC.loadUcs().then(function (doc) {
        if (self.nearKey !== nk || !self.alive) return;
        var r = Math.PI / 180;
        var row = function (u) {
          var p = GC.latticePos(u[5], u[6]);
          var y = Math.sin((p.lon - at0.lon) * r) * Math.cos(p.lat * r);
          var x = Math.cos(at0.lat * r) * Math.sin(p.lat * r) - Math.sin(at0.lat * r) * Math.cos(p.lat * r) * Math.cos((p.lon - at0.lon) * r);
          var deg = (Math.atan2(y, x) / r + 360) % 360;
          return { id: u[0], label: u[2], tehsil: u[4], km: GC.km(at0.lat, at0.lon, p.lat, p.lon), dir: DIRS[Math.round(deg / 45) % 8], own: u[0] === ownUcId };
        };
        var all = doc.ucs.filter(function (u) { return u[8] !== 1 && u[0] !== skipId; }).map(row);
        all.sort(function (a, b) { return a.km - b.km; });
        var top = all.slice(0, 4), own = ownUcId && !top.some(function (u) { return u.own; }) ? all.find(function (u) { return u.own; }) : undefined;
        self.near = own ? top.concat([own]) : top; self.render();
      }).catch(function () { if (self.nearKey === nk) { self.near = []; self.render(); } });
    }
  };
  GpsCard.prototype.click = function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    var a = b.getAttribute('data-g'), self = this;
    if (a === 'toask') { this.pin = null; this.card = null; this.go('ask'); }
    else if (a === 'retry') { var r = this.retry; this.msg = null; this.retry = null; this.render(); if (r) r(); }
    else if (a === 'search' || a === 'map' || a === 'paste') this.go(a);
    else if (a === 'locate') this.locate();
    else if (a === 'confirm' || a === 'mapcard') { if (this.pin) this.openCard(this.pin); }
    else if (a === 'closer') { this.half = Math.max(3, this.half / 2); this.render(); }
    else if (a === 'wider') { this.half = Math.min(48, this.half * 2); this.render(); }
    else if (a === 'research') this.search(this.q);
    else if (a === 'uc') { var u = (this.shownUcs || [])[+b.getAttribute('data-i')]; if (u) this.pickUc(u); }
    else if (a === 'pastego') { var p = GC.parsePin(this.paste); if (p) this.openCard(p); }
    else if (a === 'todt') { this.pin = null; this.card = null; this.go('ask'); this.cb.onDistrictTehsil(); }
    else if (a === 'sqtoggle') { this.showSquare = !this.showSquare; this.render(); }
  };
  /* scope change resets the search (an effect in GpsCard.tsx); a new card is made for a new scope, so nothing to do here */

  /* ================= the page ================= */
  function readUrl() {
    var q = new URLSearchParams(location.search), a = location.hash ? location.hash.slice(1) : '';
    var from = q.get('from'), campaign = !!from && /^(mitti|mitti-en|mitti-wa|gps-wa)$/.test(from);
    var tehsil = q.get('tehsil'), anc = a || null;
    if (a && a.indexOf('tehsil=') === 0) { try { tehsil = decodeURIComponent(a.slice(7)); } catch (e) { tehsil = a.slice(7); } anc = null; }
    var rel = q.get('rel'), district = DK.canonicalDistrict(q.get('district'));
    return { rel: rel, district: district, from: from, campaign: campaign, tehsil: tehsil,
      anchor: anc || (rel ? 'soil-relations' : campaign && district ? 'teesra-khata' : district ? 'soil-districts' : null) };
  }
  function simple(el, html) { return { el: el, render: function () { paint(el, html()); } }; }

  function mount() {
    var U = readUrl();
    PG.rel = U.rel; PG.from = U.from;
    PG.sel = districtByKey(U.district) ? U.district : null;
    var init = LENS.SOIL_RELATIONS.find(function (r) { return r.key === U.rel; });
    if (init) { REL.x = init.x; REL.y = init.y; }
    var $ = function (id) { return document.getElementById(id); };
    // Teesra Khata
    if ($('sa-tk')) parts.tk = new TK($('sa-tk'), { district: U.district, tehsil: U.tehsil, englishFirst: U.from === 'mitti-en', campaign: U.campaign });
    // the map
    if ($('sa-map')) parts.map = new SoilMap($('sa-map'), { initial: 'p', maxHeight: 640, urduLabels: !!U.from && U.from.indexOf('mitti') === 0 && U.from !== 'mitti-en' });
    if ($('sa-mapnote')) { parts.mapnote = simple($('sa-mapnote'), mapNoteHtml); }
    if ($('sa-side')) { parts.side = simple($('sa-side'), sideHtml); parts.side.render(); }
    if ($('sa-vitals')) { parts.vitals = simple($('sa-vitals'), vitalsHtml); parts.vitals.render(); }
    if ($('sa-lenses')) { parts.lenses = simple($('sa-lenses'), lensesHtml); }
    if ($('sa-matrix')) { parts.matrix = simple($('sa-matrix'), matrixHtml); parts.matrix.render(); }
    if ($('sa-myground')) { parts.myground = simple($('sa-myground'), mygroundHtml); parts.myground.render(); }
    var distEl = $('sa-dist');
    if (distEl) {
      var paintDist = function () {
        paint(distEl, distHtml(distEl._w));
        var w = {}; ['ph', 'om', 'p'].forEach(function (k) { var e = distEl.querySelector('[data-hist="' + k + '"]'); w[k] = fitWidth(e, 320, 200); });
        if (!distEl._w || w.ph !== distEl._w.ph || w.om !== distEl._w.om || w.p !== distEl._w.p) { distEl._w = w; paint(distEl, distHtml(w)); }
      };
      parts.dist = { render: function (remount) {
        if (remount) DIST.on = false;
        paintDist();
        if (!DIST.on) { var gen = (distEl._gen = (distEl._gen || 0) + 1); inView(distEl.firstChild, 0.2, function () { if (distEl._gen !== gen) return; DIST.on = true; paintDist(); }); }
      } };
      parts.dist.render(true);
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(function () { var e = distEl.querySelector('[data-hist="ph"]'); if (e && distEl._w && fitWidth(e, 320, 200) !== distEl._w.ph) paintDist(); }).observe(distEl);
    }
    var relEl = $('sa-rel');
    if (relEl) {
      var relW = 640;
      var paintRel = function () {
        paint(relEl, relHtml(relW));
        var w = fitWidth(relEl.querySelector('.sa-relchart'), 640, 240);
        if (w !== relW) { relW = w; paint(relEl, relHtml(relW)); }
      };
      parts.rel = { render: paintRel };
      paintRel();
      inView(relEl.firstChild, 0.2, function () { REL.on = true; paintRel(); });
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(function () { var c = relEl.querySelector('.sa-relchart'); if (c && fitWidth(c, 640, 240) !== relW) paintRel(); }).observe(relEl);
    }
    if (parts.lenses) parts.lenses.render();
    if (parts.mapnote) parts.mapnote.render();

    // one listener for the page's own controls
    var root = document.querySelector('main') || document.body;
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a'), k = b.getAttribute('data-k');
      if (a === 'showall') setSel(null);
      else if (a === 'param') setParam(k);
      else if (a === 'lens') { PG.lens = PG.lens === k ? null : k; render('lenses'); }
      else if (a === 'lensclose') { PG.lens = null; render('lenses'); }
      else if (a === 'mxname') { var kk = k || null; setSel(PG.sel === kk ? null : kk); }
      else if (a === 'mxcell') { setSel(k || null); setParam(b.getAttribute('data-c')); }
      else if (a === 'mxsort') mxHead(k);
      else if (a === 'mxextra') { MX.extra = !MX.extra; render('matrix'); }
      else if (a === 'relx') { REL.x = k; render('rel'); }
      else if (a === 'rely') { REL.y = k; render('rel'); }
      else if (a === 'relpick') { var r = LENS.SOIL_RELATIONS.find(function (x) { return x.key === k; }); REL.x = r.x; REL.y = r.y; render('rel'); }
    });
    root.addEventListener('change', function (e) { if (e.target.getAttribute('data-a') === 'reldist') { REL.dist = e.target.value; render('rel'); } });
    root.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-a') !== 'mxq') return;
      var v = e.target.value; MX.q = v; render('matrix');
      var t = v.trim().toLowerCase(); if (!t) return;
      var m = DISTRICTS.filter(function (d) { return d.name.toLowerCase().includes(t) || (DISTRICT_UR[d.key] || '').includes(v.trim()); });
      if (m.length === 1) setSel(m[0].key);
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute('data-a') === 'mxq') { var rows = mxRows(); if (rows[0]) setSel(rows[0].key); } });
    var mxEl = $('sa-matrix');
    if (mxEl) {
      var cellOf = function (e) { var b = e.target.closest && e.target.closest('button[data-a="mxcell"]'); return b && mxEl.contains(b) ? b : null; };
      mxEl.addEventListener('mouseover', function (e) { var b = cellOf(e); if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) mxShowTip(mxEl, b); });
      mxEl.addEventListener('mouseout', function (e) { var b = cellOf(e); if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) mxHideTip(mxEl); });
      mxEl.addEventListener('focusin', function (e) { var b = cellOf(e); if (b) mxShowTip(mxEl, b); });
      mxEl.addEventListener('focusout', function (e) { var b = cellOf(e); if (b) mxHideTip(mxEl); });
      mxEl.addEventListener('scroll', function () { if (Date.now() - mxShownAt > 800) mxHideTip(mxEl); }, true);
      W.addEventListener('scroll', function () { if (Date.now() - mxShownAt > 800) mxHideTip(mxEl); }, { passive: true });
    }
    // after the page renders: the anchor of the link, if there is one (lib/router.ts)
    if (U.anchor) raf(function () { var el = document.getElementById(U.anchor); if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' }); });
  }

  // The outlook lens keeps its published first state in the page; the engine (js/article.js) fills it again, so its
  // tabs and controls are emptied first, as the old Lens component did.
  if (!SSR) document.querySelectorAll('.k-lens [data-l="tabs"], .k-lens [data-l="controls"]').forEach(function (n) { n.innerHTML = ''; });

  if (SSR) {
    // the first state of every part, for the build (soilbuild.py writes it into soil.html)
    var tkS = new TK(null, { district: null, tehsil: null, englishFirst: false, campaign: false });
    var mapS = new SoilMap(null, { initial: 'p', maxHeight: 640, urduLabels: false });
    W.VAN_SOIL_FIRST = { tk: tkS.html(), map: mapS.html(), mapnote: mapNoteHtml(), side: sideHtml(), vitals: vitalsHtml(), lenses: lensesHtml(),
      matrix: matrixHtml(), dist: distHtml(), myground: mygroundHtml(), rel: relHtml(640) };
  } else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
