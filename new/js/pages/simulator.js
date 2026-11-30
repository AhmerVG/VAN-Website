/* The farm discipline simulator, 30 Nov 2026 (wording revised the same day after the Level 1 editor): a plain JavaScript port of the old site's React code
   (pages/Simulator.tsx, components/DisciplineSimulator.tsx, components/CropShapes.tsx).
   simulator.html carries the preview dial; simulator/wheat.html and simulator/potato.html carry the real simulator.
   The data and the wording come from js/pages/simulator-data.js (copied from the old source by a script).
   The same functions also write the first view into the static pages at build time (Node, no document). */
(function () {
  var D = (typeof window !== 'undefined' ? window : globalThis).VAN_SIM_DATA;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* A figure prints to 1 decimal only where the decimal carries a value ("150", "22.5"). */
  function f1(v) { var t = v.toFixed(1); return t.slice(-2) === '.0' ? t.slice(0, -2) : t; }
  /* A practice name inside a running sentence: sentence case and "and" for "&". */
  function inSentence(name) { return name.replace(/ & /g, ' and ').replace(/([\s/(-])([A-Z])(?=[a-z])/g, function (_m, a, b) { return a + b.toLowerCase(); }); }

  /* ---------- the crop drawings (CropShapes.tsx), colours in the site palette ---------- */
  var FAMILY = {
    wheat: 'spike', 'rice-basmati': 'spike', 'rice-hybrid': 'spike', sesame: 'spike',
    maize: 'maize', cotton: 'cotton', sugarcane: 'cane', 'sugarcane-ratoon': 'cane', potato: 'potato',
    canola: 'brassica', sunflower: 'sunflower',
    chickpea: 'legume', lentil: 'legume', 'mungbean-mash': 'legume', soybean: 'legume',
    tomato: 'fruiting', chili: 'fruiting', strawberry: 'fruiting', onion: 'bulb', garlic: 'bulb',
    citrus: 'tree', mango: 'tree', guava: 'tree', 'date-palm': 'palm',
    'banana-year1': 'broadleaf', 'banana-year2': 'broadleaf', turmeric: 'broadleaf', watermelon: 'vine'
  };
  function familyFor(slug) { return FAMILY[slug] || 'spike'; }
  var GREEN = '#2D5A3C', PALE = '#A9C7A0', GOLD = '#C88A2E', RUST = '#9C4E2A', SOIL = '#7A5230';

  function P(d, stroke, sw, extra) { return '<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + (extra || '') + '></path>'; }
  var RC = ' stroke-linecap="round"', NF = ' fill="none"';

  function plant(family, stressed) {
    var g = stressed ? PALE : GREEN, sw = 3.2, head = stressed ? 0.72 : 1, i, o = '';
    function leaves(y, spread, drop) {
      if (spread === undefined) spread = 26; if (drop === undefined) drop = 16;
      return P('M50 ' + y + ' c-' + spread + ' -4 -' + (spread + 6) + ' -' + drop + ' -' + (spread + 4) + ' -' + (drop + 10), g, sw, NF + RC) +
        P('M50 ' + (y + 8) + ' c' + spread + ' -4 ' + (spread + 6) + ' -' + drop + ' ' + (spread + 4) + ' -' + (drop + 10), g, sw, NF + RC);
    }
    switch (family) {
      case 'spike':
        o = P('M50 100 V34', g, sw, RC) + leaves(72);
        for (i = 0; i < 7; i++) {
          var y = 34 + i * 5.4 * head;
          o += '<g>' + P('M50 ' + y + ' l-8 -3.5', stressed ? PALE : GOLD, '3', RC) + P('M50 ' + y + ' l8 -3.5', stressed ? PALE : GOLD, '3', RC) + '</g>';
        }
        return '<g>' + o + P('M50 34 v-9', stressed ? PALE : GOLD, '2.4', RC) + '</g>';
      case 'maize':
        return '<g>' + P('M50 100 V22', g, '4.2', RC) + leaves(78, 30, 20) + leaves(58, 27, 18) +
          P('M50 22 c-6 -10 -3 -16 0 -20 M50 22 c6 -10 3 -16 0 -20', stressed ? PALE : GOLD, '2.6', NF + RC) +
          '<ellipse cx="60" cy="62" rx="' + 7 * head + '" ry="' + 15 * head + '" fill="' + (stressed ? PALE : GOLD) + '"></ellipse>' +
          P('M60 ' + (62 - 15 * head) + ' v-6', g, '2.4', RC) + '</g>';
      case 'cotton':
        return '<g>' + P('M50 100 V40', g, sw, RC) + leaves(76, 24, 14) + leaves(58, 20, 12) +
          '<circle cx="50" cy="34" r="' + 11 * head + '" fill="#fff" stroke="' + (stressed ? PALE : GREEN) + '" stroke-width="2.4"></circle>' +
          '<circle cx="43" cy="38" r="' + 6 * head + '" fill="#fff" stroke="' + (stressed ? PALE : GREEN) + '" stroke-width="2"></circle>' +
          '<circle cx="58" cy="39" r="' + 6 * head + '" fill="#fff" stroke="' + (stressed ? PALE : GREEN) + '" stroke-width="2"></circle>' +
          P('M50 45 l-5 6 M50 45 l5 6', g, '2.2', RC) + '</g>';
      case 'cane':
        o = P('M50 100 V16', g, '5', RC);
        [86, 70, 54, 38].forEach(function (y) { o += P('M45 ' + y + ' h10', stressed ? PALE : SOIL, '2.4', RC); });
        return '<g>' + o + P('M50 22 c-16 -6 -22 -14 -24 -22 M50 20 c16 -6 22 -14 24 -22 M50 26 c-10 -10 -12 -18 -12 -26', g, '3', NF + RC) + '</g>';
      case 'potato':
        var tc = stressed ? '#C9B79A' : '#C8A165';
        return '<g>' + P('M50 100 V52', g, sw, RC) +
          P('M50 62 c-16 -2 -22 -10 -24 -18 M50 56 c16 -2 22 -10 24 -18 M50 72 c-13 -2 -18 -8 -19 -14', g, '2.8', NF + RC) +
          P('M14 100 H86', SOIL, '2', ' opacity=".5" stroke-dasharray="4 4"') +
          '<ellipse cx="36" cy="110" rx="' + 9 * head + '" ry="' + 7 * head + '" fill="' + tc + '"></ellipse>' +
          '<ellipse cx="58" cy="113" rx="' + 10 * head + '" ry="' + 7.5 * head + '" fill="' + tc + '"></ellipse>' +
          '<ellipse cx="70" cy="106" rx="' + 6.5 * head + '" ry="' + 5.5 * head + '" fill="' + tc + '"></ellipse></g>';
      case 'brassica':
        o = P('M50 100 V38', g, sw, RC) + leaves(78, 22, 14) + P('M50 44 c-12 -4 -16 -10 -17 -18 M50 40 c12 -4 16 -10 17 -18', g, '2.6', NF + RC);
        [[50, 30], [36, 26], [64, 27], [43, 20], [57, 20]].forEach(function (c) { o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + 4.4 * head + '" fill="' + (stressed ? '#D9CE9A' : GOLD) + '"></circle>'; });
        return '<g>' + o + '</g>';
      case 'sunflower':
        o = P('M50 100 V38', g, '4', RC) + leaves(76, 26, 16);
        for (i = 0; i < 12; i++) {
          var a = (i * 30) * Math.PI / 180, r = 17 * head;
          o += '<ellipse cx="' + (50 + Math.cos(a) * r) + '" cy="' + (28 + Math.sin(a) * r) + '" rx="' + 6 * head + '" ry="' + 3.4 * head + '" transform="rotate(' + (i * 30) + ' ' + (50 + Math.cos(a) * r) + ' ' + (28 + Math.sin(a) * r) + ')" fill="' + (stressed ? '#D9CE9A' : GOLD) + '"></ellipse>';
        }
        return '<g>' + o + '<circle cx="50" cy="28" r="' + 10 * head + '" fill="' + (stressed ? '#8A7A5B' : '#5B4327') + '"></circle></g>';
      case 'legume':
        o = P('M50 100 V56', g, '2.8', RC) + P('M50 84 c-14 -2 -18 -8 -19 -14 M50 76 c14 -2 18 -8 19 -14 M50 66 c-12 -2 -15 -7 -16 -12', g, '2.6', NF + RC);
        [[38, 62], [60, 58], [50, 50]].forEach(function (c, i) { o += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + 8 * head + '" ry="' + 3.6 * head + '" transform="rotate(' + (-25 + i * 25) + ' ' + c[0] + ' ' + c[1] + ')" fill="' + (stressed ? PALE : '#8FB877') + '" stroke="' + g + '" stroke-width="1.6"></ellipse>'; });
        return '<g>' + o + '</g>';
      case 'fruiting':
        o = P('M64 100 V26', SOIL, '2.4', ' opacity=".55"' + RC) + P('M50 100 V34', g, sw, RC) + leaves(80, 22, 13) + leaves(60, 19, 11);
        [[38, 66], [60, 74], [46, 50]].forEach(function (c) { o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + 6.5 * head + '" fill="' + (stressed ? '#D8A9A2' : RUST) + '"></circle>'; });
        return '<g>' + o + '</g>';
      case 'bulb':
        return '<g>' + P('M14 100 H86', SOIL, '2', ' opacity=".5" stroke-dasharray="4 4"') +
          '<ellipse cx="50" cy="104" rx="' + 14 * head + '" ry="' + 12 * head + '" fill="' + (stressed ? '#D9C9AE' : '#C8A165') + '"></ellipse>' +
          P('M50 92 V40 M50 92 c-10 -12 -14 -26 -13 -40 M50 92 c10 -12 14 -26 13 -40 M50 92 c-5 -16 -6 -30 -5 -44', g, '2.8', NF + RC) + '</g>';
      case 'tree':
        var k = stressed ? 0.86 : 1, tf = stressed ? PALE : GREEN;
        o = P('M50 100 V64', SOIL, '5.5', RC) + P('M50 70 l-14 -12 M50 74 l14 -12', SOIL, '3.4', RC) +
          '<circle cx="50" cy="42" r="' + 26 * k + '" fill="' + tf + '" opacity=".9"></circle>' +
          '<circle cx="33" cy="52" r="' + 13 * k + '" fill="' + tf + '" opacity=".9"></circle>' +
          '<circle cx="67" cy="52" r="' + 13 * k + '" fill="' + tf + '" opacity=".9"></circle>';
        [[40, 38], [58, 44], [50, 28]].forEach(function (c) { o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + 5 * head + '" fill="' + (stressed ? '#D9CE9A' : GOLD) + '"></circle>'; });
        return '<g>' + o + '</g>';
      case 'palm':
        o = P('M50 100 V38', SOIL, '6', RC);
        [92, 80, 68, 56].forEach(function (y) { o += P('M46 ' + y + ' h8', '#5E3F26', '2.2'); });
        [-70, -40, -12, 12, 40, 70].forEach(function (a) {
          o += P('M50 36 q' + Math.sin(a * Math.PI / 180) * 34 + ' ' + (-16 - Math.cos(a * Math.PI / 180) * 10) + ' ' + Math.sin(a * Math.PI / 180) * 44 + ' ' + (4 - Math.cos(a * Math.PI / 180) * 8), stressed ? PALE : GREEN, '3.4', NF + RC);
        });
        [[40, 46], [60, 46]].forEach(function (c) { o += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + 5 * head + '" ry="' + 7 * head + '" fill="' + (stressed ? '#C9A98A' : '#B5651D') + '"></ellipse>'; });
        return '<g>' + o + '</g>';
      case 'broadleaf':
        o = P('M50 100 V56', g, '5', RC);
        [[-1, 0], [1, 0], [-1, 14], [1, 14]].forEach(function (q) { o += P('M50 ' + (56 + q[1]) + ' q' + q[0] * 26 + ' -14 ' + q[0] * 34 + ' -' + (34 - q[1]), stressed ? PALE : GREEN, '7', NF + RC + ' opacity=".92"'); });
        return '<g>' + o + P('M50 56 V30', stressed ? PALE : GREEN, '6', RC) + '</g>';
      case 'vine':
        return '<g>' + P('M18 100 q16 -14 32 -6 q16 8 32 -4', g, '3', NF + RC) +
          P('M34 94 c-8 -6 -9 -13 -6 -18 M66 92 c8 -6 9 -13 6 -18', g, '2.8', NF + RC) +
          '<ellipse cx="50" cy="90" rx="' + 17 * head + '" ry="' + 13 * head + '" fill="' + (stressed ? '#9FBE93' : '#3F7D3A') + '"></ellipse>' +
          P('M' + (50 - 17 * head) + ' 90 q17 -8 ' + 34 * head + ' 0', '#2A5A28', '2', NF + ' opacity=".7"') + '</g>';
    }
    return '';
  }

  /* A drawn stand: count plants of one family on a soil line, thinner and paler under stress. */
  function stand(family, count, stressed) {
    var n = Math.max(2, count), step = 100 / n, o = '';
    for (var i = 0; i < n; i++) {
      o += '<g transform="translate(' + (step * i + step / 2 - 50) + ' 0) scale(' + Math.min(1, 5 / n) + ') translate(' + (50 - 50 * Math.min(1, 5 / n) * 0) + ' ' + (100 - 100 * Math.min(1, 5 / n)) + ')">' + plant(family, stressed) + '</g>';
    }
    return '<svg viewBox="0 0 100 128" width="100%" class="sim-stand" role="img" aria-label="A stand of ' + n + ' plants' + (stressed ? ', showing stress' : '') + '" preserveAspectRatio="xMidYMax meet">' +
      '<rect x="0" y="100" width="100" height="28" fill="' + SOIL + '" opacity=".28"></rect>' +
      '<line x1="0" y1="100" x2="100" y2="100" stroke="' + SOIL + '" stroke-width="1.2" opacity=".6"></line>' + o + '</svg>';
  }

  /* A needle that moves with the dials. No figure is printed anywhere, directions only. */
  function gaugeAngle(slips, max) { var t = 1 - slips / max; return -90 + t * 180; }
  function gauge(slips, max) {
    var r = 120, cx = 150, cy = 150;
    function arc(a0, a1, col) {
      function p(a) { return [cx + r * Math.cos((a - 90) * Math.PI / 180), cy + r * Math.sin((a - 90) * Math.PI / 180)]; }
      var s = p(a0), e = p(a1);
      return '<path d="M' + s[0] + ' ' + s[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + e[0] + ' ' + e[1] + '" stroke="' + col + '" stroke-width="22" fill="none" stroke-linecap="butt"></path>';
    }
    return '<svg viewBox="0 0 300 175" width="100%" class="sim-gauge" role="img" aria-label="Discipline dial, directions only">' +
      arc(-90, -30, '#9C4E2A') + arc(-30, 30, 'var(--amber)') + arc(30, 90, 'var(--emerald)') +
      '<text x="28" y="168" font-size="12" font-weight="700" fill="#9C4E2A">LOWER YIELD</text>' +
      '<text x="272" y="168" text-anchor="end" font-size="12" font-weight="700" fill="var(--emerald)">NO LOSS</text>' +
      '<g class="sim-needle" style="transform: rotate(' + gaugeAngle(slips, max) + 'deg); transform-origin: ' + cx + 'px ' + cy + 'px;">' +
      '<path d="M' + cx + ' ' + cy + ' L' + (cx - 7) + ' ' + cy + ' L' + cx + ' ' + (cy - 108) + ' L' + (cx + 7) + ' ' + cy + ' Z" fill="var(--deep)"></path></g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="var(--deep)" stroke="#fff" stroke-width="4"></circle></svg>';
  }

  /* ---------- the preview dial (simulator.html) ---------- */
  var LIVE = D.live;
  function previewState() { var s = { crop: 'wheat', sel: {} }; D.dials.forEach(function (d) { s.sel[d.key] = 0; }); return s; }
  function dialMax() { return D.dials.reduce(function (a, d) { return a + d.options.length - 1; }, 0); }
  function slipsOf(sel) { var n = 0; for (var k in sel) n += sel[k]; return n; }
  function cropChip(c, on) {
    return '<button type="button" role="radio" aria-checked="' + on + '" class="sim-chip sim-chip--xs' + (on ? ' on' : '') + '" data-crop="' + c.key + '">' + esc(c.picker) + (LIVE[c.key] ? '<span aria-hidden="true"> ●</span>' : '') + '</button>';
  }
  function cropNote(crop) {
    return LIVE[crop]
      ? '<b>The ' + LIVE[crop].toLowerCase() + ' farm discipline simulator</b> scores 10 farm practices for your own season. <a href="./simulator/' + crop + '.html">Open it →</a>'
      : 'This crop does not have its own simulator yet, so only the preview below applies. A simulator for this crop is being built.';
  }
  function dialChip(d, o, i, cur) {
    var on = cur === i;
    return '<button type="button" role="radio" aria-checked="' + on + '" class="sim-chip' + (on ? (i === 0 ? ' green on' : ' on') : '') + '" data-dial="' + d.key + '" data-i="' + i + '">' + esc(o) + '</button>';
  }
  function standFor(s) { return stand(familyFor(s.crop), s.sel.seed >= 2 ? 3 : 6, s.sel.irrigation >= 2 || s.sel.topdress >= 2 || s.sel.basal >= 2); }
  function message(sel) {
    var slips = slipsOf(sel);
    if (slips === 0) return '<p class="sim-ok">' + esc(D.onCourse) + '</p>';
    var slipped = D.dials.filter(function (d) { return sel[d.key] > 0; }).map(function (d) { return d.label.toLowerCase() + ', ' + d.options[sel[d.key]].toLowerCase(); });
    return '<p class="k-small"><b>Direction only.</b> ' + slipped.length + ' practice' + (slipped.length > 1 ? 's are' : ' is') + ' lowering the yield: ' + esc(slipped.join('; ')) + '. The needle moves towards lower yield. When this crop’s simulator is ready, it will show how much yield each practice loses and how to correct it.</p>';
  }
  function renderPreview(s) {
    s = s || previewState();
    var liveN = Object.keys(LIVE).length;
    return '<div class="k-card sim-pick">' +
      '<div class="k-row k-row--between"><span class="k-eyebrow">Pick your crop</span><span class="k-cap">' + liveN + ' live · ' + (D.crops.length - liveN) + ' coming</span></div>' +
      '<div class="sim-chips" role="radiogroup" aria-label="Crop">' + D.crops.map(function (c) { return cropChip(c, s.crop === c.key); }).join('') + '</div>' +
      '<p class="k-cap" data-sim="cropnote">' + cropNote(s.crop) + '</p></div>' +
      '<div class="k-card sim-dial">' +
      '<div class="sim-dials">' + D.dials.map(function (d) {
        return '<div class="sim-dialrow"><div class="k-b">' + esc(d.label) + '</div><div class="sim-chips" role="radiogroup" aria-label="' + esc(d.label) + '">' +
          d.options.map(function (o, i) { return dialChip(d, o, i, s.sel[d.key]); }).join('') + '</div></div>';
      }).join('') +
      '<button type="button" class="btn btn--small btn--ghost sim-reset" data-sim="reset">Reset all practices</button></div>' +
      '<div class="sim-out"><div class="k-row k-row--between"><span class="k-eyebrow">Direction of yield</span><span class="k-tag">preview</span></div>' +
      '<div data-sim="gauge">' + gauge(slipsOf(s.sel), dialMax()) + '</div>' +
      '<p class="k-cap sim-center">The dial shows the direction of the effect on yield only. It does not give a yield figure.</p>' +
      '<div data-sim="stand">' + standFor(s) + '</div>' +
      '<div class="k-card k-card--soft sim-msg" data-sim="msg" aria-live="polite">' + message(s.sel) + '</div></div></div>';
  }

  /* ---------- the real simulator (simulator/wheat.html, simulator/potato.html) ---------- */
  var SCORE = { bad: 0, ok: 50, best: 100 }, LEVEL_LABEL = { bad: 'Bad', ok: 'OK', best: 'Best' }, LEVELS = ['bad', 'ok', 'best'];
  function liveState(crop) {
    var M = D.levers[crop] || D.levers.wheat, ceiling = M.base.operativeMaunds, s = { crop: crop, M: M, ceiling: ceiling, levels: {} };
    M.levers.forEach(function (l) { s.levels[l.name] = 'ok'; });
    s.target = Math.round(ceiling); s.targetInput = String(Math.round(ceiling)); s.targetMax = Math.round(ceiling * 1.3);
    return s;
  }
  function compute(s) {
    var rows = s.M.levers.map(function (l) {
      var level = s.levels[l.name] || 'ok', weighted = (l.weight * SCORE[level]) / 100;
      return { name: l.name, bad: l.bad, ok: l.ok, best: l.best, level: level, weighted: weighted, gainToBest: s.ceiling * (l.weight - weighted) / 100 };
    });
    var total = rows.reduce(function (a, r) { return a + r.weighted; }, 0), predicted = s.ceiling * (total / 100);
    var opps = rows.slice().filter(function (r) { return r.gainToBest > 0.2; }).sort(function (a, b) { return b.gainToBest - a.gainToBest; }).slice(0, 3);
    return { rows: rows, predicted: predicted, gap: s.target - predicted, opps: opps };
  }
  function aboveNote(s) { return s.target > s.ceiling + 0.5 ? '<p class="k-cap sim-above">This target is above the figure the model is built on. That is fine if you know your field or variety can reach it.</p>' : ''; }
  function scoreBox(c) {
    var low = c.gap > 0.5;
    return '<div class="sim-yield ' + (low ? 'is-low' : 'is-on') + '">' + f1(c.predicted) + '</div><div class="k-cap">maunds per acre</div>' +
      (low ? '<div class="k-cap sim-gap is-low">' + f1(c.gap) + ' maunds per acre below your target</div>' : '<div class="k-cap sim-gap is-on">On target</div>');
  }
  function oppsBox(c) {
    if (!c.opps.length) return '';
    return '<div class="sim-label">Where the most yield could be gained (model estimates, not trial results)</div><div class="sim-opps">' +
      c.opps.map(function (o) { return '<p class="k-small"><b class="sim-name">' + esc(inSentence(o.name)) + '</b> is scored ' + LEVEL_LABEL[o.level] + '. Raising it to Best could add up to <b>' + f1(o.gainToBest) + ' maunds per acre</b>.</p>'; }).join('') + '</div>';
  }
  function barBox(s, c) {
    var low = c.gap > 0.5;
    return '<span>Target <b class="k-fig">' + f1(s.target) + '</b></span><span>Estimated <b class="k-fig ' + (low ? 'is-low' : 'is-on') + '">' + f1(c.predicted) + '</b></span>' +
      '<span class="' + (low ? 'is-low' : 'is-on') + '">' + (low ? '<b class="k-fig">' + f1(c.gap) + '</b> below target' : 'On target') + '</span>';
  }
  function leverRow(r, i) {
    return '<div class="k-card sim-lever is-' + r.level + '" data-row="' + i + '"><div class="sim-lever__in"><div class="sim-lever__text"><div class="k-b">' + esc(r.name) + '</div>' +
      '<div class="k-small k-muted" data-sim="desc">' + esc(r.level === 'bad' ? r.bad : r.level === 'best' ? r.best : r.ok) + '</div></div>' +
      '<div class="sim-lvs">' + LEVELS.map(function (lv) {
        return '<button type="button" class="sim-lv sim-lv--' + lv + '" data-lv="' + lv + '" aria-pressed="' + (r.level === lv) + '" aria-label="' + esc(r.name + ': ' + LEVEL_LABEL[lv]) + '">' + LEVEL_LABEL[lv] + '</button>';
      }).join('') + '</div></div></div>';
  }
  function renderLive(crop) {
    var s = liveState(crop), c = compute(s), cap = crop.charAt(0).toUpperCase() + crop.slice(1), ceil = Math.round(s.ceiling);
    return '<div class="k-card sim-target">' +
      '<div class="sim-target__main"><span class="k-eyebrow">' + cap + ' · default yield target</span><h2 class="k-h2 sim-h2">What yield are you aiming for?</h2>' +
      '<p class="k-small k-muted">The default target is ' + ceil + ' maunds per acre: VAN’s assumed yield ' + (crop === 'potato' ? 'for the variety ' + esc(s.M.base.label) : 'for a good progressive ' + crop + ' farmer') + '. ' +
      (crop === 'potato' ? 'If your variety yields more or less, type your own number.' : 'If you expect a higher or lower yield, type your own number.') +
      ' Then score your season below. The simulator estimates the yield that your scores would give, and shows which practices would add the most yield towards your target.</p>' +
      '<div class="sim-inputs"><input type="range" min="0" max="' + s.targetMax + '" step="1" value="' + s.target + '" data-sim="range" aria-label="Target yield, maunds per acre">' +
      '<div class="sim-num"><input type="number" min="0" max="' + s.targetMax + '" value="' + s.targetInput + '" data-sim="num" class="k-fig" aria-label="Type your own target yield, maunds per acre"><span class="k-cap">maunds per acre</span></div></div>' +
      '<div data-sim="above">' + aboveNote(s) + '</div></div>' +
      '<div class="k-card k-card--soft sim-score"><div class="sim-label">Estimated yield from your scores below, which all start at OK (model estimate)</div><div data-sim="score">' + scoreBox(c) + '</div></div></div>' +
      '<div class="k-card k-card--soft sim-oppbox" data-sim="opps"' + (c.opps.length ? '' : ' hidden') + '>' + oppsBox(c) + '</div>' +
      '<div class="k-card sim-bar" data-sim="bar" aria-live="polite">' + barBox(s, c) + '</div>' +
      '<div class="sim-levers">' + c.rows.map(leverRow).join('') + '</div>' +
      '<p class="k-cap">This is a pilot model built from VAN’s own agronomy work. It has not yet been checked against a full season’s field results. Use the estimated yield as a rough guide to which practices matter most, not as a forecast for your field.</p>';
  }

  var API = { renderPreview: renderPreview, renderLive: renderLive, gauge: gauge, stand: stand, plant: plant, f1: f1, inSentence: inSentence };
  (typeof window !== 'undefined' ? window : globalThis).VAN_SIM = API;
  if (typeof document === 'undefined') return;

  /* ---------- wiring ---------- */
  function q(root, sel) { return root.querySelector(sel); }
  var pv = document.querySelector('[data-sim-preview]');
  if (pv) {
    var ps = previewState();
    pv.innerHTML = renderPreview(ps);
    var updatePreview = function () {
      [].forEach.call(pv.querySelectorAll('[data-crop]'), function (b) { var on = b.getAttribute('data-crop') === ps.crop; b.setAttribute('aria-checked', on); b.classList.toggle('on', on); });
      [].forEach.call(pv.querySelectorAll('[data-dial]'), function (b) {
        var i = +b.getAttribute('data-i'), on = ps.sel[b.getAttribute('data-dial')] === i;
        b.setAttribute('aria-checked', on); b.classList.toggle('on', on); b.classList.toggle('green', on && i === 0);
      });
      q(pv, '[data-sim=cropnote]').innerHTML = cropNote(ps.crop);
      q(pv, '.sim-needle').style.transform = 'rotate(' + gaugeAngle(slipsOf(ps.sel), dialMax()) + 'deg)';
      q(pv, '[data-sim=stand]').innerHTML = standFor(ps);
      q(pv, '[data-sim=msg]').innerHTML = message(ps.sel);
    };
    pv.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-crop')) ps.crop = b.getAttribute('data-crop');
      else if (b.hasAttribute('data-dial')) ps.sel[b.getAttribute('data-dial')] = +b.getAttribute('data-i');
      else if (b.getAttribute('data-sim') === 'reset') D.dials.forEach(function (d) { ps.sel[d.key] = 0; });
      else return;
      updatePreview();
    });
  }

  var lv = document.querySelector('[data-sim-live]');
  if (lv) {
    var crop = lv.getAttribute('data-sim-live'), s = liveState(crop);
    lv.innerHTML = renderLive(crop);
    var range = q(lv, '[data-sim=range]'), num = q(lv, '[data-sim=num]');
    var update = function () {
      var c = compute(s);
      range.value = s.target;
      if (num.value !== s.targetInput) num.value = s.targetInput;
      q(lv, '[data-sim=above]').innerHTML = aboveNote(s);
      q(lv, '[data-sim=score]').innerHTML = scoreBox(c);
      var ob = q(lv, '[data-sim=opps]'); ob.innerHTML = oppsBox(c); ob.hidden = !c.opps.length;
      q(lv, '[data-sim=bar]').innerHTML = barBox(s, c);
      c.rows.forEach(function (r, i) {
        var row = q(lv, '[data-row="' + i + '"]');
        row.className = 'k-card sim-lever is-' + r.level;
        q(row, '[data-sim=desc]').textContent = r.level === 'bad' ? r.bad : r.level === 'best' ? r.best : r.ok;
        [].forEach.call(row.querySelectorAll('[data-lv]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lv') === r.level); });
      });
    };
    /* The typed field and the slider are 2 controls for 1 number, so they have to agree. */
    var applyTarget = function (raw) {
      s.targetInput = raw;
      var n = Number(raw);
      if (raw.trim() !== '' && !isNaN(n)) s.target = Math.min(s.targetMax, Math.max(0, n));
      update();
    };
    var commitTarget = function () {
      var n = Number(s.targetInput);
      var safe = s.targetInput.trim() === '' || isNaN(n) ? Math.round(s.ceiling) : Math.min(s.targetMax, Math.max(0, Math.round(n)));
      s.target = safe; s.targetInput = String(safe);
      update();
    };
    range.addEventListener('input', function () { applyTarget(range.value); });
    range.addEventListener('change', function () { applyTarget(range.value); });
    num.addEventListener('input', function () { applyTarget(num.value); });
    num.addEventListener('change', function () { applyTarget(num.value); });
    num.addEventListener('blur', commitTarget);
    lv.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lv]'); if (!b) return;
      var i = +b.closest('[data-row]').getAttribute('data-row');
      s.levels[s.M.levers[i].name] = b.getAttribute('data-lv');
      update();
    });
  }
})();
