/* The moving nutrients in the drawings "What happens in the soil" of section 02 on the home page, 6 Dec 2026.
   Tahir approved all 3 tabs for the source page on 6 Dec 2026 after the test page concepts/soil-alive.html
   (the potash case first, then the nitrogen and phosphate dots: "Add N and P dots first").
   Nitrogen (left drawing): part leaves each urea granule as gas and rises out of the picture (NH3). Part goes into the soil and is carried
   down past the deepest root (NO3-). Part reaches a root and goes up into the plant.
   Phosphate (left drawing): most dots leave the granule, travel a short way, stop at calcium (Ca2+) and stay there. 1 stream from each
   granule reaches a root. The fact check of 6 Dec 2026 found that a drawing in which every dot is lost overstates the key lines, which say
   "part" and "a large part"; so some nitrogen and some phosphate reach a root. These dots add no words to the page.
   Potash: the 2 drawings compare a crop where no potash is applied with the same crop where potash is applied.
   Left drawing: the clay holds little potassium, 3 ions drift slowly to the roots, the older leaves scorch from the tip along the edges,
   the ear is short with small grains, and a gauge shows the projection of Punjab's average available soil potassium (VAN's report
   Soil Poverty: Punjab's Potash) sinking below the 100 ppm warning line. The gauge is drawn to scale: it starts at 129.8 ppm and ends at 81 ppm.
   Right drawing: irrigation water carries dissolved potash (K+) to the roots; the soil's own K+ from the clay is drawn as a flow as large as
   the applied K+, because a large part of the crop's potassium still comes from the soil; part of the applied K+ settles on the clay;
   the leaves are green and the ear is full. The key lines under the drawings say that the drawings are not a result of Vital Potash.
   Reviews: Level 1 editor, Level 2 fact check, Tahir's rulings (Audits 1 Dec 2026/Soil drawing labels 6 Dec 2026; handoff items 43 to 46).
   Calm mode (reduced motion): no nitrogen or phosphate dot is added; on the potash tab the still parts (clay, plant, ear, gauge, water)
   are drawn and nothing moves.
   Loads after js/landing-story.js, which adds the soil grains and switches the 3 tabs (data-problem on #pbCmp). */
