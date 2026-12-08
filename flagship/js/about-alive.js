/* About page, 8 Dec 2026 (Tahir approved, by panel). Made from the test file about-alive.js in the concepts folder.
   The research farm at dawn, alive. It adds moving parts to the existing drawing of the About page opening (#heroArt):
   water that runs down the channel towards the viewer; water that reaches 2 plots beside the channel, spreads over them and dries;
   a researcher who walks the bund, stops at a plot marker, bends to take a soil sample and walks on;
   a flock of birds; slow rays from the low sun; a band of morning light that crosses the field.
   The drawing keeps its own mist, glint and scroll parallax (js/about.js).
   Calm mode (reduced motion): 1 still frame, nothing moves. It runs only while the opening is on screen. */
(function () {
  'use strict';
  var svg = document.getElementById('heroArt'), plate = document.getElementById('heroPlate');
  if (!svg || !plate) return;
  var NS = 'http://www.w3.org/2000/svg', calm = document.documentElement.classList.contains('calm');
  var sky = svg.querySelector('.hl--sky'), mid = svg.querySelector('.hl--mid'), near = svg.querySelector('.hl--near');
  if (!sky || !mid || !near) return;
  function el(n, a, host) { var e = document.createElementNS(NS, n), k; for (k in a) e.setAttribute(k, a[k]); if (host) host.appendChild(e); return e; }
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var R = rnd(7);
  var defs = svg.querySelector('defs') || el('defs', {}, svg);

  // 1. Sun rays, behind the far edge
  var sun = svg.querySelector('#heroSun'), SX = 1060, SY = 392;
  var rays = el('g', { opacity: 0.55, 'pointer-events': 'none' });
  sky.insertBefore(rays, sun ? sun.nextSibling : null);
  var rg = el('radialGradient', { id: 'aaRay', cx: '0', cy: '0.5', r: '1' }, defs);
  el('stop', { offset: '0', 'stop-color': '#FFF2CC', 'stop-opacity': '0.5' }, rg); el('stop', { offset: '1', 'stop-color': '#FFF2CC', 'stop-opacity': '0' }, rg);
  var RAYS = [-150, -128, -108, -84, -62, -38, -18].map(function (a, i) {
    var p = el('path', { d: 'M0 -5 L900 -' + (26 + i % 3 * 12) + ' L900 ' + (26 + i % 2 * 14) + ' L0 5Z', fill: 'url(#aaRay)' }, rays);
    return { p: p, a: a, w: 0.6 + R() * 0.8 };
  });

  // 2. Birds, in the sky
  var flock = el('g', { fill: 'none', stroke: '#3B3428', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, sky);
  var BIRDS = [[0, 0], [-34, -14], [-30, 16], [-66, -26], [-62, 30], [-98, -36], [-102, 42]].map(function (o, i) {
    return { o: o, p: el('path', {}, flock), ph: R() * 6, s: 0.8 + (i % 3) * 0.12 };
  });

  // 3. Water running down the channel. Ripples far away sit with the middle layer, near ones with the front layer.
  var gMid = el('g', { 'pointer-events': 'none' }), gNear = el('g', { 'pointer-events': 'none' });
  var wm = mid.querySelector('[fill="url(#heroWater)"]'), wn = near.querySelector('[fill="url(#heroWater)"]');
  mid.insertBefore(gMid, wm ? wm.nextSibling : null); near.insertBefore(gNear, wn ? wn.nextSibling : null);
  var RIP = [];
  for (var i = 0; i < 40; i++) RIP.push({ p: i / 40, u: (R() - 0.5) * 1.2, l: 0.2 + R() * 0.3, dark: i % 2 === 0, line: null, host: null });
  function hw(y) { return Math.max(1, 0.14 * (y - 397)); }

  // 4. Water reaches 2 plots beside the channel and spreads over them, then dries
  function wetPlot(gi, fromRight) {
    var g = near.children[gi]; if (!g) return null;
    var base = g.querySelector('polygon'); if (!base) return null;
    var b = base.getBBox(), id = 'aaClip' + gi;
    var cp = el('clipPath', { id: id }, defs), r = el('rect', { x: fromRight ? b.x + b.width : b.x, y: b.y - 2, width: 0, height: b.height + 4 }, cp);
    var wet = el('polygon', { points: base.getAttribute('points'), fill: '#3F6470', opacity: 0, 'clip-path': 'url(#' + id + ')', 'pointer-events': 'none' }, g);
    var front = el('line', { x1: 0, y1: b.y, x2: 0, y2: b.y + b.height, stroke: '#EAF4F2', 'stroke-width': 2, opacity: 0, 'clip-path': 'url(#' + id + ')' }, g);
    return { r: r, wet: wet, front: front, b: b, fromRight: fromRight };
  }
  var PLOTS = [];
  [].forEach.call(near.children, function (g, n) {
    if (g.tagName !== 'g') return; var bb = g.getBBox();
    if (bb.y > 600 && bb.y < 640 && bb.x + bb.width > 700 && bb.x + bb.width < 760) PLOTS.push(wetPlot(n, true));
    if (bb.y > 600 && bb.y < 640 && bb.x > 840 && bb.x < 900) PLOTS.push(wetPlot(n, false));
  });
  PLOTS = PLOTS.filter(Boolean);

  // 5. The researcher: shalwar kameez, a cap, a cloth bag for soil samples. Feet on the bund at y 660.
  var man = el('g', { 'pointer-events': 'none' }, near);
  var shadow = el('ellipse', { cx: 0, cy: 0, rx: 13, ry: 2.6, fill: 'rgba(40,28,16,0.28)' }, man);
  var body = el('g', {}, man);
  var legB = el('path', { fill: 'none', stroke: '#CFC4AC', 'stroke-width': 5.2, 'stroke-linecap': 'round' }, body);
  var legF = el('path', { fill: 'none', stroke: '#E1D7C1', 'stroke-width': 5.2, 'stroke-linecap': 'round' }, body);
  var torso = el('g', {}, body);
  var armB = el('path', { fill: 'none', stroke: '#D9D0BC', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, torso);
  el('path', { d: 'M-7 -30 C-8 -40 -7 -50 -4 -54 L5 -54 C8 -50 9 -40 8 -30 L9 -22 L-8 -22Z', fill: '#F1ECDF', stroke: '#8C826E', 'stroke-width': 0.8 }, torso);
  el('circle', { cx: 1, cy: -60, r: 5.2, fill: '#9C6B48' }, torso);
  el('path', { d: 'M-4.6 -62.5 C-4 -67.5 6 -67.5 6.6 -62.5Z', fill: '#E9E2D2', stroke: '#8C826E', 'stroke-width': 0.6 }, torso);
  var armF = el('path', { fill: 'none', stroke: '#EAE3D3', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, torso);
  var bag = el('path', { d: 'M-4 0 L4 0 L5 9 L-5 9Z', fill: '#B98E57', stroke: '#6B4B2C', 'stroke-width': 0.7 }, torso);
  var PATH = [[330, 0], [592, 3.2], [720, 0], [592, 3.2]]; // x of the stops; 2nd value: seconds spent at the stop (bending at the marker)
  var Y = 661, SPEED = 26, plan = [], tot = 0;
  for (i = 0; i < PATH.length; i++) {
    var a = PATH[i][0], c = PATH[(i + 1) % PATH.length][0], d = Math.abs(c - a) / SPEED;
    plan.push({ t0: tot, t1: tot + d, x0: a, x1: c, walk: true }); tot += d;
    if (PATH[(i + 1) % PATH.length][1]) { plan.push({ t0: tot, t1: tot + PATH[(i + 1) % PATH.length][1], x0: c, x1: c, walk: false }); tot += PATH[(i + 1) % PATH.length][1]; }
  }
  function limb(x, y, len, ang) { return 'M' + x + ' ' + y + 'L' + (x + Math.sin(ang) * len).toFixed(1) + ' ' + (y + Math.cos(ang) * len).toFixed(1); }

  // 6. A band of morning light that crosses the field
  var lg = el('linearGradient', { id: 'aaSweep', x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
  el('stop', { offset: '0', 'stop-color': '#FFE7B0', 'stop-opacity': '0' }, lg); el('stop', { offset: '0.5', 'stop-color': '#FFE7B0', 'stop-opacity': '0.42' }, lg); el('stop', { offset: '1', 'stop-color': '#FFE7B0', 'stop-opacity': '0' }, lg);
  var cg = el('clipPath', { id: 'aaGround' }, defs); el('rect', { x: -400, y: 402, width: 2400, height: 1000 }, cg);
  var sweepG = el('g', { 'clip-path': 'url(#aaGround)', 'pointer-events': 'none', style: 'mix-blend-mode:soft-light' }, svg);
  var sweep = el('rect', { x: -900, y: 380, width: 520, height: 1000, fill: 'url(#aaSweep)', transform: 'skewX(-24)' }, sweepG);

  function frame(t) {
    var k;
    // rays breathe and turn a little
    RAYS.forEach(function (r, n) { r.p.setAttribute('transform', 'translate(' + SX + ' ' + SY + ') rotate(' + (r.a + Math.sin(t * 0.05 + n) * 2.2).toFixed(2) + ')'); r.p.setAttribute('opacity', (0.5 + 0.5 * Math.sin(t * 0.3 * r.w + n)).toFixed(2)); });
    // birds cross every 26 seconds
    var bt = (t % 26) / 26, bx = -200 + bt * 2100, by = 250 - Math.sin(bt * Math.PI) * 40;
    BIRDS.forEach(function (b) {
      var f = Math.sin(t * 9 * b.s + b.ph), x = bx + b.o[0], y = by + b.o[1], w = 7 * b.s;
      b.p.setAttribute('d', 'M' + (x - w) + ' ' + (y + f * 2) + 'Q' + (x - w / 2) + ' ' + (y - 4 * f - 2) + ' ' + x + ' ' + y + 'Q' + (x + w / 2) + ' ' + (y - 4 * f - 2) + ' ' + (x + w) + ' ' + (y + f * 2));
    });
    flock.setAttribute('opacity', bt < 0.95 ? 1 : 0);
    // ripples
    RIP.forEach(function (r) {
      var p = (r.p + t * 0.045) % 1, y = 404 + 500 * Math.pow(p, 1.9), w = hw(y), host = y < 650 ? gMid : gNear;
      if (r.host !== host) { if (r.line) r.line.remove(); r.line = el('line', { stroke: r.dark ? '#5E8893' : '#FFF8E6', 'stroke-linecap': 'round' }, host); r.host = host; }
      var cx = 800 + r.u * w * 0.62, L = w * r.l;
      r.line.setAttribute('x1', (cx - L).toFixed(1)); r.line.setAttribute('x2', (cx + L).toFixed(1)); r.line.setAttribute('y1', y.toFixed(1)); r.line.setAttribute('y2', y.toFixed(1));
      r.line.setAttribute('stroke-width', (0.5 + w * 0.035).toFixed(2)); r.line.setAttribute('opacity', (Math.sin(Math.PI * p) * (r.dark ? 0.55 : 0.85)).toFixed(2));
    });
    // plots: water spreads (0 to 5 s), stands (to 9 s), dries (to 13 s), rests; the 2 plots take turns
    PLOTS.forEach(function (P, n) {
      var c = ((t + n * 8) % 16), s = c < 5 ? c / 5 : 1, o = c < 9 ? 0.52 : c < 13 ? 0.52 * (1 - (c - 9) / 4) : 0;
      var w = P.b.width * (1 - Math.pow(1 - s, 2)), x = P.fromRight ? P.b.x + P.b.width - w : P.b.x;
      P.r.setAttribute('x', x.toFixed(1)); P.r.setAttribute('width', w.toFixed(1)); P.wet.setAttribute('opacity', o.toFixed(2));
      var fx = P.fromRight ? x : x + w; P.front.setAttribute('x1', fx.toFixed(1)); P.front.setAttribute('x2', fx.toFixed(1)); P.front.setAttribute('opacity', c < 5 ? 0.8 : 0);
    });
    // researcher
    var tt = t % tot, seg = plan[0];
    for (k = 0; k < plan.length; k++) if (tt >= plan[k].t0 && tt < plan[k].t1) { seg = plan[k]; break; }
    var q = (tt - seg.t0) / (seg.t1 - seg.t0), x = seg.x0 + (seg.x1 - seg.x0) * q, dir = seg.x1 >= seg.x0 ? 1 : -1;
    if (!seg.walk) { for (k = plan.indexOf(seg) - 1; k >= 0 && !plan[k].walk; k--); dir = plan[(k + plan.length) % plan.length].x1 >= plan[(k + plan.length) % plan.length].x0 ? 1 : -1; }
    var ph = seg.walk ? (tt * SPEED / 9) : 0, sw = seg.walk ? Math.sin(ph) * 0.42 : 0, bob = seg.walk ? Math.abs(Math.cos(ph)) * 1.6 : 0;
    var bend = seg.walk ? 0 : Math.sin(Math.min(1, q * 1.25) * Math.PI) * 52; // degrees, down and up again
    man.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + Y + ') scale(' + dir + ' 1)');
    body.setAttribute('transform', 'translate(0 ' + (-bob).toFixed(2) + ')');
    legF.setAttribute('d', limb(0, -24, 24, sw)); legB.setAttribute('d', limb(0, -24, 24, -sw));
    torso.setAttribute('transform', 'rotate(' + bend.toFixed(1) + ' 0 -24)');
    armF.setAttribute('d', limb(2, -50, 22, -sw * 0.9 + bend / 70)); armB.setAttribute('d', limb(-1, -50, 21, sw * 0.9));
    var hx = 2 + Math.sin(-sw * 0.9 + bend / 70) * 22, hy = -50 + Math.cos(-sw * 0.9 + bend / 70) * 22;
    bag.setAttribute('transform', 'translate(' + hx.toFixed(1) + ' ' + hy.toFixed(1) + ')');
    shadow.setAttribute('rx', (13 - bend / 20).toFixed(1));
    // light sweep: crosses in 14 s, then rests 8 s
    var st = t % 22; sweep.setAttribute('x', st < 14 ? (-900 + st / 14 * 2900).toFixed(0) : 2400);
  }

  if (calm) { frame(52); return; }
  var t0 = performance.now(), last = 0, live = true;
  function tick(now) {
    live = plate.classList.contains('is-live') || !('IntersectionObserver' in window);
    if (live && !window.__aaStop) { frame((now - t0) / 1000); }
    requestAnimationFrame(tick);
  }
  frame(0); requestAnimationFrame(tick);
  window.aboutFrame = function (sec) { frame(sec); }; // test hook for still pictures
})();
