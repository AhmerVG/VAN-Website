/* Vital Urea: a 3D cut-away of the soil that shows the steps nitrogen and sulfur go through after the first irrigation.
   Drawn with three.js (r128). Every step shown rests on the mechanism brief of 4 Dec 2026
   (Audits 1 Dec 2026 / Text review 4 Dec 2026 / vital-urea-3d-scene-mechanism-brief.md), ruling 69:
   - ammonia leaves only from the soil surface and the top few cm, over days;
   - urea becomes ammonium in days, ammonium becomes nitrate in weeks; roots take up ammonium and nitrate;
   - nitrate moves below the roots with later irrigation water;
   - fine sulfur stays where the granule was, oxidises to sulfate over weeks to months, and roots take up sulfate;
   - BOTH granules are drawn with the same nitrogen losses. The only differences drawn are the release over
     several days (VAN field observation) and the sulfur. No pH zone, no phosphorus or zinc.
   Markup: <div class="vus" data-vus> holding .vus__stage, .vus__go, .vus__range (0..1000), .vus__cap.
   If WebGL is not available the element keeps whatever fallback it holds. */
(function () {
  'use strict';
  var roots = [].slice.call(document.querySelectorAll('[data-vus]'));
  if (!roots.length || !window.THREE) return;
  var calm = document.documentElement.classList.contains('calm');

  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(x) { x = clamp(x); return x * x * (3 - 2 * x); }

  function soilTexture(seed) {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'), r = rnd(seed), i;
    g.fillStyle = '#7b5b3d'; g.fillRect(0, 0, 256, 256);
    for (i = 0; i < 5200; i++) {
      var v = Math.floor(r() * 40), a = 0.10 + r() * 0.25;
      g.fillStyle = r() > 0.5 ? 'rgba(' + (40 + v) + ',' + (26 + v) + ',' + (14 + v) + ',' + a + ')' : 'rgba(' + (170 + v) + ',' + (140 + v) + ',' + (100 + v) + ',' + (a * 0.6) + ')';
      g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 3.2, 0, 6.3); g.fill();
    }
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.4); return t;
  }

  var COL = { urea: 0xffffff, ammonium: 0x2f7fd8, nitrate: 0x8a3fc0, ammonia: 0x9aa4aa, sulfur: 0xe9c21a, sulfate: 0x7fc24a };
  var W = 6, H = 4.2, D = 2.6, ZF = D / 2 + 0.04;
  var G = { x: 1.0, y: -0.20 };                    // the granule lies in the top of the soil
  // timeline: 0 to 0.12 hours, 0.12 to 0.45 days, 0.45 to 0.80 weeks, 0.80 to 1 weeks to months
  var T_IRR = 0.10, T_IRR2 = 0.64, T_S = 0.80;

  function Block(kind, seed) {
    var g = new THREE.Group(), r = rnd(seed), i;
    this.group = g; this.kind = kind;
    var soil = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), new THREE.MeshStandardMaterial({ map: soilTexture(seed), roughness: 1 }));
    soil.position.y = -H / 2; g.add(soil);
    var top = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.10, D + 0.02), new THREE.MeshStandardMaterial({ color: 0x8c6a45, roughness: 1 }));
    g.add(top);
    this.wet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0x2b1c10, transparent: true, opacity: 0 }));
    this.wet.position.set(0, -H / 2, D / 2 + 0.01); g.add(this.wet);
    var green = new THREE.MeshStandardMaterial({ color: 0x4f8a3c, roughness: 0.8 });
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.7, 10), green); stem.position.set(-0.9, 0.85, ZF - 0.3); g.add(stem);
    for (i = 0; i < 5; i++) {
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), green), side = i % 2 ? 1 : -1;
      leaf.scale.set(1.0, 0.07, 0.24); leaf.position.set(-0.9 + side * 0.42, 0.55 + i * 0.27, ZF - 0.3); leaf.rotation.z = side * (0.55 - i * 0.05); g.add(leaf);
    }
    this.roots = [];
    var rootMat = new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.9 });
    var ends = [[-2.4, -2.4], [-1.5, -3.2], [-0.4, -3.0], [0.7, -2.6], [1.7, -1.9], [2.2, -1.1]];
    for (i = 0; i < ends.length; i++) {
      var e = ends[i];
      var curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9, -0.02, ZF), new THREE.Vector3(lerp(-0.9, e[0], 0.35) + (r() - 0.5) * 0.3, e[1] * 0.3, ZF),
        new THREE.Vector3(lerp(-0.9, e[0], 0.7) + (r() - 0.5) * 0.3, e[1] * 0.7, ZF), new THREE.Vector3(e[0], e[1], ZF)]);
      this.roots.push(curve);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.035 - i * 0.002, 6, false), rootMat));
    }
    // the granule: plain urea is white; Vital Urea is white urea under a yellow coat of fine sulfur
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    this.core.position.set(G.x, G.y, ZF + 0.22); g.add(this.core);
    this.sulfur = [];
    if (kind === 'coated') {
      this.coat = new THREE.Mesh(new THREE.SphereGeometry(0.29, 28, 20), new THREE.MeshStandardMaterial({ color: COL.sulfur, roughness: 0.95, transparent: true }));
      this.coat.position.copy(this.core.position); g.add(this.coat);
      for (i = 0; i < 24; i++) {
        var a = r() * 6.28, d = 0.05 + r() * 0.30;
        var m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: COL.sulfur, transparent: true }));
        var home = new THREE.Vector3(G.x + Math.cos(a) * d, G.y - Math.abs(Math.sin(a)) * d * 0.8, ZF + 0.12 + r() * 0.2);
        m.position.copy(home); m.visible = false; g.add(m);
        var q = { m: m, home: home, show: 0.10 + r() * 0.30, ox: i < 8 ? T_S + (i / 8) * 0.10 : 9 };
        if (i < 8) { q.curve = this.roots[4 + (i % 2)]; q.at = 0.35 + r() * 0.4; }
        this.sulfur.push(q);
      }
    }
    // nitrogen: 40 particles, the same fates in both blocks (ruling 69)
    this.parts = [];
    var N = 40, FATES = [];
    for (i = 0; i < N; i++) FATES.push(i < 5 ? 'air' : i < 13 ? 'deep' : i < 18 ? 'held' : 'root');
    for (i = 0; i < N; i++) {
      var fate = FATES[i];
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshBasicMaterial({ color: COL.urea, transparent: true }));
      var early = fate === 'deep' || fate === 'air';
      var tr = kind === 'plain' ? 0.035 + r() * 0.05 : (early ? 0.08 + r() * 0.12 : 0.08 + r() * 0.32);   // coated: over several days
      var rest = new THREE.Vector3(G.x + (r() - 0.5) * 3.0, fate === 'air' ? -0.12 - r() * 0.2 : -0.45 - r() * 1.5, ZF + 0.14 + r() * 0.1);
      var th = tr + 0.09 + r() * 0.10;                        // urea becomes ammonium, days
      var tn = Math.max(th + 0.12, 0.47 + r() * 0.12);        // ammonium becomes nitrate, weeks
      var o = { m: p, fate: fate, tr: tr, rest: rest, th: th, tn: tn, ph: r() * 6 };
      if (fate === 'root') { o.curve = this.roots[i % this.roots.length]; o.at = 0.4 + r() * 0.5; o.tu = Math.max(th + 0.05, 0.42 + r() * 0.40); o.asNitrate = i % 2 === 0; }
      if (fate === 'deep') o.tl = Math.max(tn + 0.02, T_IRR2 + r() * 0.05);
      p.visible = false; g.add(p); this.parts.push(o);
    }
    this.drops = [];
    var dm = new THREE.MeshBasicMaterial({ color: 0x7fb6e6, transparent: true, opacity: 0.8 });
    for (i = 0; i < 46; i++) {
      var dp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), dm); dp.scale.y = 2.6;
      dp.userData = { x: (r() - 0.5) * W * 0.95, z: (r() - 0.5) * D * 0.8, ph: r() }; g.add(dp); this.drops.push(dp);
    }
  }
  var tmp = new THREE.Vector3();
  Block.prototype.set = function (T) {
    var i, k = this.kind;
    var wet = smooth(T / T_IRR);
    this.wet.material.opacity = 0.34 * wet; this.wet.scale.y = Math.max(0.001, wet); this.wet.position.y = -H * wet / 2;
    var irr1 = T > 0.001 && T < T_IRR + 0.02, irr2 = T > T_IRR2 && T < T_IRR2 + 0.09;
    for (i = 0; i < this.drops.length; i++) {
      var d = this.drops[i], f = ((irr1 ? T / (T_IRR + 0.02) : (T - T_IRR2) / 0.09) * 3 + d.userData.ph) % 1;
      d.visible = irr1 || irr2; d.position.set(d.userData.x, lerp(3.0, 0.05, f), d.userData.z);
    }
    var gone = k === 'plain' ? smooth((T - 0.03) / 0.06) : smooth((T - 0.08) / 0.34);
    this.core.scale.setScalar(Math.max(0.001, 1 - gone)); this.core.visible = gone < 0.98;
    if (k === 'coated') {
      this.coat.material.opacity = 1 - smooth((T - 0.08) / 0.22); this.coat.visible = this.coat.material.opacity > 0.02;
      for (i = 0; i < this.sulfur.length; i++) {
        var s = this.sulfur[i]; s.m.visible = T > s.show;
        var u = (T - s.ox) / 0.14;
        if (u <= 0) { s.m.position.copy(s.home); s.m.material.color.setHex(COL.sulfur); s.m.material.opacity = 1; s.m.scale.setScalar(1); }
        else if (u < 1) {
          s.m.material.color.setHex(COL.sulfate); s.m.scale.setScalar(0.8);
          if (u < 0.5) { s.curve.getPoint(s.at, tmp); var e = smooth(u * 2); s.m.position.set(lerp(s.home.x, tmp.x, e), lerp(s.home.y, tmp.y, e), ZF + 0.14); }
          else { s.curve.getPoint(lerp(s.at, 0, smooth((u - 0.5) * 2)), tmp); s.m.position.set(tmp.x, tmp.y, ZF + 0.14); }
          s.m.material.opacity = u > 0.85 ? (1 - u) / 0.15 : 1;
        } else s.m.visible = false;
      }
    }
    for (i = 0; i < this.parts.length; i++) {
      var q = this.parts[i], m = q.m;
      if (T < q.tr) { m.visible = false; continue; }
      m.visible = true; m.material.opacity = 1;
      var down = smooth((T - q.tr) / 0.06);
      m.position.set(lerp(G.x, q.rest.x, down), lerp(G.y, q.rest.y, down), q.rest.z);
      var col = T < q.th ? COL.urea : T < q.tn ? COL.ammonium : COL.nitrate;
      if (q.fate === 'air') {
        var a = (T - q.th) / 0.10;
        if (a > 0) { col = COL.ammonia; m.position.y = lerp(q.rest.y, 2.4, a); m.position.x = q.rest.x + Math.sin(a * 8 + q.ph) * 0.12; m.material.opacity = 1 - smooth((a - 0.6) / 0.4); if (a >= 1) m.visible = false; }
      } else if (q.fate === 'held') {
        col = T < q.th ? COL.urea : COL.ammonium;
      } else if (q.fate === 'root') {
        if (!q.asNitrate && T >= q.th) col = COL.ammonium;
        var u2 = (T - Math.max(q.tu, q.asNitrate ? q.tn : q.th)) / 0.12;
        if (u2 > 0 && u2 < 1) {
          if (u2 < 0.5) { q.curve.getPoint(q.at, tmp); var e2 = smooth(u2 * 2); m.position.set(lerp(q.rest.x, tmp.x, e2), lerp(q.rest.y, tmp.y, e2), ZF + 0.12); }
          else { q.curve.getPoint(lerp(q.at, 0, smooth((u2 - 0.5) * 2)), tmp); m.position.set(tmp.x, tmp.y, ZF + 0.12); }
          m.material.opacity = u2 > 0.85 ? (1 - u2) / 0.15 : 1;
        } else if (u2 >= 1) m.visible = false;
      } else {                                   // nitrate carried below the roots by a later irrigation
        var l = (T - q.tl) / 0.14;
        if (l > 0) { m.position.y = lerp(q.rest.y, -H - 0.5, l * l); m.material.opacity = 1 - smooth((l - 0.7) / 0.3); if (l >= 1) m.visible = false; }
      }
      m.material.color.setHex(col);
    }
  };

  function mount(root) {
    var stage = root.querySelector('.vus__stage'), go = root.querySelector('.vus__go'), range = root.querySelector('.vus__range'), cap = root.querySelector('.vus__cap');
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
    if (!renderer || !renderer.getContext()) return;
    root.classList.add('is-3d'); stage.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2a2118, 0.9));
    var key = new THREE.DirectionalLight(0xffeccc, 1.5); key.position.set(-4, 7, 8); scene.add(key);
    var fill = new THREE.DirectionalLight(0xa8c4dc, 0.45); fill.position.set(6, 2, 5); scene.add(fill);
    var world = new THREE.Group(); scene.add(world);
    var a = new Block('plain', 7), b = new Block('coated', 11);
    a.group.position.x = -3.3; b.group.position.x = 3.3; world.add(a.group); world.add(b.group);
    var blocks = [a, b];

    var layer = document.createElement('div'); layer.className = 'vus__labels'; stage.appendChild(layer);
    var labels = [];
    function label(block, text, x, y, from, to, cls) {
      var el = document.createElement('span'); el.className = 'vus__label' + (cls ? ' ' + cls : ''); el.textContent = text; layer.appendChild(el);
      labels.push({ el: el, block: block, x: x, y: y, from: from, to: to });
    }
    blocks.forEach(function (bl) {
      var p = bl.kind === 'plain';
      label(bl, p ? 'Plain urea' : 'Vital Urea', 0, 2.55, -1, 2, 'vus__label--title');
      label(bl, p ? 'The white granule is plain urea' : 'The yellow coat is fine sulfur over urea', G.x, 0.55, -1, 0.03);
      label(bl, p ? 'The urea dissolves within hours' : 'The urea is released over several days (VAN field observation)', G.x + 0.2, 0.55, 0.04, p ? 0.14 : 0.40);
      label(bl, 'Ammonia gas leaves from the top few cm', G.x + 0.3, 1.9, p ? 0.16 : 0.24, p ? 0.36 : 0.46);
      label(bl, 'Urea becomes ammonium in days', G.x + 0.4, -2.3, p ? 0.15 : 0.22, 0.45);
      label(bl, 'Ammonium becomes nitrate in weeks', G.x + 0.4, -2.3, 0.47, 0.64);
      label(bl, 'Roots take up ammonium and nitrate', -1.9, -1.2, 0.46, 0.80);
      label(bl, 'Irrigation water can carry nitrate below the roots', G.x - 0.2, -3.85, 0.66, 0.84);
      if (!p) {
        label(bl, 'The sulfur stays where the granule was', G.x + 0.3, 0.55, 0.42, 0.80);
        label(bl, 'Sulfur becomes sulfate over weeks to months', G.x + 0.3, 0.55, 0.81, 2);
        label(bl, 'Roots take up sulfate', 2.1, -1.75, 0.84, 2);
      }
    });

    var tall = false, T = 0, playing = false, last = 0, yaw = 0, yawGoal = 0, DUR = 30000;
    function caption() {
      if (!cap) return;
      cap.textContent = T <= 0.001 ? 'Both granules lie in the top of the soil. Plain urea is white. Vital Urea is yellow.'
        : T < 0.12 ? 'Hours. The irrigation water dissolves the plain urea and carries the urea down into the soil. In VAN’s field observation, Vital Urea releases its urea over several days.'
        : T < 0.45 ? 'Days. Soil enzymes convert urea to ammonium. Near the soil surface, part of the ammonium leaves to the air as ammonia gas. The soil holds the rest of the ammonium.'
        : T < 0.80 ? 'Weeks. Soil microbes convert ammonium to nitrate. The roots take up ammonium and nitrate. Irrigation water can carry nitrate below the roots.'
        : 'Weeks to months. The fine sulfur stays where the Vital Urea granule was placed. Soil microbes oxidise the sulfur to sulfate. The roots take up the sulfate.';
    }
    function size() {
      var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h;
      tall = cam.aspect < 1.1;                       // narrow screens: the 2 blocks stand one above the other
      a.group.position.set(tall ? 0 : -3.3, tall ? 3.6 : 0, 0); b.group.position.set(tall ? 0 : 3.3, tall ? -3.6 : 0, 0);
      cam.fov = tall ? 50 : 30; cam.updateProjectionMatrix();
    }
    function draw() {
      blocks.forEach(function (bl) { bl.set(T); });
      cam.position.set(0, tall ? -0.8 : -0.5, tall ? 17.5 : 14.2); cam.lookAt(0, tall ? -0.8 : -0.7, 0);
      yaw = lerp(yaw, yawGoal, calm ? 1 : 0.1); world.rotation.y = yaw; world.rotation.x = 0.10;
      renderer.render(scene, cam);
      var w = stage.clientWidth, h = stage.clientHeight;
      labels.forEach(function (L) {
        var on = T >= L.from && T <= L.to; L.el.style.opacity = on ? 1 : 0; if (!on) return;
        tmp.set(L.x, L.y, ZF + 0.2); L.block.group.localToWorld(tmp); tmp.project(cam);
        L.el.style.transform = 'translate(-50%,-50%) translate(' + ((tmp.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-tmp.y * 0.5 + 0.5) * h).toFixed(1) + 'px)';
      });
    }
    function setT(v, fromRange) { T = clamp(v); if (range && !fromRange) range.value = Math.round(T * 1000); caption(); }
    function frame(now) {
      if (playing) { T += (now - last) / DUR; if (T >= 1) { T = 1; playing = false; if (go) go.textContent = 'Play again'; } setT(T); }
      last = now; if (stage.clientWidth) draw(); requestAnimationFrame(frame);
    }
    if (go) go.addEventListener('click', function () {
      if (T >= 1) T = 0;
      playing = !playing; go.textContent = playing ? 'Pause' : 'Continue';
    });
    if (range) range.addEventListener('input', function () { playing = false; if (go) go.textContent = 'Continue'; setT(range.value / 1000, true); });
    var drag = null;
    stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: yawGoal }; });
    window.addEventListener('pointermove', function (e) { if (drag) yawGoal = Math.max(-0.5, Math.min(0.5, drag.y + (e.clientX - drag.x) * 0.004)); });
    window.addEventListener('pointerup', function () { drag = null; });
    window.addEventListener('resize', size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    size(); setT(0); last = performance.now(); requestAnimationFrame(frame);
    root.vusSet = function (v) { playing = false; setT(v); };   // used by tests and screenshots
  }
  roots.forEach(mount);
})();
