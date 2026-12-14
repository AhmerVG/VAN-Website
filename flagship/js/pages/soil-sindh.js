/* Soil Atlas, Sindh view. 14 Dec 2026 (Tahir: "Sindh A, district atlas", approved 14 Dec 2026).
   Every figure is a district figure from FAO (2017), Soil Fertility Atlas of Pakistan: The Sindh Province, Annexure III.
   Record: F:\Clients\Syngenta\Sindh Soil Data. Each part renders to HTML text; the build runs the same code
   (VAN_SINDH_SSR) to write the page's first state, so the page reads the same with and without JavaScript. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : globalThis;
  var SSR = !!W.VAN_SINDH_SSR || typeof document === 'undefined';
  var DATA = {"d":{"Badin":{"ph":[8.2,7.4,10.5,1198],"ec":[3.6,0.1,47.2,1198],"om":[0.84,0.1,2.13,983],"p":[3.4,1.0,32.0,997],"k":[211.0,38.0,400.0,1081]},"Dadu":{"ph":[8.2,7.6,9.1,149],"ec":[1.6,0.2,10.8,149],"om":[0.81,0.2,1.6,148],"p":[2.6,1.0,15.0,149],"k":[176.0,40.0,400.0,141]},"Ghotki":{"ph":[8.3,7.6,10.9,1284],"ec":[0.9,0.1,14.8,1284],"om":[0.64,0.1,1.78,1279],"p":[3.4,1.0,22.0,1284],"k":[187.0,26.0,400.0,1179]},"Hyderabad":{"ph":[8.2,7.4,9.9,1295],"ec":[1.5,0.08,29.0,1295],"om":[0.8,0.11,2.5,1293],"p":[4.3,1.0,30.0,1294],"k":[181.0,30.0,400.0,1197]},"Jacobabad":{"ph":[8.2,7.8,10.2,321],"ec":[2.6,0.3,25.6,321],"om":[0.66,0.1,2.1,320],"p":[3.2,1.0,25.0,320],"k":[189.0,34.0,400.0,300]},"Jamshoro":{"ph":[8.1,7.5,8.9,232],"ec":[0.8,0.1,10.7,232],"om":[0.47,0.1,1.85,229],"p":[3.5,1.0,35.0,231],"k":[129.0,30.0,400.0,231]},"Kambar Shahdadkot":{"ph":[8.2,7.5,8.8,130],"ec":[3.0,0.18,13.0,130],"om":[1.02,0.23,1.65,130],"p":[3.1,1.0,16.0,130],"k":[205.0,60.0,400.0,108]},"Kashmore":{"ph":[8.4,7.8,10.6,50],"ec":[2.0,0.32,13.97,50],"om":[0.89,0.22,1.67,50],"p":[2.4,1.0,13.0,50],"k":[261.0,134.0,400.0,34]},"Khairpur":{"ph":[8.2,7.0,10.4,5228],"ec":[1.3,0.1,39.2,5228],"om":[0.73,0.1,2.1,5210],"p":[4.3,1.0,49.0,5225],"k":[176.0,26.0,400.0,4856]},"Larkana":{"ph":[8.0,7.5,8.2,19],"ec":[0.4,0.17,0.9,19],"om":[0.88,0.36,1.32,19],"p":[4.7,2.0,8.0,19],"k":[156.0,78.0,266.0,19]},"Matiari":{"ph":[8.2,7.3,10.7,4576],"ec":[1.3,0.1,27.3,4576],"om":[0.91,0.1,2.21,4555],"p":[3.8,1.0,48.0,4575],"k":[184.0,26.0,400.0,4254]},"Mirpur Khas":{"ph":[8.2,7.15,9.7,3180],"ec":[2.1,0.08,36.8,3179],"om":[0.81,0.1,2.11,3166],"p":[4.9,1.0,52.0,3176],"k":[203.0,26.0,400.0,2928]},"Shaheed Benazirabad":{"ph":[8.1,7.2,10.2,2139],"ec":[1.5,0.1,46.0,2139],"om":[0.83,0.1,1.99,2135],"p":[4.0,1.0,28.0,2139],"k":[179.0,30.0,400.0,1961]},"Naushahro Feroze":{"ph":[8.3,7.5,10.4,888],"ec":[3.0,0.12,54.3,888],"om":[0.8,0.1,2.09,887],"p":[3.9,1.0,36.0,888],"k":[206.0,32.0,400.0,756]},"Sanghar":{"ph":[8.2,7.1,10.5,3949],"ec":[2.0,0.11,49.0,3949],"om":[0.79,0.1,2.19,3893],"p":[3.8,1.0,39.0,3948],"k":[190.0,26.0,400.0,3667]},"Shikarpur":{"ph":[8.4,7.5,10.5,914],"ec":[2.2,0.1,37.2,914],"om":[0.75,0.1,1.95,914],"p":[4.3,1.0,42.0,914],"k":[192.0,30.0,400.0,797]},"Sukkur":{"ph":[8.4,7.0,10.8,1833],"ec":[2.3,0.11,55.6,1833],"om":[0.69,0.1,1.92,1828],"p":[3.7,1.0,50.0,1833],"k":[183.0,28.0,400.0,1544]},"Tando Allahyar":{"ph":[8.2,7.1,9.9,2271],"ec":[1.4,0.11,40.3,2271],"om":[0.82,0.1,1.99,2262],"p":[5.3,1.0,53.0,2270],"k":[200.0,30.0,400.0,2037]},"Tando Muhammad Khan":{"ph":[8.4,7.5,10.5,386],"ec":[1.8,0.1,35.0,386],"om":[0.83,0.1,1.93,381],"p":[4.5,1.0,26.0,386],"k":[169.0,38.0,400.0,371]},"Tharparkar":{"ph":[7.9,7.7,8.2,41],"ec":[0.3,0.16,1.21,41],"om":[0.86,0.13,1.39,41],"p":[2.1,1.0,5.0,41],"k":[185.0,56.0,330.0,41]},"Thatta":{"ph":[8.2,7.4,10.2,654],"ec":[4.1,0.1,53.0,654],"om":[0.8,0.11,2.21,646],"p":[4.3,1.0,32.0,654],"k":[206.0,26.0,400.0,580]},"Umerkot":{"ph":[8.2,7.5,10.6,750],"ec":[3.7,0.12,48.6,751],"om":[0.77,0.1,2.14,741],"p":[4.2,1.0,28.0,751],"k":[191.0,26.0,400.0,700]}},"pos":{"Khairpur":[68.99,26.86],"Karachi":[67.25,25.05],"Thatta":[67.75,24.85],"Tharparkar":[70.09,24.91],"Umerkot":[69.83,25.37],"Jamshoro":[67.91,25.7],"Dadu":[67.64,26.76],"Tando Muhammad Khan":[68.47,24.89],"Hyderabad":[68.49,25.39],"Tando Allahyar":[68.79,25.44],"Badin":[68.83,24.72],"Mirpur Khas":[69.19,25.23],"Matiari":[68.42,25.82],"Shaheed Benazirabad":[68.4,26.27],"Sanghar":[69.23,25.95],"Naushahro Feroze":[68.14,26.82],"Kambar Shahdadkot":[67.72,27.62],"Jacobabad":[68.45,28.08],"Shikarpur":[68.67,27.86],"Ghotki":[69.53,27.84],"Sukkur":[69.12,27.52],"Kashmore":[69.38,28.18],"Larkana":[68.21,27.56],"Sujawal":[68.15,24.35]},"none":["Karachi","Sujawal"]};
  var D = DATA.d, NAMES = Object.keys(D).sort(), ALL = NAMES.concat(DATA.none).sort();
  // 1 = higher is stronger; -1 = higher is weaker (pH and salinity)
  var TESTS = {
    p:  { name: 'Phosphorus (Olsen)', short: 'Phosphorus', unit: 'ppm', dp: 1, dir: 1 },
    k:  { name: 'Potassium', short: 'Potassium', unit: 'ppm', dp: 0, dir: 1 },
    om: { name: 'Organic matter', short: 'Organic matter', unit: '%', dp: 2, dir: 1 },
    ph: { name: 'pH', short: 'pH', unit: '', dp: 1, dir: -1 },
    ec: { name: 'Salinity (EC)', short: 'Salinity', unit: 'dS/m', dp: 1, dir: -1 }
  };
  var ORDER = ['p', 'k', 'om', 'ph', 'ec'];
  var FIND = {
    p: 'In 21 of the 22 districts, the average available phosphorus was 5.0 ppm or less',
    k: 'District average potassium ran from 129 ppm in Jamshoro to 261 ppm in Kashmore',
    om: 'In 21 of the 22 districts, the average organic matter was below 1%',
    ph: 'Every district average pH was between 7.9 and 8.4',
    ec: 'District average salinity ran from 0.3 dS/m in Tharparkar to 4.1 dS/m in Thatta'
  };
  var NOTE = {
    p: 'The ICARDA manual (2013) rates Olsen phosphorus below 8 ppm as low. All 22 district averages were below 8 ppm. The average across all 31,274 phosphorus samples was 4.13 ppm. Tando Allahyar is the only district above 5.0 ppm, at 5.3 ppm.',
    k: 'The ICARDA manual (2013) rates potassium above 150 ppm as adequate, by the ammonium acetate method. 21 of the 22 district averages were above 150 ppm. Jamshoro was at 129 ppm. The atlas does not state its potassium method, so this comparison is a guide only.',
    om: 'Organic matter holds nutrients and water in the soil. Kambar Shahdadkot is the only district at 1% or more, at 1.02%.',
    ph: 'Every district average was above pH 7.5.',
    ec: 'Soil is rated saline above 4 dS/m when EC is measured in a saturated soil paste. The atlas measured EC in 1 part soil to 2.5 parts water, so its figures cannot be compared with that level.'
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function fmt(v, t) { return v.toFixed(TESTS[t].dp); }
  // lowest and highest samples are shown as the atlas prints them (up to 2 decimals)
  function raw(v) { return String(Number(v.toFixed(2))); }
  function withUnit(v, t) { var u = TESTS[t].unit; return fmt(v, t) + (u === '%' ? '%' : u ? ' ' + u : ''); }
  function range(t) { var a = NAMES.map(function (n) { return D[n][t][0]; }); return [Math.min.apply(null, a), Math.max.apply(null, a)]; }
  var RUST = [181, 82, 42], GOLD = [227, 169, 60], GREEN = [46, 125, 79];
  function mix(a, b, f) { return 'rgb(' + a.map(function (x, i) { return Math.round(x + (b[i] - x) * f); }).join(',') + ')'; }
  function colour(t, v) {
    var r = range(t), f = r[1] > r[0] ? (v - r[0]) / (r[1] - r[0]) : 0.5;
    if (TESTS[t].dir < 0) f = 1 - f;
    return f < 0.5 ? mix(RUST, GOLD, f * 2) : mix(GOLD, GREEN, (f - 0.5) * 2);
  }
  var S = { map: 'p', rank: 'p', dist: 'Badin' };

  function chips(part, on) {
    return '<div class="ss-chips" role="group" aria-label="Soil test">' + ORDER.map(function (t) {
      return '<button type="button" class="sa-chip' + (t === on ? ' on' : '') + '" aria-pressed="' + (t === on) + '" data-ss="' + part + '" data-t="' + t + '">' + esc(TESTS[t].name) + '</button>';
    }).join('') + '</div>';
  }
  // map: 1 circle for each district, at its approximate position
  // labels that sit to the left of their circle, so that neighbouring names do not overlap
  var LEFT = { 'Kambar Shahdadkot': 1, 'Hyderabad': 1, 'Dadu': 1, 'Karachi': 1, 'Thatta': 1, 'Jamshoro': 1, 'Jacobabad': 1 };
  function xy(n) { var p = DATA.pos[n]; return [Math.round((p[0] - 66.95) * 0.8957 * 200 + 100), Math.round((28.4 - p[1]) * 200 + 24)]; }
  function mapHtml() {
    var t = S.map, r = range(t);
    var h = chips('map', t) + '<div class="ss-mapwrap"><svg class="ss-map" viewBox="0 0 800 860" role="img" aria-label="' + esc('Sindh districts coloured by their district average for ' + TESTS[t].name) + '">';
    ALL.forEach(function (n) {
      var c = xy(n), has = !!D[n], v = has ? D[n][t][0] : null, sel = n === S.dist;
      var right = !LEFT[n];
      h += '<g class="ss-d' + (sel ? ' on' : '') + '"' + (has ? ' data-ss="dist" data-n="' + esc(n) + '" tabindex="0" role="button" aria-label="' + esc(n + ', ' + withUnit(v, t)) + '"' : '') + '>'
        + '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="21" fill="' + (has ? colour(t, v) : '#d9d3c7') + '"' + (sel ? ' stroke="#171A16" stroke-width="3"' : ' stroke="#fff" stroke-width="1.5"') + '/>'
        + '<text class="ss-v" x="' + c[0] + '" y="' + (c[1] + 4) + '" text-anchor="middle">' + (has ? esc(fmt(v, t)) : '–') + '</text>'
        + '<text class="ss-n" x="' + (right ? c[0] + 26 : c[0] - 26) + '" y="' + (c[1] + 4) + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(n) + '</text></g>';
    });
    h += '</svg></div>';
    var lo = TESTS[t].dir > 0 ? r[0] : r[1], hi = TESTS[t].dir > 0 ? r[1] : r[0];
    h += '<div class="sa-legend"><span class="k-fig">' + esc(withUnit(lo, t)) + '</span><div class="sa-bar" style="background:linear-gradient(90deg, #B5522A, #E3A93C, #2E7D4F)"></div><span class="k-fig">' + esc(withUnit(hi, t)) + '</span></div>';
    h += '<p class="k-cap">Each circle is 1 district, at its approximate position, with its average inside. Rust marks the least favourable district average for this soil test and green the most favourable. The colours compare the districts with each other and are not ratings. Grey circles have no results in the atlas. Tap a district to see all its results below.</p>';
    h += '<div class="k-card sa-reading"><span class="k-eyebrow">' + esc(TESTS[t].name) + '</span><h3>' + esc(FIND[t]) + '</h3><p class="k-small">' + esc(NOTE[t]) + '</p></div>';
    return h;
  }
  function distHtml() {
    var n = S.dist, d = D[n];
    var h = '<label class="ss-pick"><span class="k-b">District</span><select data-ss="pick">' + ALL.map(function (x) {
      return '<option value="' + esc(x) + '"' + (x === n ? ' selected' : '') + (D[x] ? '' : ' disabled') + '>' + esc(x) + (D[x] ? '' : ' (no results)') + '</option>';
    }).join('') + '</select></label>';
    h += '<div class="k-card"><h3>' + esc(n) + '</h3><div class="k-tablewrap"><table class="ss-table"><thead><tr><th scope="col">Soil test</th><th scope="col">District average</th><th scope="col">Lowest sample</th><th scope="col">Highest sample</th><th scope="col">Samples</th></tr></thead><tbody>';
    ORDER.forEach(function (t) {
      var x = d[t];
      h += '<tr><th scope="row">' + esc(TESTS[t].name) + (TESTS[t].unit ? ' <span class="k-cap">' + esc(TESTS[t].unit) + '</span>' : '') + '</th><td class="k-fig">' + esc(fmt(x[0], t)) + '</td><td>' + esc(raw(x[1])) + '</td><td>' + esc(raw(x[2])) + '</td><td>' + x[3].toLocaleString('en-US') + '</td></tr>';
    });
    h += '</tbody></table></div>';
    var few = d.ph[3] < 100;
    if (few) h += '<p class="k-cap">The results of ' + esc(n) + ' rest on ' + d.ph[3] + ' samples, so its averages are less certain than those of most districts.</p>';
    if (n === 'Jacobabad') h += '<p class="k-cap">The atlas’s main table prints 0 as the lowest pH and the lowest EC in Jacobabad. Its district profile page gives 7.8 and 0.3, which are shown here.</p>';
    if (d.k[2] === 400) h += '<p class="k-cap">400 ppm is the highest potassium value that the atlas prints for any district.</p>';
    h += '<p class="k-cap">A district average does not describe every field in the district. Your own field needs its own soil test.</p></div>';
    return h;
  }
  function rankHtml() {
    var t = S.rank, r = range(t), max = r[1] * 1.08;
    var rows = NAMES.slice().sort(function (a, b) { return (D[a][t][0] - D[b][t][0]) * TESTS[t].dir; });
    var h = chips('rank', t) + '<div class="k-card"><h3>' + esc(FIND[t]) + '</h3><p class="k-cap">District averages, least favourable at the top. Bars are coloured as on the map.</p><div class="ss-bars">';
    rows.forEach(function (n) {
      var v = D[n][t][0];
      h += '<div class="ss-bar' + (n === S.dist ? ' on' : '') + '"><span class="ss-bar__n">' + esc(n) + '</span><span class="ss-bar__t"><i style="width:' + (v / max * 100).toFixed(1) + '%;background:' + colour(t, v) + '"></i></span><span class="ss-bar__v k-fig">' + esc(fmt(v, t)) + '</span></div>';
    });
    h += '</div><p class="k-cap">Unit: ' + esc(TESTS[t].unit || 'pH units') + '. ' + esc(NOTE[t]) + '</p></div>';
    return h;
  }
  var PARTS = { map: ['ss-map', mapHtml], dist: ['ss-dist', distHtml], rank: ['ss-rank', rankHtml] };
  function render(k) { var el = document.getElementById(PARTS[k][0]); if (el) el.innerHTML = PARTS[k][1](); }
  function pickDist(n) { if (!D[n]) return; S.dist = n; render('dist'); render('map'); render('rank'); }

  if (SSR) { W.VAN_SINDH_FIRST = { map: mapHtml(), dist: distHtml(), rank: rankHtml() }; return; }
  var root = document.getElementById('main'); if (!root) return;
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ss]'); if (!b) return;
    var a = b.getAttribute('data-ss');
    if (a === 'map' || a === 'rank') { S[a] = b.getAttribute('data-t'); render(a); }
    else if (a === 'dist') { pickDist(b.getAttribute('data-n')); var el = document.getElementById('sindh-district'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  });
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var b = e.target.closest && e.target.closest('[data-ss="dist"]'); if (!b) return;
    e.preventDefault(); b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  root.addEventListener('change', function (e) { if (e.target.getAttribute('data-ss') === 'pick') pickDist(e.target.value); });
})();
