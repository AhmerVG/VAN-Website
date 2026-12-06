/* The living drawn field of the home page hero, 6 Dec 2026. Tahir approved the test page (concepts/hero-alive.html) on 6 Dec 2026,
   and approved the slide progression (concepts/soil-alive.html: life and prosperity grow from slide 1 to slide 3) on 6 Dec 2026.
   Tahir (6 Dec 2026): keep the drawn Punjab field, make it more real, and make it move like a film.
   Round 2 (his answers): the village and far edge, the sun, light and colour, the tractor and the living things.
   Loads after js/landing-story.js, which still owns the 3 tabs and the slide number (data-slide on #field).
   This file draws the field on a canvas, every frame:
   sky, sun, rays, clouds lit from below, a kite and a flock;
   life that moves on with the 3 slides: work begins; the crop is tended and a calf has come; the harvest is bagged and the family and children are in the field;
   the far edge, painted once with texture and then lit every frame: brick and plaster houses, a mosque, a brick kiln
   with smoke, poles with crows on the wire, sheesham, kikar, safeda and date palms that sway, washing on a roof;
   the middle: mustard, fodder, fallow soil, a watercourse, a tube well with running water, buffaloes, a farmer who walks;
   the front, which changes with the slide: ridged soil with a tractor at work, green wheat, ripe wheat.
   Light: the far edge goes dark against a low sun and takes light near it, shadows fall away from the sun,
   windows light up in the evening, a lens flare, a soft dark edge and film grain.
   The camera drifts (scale 1.00 to 1.06 over 20 seconds, and back) and the layers move by different amounts with the pointer.
   Calm mode (reduced motion): 1 still frame for each slide. No canvas: the old drawing stays.
   Test hooks: ?motion=1 forces full motion, ?slide=0, 1 or 2 opens a slide. */
