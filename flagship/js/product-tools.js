/* The 3 product calculators (Vital Urea, Vital Potash, Green Phosphate), ported 29 Nov 2026 from the old site's
   components/Flagship.tsx. The words and the arithmetic are the old ones; only the markup and styles are new.
   30 Nov 2026: the L1 editor's language fixes (Review/Product pages response 30 Nov 2026.md), and the Vital Potash bags
   now open at the crop plan's own rate. The default view inside each page (pdbuild.py PD_EDITS) matches this file.
   Each mounts into <div data-ptool="slug">, which holds the published default view for readers without JavaScript. */
(function () {
  var D = window.VAN_FLAG || {};
  function fmt(n) { return n >= 100 ? Math.round(n).toLocaleString('en-PK') : n >= 10 ? n.toFixed(0) : n.toFixed(1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v, max) { var n = Number(v) || 0; n = Math.max(0, n); return max != null ? Math.min(max, n) : n; }
  var F = 'font-family="Public Sans, sans-serif"';

  /* ---------- Vital Urea ---------- */
  function vitalUrea(box) {
    var bags = 2, watered = false;
    box.innerHTML =
      '<div class="pt-grid"><div>' +
      '<label class="pt-lab" for="fs-vu-bags">Bags of Vital Urea (25 kg) per acre</label>' +
      '<div class="pt-row"><input id="fs-vu-bags" class="pt-input" type="number" min="0" max="20" step="0.5" inputmode="decimal" value="2">' +
      '<span class="pt-small" data-o="supply"></span></div>' +
      '<div class="pt-row pt-row--gap"><button type="button" class="pt-btn" data-o="btn"></button><span class="pt-cap" data-o="cap"></span></div>' +
      '</div><div data-o="svg"></div></div>';
    var q = function (k) { return box.querySelector('[data-o="' + k + '"]'); };
    function draw() {
      var n = bags * 25 * 0.32, s = bags * 25 * 0.13;
      q('supply').innerHTML = 'By the declared analysis, these bags supply <b class="fig">' + fmt(n) + ' kg</b> of nitrogen and <b class="fig">' + fmt(s) + ' kg</b> of sulfur per acre.';
      var b = q('btn'); b.textContent = watered ? 'Before the first irrigation' : 'Apply the first irrigation'; b.classList.toggle('is-on', watered);
      q('cap').textContent = watered ? 'After the first irrigation or rain' : 'A coated granule does not start to release nitrogen until water reaches it.';
      var steps = '';
      for (var i = 0; i < 6; i++) steps += '<rect x="' + (16 + i * 80) + '" y="' + (122 + i * 8) + '" width="40" height="' + (56 - i * 8) + '" fill="#2D5A3C"/>';
      q('svg').innerHTML = '<svg viewBox="0 0 520 200" class="pt-svg" role="img" aria-label="Plain urea dissolves in the first water at once; coated urea releases in steps over days">' +
        '<rect width="520" height="200" fill="#FBF8F2"/>' +
        '<text x="16" y="24" font-size="12" font-weight="700" fill="#171A16" ' + F + '>Plain urea</text>' +
        '<text x="16" y="112" font-size="12" font-weight="700" fill="#171A16" ' + F + '>Vital Urea, sulfur coated</text>' +
        '<line x1="16" y1="186" x2="504" y2="186" stroke="#D9D3C7"/>' +
        '<text x="16" y="198" font-size="10" fill="#6B6A62" ' + F + '>first irrigation</text>' +
        '<text x="504" y="198" font-size="10" fill="#6B6A62" text-anchor="end" ' + F + '>days later</text>' +
        '<g opacity="' + (watered ? 1 : 0.2) + '"><rect x="16" y="34" width="40" height="56" fill="#A4532B"/>' +
        '<text x="62" y="60" font-size="11" fill="#6B6A62" ' + F + '>all the nitrogen dissolves at once and can go to the crop, the air or the water</text></g>' +
        (watered ? '' : '<text x="62" y="60" font-size="11" fill="#6B6A62" ' + F + '>dry granules, no nitrogen released yet</text>') +
        '<g opacity="' + (watered ? 1 : 0.2) + '">' + steps + '<text x="62" y="176" font-size="11" fill="#6B6A62" ' + F + '></text></g>' +
        (watered ? '<text x="330" y="140" font-size="11" fill="#6B6A62" ' + F + '>released over several days, as the coating breaks down</text>' : '') +
        '</svg>';
    }
    box.querySelector('#fs-vu-bags').addEventListener('input', function (e) { bags = num(e.target.value, 20); draw(); });
    q('btn').addEventListener('click', function () { watered = !watered; draw(); });
    draw();
  }

  /* ---------- Vital Potash ---------- */
  function vitalPotash(box) {
    /* Mango is left out because its plan gives a dose per tree, and date palm is shown for trees of 9 years and over
       only, so that every crop in the list has 1 rate per acre (Tahir, 5 Dec 2026). */
    var crops = (D.vp || []).filter(function (c) { return c.slug !== 'mango'; }).map(function (c) {
      if (c.slug !== 'date-palm') return c;
      var o = {}; Object.keys(c).forEach(function (k) { o[k] = c[k]; });
      o.name = 'Date Palm, 9 years and over'; o.stages = c.stages.slice(-1); o.rates = c.rates.slice(-1);
      return o;
    });
    var crop = crops.some(function (c) { return c.slug === 'wheat'; }) ? 'wheat' : (crops[0] || {}).slug;
    var maunds = 40;
    /* The bags open at the selected crop's own plan rate for the season (the sum of its Vital Potash applications), and change
       when the crop changes (Tahir, 30 Nov 2026). A rate in kg of Vital Potash counts as bags of 20 kg (onion: 10 kg + 10 kg =
       1 bag). Where a rate is per plant (mango, "0.7 kg dose") or the stages are years of a tree's age (date palm), the bags
       open at 2 as before. Date palm now has 1 stage here, so its bags open at that stage's rate. */
    function planBags(c) {
      var rates = (c && c.rates) || [], st = (c && c.stages) || [], sum = 0, ok = rates.length > 0;
      if (st.length > 1 && st.some(function (s) { return /Year/.test(s); })) return 2;
      rates.forEach(function (r) {
        var m = r.match(/(\d+\/\d+|\d+(?:\.\d+)?|[½¼¾])\s*bags?\b/g);
        if (!m) {
          var kg = r.match(/^\s*(\d+(?:\.\d+)?)\s*kg\s*$/);
          if (kg) sum += Number(kg[1]) / 20; else ok = false;
          return;
        }
        m.forEach(function (x) {
          var v = x.replace(/\s*bags?$/, ''), n = v === '½' ? 0.5 : v === '¼' ? 0.25 : v === '¾' ? 0.75 : v.indexOf('/') > 0 ? v.split('/')[0] / v.split('/')[1] : Number(v);
          sum += n;
        });
      });
      return ok ? Math.round(sum * 100) / 100 : 2;
    }
    var bags = planBags(crops.filter(function (x) { return x.slug === crop; })[0]);
    box.innerHTML =
      '<div class="pt-grid"><div>' +
      '<label class="pt-lab" for="fs-vp-crop">Your crop</label>' +
      '<select id="fs-vp-crop" class="pt-input pt-select">' + crops.map(function (c) { return '<option value="' + esc(c.slug) + '"' + (c.slug === crop ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<p class="pt-small pt-mt" data-o="plan"></p>' +
      '<div class="pt-row pt-row--gap pt-row--wrap"><label for="fs-vp-bags" class="pt-small">Bags (20 kg) per acre</label>' +
      '<input id="fs-vp-bags" class="pt-input pt-input--s" type="number" min="0" max="20" step="0.25" inputmode="decimal" value="' + bags + '">' +
      '<label for="fs-vp-maunds" class="pt-small">Expected yield, maunds per acre</label>' +
      '<input id="fs-vp-maunds" class="pt-input pt-input--s" type="number" min="0" max="2000" step="5" inputmode="decimal" value="40"></div>' +
      '</div><div class="pt-bars" data-o="bars"></div></div>';
    var q = function (k) { return box.querySelector('[data-o="' + k + '"]'); };
    function bar(label, val, max, colour) {
      return '<div class="pt-bar"><span>' + label + '</span><i style="width:' + Math.min(100, val / max * 100) + '%;background:' + colour + '"></i><b class="fig">' + fmt(val) + ' kg</b></div>';
    }
    function draw() {
      var c = crops.filter(function (x) { return x.slug === crop; })[0] || {};
      var name = (c.short || crop || '').toLowerCase();
      var st = c.stages || [];
      q('plan').innerHTML = 'In VAN’s published ' + esc(name) + ' plan, Vital Potash is applied at ' + (st.length > 1 ? 'the stages the plan calls' : 'the stage the plan calls') +
        ' <b>' + esc(st.join(' and ') || 'no stage') + '</b>' + (c.method ? ', by ' + esc(c.method) + ', at ' + esc(c.rates.join(' and ')) + ' per acre' : '') + '.';
      var k = bags * 20 * 0.44, n = bags * 20 * 0.11;
      var tonnes = maunds * (D.KG_PER_MAUND || 40) / 1000;
      var grainK = c.K != null ? c.K * tonnes : null;
      var strawK = c.resK != null ? c.resK * tonnes : null;
      var h = bar('K₂O in the bags you apply', k, Math.max(k, grainK == null ? 1 : grainK, (grainK || 0) + (strawK || 0)), '#2D5A3C');
      h += '<p class="pt-cap pt-mt-s">The bags you apply also carry ' + fmt(n) + ' kg of nitrogen.</p>';
      /* PP rows VK9 and B11 (9 Dec 2026): the note names both figures; the 2 wheat sentences are true of the wheat plan only. */
      h += '<p class="pt-cap pt-mt-s">The K₂O and the nitrogen shown above are the amounts in Vital Potash only.' +
        (crop === 'wheat' ? ' Under VAN’s wheat plan, you also apply Fusion Potash at land preparation and sowing. You also apply VL-Potash Liquid as a foliar spray.' : '') + '</p>';
      if (grainK !== null) {
        h += bar('Estimated K₂O taken out in the harvested ' + esc(name) + ', at ' + fmt(maunds) + ' maunds per acre', grainK, Math.max(k, grainK, grainK + (strawK || 0)), '#C88A2E');
        /* PP row VK10: wheat straw (bhoosa) "is"; maize and sunflower stalks (stover) "are". */
        var stalks = c.resLabel && /stalks/i.test(c.resLabel);
        if (strawK !== null) h += bar('Estimated K₂O taken out in the harvested ' + esc(name) + ' and the ' + (stalks ? 'stalks' : 'straw') + ' together, if the ' + esc(c.resLabel.toLowerCase()) + (stalks ? ' are' : ' is') + ' also removed', grainK + strawK, Math.max(k, grainK + strawK), '#7A5A43');
        h += '<p class="pt-cap pt-mt-s">K₂O taken out is estimated from published values per tonne of harvest from the International Plant Nutrition Institute (IPNI). These are reference values, not measurements from Pakistani fields.</p>';
      } else {
        h += '<p class="pt-cap pt-mt-s">There is no published figure for the K₂O taken out by ' + esc(name) + ', so only the K₂O in your bags is shown.</p>';
      }
      h += '<p class="pt-cap pt-mt-s">Across Pakistan, far less potash is applied than nitrogen. In 2024, Pakistan applied 83 kg of nitrogen for every 1 kg of K₂O, by our calculation from FAO estimates. In the fiscal year 2024-25, K₂O was 1% of the fertiliser nutrients applied in Pakistan (NFDC Fertilizer Review 2024-25).</p>';
      q('bars').innerHTML = h;
    }
    box.querySelector('#fs-vp-crop').addEventListener('change', function (e) {
      crop = e.target.value;
      bags = planBags(crops.filter(function (x) { return x.slug === crop; })[0]);
      box.querySelector('#fs-vp-bags').value = bags;
      draw();
    });
    box.querySelector('#fs-vp-bags').addEventListener('input', function (e) { bags = num(e.target.value); draw(); });
    box.querySelector('#fs-vp-maunds').addEventListener('input', function (e) { maunds = num(e.target.value); draw(); });
    draw();
  }

  /* ---------- Green Phosphate ---------- */
  function greenPhosphate(box, pre) {
    var ds = D.districts || [], district = '', bag = 50;
    box.innerHTML =
      '<div class="pt-grid"><div>' +
      '<label class="pt-lab" for="fs-gp-district">Your district, Punjab</label>' +
      '<select id="fs-gp-district" class="pt-input pt-select"><option value="">Pick a district</option>' +
      ds.map(function (d) { return '<option value="' + esc(d.key) + '">' + esc(d.name) + '</option>'; }).join('') + '</select>' +
      '<p class="pt-small pt-mt" data-o="soil"></p></div>' +
      '<div><div class="pt-row"><span class="pt-small">Bag</span><button type="button" class="pt-btn" data-bag="50">50 kg</button><button type="button" class="pt-btn" data-bag="35">35 kg</button></div>' +
      '<p class="pt-small pt-mt" data-o="carry"></p><div data-o="svg"></div></div></div>';
    var q = function (k) { return box.querySelector('[data-o="' + k + '"]'); };
    function draw() {
      var d = ds.filter(function (x) { return x.key === district; })[0];
      var ph = d ? d.pH : undefined;
      if (d) {
        q('soil').classList.remove('pt-muted');
        q('soil').innerHTML = 'In ' + esc(d.name) + ', the median soil pH in the Punjab soil testing programme was <b>' + ph.toFixed(2) + '</b>' +
          (d.pBand ? ', and available phosphorus was rated <b>' + esc(d.pBand) + '</b>' : '') + ', from ' + d.n.toLocaleString('en-PK') + ' samples.' +
          /* PP rows T3, T4 and D2 (9 Dec 2026): 1 text for every district, with no pH test. */
          ' Punjab’s soil is calcareous. In calcareous soil, calcium reacts with a large part of the applied phosphate. Over time, the reaction turns the phosphate into forms that dissolve very slowly. The root can then take up very little of it.' +
          ' <a href="' + pre + 'soil.html">See the full district figures in the Soil Atlas.</a>';
      } else {
        q('soil').classList.add('pt-muted');
        q('soil').textContent = 'Choose your district to see its median soil pH and phosphorus rating from the Punjab soil testing programme. A district median does not describe any single field.';
      }
      box.querySelectorAll('[data-bag]').forEach(function (b) { b.classList.toggle('is-on', Number(b.getAttribute('data-bag')) === bag); });
      /* PP row B13 (answer 64): the P₂O₅ figure of this sentence only takes 1 decimal place, with ".0" dropped (50 kg: 16; 35 kg: 11.2).
         The shared fmt above does not change. */
      var p2o5 = String(Math.round(bag * 0.32 * 10) / 10);
      q('carry').innerHTML = 'By its declared analysis (6:32:0), a ' + bag + ' kg bag of Green Phosphate carries <b class="fig">' + p2o5 + ' kg of P₂O₅</b> and <b class="fig">' + fmt(bag * 0.06) + ' kg of nitrogen</b>. A 50 kg bag of Fusion Phosphate (TSP) carries 23 kg of P₂O₅ and no nitrogen. Fusion Phosphate granules are not coated. On each crop’s plan page you can switch between Green Phosphate and Fusion Phosphate.';
      /* PP rows D1, T9 to T12: the pale circle of radius 42 and its label leave the drawing; the ring is labelled "Humic coating". */
      q('svg').innerHTML = '<svg viewBox="0 0 320 120" class="pt-svg" role="img" aria-label="1 Green Phosphate granule with its humic coating, in calcareous soil">' +
        '<rect width="320" height="120" fill="#EFE6DA"/>' +
        '<text x="10" y="18" font-size="11" fill="#7A5A43" ' + F + '>Calcareous soil</text>' +
        '<circle cx="160" cy="66" r="14" fill="#7A5A43"/>' +
        '<circle cx="160" cy="66" r="18" fill="none" stroke="#2D5A3C" stroke-width="3"/>' +
        '<text x="160" y="118" font-size="10.5" fill="#6B6A62" text-anchor="middle" ' + F + '>Humic coating</text></svg>';
    }
    box.querySelector('#fs-gp-district').addEventListener('change', function (e) { district = e.target.value; draw(); });
    box.querySelectorAll('[data-bag]').forEach(function (b) { b.addEventListener('click', function () { bag = Number(b.getAttribute('data-bag')); draw(); }); });
    draw();
  }

  var TOOLS = { 'vital-urea': vitalUrea, 'vital-potash': vitalPotash, 'green-phosphate': greenPhosphate };
  document.querySelectorAll('[data-ptool]').forEach(function (box) {
    var f = TOOLS[box.getAttribute('data-ptool')];
    if (f) f(box, box.getAttribute('data-pre') || '../');
  });
})();
