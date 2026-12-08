/* About page, 8 Dec 2026 (Tahir approved, by panel). Made from the test file about-chrono.js in the concepts folder.
   Second approval, later on 8 Dec 2026 (by panel): the shop sign "Vital Agri Center", the real VAN packs, no Vital Urea in the
   2017 shop, "Patent No. 144684", "VAN" on the 2023 gate and "LAB 336" on the 2025 seal.
   Concept B: the chronology of the About page as 1 drawn landscape that grows from 2009 to 2026.
   Tahir (6 Dec 2026) on version 1: Concept B is better, but it needs more power; the journey from 2009 to 2026 is weak;
   the full view does not show when one presses a year; it should move by itself from 2009 to 2026 and look like a powerful journey.
   What version 2 does:
   1. The chronology fills 1 screen. The drawn land fills the screen, the words of the milestone sit in a panel on the land,
      and the row of years runs along the bottom. Pressing a year or an arrow brings the whole chronology into full view.
   2. The journey plays by itself while the chronology is on screen. The camera travels along the land from 2009 to 2026.
      Each part of the land is built when the camera reaches it, with a puff of dust and a pool of light. The year counts up
      on the way. A line of light is drawn along the road behind the camera, crops grow on the land the camera has passed,
      and the sky turns from dawn to full day. At 2026 the camera rises and flies back over everything that was built,
      and the journey starts again. Pressing a year jumps there; the journey waits 12 seconds and then goes on.
      The middle button pauses and plays the journey.
   3. The drawing has few words: the shop sign "Vital Agri Center", "VAN" on the yard gate, "LAB 336" on the seal and
      "Patent No. 144684" on the framed patent (Tahir, 8 Dec 2026). The VAN packs in the drawing are the real pack pictures,
      on 1 sheet (img/journey/packs.webp, made from img/packs). The words of the 10 milestones are read from the page and
      are not changed.
   Parts (7 Dec 2026, Tahir: every step needs a better, more powerful drawing that shows the real work, with movement):
   2009 the research farm: trial plots that grow, ripen and are cut each season, water, a researcher, a weather station;
   2010 the company and the land: papers stamped, the land surveyed, pegs going in; 2011 the plant built by a crane, then
   the first blend made (loader, elevator, mixing drum, bag) with a lens on the blend; 2014 the coating drum with a lens on
   1 granule; about 2016 to 2018 the soil testing programme: sampling with an auger, 36 district workbooks, a pH lens;
   2017 a Vital Agri Center with a farmer on a motorbike; 2019 Vital Urea: the sulfur coating, and a lens on its release in
   the soil; 2023 potassium from the ash of a supplier's boiler, 10 grains of ash in for 1 of potassium out; 2025 the
   accredited laboratory with 21 tubes, 8 with gold caps; 2026 the patent and the biological laboratory with a microscope lens.
   Each part moves only while it is built and on screen (ANIM). Parts 1 and 2 are built in front of the reader when the
   journey reaches them. People in the drawing are generic figures, not real people. Machines are generic, not VAN's own.
   Calm mode (reduced motion): nothing moves by itself; pressing a year shows that year's land at once.
   Test hooks: ?m=N opens milestone N, paused. window.chronoFrame(sec) draws 1 still frame. window.__pnStop stops drawing. */
