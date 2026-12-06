/* The home page below the hero, alive, 6 Dec 2026. Tahir approved the test page (concepts/hero-alive.html) on 6 Dec 2026.
   The same treatment as the hero: drawn, more real, moving. This file only adds pictures behind and around the words.
   1. The crop wheel band: the same village at night. Stars, a crescent moon, lamps in the windows, fireflies, a falling star.
      (Tahir, 6 Dec 2026: keep the night village. This replaces the plain dark band of 3 Dec 2026.)
   2. The wheat band: a living drawn wheat field in low sun. It replaces the photograph. No credit line is shown.
   3. The footer: a quiet sky of stars.
   The soil drawings, the packs, the 6 steps and the batch card move with CSS only (css/landing-alive.css).
   Calm mode (reduced motion): 1 still frame for each picture. Each picture is drawn only while it is on the screen.
   Loads after js/landing-field.js, which lends its painted village (window.VANScene). */
(function () {
  'use strict';
  var S = window.VANSite || {}, calm = !!S.calm, TAU = Math.PI * 2, scenes = [], raf = 0, last = 0, T = 0;
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, k) { var A = hex(a), B = hex(b); return 'rgb(' + Math.round(lerp(A[0], B[0], k)) + ',' + Math.round(lerp(A[1], B[1], k)) + ',' + Math.round(lerp(A[2], B[2], k)) + ')'; }
  function soft(r, g, b) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)'); gr.addColorStop(0.4, 'rgba(' + r + ',' + g + ',' + b + ',0.5)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
  }
  var GLOW = soft(255, 196, 96), FLY = soft(200, 236, 120), MOTE = soft(255, 236, 190), CLOUD = soft(70, 86, 96);
  var MOON = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 96; var x = c.getContext('2d');
    x.fillStyle = '#F4EEDC'; x.beginPath(); x.arc(48, 48, 34, 0, TAU); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(62, 40, 31, 0, TAU); x.fill(); return c;
  })();
  function progress(el) { var b = el.getBoundingClientRect(), vh = window.innerHeight; return clamp((vh - b.top) / (vh + b.height), 0, 1); }

  /* ---------- 1 and 3. The field at night ---------- */
  function NightField(host, o) {
    var cv = document.createElement('canvas'); cv.className = 'nf'; cv.setAttribute('aria-hidden', 'true'); host.insertBefore(cv, host.firstChild);
    var g = cv.getContext('2d'); if (!g) return null;
    var W = 1, H = 1, dpr = 1, hz = 0, sk = 1, stars = [], flies = [], clouds = [], wins = [], sil = null, silH = 0, shoot = null, nextShoot = 5, r = rng(o.seed || 7);
    function silhouette() {
      sil = null; wins = []; if (!o.skyline) return;
      var V = window.VANScene && window.VANScene.get(), c = document.createElement('canvas'), x = c.getContext('2d'), q = rng(31), i, c0 = W < 861 ? 560 : 720;
      sk = clamp(W / 1440, 0.5, 1.3) * 0.74; silH = Math.ceil(176 * sk);
      c.width = Math.round(W * dpr); c.height = Math.round(silH * dpr);
      x.setTransform(dpr * sk, 0, 0, dpr * sk, dpr * (W / 2 - c0 * sk), dpr * (silH - 6) - 474 * dpr * sk);
      x.fillStyle = '#000'; x.beginPath();
      for (i = 0; i < 150; i++) { var ex = -1200 + i * 26 + q() * 18; x.moveTo(ex + 20, 468); x.ellipse(ex, 466 + q() * 4, 10 + q() * 14, 5 + q() * 8, 0, 0, TAU); }
      x.rect(-1400, 468, 4200, 20); x.fill();
      if (V) {
        x.strokeStyle = '#000'; x.lineWidth = 2.4; x.beginPath(); V.poles.forEach(function (px) { x.moveTo(px, 474); x.lineTo(px, 412); x.moveTo(px - 11, 417); x.lineTo(px + 11, 417); }); x.stroke();
        x.lineWidth = 0.9; x.beginPath(); for (i = 0; i < V.poles.length - 1; i++) { x.moveTo(V.poles[i], 416); x.quadraticCurveTo((V.poles[i] + V.poles[i + 1]) / 2, 436, V.poles[i + 1], 416); } x.stroke();
        V.items.forEach(function (it) { V.put(x, V.spr[it.s], it.x, 475, 0, it.k); });
        wins = V.wins.map(function (w, j) { return [W / 2 + (w[0] - c0) * sk, (w[1] - 474) * sk, w[2] * sk, (j * 7919) % 3 !== 0, j * 2.3]; });
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
      var gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, 'rgba(22,32,34,0.95)'); gr.addColorStop(1, 'rgba(9,14,12,0.97)'); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
      sil = c;
    }
    function size() {
      var b = host.getBoundingClientRect(), i, n; W = Math.max(1, b.width); H = Math.max(1, b.height); dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); hz = o.skyline ? H - Math.max(50, H * 0.12) : H;
      r = rng(o.seed || 7); stars = []; n = Math.round(W * H / (o.skyline ? 2300 : 3600));
      for (i = 0; i < n; i++) { var y = Math.pow(r(), 1.5) * hz; stars.push({ x: r() * W, y: y, r: r() < 0.06 ? 1.2 + r() * 0.8 : 0.3 + r() * 0.75, a: 0.35 + r() * 0.65, sp: 0.5 + r() * 2.4, p: r() * TAU, warm: r() < 0.18 }); }
      flies = []; if (o.skyline) for (i = 0; i < (W < 861 ? 10 : 24); i++) flies.push({ x: r() * W, y: hz - 46 + r() * (H - hz + 30), p: r() * TAU, sp: 0.5 + r() * 0.9, ax: 16 + r() * 34, ay: 6 + r() * 14 });
      clouds = []; for (i = 0; i < 3; i++) clouds.push({ x: r() * W, y: hz * (0.25 + r() * 0.5), w: 200 + r() * 260, h: 20 + r() * 20, v: 3 + r() * 4 });
      silhouette();
    }
    function draw(t, dt) {
      var i, q, gr, pr = calm ? 0.5 : progress(host), py = (pr - 0.5);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (o.skyline) {
        gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#0A0F14'); gr.addColorStop(0.6, '#101A1E'); gr.addColorStop(1, '#1B2220'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.save(); g.translate(W * 0.76, hz); g.scale(1, 0.5); gr = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.4); gr.addColorStop(0, 'rgba(216,140,58,0.26)'); gr.addColorStop(1, 'rgba(216,140,58,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, W * 0.4, Math.PI, TAU); g.fill(); g.restore();
      } else g.clearRect(0, 0, W, H);
      if (o.lamp) { var le = host.querySelector(o.lamp); if (le) { var hb = host.getBoundingClientRect(), lb = le.getBoundingClientRect(), lx = lb.left - hb.left + lb.width / 2, ly = lb.top - hb.top + lb.height / 2, lr = lb.width * 0.95, la = 0.2 + 0.04 * Math.sin(t * 0.6);
        gr = g.createRadialGradient(lx, ly, lb.width * 0.3, lx, ly, lr); gr.addColorStop(0, 'rgba(222,150,56,' + la.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(222,150,56,0)'); g.fillStyle = gr; g.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); } }
      // stars
      for (i = 0; i < stars.length; i++) { q = stars[i]; var a = q.a * (0.55 + 0.45 * Math.sin(t * q.sp + q.p)) * (o.skyline ? 1 : 0.7), sy = q.y + py * 26;
        g.globalAlpha = a; g.fillStyle = q.warm ? '#FFE2B0' : '#E8F0F4';
        if (q.r < 0.9) g.fillRect(q.x, sy, q.r * 1.6, q.r * 1.6); else { g.beginPath(); g.arc(q.x, sy, q.r, 0, TAU); g.fill(); g.globalAlpha = a * 0.3; g.fillRect(q.x - q.r * 4, sy - 0.3, q.r * 8, 0.6); g.fillRect(q.x - 0.3, sy - q.r * 4, 0.6, q.r * 8); } }
      g.globalAlpha = 1;
      // a falling star, now and then
      if (!calm) { nextShoot -= dt; if (nextShoot < 0 && !shoot) { shoot = { x: W * (0.25 + Math.random() * 0.6), y: hz * (0.06 + Math.random() * 0.3), l: 0 }; nextShoot = 9 + Math.random() * 9; }
        if (shoot) { shoot.l += dt / 0.8; var hx = shoot.x - shoot.l * 220, hy = shoot.y + shoot.l * 96, fa = Math.sin(Math.PI * Math.min(1, shoot.l));
          gr = g.createLinearGradient(hx, hy, hx + 130, hy - 57); gr.addColorStop(0, 'rgba(255,250,236,' + (0.9 * fa).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,250,236,0)'); g.strokeStyle = gr; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 130, hy - 57); g.stroke(); if (shoot.l >= 1) shoot = null; } }
      if (o.moon) { var mx = W * (W < 861 ? 0.84 : o.moon[0]), my = H * (W < 861 ? 0.455 : o.moon[1]) + py * 18, ms = W < 861 ? 30 : 44;
        gr = g.createRadialGradient(mx, my, 0, mx, my, ms * 3.4); gr.addColorStop(0, 'rgba(206,220,224,0.16)'); gr.addColorStop(1, 'rgba(206,220,224,0)'); g.fillStyle = gr; g.fillRect(mx - ms * 3.4, my - ms * 3.4, ms * 6.8, ms * 6.8);
        g.save(); g.translate(mx, my); g.rotate(-0.5); g.drawImage(MOON, -ms / 2, -ms / 2, ms, ms); g.restore(); }
      if (o.skyline) {
        for (i = 0; i < clouds.length; i++) { q = clouds[i]; if (!calm) { q.x += q.v * dt; if (q.x - q.w > W) q.x = -q.w; } g.globalAlpha = 0.34; g.drawImage(CLOUD, q.x - q.w, q.y - q.h, q.w * 2, q.h * 2); }
        g.globalAlpha = 1;
        // the dark field, the mist on it, the village against the sky
        var top = hz + py * -14;
        gr = g.createLinearGradient(0, top, 0, H); gr.addColorStop(0, '#0E1512'); gr.addColorStop(1, '#070A08'); g.fillStyle = gr; g.fillRect(0, top, W, H - top + 2);
        g.strokeStyle = 'rgba(190,210,200,0.05)'; g.lineWidth = 1; g.beginPath(); for (i = -14; i <= 14; i++) { g.moveTo(W / 2 + i * 26, top + 4); g.lineTo(W / 2 + i * 170, H); } g.stroke();
        if (sil) g.drawImage(sil, 0, top + 6 - silH, W, silH);
        for (i = 0; i < wins.length; i++) { q = wins[i]; if (!q[3]) continue; var fl = 0.82 + 0.18 * Math.sin(t * 2.1 + q[4]) * Math.sin(t * 0.7 + q[4] * 2), wy = top + q[1];
          g.globalAlpha = 0.5 * fl; g.drawImage(GLOW, q[0] - 12 * q[2], wy - 12 * q[2], 24 * q[2], 24 * q[2]);
          g.globalAlpha = fl; g.fillStyle = '#FFD27A'; g.fillRect(q[0] - 2.8 * q[2], wy - 3.2 * q[2], 5.6 * q[2], 6.4 * q[2]); }
        g.globalAlpha = 1;
        gr = g.createLinearGradient(0, top - 40, 0, top + 30); gr.addColorStop(0, 'rgba(150,172,170,0)'); gr.addColorStop(0.6, 'rgba(150,172,170,0.1)'); gr.addColorStop(1, 'rgba(150,172,170,0)'); g.fillStyle = gr; g.fillRect(0, top - 40, W, 70);
        g.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) { q = flies[i]; var on = Math.pow(Math.max(0, Math.sin(t * q.sp + q.p)), 3), fx = q.x + Math.sin(t * 0.31 + q.p) * q.ax + Math.sin(t * 0.83 + q.p * 2) * 6, fy = q.y + Math.cos(t * 0.27 + q.p * 1.3) * q.ay + py * -20;
          if (on < 0.02) continue; g.globalAlpha = on * 0.9; g.drawImage(FLY, fx - 7, fy - 7, 14, 14); g.globalAlpha = on; g.fillStyle = '#F4FFC8'; g.fillRect(fx - 0.8, fy - 0.8, 1.6, 1.6); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
    }
    size();
    return { el: host, cv: cv, size: size, draw: draw };
  }

  /* ---------- 2. The living wheat band ---------- */
  function blurStalk(stem, ear, bend) {
    var c = document.createElement('canvas'); c.width = 300; c.height = 600;
    var x = c.getContext('2d'); x.shadowColor = stem; x.shadowBlur = 18; x.shadowOffsetX = 1000; x.lineCap = 'round';
    x.strokeStyle = stem; x.lineWidth = 15; x.beginPath(); x.moveTo(-850, 600); x.quadraticCurveTo(-850 + bend * 0.3, 330, -850 + bend, 150); x.stroke();
    x.shadowColor = ear; x.strokeStyle = ear; x.lineWidth = 34; x.beginPath(); x.moveTo(-850 + bend, 150); x.quadraticCurveTo(-850 + bend * 1.6, 60, -850 + bend * 2.4 + 20, 130); x.stroke(); return c;
  }
  function WheatBand(fig) {
    var cv = document.createElement('canvas'); cv.className = 'wb'; cv.setAttribute('aria-hidden', 'true');
    var img = fig.querySelector('img'); if (img && img.nextSibling) fig.insertBefore(cv, img.nextSibling); else fig.appendChild(cv);
    var g = cv.getContext('2d'); if (!g) return null;
    var W = 1, H = 1, dpr = 1, bands = [], motes = [], trees = [], g1 = 0, g2 = 0, tt = 0;
    var NEAR = [blurStalk('#8A6420', '#E3BC62', 44), blurStalk('#7A561A', '#EBC86E', -36)];
    function wind(x, p) { var a = (x - g1) / (W * 0.2), b = (x - g2) / (W * 0.15); return 0.05 * Math.sin(tt * 1.3 + p) + 0.05 * Math.sin(x * 0.006 - tt * 1.1) + 0.22 * Math.exp(-a * a) * (0.85 + 0.15 * Math.sin(tt * 5 + p)) + 0.13 * Math.exp(-b * b); }
    function size() {
      var b = fig.getBoundingClientRect(), r = rng(1907), i, k; W = Math.max(1, b.width); H = Math.max(1, b.height); dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); bands = [];
      var dens = clamp(W / 1440, 0.34, 1.5), ST = ['#8E6A22', '#B98A2E', '#C99A3B', '#D9B45A'];
      for (k = 0; k < 6; k++) {
        var u = k / 5, yb = lerp(H * 0.63, H * 1.12, Math.pow(u, 1.25)), h = lerp(H * 0.045, H * 0.86, Math.pow(u, 1.7)), n = Math.round(lerp(330, 44, Math.pow(u, 0.7)) * dens), cols = [[], [], [], []], hzk = (1 - u) * 0.62;
        for (i = 0; i < n; i++) { var bh = h * (0.7 + 0.6 * r()); cols[Math.floor(r() * 4)].push({ x: -60 + r() * (W + 120), y: yb + (r() - 0.5) * h * 0.24, h: bh, lean: (r() - 0.5) * bh * 0.4, ear: r() < 0.66, lf: r() < 0.5 ? -1 : 1, p: r() * TAU, tx: 0, ty: 0, ex: 0, ey: 0 }); }
        bands.push({ u: u, cols: cols, lw: lerp(0.8, 4.8, u), earW: lerp(1.6, 11, u), earL: lerp(3, 44, u), par: lerp(4, 46, u), c: ST.map(function (c) { return mix(mix(c, '#5A3C10', u * 0.5), '#F2CC86', hzk); }), ear: mix('#E2BC62', '#FBDFA0', hzk), core: mix('#FFF0BE', '#FFF6D8', hzk) });
      }
      motes = []; for (i = 0; i < (W < 861 ? 26 : 70); i++) { var big = r() < 0.14, z = 0.3 + r() * 0.7; motes.push({ x: r() * 1.2 - 0.1, y: 0.1 + r() * 0.8, z: z, r: big ? 8 + r() * 14 : (0.9 + r() * 2.2) * z, a: big ? 0.05 + r() * 0.06 : 0.3 + r() * 0.5, p: r() * TAU, tw: 0.4 + r() * 1.3, vx: (0.005 + r() * 0.014) * z, vy: -0.002 - r() * 0.006 }); }
      trees = []; for (i = 0; i < 90; i++) trees.push([-40 + i * (W + 80) / 90 + r() * 14, r() * 5, 8 + r() * 16, 4 + r() * 10, r() < 0.1]);
    }
    function draw(t, dt) {
      var i, c, b, q, w, list, gr, pr = calm ? 0.5 : progress(fig), py = pr - 0.5, sx = W * (W < 861 ? 0.7 : 0.72), sy = H * 0.5 + py * 40, hzy = H * 0.63 - py * 6;
      tt = t; g1 = -W * 0.3 + ((t * 0.142) % 1) * W * 1.6; g2 = -W * 0.3 + (((t + 4) * 0.091) % 1) * W * 1.6;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      gr = g.createLinearGradient(0, 0, 0, hzy); gr.addColorStop(0, '#EBD9B4'); gr.addColorStop(0.55, '#F6CC84'); gr.addColorStop(1, '#F2A04C'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      gr = g.createRadialGradient(sx, sy, 0, sx, sy, W * 0.34); gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(0.14, 'rgba(255,206,110,0.8)'); gr.addColorStop(0.5, 'rgba(250,170,74,0.24)'); gr.addColorStop(1, 'rgba(250,170,74,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      gr = g.createRadialGradient(sx, sy, 20, sx, sy, W * 0.6); gr.addColorStop(0, 'rgba(255,236,180,0.22)'); gr.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = gr; g.beginPath();
      for (i = 0; i < 14; i++) { var an = i * TAU / 14 + t * 0.012 + (i % 3) * 0.07, wd = (0.03 + (i % 4) * 0.012) * (0.8 + 0.2 * Math.sin(t * 0.4 + i * 1.9)); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(an - wd) * W * 0.62, sy + Math.sin(an - wd) * W * 0.62); g.lineTo(sx + Math.cos(an + wd) * W * 0.62, sy + Math.sin(an + wd) * W * 0.62); g.closePath(); } g.fill();
      gr = g.createRadialGradient(sx, sy, 0, sx, sy, 46); gr.addColorStop(0, '#FFFBEC'); gr.addColorStop(0.58, '#FFF2C6'); gr.addColorStop(0.74, 'rgba(255,196,96,0.9)'); gr.addColorStop(1, 'rgba(255,196,96,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, 46, 0, TAU); g.fill();
      // the far edge, in the haze
      g.fillStyle = 'rgba(150,116,70,0.72)'; g.beginPath(); for (i = 0; i < trees.length; i++) { q = trees[i]; g.moveTo(q[0] + q[2], hzy - q[1]); g.ellipse(q[0], hzy - q[1] - (q[4] ? 12 : 0), q[4] ? 3 : q[2], q[4] ? 16 : q[3], 0, 0, TAU); } g.rect(0, hzy - 3, W, 6); g.fill();
      gr = g.createLinearGradient(0, hzy - 50, 0, hzy + 8); gr.addColorStop(0, 'rgba(246,190,110,0)'); gr.addColorStop(1, 'rgba(246,190,110,0.62)'); g.fillStyle = gr; g.fillRect(0, hzy - 50, W, 58);
      gr = g.createLinearGradient(0, hzy, 0, H); gr.addColorStop(0, '#EDC66E'); gr.addColorStop(1, '#8A5E1C'); g.fillStyle = gr; g.fillRect(0, hzy, W, H - hzy);
      // the wheat, far to near
      g.lineCap = 'round';
      for (b = 0; b < bands.length; b++) {
        var B = bands[b], oy = -py * B.par;
        for (c = 0; c < 4; c++) { list = B.cols[c]; g.beginPath();
          for (i = 0; i < list.length; i++) { q = list[i]; w = wind(q.x, q.p); var by = q.y + oy; q.tx = q.x + q.lean + w * q.h; q.ty = by - q.h * (1 - 0.3 * w);
            g.moveTo(q.x, by); g.quadraticCurveTo(q.x + q.lean * 0.2 + w * q.h * 0.2, by - q.h * 0.6, q.tx, q.ty);
            if (!q.ear) { var lx = q.x + q.lean * 0.3 + w * q.h * 0.1, ly = by - q.h * 0.5, f = q.h / 150; g.moveTo(lx, ly); g.quadraticCurveTo(lx + 26 * f * q.lf + w * 20 * f, ly - 34 * f, lx + 46 * f * q.lf + w * 44 * f, ly - 20 * f); } }
          g.strokeStyle = B.c[c]; g.lineWidth = B.lw; g.stroke(); }
        g.beginPath();
        for (c = 0; c < 4; c++) { list = B.cols[c]; for (i = 0; i < list.length; i++) { q = list[i]; if (!q.ear) continue; w = wind(q.x, q.p); var sg = q.lean < 0 ? -1 : 1; q.ex = q.tx + sg * B.earL * 0.7 + w * B.earL * 1.2; q.ey = q.ty + B.earL * 0.32; g.moveTo(q.tx, q.ty); g.quadraticCurveTo((q.tx + q.ex) / 2, q.ty - B.earL * 0.55, q.ex, q.ey); } }
        g.strokeStyle = B.ear; g.lineWidth = B.earW; g.stroke();
        if (b >= 2) {   // the sun behind the ears: a bright core, and the beard of each ear
          g.strokeStyle = B.core; g.globalAlpha = 0.5; g.lineWidth = B.earW * 0.34; g.stroke(); g.globalAlpha = 1;
          g.beginPath();
          for (c = 0; c < 4; c++) { list = B.cols[c]; for (i = 0; i < list.length; i++) { q = list[i]; if (!q.ear) continue; var dx = q.ex - q.tx, dy = q.ey - q.ty;
            for (var j = -1; j <= 1; j++) { g.moveTo(q.tx + dx * 0.5, q.ty + dy * 0.5); g.lineTo(q.ex + dx * 0.5 - dy * 0.3 * j, q.ey + dy * 0.5 + dx * 0.3 * j - B.earL * 0.12); } } }
          g.strokeStyle = B.ear; g.lineWidth = Math.max(0.6, B.lw * 0.22); g.stroke();
        }
      }
      // stalks next to the camera, out of focus
      (W < 861 ? [[-0.02, 0.6, 0, -0.08], [1.02, 0.64, 1, 0.09]] : [[0.03, 0.9, 0, -0.08], [0.2, 0.66, 1, 0.05], [0.9, 0.74, 0, -0.04], [0.99, 0.95, 1, 0.09]]).forEach(function (n, j) { var x = W * n[0], k = n[1] * H / 520, wv = wind(x, j * 2.1); g.save(); g.translate(x, H + 40 - py * 70); g.rotate(n[3] + wv * 0.5); g.scale(k, k); g.drawImage(NEAR[n[2]], -150, -600); g.restore(); });
      // a band of light that travels with the gust, the glow of the sun, dust in the light, a dark edge
      gr = g.createLinearGradient(g1 - W * 0.25, 0, g1 + W * 0.25, 0); gr.addColorStop(0, 'rgba(255,244,196,0)'); gr.addColorStop(0.5, 'rgba(255,244,196,0.16)'); gr.addColorStop(1, 'rgba(255,244,196,0)'); g.fillStyle = gr; g.fillRect(g1 - W * 0.25, hzy, W * 0.5, H - hzy);
      g.globalCompositeOperation = 'screen'; gr = g.createRadialGradient(sx, sy, 0, sx, sy, W * 0.5); gr.addColorStop(0, 'rgba(255,208,130,0.5)'); gr.addColorStop(0.5, 'rgba(255,190,104,0.1)'); gr.addColorStop(1, 'rgba(255,190,104,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      for (i = 0; i < motes.length; i++) { q = motes[i]; if (!calm) { q.x += (q.vx + Math.sin(t * 0.21 + q.p) * 0.002) * dt; q.y += (q.vy + Math.sin(t * 0.5 + q.p * 2) * 0.004) * dt; if (q.x > 1.1) q.x = -0.1; if (q.y < 0.02) { q.y = 0.96; q.x = Math.random() * 1.2 - 0.1; } }
        var mdx = q.x - sx / W, mdy = (q.y - sy / H) * 0.6, li = Math.exp(-(mdx * mdx + mdy * mdy) / 0.1), al = q.a * (0.2 + li) * (0.62 + 0.38 * Math.sin(t * q.tw + q.p)); if (al < 0.01) continue;
        g.globalAlpha = Math.min(1, al); g.drawImage(MOTE, q.x * W - q.r, q.y * H - q.r, q.r * 2, q.r * 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      gr = g.createRadialGradient(W / 2, H * 0.5, H * 0.5, W / 2, H * 0.5, Math.max(W * 0.62, H)); gr.addColorStop(0, 'rgba(40,20,6,0)'); gr.addColorStop(1, 'rgba(40,20,6,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    size(); fig.classList.add('is-alive');
    return { el: fig, cv: cv, size: size, draw: draw };
  }

  /* ---------- Start, and draw only what is on the screen ---------- */
  function add(s) { if (!s) return; s.on = false; scenes.push(s);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { s.on = en[0].isIntersecting; if (s.on) { if (calm) s.draw(T, 0); else kick(); } }, { rootMargin: '80px' }).observe(s.el); else s.on = true; }
  function frame(now) {
    raf = 0; var dt = Math.min(0.05, (now - last) / 1000), any = false; last = now; T += dt;
    for (var i = 0; i < scenes.length; i++) if (scenes[i].on) { scenes[i].draw(T, dt); any = true; }
    if (any && !calm && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  var crops = document.getElementById('crops'), pb = document.querySelector('.pbreak--quiet'), foot = document.querySelector('.footer');
  T = 20;
  try {
    if (crops) add(NightField(crops, { skyline: true, moon: [0.48, 0.2], lamp: '.crops__wheel svg', seed: 7 }));
    if (pb) add(WheatBand(pb));
    if (foot) add(NightField(foot, { skyline: false, seed: 23 }));
  } catch (e) { if (window.console) console.error(e); }
  scenes.forEach(function (s) { s.draw(T, 0); });
  var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { scenes.forEach(function (s) { s.size(); s.draw(T, 0); }); kick(); }, 320); });
  document.addEventListener('visibilitychange', kick);
  // Test hook: draws every picture once by hand, for checking the page while its browser tab is in the background.
  window.pageFrame = function (adv) { T += adv || 0; scenes.forEach(function (s) { s.draw(T, Math.min(adv || 0, 0.05)); }); return scenes.length; };
})();