(function () {
  'use strict';
  var S = window.VANSite || {}, field = document.getElementById('field'), cv = document.getElementById('scene');
  if (!field || !cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'); if (!ctx) return;
  var vc = document.createElement('canvas'), vg = vc.getContext('2d');
  var calm = !!S.calm, TAU = Math.PI * 2, CX = 720, CY = 472, HZ = 474, T0 = 17.4;
  var W = 1, H = 1, dpr = 1, sc = 1, ox = 0, oy = 0, phone = false, vx0 = 0, vx1 = 1440, zoom = 1, K = 1;
  var slide = parseInt(field.getAttribute('data-slide') || '0', 10) || 0, ph = slide, t = 0, tick = 0;
  var ptr = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, lastMove = -1e9, lastPx = 9, lastPy = 9;
  var TRY = 618, TRS = 1.9, TRV = 26, trX = 860, VLX = 408, VRX = 868, MQX = 296, KLX = 1290, TWX = 300, MTX = 1300, FC = 500;

  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mixHex(a, b, k) { var A = hex(a), B = hex(b); return 'rgb(' + Math.round(lerp(A[0], B[0], k)) + ',' + Math.round(lerp(A[1], B[1], k)) + ',' + Math.round(lerp(A[2], B[2], k)) + ')'; }
  function shade(h, d) { var A = hex(h); return 'rgb(' + clamp(A[0] + d, 0, 255) + ',' + clamp(A[1] + d, 0, 255) + ',' + clamp(A[2] + d, 0, 255) + ')'; }
  // Colours that change with the time of day: morning (slide 1), day (slide 2), evening (slide 3).
  var PAL = {
    skyTop: ['#F8F1E2', '#E4EDF0', '#F9E8D0'], skyMid: ['#F9E0AE', '#E6EEE2', '#F8C583'], skyLow: ['#F6C377', '#F3E3B4', '#EE8A43'],
    haze: ['#F7D79A', '#F0E6C2', '#F2A45C'], grade: ['#FFE8C6', '#FFFDF6', '#FFC38E'], far: ['#B5AC80', '#A6B48E', '#A07C56'],
    tint: ['#4A3424', '#5A5038', '#3A1E16'], wrap: ['#FFDD9A', '#FFF3D0', '#FFB058'], sunCore: ['#FFF6D8', '#FFFDF2', '#FFE6A8'], sunRim: ['#FFC25C', '#FFE9A8', '#F57E34']
  };
  Object.keys(PAL).forEach(function (k) { PAL[k] = PAL[k].map(hex); });
  function P(name, a) {
    var p = PAL[name], i = ph < 1 ? 0 : 1, k = clamp(ph - i, 0, 1), A = p[i], B = p[i + 1];
    var s = Math.round(lerp(A[0], B[0], k)) + ',' + Math.round(lerp(A[1], B[1], k)) + ',' + Math.round(lerp(A[2], B[2], k));
    return a == null ? 'rgb(' + s + ')' : 'rgba(' + s + ',' + (+a).toFixed(3) + ')';
  }
  function tri(a, b, c) { return ph < 1 ? lerp(a, b, ph) : lerp(b, c, ph - 1); }

  // A layer: depth p decides how far it moves with the pointer and with the slide (0 is the sky, 2 is next to the camera).
  function layer(p, g) {
    var s = dpr * sc * zoom, pan = -ph * 16 * p;
    (g || ctx).setTransform(s, 0, 0, s, dpr * (ox + sc * (CX - CX * zoom - ptr.x * p * 26 + pan)), dpr * (oy + sc * (CY - CY * zoom - ptr.y * p * 10)));
  }
  function farTf(g) { layer(0.3, g); if (phone) { g.translate(CX, HZ); g.scale(0.6, 0.6); g.translate(-FC, -HZ); } }
  function soft(r, g, b) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)'); gr.addColorStop(0.4, 'rgba(' + r + ',' + g + ',' + b + ',0.5)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
  }
  var SPR = { smoke: soft(128, 116, 104), dust: soft(204, 162, 112), mote: soft(255, 232, 180), cloud: soft(255, 255, 255), glow: soft(255, 196, 96) };
  var NOISE = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 160;
    var x = c.getContext('2d'), d = x.createImageData(160, 160), r = rng(99);
    for (var i = 0; i < d.data.length; i += 4) { var v = 128 + (r() - 0.5) * 170; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c;
  })(), grain = null, gox = 0, goy = 0;

  /* ---------- Wind: a steady breeze and 2 gusts that cross the field ---------- */
  var g1 = 0, g2 = 0;
  function wind(x, p) {
    var a = (x - g1) / 300, b = (x - g2) / 220;
    return 0.045 * Math.sin(t * 1.3 + p) + 0.05 * Math.sin(x * 0.006 - t * 1.1) + 0.2 * Math.exp(-a * a) * (0.85 + 0.15 * Math.sin(t * 5 + p)) + 0.12 * Math.exp(-b * b);
  }

  /* ---------- Paint once: houses, mosque, kiln, trees, clouds. Each becomes a small picture with texture. ---------- */
  function sprite(w, h, ax, ay, paint, k) {
    var kk = k || K, c = document.createElement('canvas'); c.width = Math.ceil(w * kk); c.height = Math.ceil(h * kk);
    var g = c.getContext('2d'); g.scale(kk, kk); g.translate(ax, ay); paint(g);
    return { c: c, w: w, h: h, ax: ax, ay: ay };
  }
  function put(g, s, x, y, shear, k) {
    g.save(); g.translate(x, y); if (k) g.scale(k, k); if (shear) g.transform(1, 0, shear, 1, 0, 0); g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); g.restore();
  }
  function E(g, x, y, rx, ry) { g.moveTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, TAU); }
  function bricks(g, r, x, y, w, h, base) {
    var i, n = Math.round(w * h / 8), yy;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = base; g.fillRect(x, y, w, h);
    for (i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(236,176,134,0.24)' : 'rgba(80,36,22,0.24)'; g.fillRect(x + r() * w, y + Math.floor(r() * h / 2.2) * 2.2 + 0.3, 2 + r() * 2.6, 1.6); }
    g.strokeStyle = 'rgba(66,32,20,0.3)'; g.lineWidth = 0.4; g.beginPath(); for (yy = y + 2.2; yy < y + h; yy += 2.2) { g.moveTo(x, yy); g.lineTo(x + w, yy); } g.stroke();
    var gr = g.createLinearGradient(0, y + h - 6, 0, y + h); gr.addColorStop(0, 'rgba(70,52,34,0)'); gr.addColorStop(1, 'rgba(70,52,34,0.3)'); g.fillStyle = gr; g.fillRect(x, y + h - 6, w, 6);
    g.restore();
  }
  function plaster(g, r, x, y, w, h, base) {
    var i, n = Math.round(w * h / 13), gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, shade(base, 8)); gr.addColorStop(1, shade(base, -16));
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    for (i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,246,222,0.16)' : 'rgba(96,70,44,0.13)'; g.fillRect(x + r() * w, y + r() * h, 1 + r() * 5, 0.8 + r() * 2.4); }
    for (i = 0; i < w / 6; i++) { g.fillStyle = 'rgba(88,64,42,0.1)'; g.fillRect(x + r() * w, y + 2, 0.8, 4 + r() * h * 0.5); }
    gr = g.createLinearGradient(0, y + h - 7, 0, y + h); gr.addColorStop(0, 'rgba(86,62,40,0)'); gr.addColorStop(1, 'rgba(86,62,40,0.32)'); g.fillStyle = gr; g.fillRect(x, y + h - 7, w, 7);
    g.restore();
  }
  var HWINS = null, HY = 0;
  function house(g, r, x, w, h, o) {
    var base = o.c || (o.brick ? '#AD6B4B' : '#D8C6A0'), k;
    if (o.brick) bricks(g, r, x, -h, w, h, base); else plaster(g, r, x, -h, w, h, base);
    g.fillStyle = 'rgba(52,34,20,0.2)'; g.fillRect(x, -h, w * 0.26, h);
    g.fillStyle = 'rgba(255,236,196,0.4)'; g.fillRect(x + w - 1.2, -h, 1.2, h);
    g.fillStyle = shade(base, 16); g.fillRect(x - 1, -h - 3, w + 2, 3.4);
    g.fillStyle = 'rgba(255,244,214,0.55)'; g.fillRect(x - 1, -h - 3, w + 2, 0.8);
    g.fillStyle = 'rgba(40,26,14,0.36)'; g.fillRect(x, -h + 0.4, w, 1);
    if (o.beams) { g.fillStyle = 'rgba(60,40,24,0.7)'; for (k = x + 4; k < x + w - 3; k += 5) g.fillRect(k, -h + 3, 1.6, 1.6); }
    if (o.door != null) {
      var dx = x + w * o.door, dw = Math.min(9, w * 0.2), dh = Math.min(17, h * 0.58);
      g.fillStyle = '#3B2A1C'; g.fillRect(dx - 1, -dh - 1, dw + 2, dh + 1);
      g.fillStyle = o.dc || '#3F7A78'; g.fillRect(dx, -dh, dw, dh);
      g.fillStyle = 'rgba(20,14,8,0.45)'; g.fillRect(dx + dw / 2 - 0.3, -dh, 0.6, dh); g.fillRect(dx, -dh, dw, 1.2);
      g.fillStyle = '#B9A888'; g.fillRect(dx - 2, -1.2, dw + 4, 1.2);
    }
    (o.win || []).forEach(function (wv) {
      var wx = x + w * wv[0], wy = -h * wv[1];
      g.fillStyle = '#3B2A1C'; g.fillRect(wx - 0.8, wy - 0.8, 7.6, 8.6); g.fillStyle = '#272B2E'; g.fillRect(wx, wy, 6, 7);
      g.fillStyle = 'rgba(190,200,190,0.5)'; g.fillRect(wx + 1.7, wy, 0.6, 7); g.fillRect(wx + 3.7, wy, 0.6, 7);
      g.fillStyle = 'rgba(40,26,14,0.3)'; g.fillRect(wx - 0.8, wy + 7.8, 7.6, 1.2);
      if (HWINS) HWINS.push([wx + 3, wy + 3.5 + HY, 1]);
    });
    if (o.tank != null) {
      var tx = x + w * o.tank;
      g.fillStyle = '#5A4A3A'; g.fillRect(tx - 5, -h - 6.4, 1, 3.6); g.fillRect(tx + 4, -h - 6.4, 1, 3.6);
      g.fillStyle = o.tc || '#1F2A33'; g.fillRect(tx - 5.5, -h - 15.4, 11, 9.4);
      g.fillStyle = 'rgba(170,200,220,0.45)'; g.fillRect(tx + 2.6, -h - 15.4, 1.6, 9.4);
      g.fillStyle = '#12181E'; g.fillRect(tx - 6, -h - 16.4, 12, 1.6);
    }
    if (o.stairs) {
      g.fillStyle = shade(base, -30); g.beginPath(); g.moveTo(x + w, 0); g.lineTo(x + w + h * 0.6, 0); g.lineTo(x + w, -h * 0.9); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,26,14,0.42)'; g.lineWidth = 0.5; g.beginPath(); for (k = 1; k < 9; k++) { var sy = -h * 0.9 * k / 9; g.moveTo(x + w, sy); g.lineTo(x + w + h * 0.6 * (1 - k / 9), sy); } g.stroke();
    }
    if (o.up) { g.save(); g.translate(0, -h - 1); HY -= h + 1; house(g, r, x + w * o.up[0], w * o.up[1], o.up[2], o.up[3]); HY += h + 1; g.restore(); }
  }
  function wall(g, r, x, w, h) {
    plaster(g, r, x, -h, w, h, '#C2A77C');
    g.fillStyle = '#D6BE94'; g.fillRect(x - 0.5, -h - 1.2, w + 1, 1.6); g.fillStyle = 'rgba(40,26,14,0.3)'; g.fillRect(x, -h + 0.4, w, 0.7);
  }
  function haystack(g, r, x, rad) {
    var i, gr = g.createLinearGradient(x - rad, 0, x + rad, 0); gr.addColorStop(0, '#A08046'); gr.addColorStop(0.6, '#D6BA78'); gr.addColorStop(1, '#EAD296');
    g.save(); g.beginPath(); g.moveTo(x - rad, 0); g.bezierCurveTo(x - rad, -rad * 1.55, x + rad, -rad * 1.55, x + rad, 0); g.closePath(); g.clip();
    g.fillStyle = gr; g.fillRect(x - rad, -rad * 1.6, rad * 2, rad * 1.6);
    g.lineWidth = 0.5; for (i = 0; i < 70; i++) { var sx = x - rad + r() * rad * 2, sy = -r() * rad * 1.3; g.strokeStyle = r() < 0.5 ? 'rgba(110,84,40,0.35)' : 'rgba(255,236,170,0.4)'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (r() - 0.5) * 3, sy + 2 + r() * 3); g.stroke(); }
    g.restore();
  }
  function charpai(g, x, w) {
    g.fillStyle = '#5A4230'; g.fillRect(x, -7, 1.2, 7); g.fillRect(x + w - 1.2, -7, 1.2, 7);
    g.fillStyle = '#7A5A3C'; g.fillRect(x - 1, -7.8, w + 2, 1.6); g.fillStyle = '#DCCCA4'; g.fillRect(x, -8.5, w, 0.9);
  }
  function paintVillage(which) {
    var r = rng(which ? 811 : 433), wins = [], s;
    HWINS = wins; HY = 0;
    s = sprite(which ? 262 : 300, 98, 6, 90, function (g) {
      if (!which) {
        house(g, r, 14, 62, 46, { brick: 1, win: [[0.2, 0.72], [0.62, 0.72]], tank: 0.78, beams: 1, up: [0.04, 0.52, 21, { c: '#D9C7A2', win: [[0.4, 0.76]], beams: 1 }] });
        house(g, r, 80, 54, 36, { c: '#D8C49C', win: [[0.3, 0.72]], beams: 1 });
        house(g, r, 138, 72, 52, { c: '#E3D5B4', win: [[0.14, 0.82], [0.44, 0.82], [0.74, 0.82], [0.3, 0.42]], tank: 0.3, tc: '#274A6B', stairs: 1 });
        house(g, r, 238, 42, 32, { brick: 1, c: '#A36245', win: [[0.5, 0.72]] });
        wall(g, r, 0, 44, 12);
        house(g, r, 40, 46, 26, { c: '#CDB88E', door: 0.5, dc: '#3F7A78', win: [[0.12, 0.7]], beams: 1 });
        haystack(g, r, 108, 15);
        wall(g, r, 124, 54, 11); charpai(g, 134, 24);
        house(g, r, 178, 52, 28, { brick: 1, door: 0.3, dc: '#4A6FA0', win: [[0.68, 0.7]] });
        wall(g, r, 230, 56, 10);
      } else {
        house(g, r, 6, 58, 44, { c: '#DCCBA6', win: [[0.2, 0.76], [0.6, 0.76]], tank: 0.5, beams: 1 });
        house(g, r, 70, 50, 34, { brick: 1, c: '#B06E4E', win: [[0.3, 0.74]], up: [0.3, 0.66, 20, { brick: 1, c: '#A9684A', win: [[0.36, 0.78]] }] });
        house(g, r, 126, 68, 38, { c: '#E0D0AC', win: [[0.2, 0.76], [0.66, 0.76]], beams: 1, stairs: 1 });
        house(g, r, 214, 38, 30, { c: '#CDB88E', win: [[0.4, 0.74]], tank: 0.5, tc: '#274A6B' });
        house(g, r, 26, 44, 26, { brick: 1, door: 0.56, dc: '#5B8A56', win: [[0.14, 0.7]] });
        wall(g, r, 70, 46, 12); haystack(g, r, 132, 13);
        house(g, r, 150, 44, 24, { c: '#D6C39A', door: 0.4, dc: '#4A6FA0', beams: 1 });
        wall(g, r, 194, 60, 10); charpai(g, 204, 22);
      }
      var gr = g.createLinearGradient(0, -1.4, 0, 3); gr.addColorStop(0, 'rgba(50,34,18,0.4)'); gr.addColorStop(1, 'rgba(50,34,18,0)'); g.fillStyle = gr; g.fillRect(-4, -1.4, which ? 258 : 296, 4.4);
    });
    HWINS = null; s.wins = wins; return s;
  }
  function arch(g, cx, hw, h) { g.beginPath(); g.moveTo(cx - hw, 0); g.lineTo(cx - hw, -h + hw); g.quadraticCurveTo(cx - hw, -h - 1, cx, -h - hw * 0.55); g.quadraticCurveTo(cx + hw, -h - 1, cx + hw, -h + hw); g.lineTo(cx + hw, 0); g.closePath(); g.fill(); }
  function paintMosque() {
    var r = rng(77);
    return sprite(156, 124, 78, 118, function (g) {
      var i, gr;
      [-64, 64].forEach(function (mx) {
        gr = g.createLinearGradient(mx - 4.6, 0, mx + 4.6, 0); gr.addColorStop(0, '#B7AD92'); gr.addColorStop(0.55, '#EFE8D2'); gr.addColorStop(1, '#FFF9E8');
        g.fillStyle = gr; g.beginPath(); g.moveTo(mx - 4.6, 0); g.lineTo(mx - 3.4, -92); g.lineTo(mx + 3.4, -92); g.lineTo(mx + 4.6, 0); g.fill();
        g.fillStyle = '#DAD1B6'; g.fillRect(mx - 6, -62, 12, 2.6); g.fillRect(mx - 5.4, -84, 10.8, 2.4);
        g.fillStyle = 'rgba(60,44,24,0.3)'; g.fillRect(mx - 6, -59.4, 12, 1); g.fillRect(mx - 5.4, -81.6, 10.8, 1);
        g.fillStyle = '#3F7F64'; g.fillRect(mx - 4, -40, 8, 1.6); g.fillRect(mx - 3.7, -72, 7.4, 1.4);
        gr = g.createRadialGradient(mx + 1.6, -99, 0.5, mx, -96, 7); gr.addColorStop(0, '#B5DBBE'); gr.addColorStop(0.5, '#5E9E7E'); gr.addColorStop(1, '#2C5E48');
        g.fillStyle = gr; g.beginPath(); g.moveTo(mx - 4.4, -92); g.bezierCurveTo(mx - 6.4, -99, mx - 1.4, -102, mx, -105); g.bezierCurveTo(mx + 1.4, -102, mx + 6.4, -99, mx + 4.4, -92); g.closePath(); g.fill();
        g.strokeStyle = '#B08C3A'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(mx, -105); g.lineTo(mx, -111); g.stroke();
      });
      g.fillStyle = '#8C8C84'; g.beginPath(); g.moveTo(67.4, -68); g.lineTo(72.4, -70.4); g.lineTo(72.4, -65.6); g.closePath(); g.fill();
      plaster(g, r, -54, -44, 108, 44, '#EFE8D4');
      g.fillStyle = 'rgba(52,40,24,0.16)'; g.fillRect(-54, -44, 24, 44);
      g.fillStyle = '#F6F0DE'; g.fillRect(-56, -48, 112, 4.4); for (i = -54; i < 54; i += 6) g.fillRect(i, -50.4, 3.4, 2.6);
      g.fillStyle = '#3F7F64'; g.fillRect(-54, -43.6, 108, 1.8);
      [[-32, 8, 24], [0, 10, 30], [32, 8, 24]].forEach(function (a) { g.fillStyle = '#3F7F64'; arch(g, a[0], a[1] + 1.4, a[2] + 1.8); g.fillStyle = '#43382C'; arch(g, a[0], a[1], a[2]); });
      [-36, 36].forEach(function (dx) { gr = g.createRadialGradient(dx + 2.6, -56, 0.6, dx, -52, 9); gr.addColorStop(0, '#B5DBBE'); gr.addColorStop(0.5, '#5E9E7E'); gr.addColorStop(1, '#2C5E48'); g.fillStyle = gr; g.beginPath(); g.arc(dx, -50, 8, Math.PI, 0); g.fill(); });
      g.fillStyle = '#E6DEC6'; g.fillRect(-21, -55, 42, 7); g.fillStyle = 'rgba(60,44,24,0.25)'; g.fillRect(-21, -49, 42, 1);
      gr = g.createRadialGradient(9, -75, 2, 0, -65, 31); gr.addColorStop(0, '#BCE0C4'); gr.addColorStop(0.36, '#5E9E7E'); gr.addColorStop(1, '#2A5A46');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-20, -55); g.bezierCurveTo(-29, -71, -10, -83, 0, -89); g.bezierCurveTo(10, -83, 29, -71, 20, -55); g.closePath(); g.fill();
      g.strokeStyle = '#B08C3A'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -89); g.lineTo(0, -98); g.stroke(); g.beginPath(); g.arc(0, -101, 3, 0.9, TAU - 0.6); g.stroke();
      g.fillStyle = '#CFC6A8'; g.fillRect(-62, -3, 124, 3); g.fillStyle = 'rgba(50,34,18,0.3)'; g.fillRect(-62, -0.6, 124, 1.4);
    });
  }
  function paintKiln() {
    var r = rng(55);
    return sprite(264, 154, 132, 148, function (g) {
      var i, gr, yy;
      g.save(); g.beginPath(); g.moveTo(-126, 0); g.lineTo(-104, -20); g.lineTo(96, -20); g.lineTo(126, 0); g.closePath(); g.clip();
      bricks(g, r, -126, -20, 252, 20, '#A4654A');
      gr = g.createLinearGradient(-126, 0, 126, 0); gr.addColorStop(0, 'rgba(40,20,10,0.32)'); gr.addColorStop(0.6, 'rgba(40,20,10,0)'); gr.addColorStop(1, 'rgba(255,214,160,0.16)'); g.fillStyle = gr; g.fillRect(-126, -20, 252, 20);
      g.restore();
      for (i = 0; i < 10; i++) { var bx = -100 + i * 20 + r() * 6, bh = 5 + r() * 7, bw = 12 + r() * 5; if (bx > -20 && bx < 26) continue; bricks(g, r, bx, -20 - bh, bw, bh, r() < 0.5 ? '#B97858' : '#9A5A40'); }
      g.save(); g.beginPath(); g.moveTo(-3, -18); g.lineTo(4, -138); g.lineTo(16, -138); g.lineTo(23, -18); g.closePath(); g.clip();
      gr = g.createLinearGradient(-3, 0, 23, 0); gr.addColorStop(0, '#6A3C2C'); gr.addColorStop(0.55, '#A2644A'); gr.addColorStop(1, '#D49A76');
      g.fillStyle = gr; g.fillRect(-4, -139, 28, 122);
      g.strokeStyle = 'rgba(60,28,18,0.28)'; g.lineWidth = 0.4; g.beginPath(); for (yy = -136; yy < -18; yy += 2.4) { g.moveTo(-4, yy); g.lineTo(24, yy); } g.stroke();
      g.fillStyle = 'rgba(50,24,16,0.35)'; [-114, -86, -54].forEach(function (y) { g.fillRect(-4, y, 28, 2); });
      gr = g.createLinearGradient(0, -139, 0, -112); gr.addColorStop(0, 'rgba(24,16,14,0.78)'); gr.addColorStop(1, 'rgba(24,16,14,0)'); g.fillStyle = gr; g.fillRect(-4, -139, 28, 28);
      g.restore();
      g.fillStyle = '#4A2C22'; g.fillRect(2.6, -140.4, 14.8, 3);
      g.fillStyle = '#2A2422'; g.beginPath(); g.moveTo(40, 0); g.quadraticCurveTo(52, -12, 66, 0); g.fill();
    });
  }
  function paintWell() {
    var r = rng(21);
    return sprite(72, 58, 6, 50, function (g) {
      bricks(g, r, 0, -40, 56, 40, '#A9643F');
      g.fillStyle = 'rgba(46,26,14,0.26)'; g.fillRect(0, -40, 15, 40); g.fillStyle = 'rgba(255,226,186,0.4)'; g.fillRect(54.8, -40, 1.2, 40);
      g.fillStyle = '#9A8C78'; g.fillRect(-3, -44.4, 62, 4.6); g.fillStyle = 'rgba(255,244,220,0.5)'; g.fillRect(-3, -44.4, 62, 0.9); g.fillStyle = 'rgba(40,24,12,0.4)'; g.fillRect(0, -39.8, 56, 1.2);
      g.fillStyle = '#2E2018'; g.fillRect(29, -24, 13, 24); g.fillStyle = '#35584A'; g.fillRect(30, -23, 11, 23); g.fillStyle = 'rgba(16,12,8,0.45)'; g.fillRect(35.2, -23, 0.6, 23);
      g.fillStyle = '#2B2622'; g.fillRect(8, -31, 8, 6); g.fillStyle = '#B9B4A6'; g.fillRect(45, -30, 6, 8);
    });
  }
  function paintTree(kind, seed, k) {
    var r = rng(seed), C, cols, w, h, ax, ay, dab;
    function pass(g, col, n, size, kk, ox, oy, a) {
      g.fillStyle = col; g.globalAlpha = a || 1; g.beginPath();
      for (var c = 0; c < C.length; c++) for (var i = 0; i < n; i++) { var an = r() * TAU, d = Math.sqrt(r()), q = C[c]; E(g, q[0] + q[2] * ox + Math.cos(an) * d * q[2] * kk, q[1] + q[3] * oy + Math.sin(an) * d * q[3] * kk, size * (0.6 + r() * 0.8), size * (0.45 + r() * 0.6)); }
      g.fill(); g.globalAlpha = 1;
    }
    if (kind === 'palm') {
      return sprite(150, 200, 75, 194, function (g) {
        var i, j, gr = g.createLinearGradient(-5, 0, 6, 0); gr.addColorStop(0, '#4E3A28'); gr.addColorStop(1, '#8A6C4A');
        g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-7, -70, 4, -134); g.stroke();
        g.strokeStyle = 'rgba(40,26,14,0.4)'; g.lineWidth = 0.7; g.beginPath(); for (i = 0; i < 30; i++) { var u = i / 30, px = -3 * (1 - u) * (1 - u) - 14 * u * (1 - u) + 4 * u * u, py = -140 * u * (1 - u) - 134 * u * u; g.moveTo(px - 3.2, py); g.lineTo(px + 3.2, py - 1.2); } g.stroke();
        g.fillStyle = '#9A5A2A'; g.beginPath(); E(g, 0, -128, 5, 6); E(g, 9, -127, 4, 6); g.fill();
        for (var ps = 0; ps < 2; ps++) {
          g.strokeStyle = ps ? '#7C9A56' : '#2E4A30'; g.lineWidth = ps ? 0.8 : 1.1; g.beginPath();
          for (i = ps; i < 15; i += ps ? 2 : 1) {
            var a = Math.PI * (1.12 - i * 1.24 / 14) * -1 + Math.PI * 0, ang = -Math.PI * 1.1 + i * (Math.PI * 1.2 / 14), L = 50 + r() * 14, ex = Math.cos(ang) * L, ey = Math.sin(ang) * L * 0.8 + 16 + Math.abs(Math.cos(ang)) * 14, cx = Math.cos(ang) * L * 0.5, cy = Math.sin(ang) * L * 0.7 - 16;
            g.moveTo(4, -134); g.quadraticCurveTo(4 + cx, -134 + cy, 4 + ex, -134 + ey - ps * 2);
            for (j = 2; j < 13; j++) {
              var v = j / 13, bx = 4 + 2 * v * (1 - v) * cx + v * v * ex, by = -134 + 2 * v * (1 - v) * cy + v * v * (ey - ps * 2), tx = 2 * (1 - v) * cx + 2 * v * (ex - cx), ty = 2 * (1 - v) * cy + 2 * v * (ey - cy), tl = Math.sqrt(tx * tx + ty * ty) || 1, len = 9 * (1 - v * 0.5);
              tx /= tl; ty /= tl;
              g.moveTo(bx, by); g.lineTo(bx + (tx * 0.5 - ty) * len, by + (ty * 0.5 + tx) * len + 2);
              g.moveTo(bx, by); g.lineTo(bx + (tx * 0.5 + ty) * len, by + (ty * 0.5 - tx) * len + 2);
            }
          }
          g.stroke();
        }
      }, k);
    }
    if (kind === 'kikar') { w = 236; h = 134; ax = 118; ay = 128; dab = 4.4; cols = ['#2B402C', '#47633E', '#6B874C', '#A4B26A'];
      C = [[-52, -92, 40, 10], [-4, -100, 46, 11], [44, -94, 42, 10], [78, -84, 26, 8], [-84, -84, 22, 7], [10, -110, 30, 7]]; }
    else if (kind === 'safeda') { w = 84; h = 214; ax = 42; ay = 208; dab = 4.6; cols = ['#30493A', '#4A6C4E', '#729068', '#AABD92']; C = [];
      for (var i = 0; i < 14; i++) C.push([(r() - 0.5) * 13, -56 - i * 10.4, 9.5 + r() * 6 - i * 0.3, 8 + r() * 5]); }
    else { w = 196; h = 204; ax = 98; ay = 198; dab = 6.4; cols = ['#243A28', '#3B5C34', '#5D7F3E', '#96AB58'];
      C = [[-38, -104, 30, 24], [-8, -128, 34, 26], [30, -112, 32, 25], [52, -92, 24, 20], [-58, -86, 22, 18], [2, -96, 36, 24], [-26, -146, 24, 18], [22, -148, 24, 18]];
      C.forEach(function (q) { q[0] += (r() - 0.5) * 10; q[1] += (r() - 0.5) * 8; }); }
    return sprite(w, h, ax, ay, function (g) {
      var gr = g.createLinearGradient(-6, 0, 7, 0), i; gr.addColorStop(0, '#3A2A1C'); gr.addColorStop(1, kind === 'safeda' ? '#C9BFA8' : '#7A5C40');
      g.strokeStyle = gr; g.fillStyle = gr; g.lineCap = 'round';
      if (kind === 'kikar') { g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(7, -40, -8, -66); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-8, -66); g.lineTo(-52, -88); g.moveTo(-8, -66); g.lineTo(30, -92); g.moveTo(2, -52); g.quadraticCurveTo(40, -62, 66, -82); g.stroke(); }
      else if (kind === 'safeda') { g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(1, -160); g.stroke(); }
      else { g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-4, -30, -4, -80); g.lineTo(4, -80); g.quadraticCurveTo(4, -30, 9, 0); g.closePath(); g.fill();
        g.lineWidth = 3.4; g.beginPath(); for (i = 0; i < 5; i++) { g.moveTo(0, -70); g.quadraticCurveTo(C[i][0] * 0.4, -86, C[i][0] * 0.8, C[i][1] + 8); } g.stroke(); }
      pass(g, cols[0], kind === 'round' ? 34 : kind === 'safeda' ? 15 : 26, dab * 1.1, 1, 0, 0);
      pass(g, cols[1], kind === 'round' ? 30 : kind === 'safeda' ? 13 : 22, dab, 0.85, 0.1, -0.12);
      pass(g, cols[2], kind === 'safeda' ? 9 : 18, dab * 0.8, 0.62, 0.22, -0.26);
      pass(g, cols[3], kind === 'safeda' ? 4 : 8, dab * 0.56, 0.42, 0.3, -0.36, 0.85);
    }, k);
  }
  function paintCloud(seed) {
    var r = rng(seed), w = 280 + r() * 220, h = 96, blobs = [], i;
    for (i = 0; i < 28; i++) { var u = r(), env = Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2))); blobs.push([(u - 0.5) * w * 0.74, -r() * 24 * env, 14 + r() * 28 * env]); }
    function lay(col, dy, k, a) {
      return sprite(w, h, w / 2, h - 30, function (g) {
        for (var j = 0; j < blobs.length; j++) { var b = blobs[j], rr = b[2] * k, gr = g.createRadialGradient(b[0], b[1] + dy, 0, b[0], b[1] + dy, rr); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(b[0] - rr, b[1] + dy - rr, rr * 2, rr * 2); }
      }, 1);
    }
    return { w: w, body: lay('255,253,244', 0, 1, 0.5), shade: lay('134,122,136', -7, 0.8, 0.36), warm: lay('255,146,74', 7, 0.72, 0.42) };
  }

  /* ---------- Things that are worked out once ---------- */
  var D = {};
  function at(x, y) { return 720 + (x - 720) * (y - 520) / 310; }   // rows that run to 1 point on the far edge
  function strips(n, top) { var a = []; for (var i = 0; i < n; i++) { var x0 = -1700 + (i / n) * 4840, x1 = x0 + 4840 / n * 0.5; a.push([at(x0, top), at(x1, top), x1, x0]); } return a; }
  function makeWheat(seed) {
    var r = rng(seed), bands = [], base = phone ? [70, 64, 58, 50, 44, 38, 32] : [300, 270, 240, 205, 170, 140, 112];
    var x0 = vx0 - 110, x1 = vx1 + 110, dens = phone ? 1 : (x1 - x0) / 1660;
    for (var k = 0; k < 7; k++) {
      var u = k / 6, yb = lerp(566, 846, Math.pow(u, 1.45)), h = lerp(9, 220, Math.pow(u, 1.7)), n = Math.round(base[k] * dens), cols = [[], [], [], []];
      for (var i = 0; i < n; i++) {
        var bh = h * (0.7 + 0.6 * r());
        cols[Math.floor(r() * 4)].push({ x: lerp(x0, x1, r()), y: yb + (r() - 0.5) * h * 0.3, h: bh, lean: (r() - 0.5) * bh * 0.42, ear: r() < 0.6, lf: r() < 0.5 ? -1 : 1, p: r() * TAU, tx: 0, ty: 0 });
      }
      bands.push({ k: k, u: u, cols: cols, lw: lerp(0.9, 4.4, u), earW: lerp(1.7, 9.5, u), earL: lerp(3.2, 38, u), p: lerp(0.62, 1.35, u) });
    }
    return bands;
  }
  function blurStalk(stem, ear, bend, droop) {
    var c = document.createElement('canvas'); c.width = 300; c.height = 600;
    var x = c.getContext('2d'); x.shadowColor = stem; x.shadowBlur = 16; x.shadowOffsetX = 1000; x.lineCap = 'round';
    x.strokeStyle = stem; x.lineWidth = 15; x.beginPath(); x.moveTo(-850, 600); x.quadraticCurveTo(-850 + bend * 0.3, 330, -850 + bend, 150); x.stroke();
    x.lineWidth = 12; x.beginPath(); x.moveTo(-850 + bend * 0.2, 400); x.quadraticCurveTo(-850 - 60, 300, -850 - 100, 330); x.stroke();
    x.shadowColor = ear; x.strokeStyle = ear; x.lineWidth = 34; x.beginPath(); x.moveTo(-850 + bend, 150);
    if (droop) x.quadraticCurveTo(-850 + bend * 1.6, 60, -850 + bend * 2.4 + 20, 130); else x.lineTo(-850 + bend * 1.25, 46);
    x.stroke(); return c;
  }
  function build() {
    var r = rng(20261206), i, x, u, y;
    K = clamp(dpr * sc * 1.06 * (phone ? 0.62 : 1), 1, 3);
    TRS = phone ? 1.12 : 1.9; TRY = phone ? 606 : 618; TWX = phone ? 566 : 300; MTX = phone ? 842 : 1424;
    D.treeA = []; for (i = 0; i < 64; i++) D.treeA.push([-460 + i * 38 + r() * 24, 462 + r() * 4, 14 + r() * 18, 7 + r() * 9]);
    D.treeB = []; for (i = 0; i < 80; i++) D.treeB.push([-440 + i * 30 + r() * 20, 467 + r() * 3, 9 + r() * 12, 5 + r() * 7]);
    D.spikes = []; for (i = 0; i < 26; i++) D.spikes.push([-440 + r() * 2400, 456 + r() * 4, 2.4 + r() * 2, 12 + r() * 12]);
    D.mustard = [[], [], []]; for (i = 0; i < 1100; i++) { x = -400 + r() * 2240; u = (x + 400) / 2240; y = lerp(474 - 6 * u, 510 - 12 * u, r()); D.mustard[i % 5 === 0 ? 1 : i % 7 === 0 ? 2 : 0].push([x, y, (1.2 + r() * 1.4) * (0.6 + (y - 468) / 40)]); }
    D.green = [[], []]; for (i = 0; i < 620; i++) { x = -400 + r() * 2240; u = (x + 400) / 2240; y = lerp(510 - 12 * u, 546 - 18 * u, r()); D.green[i % 2].push([x, y, 3 + r() * 5]); }
    D.fallow = []; for (i = 0; i < 420; i++) { x = -400 + r() * 2240; u = (x + 400) / 2240; D.fallow.push([x, lerp(546 - 18 * u, 566 - 6 * u, r()), 1.5 + r() * 2.5]); }
    D.clods = [[], []]; for (i = 0; i < 900; i++) { y = 566 + Math.pow(r(), 0.7) * 270; u = (y - 520) / 310; D.clods[i % 2].push([-300 + r() * 2040, y, (1.2 + r() * 3.4) * u, (0.8 + r() * 1.4) * u]); }
    D.furrow = strips(26, 562); D.rows = strips(34, 558);
    D.flock = []; for (i = 0; i < 7; i++) D.flock.push([i * 21 + r() * 10 - (i % 2) * 6, (i % 2 ? 1 : -1) * i * 5 + r() * 6, r() * TAU, 0.8 + r() * 0.5]);
    D.mist = []; for (i = 0; i < 9; i++) D.mist.push({ x: -300 + r() * 2000, y: 480 + r() * 40, w: 180 + r() * 240, h: 9 + r() * 10, v: 4 + r() * 6, a: 0.4 + r() * 0.6 });
    D.wheatG = makeWheat(77); D.wheatY = makeWheat(91);
    var GB = ['#2F6B3E', '#3F7F4E', '#5C9450', '#77A85C'], YB = ['#B98A2E', '#C99A3B', '#D9B45A', '#A87A24'];
    D.colG = []; D.colY = []; D.earG = []; D.earY = [];
    for (i = 0; i < 7; i++) { var hz = (1 - i / 6) * 0.42;
      D.colG.push(GB.map(function (c) { return mixHex(c, '#A3C27E', hz); })); D.colY.push(YB.map(function (c) { return mixHex(c, '#E8CE8A', hz); }));
      D.earG.push(mixHex('#8DB866', '#B4CF8C', hz)); D.earY.push(mixHex('#E9CC7C', '#F0DBA0', hz)); }
    D.blurG = [blurStalk('#3F7F4E', '#7FAE5E', 40, false), blurStalk('#2F6B3E', '#8DB866', -30, false)];
    D.blurY = [blurStalk('#B98A2E', '#E3C06A', 40, true), blurStalk('#A87A24', '#E9CC7C', -34, true)];
    D.near = [[-0.012, 1.15, 0, -0.1], [0.075, 0.86, 1, 0.06], [0.925, 0.9, 0, -0.05], [1.012, 1.2, 1, 0.1]];
    var m = rng(4711), n = phone ? 34 : 84; D.motes = [];
    for (i = 0; i < n; i++) { var big = m() < 0.12, z = 0.3 + m() * 0.7; D.motes.push({ x: m() * 1.2 - 0.1, y: 0.3 + m() * 0.55, z: z, r: big ? 9 + m() * 15 : (0.9 + m() * 2.1) * z, a: big ? 0.05 + m() * 0.05 : 0.25 + m() * 0.45, ph: m() * TAU, tw: 0.4 + m() * 1.3, vx: (0.004 + m() * 0.012) * z, vy: -0.001 - m() * 0.004 }); }
    // The painted pictures
    D.spr = { vL: paintVillage(0), vR: paintVillage(1), mosque: paintMosque(), kiln: paintKiln(), well: paintWell(),
      t1: paintTree('round', 11), t2: paintTree('round', 23), t3: paintTree('round', 37), kikar: paintTree('kikar', 5), s1: paintTree('safeda', 9), s2: paintTree('safeda', 14),
      p1: paintTree('palm', 3), p2: paintTree('palm', 8), mid: paintTree('round', 61, Math.min(3, K * 1.5)) };
    D.items = [
      { s: 't2', x: -170, k: 0.62, sw: 1, r: 40 }, { s: 's1', x: -60, k: 0.52, sw: 1.2, r: 10 }, { s: 't1', x: 70, k: 0.66, sw: 1, r: 44 }, { s: 'p1', x: 158, k: 0.56, sw: 0.7, r: 12 }, { s: 'p2', x: 194, k: 0.46, sw: 0.7, r: 10 },
      { s: 'mosque', x: MQX, k: 1, r: 60 }, { s: 's2', x: 520, k: 0.56, sw: 1.2, r: 10 }, { s: 't3', x: 668, k: 0.5, sw: 1, r: 30 }, { s: 'vL', x: VLX, k: 1, r: 0 }, { s: 't3', x: 388, k: 0.42, sw: 1, r: 26 },
      { s: 'kikar', x: 800, k: 0.8, sw: 0.8, r: 46 }, { s: 't1', x: 968, k: 0.52, sw: 1, r: 32 }, { s: 's1', x: 1082, k: 0.56, sw: 1.2, r: 10 }, { s: 's2', x: 1100, k: 0.48, sw: 1.2, r: 9 }, { s: 'vR', x: VRX, k: 1, r: 0 },
      { s: 'kiln', x: KLX, k: 1, r: 110 }, { s: 't2', x: 1212, k: 0.6, sw: 1, r: 40 }, { s: 's1', x: 1540, k: 0.56, sw: 1.2, r: 10 }, { s: 's2', x: 1562, k: 0.48, sw: 1.2, r: 9 }, { s: 't3', x: 1640, k: 0.66, sw: 1, r: 44 }, { s: 'p1', x: 1730, k: 0.56, sw: 0.7, r: 12 }
    ];
    D.items.forEach(function (q, j) { q.p = j * 1.37; });
    D.wins = D.spr.vL.wins.map(function (q) { return [VLX + q[0], HZ + q[1], 1]; }).concat(D.spr.vR.wins.map(function (q) { return [VRX + q[0], HZ + q[1], 1]; }), [[MQX - 32, HZ - 10, 2.2], [MQX, HZ - 13, 2.6], [MQX + 32, HZ - 10, 2.2]]);
    D.wins.forEach(function (q, j) { q[3] = (j * 7919) % 5 !== 0 ? 1 : 0; q[4] = j * 2.3; });
    D.poles = []; for (i = 0; i < 11; i++) D.poles.push(-200 + i * 195);
    if (!D.clouds) { D.clouds = []; for (i = 0; i < 6; i++) { var c = paintCloud(300 + i * 17); c.x = -300 + r() * 2000; c.y = 350 + r() * 76; c.v = 2.4 + r() * 4; c.a = 0.45 + r() * 0.5; c.f = 0.36 + r() * 0.3; D.clouds.push(c); } }
  }

  /* ---------- Things that live: smoke, dust, the tractor, animals, people, birds ---------- */
  var smoke = [], chul = [], dust = [], puff = [], acc = { s: 0, c: 0, d: 0, p: 0 };
  function step(dt) {
    g1 = -500 + ((t * 0.142) % 1) * 2500; g2 = -400 + (((t + 4) * 0.091) % 1) * 2400;
    var span = (vx1 - vx0) + 560, tv = (t - T0) * TRV + span * 0.5; trX = vx0 - 280 + (((tv % span) + span) % span);
    acc.s += dt; if (acc.s > 0.26) { acc.s = 0; smoke.push({ x: KLX + 10, y: HZ - 142, vx: 5 + Math.random() * 5, vy: -9 - Math.random() * 3, r: 5, l: 0 }); }
    acc.c += dt; if (acc.c > 0.5) { acc.c = 0; chul.push({ x: VLX + 62, y: HZ - 30, vx: 2 + Math.random() * 3, vy: -5 - Math.random() * 2, r: 2.4, l: 0 }); }
    acc.d += dt; if (acc.d > 0.07) { acc.d = 0; dust.push({ x: trX - (64 + Math.random() * 22) * TRS, y: TRY - 4 + Math.random() * 6, vx: -8 - Math.random() * 12, vy: -6 - Math.random() * 10, r: (6 + Math.random() * 6) * TRS * 0.7, l: 0 }); }
    acc.p += dt; if (acc.p > 0.42) { acc.p = 0; puff.push({ x: trX + 41.7 * TRS, y: TRY - 80 * TRS, vx: -5, vy: -14, r: 3 * TRS * 0.7, l: 0 }); }
    var i, q;
    for (i = smoke.length - 1; i >= 0; i--) { q = smoke[i]; q.l += dt / 11; q.x += (q.vx + q.l * 16) * dt; q.y += q.vy * (1 - q.l * 0.55) * dt; q.r += 3.4 * dt; if (q.l >= 1) smoke.splice(i, 1); }
    for (i = chul.length - 1; i >= 0; i--) { q = chul[i]; q.l += dt / 8; q.x += (q.vx + q.l * 6) * dt; q.y += q.vy * (1 - q.l * 0.4) * dt; q.r += 1.5 * dt; if (q.l >= 1) chul.splice(i, 1); }
    for (i = dust.length - 1; i >= 0; i--) { q = dust[i]; q.l += dt / 5; q.x += q.vx * dt; q.y += q.vy * (1 - q.l) * dt; q.r += 11 * dt; if (q.l >= 1) dust.splice(i, 1); }
    for (i = puff.length - 1; i >= 0; i--) { q = puff[i]; q.l += dt / 2.2; q.x += q.vx * dt; q.y += q.vy * dt; q.r += 6 * dt; if (q.l >= 1) puff.splice(i, 1); }
    for (i = 0; i < D.clouds.length; i++) { q = D.clouds[i]; q.x += q.v * dt; if (q.x - q.w > 1900) q.x = -460 - q.w; }
    for (i = 0; i < D.mist.length; i++) { q = D.mist[i]; q.x += q.v * dt; if (q.x - q.w > 1900) q.x = -460 - q.w; }
    for (i = 0; i < D.motes.length; i++) { q = D.motes[i]; q.x += (q.vx + Math.sin(t * 0.21 + q.ph) * 0.002) * dt; q.y += (q.vy + Math.sin(t * 0.5 + q.ph * 2) * 0.004) * dt; if (q.x > 1.1) q.x = -0.1; if (q.y < 0.24) { q.y = 0.9; q.x = Math.random() * 1.2 - 0.1; } }
  }
  function sprites(list, spr, a0) {
    for (var i = 0; i < list.length; i++) { var q = list[i], a = a0 * Math.sin(Math.PI * Math.min(1, q.l * 1.15 + 0.08)); if (a < 0.01) continue; ctx.globalAlpha = a; ctx.drawImage(spr, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); }
    ctx.globalAlpha = 1;
  }
  function ell(x, y, rx, ry) { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
  function rects(list, w, hgt, colour) { ctx.beginPath(); for (var i = 0; i < list.length; i++) { var q = list[i]; ctx.rect(q[0], q[1], w || q[2], hgt || q[3] || q[2] * 0.6); } ctx.fillStyle = colour; ctx.fill(); }

  function bird(x, y, s, flap, colour) {
    var w = Math.sin(flap) * 5 * s;
    ctx.strokeStyle = colour; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(x - 8 * s, y - w); ctx.quadraticCurveTo(x - 4 * s, y - 3 * s - w * 0.4, x, y); ctx.quadraticCurveTo(x + 4 * s, y - 3 * s - w * 0.4, x + 8 * s, y - w); ctx.stroke();
  }
  function egret(x, y, s, flying, p) {
    ctx.fillStyle = '#FBFAF4'; ctx.strokeStyle = '#FBFAF4'; ctx.lineCap = 'round';
    if (flying) {
      var w = Math.sin(t * 7 + p);
      ctx.beginPath(); ctx.ellipse(x, y, 7 * s, 2.6 * s, -0.1, 0, TAU); ctx.fill();
      ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(x - 2 * s, y); ctx.quadraticCurveTo(x - 6 * s, y - 9 * s * w, x - 12 * s, y - 6 * s * w); ctx.moveTo(x + 1 * s, y); ctx.quadraticCurveTo(x + 2 * s, y - 10 * s * w, x - 4 * s, y - 12 * s * w); ctx.stroke();
      ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(x + 6 * s, y - 1); ctx.lineTo(x + 12 * s, y - 2.5 * s); ctx.stroke();
      return;
    }
    var hop = Math.pow(Math.abs(Math.sin(t * 1.9 + p)), 10) * 5 * s, peck = Math.max(0, Math.sin(t * 1.3 + p * 2)) * 4 * s;
    ctx.fillStyle = 'rgba(40,24,10,0.25)'; ctx.beginPath(); ell(x, y + 7 * s, 6 * s, 1.2 * s); ctx.fill(); ctx.fillStyle = '#FBFAF4'; y -= hop;
    ctx.strokeStyle = '#4A4A3A'; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.moveTo(x - 1 * s, y); ctx.lineTo(x - 1.5 * s, y + 7 * s + hop); ctx.moveTo(x + 1.5 * s, y); ctx.lineTo(x + 2 * s, y + 7 * s + hop); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 1 * s, 6 * s, 3.4 * s, -0.25, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#FBFAF4'; ctx.lineWidth = 1.9 * s; ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 2.5 * s); ctx.quadraticCurveTo(x + 6 * s, y - 8 * s + peck, x + 8 * s, y - 9 * s + peck * 1.6); ctx.stroke();
    ctx.strokeStyle = '#E2A83A'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(x + 8.5 * s, y - 9 * s + peck * 1.6); ctx.lineTo(x + 11.5 * s, y - 8 * s + peck * 2); ctx.stroke();
  }
  function crow(g, x, y, p) {
    var up = Math.sin(t * 0.5 + p) > 0.93 ? Math.abs(Math.sin(t * 9)) : 0, look = Math.sin(t * 0.8 + p * 3) > 0 ? 1 : -1;
    g.fillStyle = '#1A1817'; g.strokeStyle = '#1A1817'; g.lineCap = 'round';
    g.beginPath(); g.ellipse(x, y - 3.4, 4.4, 2.6, -0.3 * look, 0, TAU); g.fill();
    g.beginPath(); g.arc(x + 3.4 * look, y - 6, 1.9, 0, TAU); g.fill();
    g.lineWidth = 1; g.beginPath(); g.moveTo(x + 4.8 * look, y - 6); g.lineTo(x + 7.4 * look, y - 5.4); g.moveTo(x - 3.4 * look, y - 2.6); g.lineTo(x - 7.4 * look, y - 0.6); g.stroke();
    if (up) { g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x - 5 * look, y - 4 - up * 7); g.stroke(); }
  }
  function swallow(x, y, s, dir, flap) {
    ctx.beginPath(); ctx.moveTo(x + 5 * s * dir, y); ctx.quadraticCurveTo(x, y - 1.4 * s, x - 4 * s * dir, y);
    ctx.lineTo(x - 8 * s * dir, y - 1.6 * s); ctx.lineTo(x - 5 * s * dir, y + 0.3 * s); ctx.lineTo(x - 8 * s * dir, y + 1.8 * s); ctx.lineTo(x - 3 * s * dir, y + 0.8 * s); ctx.closePath();
    ctx.moveTo(x + 1 * s * dir, y); ctx.quadraticCurveTo(x - 1 * s * dir, y - 6 * s * flap, x - 6 * s * dir, y - 8 * s * flap); ctx.quadraticCurveTo(x - 2 * s * dir, y - 2 * s * flap, x - 1.6 * s * dir, y + 0.6 * s); ctx.closePath(); ctx.fill();
  }
  function buffalo(g, x, y, s, dir, graze, p) {
    var tail = Math.sin(t * 2.3 + p) * 0.5 + Math.max(0, Math.sin(t * 0.7 + p)) * 0.7, nod = graze ? Math.sin(t * 1.4 + p) * 1.3 : Math.sin(t * 0.5 + p) * 0.8;
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round';
    g.strokeStyle = '#1D1917'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-15, -12); g.lineTo(-16, 0); g.moveTo(-10, -12); g.lineTo(-9, 0); g.moveTo(11, -12); g.lineTo(10, 0); g.moveTo(16, -12); g.lineTo(17, 0); g.stroke();
    g.fillStyle = '#272220'; g.beginPath(); g.moveTo(-21, -20); g.bezierCurveTo(-22, -30, -8, -29, 0, -27); g.bezierCurveTo(8, -30, 18, -31, 21, -24); g.bezierCurveTo(23, -14, 20, -9, 12, -9); g.bezierCurveTo(4, -6, -8, -6, -14, -9); g.bezierCurveTo(-21, -10, -22, -14, -21, -20); g.fill();
    g.strokeStyle = 'rgba(214,186,146,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-19, -25.8); g.bezierCurveTo(-10, -29.6, -4, -27.8, 0, -27.6); g.bezierCurveTo(8, -30.2, 16, -30.2, 20, -25.4); g.stroke();
    g.strokeStyle = '#1D1917'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-21, -22); g.quadraticCurveTo(-25 - tail * 3, -14, -23 - tail * 7, -5); g.stroke();
    var hx = graze ? 31 : 30, hy = graze ? -5 + nod : -27 + nod;
    g.lineWidth = 8; g.beginPath(); g.moveTo(18, -21); g.lineTo(hx - 5, hy - (graze ? 5 : -1)); g.stroke();
    g.fillStyle = '#211C1A'; g.beginPath(); g.ellipse(hx, hy, 6.4, 3.8, graze ? 1.0 : 0.25, 0, TAU); g.fill();
    g.strokeStyle = '#7A7062'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx - 3, hy - 3); g.quadraticCurveTo(hx - 11, hy - 8, hx - 8, hy - 1); g.stroke();
    g.restore();
  }
  function farmer(g, x, y, s, dir, p, turban, still) {
    var w = t * 3.4 + p, sw = still ? 0.3 : Math.sin(w), bobY = still ? 0 : Math.abs(Math.cos(w)) * 0.8;
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round'; g.translate(0, -bobY);
    g.strokeStyle = '#E4DECB'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, -15); g.lineTo(sw * 4.4, -0.6 + bobY); g.moveTo(0, -15); g.lineTo(-sw * 4.4, -0.6 + bobY); g.stroke();
    g.strokeStyle = '#DAD3BD'; g.lineWidth = 6.6; g.beginPath(); g.moveTo(0, -27); g.lineTo(0, -13.5); g.stroke();
    g.strokeStyle = 'rgba(90,80,60,0.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2.3, -27); g.lineTo(-2.3, -12); g.stroke();
    g.strokeStyle = '#CFC8B2'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0.6, -26.6); g.lineTo(0.6 - sw * 3, -17); g.stroke();
    g.strokeStyle = '#6B5136'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4, -22); g.lineTo(-9, -33); g.stroke();
    g.fillStyle = '#8C8F8C'; g.beginPath(); g.moveTo(-9, -33); g.lineTo(-13.4, -33.6); g.lineTo(-11.4, -29.4); g.closePath(); g.fill();
    g.strokeStyle = '#DAD3BD'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0.6, -26.6); g.lineTo(3.6, -22.4); g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(0.4, -30.6, 2.7, 0, TAU); g.fill();
    g.fillStyle = turban; g.beginPath(); g.ellipse(0.1, -32.8, 3.7, 2.4, -0.1, 0, TAU); g.fill();
    g.restore();
  }
  // Slide 2: the farmer stands and works the spade (he opens the watercourse into the crop).
  function farmerDig(g, x, y, s, dir, p, turban) {
    var d = Math.max(0, Math.sin(t * 2.2 + p)), lean = 0.2 + d * 0.22;
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round';
    g.strokeStyle = '#E4DECB'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-1, -15); g.lineTo(-5, -0.6); g.moveTo(-1, -15); g.lineTo(4.6, -0.6); g.stroke();
    g.translate(-1, -14); g.rotate(lean);
    g.strokeStyle = '#DAD3BD'; g.lineWidth = 6.6; g.beginPath(); g.moveTo(0, -13); g.lineTo(0, 0.5); g.stroke();
    g.strokeStyle = 'rgba(90,80,60,0.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2.3, -13); g.lineTo(-2.3, 1); g.stroke();
    var hx = 7.5, hy = -5 + d * 3.4;
    g.strokeStyle = '#6B5136'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(hx - 5.5, hy - 10); g.lineTo(hx + 3.4, hy + 9); g.stroke();
    g.fillStyle = '#8C8F8C'; g.beginPath(); g.moveTo(hx + 1.6, hy + 8.4); g.lineTo(hx + 5.4, hy + 8.4); g.lineTo(hx + 4.6, hy + 13.6); g.closePath(); g.fill();
    g.strokeStyle = '#CFC8B2'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0.6, -12.4); g.lineTo(hx - 3.4, hy - 5.4); g.moveTo(0.6, -12.4); g.lineTo(hx + 0.4, hy + 2); g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(0.8, -16.6, 2.7, 0, TAU); g.fill();
    g.fillStyle = turban; g.beginPath(); g.ellipse(0.5, -18.8, 3.7, 2.4, -0.1, 0, TAU); g.fill();
    g.restore();
  }
  // A woman in shalwar kameez and dupatta. load: 'fodder' (a green bundle on her head), 'child' (a small child on her hip) or none. still: she stands.
  function woman(g, x, y, s, dir, p, dress, scarf, load, still) {
    var w = t * 3 + p, sw = still ? Math.sin(t * 0.8 + p) * 0.12 : Math.sin(w), bobY = still ? 0 : Math.abs(Math.cos(w)) * 0.7;
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(0, -bobY);
    g.strokeStyle = scarf; g.lineWidth = 3; g.beginPath(); g.moveTo(-0.8, -8); g.lineTo(sw * 3.2 - 0.8, -0.6 + bobY); g.moveTo(0.8, -8); g.lineTo(-sw * 3.2 + 0.8, -0.6 + bobY); g.stroke();
    g.fillStyle = dress; g.beginPath(); g.moveTo(-2.7, -27); g.lineTo(2.7, -27); g.lineTo(4.8 + sw * 0.7, -6.6); g.lineTo(-4.8 + sw * 0.7, -6.6); g.closePath(); g.fill();
    g.fillStyle = 'rgba(40,20,10,0.16)'; g.beginPath(); g.moveTo(-2.7, -27); g.lineTo(-0.6, -27); g.lineTo(-1.6 + sw * 0.7, -6.6); g.lineTo(-4.8 + sw * 0.7, -6.6); g.closePath(); g.fill();
    g.strokeStyle = scarf; g.lineWidth = 2.6; g.beginPath(); g.moveTo(2, -30.6); g.quadraticCurveTo(-4.4, -27, -5.4 - sw, -17); g.quadraticCurveTo(-7 - sw * 1.6, -11.5, -9.6 - sw * 2.2, -9.4); g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(0.7, -30.2, 2.6, 0, TAU); g.fill();
    g.fillStyle = scarf; g.beginPath(); g.ellipse(-0.2, -31.3, 3.3, 2.6, -0.3, Math.PI * 0.86, TAU * 0.99); g.fill();
    g.strokeStyle = dress; g.lineWidth = 2;
    if (load === 'fodder') {
      g.beginPath(); g.moveTo(1, -26); g.lineTo(4.4, -31); g.lineTo(3.2, -36); g.stroke();
      g.fillStyle = '#4F8238'; g.beginPath(); g.ellipse(0.6, -38, 9, 3.8, 0.04, 0, TAU); g.fill();
      g.strokeStyle = '#9CC668'; g.lineWidth = 0.9; g.beginPath(); for (var i = -3; i <= 3; i++) { g.moveTo(0.6 + i * 2.4, -40.6); g.lineTo(0.6 + i * 2.6 + 1.2, -35.6); } g.stroke();
      g.strokeStyle = '#C9A26A'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2.4, -41.4); g.lineTo(-2, -34.6); g.moveTo(3.6, -41.4); g.lineTo(4, -34.6); g.stroke();
    } else if (load === 'child') {
      g.fillStyle = '#F2C14E'; g.beginPath(); g.ellipse(3.6, -19.6, 2.6, 3.6, 0.2, 0, TAU); g.fill();
      g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(4, -24.4, 2, 0, TAU); g.fill(); g.fillStyle = '#2A1E16'; g.beginPath(); g.ellipse(3.9, -25.3, 2.1, 1.3, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(1, -25.6); g.lineTo(4.6, -20.4); g.lineTo(6, -17.6); g.stroke();
    } else { g.beginPath(); g.moveTo(1, -25.6); g.lineTo(1 - sw * 3, -16.6); g.stroke(); }
    g.restore();
  }
  // A child. run: runs with a hop; up: arms up (holds a kite string, or cheers).
  function child(g, x, y, s, dir, p, shirt, run, up, girl, bag) {
    var w = t * (run ? 9 : 3.6) + p, sw = Math.sin(w), hop = run ? Math.abs(Math.sin(w)) * 2.6 : (up ? Math.pow(Math.max(0, Math.sin(t * 2.6 + p)), 3) * 3.4 : 0), reach = run ? 5.6 : 2.2;
    g.save(); g.translate(x, y - hop); g.scale(s * dir, s); g.lineCap = 'round';
    g.strokeStyle = girl ? shirt : '#EDE6D2'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(sw * reach, -0.5 - Math.max(0, -sw) * (run ? 3.4 : 0)); g.moveTo(0, -10); g.lineTo(-sw * reach, -0.5 - Math.max(0, sw) * (run ? 3.4 : 0)); g.stroke();
    g.translate(0, -10); g.rotate(run ? 0.22 : 0);
    if (girl) { g.fillStyle = shirt; g.beginPath(); g.moveTo(-2.2, -9.6); g.lineTo(2.2, -9.6); g.lineTo(4.6, 2.4); g.lineTo(-4.6, 2.4); g.closePath(); g.fill(); }
    else { g.strokeStyle = shirt; g.lineWidth = 5.2; g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 0.4); g.stroke(); }
    if (bag) { g.fillStyle = bag; g.beginPath(); g.moveTo(-5.6, -8.4); g.lineTo(-1.6, -8.4); g.lineTo(-1.6, -1.6); g.lineTo(-5.6, -1.6); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,20,10,0.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-1.6, -8.4); g.lineTo(1.4, -6); g.stroke(); }
    g.strokeStyle = '#8B5A3A'; g.lineWidth = 1.8; g.beginPath();
    if (up) { var wv = Math.sin(t * 3 + p) * 1.4; g.moveTo(0, -8.4); g.lineTo(4.4, -14.6 + wv); g.moveTo(0, -8.4); g.lineTo(up === 2 ? -4.4 : 2.4, up === 2 ? -14.6 - wv : -12.6 + wv); }
    else { g.moveTo(0, -8.4); g.lineTo(-sw * 4.6, -3.4); g.moveTo(0, -8.4); g.lineTo(sw * 4.6, -4); }
    g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(0.5, -12.4, 2.5, 0, TAU); g.fill();
    g.fillStyle = '#2A1E16'; g.beginPath(); g.ellipse(0.1, -13.5, 2.7, 1.7, -0.1, 0, TAU); g.fill();
    if (girl) { g.strokeStyle = '#2A1E16'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-1.8, -12.6); g.quadraticCurveTo(-4.6 - sw, -9.6, -4 - sw * 1.4, -6.4); g.stroke(); }
    g.restore();
  }
  // A paper kite on its string, from a child's hand
  function patang(g, hx, hy, kx, ky, c1, c2, p) {
    var a = 0.32 + Math.sin(t * 1.3 + p) * 0.22;
    g.strokeStyle = 'rgba(255,252,240,0.62)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(lerp(hx, kx, 0.62), lerp(hy, ky, 0.2), kx, ky); g.stroke();
    g.save(); g.translate(kx, ky); g.rotate(a); g.lineCap = 'round';
    g.strokeStyle = c1; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(Math.sin(t * 4 + p) * 5, 20, Math.sin(t * 4 + p + 1.2) * 6, 29); g.stroke();
    g.fillStyle = c1; g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 0); g.lineTo(0, 12); g.lineTo(-9, 0); g.closePath(); g.fill();
    g.fillStyle = c2; g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 0); g.lineTo(0, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 12); g.lineTo(-9, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,36,16,0.55)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 12); g.moveTo(-9, 0); g.quadraticCurveTo(0, -5, 9, 0); g.stroke();
    g.restore();
  }
  // Evening: a charpai with the grandfather seated, a cup of tea in his hand, and a small child beside him
  function charpaiRest(g, x, y, s, dir) {
    var sip = Math.pow(Math.max(0, Math.sin(t * 0.6)), 4);
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round';
    g.strokeStyle = '#5A4230'; g.lineWidth = 1.9; g.beginPath(); g.moveTo(-19, -9); g.lineTo(-19, 0); g.moveTo(17, -9); g.lineTo(17, 0); g.stroke();
    g.strokeStyle = '#7A5A3C'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-20, -9.4); g.lineTo(18, -9.4); g.stroke();
    g.strokeStyle = '#E2D3AC'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-19, -11.2); g.lineTo(17, -11.2); g.stroke();
    g.strokeStyle = '#E4DECB'; g.lineWidth = 3.1; g.beginPath(); g.moveTo(-8, -12); g.lineTo(-2.6, -11.6); g.lineTo(-2, -1); g.stroke();
    g.strokeStyle = '#F1ECDC'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(-8.4, -24); g.lineTo(-8.4, -13); g.stroke();
    g.strokeStyle = '#DAD3BD'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(-8, -22); g.lineTo(-4, -17.6); g.lineTo(-3.4 - sip * 2.6, -17 - sip * 7); g.stroke();
    g.fillStyle = '#FBF7EC'; g.fillRect(-4.6 - sip * 2.6, -19.4 - sip * 7, 2.6, 2.2);
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(-8, -27.4, 2.8, 0, TAU); g.fill();
    g.fillStyle = '#F4F1E8'; g.beginPath(); g.ellipse(-7.2, -25.4, 2.2, 1.7, 0.3, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-8.3, -29.8, 4, 2.6, -0.1, 0, TAU); g.fill();
    g.fillStyle = '#D9534A'; g.beginPath(); g.ellipse(6, -15.4, 2.6, 3.8, 0, 0, TAU); g.fill();
    g.strokeStyle = '#EDE6D2'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(6, -12); g.lineTo(9.6, -11.4); g.lineTo(9.8 + Math.sin(t * 3) * 1.4, -5.4); g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(6.2, -20.6, 2.2, 0, TAU); g.fill(); g.fillStyle = '#2A1E16'; g.beginPath(); g.ellipse(6, -21.6, 2.3, 1.4, 0, 0, TAU); g.fill();
    g.restore();
  }
  // The harvest, bagged: a stack of filled jute sacks
  function sacks(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    [[-17, -10, 0], [-1, -10, 0], [15, -10, 0], [-9, -20, 0.04], [7, -20, -0.04], [-1, -30, 0]].forEach(function (q, i) {
      g.save(); g.translate(q[0], q[1]); g.rotate(q[2]);
      g.fillStyle = i % 2 ? '#D2B57C' : '#DCC18A'; g.beginPath(); g.moveTo(-7.4, -4.4); g.quadraticCurveTo(0, -6.4, 7.4, -4.4); g.quadraticCurveTo(8.8, 0, 7.4, 4.6); g.lineTo(-7.4, 4.6); g.quadraticCurveTo(-8.8, 0, -7.4, -4.4); g.fill();
      g.fillStyle = 'rgba(96,66,30,0.26)'; g.fillRect(-7.4, 2.6, 14.8, 2); g.fillStyle = 'rgba(255,246,214,0.5)'; g.fillRect(-5.6, -4.2, 11.2, 1.2);
      g.strokeStyle = 'rgba(110,80,40,0.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-2, -5); g.lineTo(-2, 4.6); g.moveTo(2.4, -5); g.lineTo(2.4, 4.6); g.stroke();
      g.restore(); });
    g.restore();
  }
  // Slide 3: a trolley loaded with the bagged harvest, hitched behind the tractor. Drawn in the tractor's own units.
  function trolley(g, x, y, s) {
    var r, i, n;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#2B2622'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -22); g.lineTo(-46, -27); g.stroke();
    for (r = 0; r < 4; r++) for (n = 7 - r, i = 0; i < n; i++) {
      g.save(); g.translate(-143 + r * 7.6 + i * 15.2, -57 - r * 9.2);
      g.fillStyle = (i + r) % 2 ? '#D2B57C' : '#DCC18A'; g.beginPath(); g.moveTo(-7.4, -4.4); g.quadraticCurveTo(0, -6.4, 7.4, -4.4); g.quadraticCurveTo(8.8, 0, 7.4, 4.6); g.lineTo(-7.4, 4.6); g.quadraticCurveTo(-8.8, 0, -7.4, -4.4); g.fill();
      g.fillStyle = 'rgba(96,66,30,0.26)'; g.fillRect(-7.4, 2.6, 14.8, 2); g.fillStyle = 'rgba(255,246,214,0.5)'; g.fillRect(-5.6, -4.2, 11.2, 1.2);
      g.restore();
    }
    g.fillStyle = '#2F6FA8'; g.fillRect(-152, -53, 108, 21); g.fillStyle = 'rgba(10,30,60,0.22)'; g.fillRect(-152, -40, 108, 8);
    g.fillStyle = '#F2C544'; g.fillRect(-152, -53, 108, 2.4); g.fillRect(-152, -34.4, 108, 2.4);
    for (i = 0; i < 5; i++) { var cx = -141 + i * 21.6; g.fillStyle = i % 2 ? '#F4EFE2' : '#D9453A'; g.beginPath(); g.moveTo(cx, -48.4); g.lineTo(cx + 5.4, -42.6); g.lineTo(cx, -36.8); g.lineTo(cx - 5.4, -42.6); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(16,36,64,0.5)'; g.lineWidth = 1; g.beginPath(); for (i = 1; i < 5; i++) { g.moveTo(-152 + i * 21.6, -50.6); g.lineTo(-152 + i * 21.6, -34.4); } g.stroke();
    g.fillStyle = '#26221F'; g.fillRect(-150, -32, 104, 3.6);
    wheel(g, -100, -13, 13, 0.4);
    g.restore();
  }
  // A man who carries a sack on his shoulders (loaded), or walks back for the next one
  function porter(g, x, y, s, dir, p, loaded, turban) {
    var w = t * 3.4 + p, sw = Math.sin(w), bobY = Math.abs(Math.cos(w)) * 0.8, ln = loaded ? 2.6 : 0;
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round'; g.translate(0, -bobY);
    g.strokeStyle = '#E4DECB'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, -15); g.lineTo(sw * 4.4, -0.6 + bobY); g.moveTo(0, -15); g.lineTo(-sw * 4.4, -0.6 + bobY); g.stroke();
    g.strokeStyle = '#DAD3BD'; g.lineWidth = 6.6; g.beginPath(); g.moveTo(ln, -27 + ln * 0.3); g.lineTo(0, -13.5); g.stroke();
    g.strokeStyle = 'rgba(90,80,60,0.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ln - 2.3, -27 + ln * 0.3); g.lineTo(-2.3, -12); g.stroke();
    if (loaded) {
      g.fillStyle = '#DCC18A'; g.beginPath(); g.ellipse(ln - 3.4, -31.6, 8.4, 4.4, -0.12, 0, TAU); g.fill();
      g.fillStyle = 'rgba(96,66,30,0.28)'; g.beginPath(); g.ellipse(ln - 3.4, -29.8, 7.6, 2.2, -0.12, 0, Math.PI); g.fill();
      g.strokeStyle = '#CFC8B2'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(ln + 0.6, -26); g.lineTo(ln + 4.4, -29.4); g.lineTo(ln + 1.6, -33.6); g.stroke();
    } else { g.strokeStyle = '#CFC8B2'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0.6, -26.6); g.lineTo(0.6 - sw * 3.4, -17); g.stroke(); }
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(ln + 1.6, -29.6 + ln * 0.5, 2.7, 0, TAU); g.fill();
    g.fillStyle = turban; g.beginPath(); g.ellipse(ln + 1.3, -31.8 + ln * 0.5, 3.7, 2.4, -0.1, 0, TAU); g.fill();
    g.restore();
  }
  // Slide 2: a man on a bicycle, with a bundle on the carrier
  function cyclist(g, x, y, s, dir, p, turban) {
    var w = t * 5.4 + p, c = Math.cos(w), sn = Math.sin(w), i, a;
    function leg(cc, ss) { var px = 1 + cc * 3.4, py = -7 + ss * 3.4; g.beginPath(); g.moveTo(-4, -22); g.lineTo((-4 + px) / 2 + 4.4, (-22 + py) / 2 - 1); g.lineTo(px, py); g.stroke(); }
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#1F1C1A'; g.lineWidth = 1.6; g.beginPath(); g.arc(-11, -7, 7, 0, TAU); g.moveTo(18, -7); g.arc(11, -7, 7, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(40,36,32,0.55)'; g.lineWidth = 0.5; g.beginPath();
    for (i = 0; i < 4; i++) { a = w * 0.8 + i * Math.PI / 4; g.moveTo(-11 - Math.cos(a) * 6.4, -7 - Math.sin(a) * 6.4); g.lineTo(-11 + Math.cos(a) * 6.4, -7 + Math.sin(a) * 6.4); g.moveTo(11 - Math.cos(a) * 6.4, -7 - Math.sin(a) * 6.4); g.lineTo(11 + Math.cos(a) * 6.4, -7 + Math.sin(a) * 6.4); } g.stroke();
    g.strokeStyle = '#CFC8B2'; g.lineWidth = 2.8; leg(-c, -sn);
    g.strokeStyle = '#2D4E73'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -7); g.lineTo(-3, -18); g.lineTo(8, -18); g.lineTo(11, -7); g.moveTo(-3, -18); g.lineTo(1, -7); g.lineTo(8, -18); g.moveTo(-11, -7); g.lineTo(1, -7); g.moveTo(8, -18); g.lineTo(9, -23.4); g.lineTo(12.4, -24); g.moveTo(-3, -18); g.lineTo(-4, -20.6); g.moveTo(-3, -17); g.lineTo(-18, -16); g.stroke();
    g.fillStyle = '#C9A865'; g.beginPath(); g.ellipse(-13.6, -19.4, 5.2, 3.3, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(96,66,30,0.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-15, -22.4); g.lineTo(-15, -16.4); g.moveTo(-12, -22.6); g.lineTo(-12, -16.2); g.stroke();
    g.strokeStyle = '#1F1C1A'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6.6, -21.2); g.lineTo(-1.6, -21.2); g.stroke();
    g.strokeStyle = '#E4DECB'; g.lineWidth = 2.8; leg(c, sn);
    g.strokeStyle = '#DAD3BD'; g.lineWidth = 6; g.beginPath(); g.moveTo(-3.6, -23.4); g.lineTo(0.6, -33.6); g.stroke();
    g.strokeStyle = '#CFC8B2'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(1, -32.4); g.lineTo(6, -27); g.lineTo(11.6, -24.4); g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(2.4, -37.4, 2.7, 0, TAU); g.fill();
    g.fillStyle = turban; g.beginPath(); g.ellipse(2.1, -39.6, 3.7, 2.4, -0.1, 0, TAU); g.fill();
    g.restore();
  }
  // Slide 3: a motorbike on its stand
  function motorbike(g, x, y, s, dir) {
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#8C8F8C'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -6.4); g.lineTo(7.6, -21); g.moveTo(5.4, -22.4); g.lineTo(10.4, -23); g.moveTo(-1, -6.6); g.lineTo(-18, -8.4); g.stroke();
    g.fillStyle = '#1B1817'; g.beginPath(); g.arc(-12, -6.6, 6.6, 0, TAU); g.fill(); g.beginPath(); g.arc(12, -6.6, 6.6, 0, TAU); g.fill();
    g.fillStyle = '#C9C0A8'; g.beginPath(); g.arc(-12, -6.6, 2.6, 0, TAU); g.fill(); g.beginPath(); g.arc(12, -6.6, 2.6, 0, TAU); g.fill();
    g.fillStyle = '#4A443E'; g.fillRect(-5.4, -12, 9.6, 6.6); g.fillStyle = '#6E665C'; g.fillRect(-4.2, -10.6, 4.4, 3.4);
    g.strokeStyle = '#2A2623'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-12, -6.6); g.lineTo(-4, -13); g.lineTo(6, -14); g.stroke();
    g.fillStyle = '#C23A2A'; g.beginPath(); g.ellipse(2.4, -16, 6.2, 3.3, -0.08, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,224,196,0.7)'; g.fillRect(-1.6, -18.4, 6.4, 0.9);
    g.fillStyle = '#1F1C1A'; g.beginPath(); g.moveTo(-15, -17.6); g.quadraticCurveTo(-9, -19.4, -3.4, -17.4); g.lineTo(-3.4, -14.6); g.lineTo(-15, -14.6); g.closePath(); g.fill();
    g.strokeStyle = '#C23A2A'; g.lineWidth = 1.7; g.beginPath(); g.arc(-12, -6.6, 8.2, Math.PI * 1.12, Math.PI * 1.66); g.stroke(); g.beginPath(); g.arc(12, -6.6, 8.2, Math.PI * 1.3, Math.PI * 1.74); g.stroke();
    g.fillStyle = '#FFF2C0'; g.beginPath(); g.arc(10.4, -19.4, 1.9, 0, TAU); g.fill();
    g.strokeStyle = '#2A2623'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-2, -6); g.lineTo(-5, -0.4); g.stroke();
    g.restore();
  }
  // A hen that pecks
  function hen(g, x, y, s, dir, p, col) {
    var pk = Math.pow(Math.max(0, Math.sin(t * 2.4 + p)), 6), hx = 3.4 + pk * 1.6, hy = -8 + pk * 6.6;
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.strokeStyle = '#C98A2E'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-0.6, -3); g.lineTo(-0.8, 0); g.moveTo(1, -3); g.lineTo(1.2, 0); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(0, -5, 3.8, 2.8, -0.15, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-3, -6.4); g.lineTo(-6.4, -9.4); g.lineTo(-3.4, -4); g.closePath(); g.fill();
    g.beginPath(); g.arc(hx, hy, 1.6, 0, TAU); g.fill();
    g.fillStyle = '#D9342A'; g.beginPath(); g.arc(hx + 0.2, hy - 1.7, 0.8, 0, TAU); g.fill();
    g.fillStyle = '#E0A030'; g.beginPath(); g.moveTo(hx + 1.4, hy - 0.4); g.lineTo(hx + 3, hy + 0.2); g.lineTo(hx + 1.4, hy + 0.6); g.closePath(); g.fill();
    g.restore();
  }
  function wheel(g, x, y, r, ang) {
    var i, a, gr;
    g.fillStyle = '#1B1817'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = '#3C3632'; g.lineWidth = r * 0.13; g.lineCap = 'butt'; g.beginPath();
    for (i = 0; i < 16; i++) { a = ang + i * TAU / 16; g.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.lineTo(x + Math.cos(a + 0.16) * r * 0.99, y + Math.sin(a + 0.16) * r * 0.99); } g.stroke();
    g.fillStyle = '#242020'; g.beginPath(); g.arc(x, y, r * 0.66, 0, TAU); g.fill();
    gr = g.createRadialGradient(x + r * 0.12, y - r * 0.14, 0, x, y, r * 0.5); gr.addColorStop(0, '#F4EEDC'); gr.addColorStop(1, '#BDB49C');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 0.48, 0, TAU); g.fill();
    g.fillStyle = '#8E2E22'; g.beginPath(); g.arc(x, y, r * 0.17, 0, TAU); g.fill();
    g.fillStyle = 'rgba(60,50,40,0.75)'; g.beginPath(); for (i = 0; i < 6; i++) { a = ang + i * TAU / 6; E(g, x + Math.cos(a) * r * 0.33, y + Math.sin(a) * r * 0.33, r * 0.045, r * 0.045); } g.fill();
    g.strokeStyle = 'rgba(255,224,170,0.3)'; g.lineWidth = r * 0.07; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * 0.95, -2.3, -0.9); g.stroke();
    g.strokeStyle = 'rgba(200,160,110,0.3)'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(x, y, r * 0.92, 0.6, 2.5); g.stroke();
  }
  function tractor(g, x, o) {
    var bob = Math.sin(t * 11) * (o ? 0.25 : 0.45), fl = Math.sin(t * 6) * 1.6, i, gr, TY = o ? o.y : TRY, TS = o ? o.s : TRS;
    g.save(); g.translate(x, TY); g.scale(TS, TS); g.lineCap = 'round'; g.lineJoin = 'round';
    // the cultivator behind (not when the tractor pulls the trolley)
    if (!o) {
    g.strokeStyle = '#2B2622'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-16, -24); g.lineTo(-44, -15); g.moveTo(-14, -37); g.lineTo(-46, -19); g.stroke();
    g.strokeStyle = '#2F4F78'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-82, -15); g.lineTo(-42, -15); g.stroke();
    g.strokeStyle = '#5C84B4'; g.lineWidth = 1; g.beginPath(); g.moveTo(-82, -16.8); g.lineTo(-42, -16.8); g.stroke();
    g.strokeStyle = '#3A342E'; g.lineWidth = 2.6; g.beginPath(); for (i = 0; i < 4; i++) { var tx = -80 + i * 11; g.moveTo(tx, -15); g.quadraticCurveTo(tx - 7, -6, tx + 2, 1.5); } g.stroke();
    g.fillStyle = 'rgba(86,58,34,0.9)'; g.beginPath(); for (i = 0; i < 7; i++) { var sp = (t * 2.6 + i * 0.31) % 1; E(g, -74 + (i % 4) * 11 - sp * 9, 0 - Math.sin(sp * Math.PI) * 7, 1.3, 1.1); } g.fill();
    }
    g.translate(0, bob);
    g.fillStyle = '#2E2A27'; g.fillRect(4, -36, 58, 14); g.fillStyle = '#4A443E'; g.fillRect(20, -33, 22, 9); g.fillStyle = '#1F1C1A'; g.fillRect(52, -24, 14, 4);
    gr = g.createLinearGradient(0, -54, 0, -30); gr.addColorStop(0, '#E4543C'); gr.addColorStop(0.45, '#C23A2A'); gr.addColorStop(1, '#7A2018');
    g.fillStyle = gr; g.beginPath(); g.moveTo(8, -53); g.lineTo(54, -51); g.quadraticCurveTo(66, -50, 66, -42); g.lineTo(66, -31); g.lineTo(8, -31); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,224,196,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, -52.2); g.lineTo(54, -50.2); g.quadraticCurveTo(64, -49, 65, -43); g.stroke();
    g.fillStyle = '#EDE4CC'; g.fillRect(12, -44, 42, 1.6);
    g.fillStyle = '#231F1D'; g.fillRect(61, -47, 5, 14);
    g.strokeStyle = 'rgba(190,180,160,0.5)'; g.lineWidth = 0.5; g.beginPath(); for (i = 0; i < 5; i++) { g.moveTo(61.6, -45 + i * 2.6); g.lineTo(65.4, -45 + i * 2.6); } g.stroke();
    g.fillStyle = '#3A342E'; g.beginPath(); g.arc(57, -39, 2.8, 0, TAU); g.fill(); g.fillStyle = '#FFF2C0'; g.beginPath(); g.arc(57.3, -39, 1.9, 0, TAU); g.fill();
    g.fillStyle = '#2A2623'; g.fillRect(40, -77, 3.4, 25); g.fillRect(39, -79, 5.4, 2.4);
    g.fillStyle = '#9E2C20'; g.beginPath(); g.moveTo(8, -53); g.lineTo(17, -53); g.lineTo(15, -61); g.lineTo(9, -61); g.closePath(); g.fill();
    g.strokeStyle = '#1F1C1A'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(11.4, -60); g.lineTo(5.4, -66); g.stroke(); g.lineWidth = 1.8; g.beginPath(); g.ellipse(4.6, -66.6, 5.4, 1.8, -0.5, 0, TAU); g.stroke();
    g.fillStyle = '#26221F'; g.fillRect(-13, -52, 13, 3.6); g.fillRect(-15, -63, 3.4, 13);
    // the driver: shalwar kameez and a white turban
    g.strokeStyle = '#E9E3D0'; g.lineWidth = 5.4; g.beginPath(); g.moveTo(-7, -54); g.lineTo(5, -51.4); g.lineTo(8, -41); g.stroke();
    g.strokeStyle = '#BFD0D8'; g.lineWidth = 9; g.beginPath(); g.moveTo(-7, -56.4); g.lineTo(-5.4, -72); g.stroke();
    g.strokeStyle = 'rgba(56,68,84,0.32)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9.8, -56); g.lineTo(-8.2, -72); g.stroke();
    g.strokeStyle = '#AFC2CC'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-4.4, -72); g.lineTo(0.6, -65.4); g.lineTo(4.6, -66.6); g.stroke();
    g.fillStyle = '#8B5A3A'; g.beginPath(); g.arc(5, -66.6, 1.5, 0, TAU); g.fill(); g.beginPath(); g.arc(-4.6, -80.6, 4.3, 0, TAU); g.fill();
    g.fillStyle = '#2A211C'; g.beginPath(); g.arc(-3.6, -79.4, 3.6, 0.1, 2.1); g.fill();
    g.strokeStyle = '#F4EFE2'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9.6, -83); g.quadraticCurveTo(-14, -80 + fl * 0.5, -17.4, -76 + fl); g.stroke();
    g.fillStyle = '#F6F1E4'; g.beginPath(); g.ellipse(-5, -84.4, 5.9, 3.8, -0.12, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(150,140,120,0.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-10, -84); g.quadraticCurveTo(-5, -87.6, 0.4, -84.6); g.stroke();
    // fender and canopy
    g.strokeStyle = '#B33526'; g.lineWidth = 5; g.beginPath(); g.arc(0, -25, 29, Math.PI * 1.08, Math.PI * 1.82); g.stroke();
    g.strokeStyle = 'rgba(255,220,196,0.65)'; g.lineWidth = 1; g.beginPath(); g.arc(0, -25, 31, Math.PI * 1.2, Math.PI * 1.78); g.stroke();
    g.strokeStyle = '#2B2622'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-16, -52); g.lineTo(-17, -98); g.moveTo(15, -57); g.lineTo(17, -98); g.stroke();
    g.fillStyle = '#A8301F'; g.beginPath(); g.moveTo(-23, -98); g.lineTo(23, -98); g.lineTo(25, -102.6); g.lineTo(-24, -103.4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,220,196,0.6)'; g.fillRect(-23.6, -103.4, 48, 1);
    g.translate(0, -bob);
    wheel(g, 0, -25, 25, x / (25 * TS)); wheel(g, 62, -13, 13, x / (13 * TS));
    g.restore();
  }

  /* ---------- The frame ---------- */
  function wheat(F, cols, ears, droop) {
    for (var b = 0; b < F.length; b++) {
      var B = F[b], c, i, q, w, list; layer(B.p); ctx.lineCap = 'round';
      for (c = 0; c < 4; c++) {
        list = B.cols[c]; ctx.beginPath();
        for (i = 0; i < list.length; i++) {
          q = list[i]; w = wind(q.x, q.p); q.tx = q.x + q.lean + w * q.h; q.ty = q.y - q.h * (1 - 0.3 * w);
          ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo(q.x + q.lean * 0.2 + w * q.h * 0.2, q.y - q.h * 0.6, q.tx, q.ty);
          if (!q.ear) { var lx = q.x + q.lean * 0.3 + w * q.h * 0.1, ly = q.y - q.h * 0.5, f = q.h / 150; ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + 26 * f * q.lf + w * 20 * f, ly - 34 * f, lx + 46 * f * q.lf + w * 44 * f, ly - 20 * f); }
        }
        ctx.strokeStyle = cols[B.k][c]; ctx.lineWidth = B.lw; ctx.stroke();
      }
      ctx.beginPath();
      for (c = 0; c < 4; c++) { list = B.cols[c];
        for (i = 0; i < list.length; i++) { q = list[i]; if (!q.ear) continue; w = wind(q.x, q.p);
          if (droop) { var sg = q.lean < 0 ? -1 : 1; q.ex = q.tx + sg * B.earL * 0.7 + w * B.earL * 1.2; q.ey = q.ty + B.earL * 0.32; ctx.moveTo(q.tx, q.ty); ctx.quadraticCurveTo((q.tx + q.ex) / 2, q.ty - B.earL * 0.55, q.ex, q.ey); }
          else { q.ex = q.tx + q.lean * 0.12 + w * B.earL * 0.7; q.ey = q.ty - B.earL; ctx.moveTo(q.tx, q.ty); ctx.lineTo(q.ex, q.ey); } } }
      ctx.strokeStyle = ears[B.k]; ctx.lineWidth = B.earW; ctx.stroke();
      if (B.k >= 4) {   // the beard of the ear, on the wheat nearest the camera
        ctx.beginPath();
        for (c = 0; c < 4; c++) { list = B.cols[c];
          for (i = 0; i < list.length; i++) { q = list[i]; if (!q.ear) continue; var dx = q.ex - q.tx, dy = q.ey - q.ty;
            for (var j = -1; j <= 1; j++) { ctx.moveTo(q.tx + dx * 0.5, q.ty + dy * 0.5); ctx.lineTo(q.ex + dx * 0.5 - dy * 0.3 * j, q.ey + dy * 0.5 + dx * 0.3 * j - B.earL * 0.12); } } }
        ctx.lineWidth = Math.max(0.6, B.lw * 0.22); ctx.stroke();
      }
    }
  }
  function ground(yTop, c0, c1) {
    var g = ctx.createLinearGradient(0, yTop, 0, 840); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-500, yTop + 4); ctx.bezierCurveTo(-100, yTop - 6, 240, yTop - 10, 720, yTop - 4); ctx.bezierCurveTo(1200, yTop + 2, 1520, yTop - 2, 1940, yTop - 10); ctx.lineTo(1940, 900); ctx.lineTo(-500, 900); ctx.closePath(); ctx.fill();
  }
  function rowsOf(list, top, colours, alpha) {
    for (var c = 0; c < colours.length; c++) { ctx.beginPath(); for (var i = c; i < list.length; i += colours.length) { var q = list[i]; ctx.moveTo(q[0], top); ctx.lineTo(q[1], top); ctx.lineTo(q[2], 840); ctx.lineTo(q[3], 840); ctx.closePath(); } ctx.fillStyle = colours[c]; ctx.globalAlpha = alpha; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function near(sprs) {
    layer(1.9);
    for (var i = 0; i < D.near.length; i++) { var n = D.near[i], x = lerp(vx0, vx1, n[0]), w = wind(x, i * 2.1);
      ctx.save(); ctx.translate(x, 850); ctx.rotate(n[3] + w * 0.55); ctx.scale(n[1] * (phone ? 0.7 : 1), n[1] * (phone ? 0.7 : 1)); ctx.drawImage(sprs[n[2]], -150, -600); ctx.restore(); }
  }
  // The far edge. Drawn on a spare canvas, so that the light of the hour can be laid over the drawn things only.
  function farGroup(g, sunFX, shLen) {
    var i, q, sag = 9 + Math.sin(t * 0.8) * 1.1, gr, xa, xb;
    farTf(g);
    g.fillStyle = P('far', 0.5); g.beginPath(); for (i = 0; i < D.treeA.length; i++) { q = D.treeA[i]; E(g, q[0], q[1], q[2], q[3]); } for (i = 0; i < D.spikes.length; i++) { q = D.spikes[i]; E(g, q[0], q[1], q[2], q[3]); } g.fill();
    g.fillStyle = P('far', 0.96); g.beginPath(); for (i = 0; i < D.treeB.length; i++) { q = D.treeB[i]; E(g, q[0], q[1], q[2], q[3]); } g.fill();
    gr = g.createLinearGradient(0, 468, 0, 482); gr.addColorStop(0, '#B9A67C'); gr.addColorStop(1, '#D6C192'); g.fillStyle = gr; g.fillRect(-1200, 468, 3900, 14);
    // poles and wires
    g.strokeStyle = '#5E583F'; g.lineWidth = 2.4; g.lineCap = 'butt'; g.beginPath(); for (i = 0; i < D.poles.length; i++) { xa = D.poles[i]; g.moveTo(xa, HZ); g.lineTo(xa, HZ - 62); g.moveTo(xa - 11, HZ - 57); g.lineTo(xa + 11, HZ - 57); g.moveTo(xa - 7, HZ - 50); g.lineTo(xa + 7, HZ - 50); } g.stroke();
    g.lineWidth = 0.8; g.beginPath(); for (i = 0; i < D.poles.length - 1; i++) { xa = D.poles[i]; xb = D.poles[i + 1]; g.moveTo(xa - 10, HZ - 58); g.quadraticCurveTo((xa + xb) / 2, HZ - 58 + sag * 2, xb - 10, HZ - 58); g.moveTo(xa + 10, HZ - 58); g.quadraticCurveTo((xa + xb) / 2 + 6, HZ - 58 + sag * 2.2, xb + 10, HZ - 58); } g.stroke();
    // shadows that fall away from the sun, then the painted things
    g.fillStyle = 'rgba(40,26,10,' + tri(0.3, 0.2, 0.34).toFixed(2) + ')'; g.beginPath();
    for (i = 0; i < D.items.length; i++) { q = D.items[i]; if (!q.r) continue; var sd = clamp((q.x - sunFX) / 500, -1, 1); E(g, q.x + sd * q.r * shLen * 1.4, HZ + 2.4, q.r * (1 + shLen * 0.7), 2.4 + shLen * 2.4); }
    g.fill();
    for (i = 0; i < D.items.length; i++) { q = D.items[i]; put(g, D.spr[q.s], q.x, HZ + 1, q.sw ? (Math.sin(t * 0.9 + q.p) * 0.012 + wind(q.x, q.p) * 0.12) * q.sw : 0, q.k); }
    // washing on a roof
    g.strokeStyle = '#5A4A3A'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(VLX + 86, HZ - 37); g.lineTo(VLX + 86, HZ - 47); g.moveTo(VLX + 130, HZ - 37); g.lineTo(VLX + 130, HZ - 47); g.moveTo(VLX + 86, HZ - 46.4); g.lineTo(VLX + 130, HZ - 46.4); g.stroke();
    ['#C8453A', '#2F6FA8', '#EFE8D6', '#E0A42E'].forEach(function (c, j) { var cx = VLX + 91 + j * 9.4, wv = wind(cx, j * 1.7) * 9 + Math.sin(t * 3 + j) * 0.8; g.fillStyle = c; g.beginPath(); g.moveTo(cx, HZ - 46.4); g.lineTo(cx + 6, HZ - 46.4); g.lineTo(cx + 6 + wv, HZ - 39.4); g.lineTo(cx + wv * 0.8, HZ - 39); g.closePath(); g.fill(); });
    // crows on the wire
    xa = D.poles[4]; xb = D.poles[5];
    [0.66, 0.74, 0.86].forEach(function (u, j) { crow(g, xa - 10 + (xb - xa) * u, HZ - 58 + 4 * sag * u * (1 - u), j * 2.1); });
  }
  function draw() {
    var i, q, g, a0 = clamp(1 - Math.abs(ph), 0, 1), a1 = clamp(1 - Math.abs(ph - 1), 0, 1), a2 = clamp(1 - Math.abs(ph - 2), 0, 1);
    var sunX = phone ? tri(812, 800, 812) : tri(1152, 1150, 772), sunY = tri(422, 262, 436), sr = tri(30, 24, 40), shLen = tri(0.62, 0.2, 0.86);
    zoom = calm ? 1 : 1 + 0.06 * (0.5 - 0.5 * Math.cos(TAU * t / 40));
    var sx = ox + sc * ((sunX - CX) * zoom + CX - ptr.x * 0.06 * 26 - ph * 16 * 0.06), sy = oy + sc * ((sunY - CY) * zoom + CY - ptr.y * 0.06 * 10), R = Math.max(W, H) * 0.5;
    var sunFX = phone ? FC + (sunX - CX) / 0.6 : sunX;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;

    // Sky, sun, rays
    layer(0.06);
    g = ctx.createLinearGradient(0, -220, 0, 480); g.addColorStop(0, P('skyTop')); g.addColorStop(0.6, P('skyMid')); g.addColorStop(1, P('skyLow'));
    ctx.fillStyle = g; ctx.fillRect(-900, -1400, 3240, 1900);
    g = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 380); g.addColorStop(0, P('sunCore', 1)); g.addColorStop(0.16, P('sunRim', 0.7)); g.addColorStop(0.5, P('sunRim', 0.22)); g.addColorStop(1, P('sunRim', 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sunX, sunY, 380, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(sunX, sunY, 40, sunX, sunY, 800); g.addColorStop(0, 'rgba(255,232,170,' + tri(0.24, 0.14, 0.28).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,232,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); for (i = 0; i < 16; i++) { var an = i * TAU / 16 + t * 0.012 + (i % 3) * 0.07, wd = (0.03 + (i % 4) * 0.012) * (0.8 + 0.2 * Math.sin(t * 0.4 + i * 1.9)); ctx.moveTo(sunX, sunY); ctx.lineTo(sunX + Math.cos(an - wd) * 820, sunY + Math.sin(an - wd) * 820); ctx.lineTo(sunX + Math.cos(an + wd) * 820, sunY + Math.sin(an + wd) * 820); ctx.closePath(); } ctx.fill();
    g = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sr * 1.5); g.addColorStop(0, P('sunCore')); g.addColorStop(0.56, P('sunCore')); g.addColorStop(0.7, P('sunRim', 0.9)); g.addColorStop(1, P('sunRim', 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sunX, sunY, sr * 1.5, 0, TAU); ctx.fill();
    if (a2 > 0.01) { ctx.fillStyle = P('haze', 0.55 * a2); ctx.fillRect(sunX - 60, sunY + 9, 120, 3.4); ctx.fillRect(sunX - 50, sunY + 20, 100, 2.4); }

    // Clouds lit from below, a kite that circles, a flock that crosses
    layer(0.12);
    for (i = 0; i < D.clouds.length; i++) { q = D.clouds[i]; var cw = q.body.w, chh = q.body.h * q.f;
      ctx.globalAlpha = q.a * tri(0.5, 0.26, 0.7); ctx.drawImage(q.shade.c, q.x - cw / 2, q.y - chh * 0.7, cw, chh);
      ctx.globalAlpha = q.a * tri(0.9, 0.8, 0.7); ctx.drawImage(q.body.c, q.x - cw / 2, q.y - chh * 0.7, cw, chh);
      ctx.globalAlpha = q.a * tri(0.7, 0, 1); ctx.drawImage(q.warm.c, q.x - cw / 2, q.y - chh * 0.7, cw, chh); }
    ctx.globalAlpha = 1;
    var fx = 1700 - ((t * 20 + 700) % 2300), fy = 404 + Math.sin(t * 0.3) * 12;
    for (i = 0; i < D.flock.length; i++) { q = D.flock[i]; bird(fx + q[0], fy + q[1] + Math.sin(t * 1.1 + q[2]) * 2, q[3], t * 8 + q[2], 'rgba(60,52,38,0.78)'); }
    var ka = t * 0.2, kx = (phone ? 760 : 980) + Math.cos(ka) * (phone ? 70 : 150), ky = 378 + Math.sin(ka) * 22, bank = Math.sin(ka) * 3.4;
    ctx.fillStyle = 'rgba(58,42,28,0.82)'; ctx.beginPath(); ctx.moveTo(kx - 15, ky - 2 + bank); ctx.quadraticCurveTo(kx - 6, ky - 3.4, kx, ky - 0.6); ctx.quadraticCurveTo(kx + 6, ky - 3.4, kx + 15, ky - 2 - bank);
    ctx.lineTo(kx + 6, ky + 1); ctx.lineTo(kx + 1.4, ky + 1.4); ctx.lineTo(kx + 2.8, ky + 6); ctx.lineTo(kx, ky + 4); ctx.lineTo(kx - 2.8, ky + 6); ctx.lineTo(kx - 1.4, ky + 1.4); ctx.lineTo(kx - 6, ky + 1); ctx.closePath(); ctx.fill();

    // The far edge: drawn, then lit by the hour, then put in place
    vg.setTransform(1, 0, 0, 1, 0, 0); vg.globalCompositeOperation = 'source-over'; vg.globalAlpha = 1; vg.clearRect(0, 0, vc.width, vc.height);
    farGroup(vg, sunFX, shLen);
    vg.setTransform(dpr, 0, 0, dpr, 0, 0); vg.globalCompositeOperation = 'source-atop';
    vg.fillStyle = P('tint', tri(0.36, 0.05, 0.58)); vg.fillRect(0, 0, W, H);
    g = vg.createRadialGradient(sx, sy, 0, sx, sy, R * 0.46); g.addColorStop(0, P('wrap', tri(0.96, 0.5, 1))); g.addColorStop(0.3, P('wrap', tri(0.56, 0.2, 0.66))); g.addColorStop(1, P('wrap', 0));
    vg.fillStyle = g; vg.fillRect(0, 0, W, H); vg.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(vc, 0, 0);
    farTf(ctx);
    sprites(smoke, SPR.smoke, 0.5); sprites(chul, SPR.smoke, 0.3);
    if (a2 > 0.01) {   // evening: lamps come on in the windows
      for (i = 0; i < D.wins.length; i++) { q = D.wins[i]; if (!q[3]) continue; var fl = 0.86 + 0.14 * Math.sin(t * 2.2 + q[4]);
        ctx.globalAlpha = a2 * 0.5 * fl; ctx.drawImage(SPR.glow, q[0] - 11 * q[2], q[1] - 11 * q[2], 22 * q[2], 22 * q[2]);
        ctx.globalAlpha = a2 * fl; ctx.fillStyle = '#FFD884'; ctx.fillRect(q[0] - 2.8 * q[2], q[1] - 3.2 * q[2], 5.6 * q[2], 6.4 * q[2]); }
      ctx.globalAlpha = 1;
    }
    g = ctx.createLinearGradient(0, 330, 0, 480); g.addColorStop(0, P('haze', 0)); g.addColorStop(1, P('haze', tri(0.4, 0.16, 0.42)));
    ctx.fillStyle = g; ctx.fillRect(-1400, 320, 4300, 162);

    // The middle of the field
    layer(0.5);
    g = ctx.createLinearGradient(0, 468, 0, 510); g.addColorStop(0, '#E2C548'); g.addColorStop(1, '#C29C28'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-500, 474); ctx.lineTo(1940, 467); ctx.lineTo(1940, 500); ctx.lineTo(-500, 512); ctx.fill();
    rects(D.mustard[2], 0, 0, '#7F9A44'); rects(D.mustard[1], 0, 0, '#A07E22'); rects(D.mustard[0], 0, 0, '#F8E468');
    ctx.strokeStyle = 'rgba(96,74,24,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); [-180, 250, 640, 1010, 1420].forEach(function (x) { ctx.moveTo(x, 472); ctx.lineTo(720 + (x - 720) * 1.26, 512); }); ctx.stroke();
    g = ctx.createLinearGradient(0, 496, 0, 546); g.addColorStop(0, '#7FA85C'); g.addColorStop(1, '#55863F'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-500, 509); ctx.lineTo(1940, 495); ctx.lineTo(1940, 528); ctx.lineTo(-500, 548); ctx.fill();
    ctx.lineWidth = 1.3; ctx.strokeStyle = '#48763A'; ctx.beginPath(); for (i = 0; i < D.green[0].length; i++) { q = D.green[0][i]; var gw = wind(q[0], i) * 5; ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + gw, q[1] - q[2]); } ctx.stroke();
    ctx.strokeStyle = '#A2C878'; ctx.beginPath(); for (i = 0; i < D.green[1].length; i++) { q = D.green[1][i]; var gv = wind(q[0], i) * 5; ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + gv, q[1] - q[2]); } ctx.stroke();
    g = ctx.createLinearGradient(0, 526, 0, 590); g.addColorStop(0, '#B38C62'); g.addColorStop(1, '#96724C'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-500, 546); ctx.lineTo(1940, 525); ctx.lineTo(1940, 600); ctx.lineTo(-500, 600); ctx.fill();
    rects(D.fallow, 0, 0, 'rgba(94,70,48,0.4)');
    // watercourse: water that runs and carries the light of the sky
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(84,62,40,0.5)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-500, 532); ctx.bezierCurveTo(100, 514, 700, 520, 1940, 503); ctx.stroke();
    ctx.strokeStyle = mixHex('#8FB7C6', '#E9B67E', a2 * 0.6 + a0 * 0.25); ctx.lineWidth = 6.4; ctx.beginPath(); ctx.moveTo(-500, 532); ctx.bezierCurveTo(100, 514, 700, 520, 1940, 503); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,226,0.9)'; ctx.lineWidth = 1.8; ctx.setLineDash([16, 46, 6, 30]); ctx.lineDashOffset = -t * 26; ctx.beginPath(); ctx.moveTo(-500, 531); ctx.bezierCurveTo(100, 513, 700, 519, 1940, 502); ctx.stroke(); ctx.setLineDash([]);
    // the shadow of the big tree, then the tube well, its water, the buffaloes, the farmer, the tree
    var sdm = clamp((MTX - sunX) / 500, -1, 1);
    ctx.fillStyle = 'rgba(36,30,10,' + tri(0.3, 0.24, 0.34).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(MTX + sdm * 70 * shLen, 527 + shLen * 9, 58 + shLen * 44, 5 + shLen * 9, sdm * 0.06, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(40,25,10,0.26)'; ctx.beginPath(); ell(TWX + 24 - 20 * shLen, 517, 44, 4.4); ctx.fill();
    put(ctx, D.spr.well, TWX, 516);
    ctx.fillStyle = '#6F7877'; ctx.fillRect(TWX + 56, 497, 27, 6.4); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(TWX + 56, 497, 27, 1.4);
    ctx.fillStyle = '#B5AA92'; ctx.beginPath(); ell(TWX + 98, 529, 31, 7.6); ctx.fill();
    ctx.fillStyle = mixHex('#B9D6E0', '#EEC592', a2 * 0.5); ctx.beginPath(); ell(TWX + 98, 529, 27, 5.6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1; for (i = 0; i < 2; i++) { var rp = ((t * 0.7 + i * 0.5) % 1); ctx.globalAlpha = 1 - rp; ctx.beginPath(); ctx.ellipse(TWX + 97, 529, 4 + rp * 21, 1 + rp * 4.4, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.strokeStyle = '#D2E6EE'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(TWX + 82, 501); ctx.bezierCurveTo(TWX + 92, 501, TWX + 96, 509, TWX + 96, 527); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.moveTo(TWX + 82, 500); ctx.bezierCurveTo(TWX + 92, 500, TWX + 96, 508, TWX + 96, 527); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); for (i = 0; i < 6; i++) { var sp = (t * 2.2 + i * 0.37) % 1, sa = i * 1.1; ell(TWX + 96 + Math.cos(sa) * sp * 11, 527 - Math.sin(sp * Math.PI) * 6, 1.1, 1.1); } ctx.fill();
    // Life in the middle of the field. It moves on with the 3 slides (Tahir, 6 Dec 2026):
    // slide 1, the day's work begins; slide 2, the crop is tended; slide 3, the harvest is in and the family is in the field.
    var wspan = (vx1 - vx0) + 240, fwx = vx0 - 120 + (((t - T0) * 9 + wspan * 0.36) % wspan + wspan) % wspan, sh = 14 * shLen, LX = phone ? 0 : 1;
    function shade(list) { ctx.fillStyle = 'rgba(30,20,8,0.28)'; ctx.beginPath(); for (var n = 0; n < list.length; n++) ell(list[n][0] - (list[n][2] || 8) * shLen, list[n][1] + 0.4, list[n][3] || 9, 1.7); ctx.fill(); }
    var fsz = phone ? 1.18 : 1.42;
    if (a0 > 0.01) {   // slide 1, the start: 1 buffalo at the tube well, the farmer walks out alone with his spade
      ctx.globalAlpha = a0;
      ctx.fillStyle = 'rgba(30,20,8,0.3)'; ctx.beginPath(); ell(TWX + 176 - sh, 539.4, 30, 3.4); ctx.fill();
      buffalo(ctx, TWX + 176, 539, 1.04, -1, true, 0.4);
      shade([[fwx, 552]]); farmer(ctx, fwx, 552, fsz, 1, 0, '#C0452E');
    }
    if (a1 > 0.01) {   // slide 2, the crop is tended and the home does better: a calf in the herd, the farmer opens the water into the crop,
      ctx.globalAlpha = a1;   // a woman carries fodder home, 2 children walk back from school, a man rides past on a bicycle
      var dgx = phone ? 716 : 812, wwx = vx1 + 120 - (((t - T0) * 8 + wspan * 0.3) % wspan + wspan) % wspan;
      var scx = vx0 - 120 + (((t - T0) * 10 + wspan * 0.58) % wspan + wspan) % wspan, cyx = vx0 - 120 + (((t - T0) * 30 + wspan * 0.16) % wspan + wspan) % wspan;
      ctx.fillStyle = 'rgba(30,20,8,0.3)'; ctx.beginPath(); ell(TWX + 150 - sh, 536.4, 28, 3.2); ell(TWX + 232 - sh, 541.4, 30, 3.4); ell(TWX + 268 - sh * 0.6, 544.4, 16, 2); ctx.fill();
      buffalo(ctx, TWX + 150, 536, 0.96, -1, true, 0.4); buffalo(ctx, TWX + 232, 541, 1.08, 1, true, 2.6); buffalo(ctx, TWX + 268, 544, 0.56, 1, false, 4.4);
      shade([[cyx, 546, 8, 16], [dgx, 552], [wwx, 550], [scx, 557, 6, 7], [scx - 17, 558, 6, 7]]);
      cyclist(ctx, cyx, 546, fsz * 0.94, 1, 0.6, '#F4EFE2');
      ctx.strokeStyle = 'rgba(214,236,244,0.9)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(dgx + 16, 545); ctx.quadraticCurveTo(dgx + 22, 551, dgx + 30, 558); ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 22; ctx.beginPath(); ctx.moveTo(dgx + 16, 545); ctx.quadraticCurveTo(dgx + 22, 551, dgx + 30, 558); ctx.stroke(); ctx.setLineDash([]);
      farmerDig(ctx, dgx, 552, fsz, 1, 0, '#C0452E');
      woman(ctx, wwx, 550, fsz * 0.96, -1, 1.3, '#B8452E', '#E8B84A', 'fodder');
      child(ctx, scx - 17, 558, fsz * 0.84, 1, 1.4, '#3E6FA8', false, 0, true, '#7A4A2A'); child(ctx, scx, 557, fsz * 0.92, 1, 0, '#F4F1E8', false, 0, false, '#2F4F78');
    }
    if (a2 > 0.01) {   // slide 3, a good year: the harvest is bagged and loaded, the herd has grown, a motorbike stands at the home,
      ctx.globalAlpha = a2;   // the family is in the field and the children play
      var bx = 686, px0 = phone ? vx0 + 14 : 762, pw = phone ? 26 : 56, ky0 = phone ? 400 : 396, fs3 = fsz;
      var RIG = LX && vx0 < 60, RX = 198, RS = 0.6, hb = phone ? [140, 205, 240] : [124, 184, 218];
      if (RIG) {   // the tractor with a trolley of filled sacks
        ctx.fillStyle = 'rgba(30,20,8,0.3)'; ctx.beginPath(); ell(RX - 28 - sh * 1.6, 548.6, 76, 4.6); ctx.fill();
        trolley(ctx, RX, 548, RS); tractor(ctx, RX, { y: 548, s: RS });
      }
      ctx.fillStyle = 'rgba(30,20,8,0.3)'; ctx.beginPath(); ell(TWX + hb[0] - sh, 536.4, 28, 3.2); ell(TWX + hb[1] - sh, 540.4, 30, 3.4); ell(TWX + hb[2] - sh * 0.6, 544.4, 16, 2);
      if (LX) { ell(TWX + 72 - sh, 546.4, 27, 3); ell(bx - 86 - sh, 553, 36, 4); ell(556 - sh, 553.4, 20, 2.4); } ctx.fill();
      buffalo(ctx, TWX + hb[0], 536, 0.96, -1, true, 0.4); buffalo(ctx, TWX + hb[1], 540, 1.08, 1, false, 2.6); buffalo(ctx, TWX + hb[2], 544, 0.56, 1, true, 4.4);
      if (LX) { buffalo(ctx, TWX + 72, 546, 1.0, 1, true, 5.6); motorbike(ctx, 556, 553, 1.22, 1); sacks(ctx, bx - 86, 553, 1.2); }
      if (RIG) {   // a man carries the last sacks from the stack to the trolley, and walks back for the next
        var pu = ((t - T0) * 0.036 + 0.2) % 1, pl = pu < 0.5, ppx = pl ? lerp(bx - 112, RX - 104, pu * 2) : lerp(RX - 104, bx - 112, (pu - 0.5) * 2);
        shade([[ppx, 557]]); porter(ctx, ppx, 557, fs3 * 0.96, pl ? -1 : 1, 0.8, pl, '#3F7F9A');
      }
      // the grandfather on the charpai, the mother beside him with the youngest, the father home from the field, hens at their feet
      if (LX) { shade([[bx, 555, 8, 30], [bx + 50, 556], [bx - 46, 556]]); charpaiRest(ctx, bx, 555, fs3, 1); woman(ctx, bx + 50, 556, fs3, -1, 0.6, '#7A3B8C', '#F0C24A', 'child', true); farmer(ctx, bx - 46, 556, fs3, 1, 2.2, '#C0452E', true);
        hen(ctx, bx + 24, 561, 1.25, 1, 0.3, '#F4EFE2'); hen(ctx, bx - 18, 562, 1.25, -1, 2.2, '#8A4A2A'); hen(ctx, bx + 4, 563, 1.1, 1, 4.1, '#C98A4A'); }
      // the children: 2 chase each other, 1 flies a paper kite, the smallest jumps beside her
      var ca = t * 0.62, c1 = px0 + pw + Math.sin(ca) * pw, c2 = px0 + pw + Math.sin(ca - 0.5) * pw, d1 = Math.cos(ca) > 0 ? 1 : -1, d2 = Math.cos(ca - 0.5) > 0 ? 1 : -1;
      var kfx = px0 + pw * 2 + (phone ? 6 : 30), kx2 = kfx + (phone ? 14 : 36) + Math.sin(t * 0.5) * 14, ky2 = ky0 + Math.sin(t * 0.8 + 1) * 9;
      shade([[c1, 556, 6, 7], [c2, 559, 6, 7], [kfx, 556, 6, 7], [kfx + 20, 558, 5, 6]]);
      patang(ctx, kfx + 4.4 * fs3, 556 - 24.6 * fs3, kx2, ky2, '#E23D3D', '#F6C544', 0);
      child(ctx, kfx, 556, fs3, 1, 0.4, '#3E7CB8', false, 1, false); child(ctx, kfx + 20, 558, fs3 * 0.8, 1, 2.1, '#E86A9A', false, 2, true);
      child(ctx, c2, 559, fs3 * 0.96, d2, 1.7, '#3F9A6A', true, 0, false); child(ctx, c1, 556, fs3 * 0.9, d1, 0, '#F2B33D', true, 0, true);
    }
    ctx.globalAlpha = 1;
    put(ctx, D.spr.mid, MTX, 526, Math.sin(t * 0.9 + 2) * 0.012 + wind(MTX, 2) * 0.12, phone ? 0.6 : 1.1);
    // mist that lies low on the field in the morning
    layer(0.56);
    for (i = 0; i < D.mist.length; i++) { q = D.mist[i]; ctx.globalAlpha = q.a * tri(0.34, 0.04, 0.16); ctx.drawImage(SPR.cloud, q.x - q.w, q.y - q.h, q.w * 2, q.h * 2); }
    ctx.globalAlpha = 1;

    // Front, slide 1: ridged soil, water in 2 furrows, the tractor at work
    if (a0 > 0.01) {
      ctx.globalAlpha = a0; layer(0.78); ground(562, '#B48A62', '#74502F'); ctx.globalAlpha = a0;
      rowsOf(D.furrow, 562, ['#75533A', '#8C6947', '#75533A', '#9DB9C4', '#75533A', '#8C6947', '#694A30', '#8C6947', '#75533A', '#8C6947', '#9DB9C4', '#75533A', '#8C6947'], 0.85 * a0);
      ctx.globalAlpha = a0;
      ctx.strokeStyle = 'rgba(255,222,170,0.36)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (i = 0; i < D.furrow.length; i++) { q = D.furrow[i]; ctx.moveTo(q[1], 562); ctx.lineTo(q[2], 840); } ctx.stroke();
      ctx.strokeStyle = 'rgba(40,24,10,0.34)'; ctx.lineWidth = 2.2; ctx.beginPath(); for (i = 0; i < D.furrow.length; i++) { q = D.furrow[i]; ctx.moveTo(q[0], 562); ctx.lineTo(q[3], 840); } ctx.stroke();
      rects(D.clods[0], 0, 0, 'rgba(70,48,28,0.42)'); rects(D.clods[1], 0, 0, 'rgba(226,192,146,0.42)');
      // light on the water in the 2 wet furrows
      ctx.fillStyle = 'rgba(255,250,232,0.9)'; ctx.beginPath();
      for (i = 0; i < D.furrow.length; i++) { if (i % 13 !== 3 && i % 13 !== 10) continue; q = D.furrow[i];
        for (var j = 0; j < 9; j++) { var v = (j / 9 + t * 0.03 + i * 0.13) % 1, yy = 566 + v * v * 270, xx = lerp(lerp(q[0], q[1], 0.5), lerp(q[3], q[2], 0.5), (yy - 562) / 278), tw = 0.5 + 0.5 * Math.sin(t * 3 + j * 2.4 + i); ell(xx, yy, (2 + v * 16) * tw, (0.5 + v * 2.2) * tw); } }
      ctx.fill();
      // the tractor: its long shadow, its dust, then the machine and the egrets that follow it
      var sdt = clamp((trX - sunX) / 500, -1, 1);
      ctx.fillStyle = 'rgba(36,20,8,0.34)'; ctx.beginPath(); ctx.ellipse(trX - 6 * TRS + sdt * 46 * TRS * shLen, TRY + 3 + shLen * 9 * TRS, (64 + shLen * 34) * TRS, (4 + shLen * 9) * TRS, sdt * 0.05, 0, TAU); ctx.fill();
      sprites(dust, SPR.dust, 0.55 * a0); ctx.globalAlpha = a0;
      tractor(ctx, trX); sprites(puff, SPR.smoke, 0.42 * a0); ctx.globalAlpha = a0;
      var es = TRS / 1.9;
      for (i = 0; i < 6; i++) egret(trX - (150 + i * 44) * es + Math.sin(t * 0.6 + i * 1.9) * 12, TRY - 8 + (i % 2) * 16 + (i % 3) * 5, (1.5 + (i % 2) * 0.3) * es, false, i * 1.7);
      egret(trX - 250 * es + Math.sin(t * 0.45) * 90, 568 + Math.sin(t * 0.9) * 12, 1.6 * es, true, 0.3); egret(trX - 400 * es + Math.sin(t * 0.38 + 2) * 80, 552 + Math.sin(t * 0.7 + 1) * 10, 1.3 * es, true, 2.1);
      ctx.globalAlpha = 1;
    }
    // Front, slide 2: green wheat
    if (a1 > 0.01) {
      ctx.globalAlpha = a1; layer(0.78); ground(558, '#86B062', '#3A7848'); ctx.globalAlpha = a1; rowsOf(D.rows, 558, ['#3F7F4E', '#6A9E58'], 0.5 * a1);
      ctx.globalAlpha = a1; wheat(D.wheatG, D.colG, D.earG, false); near(D.blurG); ctx.globalAlpha = 1;
    }
    // Front, slide 3: ripe wheat
    if (a2 > 0.01) {
      ctx.globalAlpha = a2; layer(0.78); ground(558, '#EACF7E', '#B98A30'); ctx.globalAlpha = a2; rowsOf(D.rows, 558, ['#B98A2E', '#DDBB62'], 0.5 * a2);
      ctx.globalAlpha = a2; wheat(D.wheatY, D.colY, D.earY, true); near(D.blurY); ctx.globalAlpha = 1;
    }
    if (a0 < 0.99) {
      // swallows that hunt low over the crop, and a band of light that travels with the gust
      layer(0.9); ctx.globalAlpha = 1 - a0; ctx.fillStyle = 'rgba(26,30,44,0.88)';
      for (i = 0; i < (phone ? 3 : 5); i++) { var sp2 = 0.5 + i * 0.09, sa2 = t * sp2 + i * 2.2, mid = lerp(vx0, vx1, 0.2 + i * 0.16); swallow(mid + Math.sin(sa2) * (vx1 - vx0) * 0.22, 548 + i * 9 + Math.sin(sa2 * 2.1 + i) * 16, 1.3 + (i % 2) * 0.4, Math.cos(sa2) > 0 ? 1 : -1, Math.sin(t * 16 + i)); }
      ctx.globalAlpha = 1;
      g = ctx.createLinearGradient(g1 - 380, 0, g1 + 380, 0); g.addColorStop(0, 'rgba(255,244,196,0)'); g.addColorStop(0.5, 'rgba(255,244,196,' + (0.16 * (1 - a0)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,244,196,0)'); ctx.fillStyle = g; ctx.fillRect(g1 - 380, 556, 760, 300);
    }

    // Light over the whole picture: the grade of the hour, the lane of the sun on the ground, glow, flare, dust, dark edge, grain
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'multiply'; g = ctx.createLinearGradient(0, H * 0.3, 0, H * 0.75); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, P('grade')); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen';
    var yh = oy + sc * ((HZ - CY) * zoom + CY - ptr.y * 5), lane = tri(0.3, 0.1, 0.42);
    ctx.save(); ctx.translate(sx, yh); ctx.scale(1, 2.6); g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.2); g.addColorStop(0, 'rgba(255,206,128,' + lane.toFixed(2) + ')'); g.addColorStop(0.5, 'rgba(255,196,110,' + (lane * 0.3).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,196,110,0)'); ctx.fillStyle = g; ctx.fillRect(-W * 0.2, 0, W * 0.4, W * 0.2); ctx.restore();
    g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R); g.addColorStop(0, 'rgba(255,214,140,' + tri(0.34, 0.2, 0.44).toFixed(2) + ')'); g.addColorStop(0.5, 'rgba(255,196,110,0.07)'); g.addColorStop(1, 'rgba(255,196,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var fs = tri(0.8, 0.4, 1), fxv = W / 2 - sx, fyv = H * 0.52 - sy;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.02); g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.3); g.addColorStop(0, 'rgba(255,226,170,' + (0.3 * fs).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, W * 0.3, 0, TAU); ctx.fill(); ctx.restore();
    [[0.45, 16, '255,210,150', 0.1], [0.82, 44, '190,230,190', 0.05], [1.3, 24, '255,190,140', 0.09], [1.72, 76, '170,200,255', 0.045]].forEach(function (f) {
      var px = sx + fxv * f[0], py = sy + fyv * f[0], rr = f[1] * (W < 861 ? 0.6 : 1); g = ctx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(' + f[2] + ',' + (f[3] * fs * 0.5).toFixed(3) + ')'); g.addColorStop(0.82, 'rgba(' + f[2] + ',' + (f[3] * fs).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + f[2] + ',0)'); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); });
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < D.motes.length; i++) { q = D.motes[i]; var dx = q.x - sx / W, dy = (q.y - sy / H) * 1.3, li = Math.exp(-(dx * dx + dy * dy) / 0.14), al = q.a * (0.22 + li) * (0.62 + 0.38 * Math.sin(t * q.tw + q.ph)); if (al < 0.01) continue;
      ctx.globalAlpha = Math.min(1, al); ctx.drawImage(SPR.mote, (q.x - ptr.x * 0.022 * q.z) * W - q.r, (q.y - ptr.y * 0.012 * q.z) * H - q.r, q.r * 2, q.r * 2); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    g = ctx.createRadialGradient(W / 2, H * 0.56, Math.min(W, H) * 0.46, W / 2, H * 0.56, Math.max(W, H) * 0.8); g.addColorStop(0, 'rgba(30,16,6,0)'); g.addColorStop(1, 'rgba(30,16,6,' + tri(0.36, 0.26, 0.42).toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (grain) { if (!calm && (tick++ % 2 === 0)) { gox = Math.floor(Math.random() * 160); goy = Math.floor(Math.random() * 160); }
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.085; ctx.setTransform(1, 0, 0, 1, -gox, -goy); ctx.fillStyle = grain; ctx.fillRect(gox, goy, cv.width, cv.height);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }

  /* ---------- Size, pointer, frame loop ---------- */
  function size() {
    var b = field.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); phone = W < 861;
    dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = vc.width = Math.round(W * dpr); cv.height = vc.height = Math.round(H * dpr);
    sc = Math.max(W / 1440, H / 810); ox = (W - 1440 * sc) / 2; oy = H - 810 * sc; vx0 = -ox / sc; vx1 = (W - ox) / sc;
    if (!grain) { try { grain = ctx.createPattern(NOISE, 'repeat'); } catch (e) { grain = null; } }
    build(); tabRects = null;
  }
  var tabs = [].slice.call(field.querySelectorAll('.tab')), tabRects = null, glint = null, inView = true, raf = 0, last = 0, ready = false, rz = 0;
  function frame(now) {
    raf = 0; var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (calm) ph = slide;
    else {
      t += dt; step(dt); ph += (slide - ph) * Math.min(1, dt * 2.4); if (Math.abs(slide - ph) < 0.002) ph = slide;
      var idle = now - lastMove > 4000, tx = idle ? Math.sin(t * 0.23) * 0.42 : aim.x, ty = idle ? Math.sin(t * 0.17 + 1.3) * 0.3 : aim.y, k = idle ? 0.02 : 0.07;
      ptr.x += (tx - ptr.x) * k; ptr.y += (ty - ptr.y) * k;
      if (Math.abs(ptr.x - lastPx) > 0.002 || Math.abs(ptr.y - lastPy) > 0.002) { lastPx = ptr.x; lastPy = ptr.y; field.style.setProperty('--px', ptr.x.toFixed(3)); field.style.setProperty('--py', ptr.y.toFixed(3)); }
      if (glint && tabs.length) { if (!tabRects) tabRects = tabs.map(function (el) { return el.getBoundingClientRect(); });
        tabs.forEach(function (el, i) { el.style.setProperty('--gx', (glint.x - tabRects[i].left).toFixed(0) + 'px'); el.style.setProperty('--gy', (glint.y - tabRects[i].top).toFixed(0) + 'px'); }); glint = null; }
    }
    draw();
    if (!ready) { ready = true; field.classList.add('is-alive'); }
    if (!calm && inView && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  size();
  t = 3; for (var w0 = 0; w0 < 240; w0++) { t += 0.06; step(0.06); }   // so that the smoke and the dust are already there in the first frame
  frame(performance.now());
  new MutationObserver(function () { slide = parseInt(field.getAttribute('data-slide') || '0', 10) || 0; if (calm) frame(performance.now()); else kick(); }).observe(field, { attributes: true, attributeFilter: ['data-slide'] });
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { size(); if (calm) frame(performance.now()); else { draw(); kick(); } }, 120); });
  window.addEventListener('scroll', function () { tabRects = null; }, { passive: true });
  document.addEventListener('visibilitychange', kick);
  if (!calm && S.finePointer !== false) field.addEventListener('pointermove', function (e) {
    var b = field.getBoundingClientRect(); aim.x = clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1); aim.y = clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1);
    lastMove = performance.now(); glint = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; kick(); }, { threshold: 0.02 }).observe(field);
  // Test hook: draws 1 frame by hand, for checking the page while its browser tab is in the background.
  window.sceneFrame = function (adv) { if (adv) { t += adv; step(Math.min(adv, 0.05)); ph = slide; } draw(); };
  window.sceneSize = function () { size(); ph = slide; draw(); };
  // Lends the painted village to js/landing-alive.js, for the night band below the hero.
  window.VANScene = { get: function () { return { spr: D.spr, items: D.items, wins: D.wins, poles: D.poles, put: put }; } };
})();