(function () {
  'use strict';
  // the sheet of real VAN pack pictures sits in img/journey, beside this script's own folder (js/ or flagship/js/ or concepts/)
  var SPR = (function () { var s = document.currentScript && document.currentScript.src; try { return new URL('../img/journey/packs.webp?v=2', s || window.location.href).href; } catch (e) { return 'img/journey/packs.webp?v=2'; } })();
  var sec = document.getElementById('chronology'), stage = document.getElementById('csStage'), slide = document.getElementById('csSlide'), row = document.getElementById('csRow');
  if (!sec || !stage || !slide || !row) return;
  var rowB = [].slice.call(row.querySelectorAll('button'));
  if (rowB.length !== 10) return;
  var NS = 'http://www.w3.org/2000/svg', calm = document.documentElement.classList.contains('calm');
  function el(n, a, host) { var e = document.createElementNS(NS, n), k; for (k in a) e.setAttribute(k, a[k]); if (host) host.appendChild(e); return e; }
  var INK = '#171A16', CREAM = '#F7F4EE', WALL = '#EDE6D3', ROOF = '#8A6B4A', GREEN = '#2D5A3C', LEAF = '#3F7F4E', GOLD = '#D9AE5C', SOIL = '#BCA279';
  var W = 3200, H = 360, GY = 300, CX = [230, 540, 840, 1150, 1450, 1760, 2060, 2370, 2680, 2990];
  var NUM = [2009, 2010, 2011, 2014, 2016, 2017, 2019, 2023, 2025, 2026];
  var WORDS = [].slice.call(document.querySelectorAll('#csList .chrono__body')).map(function (b) { return b.textContent.trim().split(/\s+/).length; });
  var i, j, x;

  // ---------- Page structure: the land fills the section, the rail runs along the bottom ----------
  document.documentElement.classList.add('aa-b');
  var box = document.createElement('div'); box.className = 'ab-pano'; box.setAttribute('aria-hidden', 'true');
  stage.insertBefore(box, stage.firstChild);
  var lineBox = stage.querySelector('.cs__line'), yearsBox = document.getElementById('csYears'), ctl = stage.querySelector('.cs__ctl'), fill = document.getElementById('csFill');
  var rail = document.createElement('div'); rail.className = 'pn-rail';
  var track = document.createElement('div'); track.className = 'pn-track';
  [row, lineBox, yearsBox].forEach(function (n) { if (n) track.appendChild(n); });
  rail.appendChild(track); if (ctl) rail.appendChild(ctl); stage.appendChild(rail);
  if (fill) fill.style.transition = 'none';
  var PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1" fill="currentColor"/><rect x="9.4" y="2" width="3.6" height="12" rx="1" fill="currentColor"/></svg>';
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6L13.6 8z" fill="currentColor"/></svg>';
  var pp = document.createElement('button'); pp.type = 'button'; pp.className = 'pn-pp';
  if (ctl) ctl.insertBefore(pp, ctl.children[1] || null);
  var yearEl = document.getElementById('csYear'), count = document.createElement('span');
  count.className = 'pn-count fig'; count.setAttribute('aria-hidden', 'true');
  if (yearEl) yearEl.parentNode.insertBefore(count, yearEl);

  // ---------- The drawing ----------
  var svg = el('svg', { viewBox: '0 0 1200 ' + H, preserveAspectRatio: 'xMidYMid slice' }, box);
  var defs = el('defs', {}, svg);
  var sg = el('linearGradient', { id: 'pnSky', x1: 0, y1: 0, x2: 0, y2: H, gradientUnits: 'userSpaceOnUse' }, defs);
  var SKY = [el('stop', { offset: 0 }, sg), el('stop', { offset: 0.6 }, sg), el('stop', { offset: 0.7 }, sg)];
  var wg = el('linearGradient', { id: 'pnWater', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#A9C8CC' }, wg); el('stop', { offset: 1, 'stop-color': '#6E9AA3' }, wg);
  var rg = el('radialGradient', { id: 'pnSpot' }, defs);
  el('stop', { offset: 0, 'stop-color': '#FFE7A8', 'stop-opacity': 0.95 }, rg); el('stop', { offset: 0.55, 'stop-color': '#FFD98A', 'stop-opacity': 0.4 }, rg); el('stop', { offset: 1, 'stop-color': '#FFD98A', 'stop-opacity': 0 }, rg);
  var hg = el('radialGradient', { id: 'pnHead' }, defs);
  el('stop', { offset: 0, 'stop-color': '#FFF3C4', 'stop-opacity': 1 }, hg); el('stop', { offset: 1, 'stop-color': '#F2B54A', 'stop-opacity': 0 }, hg);

  // Fixed backdrop (moves with the camera): sky and sun. The sky reaches far above the land so a wide view never shows an edge.
  var back = el('g', {}, svg);
  el('rect', { x: -400, y: -600, width: 6000, height: 1000, fill: 'url(#pnSky)' }, back);
  var halo = el('circle', { cx: 900, cy: 200, r: 70, fill: '#FFE3A0', opacity: 0.35 }, back);
  var sun = el('circle', { cx: 900, cy: 200, r: 24, fill: '#FFF1C9' }, back);
  // Far tree line: pans at half speed
  var far = el('g', {}, svg);
  for (x = -300; x < W * 0.5 + 1500; x += 46) {
    var h = 14 + (((x * 37) % 23) + 23) % 23;
    el('ellipse', { cx: x, cy: 246 - h / 3, rx: 26 + (((x % 17) + 17) % 17), ry: h, fill: '#94997A', opacity: 0.85 }, far);
  }
  el('rect', { x: -300, y: 240, width: W * 0.5 + 1900, height: 14, fill: '#A9A685' }, far);
  // The land: pans with the camera
  var land = el('g', {}, svg);
  el('rect', { x: -400, y: 248, width: W + 800, height: 200, fill: SOIL }, land);
  for (x = -360; x < W + 360; x += 120) el('path', { d: 'M' + x + ' 256 L' + (x + 112) + ' 256 L' + (x + 104) + ' 268 L' + (x - 8) + ' 268Z', fill: ((x + 360) / 120) % 3 === 0 ? '#C6B07F' : ((x + 360) / 120) % 3 === 1 ? '#B5AE7A' : '#B9A06F', opacity: 0.7 }, land);
  // crops that grow on the land the journey has passed
  var crops = el('g', { stroke: LEAF, 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }, land), TU = [];
  [[259, 1, 0], [266, 1.15, 6], [274, 1.3, 2]].forEach(function (r) {
    for (x = -340 + r[2]; x < W + 340; x += 12) {
      var tg = el('g', { 'class': 'pt', transform: 'translate(' + x + ' ' + r[0] + ') scale(' + r[1] + ')' }, crops);
      el('path', { d: 'M0 0 L-3 -8 M0 0 L0 -10 M0 0 L3 -8', stroke: (((x * 7) % 5) + 5) % 5 === 0 ? '#5C9A57' : LEAF }, tg);
      TU.push({ x: x, g: tg, on: false });
    }
  });
  // the road in front (Multan Road side)
  el('rect', { x: -400, y: 316, width: W + 800, height: 18, fill: '#8E877A' }, land);
  el('path', { d: 'M-400 325H' + (W + 400), stroke: '#E9E2D0', 'stroke-width': 1.6, 'stroke-dasharray': '14 12' }, land);
  el('rect', { x: -400, y: 334, width: W + 800, height: 120, fill: '#A58C63' }, land);
  for (x = -380; x < W + 400; x += 26) el('path', { d: 'M' + x + ' 340 l3 -8 l2 8 l3 -6 l1 6', fill: 'none', stroke: '#6F7C4C', 'stroke-width': 1.3 }, land);
  // the line of light along the road: the journey so far
  var START = CX[0] - 190;
  var glow = el('path', { d: 'M' + START + ' 325 H' + START, stroke: '#F5C25A', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.35 }, land);
  var core = el('path', { d: 'M' + START + ' 325 H' + START, stroke: '#E8A33A', 'stroke-width': 3, 'stroke-linecap': 'round' }, land);
  var headHalo = el('circle', { cx: START, cy: 325, r: 16, fill: 'url(#pnHead)' }, land);
  var head = el('circle', { cx: START, cy: 325, r: 4.2, fill: '#FFF6D6', stroke: '#C88A2E', 'stroke-width': 1.4 }, land);
  // trees along the way
  function tree(x0, s) {
    var g = el('g', { transform: 'translate(' + x0 + ' ' + GY + ') scale(' + s + ')' }, land);
    el('path', { d: 'M-2 0 L-1.4 -30 L1.4 -30 L2 0Z', fill: '#5B4630' }, g);
    el('ellipse', { cx: 0, cy: -44, rx: 22, ry: 18, fill: '#56704A' }, g); el('ellipse', { cx: -10, cy: -36, rx: 14, ry: 11, fill: '#4B6440' }, g); el('ellipse', { cx: 11, cy: -38, rx: 13, ry: 10, fill: '#62804F' }, g);
  }
  [-160, 70, 390, 690, 1000, 1300, 1610, 1910, 2210, 2520, 2830, 3120, 3320].forEach(function (x0, n) { tree(x0, 0.8 + (n % 3) * 0.15); });
  // a pool of light behind each part, bright when its milestone is reached
  var SPOT = CX.map(function (c) { return { e: el('ellipse', { cx: c, cy: 262, rx: 170, ry: 78, fill: 'url(#pnSpot)', opacity: 0 }, land), o: 0 }; });

  // The 10 parts. Each is a group that rises out of the ground when the camera reaches its milestone.
  var P = CX.map(function (c, n) { return el('g', { 'class': 'pm', 'data-i': n }, land); });
  var LIVE = {};
  // ANIM[n] moves part n; it is called only while part n is built and on screen. BT[n] is the time part n was last built.
  var ANIM = [], BT = [];
  function since(n) { return calm || BT[n] == null ? 99 : animT - BT[n]; }
  function F(v) { return (+v).toFixed(1); }
  function rect(g, a) { return el('rect', a, g); }
  function path(g, d, f, s, w) { return el('path', { d: d, fill: f || 'none', stroke: s || 'none', 'stroke-width': w || 1.2 }, g); }
  function circ(g, cx, cy, r, f, s, w) { return el('circle', { cx: cx, cy: cy, r: r, fill: f || 'none', stroke: s || 'none', 'stroke-width': w || 0.6 }, g); }
  function shadow(g, c, w) { el('ellipse', { cx: c, cy: 299, rx: w, ry: 5, fill: '#6B5638', opacity: 0.22 }, g); }
  function op(e, o) { e.setAttribute('opacity', (+o).toFixed(2)); }
  function at(e, x, y, sx) { e.setAttribute('transform', 'translate(' + F(x) + ' ' + F(y || 0) + ')' + (sx === -1 ? ' scale(-1 1)' : '')); }
  // a generic figure in shalwar kameez; bend > 0 leans forward. m.up (the upper body) and m.legs are kept for movement.
  function person(g, px, coat, cap, bend) {
    var m = el('g', { transform: 'translate(' + px + ' 298) scale(0.64)' }, g);
    m.legs = path(m, 'M-2 0 L-2 -20 M2 0 L2 -20', null, '#D6CCB4', 3.2);
    var up = m.up = el('g', { transform: 'rotate(' + (bend || 0) + ' 0 -20)' }, m);
    path(up, 'M-6 -20 L-6 -38 Q0 -42 6 -38 L6 -20Z', coat, '#8C826E', 0.7);
    el('circle', { cx: 0, cy: -44.5, r: 4.4, fill: '#9C6B48' }, up);
    if (cap) el('path', { d: 'M-4.8 -46 Q0 -53 4.8 -46Z', fill: cap }, up);
    return m;
  }
  function stride(m, s) { m.legs.setAttribute('d', 'M' + F(-2 - s) + ' 0 L-2 -20 M' + F(2 + s) + ' 0 L2 -20'); }
  function lean(m, b) { m.up.setAttribute('transform', 'rotate(' + F(b) + ' 0 -20)'); }
  // a lens: a round close-up with a dashed leader to what it shows. Returns the frame and the clipped group for its contents.
  // gap, if given, is [y0, y1]: the leader is not drawn between those heights, so it passes behind a sign and does not cross its words.
  var LN = 0, LENSES = [];
  function lens(g, LX, LY, R, tx, ty, gap) {
    var id = 'pnLens' + (LN++), cp = el('clipPath', { id: id }, defs), an = Math.atan2(ty - LY, tx - LX);
    circ(cp, LX, LY, R - 2.5);
    // the outer group fades the close-up near the heading (see draw); the frame itself can be faded in by its part
    var wrap = el('g', {}, g), frame = el('g', {}, wrap);
    var sx = LX + Math.cos(an) * R, sy = LY + Math.sin(an) * R, lead = 'M' + F(sx) + ' ' + F(sy) + ' L' + tx + ' ' + ty;
    if (gap) { var xa = function (y) { return F(sx + (tx - sx) * (y - sy) / (ty - sy)); };
      lead = 'M' + F(sx) + ' ' + F(sy) + ' L' + xa(gap[0]) + ' ' + gap[0] + ' M' + xa(gap[1]) + ' ' + gap[1] + ' L' + tx + ' ' + ty; }
    path(frame, lead, null, '#F7F4EE', 0.7).setAttribute('stroke-dasharray', '2 2');
    circ(frame, LX, LY, R, '#F7F4EE', INK, 1.2);
    var inner = el('g', { 'clip-path': 'url(#' + id + ')' }, frame);
    circ(frame, LX, LY, R - 2.5, 'none', GOLD, 0.8);
    LENSES.push({ x: LX, f: wrap, o: 1 });
    return { frame: frame, g: inner };
  }
  // a real VAN pack, cut from the sheet: SP[key] = [x, y, w, h on the sheet, mean colour, core box as fractions].
  // A block of the pack's own colour sits behind the picture, so the shelf is not empty while the sheet loads.
  var SW = 741, SH = 568, SP = {"vital-urea":[0,0,172,320,"#D0AB23",0.093,0.0,0.797,0.984],"vital-potash":[176,0,172,320,"#8FABAE",0.093,0.0,0.797,0.984],"humi-grow":[352,0,172,320,"#A08FA5",0.093,0.0,0.797,0.984],"humi-grow-plus":[528,0,213,320,"#9689A9",0.052,0.175,0.892,0.816],"crop-force":[0,324,64,120,"#D8C2AC",0.094,0.0,0.781,0.975],"fusion-phosphate":[68,324,64,120,"#C2C6BB",0.094,0.0,0.781,0.975],"fusion-potash":[136,324,64,120,"#BEC5B1",0.094,0.0,0.781,0.975],"green-phosphate":[204,324,64,120,"#BFC9AE",0.094,0.0,0.781,0.975],"green-sulfur":[272,324,64,120,"#9FA257",0.094,0.0,0.781,0.975],"sop":[340,324,65,120,"#B9C5BB",0.092,0.0,0.785,0.983],"v-compost":[409,324,65,120,"#83A387",0.092,0.0,0.785,0.983],"v-mag-essential":[478,324,64,120,"#78B2B2",0.094,0.0,0.781,0.975],"v-phosphate":[546,324,64,120,"#CCB58B",0.094,0.0,0.781,0.975],"v-potash-plus":[0,448,64,120,"#B1B882",0.094,0.0,0.781,0.975],"v-transform":[68,448,64,120,"#CCCCB6",0.094,0.0,0.781,0.975],"cala-mag-v":[136,448,44,120,"#4A736A",0.068,0.167,0.841,0.8],"tornado":[184,448,44,120,"#4E7187",0.068,0.167,0.841,0.8],"v-boron":[232,448,44,120,"#6C5E52",0.068,0.167,0.841,0.8],"v-zinc":[280,448,44,120,"#646565",0.068,0.167,0.841,0.8],"vl-micro-mix":[328,448,44,120,"#8E624F",0.068,0.167,0.841,0.8],"vl-npk":[376,448,44,120,"#754F4F",0.068,0.167,0.841,0.792],"vl-potash-liquid":[424,448,44,120,"#4F746C",0.068,0.167,0.841,0.8],"v-germinator-pro":[472,448,101,120,"#C9DAE4",0.059,0.208,0.871,0.767]};
  function pack(g, k, x, y, h) {
    var s = SP[k], w = h * s[2] / s[3], o = el('g', {}, g);
    rect(o, { x: F(x + w * s[5]), y: F(y + h * s[6]), width: F(w * s[7]), height: F(h * s[8]), fill: s[4] });
    var v = el('svg', { x: F(x), y: F(y), width: F(w), height: F(h), viewBox: s[0] + ' ' + s[1] + ' ' + s[2] + ' ' + s[3], preserveAspectRatio: 'none', overflow: 'hidden' }, o);
    el('image', { width: SW, height: SH, href: SPR, preserveAspectRatio: 'none' }, v);
    o.w = w; return o;
  }
  // a row of packs from x0, standing on the line y with height h and a gap between them; returns the x after the last
  function packRow(g, keys, x0, y, h, gap) { keys.forEach(function (k) { x0 += pack(g, k, x0, y - h, h).w + gap; }); return x0; }
  // a short label in the drawing (only the few that Tahir asked for); len fixes its width whatever the font
  function label(g, s, x, y, size, fill, weight, anchor, len) {
    var t = el('text', { x: x, y: y, 'font-size': size, 'font-weight': weight || 700, fill: fill, 'text-anchor': anchor || 'middle', 'font-family': 'Public Sans, system-ui, sans-serif' }, g);
    if (len) { t.setAttribute('textLength', len); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    t.textContent = s; return t;
  }

  // 0. 2009: the research farm. 6 trial plots: 3 treatments, each sown twice in a random order, so the crop stands at 3 heights.
  //    A coloured tag marks the treatment of each plot. The crop grows, ripens, is cut plot by plot and is sown again: a trial
  //    in every season. Water runs from the tube well into a small tank and along the channel. A researcher walks along the
  //    plots and measures the crop with a marked rod. A weather station stands by the plots: a louvred screen and a cup
  //    anemometer that turns in the wind.
  (function (g, c, n) {
    var A = LIVE.farm = { pl: [], plot: [] }, TR = [0.72, 1, 0.86, 1, 0.72, 0.86], TAG = ['#C0392B', '#2E6FA3', GOLD, '#2E6FA3', '#C0392B', GOLD];
    shadow(g, c - 25, 170);
    for (i = 0; i < 6; i++) {
      var x0 = c - 170 + i * 36;
      path(g, 'M' + x0 + ' 277 L' + (x0 + 32) + ' 277 L' + (x0 + 36) + ' 297 L' + (x0 - 4) + ' 297Z', '#A88B5E', '#8D7550', 0.7);
      path(g, 'M' + (x0 + 1) + ' 283 H' + (x0 + 32) + ' M' + x0 + ' 290 H' + (x0 + 34), null, '#977A50', 0.6);
      var pg = el('g', { fill: 'none', 'stroke-linecap': 'round', stroke: LEAF }, g); A.plot.push(pg);
      for (j = 0; j < 8; j++) {
        var bk = j < 4, px = +F(bk ? x0 + 5 + j * 7.5 : x0 + 3 + (j - 4) * 8.6), py = bk ? 283 : 292;
        A.pl.push({ p: el('path', { 'stroke-width': bk ? 1.1 : 1.3 }, pg), e: el('ellipse', { cx: px, cy: py - 10, rx: bk ? 1 : 1.2, ry: bk ? 2.2 : 2.6, fill: GOLD, stroke: 'none', opacity: 0 }, pg), x: px, y: py, h: (bk ? 17 : 21) * TR[i], i: i });
      }
      path(g, 'M' + (x0 + 1) + ' 278 V265', null, '#5B4630', 1.2); rect(g, { x: x0 + 1, y: 265, width: 6, height: 4, fill: TAG[i] });
    }
    // the channel along the front of the plots; the light dashes are the water running
    path(g, 'M' + (c - 178) + ' 300 H' + (c + 80), null, '#8DB3B9', 4);
    A.flow = path(g, 'M' + (c + 80) + ' 300 H' + (c - 178), null, '#EAF5F6', 0.9); A.flow.setAttribute('stroke-dasharray', '3 9');
    // the weather station
    path(g, 'M' + (c + 57) + ' 298 V268 M' + (c + 67) + ' 298 V268', null, '#5B4630', 1.1);
    rect(g, { x: c + 53, y: 256, width: 18, height: 12, fill: '#FBFAF5', stroke: INK, 'stroke-width': 0.7 });
    path(g, 'M' + (c + 55) + ' 259.5 h14 M' + (c + 55) + ' 262.5 h14 M' + (c + 55) + ' 265.5 h14', null, '#B9B3A6', 0.6);
    path(g, 'M' + (c + 51) + ' 256 L' + (c + 62) + ' 251 L' + (c + 73) + ' 256Z', '#FBFAF5', INK, 0.7);
    path(g, 'M' + (c + 77) + ' 298 V233', null, '#5B6360', 1);
    A.arm = path(g, '', null, '#3A3F3C', 0.6); A.hub = c + 77;
    A.cup = [0, 1, 2].map(function () { return circ(g, c + 77, 232, 1.4, '#3A3F3C'); });
    // the tube well: the pump house, its delivery pipe and the small brick tank that feeds the channel
    rect(g, { x: c + 100, y: 262, width: 34, height: 36, fill: '#B5674A', stroke: INK, 'stroke-width': 1 });
    path(g, 'M' + (c + 96) + ' 262 L' + (c + 117) + ' 250 L' + (c + 138) + ' 262Z', ROOF, INK, 1);
    rect(g, { x: c + 113, y: 276, width: 10, height: 22, fill: '#6B5A48' });
    rect(g, { x: c + 88, y: 279, width: 13, height: 4, fill: '#6B6B66' });
    rect(g, { x: c + 81, y: 288, width: 17, height: 10, fill: '#A0604A', stroke: INK, 'stroke-width': 0.7 });
    A.pool = el('ellipse', { cx: c + 89.5, cy: 289.6, rx: 6.8, ry: 1.1, fill: '#9CC3C8' }, g);
    var drops = el('g', {}, g); LIVE.drops = [];
    for (i = 0; i < 8; i++) LIVE.drops.push({ c: circ(drops, c + 89, 281 + i, 1.3, '#DDEFF0'), k: i / 8, x: c + 89, y: 281 });
    // the researcher and his measuring rod
    var R = A.man = el('g', {}, g);
    path(R, 'M7 298 V272', null, '#FBFAF5', 1.6); path(R, 'M7 296 V272', null, '#C0392B', 1.6).setAttribute('stroke-dasharray', '2 2');
    A.p = person(R, 0, '#F1ECDF', '#E9E2D2', 0);
    A.st = [c - 123, c - 51, c + 21];
    at(R, A.st[1], 0, 1);
    function plantD(x1, y1, h) {
      var l = Math.max(1.2, h * 0.28);
      return 'M' + x1 + ' ' + y1 + ' Q' + F(x1 + 0.8) + ' ' + F(y1 - h / 2) + ' ' + x1 + ' ' + F(y1 - h) + ' M' + x1 + ' ' + F(y1 - h * 0.35) + ' q' + F(-l) + ' ' + F(-l * 0.3) + ' ' + F(-l * 1.2) + ' ' + F(-l) + ' M' + x1 + ' ' + F(y1 - h * 0.55) + ' q' + F(l) + ' ' + F(-l * 0.3) + ' ' + F(l * 1.2) + ' ' + F(-l);
    }
    ANIM[n] = function (t) {
      // a season every 9 seconds: to 0.55 the crop grows; to 0.75 it ripens; to 0.85 it is cut, plot by plot; then bare until sowing
      var s = (t / 9 + 0.45) % 1, gr = s < 0.55 ? ease(s / 0.55) : 1, rip = clamp((s - 0.55) / 0.2, 0, 1), hv = clamp((s - 0.75) / 0.1, 0, 1);
      var col = hex('#3F7F4E', '#C9A24A', rip), ear = hex('#7FA35A', GOLD, rip);
      A.plot.forEach(function (pg2) { pg2.setAttribute('stroke', col); });
      A.pl.forEach(function (p) {
        var h = s < 0.75 ? 1.2 + (p.h - 1.2) * gr : s < 0.85 ? (hv > (p.i + 0.5) / 6 ? 1.6 : p.h) : 0;
        if (h <= 0) { p.p.setAttribute('d', 'M0 0'); op(p.e, 0); return; }
        p.p.setAttribute('d', plantD(p.x, p.y, h));
        p.e.setAttribute('cy', F(p.y - h)); p.e.setAttribute('fill', ear); op(p.e, h > 4 ? clamp((s - 0.35) / 0.15, 0, 1) : 0);
      });
      A.flow.setAttribute('stroke-dashoffset', F(-t * 14));
      A.pool.setAttribute('rx', F(6.8 + Math.sin(t * 6) * 0.35));
      cyc(LIVE.drops, t * 1.4, function (d2, q) { d2.c.setAttribute('cx', F(d2.x - q * 2.5)); d2.c.setAttribute('cy', F(d2.y + q * q * 8)); op(d2.c, 1 - q * 0.6); });
      var a = t * 7, arm = '';
      A.cup.forEach(function (cp, k) { var an = a + k * 2.094, x1 = A.hub + Math.cos(an) * 5, y1 = 232 + Math.sin(an) * 1.1; cp.setAttribute('cx', F(x1)); cp.setAttribute('cy', F(y1)); cp.setAttribute('r', F(1.25 + 0.3 * Math.sin(an))); arm += 'M' + A.hub + ' 232 L' + F(x1) + ' ' + F(y1); });
      A.arm.setAttribute('d', arm);
      // the researcher: walks to a plot, stops, bends and reads the rod; 3 plots, there and back, in 20 seconds
      var seg = (t % 20) / 5, si = Math.floor(seg), u = seg - si, ORD = [0, 1, 2, 1, 0], xa = A.st[ORD[si]], xb = A.st[ORD[si + 1]], walk = u < 0.4;
      at(A.man, walk ? mix(xa, xb, ease(u / 0.4)) : xb, walk ? -Math.abs(Math.sin(t * 9)) * 0.5 : 0, xb >= xa ? 1 : -1);
      stride(A.p, walk ? Math.sin(t * 9) * 2.6 : 0);
      lean(A.p, walk ? 4 : 10 + 10 * Math.sin(clamp((u - 0.4) / 0.6, 0, 1) * Math.PI));
    };
  })(P[0], CX[0], 0);

  // 1. 2010: the company is incorporated and the land for the plant is bought. At a table, the papers are stamped. On the land,
  //    a surveyor sights through a level on its tripod to a marked staff at the far side, the corner pillars stand whitewashed
  //    with red tops, and pegs go in along the line, 1 after another, when the journey reaches 2010.
  (function (g, c, n) {
    var A = LIVE.land = { peg: [] };
    shadow(g, c, 138);
    path(g, 'M' + (c - 128) + ' 272 L' + (c + 128) + ' 272 L' + (c + 132) + ' 298 L' + (c - 132) + ' 298Z', '#CDB68A', '#A1825A', 0.8);
    for (i = 0; i < 9; i++) el('ellipse', { cx: c - 110 + i * 27 + (i % 2) * 9, cy: 279 + (i % 3) * 5, rx: 2.4, ry: 0.9, fill: '#B89D6C' }, g);
    path(g, 'M' + (c - 122) + ' 263 H' + (c + 122), null, '#F7F4EE', 0.6).setAttribute('stroke-dasharray', '3 2');
    [[c - 127, 257, 15], [c + 121, 257, 15], [c - 133, 282, 16], [c + 127, 282, 16]].forEach(function (p) { rect(g, { x: p[0], y: p[1], width: 6, height: p[2], fill: '#F4F0E6', stroke: INK, 'stroke-width': 0.7 }); rect(g, { x: p[0], y: p[1], width: 6, height: 3, fill: '#B8432F' }); });
    // the level on its tripod, the surveyor at the eyepiece, and the staff at the far side
    path(g, 'M' + (c - 70) + ' 271 L' + (c - 77) + ' 298 M' + (c - 70) + ' 271 L' + (c - 63) + ' 298 M' + (c - 70) + ' 271 L' + (c - 69.5) + ' 298', null, '#5B4630', 1.1);
    rect(g, { x: c - 75, y: 265, width: 11, height: 5, rx: 1, fill: '#E1A93A', stroke: INK, 'stroke-width': 0.6 });
    rect(g, { x: c - 64, y: 266, width: 2.2, height: 3, fill: '#3A3F3C' });
    person(g, c - 85, '#9AA9AB', '#E9E2D2', 24);
    A.sight = path(g, 'M' + (c - 61) + ' 267.5 H' + (c + 57), null, '#FFE7A8', 0.9); A.sight.setAttribute('stroke-dasharray', '4 4');
    rect(g, { x: c + 57, y: 246, width: 3.2, height: 52, fill: '#FBFAF5', stroke: INK, 'stroke-width': 0.5 });
    for (i = 0; i < 6; i++) rect(g, { x: c + 57, y: 249 + i * 8, width: 3.2, height: 3.2, fill: '#C0392B' });
    person(g, c + 67, '#F1ECDF', '#E9E2D2', -4);
    [c - 40, c - 14, c + 12, c + 38].forEach(function (px) {
      var pg = el('g', {}, g);
      path(pg, 'M' + px + ' 293 V279', null, '#7A5534', 1.3); el('path', { d: 'M' + px + ' 279 l7 2.4 l-7 2.4z', fill: '#C0392B' }, pg);
      A.peg.push(pg);
    });
    // the papers of incorporation, stamped at a table by a clerk
    person(g, c + 112, '#E9E2D2', null, -10);
    path(g, 'M' + (c + 86) + ' 281 L' + (c + 120) + ' 281 L' + (c + 116) + ' 285 L' + (c + 82) + ' 285Z', '#8A6B4A', INK, 0.7);
    path(g, 'M' + (c + 84) + ' 285 V298 M' + (c + 115) + ' 285 V298', null, '#5B4630', 1.4);
    path(g, 'M' + (c + 92) + ' 281.6 L' + (c + 108) + ' 281.6 L' + (c + 106) + ' 284 L' + (c + 90) + ' 284Z', '#FBFAF5', '#8C826E', 0.4);
    A.seal = el('ellipse', { cx: c + 99, cy: 282.8, rx: 2.4, ry: 0.9, fill: '#C0392B' }, g);
    A.arm = path(g, '', null, '#E9E2D2', 1.6);
    A.stamp = el('g', {}, g);
    rect(A.stamp, { x: c + 96.5, y: -3, width: 5, height: 3, fill: '#3A3F3C' }); rect(A.stamp, { x: c + 98, y: -10, width: 2, height: 7, fill: '#8A6B4A' }); circ(A.stamp, c + 99, -11, 2, '#8A6B4A');
    at(A.stamp, 0, 272);
    ANIM[n] = function (t) {
      var s = since(n);
      A.sight.setAttribute('stroke-dashoffset', F(-t * 10)); op(A.sight, 0.55 + 0.35 * Math.sin(t * 3));
      A.peg.forEach(function (pg, k) { var a = s - 1.4 - k * 0.8; op(pg, a > 0 ? 1 : 0); pg.setAttribute('transform', 'translate(0 ' + F(-(1 - clamp(a / 0.3, 0, 1)) * 9) + ')'); });
      var ph = (s % 4) / 4, sy = ph < 0.1 ? 272 : ph < 0.18 ? mix(272, 281.6, (ph - 0.1) / 0.08) : ph < 0.24 ? 281.6 : ph < 0.36 ? mix(281.6, 272, (ph - 0.24) / 0.12) : 272;
      at(A.stamp, 0, sy); op(A.seal, s > 0.72 ? 1 : 0);
      A.arm.setAttribute('d', 'M' + (c + 108) + ' 276 L' + (c + 99) + ' ' + F(sy - 11));
    };
  })(P[1], CX[1], 1);

  // 2. 2011: building the plant, and the first blended fertiliser. When the journey reaches 2011, the steel columns rise, a tower
  //    crane sets the saw-tooth roof 1 bay after another, the walls close in and the crane goes. Then the plant runs, drawn open
  //    at the front: a wheel loader carries urea (white), DAP (dark) and potash (red) from their bays to the intake; a bucket
  //    elevator lifts them into the mixing drum; the blend runs into the bag, and a worker closes it. The lens shows the blend:
  //    3 kinds of granule, mixed. A generic bulk-blending line, not a drawing of VAN's own equipment.
  (function (g, c, n) {
    var A = LIVE.plant = { col: [], tooth: [], buck: [], tumb: [], bolt: [], bl: [], mix: [], drop: [] };
    var RM = [['#F4F1E8', '#A9A294'], ['#4A4038', '#231E1A'], ['#C2604A', '#7E3A2A']];
    shadow(g, c, 138);
    var sh = A.shell = el('g', {}, g);
    rect(sh, { x: c - 120, y: 236, width: 236, height: 62, fill: '#4D463C' });
    rect(sh, { x: c - 120, y: 291, width: 236, height: 7, fill: '#6A604F' });
    rect(sh, { x: c - 128, y: 236, width: 8, height: 62, fill: WALL, stroke: INK, 'stroke-width': 1 });
    rect(sh, { x: c + 114, y: 236, width: 8, height: 62, fill: WALL, stroke: INK, 'stroke-width': 1 });
    var pr = A.prod = el('g', {}, g);
    // the 3 bays of raw material
    [c - 118, c - 95, c - 72, c - 49].forEach(function (x0) { rect(pr, { x: x0, y: 282, width: 2.4, height: 16, fill: '#B9B3A6' }); });
    A.heap = [c - 106, c - 83, c - 60];
    A.heap.forEach(function (hx, k) {
      path(pr, 'M' + (hx - 10) + ' 298 Q' + hx + ' 272 ' + (hx + 10) + ' 298Z', RM[k][0], RM[k][1], 0.6);
      for (j = 0; j < 7; j++) circ(pr, F(hx - 6 + j * 2 + (j % 2) * 0.7), F(296 - ((j * 3) % 7) * 1.1), 0.8, RM[k][1]);
    });
    // the intake hopper, the bucket elevator and the chute into the drum
    path(pr, 'M' + (c - 24) + ' 287 L' + (c - 6) + ' 287 L' + (c - 11) + ' 296 L' + (c - 19) + ' 296Z', '#9AA3A0', INK, 0.8);
    path(pr, 'M' + (c - 11) + ' 294 H' + (c - 3), null, '#7E8C89', 3);
    rect(pr, { x: c - 4, y: 238, width: 8, height: 58, fill: '#7E8C89', stroke: INK, 'stroke-width': 0.8 });
    rect(pr, { x: c - 6, y: 233, width: 12, height: 7, rx: 2, fill: '#7E8C89', stroke: INK, 'stroke-width': 0.8 });
    for (i = 0; i < 8; i++) A.buck.push({ c: rect(pr, { x: c - 3, y: 290 - i * 6, width: 2.6, height: 1.6, fill: '#2A2E2B' }), k: i / 8 });
    path(pr, 'M' + (c + 5) + ' 237 L' + (c + 17) + ' 254', null, '#7E8C89', 3);
    // the mixing drum on its stand, its riding rings, rivets that run down as it turns, and a window into it
    var MX0 = c + 16, MX1 = c + 62, MCX = (MX0 + MX1) / 2;
    path(pr, 'M' + (MX0 + 3) + ' 280 V291 M' + (MX1 - 3) + ' 280 V291', null, '#36312B', 1.8);
    rect(pr, { x: MX0, y: 278, width: MX1 - MX0, height: 3, fill: '#3A3F3C' });
    rect(pr, { x: MX0, y: 254, width: MX1 - MX0, height: 22, fill: '#7E8C89', stroke: INK, 'stroke-width': 1 });
    path(pr, 'M' + MX0 + ' 257 H' + MX1, null, '#A9B5B1', 1.6);
    el('ellipse', { cx: MX0, cy: 265, rx: 3, ry: 11, fill: '#6C7976', stroke: INK, 'stroke-width': 0.9 }, pr);
    el('ellipse', { cx: MX1, cy: 265, rx: 3, ry: 11, fill: '#2A2621', stroke: INK, 'stroke-width': 0.9 }, pr);
    [MX0 + 6, MX1 - 6].forEach(function (x0) { rect(pr, { x: x0 - 2.4, y: 253, width: 4.8, height: 24, rx: 1, fill: '#2E3330' }); });
    [MX0 + 11, MX1 - 11].forEach(function (bx, b) { for (j = 0; j < 3; j++) A.bolt.push({ c: circ(pr, bx, 258 + j * 6, 0.75, '#C9D1CE'), k: j / 3 + b * 0.17, y0: 256 }); });
    rect(pr, { x: MX0 + 14, y: 257, width: MX1 - MX0 - 28, height: 17, fill: '#2A2621', stroke: '#A9B5B1', 'stroke-width': 0.8 });
    for (i = 0; i < 16; i++) A.tumb.push({ c: circ(pr, MCX, 266, 0.95, RM[i % 3][0]), a: i * 2.39, r: 1.5 + (i * 7 % 6), w: 1.6 + (i % 4) * 0.25 });
    // the discharge chute, the bagging spout and the bag that fills; the worker; the stack of filled bags
    path(pr, 'M' + (MX1 + 2) + ' 270 L' + (c + 72) + ' 276', null, '#7E8C89', 3);
    path(pr, 'M' + (c + 68) + ' 274 L' + (c + 78) + ' 274 L' + (c + 75.5) + ' 280 L' + (c + 70.5) + ' 280Z', '#9AA3A0', INK, 0.6);
    path(pr, 'M' + (c + 67) + ' 283 L' + (c + 79) + ' 283 L' + (c + 80) + ' 297 Q' + (c + 73) + ' 299 ' + (c + 66) + ' 297Z', '#FBFAF5', '#8C826E', 0.6);
    A.fill = rect(pr, { x: c + 67.6, y: 290, width: 11.8, height: 7, fill: '#CFC6B6' });
    for (i = 0; i < 4; i++) A.bl.push({ c: circ(pr, c + 73, 281 + i * 2, 0.8, RM[i % 3][0], RM[i % 3][1], 0.2), k: i / 4 });
    person(pr, c + 88, '#9AA9AB', null, -12);
    for (i = 0; i < 3; i++) for (j = 0; j < 3 - i; j++) rect(pr, { x: c + 93 + j * 7 + i * 3.5, y: 291 - i * 7, width: 6.6, height: 7, rx: 1.5, fill: '#F1ECDF', stroke: '#8C826E', 'stroke-width': 0.5 });
    // the wheel loader (drawn facing left; turned round by mirroring)
    var L = A.loader = el('g', {}, pr);
    rect(L, { x: -9, y: -11, width: 19, height: 7, rx: 1.5, fill: '#E1A93A', stroke: INK, 'stroke-width': 0.6 });
    rect(L, { x: -3, y: -19, width: 8, height: 8, fill: '#E1A93A', stroke: INK, 'stroke-width': 0.6 }); rect(L, { x: -1.6, y: -17.6, width: 5.2, height: 4, fill: '#BFD6DE' });
    rect(L, { x: 7, y: -14, width: 2, height: 4, fill: '#3A3F3C' });
    [-5, 6].forEach(function (wx) { circ(L, wx, -3.6, 3.6, INK); circ(L, wx, -3.6, 1.3, '#9A9488'); });
    A.boom = path(L, '', null, '#C8901F', 1.8);
    A.load = el('path', { fill: RM[0][0], stroke: RM[0][1], 'stroke-width': 0.3 }, L);
    A.bucket = el('path', { fill: '#5B6360', stroke: INK, 'stroke-width': 0.5 }, L);
    for (i = 0; i < 4; i++) A.drop.push(circ(pr, c - 16 + i * 0.7, 284, 0.9, RM[0][0], RM[0][1], 0.2));
    function rot(px, py, ox, oy, a) { var co = Math.cos(a), si = Math.sin(a), dx = px - ox, dy2 = py - oy; return F(ox + dx * co - dy2 * si) + ' ' + F(oy + dx * si + dy2 * co); }
    function bucketD(bx, by, a) { return 'M' + [[-4.5, 0], [1.5, 0], [1.5, -4.5], [-3.5, -5.5]].map(function (p) { return rot(bx + p[0], by + p[1], bx + 1.5, by - 2, a); }).join(' L') + 'Z'; }
    function loadD(bx, by, a) { return 'M' + rot(bx - 3.5, by - 5.5, bx + 1.5, by - 2, a) + ' Q' + rot(bx - 1.5, by - 9.5, bx + 1.5, by - 2, a) + ' ' + rot(bx + 1.5, by - 4.5, bx + 1.5, by - 2, a) + 'Z'; }
    // the steel columns, the roof bays and the tower crane
    [c - 124, c - 45, c + 9, c + 113].forEach(function (x0) { A.col.push(rect(g, { x: x0, y: 236, width: 3.4, height: 62, fill: '#36312B' })); });
    for (i = 0; i < 6; i++) { var tg = el('g', {}, g), x1 = c - 124 + i * 40; path(tg, 'M' + x1 + ' 236 L' + (x1 + 40) + ' 214 L' + (x1 + 40) + ' 236Z', ROOF, INK, 1); rect(tg, { x: x1 + 36.5, y: 217, width: 3, height: 19, fill: '#8FA6A8' }); A.tooth.push(tg); }
    var K = A.crane = el('g', { opacity: 0 }, g), KX = c + 100, lat = '';
    path(K, 'M' + (KX - 2) + ' 298 V152 M' + (KX + 2) + ' 298 V152', null, '#D9A23A', 1.2);
    for (j = 298; j > 158; j -= 8) lat += 'M' + (KX - 2) + ' ' + j + ' L' + (KX + 2) + ' ' + (j - 8);
    path(K, lat, null, '#D9A23A', 0.6);
    path(K, 'M' + (c - 112) + ' 152 H' + (KX + 26), null, '#D9A23A', 2);
    path(K, 'M' + KX + ' 141 L' + (c - 112) + ' 152 M' + KX + ' 141 L' + (KX + 26) + ' 152 M' + KX + ' 152 V141', null, '#8C826E', 0.6);
    rect(K, { x: KX + 16, y: 152, width: 10, height: 6, fill: '#7E8C89', stroke: INK, 'stroke-width': 0.5 });
    rect(K, { x: KX - 9, y: 153, width: 7, height: 6, fill: '#E1A93A', stroke: INK, 'stroke-width': 0.5 });
    A.trol = rect(K, { x: c - 106, y: 152.5, width: 5, height: 2.4, fill: '#3A3F3C' });
    A.rope = path(K, '', null, INK, 0.5);
    A.sheet = path(K, '', ROOF, INK, 0.6);
    // the lens: the blend, 3 kinds of granule mixed
    var Z = lens(g, c - 70, 204, 21, MCX - 6, 262);
    A.lens = Z.frame;
    circ(Z.g, c - 70, 204, 19, '#E9E2D2');
    for (i = 0; i < 30; i++) A.mix.push({ c: circ(Z.g, F(c - 70 + Math.cos(i * 2.4) * (2 + (i * 37 % 15))), F(204 + Math.sin(i * 2.4) * (2 + (i * 37 % 15))), 1.9 + (i % 4) * 0.3, RM[i % 3][0], RM[i % 3][1], 0.4), r: 2 + (i * 37 % 15), a: i * 2.4, w: 0.18 + (i % 5) * 0.05 });
    ANIM[n] = function (t) {
      var s = since(n), cu = ease(clamp(s / 0.8, 0, 1));
      // building: the columns rise, the crane sets the roof bays, the walls close in, the crane goes, and the plant starts
      A.col.forEach(function (cl) { cl.setAttribute('y', F(298 - 62 * cu)); cl.setAttribute('height', F(62 * cu)); });
      A.tooth.forEach(function (tg2, z) { var a = clamp((s - 0.6 - z * 0.48) / 0.25, 0, 1); op(tg2, a > 0 ? 1 : 0); tg2.setAttribute('transform', 'translate(0 ' + F(-(1 - a) * 10) + ')'); });
      op(A.shell, clamp((s - 1.4) / 1, 0, 1));
      var ko = s < 3.3 ? clamp(s / 0.3, 0, 1) : clamp(1 - (s - 3.3) / 0.7, 0, 1);
      op(A.crane, ko);
      if (ko > 0) {
        var hx2 = mix(c - 104, c + 96, clamp((s - 0.6) / 2.4, 0, 1)), hy = 202 + Math.sin(s * 3) * 1.5;
        A.trol.setAttribute('x', F(hx2 - 2.5)); A.rope.setAttribute('d', 'M' + F(hx2) + ' 155 V' + F(hy));
        A.sheet.setAttribute('d', s < 3.25 ? 'M' + F(hx2 - 14) + ' ' + F(hy + 8) + ' L' + F(hx2 + 14) + ' ' + F(hy + 2) + ' L' + F(hx2 + 14) + ' ' + F(hy + 4) + ' L' + F(hx2 - 14) + ' ' + F(hy + 10) + 'Z' : 'M0 0');
      }
      op(A.prod, clamp((s - 2.6) / 0.8, 0, 1)); op(A.lens, clamp((s - 3.4) / 0.6, 0, 1));
      // the loader: 6 seconds for each bay in turn: fill the bucket, turn, drive to the intake, tip, turn, drive to the next bay
      var T = t % 18, k = Math.floor(T / 6), ph = (T % 6) / 6, hx = A.heap[k], nx = A.heap[(k + 1) % 3], PIT = c - 30, x2, face = 1, by = -8, a2 = 0, full = false;
      if (ph < 0.18) { x2 = hx + 16; by = ph < 0.1 ? -3 : mix(-3, -8, (ph - 0.1) / 0.08); full = ph > 0.07; }
      else if (ph < 0.5) { face = -1; x2 = mix(hx + 16, PIT, ease((ph - 0.18) / 0.32)); full = true; }
      else if (ph < 0.68) { face = -1; x2 = PIT; by = mix(-8, -17, clamp((ph - 0.5) / 0.06, 0, 1)); a2 = -1.3 * clamp((ph - 0.56) / 0.05, 0, 1) * (ph < 0.64 ? 1 : clamp((0.68 - ph) / 0.04, 0, 1)); full = ph < 0.59; }
      else x2 = mix(PIT, nx + 16, ease(clamp((ph - 0.7) / 0.3, 0, 1)));
      var drive = (ph > 0.18 && ph < 0.5) || ph > 0.7;
      at(A.loader, x2, 298 - (drive ? Math.abs(Math.sin(t * 12)) * 0.4 : 0), face);
      A.boom.setAttribute('d', 'M-5 -12 L' + F(-15) + ' ' + F(by - 2));
      A.bucket.setAttribute('d', bucketD(-16, by, a2));
      A.load.setAttribute('d', loadD(-16, by, a2)); A.load.setAttribute('fill', RM[k][0]); A.load.setAttribute('stroke', RM[k][1]); op(A.load, full ? 1 : 0);
      A.drop.forEach(function (d2, z) { var q = (((ph - 0.57) / 0.1) + z * 0.25) % 1; d2.setAttribute('cy', F(281 + q * 9)); d2.setAttribute('fill', RM[k][0]); op(d2, ph > 0.57 && ph < 0.67 ? 1 : 0); });
      cyc(A.buck, t * 0.35, function (d2, q) { if (q < 0.5) { d2.c.setAttribute('x', F(c - 3)); d2.c.setAttribute('y', F(292 - q / 0.5 * 52)); } else { d2.c.setAttribute('x', F(c + 0.4)); d2.c.setAttribute('y', F(240 + (q - 0.5) / 0.5 * 52)); } });
      cyc(A.bolt, t * 0.3, function (d2, q) { d2.c.setAttribute('cy', F(d2.y0 + q * 18)); op(d2.c, Math.sin(q * Math.PI) * 0.9); });
      A.tumb.forEach(function (d2) { var an = d2.a + t * d2.w; d2.c.setAttribute('cx', F(MCX + Math.cos(an) * d2.r * 1.3)); d2.c.setAttribute('cy', F(266 + Math.sin(an) * d2.r * 0.6)); });
      var bf = (t % 4) / 4; A.fill.setAttribute('y', F(296.5 - bf * 12.5)); A.fill.setAttribute('height', F(0.5 + bf * 12.5));
      cyc(A.bl, t * 1.5, function (d2, q) { d2.c.setAttribute('cy', F(280 + q * (15 - bf * 12))); op(d2.c, q < 0.95 ? 1 : 0); });
      A.mix.forEach(function (d2) { var an = d2.a + t * d2.w; d2.c.setAttribute('cx', F(c - 70 + Math.cos(an) * d2.r)); d2.c.setAttribute('cy', F(204 + Math.sin(an) * d2.r * 0.92)); });
    };
  })(P[2], CX[2], 2);

  // 3. 2014: the coating line, drawn open so the process shows (Tahir, 7 Dec 2026: coated fertiliser is made in a drum where
  //    the base product goes in first and the sprays and other nutrients are placed on it). A generic rotary coating drum, as the
  //    fertiliser industry uses: the base granules run from the feed hopper down a chute into the turning drum; lifters carry the
  //    bed up and drop it as a curtain; 2 nozzles spray a liquid coat onto the rolling bed; a feeder adds nutrient powder, which
  //    sticks to the wet granules; a last nozzle seals the coat. The granules change colour along the drum as the layers build.
  //    The coated granules leave over a shaking screen into the bag. The lens shows 1 granule as its layers build. No words.
  (function (g, c) {
    var C = LIVE.coat = { bolts: [], flights: [], curtain: [], bed: [], mist: [], drops: [], dust: [], feed: [], out: [], ring: [], speck: [] };
    var COL = ['#E8E5DA', '#DDB866', '#EBCFC2', '#C99A45'], STOP = [0, 0.33, 0.62, 1];
    function gcol(u) { u = clamp(u, 0, 1); var s = u < STOP[1] ? 0 : u < STOP[2] ? 1 : 2; return hex(COL[s], COL[s + 1], (u - STOP[s]) / (STOP[s + 1] - STOP[s])); }
    var XI = c - 82, XO = c + 52, X0 = c - 54, X1 = c + 26;      // drum inlet and outlet; the cut-away window
    function dy(x) { return (x - XI) * 4 / (XO - XI); }          // the drum falls 4 units from inlet to outlet
    shadow(g, c, 140);
    // the bay: dark back wall, floor, roof truss and columns; the front wall is left off so the line shows
    rect(g, { x: c - 132, y: 204, width: 264, height: 94, fill: '#4D463C' });
    rect(g, { x: c - 132, y: 290, width: 264, height: 8, fill: '#6A604F' });
    path(g, 'M' + (c - 140) + ' 204 L' + c + ' 182 L' + (c + 140) + ' 204Z', ROOF, INK, 1);
    path(g, 'M' + (c - 118) + ' 204 L' + c + ' 190 L' + (c + 118) + ' 204 M' + (c - 60) + ' 204 V197 M' + (c + 60) + ' 204 V197 M' + c + ' 204 V190', null, '#6B533A', 1);
    [c - 134, c + 128].forEach(function (x0) { rect(g, { x: x0, y: 204, width: 6, height: 94, fill: '#36312B' }); });
    // the feed hopper with the base granules, on legs, and the chute into the drum inlet
    [c - 122, c - 96].forEach(function (x0) { path(g, 'M' + x0 + ' 214 V290', null, '#36312B', 1.6); });
    path(g, 'M' + (c - 124) + ' 212 L' + (c - 94) + ' 212 L' + (c - 104) + ' 232 L' + (c - 114) + ' 232Z', '#9AA3A0', INK, 0.9);
    path(g, 'M' + (c - 122) + ' 212 Q' + (c - 116) + ' 205 ' + (c - 110) + ' 210 Q' + (c - 104) + ' 204 ' + (c - 96) + ' 212Z', COL[0], '#8C826E', 0.5);
    rect(g, { x: c - 111, y: 232, width: 4, height: 6, fill: '#7E8C89' });
    path(g, 'M' + (c - 109) + ' 238 L' + (XI - 2) + ' 257', null, '#7E8C89', 3.4);
    for (i = 0; i < 6; i++) C.feed.push({ c: el('circle', { cx: mix(c - 109, XI - 2, i / 6), cy: mix(238, 257, i / 6) - 1.6, r: 1.3, fill: COL[0], stroke: '#8C826E', 'stroke-width': 0.3 }, g), k: i / 6, x0: c - 109, y0: 238, x1: XI - 2, y1: 257 });
    // the base frame, the motor and its pinion, the trunnion rollers
    rect(g, { x: c - 94, y: 286, width: 158, height: 6, fill: '#3A3F3C' });
    rect(g, { x: c - 94, y: 276, width: 12, height: 10, rx: 1.5, fill: '#2F5F78', stroke: INK, 'stroke-width': 0.6 });
    path(g, 'M' + (c - 82) + ' 281 H' + (c - 76), null, '#3A3F3C', 2);
    [[c - 68, 282], [c - 57, 282], [c + 31, 284.5], [c + 42, 284.5]].forEach(function (r0) { el('circle', { cx: r0[0], cy: r0[1], r: 3.4, fill: '#5B6360', stroke: INK, 'stroke-width': 0.6 }, g); });
    // the drum shell, its ends, the girth gear and the 2 riding rings
    path(g, 'M' + XI + ' 247 L' + XO + ' 251 L' + XO + ' 281 L' + XI + ' 277Z', '#7E8C89', INK, 1);
    path(g, 'M' + XI + ' 251 L' + XO + ' 255', null, '#A9B5B1', 2);
    el('ellipse', { cx: XI, cy: 262, rx: 4, ry: 15, fill: '#6C7976', stroke: INK, 'stroke-width': 0.9 }, g);
    el('ellipse', { cx: XO, cy: 266, rx: 4, ry: 15, fill: '#2A2621', stroke: INK, 'stroke-width': 0.9 }, g);
    rect(g, { x: c - 77, y: 244.5, width: 5, height: 35, fill: '#3A3F3C' });
    for (j = 0; j < 7; j++) rect(g, { x: c - 78, y: 245 + j * 5, width: 7, height: 1.6, fill: '#2A2E2B' });
    [c - 66, c + 34].forEach(function (x0) { rect(g, { x: x0 - 3, y: 245.5 + dy(x0), width: 6, height: 33, rx: 1, fill: '#2E3330' }); });
    // rivets on the closed parts of the shell; they run down the near side as the drum turns
    [c - 70, c - 61, c + 30, c + 39, c + 46].forEach(function (bx, n) {
      for (j = 0; j < 3; j++) C.bolts.push({ c: el('circle', { cx: bx, cy: (249 + dy(bx) + ((j / 3 + n * 0.11) % 1) * 27).toFixed(1), r: 0.8, fill: '#C9D1CE' }, g), k: j / 3 + n * 0.11, y0: 249 + dy(bx) });
    });
    // the cut-away window: the inside of the drum
    path(g, 'M' + X0 + ' ' + (249 + dy(X0)) + ' L' + X1 + ' ' + (249 + dy(X1)) + ' L' + X1 + ' ' + (279 + dy(X1)) + ' L' + X0 + ' ' + (279 + dy(X0)) + 'Z', '#2A2621', '#A9B5B1', 1);
    // lifters on the far wall: they rise as the drum turns
    for (i = 0; i < 8; i++) { var fxl = X0 + 5 + i * 10; C.flights.push({ c: el('line', { x1: fxl, x2: fxl, y1: 270, y2: 266, stroke: '#6E6458', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g), k: (i * 0.37) % 1, y1: 272 + dy(fxl) }); }
    // the rolling bed: its colour changes along the drum as the layers build
    var bgd = el('linearGradient', { id: 'pnBed', gradientUnits: 'userSpaceOnUse', x1: X0, y1: 0, x2: X1, y2: 0 }, defs);
    for (i = 0; i < 4; i++) el('stop', { offset: STOP[i], 'stop-color': COL[i] }, bgd);
    path(g, 'M' + X0 + ' ' + (272 + dy(X0)) + ' Q' + ((X0 + X1) / 2) + ' ' + (269 + dy((X0 + X1) / 2)) + ' ' + X1 + ' ' + (272 + dy(X1)) + ' L' + X1 + ' ' + (278.5 + dy(X1)) + ' L' + X0 + ' ' + (278.5 + dy(X0)) + 'Z', 'url(#pnBed)');
    for (x = X0 + 2; x < X1 - 1; x += 2.6) { var u0 = (x - X0) / (X1 - X0); C.bed.push({ c: el('circle', { cx: x, cy: 271, r: 1.25, fill: gcol(u0), stroke: '#5E5446', 'stroke-width': 0.2 }, g), k: x * 0.37, x: x, y: 271.2 + dy(x) - Math.sin(u0 * Math.PI) * 2 }); }
    // the curtain: granules that the lifters drop through the sprays
    for (i = 0; i < 12; i++) { var cxl = X0 + 4 + i * 6.4, u1 = (cxl - X0) / (X1 - X0); C.curtain.push({ c: el('circle', { cx: cxl, cy: (252 + dy(cxl) + ((i * 0.41) % 1) * 15).toFixed(1), r: 1.1, fill: gcol(u1) }, g), k: (i * 0.41) % 1, y0: 252 + dy(cxl), y1: 270 + dy(cxl) - Math.sin(u1 * Math.PI) * 2 }); }
    // the liquid tanks on the stand and the spray pipe along the axis of the drum
    path(g, 'M' + (c + 46) + ' 240 V248 M' + (c + 72) + ' 240 V248', null, '#36312B', 1.4);
    rect(g, { x: c + 42, y: 220, width: 18, height: 20, rx: 3, fill: '#B9C3C0', stroke: INK, 'stroke-width': 0.8 });
    rect(g, { x: c + 44, y: 229, width: 14, height: 9, rx: 1.5, fill: '#E3B75A' });
    rect(g, { x: c + 63, y: 226, width: 11, height: 14, rx: 2.5, fill: '#7A5230', stroke: INK, 'stroke-width': 0.8 });
    path(g, 'M' + (c + 51) + ' 240 V246 H' + (XO + 7) + ' V266 H' + (XO + 2) + ' M' + (c + 68) + ' 240 V244 H' + (XO + 9) + ' V266', null, '#C9CFCC', 1.4);
    path(g, 'M' + (X0 + 4) + ' ' + (258 + dy(X0)) + ' L' + X1 + ' ' + (258 + dy(X1)), null, '#C9CFCC', 1.6);
    // the nozzles: 2 spray the liquid coat, 1 seals it; each spray is a fan of mist with droplets
    [[X0 + 10, '#E9BE5E'], [X0 + 24, '#E9BE5E'], [X0 + 66, '#A87440']].forEach(function (nz, n) {
      var ny = 259.5 + dy(nz[0]), by = 271 + dy(nz[0]) - Math.sin(((nz[0] - X0) / (X1 - X0)) * Math.PI) * 2;
      path(g, 'M' + (nz[0] - 1.4) + ' ' + (ny - 1.2) + ' h2.8 l-0.6 1.6 h-1.6z', '#D7DCDA', INK, 0.3);
      C.mist.push({ c: el('path', { d: 'M' + (nz[0] - 0.8) + ' ' + (ny + 0.6) + ' L' + (nz[0] + 0.8) + ' ' + (ny + 0.6) + ' L' + (nz[0] + 6.5) + ' ' + by + ' L' + (nz[0] - 6.5) + ' ' + by + 'Z', fill: nz[1], opacity: 0.42 }, g), k: n });
      for (j = 0; j < 5; j++) C.drops.push({ c: el('circle', { cx: nz[0], cy: ny, r: 0.55, fill: nz[1] }, g), k: j / 5 + n * 0.13, x: nz[0], y: ny + 0.8, s: (j - 2) / 2 });
    });
    // the powder hopper and its feeder: nutrient powder falls onto the wet bed
    var PX = X0 + 44;
    path(g, 'M' + (PX - 10) + ' 220 L' + (PX + 10) + ' 220 L' + (PX + 4) + ' 232 L' + (PX - 4) + ' 232Z', '#9AA3A0', INK, 0.8);
    path(g, 'M' + (PX - 9) + ' 220 Q' + PX + ' 214 ' + (PX + 9) + ' 220Z', COL[2], '#8C826E', 0.4);
    rect(g, { x: PX - 2.6, y: 232, width: 5.2, height: 17.5 + dy(PX), fill: '#7E8C89', stroke: INK, 'stroke-width': 0.5 });
    path(g, 'M' + (PX - 2.6) + ' 235 l5.2 2.4 M' + (PX - 2.6) + ' 239 l5.2 2.4 M' + (PX - 2.6) + ' 243 l5.2 2.4', null, '#3A3F3C', 0.6);
    for (j = 0; j < 12; j++) C.dust.push({ c: el('circle', { cx: PX + (j % 3 - 1) * 1.6, cy: 251 + dy(PX) + (j / 12) * 18, r: 0.75, fill: '#F6E1DA' }, g), k: j / 12, x: PX + (j % 3 - 1) * 1.6, y: 251 + dy(PX) });
    // out of the drum: a shaking screen, then the bag; filled bags stand beside it
    var scr = C.screen = el('g', {}, g);
    path(scr, 'M' + (c + 57) + ' 277 L' + (c + 87) + ' 282 L' + (c + 87) + ' 285 L' + (c + 57) + ' 280Z', '#9AA3A0', INK, 0.7);
    path(scr, 'M' + (c + 63) + ' 278 l0 3 M' + (c + 69) + ' 279 l0 3 M' + (c + 75) + ' 280 l0 3 M' + (c + 81) + ' 281 l0 3', null, '#5B6360', 0.5);
    path(g, 'M' + (c + 60) + ' 281 V290 M' + (c + 84) + ' 285 V290', null, '#36312B', 1.2);
    path(g, 'M' + (c + 88) + ' 286 L' + (c + 101) + ' 286 L' + (c + 103) + ' 297 Q' + (c + 94.5) + ' 299.5 ' + (c + 86) + ' 297Z', '#FBFAF5', '#8C826E', 0.6);
    rect(g, { x: c + 88, y: 290, width: 13, height: 2.4, fill: '#E9C352' });
    // the filled packs: this product is sold today as Vital Potash, so the real Vital Potash pack stands here (Tahir, 8 Dec 2026)
    packRow(g, ['vital-potash', 'vital-potash'], c + 105, 297.5, 18, 1.2);
    for (i = 0; i < 7; i++) C.out.push({ c: el('circle', { cx: c + 58 + i * 4, cy: 276 + i * 0.7, r: 1.25, fill: COL[3], stroke: '#5E5446', 'stroke-width': 0.2 }, g), k: i / 7 });
    C.c = c;
    person(g, c - 116, '#3E5C76', null, 0);
    // the lens: 1 granule cut through, its layers building from the base granule outwards
    var LX = c - 54, LY = 220;
    path(g, 'M' + (LX + 16) + ' ' + (LY + 16) + ' L' + (X0 + 70) + ' ' + (271 + dy(X0 + 70)), null, '#F7F4EE', 0.7).setAttribute('stroke-dasharray', '2 2');
    el('circle', { cx: LX, cy: LY, r: 23, fill: '#F7F4EE', stroke: INK, 'stroke-width': 1.2 }, g);
    el('circle', { cx: LX, cy: LY, r: 20.5, fill: 'none', stroke: GOLD, 'stroke-width': 0.8 }, g);
    var lens = C.lens = el('g', {}, g);
    [[17.4, '#8A5A2B'], [15.6, '#EBCFC2'], [12.4, '#DDB866']].forEach(function (r0) { C.ring.unshift(el('circle', { cx: LX, cy: LY, r: r0[0], fill: r0[1], stroke: '#6B5638', 'stroke-width': 0.3 }, lens)); });
    for (j = 0; j < 14; j++) { var an = j * 0.45 + (j % 2) * 0.2, rr = 13.2 + (j % 3) * 0.6; C.speck.push(el('circle', { cx: (LX + Math.cos(an) * rr).toFixed(2), cy: (LY + Math.sin(an) * rr).toFixed(2), r: 0.45, fill: '#B4766A' }, lens)); }
    el('circle', { cx: LX, cy: LY, r: 9, fill: COL[0], stroke: '#8C826E', 'stroke-width': 0.4 }, lens);
    path(lens, 'M' + (LX - 4) + ' ' + (LY - 2.5) + ' l4 -2.6 l4 2.6 l-1.3 4 h-5.4z M' + (LX - 2.6) + ' ' + (LY + 3.4) + ' l3.2 -1.3 l2.6 2', null, '#B7B2A6', 0.5);
  })(P[3], CX[3]);
  // the coating line moves: the drum turns, the curtain falls through the sprays, the powder falls, the screen shakes, the lens builds 1 granule
  ANIM[3] = function (t) {
    var C3 = LIVE.coat, cc = C3.c;
    cyc(C3.bolts, t * 0.3, function (d2, q) { d2.c.setAttribute('cy', (d2.y0 + q * 27).toFixed(1)); d2.c.setAttribute('opacity', (Math.sin(q * Math.PI) * 0.9).toFixed(2)); });
    cyc(C3.flights, t * 0.3, function (d2, q) { var y = d2.y1 - q * 22; d2.c.setAttribute('y1', y.toFixed(1)); d2.c.setAttribute('y2', (y - 4).toFixed(1)); d2.c.setAttribute('opacity', (Math.sin(q * Math.PI) * 0.85).toFixed(2)); });
    cyc(C3.curtain, t * 0.9, function (d2, q) { d2.c.setAttribute('cy', (d2.y0 + q * q * (d2.y1 - d2.y0)).toFixed(1)); d2.c.setAttribute('opacity', q < 0.93 ? 1 : 0); });
    C3.bed.forEach(function (d2) { d2.c.setAttribute('cx', (d2.x + Math.sin(t * 5 + d2.k) * 0.7).toFixed(2)); d2.c.setAttribute('cy', (d2.y + Math.cos(t * 6 + d2.k * 1.7) * 0.5).toFixed(2)); });
    C3.mist.forEach(function (d2) { d2.c.setAttribute('opacity', (0.32 + 0.2 * Math.sin(t * 9 + d2.k * 2.1)).toFixed(2)); });
    cyc(C3.drops, t * 1.6, function (d2, q) { d2.c.setAttribute('cx', (d2.x + d2.s * q * 6).toFixed(1)); d2.c.setAttribute('cy', (d2.y + q * 10).toFixed(1)); d2.c.setAttribute('opacity', (1 - q).toFixed(2)); });
    cyc(C3.dust, t * 0.8, function (d2, q) { d2.c.setAttribute('cx', (d2.x + Math.sin(q * 6 + d2.k * 9) * 1.8).toFixed(1)); d2.c.setAttribute('cy', (d2.y + q * 18).toFixed(1)); d2.c.setAttribute('opacity', (0.9 * (1 - q * q)).toFixed(2)); });
    cyc(C3.feed, t * 0.7, function (d2, q) { d2.c.setAttribute('cx', mix(d2.x0, d2.x1, q).toFixed(1)); d2.c.setAttribute('cy', (mix(d2.y0, d2.y1, q) - 1.6).toFixed(1)); d2.c.setAttribute('opacity', q < 0.95 ? 1 : 0); });
    cyc(C3.out, t * 0.45, function (d2, q) {
      var ox, oy, oo = 1, u2;
      if (q < 0.2) { u2 = q / 0.2; ox = cc + 54 + 4 * u2; oy = 274 + 3 * u2 * u2; }
      else if (q < 0.8) { u2 = (q - 0.2) / 0.6; ox = mix(cc + 58, cc + 86, u2); oy = mix(277, 282, u2) - 1.3; }
      else { u2 = (q - 0.8) / 0.2; ox = cc + 88 + 3 * u2; oy = 281 + 7 * u2; oo = 1 - u2; }
      d2.c.setAttribute('cx', ox.toFixed(1)); d2.c.setAttribute('cy', oy.toFixed(1)); d2.c.setAttribute('opacity', oo.toFixed(2));
    });
    C3.screen.setAttribute('transform', 'translate(' + (Math.sin(t * 40) * 0.45).toFixed(2) + ' 0)');
    // the lens, a 7 second loop: the base granule; the sprayed coat; the nutrient powder; the seal; then it starts again
    var ph = (t % 7) / 7, s1 = clamp((ph - 0.08) / 0.16, 0, 1), s2 = clamp((ph - 0.32) / 0.16, 0, 1), s3 = clamp((ph - 0.56) / 0.12, 0, 1);
    C3.ring[0].setAttribute('r', (9 + 3.4 * s1).toFixed(2)); C3.ring[0].setAttribute('opacity', s1 > 0 ? 1 : 0);
    C3.ring[1].setAttribute('r', (12.4 + 3.2 * s2).toFixed(2)); C3.ring[1].setAttribute('opacity', s2 > 0 ? 1 : 0);
    C3.ring[2].setAttribute('r', (15.6 + 1.8 * s3).toFixed(2)); C3.ring[2].setAttribute('opacity', s3 > 0 ? 1 : 0);
    C3.speck.forEach(function (d2) { d2.setAttribute('opacity', s2.toFixed(2)); });
    C3.lens.setAttribute('opacity', (ph > 0.92 ? 1 - (ph - 0.92) / 0.08 : 1).toFixed(2));
  };

  // 4. About 2016 to 2018: the Punjab soil testing programme. In a field, a sampler drives a soil auger at points along a zigzag;
  //    a flag marks each point, and each core goes into a cloth bag. At the soil testing laboratory, the results are written up
  //    in the district workbooks: 36 workbooks on the shelves fill 1 after another. Crates of sample bags stand under the window.
  //    The lens shows a soil pH meter whose needle settles on the alkaline side, as it did for most of the samples. No numbers.
  (function (g, c, n) {
    var A = LIVE.soil = { flag: [], book: [] };
    shadow(g, c - 5, 142);
    // the field sits close to the laboratory, so the sampler stays clear of the text panel on a laptop screen (Tahir, 8 Dec 2026)
    path(g, 'M' + (c - 108) + ' 276 L' + (c + 6) + ' 276 L' + (c + 10) + ' 298 L' + (c - 112) + ' 298Z', '#B39468', '#8D7550', 0.7);
    for (i = 0; i < 22; i++) path(g, 'M' + F(c - 106 + i * 5.2) + ' ' + (279 + (i % 4) * 5) + ' l0.6 -3', null, '#C9A86A', 0.8);
    var PTS = [[c - 96, 294], [c - 79, 281], [c - 62, 294], [c - 45, 281], [c - 28, 294], [c - 11, 281]];
    path(g, 'M' + PTS.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'), null, '#F7F4EE', 0.7).setAttribute('stroke-dasharray', '1.5 2.5');
    PTS.forEach(function (p) { var fg = el('g', {}, g); path(fg, 'M' + p[0] + ' ' + p[1] + ' V' + (p[1] - 9), null, '#5B4630', 0.9); el('path', { d: 'M' + p[0] + ' ' + (p[1] - 9) + ' l5 1.8 l-5 1.8z', fill: '#2E6FA3' }, fg); A.flag.push(fg); });
    // the sampler, his auger and the cloth bag at his side
    var S = A.man = el('g', {}, g);
    path(S, 'M-9 297 L-11 289 Q-8 286 -5 289 L-6 297Z', '#EFE6D2', '#8C826E', 0.5);
    A.aug = el('g', {}, S);
    path(A.aug, 'M6 298 V276', null, '#5B6360', 1.3);
    A.core = rect(A.aug, { x: 5.1, y: 293, width: 1.8, height: 5, fill: '#7A5534', opacity: 0 });
    A.bar = path(A.aug, 'M1 276 H11', null, '#3A3F3C', 1.6);
    A.p = person(S, 0, '#C8B88E', '#E9E2D2', 10);
    at(S, PTS[2][0] - 6, PTS[2][1] - 298, 1);
    // the soil testing laboratory: shelves of district workbooks behind the window; crates of sample bags under it
    rect(g, { x: c + 2, y: 238, width: 128, height: 60, fill: WALL, stroke: INK, 'stroke-width': 1.2 });
    rect(g, { x: c - 2, y: 232, width: 136, height: 7, fill: '#9AA9AB', stroke: INK, 'stroke-width': 1 });
    rect(g, { x: c + 12, y: 245, width: 82, height: 39, fill: '#5A4E40', stroke: INK, 'stroke-width': 0.8 });
    var BC = ['#2D5A3C', '#8A3F2E', '#2E5E8A'];
    for (j = 0; j < 3; j++) {
      rect(g, { x: c + 14, y: 257 + j * 12, width: 78, height: 1.4, fill: '#8A6B4A' });
      for (i = 0; i < 12; i++) A.book.push({ c: rect(g, { x: F(c + 16 + i * 6.3), y: 248 + j * 12, width: 4.6, height: 9, fill: BC[(i + j) % 3], stroke: '#2A2621', 'stroke-width': 0.3 }), f: BC[(i + j) % 3], on: true });
    }
    rect(g, { x: c + 104, y: 262, width: 18, height: 36, fill: '#6B5A48', stroke: INK, 'stroke-width': 0.8 });
    for (i = 0; i < 3; i++) {
      var cx0 = c + 16 + i * 27;
      for (j = 0; j < 4; j++) path(g, 'M' + F(cx0 + 2 + j * 5.5) + ' 291 L' + F(cx0 + 2.6 + j * 5.5) + ' 286 Q' + F(cx0 + 4.6 + j * 5.5) + ' 284 ' + F(cx0 + 6.6 + j * 5.5) + ' 286 L' + F(cx0 + 7.2 + j * 5.5) + ' 291Z', ['#EFE6D2', '#E5D8BC', '#F3ECDD'][j % 3], '#8C826E', 0.4);
      rect(g, { x: cx0, y: 289, width: 25, height: 9, fill: '#A1825A', stroke: INK, 'stroke-width': 0.6 });
    }
    // the lens: a soil pH meter. Its scale runs from acid (red) through neutral (green) to alkaline (blue and purple).
    var LX = c + 64, LY = 205, GY2 = LY + 5, Z = lens(g, LX, LY, 22, c + 50, 252);
    rect(Z.g, { x: LX - 15, y: LY - 12, width: 30, height: 22, rx: 4, fill: '#DCE3E2', stroke: '#5B6360', 'stroke-width': 0.6 });
    ['#C0392B', '#E08A3C', '#5C9A57', '#2E6FA3', '#6A4C93'].forEach(function (col, k) {
      var a0 = Math.PI + k * Math.PI / 5, a1 = a0 + Math.PI / 5;
      path(Z.g, 'M' + F(LX + Math.cos(a0) * 11) + ' ' + F(GY2 + Math.sin(a0) * 11) + ' A11 11 0 0 1 ' + F(LX + Math.cos(a1) * 11) + ' ' + F(GY2 + Math.sin(a1) * 11), null, col, 3);
    });
    A.needle = path(Z.g, '', null, INK, 0.9);
    circ(Z.g, LX, GY2, 1.4, INK);
    // the meter's probe stands in a cup of soil below it
    path(Z.g, 'M' + (LX - 5) + ' ' + (LY + 11.5) + ' L' + (LX + 5) + ' ' + (LY + 11.5) + ' L' + (LX + 4) + ' ' + (LY + 17) + ' L' + (LX - 4) + ' ' + (LY + 17) + 'Z', '#8A6A48', '#5B6360', 0.5);
    path(Z.g, 'M' + (LX + 1.5) + ' ' + (LY + 10) + ' V' + (LY + 15), null, '#3A3F3C', 0.9);
    ANIM[n] = function (t) {
      // the sampler: 3 seconds at each of the 6 points (walk, drive the auger, lift the core, drop it in the bag), then back
      var T = t % 20, k = -1, u = 0, x2, y2, walk = false, dir = 1, v = -1;
      if (T >= 18) { u = (T - 18) / 2; x2 = mix(PTS[5][0], PTS[0][0], ease(u)); y2 = mix(PTS[5][1], PTS[0][1], ease(u)); walk = true; dir = -1; }
      else {
        k = Math.floor(T / 3); u = (T % 3) / 3;
        if (k > 0 && u < 0.3) { var w = ease(u / 0.3); x2 = mix(PTS[k - 1][0], PTS[k][0], w); y2 = mix(PTS[k - 1][1], PTS[k][1], w); walk = true; }
        else { x2 = PTS[k][0]; y2 = PTS[k][1]; v = k === 0 ? u : (u - 0.3) / 0.7; }
      }
      at(A.man, x2 - 6 * dir, y2 - 298 - (walk ? Math.abs(Math.sin(t * 9)) * 0.5 : 0), dir);
      stride(A.p, walk ? Math.sin(t * 9) * 2.4 : 0);
      var top = 276, hw = 5, lift = 0;
      if (v >= 0) { if (v < 0.6) { top = 276 + 6 * (v / 0.6); hw = 5 * Math.abs(Math.cos(t * 7)); } else if (v < 0.85) { top = 282 - 12 * ((v - 0.6) / 0.25); lift = 1; } else { top = 270; lift = 1 - (v - 0.85) / 0.15; } }
      lean(A.p, walk ? 4 : v >= 0 && v < 0.6 ? 16 : 8);
      A.aug.setAttribute('transform', 'translate(0 ' + F(top - 276) + ')');
      A.bar.setAttribute('d', 'M' + F(6 - hw) + ' 276 H' + F(6 + hw));
      op(A.core, lift);
      A.flag.forEach(function (fg, z) { op(fg, T >= 18 ? 1 - u : (z < k || (z === k && v > 0.75)) ? 1 : 0); });
      // the workbooks fill 1 after another over 9 seconds, stay full for 4, then the round starts again
      var lit = Math.min(36, Math.floor(((t % 14) / 9) * 37));
      A.book.forEach(function (b, z) { var on = z < lit; if (on !== b.on) { b.on = on; b.c.setAttribute('fill', on ? b.f : '#7E8C89'); } });
      var tau = t % 6, tg = Math.PI * (1 + 4.3 / 6), an = tg + (Math.PI - tg) * Math.exp(-2.2 * tau) * Math.cos(5 * tau);
      A.needle.setAttribute('d', 'M' + LX + ' ' + GY2 + ' L' + F(LX + Math.cos(an) * 9) + ' ' + F(GY2 + Math.sin(an) * 9));
    };
  })(P[4], CX[4], 4);

  // 5. 2017: a Vital Agri Center, VAN's own farm shop: a green sign band with a leaf and the name "Vital Agri Center", a striped
  //    awning that moves in the breeze, a crop plan chart on the wall, shelves of the real VAN packs and the shopkeeper at the
  //    counter. A lens shows 3 packs close up: Humi Grow, Vital Potash and Humi Grow Plus. Vital Urea came in 2019, so it is not
  //    in this shop (Tahir, 8 Dec 2026). A farmer rides up on his motorbike, the shop hand carries a Vital Potash pack out and loads it on the carrier, and the farmer rides away. Generic figures.
  (function (g, c, n) {
    var A = LIVE.shop = {};
    shadow(g, c, 128);
    rect(g, { x: c - 90, y: 236, width: 150, height: 62, fill: WALL, stroke: INK, 'stroke-width': 1.2 });
    rect(g, { x: c - 93, y: 222, width: 156, height: 14, fill: GREEN, stroke: INK, 'stroke-width': 1 });
    // the shop's name on the sign (Tahir, 8 Dec 2026), with the leaf before it. It is set at its natural width (about 67 units
    // in Public Sans), not stretched to a fixed width, so its letters stay evenly spaced on a phone; the sign has room to c + 63.
    el('path', { d: 'M' + (c - 56) + ' 233 q3 -8 12 -7 q-2 8 -12 7z', fill: GOLD }, g);
    path(g, 'M' + (c - 56) + ' 233 q5 -3 9 -5.5', null, GREEN, 0.6);
    label(g, 'Vital Agri Center', c - 40, 232.4, 8.4, '#F7F4EE', 700, 'start');
    rect(g, { x: c - 80, y: 250, width: 130, height: 48, fill: '#4A3A2A' });
    // the crop plan chart: a plant, and a coloured mark for each stage
    rect(g, { x: c - 76, y: 254, width: 18, height: 20, fill: '#FBFAF5', stroke: '#8C826E', 'stroke-width': 0.5 });
    path(g, 'M' + (c - 67) + ' 272 V261 M' + (c - 67) + ' 268 q-4 -1 -5 -4 M' + (c - 67) + ' 264.5 q4 -1 5 -4', null, LEAF, 0.9);
    ['#7FA35A', '#E9C352', '#C2604A', '#2E6FA3'].forEach(function (f, k) { circ(g, c - 73 + k * 4, 257, 0.9, f); });
    // the shelves: the real VAN packs, bags on the top shelf, bottles and cans below (Tahir, 8 Dec 2026)
    packRow(g, ['vital-potash', 'humi-grow', 'humi-grow-plus', 'v-phosphate', 'fusion-potash', 'green-sulfur', 'crop-force', 'fusion-phosphate', 'green-phosphate', 'v-potash-plus', 'v-transform', 'sop', 'v-mag-essential', 'v-compost', 'vital-potash', 'humi-grow'], c - 53, 263, 9.4, 1.1);
    packRow(g, ['cala-mag-v', 'tornado', 'v-boron', 'v-zinc', 'vl-micro-mix', 'vl-npk', 'vl-potash-liquid', 'humi-grow-plus', 'v-germinator-pro', 'cala-mag-v', 'tornado', 'v-boron', 'v-zinc', 'vl-micro-mix', 'vl-npk', 'vl-potash-liquid', 'humi-grow-plus', 'tornado', 'v-zinc'], c - 53, 274, 9.4, 1.1);
    for (j = 0; j < 2; j++) rect(g, { x: c - 55, y: 263 + j * 11, width: 101, height: 1.3, fill: '#8A6B4A' });
    person(g, c - 18, '#F1ECDF', '#E9E2D2', 0);
    rect(g, { x: c - 44, y: 281, width: 56, height: 17, fill: '#8A6B4A', stroke: INK, 'stroke-width': 0.8 });
    rect(g, { x: c - 46, y: 279, width: 60, height: 3, fill: '#A88660', stroke: INK, 'stroke-width': 0.6 });
    // Vital Potash packs by the counter, ready to go out. Vital Urea came in 2019, so it is not in the 2017 shop (Tahir, 8 Dec 2026)
    packRow(g, ['vital-potash', 'vital-potash', 'vital-potash'], c + 17, 298, 14, 0.8);
    // the awning: green and cream stripes, and a scalloped edge that moves
    path(g, 'M' + (c - 84) + ' 238 L' + (c + 54) + ' 238 L' + (c + 60) + ' 248 L' + (c - 90) + ' 248Z', '#F1ECDF', INK, 0.8);
    for (i = 0; i < 8; i++) path(g, 'M' + (c - 80 + i * 17.5) + ' 238 L' + (c - 85 + i * 18.6) + ' 248 L' + (c - 76 + i * 18.6) + ' 248 L' + (c - 71 + i * 17.5) + ' 238Z', GREEN);
    A.edge = path(g, '', GREEN, INK, 0.5);
    // the shop hand, who carries the bag out
    var H = A.hand = el('g', {}, g);
    A.hp = person(H, 0, '#E9E2D2', null, 0);
    A.hbag = pack(H, 'vital-potash', 1.5, 273, 13);
    at(H, c + 40, 0, 1);
    // the motorbike and its rider (drawn facing right; mirrored to face left)
    var B = A.bike = el('g', {}, g);
    A.spoke = [];
    [-10, 12].forEach(function (wx) { circ(B, wx, -6, 5.6, 'none', INK, 1.8); A.spoke.push({ p: path(B, '', null, '#6B6B66', 0.5), x: wx }); });
    path(B, 'M-10 -6 L-3 -13 L9 -13 L12 -6 M9 -13 L8 -21 L4 -22', null, '#8B2E2A', 2.2);
    rect(B, { x: -7, y: -16.5, width: 12, height: 3, rx: 1.5, fill: INK });
    rect(B, { x: -17, y: -15.5, width: 9, height: 1.8, fill: '#3A3F3C' });
    // the pack on the carrier; when the bike faces left it is turned back, so its name never reads mirrored
    A.loadf = el('g', {}, B);
    A.load = pack(A.loadf, 'vital-potash', -16, -26, 10.5);
    var rd = el('g', {}, B);
    path(rd, 'M-1 -16 L4 -9 L7 -8', null, '#D6CCB4', 2.4);
    path(rd, 'M-5 -16 L-4 -29 Q0 -31 3 -28 L3 -16Z', '#F1ECDF', '#8C826E', 0.5);
    path(rd, 'M1 -26 L7 -21', null, '#F1ECDF', 1.6);
    circ(rd, -0.5, -33, 2.9, '#9C6B48'); el('path', { d: 'M-3.4 -34 Q-0.5 -39 2.4 -34Z', fill: '#E9E2D2' }, rd);
    at(B, c + 96, 298, -1);
    // the lens: a close-up of the shelf, with 3 packs large enough to read: Humi Grow, Vital Potash, Humi Grow Plus (Tahir, 8 Dec 2026)
    // its leader passes behind the sign and the awning (from height 221 to 249), so it does not cut the shop's name
    var LX = c - 24, LY = 178, Z = lens(g, LX, LY, 38, c - 20, 257, [221, 249]);
    rect(Z.g, { x: LX - 38, y: LY - 38, width: 76, height: 76, fill: '#4A3A2A' });
    rect(Z.g, { x: LX - 38, y: LY - 22, width: 76, height: 2.2, fill: '#8A6B4A' });
    rect(Z.g, { x: LX - 38, y: LY + 17.5, width: 76, height: 2.6, fill: '#8A6B4A' });
    rect(Z.g, { x: LX - 38, y: LY + 20.1, width: 76, height: 18, fill: '#3B2E21' });
    var LK = ['humi-grow', 'vital-potash', 'humi-grow-plus'], lw = LK.reduce(function (a, k) { return a + SP[k][2] / SP[k][3] * 33; }, 3.2);
    packRow(Z.g, LK, LX - lw / 2, LY + 17.5, 33, 1.6);
    ANIM[n] = function (t) {
      // 14 seconds: the bike arrives, the bag is loaded, the bike leaves, a pause
      var T = t % 14, bx, face, mv = false, hx = c + 40, carry = false, walk = false, back = false;
      if (T < 2.4) { bx = mix(c + 200, c + 96, ease(T / 2.4)); face = -1; mv = true; }
      else if (T < 8.4) { bx = c + 96; face = -1; }
      else if (T < 11) { var w = (T - 8.4) / 2.6; bx = mix(c + 96, c + 230, w * w); face = 1; mv = true; }
      else { bx = c + 260; face = 1; }
      at(A.bike, bx, 298, face);
      op(A.bike, bx > c + 140 ? clamp(1 - (bx - c - 140) / 40, 0, 1) : 1);
      op(A.load, T > 5.6 && T < 11 ? 1 : 0);
      A.loadf.setAttribute('transform', face === -1 ? 'matrix(-1 0 0 1 ' + F(-32 + A.load.w) + ' 0)' : '');
      var wa = mv ? t * 12 : 0.6;
      A.spoke.forEach(function (s2) { var ca = Math.cos(wa) * 5.2, sa = Math.sin(wa) * 5.2; s2.p.setAttribute('d', 'M' + F(s2.x - ca) + ' ' + F(-6 - sa) + ' L' + F(s2.x + ca) + ' ' + F(-6 + sa) + ' M' + F(s2.x + sa) + ' ' + F(-6 - ca) + ' L' + F(s2.x - sa) + ' ' + F(-6 + ca)); });
      if (T > 2.8 && T < 5) { hx = mix(c + 40, c + 118, ease((T - 2.8) / 2.2)); carry = true; walk = true; }
      else if (T >= 5 && T < 5.6) { hx = c + 118; carry = T < 5.3; }
      else if (T >= 5.6 && T < 7.8) { hx = mix(c + 118, c + 40, ease((T - 5.6) / 2.2)); walk = true; back = true; }
      at(A.hand, hx, walk ? -Math.abs(Math.sin(t * 9)) * 0.5 : 0, back ? -1 : 1);
      stride(A.hp, walk ? Math.sin(t * 9) * 2.4 : 0);
      op(A.hbag, carry ? 1 : 0);
      var d = 'M' + (c - 90) + ' 248';
      for (var z = 0; z < 10; z++) d += ' q7.5 ' + F(4 + 1.3 * Math.sin(t * 3 + z * 0.9)) + ' 15 0';
      A.edge.setAttribute('d', d + 'Z');
    };
  })(P[5], CX[5], 5);

  // 6. 2019: Vital Urea, the sulfur-coated urea. Urea granules (white) turn in a coating drum. A binder is sprayed onto them,
  //    finely ground elemental sulfur (yellow) falls onto the wet granules, and the release-control coating material is sprayed
  //    on (brown). The bed turns from white to yellow along the drum. The coated granules run into bags, and the truck carries
  //    the bags along the road. The drawing does not show VAN's own equipment or its proprietary coating steps.
  //    The lens shows 1 granule in the soil after the first irrigation: water reaches it, and its nitrogen (blue) leaves it over
  //    several days (day and night pass in the lens), while the sulfur stays where the granule was placed.
  (function (g, c, n) {
    var A = LIVE.urea = { bed: [], cur: [], mist: [], dust: [], drp: [], nd: [], rain: [], out: [] };
    var CU = ['#F4F1E8', '#F0E7B8', '#E2C84A', '#C9A33A'];
    function ucol(u) { u = clamp(u, 0, 1) * 3; var s0 = Math.min(2, Math.floor(u)); return hex(CU[s0], CU[s0 + 1], u - s0); }
    shadow(g, c - 10, 132);
    var XI = c - 112, XO = c - 30, X0 = c - 98, X1 = c - 44;
    // the feed hopper of urea and its chute
    [c - 132, c - 116].forEach(function (x0) { path(g, 'M' + x0 + ' 226 V298', null, '#36312B', 1.4); });
    path(g, 'M' + (c - 134) + ' 224 L' + (c - 114) + ' 224 L' + (c - 120) + ' 240 L' + (c - 128) + ' 240Z', '#9AA3A0', INK, 0.8);
    path(g, 'M' + (c - 133) + ' 224 Q' + (c - 124) + ' 217 ' + (c - 115) + ' 224Z', CU[0], '#A9A294', 0.4);
    path(g, 'M' + (c - 124) + ' 240 L' + (XI - 1) + ' 258', null, '#7E8C89', 3);
    // the drum: base frame, rollers, shell, ends, riding rings and the window into it
    rect(g, { x: XI + 4, y: 284, width: XO - XI - 8, height: 5, fill: '#3A3F3C' });
    path(g, 'M' + (XI + 8) + ' 289 V298 M' + (XO - 8) + ' 289 V298', null, '#36312B', 1.8);
    [XI + 14, XO - 14].forEach(function (rx) { circ(g, rx, 283, 3, '#5B6360', INK, 0.6); });
    path(g, 'M' + XI + ' 255 L' + XO + ' 255 L' + XO + ' 281 L' + XI + ' 281Z', '#7E8C89', INK, 1);
    path(g, 'M' + XI + ' 258 H' + XO, null, '#A9B5B1', 1.6);
    el('ellipse', { cx: XI, cy: 268, rx: 3.4, ry: 13, fill: '#6C7976', stroke: INK, 'stroke-width': 0.9 }, g);
    el('ellipse', { cx: XO, cy: 268, rx: 3.4, ry: 13, fill: '#2A2621', stroke: INK, 'stroke-width': 0.9 }, g);
    [XI + 8, XO - 8].forEach(function (x0) { rect(g, { x: x0 - 2.5, y: 254, width: 5, height: 28, rx: 1, fill: '#2E3330' }); });
    rect(g, { x: X0, y: 259, width: X1 - X0, height: 20, fill: '#2A2621', stroke: '#A9B5B1', 'stroke-width': 0.8 });
    var bgU = el('linearGradient', { id: 'pnBedU', gradientUnits: 'userSpaceOnUse', x1: X0, y1: 0, x2: X1, y2: 0 }, defs);
    CU.forEach(function (col, k) { el('stop', { offset: F(k / 3), 'stop-color': col }, bgU); });
    path(g, 'M' + X0 + ' 273 Q' + ((X0 + X1) / 2) + ' 270 ' + X1 + ' 273 L' + X1 + ' 278.5 L' + X0 + ' 278.5Z', 'url(#pnBedU)');
    for (x = X0 + 2; x < X1 - 1; x += 2.6) A.bed.push({ c: circ(g, F(x), 272, 1.2, ucol((x - X0) / (X1 - X0)), '#5E5446', 0.2), k: x * 0.37, x: x, y: 272.4 - Math.sin((x - X0) / (X1 - X0) * Math.PI) * 2 });
    for (i = 0; i < 10; i++) { var cx1 = X0 + 4 + i * 5.2; A.cur.push({ c: circ(g, F(cx1), 262 + i, 1.05, ucol((cx1 - X0) / (X1 - X0))), k: (i * 0.41) % 1, y0: 261, y1: 271 }); }
    // the spray pipe along the axis, fed from the 2 tanks of coating material: the binder (pale) and the release-control material (brown)
    path(g, 'M' + (X0 + 4) + ' 263 L' + X1 + ' 263', null, '#C9CFCC', 1.4);
    rect(g, { x: c - 62, y: 228, width: 12, height: 18, rx: 2.5, fill: '#C9D3D6', stroke: INK, 'stroke-width': 0.8 });
    rect(g, { x: c - 46, y: 231, width: 11, height: 15, rx: 2.5, fill: '#7A5230', stroke: INK, 'stroke-width': 0.8 });
    path(g, 'M' + (c - 56) + ' 246 V251 H' + (XO + 6) + ' V268 H' + (XO + 2) + ' M' + (c - 40.5) + ' 246 V249 H' + (XO + 8) + ' V268', null, '#C9CFCC', 1.2);
    [[X0 + 8, '#D3DCDF'], [X0 + 44, '#A87440']].forEach(function (nz, k) {
      path(g, 'M' + (nz[0] - 1.4) + ' 263.4 h2.8 l-0.6 1.6 h-1.6z', '#D7DCDA', INK, 0.3);
      A.mist.push({ c: el('path', { d: 'M' + (nz[0] - 0.8) + ' 265.2 L' + (nz[0] + 0.8) + ' 265.2 L' + (nz[0] + 6) + ' 272 L' + (nz[0] - 6) + ' 272Z', fill: nz[1], opacity: 0.45 }, g), k: k });
      for (j = 0; j < 4; j++) A.drp.push({ c: circ(g, nz[0], 266 + j, 0.55, nz[1]), k: j / 4 + k * 0.13, x: nz[0], y: 265.6, s: (j - 1.5) / 1.5 });
    });
    // the sulfur feeder: finely ground sulfur falls onto the wet granules
    var SX = X0 + 24;
    path(g, 'M' + (SX - 10) + ' 226 L' + (SX + 10) + ' 226 L' + (SX + 4) + ' 238 L' + (SX - 4) + ' 238Z', '#9AA3A0', INK, 0.8);
    path(g, 'M' + (SX - 9) + ' 226 Q' + SX + ' 219 ' + (SX + 9) + ' 226Z', '#E8C838', '#A8912A', 0.4);
    rect(g, { x: SX - 2.6, y: 238, width: 5.2, height: 22, fill: '#7E8C89', stroke: INK, 'stroke-width': 0.5 });
    for (j = 0; j < 14; j++) A.dust.push({ c: circ(g, F(SX + (j % 3 - 1) * 1.6), F(262 + j * 0.7), 0.7, '#F2D64A'), k: j / 14, x: SX + (j % 3 - 1) * 1.6, y: 261 });
    // out of the drum into the bag; the filled bags on a platform
    path(g, 'M' + (XO + 3) + ' 276 L' + (c - 14) + ' 282', null, '#7E8C89', 3);
    path(g, 'M' + (c - 18) + ' 280 L' + (c - 8) + ' 280 L' + (c - 10.5) + ' 285 L' + (c - 15.5) + ' 285Z', '#9AA3A0', INK, 0.6);
    for (i = 0; i < 5; i++) A.out.push({ c: circ(g, c - 13, 286 + i * 2, 0.9, CU[3]), k: i / 5 });
    path(g, 'M' + (c - 19) + ' 287 L' + (c - 7) + ' 287 L' + (c - 6) + ' 297 Q' + (c - 13) + ' 299 ' + (c - 20) + ' 297Z', '#FBFAF5', '#8C826E', 0.6);
    rect(g, { x: c - 19, y: 291, width: 12, height: 2.2, fill: '#E9C352' });
    rect(g, { x: c + 2, y: 284, width: 120, height: 14, fill: '#A1906F', stroke: INK, 'stroke-width': 0.8 });
    // the filled Vital Urea packs: a stack lying behind, and a row of the real Vital Urea pack standing in front (Tahir, 8 Dec 2026)
    for (var r = 0; r < 3; r++) for (i = 0; i < 6 - r; i++) { var sx = c + 6 + i * 18 + r * 9, sy = 274 - r * 10; rect(g, { x: sx, y: sy, width: 17, height: 10, rx: 2.5, fill: '#E7B826', stroke: '#8C6A1A', 'stroke-width': 0.6 }); rect(g, { x: sx, y: sy + 6.4, width: 17, height: 2, fill: '#3E8E41' }); }
    packRow(g, ['vital-urea', 'vital-urea', 'vital-urea', 'vital-urea', 'vital-urea'], c + 9, 284, 24, 9.5);
    // the lens: 1 coated granule in the soil after the first irrigation
    var LX = c + 62, LY = 202, GX = LX, GYc = LY + 6, Z = lens(g, LX, LY, 24, c + 60, 253);
    A.sky = rect(Z.g, { x: LX - 24, y: LY - 24, width: 48, height: 15, fill: '#A4C7D8' });
    A.sun = circ(Z.g, LX, LY - 16, 2.4, '#FFF1C9');
    A.soilc = rect(Z.g, { x: LX - 24, y: LY - 9, width: 48, height: 33, fill: '#9A7A52' });
    for (i = 0; i < 16; i++) circ(Z.g, F(LX - 20 + (i * 29 % 40)), F(LY - 5 + (i * 17 % 26)), F(0.7 + (i % 3) * 0.3), '#7E6243');
    circ(Z.g, GX, GYc, 7.4, '#E2C84A', '#8A6A1E', 0.5);
    for (i = 0; i < 12; i++) circ(Z.g, F(GX + Math.cos(i * 0.52) * 6.6), F(GYc + Math.sin(i * 0.52) * 6.6), 0.45, '#B8961E');
    A.bcoat = circ(Z.g, GX, GYc, 7.9, 'none', '#8A5A2B', 0.7);
    A.core = circ(Z.g, GX, GYc, 5.6, '#F4F1E8', '#BDB6A6', 0.4);
    for (i = 0; i < 4; i++) A.rain.push(circ(Z.g, LX - 12 + i * 8, LY - 20, 0.9, '#5FA8D3'));
    for (i = 0; i < 16; i++) A.nd.push({ c: circ(Z.g, GX, GYc, 0.8, '#3D6FB6'), a: i * 2.4, d: 9 + (i * 7 % 9) });
    ANIM[n] = function (t) {
      cyc(A.cur, t * 0.9, function (d2, q) { d2.c.setAttribute('cy', F(d2.y0 + q * q * (d2.y1 - d2.y0))); op(d2.c, q < 0.93 ? 1 : 0); });
      A.bed.forEach(function (d2) { d2.c.setAttribute('cx', F(d2.x + Math.sin(t * 5 + d2.k) * 0.7)); d2.c.setAttribute('cy', F(d2.y + Math.cos(t * 6 + d2.k * 1.7) * 0.5)); });
      A.mist.forEach(function (d2) { op(d2.c, 0.32 + 0.2 * Math.sin(t * 9 + d2.k * 2.1)); });
      cyc(A.drp, t * 1.6, function (d2, q) { d2.c.setAttribute('cx', F(d2.x + d2.s * q * 5)); d2.c.setAttribute('cy', F(d2.y + q * 7)); op(d2.c, 1 - q); });
      cyc(A.dust, t * 0.8, function (d2, q) { d2.c.setAttribute('cx', F(d2.x + Math.sin(q * 6 + d2.k * 9) * 1.8)); d2.c.setAttribute('cy', F(d2.y + q * 11)); op(d2.c, 0.95 * (1 - q * q)); });
      cyc(A.out, t * 1.2, function (d2, q) { d2.c.setAttribute('cy', F(285 + q * 9)); op(d2.c, q < 0.9 ? 1 : 0); });
      // the lens, a 12 second loop: dry; the first irrigation; release over 3 days and nights; then it starts again
      var ph = (t % 12) / 12, rain = ph > 0.12 && ph < 0.24, wet = clamp((ph - 0.14) / 0.1, 0, 1) * (ph < 0.95 ? 1 : 0);
      A.soilc.setAttribute('fill', hex('#9A7A52', '#6E5438', wet));
      A.rain.forEach(function (d2, z) { var q = (ph - 0.12 - z * 0.02) / 0.1; op(d2, q > 0 && q < 1 ? 1 : 0); d2.setAttribute('cy', F(LY - 20 + clamp(q, 0, 1) * 18)); });
      var dn = ph > 0.24 && ph < 0.92 ? ((ph - 0.24) / 0.68) * 3 : 0, day = 0.5 + 0.5 * Math.cos(dn * 2 * Math.PI);
      A.sky.setAttribute('fill', rain ? '#8FA3B0' : hex('#2F3B55', '#A4C7D8', day));
      A.sun.setAttribute('cx', F(LX - 18 + (dn % 1) * 36)); A.sun.setAttribute('cy', F(LY - 15 - Math.sin((dn % 1) * Math.PI) * 3)); A.sun.setAttribute('fill', day > 0.5 ? '#FFF1C9' : '#E8ECF2'); op(A.sun, rain ? 0 : 1);
      var rel = clamp((ph - 0.24) / 0.66, 0, 1);
      A.core.setAttribute('r', F(ph < 0.93 ? 5.6 - 3.8 * rel : 5.6));
      op(A.bcoat, ph < 0.24 || ph > 0.95 ? 1 : 0.25);
      A.nd.forEach(function (d2, z) {
        var st = 0.26 + (z / 16) * 0.55, q = (ph - st) / 0.14;
        if (q <= 0 || ph > 0.93) { op(d2.c, 0); return; }
        var rr = 6 + (d2.d - 6) * Math.min(q, 1) + Math.max(0, ph - st - 0.14) * 8;
        d2.c.setAttribute('cx', F(GX + Math.cos(d2.a) * rr)); d2.c.setAttribute('cy', F(GYc + Math.sin(d2.a) * rr * 0.85));
        op(d2.c, q < 1 ? 1 : Math.max(0, 1 - (ph - st - 0.14) * 4));
      });
    };
  })(P[6], CX[6], 6);

  // 7. 2023: potassium recovered from the ash of crop residue. At a supplier's boiler, crop residue is burned for energy and the
  //    boiler leaves ash. A tractor and trolley bring the ash to VAN's yard and tip it. A conveyor lifts the ash into a closed
  //    vessel; the process is proprietary, so the drawing shows only a closed, stirred vessel. For every 10 grains of ash that go
  //    in, 1 grain of potassium comes out into the sack (VAN recovers about 1 tonne of potash from every 10 tonnes of ash); the
  //    inert rest goes to a heap. Silicon recovery is still in research and development and is not drawn.
  (function (g, c, n) {
    var A = LIVE.ash = { feed: [], ash: [], inert: [] };
    shadow(g, c - 12, 140);
    // the supplier's boiler house, its chimney and smoke, the fire, and the bales of crop residue that feed it
    rect(g, { x: c - 142, y: 246, width: 52, height: 52, fill: '#8C8A80', stroke: INK, 'stroke-width': 1 });
    for (i = 0; i < 6; i++) path(g, 'M' + (c - 136 + i * 8) + ' 248 V296', null, '#7A786F', 0.6);
    path(g, 'M' + (c - 146) + ' 246 L' + (c - 86) + ' 246 L' + (c - 90) + ' 240 L' + (c - 142) + ' 240Z', '#6E6A60', INK, 0.8);
    rect(g, { x: c - 104, y: 196, width: 8, height: 44, fill: '#6E5A48', stroke: INK, 'stroke-width': 0.8 });
    rect(g, { x: c - 128, y: 276, width: 12, height: 10, rx: 1, fill: '#F08A3C' }); LIVE.glow = rect(g, { x: c - 128, y: 276, width: 12, height: 10, rx: 1, fill: '#FFD27A' });
    var sm = el('g', {}, g); LIVE.smoke = [];
    for (i = 0; i < 6; i++) LIVE.smoke.push({ c: circ(sm, c - 100, 194 - i * 8, 3 + i, '#9E9A92'), k: i / 6, x: c - 100, y: 194 });
    for (j = 0; j < 2; j++) for (i = 0; i < 3 - j; i++) rect(g, { x: c - 160 + i * 9 + j * 4.5, y: 291 - j * 7, width: 8.6, height: 7, rx: 1.2, fill: '#D4B35E', stroke: '#8C7236', 'stroke-width': 0.5 });
    path(g, 'M' + (c - 90) + ' 298 Q' + (c - 80) + ' 280 ' + (c - 70) + ' 298Z', '#76726B', '#4E4B46', 0.7);
    // VAN's gate: 2 pillars and a green board with "VAN" (Tahir, 8 Dec 2026); the tractor passes it on its way to the yard
    [c - 71, c - 51].forEach(function (x0) { rect(g, { x: x0, y: 262, width: 4.5, height: 36, fill: '#F4F0E6', stroke: INK, 'stroke-width': 0.7 }); });
    rect(g, { x: c - 73, y: 252.5, width: 28.5, height: 9.5, rx: 1, fill: GREEN, stroke: INK, 'stroke-width': 0.7 });
    label(g, 'VAN', c - 58.75, 260.1, 6.6, '#F7F4EE', 800, 'middle');
    // the intake heap, the conveyor and the extraction vessel with its motor and gauge
    path(g, 'M' + (c - 52) + ' 298 Q' + (c - 39) + ' 278 ' + (c - 26) + ' 298Z', '#76726B', '#4E4B46', 0.7);
    path(g, 'M' + (c - 6) + ' 276 V298 M' + (c + 8) + ' 260 V298', null, '#36312B', 1.2);
    path(g, 'M' + (c - 30) + ' 294 L' + (c + 18) + ' 240', null, '#5B6360', 3);
    path(g, 'M' + (c - 30) + ' 294 L' + (c + 18) + ' 240', null, '#8A918E', 1);
    for (i = 0; i < 10; i++) A.feed.push({ c: circ(g, F(c - 30 + i * 4.8), F(293 - i * 5.4), 0.95, '#5E5A54'), k: i / 10 });
    path(g, 'M' + (c + 22) + ' 290 V298 M' + (c + 40) + ' 290 V298', null, '#36312B', 1.6);
    rect(g, { x: c + 16, y: 240, width: 30, height: 40, rx: 3, fill: '#B9C3C0', stroke: INK, 'stroke-width': 1 });
    path(g, 'M' + (c + 16) + ' 280 L' + (c + 31) + ' 292 L' + (c + 46) + ' 280Z', '#A3ADAA', INK, 1);
    path(g, 'M' + (c + 20) + ' 244 V276', null, '#DDE3E1', 1.4);
    rect(g, { x: c + 27, y: 231, width: 8, height: 9, rx: 1, fill: '#2F5F78', stroke: INK, 'stroke-width': 0.6 });
    A.stir = path(g, '', null, '#E9E2D2', 0.9);
    circ(g, c + 40, 254, 2.6, '#FBFAF5', INK, 0.5); A.gauge = path(g, '', null, '#C0392B', 0.6);
    // out of the vessel: the separator; potassium into the sack; the inert rest to the heap
    path(g, 'M' + (c + 31) + ' 292 V294 H' + (c + 50) + ' V288 H' + (c + 56), null, '#7E8C89', 2);
    rect(g, { x: c + 56, y: 270, width: 18, height: 22, rx: 2, fill: '#9AA3A0', stroke: INK, 'stroke-width': 0.8 });
    path(g, 'M' + (c + 74) + ' 274 L' + (c + 84) + ' 280', null, '#7E8C89', 2);
    path(g, 'M' + (c + 80) + ' 283 L' + (c + 92) + ' 283 L' + (c + 93) + ' 297 Q' + (c + 86) + ' 299 ' + (c + 79) + ' 297Z', '#FBFAF5', '#8C826E', 0.6);
    rect(g, { x: c + 80, y: 288, width: 12, height: 2.2, fill: '#C2604A' });
    A.k = circ(g, c + 86, 281, 1.1, '#FFFFFF', '#8C826E', 0.3);
    path(g, 'M' + (c + 74) + ' 288 L' + (c + 100) + ' 290', null, '#7E8C89', 2);
    path(g, 'M' + (c + 96) + ' 298 Q' + (c + 110) + ' 280 ' + (c + 124) + ' 298Z', '#8E8A82', '#5E5A54', 0.6);
    for (i = 0; i < 6; i++) A.inert.push({ c: circ(g, F(c + 75 + i * 4.5), 288, 0.8, '#6E6A63'), k: i / 6 });
    for (i = 0; i < 5; i++) A.ash.push(circ(g, F(c - 43 + i * 0.6), 286, 0.9, '#76726B'));
    // the tractor and its tipping trolley (facing right)
    var TT = A.tt = el('g', {}, g);
    A.trolley = el('g', {}, TT);
    rect(A.trolley, { x: -26, y: -14, width: 20, height: 8, fill: '#7E6A52', stroke: INK, 'stroke-width': 0.7 });
    A.tload = path(A.trolley, 'M-25 -14 Q-16 -21 -7 -14Z', '#76726B', '#4E4B46', 0.5);
    circ(TT, -16, -3.6, 3.6, INK); circ(TT, -16, -3.6, 1.3, '#9A9488');
    path(TT, 'M-6 -9 H0', null, '#3A3F3C', 1.2);
    rect(TT, { x: 0, y: -13, width: 15, height: 6, rx: 1, fill: '#B8432F', stroke: INK, 'stroke-width': 0.6 });
    path(TT, 'M2 -13 V-22 H9 V-13', null, '#3A3F3C', 0.8);
    rect(TT, { x: 1.5, y: -23, width: 8, height: 1.4, fill: '#3A3F3C' });
    path(TT, 'M13 -13 V-19', null, '#3A3F3C', 1);
    path(TT, 'M5.5 -13 V-18', null, '#F1ECDF', 3); circ(TT, 5.5, -20, 1.9, '#9C6B48');
    circ(TT, 4, -5.5, 5.5, INK); circ(TT, 4, -5.5, 2, '#9A9488'); circ(TT, 13, -3, 3, INK); circ(TT, 13, -3, 1.1, '#9A9488');
    at(TT, c - 40, 298, 1);
    ANIM[n] = function (t) {
      cyc(LIVE.smoke, t * 0.18, function (d2, q) { d2.c.setAttribute('cx', F(d2.x - q * 22 + Math.sin(q * 5 + d2.k * 7) * 3)); d2.c.setAttribute('cy', F(d2.y - q * 60)); d2.c.setAttribute('r', F(3 + q * 10)); op(d2.c, 0.6 * (1 - q)); });
      op(LIVE.glow, 0.45 + 0.35 * Math.sin(t * 5) * Math.sin(t * 1.7));
      // the tractor: 10 seconds: loaded at the boiler, drives to VAN's yard, tips, drives back
      var T = t % 10, tx, ang = 0, loaded = false;
      if (T < 1.5) { tx = c - 62; loaded = T > 1; }
      else if (T < 4) { tx = mix(c - 62, c - 15, ease((T - 1.5) / 2.5)); loaded = true; }
      else if (T < 5.6) { tx = c - 15; ang = -28 * clamp(Math.min((T - 4) / 0.5, (5.6 - T) / 0.4), 0, 1); loaded = T < 5; }
      else if (T < 8) tx = mix(c - 15, c - 62, ease((T - 5.6) / 2.4));
      else tx = c - 62;
      at(A.tt, tx, 298, 1);
      A.trolley.setAttribute('transform', 'rotate(' + F(ang) + ' -26 -6)');
      op(A.tload, loaded ? 1 : 0);
      A.ash.forEach(function (d2, z) { var q = (((T - 4.4) / 0.8) + z * 0.2) % 1; d2.setAttribute('cy', F(283 + Math.max(0, q) * 9)); op(d2, T > 4.4 && T < 5.3 ? 1 : 0); });
      // the ratio: 10 grains of ash go in on the conveyor for each grain of potassium that comes out
      cyc(A.feed, t * 0.5, function (d2, q) { d2.c.setAttribute('cx', F(mix(c - 30, c + 18, q))); d2.c.setAttribute('cy', F(mix(294, 240, q) - 1.3)); op(d2.c, q < 0.96 ? 1 : 0); });
      var kq = (t * 0.5) % 1;
      A.k.setAttribute('cx', F(mix(c + 76, c + 86, Math.min(1, kq * 2)))); A.k.setAttribute('cy', F(kq < 0.5 ? mix(275, 281, kq * 2) : 281 + (kq - 0.5) * 2 * 10)); op(A.k, kq < 0.95 ? 1 : 0);
      cyc(A.inert, t * 0.75, function (d2, q) { d2.c.setAttribute('cx', F(mix(c + 75, c + 102, q))); d2.c.setAttribute('cy', F(mix(288.5, 290.5, q) - 1)); op(d2.c, q < 0.95 ? 1 : 0); });
      A.stir.setAttribute('d', 'M' + F(c + 31 + Math.sin(t * 6) * 3.4) + ' 232 V239');
      var ga = -2.2 + Math.sin(t * 0.7) * 0.15; A.gauge.setAttribute('d', 'M' + (c + 40) + ' 254 L' + F(c + 40 + Math.cos(ga) * 2.2) + ' ' + F(254 + Math.sin(ga) * 2.2));
    };
  })(P[7], CX[7], 7);

  // 8. 2025: the laboratory, accredited by PNAC. Behind the window: a spectrometer with its flame, a balance in its glass case,
  //    a rack of 21 test tubes, 1 for each of the laboratory's 21 fertiliser tests, and a fume hood. The 8 tests that the
  //    accreditation covers have gold caps, and a glint runs along them. An analyst in a white coat pipettes into the tubes.
  //    The accreditation seal hangs on the wall by the door. No words.
  (function (g, c, n) {
    var A = LIVE.lab = { cap: [] };
    shadow(g, c, 122);
    rect(g, { x: c - 104, y: 232, width: 204, height: 66, fill: '#F4F1EA', stroke: INK, 'stroke-width': 1.2 });
    rect(g, { x: c - 110, y: 226, width: 216, height: 8, fill: '#9AA9AB', stroke: INK, 'stroke-width': 1 });
    rect(g, { x: c - 94, y: 242, width: 144, height: 46, fill: '#DCE8EA', stroke: INK, 'stroke-width': 0.9 });
    // the fume hood at the back
    rect(g, { x: c + 22, y: 246, width: 24, height: 34, fill: '#E9EEEE', stroke: '#5B6360', 'stroke-width': 0.7 });
    rect(g, { x: c + 24, y: 254, width: 20, height: 16, fill: '#BFD6DE', opacity: 0.7 });
    path(g, 'M' + (c + 31) + ' 268 l-3 2 h8 l-3 -2 v-5 h-2z', '#FBFAF5', '#5B6360', 0.4);
    // the analyst behind the bench, the arm and the pipette
    // the analyst stands behind the bench, so the legs are hidden and the white coat is outlined against the window
    A.p = person(g, c - 10, '#FFFFFF', null, 4);
    A.p.setAttribute('transform', 'translate(' + (c - 10) + ' 287) scale(0.78)');
    op(A.p.legs, 0);
    A.p.up.firstChild.setAttribute('stroke', '#5B6360'); A.p.up.firstChild.setAttribute('stroke-width', 1.4);
    A.armp = path(g, '', null, '#5B6360', 2.6);
    A.arm2 = path(g, '', null, '#FFFFFF', 1.6);
    A.pip = path(g, '', null, '#5B6360', 1);
    A.dr = circ(g, c - 20, 270, 0.6, '#5FA8D3');
    // the bench
    path(g, 'M' + (c - 92) + ' 280 H' + (c + 48), null, '#8A6B4A', 2.4);
    rect(g, { x: c - 92, y: 281.2, width: 140, height: 6.8, fill: '#A88660' });
    // the spectrometer and its flame
    rect(g, { x: c - 88, y: 265, width: 26, height: 14, rx: 1.5, fill: '#EDEFEF', stroke: '#5B6360', 'stroke-width': 0.7 });
    rect(g, { x: c - 83, y: 268.5, width: 9, height: 7, fill: '#2A2621' });
    A.flame = el('path', { fill: '#5FA8D3' }, g); A.fl2 = el('path', { fill: '#F2B54A' }, g);
    rect(g, { x: c - 71, y: 268, width: 6, height: 3, fill: '#5C9A57' });
    // the balance in its glass case
    rect(g, { x: c - 57, y: 276.5, width: 11, height: 3, fill: '#5B6360' });
    rect(g, { x: c - 56, y: 269, width: 9, height: 7.5, fill: '#D5E6EA', stroke: '#5B6360', 'stroke-width': 0.5, opacity: 0.85 });
    // the rack of 21 tubes: the 8 accredited tests have gold caps
    rect(g, { x: c - 41, y: 277, width: 61, height: 3, fill: '#5B6360' });
    for (i = 0; i < 21; i++) {
      var tx = +F(c - 40 + i * 2.85);
      rect(g, { x: tx, y: 271, width: 1.9, height: 7, rx: 0.9, fill: '#EAF2F3', stroke: '#8FA6A8', 'stroke-width': 0.25 });
      rect(g, { x: F(tx + 0.2), y: 274.5, width: 1.5, height: 3, fill: ['#E9C352', '#9CC3C8', '#C2604A', '#7FA35A'][i % 4] });
      A.cap.push(rect(g, { x: F(tx - 0.15), y: 269.5, width: 2.2, height: 1.8, rx: 0.4, fill: i < 8 ? GOLD : '#9AA3A0' }));
    }
    // the door and the accreditation seal
    rect(g, { x: c + 58, y: 262, width: 20, height: 36, fill: '#6B7D80', stroke: INK, 'stroke-width': 0.8 });
    // the seal carries the accreditation number, LAB 336 (Tahir, 8 Dec 2026)
    var seal = A.seal = el('g', { transform: 'translate(' + (c + 88) + ' 250)' }, g);
    path(seal, 'M-5 7 L-8 22 L-2 18 L1 24 L3 8Z', GREEN); path(seal, 'M5 7 L8 22 L2 18 L-1 24 L-3 8Z', '#A8721C');
    circ(seal, 0, 0, 10.5, '#E9C352', '#8C6A1A', 1); circ(seal, 0, 0, 7.6, '#F2D57A', '#8C6A1A', 0.7);
    label(seal, 'LAB', 0, -0.4, 3.3, '#5C4410', 800, 'middle');
    label(seal, '336', 0, 4.4, 4.8, '#5C4410', 800, 'middle');
    ANIM[n] = function (t) {
      A.seal.setAttribute('transform', 'translate(' + (c + 88) + ' 250) rotate(' + F(Math.sin(t * 1.4) * 4) + ')');
      var f = 1 + Math.sin(t * 17) * 0.18 + Math.sin(t * 7) * 0.1;
      A.flame.setAttribute('d', 'M' + (c - 81.5) + ' 275 Q' + (c - 78.5) + ' ' + F(275 - 6 * f) + ' ' + (c - 75.5) + ' 275Z');
      A.fl2.setAttribute('d', 'M' + (c - 80) + ' 275 Q' + (c - 78.5) + ' ' + F(275 - 3.4 * f) + ' ' + (c - 77) + ' 275Z');
      var gl = (t % 5) / 5 * 14 - 3;
      A.cap.forEach(function (cp, z) { if (z < 8) cp.setAttribute('fill', hex(GOLD, '#FFF3C4', Math.max(0, 1 - Math.abs(gl - z) / 1.5))); });
      // the pipette: 1.5 seconds for each tube: move to it, dip, release a drop, lift
      var T = t % 6, z2 = Math.floor(T / 1.5), u = (T % 1.5) / 1.5, TU2 = [2, 6, 11, 16], cur = c - 39 + TU2[z2] * 2.85, prev = c - 39 + TU2[(z2 + 3) % 4] * 2.85;
      var px = u < 0.3 ? mix(prev, cur, ease(u / 0.3)) : cur, py = 258 + (u > 0.35 && u < 0.8 ? 4 : 0);
      A.pip.setAttribute('d', 'M' + F(px) + ' ' + F(py) + ' V' + F(py + 9));
      var ad = 'M' + (c - 6) + ' 261 Q' + F((c - 6 + px) / 2 + 2) + ' 255 ' + F(px) + ' ' + F(py + 1.5);
      A.armp.setAttribute('d', ad); A.arm2.setAttribute('d', ad);
      var dq = (u - 0.5) / 0.25; A.dr.setAttribute('cx', F(cur)); A.dr.setAttribute('cy', F(py + 9.5 + clamp(dq, 0, 1) * 3)); op(A.dr, dq > 0 && dq < 1 ? 1 : 0);
    };
  })(P[8], CX[8], 8);

  // 9. 2026: Pakistan Patent 144684, for the coating of Vital Urea, and VAN's first biological laboratory. The patent stands
  //    framed on an easel, with a drawing of a coated granule and a ribbon seal that moves in the breeze; a glint crosses the
  //    frame. In the biological laboratory: a clean-air cabinet with culture dishes in which colonies grow, flasks swirling on
  //    a shaker, a microscope at which a scientist works, and an incubator. The lens shows what the microscope sees: rod-shaped
  //    and round microbes moving. Generic microbes: no species is named or implied.
  (function (g, c, n) {
    var A = LIVE.bio = { col: [], fl: [], mic: [] };
    shadow(g, c - 10, 140);
    // the patent on its easel
    path(g, 'M' + (c - 120) + ' 262 L' + (c - 132) + ' 298 M' + (c - 120) + ' 262 L' + (c - 108) + ' 298 M' + (c - 120) + ' 258 L' + (c - 119) + ' 298', null, '#5B4630', 1.3);
    rect(g, { x: c - 140, y: 232, width: 40, height: 32, fill: '#C9A24A', stroke: INK, 'stroke-width': 0.8 });
    rect(g, { x: c - 137, y: 235, width: 34, height: 26, fill: '#FBFAF5' });
    // the patent number across the top (Tahir, 8 Dec 2026), then the coated granule and lines of text
    label(g, 'Patent No. 144684', c - 120, 240.9, 3.9, INK, 700, 'middle', 29);
    path(g, 'M' + (c - 134) + ' 243.2 H' + (c - 106), null, '#C9A24A', 0.5);
    circ(g, c - 128, 252, 5, '#E2C84A', '#8A6A1E', 0.5); circ(g, c - 128, 252, 5.6, 'none', '#8A5A2B', 0.6); circ(g, c - 128, 252, 3.5, '#F4F1E8', '#BDB6A6', 0.4);
    for (i = 0; i < 4; i++) path(g, 'M' + (c - 119) + ' ' + F(247.5 + i * 3.2) + ' H' + (c - 109 - (i % 2) * 3), null, '#B9B3A6', 0.8);
    var cpP = el('clipPath', { id: 'pnPat' }, defs); rect(cpP, { x: c - 137, y: 235, width: 34, height: 26 });
    A.glint = el('path', { fill: '#FFFFFF', opacity: 0.55, 'clip-path': 'url(#pnPat)' }, g);
    A.rib = el('g', { transform: 'translate(' + (c - 106) + ' 258)' }, g);
    path(A.rib, 'M-1.6 2 L-3.4 9 L-1 7.6 L0 10 L1 2.4Z', '#B8432F'); path(A.rib, 'M1.6 2 L3.4 9 L1 7.6 L0 10 L-1 2.4Z', '#8E2E22');
    circ(A.rib, 0, 0, 3.2, '#C0392B', '#8E2E22', 0.5);
    // the biological laboratory
    rect(g, { x: c - 82, y: 238, width: 186, height: 60, fill: '#EEF2EC', stroke: INK, 'stroke-width': 1.2 });
    path(g, 'M' + (c - 88) + ' 238 L' + (c + 11) + ' 216 L' + (c + 110) + ' 238Z', '#5C7A62', INK, 1);
    rect(g, { x: c - 72, y: 246, width: 138, height: 42, fill: '#DDEBDD', stroke: INK, 'stroke-width': 0.8 });
    rect(g, { x: c + 76, y: 262, width: 20, height: 36, fill: '#5C6E60', stroke: INK, 'stroke-width': 0.8 });
    // the scientist at the microscope, behind the bench
    var sci = person(g, c + 40, '#FFFFFF', null, -28);
    sci.setAttribute('transform', 'translate(' + (c + 40) + ' 291) scale(0.7)');
    op(sci.legs, 0);
    sci.up.firstChild.setAttribute('stroke', '#5B6360'); sci.up.firstChild.setAttribute('stroke-width', 1.4);
    path(g, 'M' + (c - 72) + ' 280.5 H' + (c + 66), null, '#8A6B4A', 2.2);
    rect(g, { x: c - 72, y: 281.6, width: 138, height: 6.4, fill: '#A88660' });
    // the clean-air cabinet with 2 culture dishes; colonies grow in them
    rect(g, { x: c - 68, y: 250, width: 38, height: 30, fill: '#E9EEEE', stroke: '#5B6360', 'stroke-width': 0.7 });
    rect(g, { x: c - 66, y: 252, width: 34, height: 4, fill: '#C9D3D6' });
    rect(g, { x: c - 66, y: 257, width: 34, height: 20, fill: '#E4F3F8' });
    [c - 58, c - 41].forEach(function (dx, b) {
      el('ellipse', { cx: dx, cy: 275, rx: 6, ry: 2, fill: '#F6E9C8', stroke: '#8FA6A8', 'stroke-width': 0.4 }, g);
      for (j = 0; j < 6; j++) A.col.push({ c: el('ellipse', { cx: F(dx - 4 + j * 1.7 + (j % 2) * 0.6), cy: F(274.6 + (j % 3 - 1) * 0.6), rx: 1.1, ry: 0.45, fill: ['#E7D07A', '#F2F0E6', '#D99B6A'][j % 3] }, g), k: j * 0.11 + b * 0.05 });
    });
    rect(g, { x: c - 66, y: 257, width: 34, height: 20, fill: '#BFD6DE', opacity: 0.25 });
    // the orbital shaker and its 3 flasks
    rect(g, { x: c - 22, y: 276.5, width: 30, height: 3.5, rx: 1, fill: '#5B6360' });
    A.shk = el('g', {}, g);
    rect(A.shk, { x: c - 21, y: 275, width: 28, height: 1.6, fill: '#9AA3A0' });
    [c - 15, c - 7, c + 1].forEach(function (fx2, k) {
      path(A.shk, 'M' + (fx2 - 1) + ' 264 h2 v4 l4 7 h-10 l4 -7z', '#FBFAF5', '#5B6360', 0.4);
      A.fl.push({ p: path(A.shk, '', ['#D9B45A', '#9CC97A', '#E7C9A0'][k], null), x: fx2 });
    });
    function hw(y) { return 1 + 4 * (y - 268) / 7; }
    // the microscope and the incubator
    var mic = el('g', { transform: 'translate(' + (c + 26) + ' 280) scale(0.6)' }, g);
    path(mic, 'M-7 0 H7 M0 0 V-5 M-2 -5 L5 -19 M5 -19 L8.4 -23 M-4 -10 H4', null, '#3B4A3E', 2.6);
    rect(g, { x: c + 48, y: 252, width: 17, height: 28, fill: '#E9EEEE', stroke: '#5B6360', 'stroke-width': 0.7 });
    rect(g, { x: c + 51, y: 256, width: 11, height: 14, fill: '#F2D9A0', opacity: 0.85 });
    A.led = circ(g, c + 61, 274, 0.9, '#5C9A57');
    // the lens: what the microscope sees
    var LX = c + 32, LY = 200, Z = lens(g, LX, LY, 22, c + 27, 268);
    circ(Z.g, LX, LY, 20, '#EEF6EA');
    for (i = 0; i < 10; i++) A.mic.push({ c: rect(Z.g, { x: -2.8, y: -0.95, width: 5.6, height: 1.9, rx: 0.95, fill: '#7DB36F', stroke: '#3F6B3E', 'stroke-width': 0.3 }), x: (i * 13) % 34 - 17, y: (i * 7) % 30 - 15, vx: ((i % 3) - 1) * 1.1 + 0.6, vy: ((i % 4) - 1.5) * 0.7, w: ((i % 5) - 2) * 18, a: i * 37 });
    for (i = 0; i < 7; i++) A.mic.push({ c: circ(Z.g, 0, 0, 1.05, '#A6CF8E', '#5E8A4E', 0.3), x: (i * 11) % 30 - 15, y: (i * 9) % 26 - 13, vx: -0.8 + (i % 3) * 0.5, vy: 0.5 - (i % 2), w: 0, a: 0 });
    function wrap(v) { return ((v + 20) % 40 + 40) % 40 - 20; }
    ANIM[n] = function (t) {
      A.rib.setAttribute('transform', 'translate(' + (c - 106) + ' 258) rotate(' + F(Math.sin(t * 1.6) * 6) + ')');
      var gx = ((t % 6) / 6) * 90 - 25;
      A.glint.setAttribute('d', 'M' + F(c - 137 + gx) + ' 235 l6 0 l-14 26 l-6 0z');
      // the colonies grow over 10 seconds; then a fresh pair of dishes
      var cg = clamp(((t % 10) / 10) * 1.3, 0, 1);
      A.col.forEach(function (d2) { var r2 = 1.3 * clamp(cg * 1.2 - d2.k, 0, 1); d2.c.setAttribute('rx', F(r2)); d2.c.setAttribute('ry', F(r2 * 0.4)); });
      A.shk.setAttribute('transform', 'translate(' + F(Math.cos(t * 5) * 1.2) + ' ' + F(Math.sin(t * 5) * 0.3) + ')');
      A.fl.forEach(function (f2, z) { var tl = Math.cos(t * 5 + 0.6 + z * 0.3) * 1.1, yl = 271.5 + tl, yr = 271.5 - tl; f2.p.setAttribute('d', 'M' + F(f2.x - hw(yl)) + ' ' + F(yl) + ' L' + F(f2.x + hw(yr)) + ' ' + F(yr) + ' L' + F(f2.x + 4.8) + ' 274.8 L' + F(f2.x - 4.8) + ' 274.8Z'); });
      op(A.led, Math.sin(t * 3) > 0 ? 1 : 0.4);
      A.mic.forEach(function (m2) { m2.c.setAttribute('transform', 'translate(' + F(LX + wrap(m2.x + m2.vx * t)) + ' ' + F(LY + wrap(m2.y + m2.vy * t)) + ') rotate(' + F(m2.a + m2.w * t) + ')'); });
    };
  })(P[9], CX[9], 9);

  var truck = el('g', { opacity: 0 }, land);
  (function (g) {
    rect(g, { x: -46, y: -26, width: 62, height: 20, fill: '#7E6A52', stroke: INK, 'stroke-width': 1 });
    // the truck runs from 2019 on and carries Vital Urea: yellow packs with the green band
    for (var r = 0; r < 2; r++) for (i = 0; i < 4; i++) { rect(g, { x: -44 + i * 15, y: -34 - r * 7, width: 14, height: 8, rx: 2, fill: '#E7B826', stroke: '#8C6A1A', 'stroke-width': 0.5 }); rect(g, { x: -44 + i * 15, y: -29 - r * 7, width: 14, height: 1.8, fill: '#3E8E41' }); }
    path(g, 'M16 -6 L16 -28 L32 -28 L40 -16 L40 -6Z', '#2E5E8A', INK, 1); rect(g, { x: 22, y: -25, width: 11, height: 8, fill: '#BFD6DE' });
    [-32, -8, 30].forEach(function (wx) { el('circle', { cx: wx, cy: -5, r: 6, fill: INK }, g); el('circle', { cx: wx, cy: -5, r: 2.4, fill: '#9A9488' }, g); });
  })(truck);

  // dust that puffs up when a part is built
  var dust = el('g', {}, land), PUFF = [];
  for (i = 0; i < 18; i++) PUFF.push({ c: el('circle', { r: 0, fill: '#E3D3B0', opacity: 0 }, dust), t: -9 });
  // birds over the land
  // the birds fly behind the land, so they pass behind a close-up, not across it (8 Dec 2026)
  var flock = el('g', { fill: 'none', stroke: '#3B3428', 'stroke-width': 1.6, 'stroke-linecap': 'round' }), BIRDS = [];
  svg.insertBefore(flock, land);
  for (i = 0; i < 5; i++) BIRDS.push({ p: el('path', {}, flock), o: [-i * 16, (i % 2 ? 1 : -1) * i * 5], ph: i });

  // ---------- Camera ----------
  var ASP = 2, FOC = 0.66, VHB = 240, WIDE = 340;
  var fx = CX[0] - 300, vh = WIDE, front = START, lineX = START, skyP = 0, animT = 0;
  function measure() {
    var r = box.getBoundingClientRect(); if (!(r.height > 0 && r.width > 0)) return;
    ASP = r.width / r.height;
    var phone = window.matchMedia('(max-width: 760px)').matches;
    FOC = phone ? 0.5 : 0.68;
    VHB = Math.min(300, Math.max(230, 360 / ASP));
  }
  function mix(a, b, u) { return a + (b - a) * u; }
  function hex(a, b, u) {
    var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), r = Math.round(mix(A >> 16, B >> 16, u)), g = Math.round(mix((A >> 8) & 255, (B >> 8) & 255, u)), bl = Math.round(mix(A & 255, B & 255, u));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var DAWN = ['#BFC6C6', '#EFD9BC', '#F1B27A'], DAY = ['#A4C7D8', '#E2EBE2', '#F2DDA4'];

  // ---------- Building ----------
  var built = -2;
  function setBuilt(n, puff) {
    if (n === built) return;
    var was = built; built = n;
    P.forEach(function (g, k) { g.classList.toggle('on', k <= n); });
    truck.setAttribute('opacity', n >= 6 ? 1 : 0);
    if (puff && n > was && n >= 0) {
      SPOT[n].o = 1; BT[n] = animT;
      for (i = 0; i < 9; i++) { var d = PUFF[(n * 9 + i) % PUFF.length]; d.t = animT; d.x = CX[n] - 120 + i * 30 + (i % 2) * 8; d.dx = (i - 4) * 2.2; }
    }
  }

  // ---------- The journey ----------
  var J = { ph: 'ready', n: 0, u: 0, dur: 1, f0: fx, f1: fx, v0: vh, d: 0, y0: 2009, y1: 2009, left: 0 }, paused = false, shownYear = 2009, driving = false;
  function readCur() { var b = row.querySelector('button.is-on'); return b ? +b.getAttribute('data-i') : 0; }
  function holdFor(n) { return 3.2 + 0.17 * (WORDS[n] || 20); }
  function setCount(on, v) {
    count.classList.toggle('is-on', on); if (yearEl) yearEl.classList.toggle('pn-hide', on);
    if (on) count.textContent = String(v);
  }
  function travel(n, quick) {
    var dist = Math.abs(CX[n] - fx);
    J.ph = 'travel'; J.n = n; J.u = 0; J.f0 = fx; J.f1 = CX[n]; J.v0 = vh;
    J.dur = quick ? clamp(1.1 + dist / 900, 1.2, 2.4) : clamp(1.7 + dist / 520, 2, 3.4);
    J.d = Math.min(70, dist * 0.16);
    J.y0 = shownYear; J.y1 = NUM[n];
    if (built > n) setBuilt(n - 1, false);
    if (J.y0 !== J.y1) setCount(true, J.y0); else setCount(false);
  }
  function go(n) { driving = true; rowB[n].click(); driving = false; travel(n, false); }
  function arrive() {
    setBuilt(J.n, true); setCount(false); shownYear = J.y1;
    if (J.next === 'wait') { J.ph = 'wait'; J.left = 12; } else { J.ph = 'hold'; J.left = holdFor(J.n); }
    J.next = null;
  }
  function step(dt) {
    var u;
    if (J.ph === 'travel') {
      J.u = Math.min(1, J.u + dt / J.dur); u = ease(J.u);
      fx = mix(J.f0, J.f1, u); vh = mix(J.v0, VHB, u) + J.d * Math.sin(Math.PI * J.u);
      if (J.y0 !== J.y1) count.textContent = String(Math.round(mix(J.y0, J.y1, u)));
      if (J.u > 0.55 && built < J.n) setBuilt(J.n, true);
      if (J.u >= 1) arrive();
    } else if (J.ph === 'hold' || J.ph === 'wait') {
      fx = J.f1; vh += (VHB - vh) * Math.min(1, dt * 2);
      if (!paused) J.left -= dt;
      if (J.left <= 0) { if (J.n < 9) go(J.n + 1); else { J.ph = 'fly'; J.u = 0; J.f0 = fx; J.v0 = vh; } }
    } else if (J.ph === 'fly') {
      // the camera rises and flies back over everything that was built
      J.u = Math.min(1, J.u + dt / 6.5); u = ease(J.u);
      fx = mix(J.f0, CX[0], u); vh = mix(J.v0, WIDE, ease(Math.min(1, J.u * 2.5)));
      if (J.u >= 1) { J.ph = 'rest'; J.left = 1.8; setBuilt(0, false); front = CX[0] + 60; }
    } else if (J.ph === 'rest') {
      if (!paused) J.left -= dt;
      if (J.left <= 0) { shownYear = 2009; go(0); }
    }
  }
  function startJourney() {
    if (J.ph !== 'ready') return;
    go(0);
  }

  // A press by the reader: jump to that year, bring the whole chronology into view, wait 12 seconds, then go on
  function bringIntoView() {
    var r = sec.getBoundingClientRect(); if (Math.abs(r.top) < 6) return;
    var L = window.VANSite && window.VANSite.lenis;
    if (L && L.scrollTo) L.scrollTo(sec, { offset: 0, duration: 0.9 }); else window.scrollTo({ top: window.pageYOffset + r.top, behavior: calm ? 'auto' : 'smooth' });
  }
  function userPress(e) {
    if (driving || !e.isTrusted) return;
    var n = readCur();
    bringIntoView();
    if (calm) { fx = CX[n]; vh = VHB; front = CX[n] + 60; shownYear = NUM[n]; setBuilt(n, false); J.ph = 'wait'; J.n = n; J.f1 = fx; draw(0); return; }
    travel(n, true); J.next = 'wait';
  }
  row.addEventListener('click', userPress);
  if (yearsBox) yearsBox.addEventListener('click', userPress);
  if (ctl) ctl.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.pn-pp')) return; userPress(e); });
  function setPP() { pp.innerHTML = paused ? PLAY : PAUSE; pp.setAttribute('aria-label', paused ? 'Play the journey' : 'Pause the journey'); pp.classList.toggle('is-paused', paused); }
  pp.addEventListener('click', function () {
    paused = !paused; setPP();
    if (!paused) { if (J.ph === 'wait') J.left = Math.min(J.left, 1.2); if (J.ph === 'ready' && active) startJourney(); }
  });
  if (calm) { pp.hidden = true; }
  setPP();

  // ---------- Drawing ----------
  function cyc(list, t, f) { list.forEach(function (d) { f(d, (d.k + t) % 1); }); }
  function draw(t) {
    var VW = vh * ASP, camX = clamp(fx - VW * FOC, -300, W + 300 - VW), Y0 = 346 - vh;
    svg.setAttribute('viewBox', camX.toFixed(1) + ' ' + Y0.toFixed(1) + ' ' + VW.toFixed(1) + ' ' + vh.toFixed(1));
    back.setAttribute('transform', 'translate(' + camX.toFixed(1) + ' 0)');
    far.setAttribute('transform', 'translate(' + (camX * 0.5).toFixed(1) + ' 0)');
    // the sky turns from dawn to full day as the journey goes on; the sun rises
    var p = clamp((fx - CX[0]) / (CX[9] - CX[0]), 0, 1), want = (J.ph === 'fly' || J.ph === 'rest') ? 1 : p;
    skyP += (want - skyP) * (calm ? 1 : 0.04);
    for (i = 0; i < 3; i++) SKY[i].setAttribute('stop-color', hex(DAWN[i], DAY[i], skyP));
    var sx = VW * (FOC > 0.6 ? 0.86 : 0.8), sy = mix(236, 112, skyP);
    sun.setAttribute('cx', sx.toFixed(1)); sun.setAttribute('cy', sy.toFixed(1)); sun.setAttribute('fill', hex('#FFD49A', '#FFF7DC', skyP));
    halo.setAttribute('cx', sx.toFixed(1)); halo.setAttribute('cy', sy.toFixed(1)); halo.setAttribute('opacity', (0.32 + 0.08 * Math.sin(t * 0.8)).toFixed(2));
    // the line of light and the crops follow the journey
    if (J.ph !== 'fly' && J.ph !== 'rest') front = Math.max(START, fx + 40);
    lineX = calm ? front : lineX + (front - lineX) * 0.12;
    var d = 'M' + START + ' 325 H' + lineX.toFixed(1);
    glow.setAttribute('d', d); core.setAttribute('d', d);
    head.setAttribute('cx', lineX.toFixed(1)); headHalo.setAttribute('cx', lineX.toFixed(1)); headHalo.setAttribute('r', (15 + 3 * Math.sin(t * 4)).toFixed(1));
    for (i = 0; i < TU.length; i++) { var on = TU[i].x < lineX - 10; if (on !== TU[i].on) { TU[i].on = on; TU[i].g.classList.toggle('g', on); } }
    // pools of light: the reached part glows, then settles
    var cur = (J.ph === 'travel') ? (built >= J.n ? J.n : -1) : J.n;
    SPOT.forEach(function (s, k) { var w = (J.ph === 'fly' || J.ph === 'rest') ? (k <= built ? 0.35 : 0) : (k === cur && k <= built ? 0.7 : 0); s.o += (w - s.o) * (calm ? 1 : 0.05); s.e.setAttribute('opacity', s.o.toFixed(3)); });
    if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
    // on a wide screen the heading sits over the left of the sky: a close-up that comes near it fades out
    LENSES.forEach(function (L) { var o = FOC > 0.6 ? clamp(((L.x - camX) / VW - 0.24) / 0.06, 0, 1) : 1; if (Math.abs(o - L.o) > 0.005) { L.o = o; L.f.setAttribute('opacity', o.toFixed(2)); } });
    if (calm) { truck.setAttribute('transform', 'translate(' + (CX[6] + 150) + ' 330)'); return; }
    PUFF.forEach(function (d2) { var a = (t - d2.t) / 1.2; if (a < 0 || a > 1) { if (d2.c.getAttribute('opacity') !== '0') d2.c.setAttribute('opacity', 0); return; } d2.c.setAttribute('cx', (d2.x + d2.dx * a * 10).toFixed(1)); d2.c.setAttribute('cy', (296 - a * 14).toFixed(1)); d2.c.setAttribute('r', (3 + a * 15).toFixed(1)); d2.c.setAttribute('opacity', (0.7 * (1 - a)).toFixed(2)); });
    // the moving parts of each milestone: only the parts that are built and on screen are moved
    for (var k = 0; k < 10; k++) if (ANIM[k] && k <= built && CX[k] + 190 > camX && CX[k] - 190 < camX + VW) ANIM[k](t);
    // the truck drives from the plant along the road as far as the journey has come, and back
    var a0 = CX[2] + 60, span = Math.max(200, Math.min(CX[9] + 200, Math.max(lineX, CX[6] + 120)) - a0), tr = (t * 40) % (span * 2), dir = tr < span ? 1 : -1, tx = a0 + (tr < span ? tr : span * 2 - tr);
    truck.setAttribute('transform', 'translate(' + tx.toFixed(1) + ' ' + (dir > 0 ? 330 : 322) + ') scale(' + dir + ' 1)');
    // the birds fly only over the right part of the sky, away from the heading and the panel
    var bt = (t % 16) / 16;
    flock.setAttribute('opacity', Math.max(0, Math.min(1, bt * 6, (1 - bt) * 6)).toFixed(2));
    BIRDS.forEach(function (b) { var f = Math.sin(t * 8 + b.ph), bx = camX + VW * (0.42 + 0.62 * bt) + b.o[0], by = Y0 + vh * 0.2 + b.o[1] * 0.6 - Math.sin(bt * Math.PI) * 8; b.p.setAttribute('d', 'M' + (bx - 6) + ' ' + (by + f) + ' Q' + (bx - 3) + ' ' + (by - 3 * f - 1) + ' ' + bx + ' ' + by + ' Q' + (bx + 3) + ' ' + (by - 3 * f - 1) + ' ' + (bx + 6) + ' ' + (by + f)); });
  }

  // ---------- Start ----------
  measure();
  window.addEventListener('resize', function () { measure(); if (calm || J.ph === 'hold' || J.ph === 'wait') { vh = VHB; } draw(animT); });
  var q = /[?&]m=(\d+)/.exec(window.location.search), active = false, inView = false;
  // take the chronology over from js/about.js: its own timer stops when a year is pressed
  var first = q ? clamp(+q[1], 0, 9) : 0;
  driving = true; rowB[first].click(); driving = false;
  if (q || calm) {
    fx = CX[first]; vh = VHB; front = CX[first] + 60; lineX = front; shownYear = NUM[first]; setBuilt(first, false);
    J.ph = 'wait'; J.n = first; J.f1 = fx; J.left = 12; if (q) paused = true; setPP();
    skyP = clamp((fx - CX[0]) / (CX[9] - CX[0]), 0, 1);
  } else {
    setBuilt(-1, false);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      inView = en[0].isIntersecting; active = en[0].intersectionRatio >= 0.5;
      if (active && !calm && !paused) startJourney();
    }, { threshold: [0, 0.5, 0.75] }).observe(sec);
  } else { inView = active = true; if (!calm) startJourney(); }
  var last = performance.now();
  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (inView && !window.__pnStop) {
      animT += dt;
      if (active && !document.hidden) step(dt);
      draw(animT);
    }
    requestAnimationFrame(tick);
  }
  // calm mode: nothing moves, so each part is drawn once, at a moment that shows what it does
  if (calm) [0.5, 3, 1.2, 4.2, 9.5, 6.5, 6, 2.5, 3, 8].forEach(function (s, k) { ANIM[k](s); });
  draw(0);
  if (!calm) requestAnimationFrame(tick);
  // test hook: run the journey forward by sec seconds without the screen's clock (a hidden test browser does not run it)
  window.chronoAdvance = function (sec2) { if (J.ph === 'ready') startJourney(); for (var k = 0; k < Math.round(sec2 / 0.05); k++) { animT += 0.05; step(0.05); } draw(animT); return J.ph + ' ' + J.n + ' built ' + built + ' left ' + (J.left || 0).toFixed(1); };
  // test hook for still pictures: finish the current move and draw at time sec
  window.chronoFrame = function (sec2) { if (J.ph === 'travel') { fx = J.f1; vh = VHB; arrive(); } lineX = front = Math.max(START, fx + 40); skyP = clamp((fx - CX[0]) / (CX[9] - CX[0]), 0, 1); draw(sec2 || 0); };
})();
