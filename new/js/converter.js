/* Unit and bag converter, 1 Dec 2026. A plain-script port of the old site's Converter (source/src/components/Converter.tsx, 8 Sep 2026).
   The area and weight factors are exact definitions:
     1 acre = 4,046.856 m2 = 0.404686 ha; 1 acre = 8 kanal = 160 marla; 1 murabba = 25 acres; 1 maund (Pakistan) = 40 kg.
   "What's in the bag" reads the declared analyses in data/brands.js (the same data as the product pages) and multiplies by the pack size.
   It lists packs sold by weight (kg) and liquids declared in % w/v (sold by the litre; % w/v x litres / 100 = kg).
   A liquid whose declared analysis were not w/v would be left out (converting litres to kilograms would need its density);
   under Tahir's ruling of 30 Nov 2026 all liquid brands are declared w/v, so all 24 brands are listed. */
(function () {
  'use strict';
  var box = document.getElementById('converterTool');
  if (!box) return;
  var AREA = [['Acre', 1], ['Hectare', 2.471054], ['Kanal', 0.125], ['Marla', 0.00625], ['Murabba (25 acres)', 25]];
  var WEIGHT = [['Kilogram', 1], ['Maund (40 kg)', 40], ['Tonne', 1000], ['50 kg bag', 50], ['25 kg bag', 25]];
  var fmt = function (v, d) { return (isFinite(v) ? v : 0).toLocaleString('en-GB', { maximumFractionDigits: d == null ? 2 : d }); };
  // Kilograms of nutrient always show 2 decimals, so every result in the bag tab has the same form (editor item 9).
  // Below 0.01 kg, 3 decimals, so a small amount never shows as 0.00 kg (fact check 1g).
  var kg2 = function (v) { v = isFinite(v) ? v : 0; return v.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  // Below 0.01 kg the amount is shown in grams, exactly, so it is never rounded to 0.00 kg or rounded up (fact check 1g and re-check 2).
  var amount = function (v, min) {
    // An 'at least' figure is rounded down, never up, so it never states more than the label declares (fact check round 2).
    if (min) v = v < 0.01 ? Math.floor(v * 10000 + 1e-9) / 10000 : Math.floor(v * 100 + 1e-9) / 100;
    return v > 0 && v < 0.01 ? (v * 1000).toLocaleString('en-GB', { maximumFractionDigits: 1 }) + ' g' : kg2(v) + ' kg';
  };
  // Unit names in lower case, singular for exactly 1 (editor item 7).
  var unit = function (v, one, many) { return (Math.abs(v - 1) < 1e-9 ? one : many); };
  var num = function (el) { var v = parseFloat(String(el.value).replace(/,/g, '')); return isFinite(v) && v > 0 ? v : 0; };
  var $ = function (s) { return box.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function opts(sel, list, pick) { sel.innerHTML = list.map(function (o) { return '<option' + (o[0] === pick ? ' selected' : '') + '>' + esc(o[0]) + '</option>'; }).join(''); }
  function tiles(el, rows) {
    el.innerHTML = rows.map(function (r) { var v = Number(fmt(r[1]).replace(/,/g, '')); return '<div class="cv-tile"><span class="cv-tile__v fig">' + fmt(r[1]) + '</span><span class="cv-tile__l">' + esc(unit(v, r[0][0], r[0][1])) + '</span></div>'; }).join('');
  }

  /* Tabs */
  var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
  function pick(i, focus) {
    tabs.forEach(function (t, j) {
      var on = i === j; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, j) {
    t.addEventListener('click', function () { pick(j); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); pick((j + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick((j + tabs.length - 1) % tabs.length, true); }
    });
  });

  /* Land */
  var aVal = $('#cvAreaVal'), aUnit = $('#cvAreaUnit'), aOut = $('#cvAreaOut');
  opts(aUnit, AREA, 'Acre');
  function area() {
    var acres = num(aVal) * AREA[aUnit.selectedIndex][1];
    tiles(aOut, [[['acre', 'acres'], acres], [['hectare', 'hectares'], acres / 2.471054], [['kanal', 'kanal'], acres * 8], [['marla', 'marla'], acres * 160]]);
  }
  aVal.addEventListener('input', area); aUnit.addEventListener('change', area); area();

  /* Weight and yield */
  var wVal = $('#cvWVal'), wUnit = $('#cvWUnit'), wOut = $('#cvWOut'), wYield = $('#cvYield');
  opts(wUnit, WEIGHT, 'Maund (40 kg)');
  function weight() {
    var kg = num(wVal) * WEIGHT[wUnit.selectedIndex][1];
    tiles(wOut, [[['kilogram', 'kilograms'], kg], [['maund', 'maunds'], kg / 40], [['tonne', 'tonnes'], kg / 1000], [['50 kg bag', '50 kg bags'], kg / 50]]);
    wYield.innerHTML = fmt(kg / 40, 1) + unit(Number(fmt(kg / 40, 1).replace(/,/g, '')), ' maund', ' maunds') + ' per acre is <b>' + fmt(kg / 1000 * 2.471054) + ' tonnes per hectare</b>. Most published research gives yield in tonnes per hectare.';
  }
  wVal.addEventListener('input', weight); wUnit.addEventListener('change', weight); weight();

  /* What's in the bag */
  var packs = [];
  (window.VAN_BRANDS || []).forEach(function (b) {
    var grades = b.grades || [{ name: '', nutrients: b.nutrients, packs: b.packs }];
    grades.forEach(function (g) {
      (g.packs || []).forEach(function (p) {
        var m = /^([\d.]+)\s*(kg|L)\b/.exec(p); if (!m) return;
        var size = parseFloat(m[1]), unit = m[2], u = b.unit || '%';
        if (unit === 'L' && u !== '% w/v') return;
        if (unit === 'kg' && u !== '%' && u !== '% w/w') return;
        // Tahir, 1 Dec 2026: a figure declared as a minimum ('32 min', '27 (minimum)') is shown as 'at least'.
        var nut = (g.nutrients || []).map(function (n) { return [n[0], parseFloat(n[1]), /min/i.test(n[1])]; }).filter(function (n) { return n[1] > 0; });
        if (!nut.length) return;
        packs.push({ label: b.name + (g.name ? ' ' + g.name : '') + ', ' + size + ' ' + unit, size: size, unit: unit, wv: unit === 'L', nut: nut });
      });
    });
  });
  var pSel = $('#cvProduct'), pNum = $('#cvPacks'), pCap = $('#cvPackCap'), pOut = $('#cvBagOut');
  pSel.innerHTML = packs.map(function (p, i) { return '<option value="' + i + '">' + esc(p.label) + '</option>'; }).join('');
  function bag() {
    var p = packs[pSel.value | 0]; if (!p) return;
    var n = num(pNum);
    // Editor items 2 and 4(b): complete sentences; the liquid note explains % w/v.
    var one = Math.abs(n - 1) < 1e-9;
    pCap.textContent = fmt(n) + (one ? ' pack' : ' packs') + ' of ' + p.size + ' ' + p.unit + (one ? ' holds ' : ' hold ') + fmt(n * p.size) + ' ' + p.unit + ' in total.' +
      (p.wv ? ' This product is a liquid. Its label gives each ingredient as a percentage weight per volume (% w/v). A figure in % w/v is the grams of the ingredient in every 100 ml of the product. 1 L of the product holds 10 times that figure in grams.' : '');
    pOut.innerHTML = p.nut.map(function (r) { return '<div class="cv-tile"><span class="cv-tile__v fig">' + (r[2] ? '<span class="cv-min">at least </span>' : '') + amount(p.size * n * r[1] / 100, r[2]) + '</span><span class="cv-tile__l">' + esc(r[0]) + '</span></div>'; }).join('');
  }
  pSel.addEventListener('change', bag); pNum.addEventListener('input', bag); bag();
})();