(function () {
  'use strict';
  var S = window.VANSite || {}, CALM = !!S.calm;
  var svg = document.querySelector('#pbCmp .cmp__side:not(.cmp__side--van) svg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var GREEN = (getComputedStyle(document.documentElement).getPropertyValue('--emerald') || '').trim() || '#2F6B4A';
  function el(n, a) { var e = document.createElementNS(NS, n), k; for (k in a) e.setAttribute(k, a[k]); return e; }
  function len(d) { return el('path', { d: d }).getTotalLength(); }
  // 1 travelling dot. o: d path, dur and begin in seconds, r, fill, stroke, kp keyPoints, kt keyTimes, op and ot opacity values and times, fills and ft.
  function ion(host, o) {
    var c = el('circle', { r: o.r || 3.6, fill: o.fill, stroke: o.stroke || 'none', 'stroke-width': 1.2, opacity: 0, 'class': 'ion' });
    var m = el('animateMotion', { path: o.d, dur: o.dur + 's', begin: o.begin + 's', repeatCount: 'indefinite', calcMode: 'linear' });
    if (o.kp) { m.setAttribute('keyPoints', o.kp); m.setAttribute('keyTimes', o.kt); }
    c.appendChild(m);
    c.appendChild(el('animate', { attributeName: 'opacity', values: o.op || '0;1;1;0', keyTimes: o.ot || '0;0.1;0.82;1', dur: o.dur + 's', begin: o.begin + 's', repeatCount: 'indefinite' }));
    if (o.fills) c.appendChild(el('animate', { attributeName: 'fill', values: o.fills, keyTimes: o.ft, dur: o.dur + 's', begin: o.begin + 's', repeatCount: 'indefinite' }));
    host.appendChild(c); return c;
  }
  // The 3 roots of the drawn plant. upRoot gives the path from a point to the nearest place on a root, then up that root to the plant.
  var ROOTD = ['M180 112c-16 40-40 66-52 104', 'M180 112c0 52 4 84 8 128', 'M180 112c18 40 40 60 56 100'];
  var ROOTS = ROOTD.map(function (d) { var p = el('path', { d: d }); return { p: p, L: p.getTotalLength() }; });
  function upRoot(x, y) {
    var best = null, bd = 1e9, bl = 0, r, s, pt, dd, d;
    for (r = 0; r < ROOTS.length; r++) for (s = 14; s <= ROOTS[r].L; s += 2) {
      pt = ROOTS[r].p.getPointAtLength(s); dd = (pt.x - x) * (pt.x - x) + (pt.y - y) * (pt.y - y);
      if (dd < bd) { bd = dd; best = ROOTS[r]; bl = s; }
    }
    pt = best.p.getPointAtLength(bl); d = 'L' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1);
    var reach = d;
    for (s = bl - 6; s > 0; s -= 6) { pt = best.p.getPointAtLength(s); d += 'L' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1); }
    return { reach: reach, all: d + 'L180 114' };
  }
  var ov1 = svg.querySelector('.ov-1'), ov2 = svg.querySelector('.ov-2'), ov3 = svg.querySelector('.ov-3'), i, k;

  // Nitrogen
  if (ov1 && !CALM) {
    var g1 = el('g', { 'class': 'ions' }); ov1.appendChild(g1);
    // If the drawing carries an ammonium label, the sinking dot pauses there and changes colour (ammonium to nitrate).
    // The home page drawing has no such label on 6 Dec 2026, so the dot sinks without a pause.
    var step = ov1.textContent.indexOf('NH₄') >= 0;
    var UP = [[60, 44], [112, 54], [248, 54], [300, 44]];
    for (i = 0; i < UP.length; i++) for (k = 0; k < 3; k++) {
      var x = UP[i][0], top = UP[i][1], sw = (k % 2 ? 4 : -4);
      ion(g1, { d: 'M' + x + ' 97C' + (x + sw) + ' 84 ' + (x - sw) + ' 70 ' + x + ' ' + (top + 6) + 'S' + (x + sw * 1.5) + ' ' + (top - 14) + ' ' + (x + sw * 2) + ' ' + (top - 30),
        dur: 3.6, begin: (i * 0.45 + k * 1.2).toFixed(2), r: 3.3, fill: '#FBF9F2', stroke: '#9C3F2C', op: '0;1;1;0', ot: '0;0.12;0.7;1' });
    }
    var DOWN = [[60, 84], [112, 84], [248, 276], [300, 276]];
    for (i = 0; i < DOWN.length; i++) {
      var ux = DOWN[i][0], ax = DOWN[i][1], a = 'M' + ux + ' 108C' + ux + ' 126 ' + ax + ' 128 ' + ax + ' 150', d = a + 'V306';
      var f = (len(a) / len(d)).toFixed(3);
      // carried down below the roots
      ion(g1, { d: d, dur: 7.2, begin: (i * 0.9).toFixed(2), r: 3.7,
        kp: step ? '0;' + f + ';' + f + ';1' : '0;' + f + ';1', kt: step ? '0;0.2;0.36;1' : '0;0.24;1',
        fill: step ? '#FBF9F2' : '#9C3F2C', stroke: '#6B4B2C', fills: step ? '#FBF9F2;#FBF9F2;#9C3F2C;#9C3F2C' : null, ft: '0;0.22;0.36;1',
        op: '0;1;1;0', ot: '0;0.06;0.86;1' });
      // taken up by a root
      var ur0 = upRoot(ax < 180 ? 150 : 212, 172), du = a + ur0.all, fu = (len(a + ur0.reach) / len(du)).toFixed(3);
      ion(g1, { d: du, dur: 7.2, begin: (i * 0.9 + 3.6).toFixed(2), r: 3.5, kp: '0;' + fu + ';1', kt: '0;0.55;1',
        fill: GREEN, stroke: '#FBF9F2', op: '0;1;1;0', ot: '0;0.06;0.9;1' });
    }
  }

  // Phosphate: 3 streams from each granule stop at calcium and stay. 1 stream from each granule reaches a root.
  if (ov2 && !CALM) {
    var g2 = el('g', { 'class': 'ions' }); ov2.appendChild(g2);
    var PB = [[96, 186, 141, 195], [96, 186, 47, 191], [96, 186, 103, 231], [262, 178, 307, 167], [262, 178, 217, 196], [262, 178, 255, 225]];
    for (i = 0; i < PB.length; i++) {
      var b = PB[i], dx = b[2] - b[0], dy = b[3] - b[1], L = Math.sqrt(dx * dx + dy * dy), sx = b[0] + dx / L * 11, sy = b[1] + dy / L * 11;
      ion(g2, { d: 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'L' + b[2] + ' ' + b[3], dur: 5.4, begin: (i * 0.9).toFixed(2), r: 3.6,
        kp: '0;1;1', kt: '0;0.42;1', fill: '#A9815A', stroke: '#6B4B2C', op: '0;1;1;0', ot: '0;0.08;0.88;1' });
    }
    var PR = [[96, 186, 148, 166, 104, 177], [262, 178, 222, 172, 253, 172]];
    for (i = 0; i < PR.length; i++) {
      var q2 = PR[i], pr = upRoot(q2[2], q2[3]), dp = 'M' + q2[4] + ' ' + q2[5] + pr.all, fp = (len('M' + q2[4] + ' ' + q2[5] + pr.reach) / len(dp)).toFixed(3);
      ion(g2, { d: dp, dur: 8, begin: (2 + i * 4).toFixed(2), r: 3.2, kp: '0;' + fp + ';1', kt: '0;0.5;1',
        fill: GREEN, stroke: '#FBF9F2', op: '0;1;1;0', ot: '0;0.06;0.9;1' });
    }
  }

  function label(host, x, y, t, fsz) { var e = el('text', { x: x, y: y, 'text-anchor': 'start' }); if (fsz) e.style.fontSize = fsz + 'px'; e.textContent = t; host.appendChild(e); }
  var LEAFD = ['M180 112c-6-30-20-48-26-72', 'M180 112c0-36 2-60 4-88', 'M180 112c8-30 20-48 28-66'];
  function part(d, f0, f1) { var pth = el('path', { d: d }), L = pth.getTotalLength(), o = '', a; for (a = f0; a <= f1 + 0.001; a += 0.04) { var pt = pth.getPointAtLength(L * Math.min(a, f1)); o += (o ? 'L' : 'M') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1); } return o; }
  function clay(host, cx, cy, rot, filled) {
    var cp = el('g', { transform: 'translate(' + cx + ' ' + cy + ') rotate(' + rot + ')' }), k2;
    for (k2 = 0; k2 < 3; k2++) cp.appendChild(el('rect', { x: -15 + k2 * 2, y: -7.5 + k2 * 5.4, width: 28, height: 4.2, rx: 2, fill: k2 % 2 ? '#8C7558' : '#7E6749', stroke: '#5E4B34', 'stroke-width': 0.7 }));
    [[-9, -5.4], [6, -5.4], [-3, 0], [10, 0.2], [-8, 5.4], [4, 5.6]].forEach(function (m, n) {
      // Only the potassium on the clay is marked. The other places are held by other ions, so they are not drawn as empty.
      if (filled.indexOf(n) >= 0) cp.appendChild(el('circle', { cx: m[0], cy: m[1], r: 2.5, fill: '#E7B866', stroke: '#6B4B2C', 'stroke-width': 0.7 }));
    });
    host.appendChild(cp); return cp;
  }
  // The plant of the case: scorched leaf edges and a small ear, or green leaves and a full ear. It sways with the leaves.
  function plant(ov, good) {
    var gp = el('g', { 'class': 'c-leaf' }), n;
    function st(d, f0, f1, col, w, cap) { gp.appendChild(el('path', { d: part(d, f0, f1), fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': cap || 'butt' })); }
    // Fact check, 6 Dec 2026: the scorch is on the older leaves (the 2 outer ones), from the tip along the edge. The centre of the leaf stays green.
    if (!good) [LEAFD[0], LEAFD[2]].forEach(function (d) {
      st(d, 0.4, 0.56, '#BFAE52', 7.4); st(d, 0.54, 0.9, '#9A6B2E', 7.4); st(d, 0.86, 1, '#8A5A26', 7.4, 'round'); st(d, 0.38, 0.8, '#3F7F4E', 3.2);
    });
    // The ear stands on the middle blade. A crop short of potassium: a short ear with small grains. Enough potassium: a full ear.
    var f0 = good ? 0.52 : 0.8, base = el('path', { d: LEAFD[1] }), L = base.getTotalLength(), b0 = base.getPointAtLength(L * f0);
    st(LEAFD[1], f0 - 0.02, 1, good ? '#C9A23A' : '#B9AC74', 7.6, 'round');
    var ear = el('g', { transform: 'translate(' + b0.x.toFixed(1) + ' ' + b0.y.toFixed(1) + ') rotate(3)' });
    var pairs = good ? 7 : 3, stepY = good ? 6 : 5, rx = good ? 3.9 : 2.5, ry = good ? 5 : 3.3, off = good ? 3.7 : 2.4, awn = good ? 13 : 6;
    for (n = 0; n < pairs; n++) [-1, 1].forEach(function (sd) {
      var cy = -n * stepY - 3 - (sd > 0 ? stepY / 2 : 0), cx = sd * off;
      ear.appendChild(el('path', { d: 'M' + cx + ' ' + (cy - ry + 1) + 'l' + (sd * awn * 0.34).toFixed(1) + ' ' + (-awn), fill: 'none', stroke: good ? '#B8922E' : '#A89A5E', 'stroke-width': 0.8, 'stroke-linecap': 'round' }));
      ear.appendChild(el('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, transform: 'rotate(' + (sd * 16) + ' ' + cx + ' ' + cy + ')', fill: good ? '#E9C352' : '#D6C88E', stroke: good ? '#A9821C' : '#A0935C', 'stroke-width': 0.9 }));
    });
    ear.appendChild(el('ellipse', { cx: 0, cy: -pairs * stepY - 3, rx: rx * 0.86, ry: ry, fill: good ? '#E9C352' : '#D6C88E', stroke: good ? '#A9821C' : '#A0935C', 'stroke-width': 0.9 }));
    gp.appendChild(ear); ov.appendChild(gp);
    // keep the added leaves in step with the leaves they lie on
    requestAnimationFrame(function () { try { var src = ov.ownerSVGElement.querySelector('.c-plant .c-leaf'), a = src && src.getAnimations()[0], b = gp.getAnimations()[0]; if (a && b) b.startTime = a.startTime; } catch (e) {} });
  }
  function uptake(host, d0, toRootLen, total, dur, bg, leafy) {
    var fk = (toRootLen / total).toFixed(3);
    ion(host, { d: d0, dur: dur, begin: bg, r: 6.5, kp: '0;' + fk + ';1', kt: '0;0.54;1', fill: 'rgba(231,184,102,0.28)', op: '0;1;1;0', ot: '0;0.08;0.9;1' });
    ion(host, { d: d0, dur: dur, begin: bg, r: 3.6, kp: '0;' + fk + ';1', kt: '0;0.54;1', fill: '#E7B866', stroke: '#6B4B2C', op: '0;1;1;0', ot: '0;0.08;0.92;1' });
  }
  function ringAt(host, x, y, dur, bg) {
    var ring = el('circle', { cx: x, cy: y, r: 2, fill: 'none', stroke: '#F3E9D2', 'stroke-width': 1.6, opacity: 0 });
    ring.appendChild(el('animate', { attributeName: 'r', values: '2;2;11;11', keyTimes: '0;0.53;0.68;1', dur: dur + 's', begin: bg + 's', repeatCount: 'indefinite' }));
    ring.appendChild(el('animate', { attributeName: 'opacity', values: '0;0;0.95;0;0', keyTimes: '0;0.52;0.55;0.68;1', dur: dur + 's', begin: bg + 's', repeatCount: 'indefinite' }));
    host.appendChild(ring);
  }

  // Left drawing
  if (ov3) {
    var gc = el('g', { 'class': 'clay' }), g3 = el('g', { 'class': 'ions' }), kd = ov3.querySelector('.c-kdots');
    // the clay particles take the place of the 6 large potassium dots of the still drawing
    if (kd) { ov3.insertBefore(gc, kd); kd.style.display = 'none'; } else ov3.appendChild(gc);
    ov3.appendChild(g3);
    // x, y of the soil potassium; where its dashed line meets the root; a small shift of the clay, away from the label; its turn
    var KD = [[92, 170, 137, 184, 5, 1, -14], [108, 232, 137, 212, -2, 2, 18], [236, 246, 191, 232, -4, -3, -10], [268, 176, 217, 182, -5, 1, 12], [150, 262, 182, 236, -2, 3, -20], [212, 150, 186, 156, 3, -2, 8]];
    for (i = 0; i < KD.length; i++) {
      var q = KD[i];
      clay(gc, q[0] + q[4], q[1] + q[5], q[6], i % 2 ? [1, 4] : [0, 5]);
      var kr = upRoot(q[2], q[3]), rp = kr.reach.slice(1).split(' '), rx = parseFloat(rp[0]), ry = parseFloat(rp[1]);
      var mx = (q[0] + rx) / 2, my = (q[1] + ry) / 2, nx = -(ry - q[1]), ny = rx - q[0], nl = Math.sqrt(nx * nx + ny * ny) || 1, wv = (i % 2 ? 7 : -7);
      var st = 'M' + q[0] + ' ' + q[1] + 'Q' + ((q[0] + mx) / 2 + nx / nl * wv).toFixed(1) + ' ' + ((q[1] + my) / 2 + ny / nl * wv).toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + 'T' + rx + ' ' + ry;
      // only 3 of the 6 send an ion to the root, slowly
      if (i % 2) continue;
      var dk = st + kr.all.slice(kr.reach.length), bg = (i * 2.1).toFixed(2);
      uptake(g3, dk, len(st), len(dk), 13, bg); ringAt(g3, rx, ry, 13, bg);
    }
    {   // the plant, then the gauge
      plant(ov3, false);
      // The gauge. The level sinks to just below the line, as the key line says "below 100 ppm" (editor, query 6). Fact check, 6 Dec 2026: this is a projection of VAN's model for Punjab (average available potassium against the
      // 100 ppm warning line of the Soil Poverty report). It is not a measurement and the line is not an official "critical level".
      // Level 2 fact check of the final text (6 Dec 2026): read from the bottom of the tube, the level starts at 1.3 times the line (129.8 ppm, the
      // average measured in about 2016 to 2018) and ends at 0.81 times the line (81 ppm, the model's median case for 2049-50).
      var gg = el('g', { 'class': 'gauge' }), GX = 12, GT = 140, GB = 296, WARN = 238, FULL = GB - 2.4, Y0 = Math.round(FULL - (FULL - WARN) * 1.3), END = Math.round(FULL - (FULL - WARN) * 0.81);
      gg.appendChild(el('rect', { x: GX, y: GT, width: 14, height: GB - GT, rx: 6, fill: 'rgba(247,244,238,0.92)', stroke: '#171A16', 'stroke-width': 1.2 }));
      var lv = el('rect', { x: GX + 2.4, y: Y0, width: 9.2, height: FULL - Y0, rx: 3.6, fill: '#C88A2E' });
      lv.appendChild(el('animate', { attributeName: 'y', values: Y0 + ';' + Y0 + ';' + END + ';' + END, keyTimes: '0;0.08;0.8;1', dur: '14s', repeatCount: 'indefinite' }));
      lv.appendChild(el('animate', { attributeName: 'height', values: (FULL - Y0) + ';' + (FULL - Y0) + ';' + (FULL - END) + ';' + (FULL - END), keyTimes: '0;0.08;0.8;1', dur: '14s', repeatCount: 'indefinite' }));
      lv.appendChild(el('animate', { attributeName: 'opacity', values: '0;1;1;0', keyTimes: '0;0.06;0.94;1', dur: '14s', repeatCount: 'indefinite' }));
      // calm mode: no movement, so the level stands where the projection ends, just below the line
      if (CALM) { lv.setAttribute('y', END); lv.setAttribute('height', FULL - END); }
      gg.appendChild(lv);
      gg.appendChild(el('path', { d: 'M' + (GX - 4) + ' ' + WARN + 'H' + (GX + 20), fill: 'none', stroke: '#9C3F2C', 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }));
      ov3.appendChild(gg);
      label(ov3, 8, 320, 'Available soil potassium, Punjab average', 13); label(ov3, 34, 243, '100 ppm');
    }
  }

  // Right drawing: potash applied
  var svgV = document.querySelector('#pbCmp .cmp__side--van svg'), ovV = svgV && svgV.querySelector('.ov-3');
  if (ovV) {
    var gv = el('g', { 'class': 'ions' }); ovV.insertBefore(gv, ovV.firstChild);
    // irrigation water on the surface, with the dissolved potash in it
    var pond = el('path', { d: 'M0 104C40 101 80 106 120 103S200 101 240 104S320 106 360 103V113H0Z', fill: 'rgba(110,170,204,0.72)' });
    pond.appendChild(el('animate', { attributeName: 'd', dur: '4.6s', repeatCount: 'indefinite', values: 'M0 104C40 101 80 106 120 103S200 101 240 104S320 106 360 103V113H0Z;M0 103C40 106 80 101 120 104S200 106 240 103S320 101 360 104V113H0Z;M0 104C40 101 80 106 120 103S200 101 240 104S320 106 360 103V113H0Z' }));
    gv.appendChild(pond);
    [34, 70, 132, 226, 290, 330].forEach(function (x, n) { var c = el('circle', { cx: x, cy: 108.5, r: 2.4, fill: '#E7B866', stroke: '#6B4B2C', 'stroke-width': 0.7 }); c.appendChild(el('animate', { attributeName: 'cx', values: x + ';' + (x + 9) + ';' + x, dur: (5 + n % 3) + 's', repeatCount: 'indefinite' })); gv.appendChild(c); });
    // Level 2 fact check of the final text (6 Dec 2026): a large part of the crop's potassium still comes from the soil (live key 1), and Vital Potash
    // at the plan rate supplies an estimated 6% to 11% of a wheat crop's potassium. So the soil's own K+ (from the clay) is drawn as a flow as large as
    // the applied K+ (from the water): 8 ions from each, at the same speed, and both rise into the leaves.
    var LEAF = ['C174 100 168 88 164 78', 'C180 96 182 76 183 52', 'C186 100 192 90 197 80'], DUR = 9;
    var CL = [[84, 176, -12], [128, 150, 6], [236, 154, 10], [272, 190, -8]];
    CL.forEach(function (c, n) {
      clay(gv, c[0], c[1], c[2], [0, 2, 3, 5]);
      var sr = upRoot(c[0] < 180 ? c[0] + 30 : c[0] - 30, c[1] + 10), st = 'M' + c[0] + ' ' + c[1] + sr.reach, dk = st + sr.all.slice(sr.reach.length) + 'L180 112' + LEAF[n % 3], rp = sr.reach.slice(1).split(' ');
      for (var k = 0; k < 2; k++) { var bg = (n * 1.1 + k * 4.5).toFixed(2); uptake(gv, dk, len(st), len(dk), DUR, bg); ringAt(gv, parseFloat(rp[0]), parseFloat(rp[1]), DUR, bg); }
    });
    [[112, 180], [148, 150], [214, 148], [252, 176]].forEach(function (w, n) {
      var x = w[0], dep = w[1], down = 'M' + x + ' 114C' + (x - 4) + ' ' + (114 + (dep - 114) * 0.35).toFixed(0) + ' ' + (x + 4) + ' ' + (114 + (dep - 114) * 0.7).toFixed(0) + ' ' + x + ' ' + dep;
      var wat = el('path', { d: 'M' + x + ' 112C' + (x - 4) + ' 140 ' + (x + 4) + ' 170 ' + x + ' 200', fill: 'none', stroke: 'rgba(132,190,222,0.85)', 'stroke-width': 3.6, 'stroke-linecap': 'round', 'stroke-dasharray': '6 8' });
      wat.appendChild(el('animate', { attributeName: 'stroke-dashoffset', from: '0', to: '-26', dur: '1.5s', repeatCount: 'indefinite' }));
      gv.appendChild(wat);
      var ur = upRoot(x < 180 ? x + 22 : x - 22, dep + 6), rp = ur.reach.slice(1).split(' '), rx = parseFloat(rp[0]), ry = parseFloat(rp[1]);
      var toRoot = down + ur.reach, dk = toRoot + ur.all.slice(ur.reach.length) + 'L180 112' + LEAF[n % 3];
      for (var k = 0; k < 2; k++) { var bg = (n * 1.1 + k * 4.5 + 2.2).toFixed(2); uptake(gv, dk, len(toRoot), len(dk), DUR, bg); ringAt(gv, rx, ry, DUR, bg); }
      // part of the applied potassium settles onto the clay
      var c = CL[n % CL.length];
      ion(gv, { d: down + 'L' + c[0] + ' ' + c[1], dur: DUR, begin: (n * 1.1 + 1.3).toFixed(2), r: 3, kp: '0;1;1', kt: '0;0.5;1', fill: '#E7B866', stroke: '#6B4B2C', op: '0;1;1;0;0', ot: '0;0.08;0.6;0.78;1' });
    });
    plant(ovV, true);
  }
  if (CALM) [].forEach.call(document.querySelectorAll('#pbCmp .ov-3 animate, #pbCmp .ov-3 animateMotion'), function (a) { a.parentNode.removeChild(a); });
})();
