/* The Nutrition creator on the crop plan pages (section #creator), ported 30 Nov 2026 from the old site's React
   component NutritionCreator.tsx and SoilAdjustmentPanel.tsx, with the same arithmetic and words. Its data
   (window.VAN_CREATOR_DATA) is exported from the old site's source into creator-data.js.
   The page carries the creator's published default view; this script finds the .k-card inside section#creator,
   keeps the pack pictures and brand links from that view, and replaces the view with the working tool.

   Shared state: window.VANAcres (one acres value per crop, shared with the shopping list, as useSharedAcres was):
     VANAcres.get(crop) -> number (1 when unset); VANAcres.set(crop, n) stores it and fires
     window event 'van-acres' with detail { crop, acres }. Nothing is stored beyond the page.
   Links read: ?district=KEY (any case), #card=d=KEY;r=2;n=48;p=5.1;... (wheat), #tehsil=KEY. */
(function () {
  'use strict'
  var D = window.VAN_CREATOR_DATA
  if (!D) return

  /* ---------- shared acres (same contract for every crop tool) ---------- */
  if (!window.VANAcres) {
    var acresStore = {}
    window.VANAcres = {
      get: function (crop) { return acresStore[crop] == null ? 1 : acresStore[crop] },
      set: function (crop, v) {
        var cur = acresStore[crop] == null ? 1 : acresStore[crop]
        if (v === cur) return
        acresStore[crop] = v
        try { window.dispatchEvent(new CustomEvent('van-acres', { detail: { crop: crop, acres: v } })) } catch (e) { }
      },
    }
  }

  /* ---------- helpers copied from the old source ---------- */
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
  var SHOWN_NAME = { 'VL-Potash': 'VL-Potash Liquid', 'VL-NPK(Gurilla) (8:8:6)': 'VL-NPK(Gurilla)' }
  var shownName = function (p) { return SHOWN_NAME[p] != null ? SHOWN_NAME[p] : p }
  var named = function (l) { return shownName(l.product) + (l.grade ? ', ' + l.grade : '') }
  var QUARTER = { '0.25': '¼', '0.5': '½', '0.75': '¾' }
  function fmtQty(n) {
    var r = Math.round(n * 100) / 100
    if (r < 0) return '-' + fmtQty(-r)
    if (r % 1 === 0) return String(r)
    var whole = Math.floor(r)
    var g = QUARTER[String(Math.round((r - whole) * 100) / 100)]
    return g ? (whole || '') + g : r.toFixed(2).replace(/0$/, '')
  }
  var shownQty = function (l) { return Math.max(0, l.qty + l.soilBumpQty + l.swapQty) }
  var LIQ = {}; D.liquidSlugs.forEach(function (s) { LIQ[s] = 1 })
  var packUnit = function (slug) { return slug && LIQ[slug] ? 'L' : 'kg' }
  var noStop = function (t) { return /[^.]\.$/.test(t) ? t.slice(0, -1) : t }
  var wa = function (text) { return 'https://wa.me/' + D.waDigits + '?text=' + encodeURIComponent(text) }
  var plural = function (a) { return a + ' acre' + (a > 1 ? 's' : '') }

  function fmt(v, digits) {
    if (digits == null) digits = 1
    var m = Math.pow(10, digits)
    return (Math.round(v * m + (v >= 0 ? 1e-9 : -1e-9)) / m).toFixed(digits)
  }
  var TOL = 0.05
  function fmtPair(a, b) {
    var unit = ' kg', digits = 1
    var lo = Math.min(a, b), hi = Math.max(a, b)
    var small = 0.5 / Math.pow(10, digits)
    if (hi - lo <= TOL) return hi > 0 && hi < small ? 'under ' + fmt(small * 2, digits) + unit : fmt(hi, digits) + unit
    if (hi < small) return 'under ' + fmt(small * 2, digits) + unit
    if (lo < small) return 'up to ' + fmt(hi, digits) + unit
    if (fmt(lo, digits) === fmt(hi, digits)) return fmt(hi, digits) + unit
    return fmt(lo, digits) + ' to ' + fmt(hi, digits) + unit
  }

  function bandForValue(p, value) {
    if (value === null || value === undefined || !isFinite(value)) return undefined
    var rs = D.ranges[p]
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i]
      var aboveMin = r.minOpen ? value > r.min : value >= r.min
      var belowMax = r.maxClosed ? value <= r.max : value < r.max
      if (aboveMin && belowMax) return r.band
    }
    return undefined
  }
  var paramInline = function (p) { var s = D.paramLabel[p]; return /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s }
  var regionalProfile = function (key) { if (!key) return undefined; for (var i = 0; i < D.districts.length; i++) if (D.districts[i].key === key) return D.districts[i]; return undefined }
  var squash = function (s) { return s.toUpperCase().replace(/[^A-Z0-9]/g, '') }
  function canonicalDistrict(raw) {
    if (raw == null) return null
    var t = raw.trim()
    if (!t) return raw
    var k = D.districtIndex[squash(t)]
    return k != null ? k : raw
  }
  function linkTehsilName(district) {
    if (!district) return ''
    var v = ''
    try { var m = /#tehsil=([^#&;]*)/.exec(window.location.hash); if (m) v = decodeURIComponent(m[1]) } catch (e) { return '' }
    if (!v) return ''
    var k = v.trim().toUpperCase()
    var list = D.tehsils[district] || []
    for (var i = 0; i < list.length; i++) if (list[i][0] === k || list[i][1].toUpperCase() === k) return list[i][1]
    return ''
  }
  /* gpsCard.ts */
  var CARD_PARAM = { p: 'P2O', k: 'K2O', zn: 'Zn', om: 'OM', b: 'B', ph: 'pH', ec: 'EC', fe: 'Fe', cu: 'Cu', mn: 'Mn' }
  var CARD_DEC = { p: 1, k: 0, zn: 2, om: 2, b: 2, ph: 2, ec: 2, fe: 2, cu: 2, mn: 2 }
  var roundHalfUp = function (v, dec) { return /e/i.test(String(v)) ? Math.round(v * Math.pow(10, dec)) / Math.pow(10, dec) : Number(Math.round(Number(v + 'e' + dec)) + 'e-' + dec) }
  function cardText(k, v) {
    if (v == null) return '–'
    var dec = CARD_DEC[k]
    var r = roundHalfUp(v, dec)
    if (k !== 'ec' && bandForValue(CARD_PARAM[k], r) !== bandForValue(CARD_PARAM[k], v)) return roundHalfUp(v, Math.min(3, dec + 1)).toFixed(Math.min(3, dec + 1))
    return r.toFixed(dec)
  }
  function cardTextByParam(p, v) { for (var k in CARD_PARAM) if (CARD_PARAM[k] === p) return cardText(k, v); return String(v) }
  function parseCardParam(s) {
    if (!s) return null
    var f = {}
    s.split(';').forEach(function (part) { var kv = part.split('='); if (kv[0] && kv[1] !== undefined) f[kv[0].trim()] = kv[1].trim() })
    var r = Number(f.r), n = Number(f.n)
    if (!(r > 0 && r <= 50) || !(n >= 20)) return null
    var values = {}
    for (var k in CARD_PARAM) {
      if (f[k] === undefined) continue
      var v = Number(f[k])
      if (isFinite(v) && v >= 0) values[CARD_PARAM[k]] = v
    }
    return { r: r, n: n, values: values }
  }

  /* ---------- the plan engine (planCalc.ts, soilAdjustment.ts) ---------- */
  function computeSoilBumps(soil, qtyBySlug, crop) {
    var bumps = {}
    crop.soilMap.forEach(function (e) {
      var param = e[0], slug = e[1]
      var band = soil[param]
      if (!band) return
      var mult = D.bump[band]
      var reduce = band === 'healthy' ? D.reduce[param] : undefined
      var base = qtyBySlug[slug] != null ? qtyBySlug[slug] : 0
      if (reduce) {
        if (!bumps[slug]) bumps[slug] = { bagsPerAcre: 0 }
        bumps[slug].bagsPerAcre -= base * reduce
        return
      }
      if (mult <= 0) return
      if (!bumps[slug]) bumps[slug] = { bagsPerAcre: 0 }
      bumps[slug].bagsPerAcre += base * 0.5 * mult
    })
    Object.keys(bumps).forEach(function (slug) {
      var cap = qtyBySlug[slug] != null ? qtyBySlug[slug] : Infinity
      if (bumps[slug].bagsPerAcre > cap) bumps[slug].bagsPerAcre = cap
      var floor = -(qtyBySlug[slug] != null ? qtyBySlug[slug] : 0) * 0.5
      if (bumps[slug].bagsPerAcre < floor) bumps[slug].bagsPerAcre = floor
    })
    return bumps
  }
  function computeSoilSwaps(soil, rows) {
    var swaps = []
    D.substitutions.forEach(function (sub) {
      var band = soil[sub.parameter]
      if (!band) return
      var mult = D.bump[band]
      if (mult <= 0) return
      var from = rows.filter(function (r) { return r.product === sub.fromProduct })[0]
      var to = rows.filter(function (r) { return r.slug === sub.toSlug })[0]
      if (!from || !to) return
      var fromPct = from.analysisPct[sub.nutrient] || 0, toPct = to.analysisPct[sub.nutrient] || 0
      if (!fromPct || !toPct) return
      var nIn = from.qtyPerAcre * from.packKg * (fromPct / 100)
      var shift = Math.min(nIn, nIn * 0.5 * mult)
      if (shift <= 0.01) return
      swaps.push({ fromProduct: sub.fromProduct, toSlug: sub.toSlug, fromDelta: -(shift / (from.packKg * (fromPct / 100))), toDelta: shift / (to.packKg * (toPct / 100)), parameter: sub.parameter, note: sub.note })
    })
    return swaps
  }
  function calcPlan(crop, acres, soil, noUrea) {
    var qtyBySlug = {}
    crop.rows.forEach(function (r) { if (r.slug) qtyBySlug[r.slug] = r.qtyPerAcre })
    var bumps = computeSoilBumps(soil, qtyBySlug, crop)
    var swaps = computeSoilSwaps(soil, crop.rows)
    /* 1 Jan 2027: once the last urea of wheat has passed there is no urea left to replace with Vital Urea */
    var swapStopped = !!noUrea && swaps.some(function (w) { return w.fromProduct === 'Urea' })
    if (noUrea) swaps = swaps.filter(function (w) { return w.fromProduct !== 'Urea' })
    var advisories = crop.advisories.filter(function (a) { var b = soil[a.parameter]; return b ? a.bands.indexOf(b) >= 0 : false })
    var soilAdjusted = Object.keys(bumps).length > 0 || swaps.length > 0
    var lines = crop.rows.map(function (r, i) {
      var bump = r.slug && bumps[r.slug] ? bumps[r.slug].bagsPerAcre : 0
      var swap = swaps.reduce(function (a, w) { return a + (w.fromProduct === r.product ? w.fromDelta : 0) + (r.slug && w.toSlug === r.slug ? w.toDelta : 0) }, 0)
      return { i: i, product: r.product, grade: r.grade || '', split: r.split || '', slug: r.slug, packKg: r.packKg, qty: r.qtyPerAcre * acres, soilBumpQtyPerAcre: bump, soilBumpQty: bump * acres,
        swapQtyPerAcre: swap, swapQty: swap * acres, analysisPct: r.analysisPct, price: r.price, noPrice: r.noPrice }
    })
    var nutrientKg = {}
    lines.forEach(function (l) {
      var totalKg = (l.qty + l.soilBumpQty + l.swapQty) * l.packKg
      for (var n in l.analysisPct) nutrientKg[n] = (nutrientKg[n] || 0) + (totalKg * l.analysisPct[n]) / 100
    })
    /* the nutrient totals stay the whole season's: only the list leaves urea out */
    if (noUrea) lines = lines.filter(function (l) { return l.product !== 'Urea' })
    return { lines: lines, swapStopped: swapStopped, nutrientKg: nutrientKg, soilAdjusted: soilAdjusted, swaps: swaps, advisories: advisories }
  }

  /* ---------- the tool ---------- */
  function mount(section) {
    var slug = (location.pathname.match(/([^\/]+)\.html$/) || [])[1]
    var crop = slug && D.crops[slug]
    var card0 = section.querySelector(':scope > .k-card')
    if (!crop || !card0) return
    var cropName = crop.name

    // pack pictures and brand links from the published default view, in plan order
    var packs = [], links = []
    card0.querySelectorAll('ul > li').forEach(function (li) {
      var pic = li.querySelector('.k-stack > div:first-child')
      packs.push(pic ? pic.innerHTML : '')
      var a = li.querySelector('a[href]')
      links.push(a ? a.getAttribute('href') : null)
    })
    var waBtn = card0.querySelector('a.btn--wa svg')
    var WA_ICON = waBtn ? waBtn.outerHTML : ''

    var st = { soil: {}, src: {}, district: '', card: null, showCost: false, typed: {} }
    var acres = function () { return window.VANAcres.get(slug) }
    var setAcres = function (v) { window.VANAcres.set(slug, v) }
    var params = crop.params

    function setSoilBand(p, band) {
      if (band) { st.soil[p] = band; st.src[p] = 'farmer' } else { delete st.soil[p]; delete st.src[p] }
    }
    function pickDistrict(key) {
      st.district = key
      st.card = null
      var profile = regionalProfile(key)
      var p
      if (!profile) {
        for (p in st.soil) if (st.src[p] === 'district' || st.src[p] === 'card') delete st.soil[p]
        for (p in st.src) if (st.src[p] === 'district' || st.src[p] === 'card') delete st.src[p]
        return
      }
      var oldSrc = Object.assign({}, st.src)
      for (p in st.soil) if ((oldSrc[p] === 'district' || oldSrc[p] === 'card') && !(p in profile.bands)) delete st.soil[p]
      for (p in profile.bands) { if (oldSrc[p] === 'farmer') continue; st.soil[p] = profile.bands[p] }
      for (p in st.src) if ((st.src[p] === 'district' || st.src[p] === 'card') && !(p in profile.bands)) delete st.src[p]
      for (p in profile.bands) { if (st.src[p] === 'farmer') continue; st.src[p] = 'district' }
    }
    function clearSoil() { st.soil = {}; st.src = {}; st.district = ''; st.card = null }
    var srcHas = function (v) { for (var p in st.src) if (st.src[p] === v) return true; return false }

    // links: ?district= and #card= (route parsing as router.ts)
    var linked = false
    ;(function () {
      var q = new URLSearchParams(location.search)
      var district = canonicalDistrict(q.get('district'))
      var h = location.hash.replace(/^#/, '')
      var card = null
      if (h.indexOf('card=') === 0) { var c = h.slice(5).split('#')[0]; try { card = decodeURIComponent(c) } catch (e) { card = c } }
      var cardDistrict = card ? canonicalDistrict(((/(?:^|;)d=([^;]*)/.exec(card) || [])[1]) || null) : null
      var dist = district != null ? district : cardDistrict
      if (!dist || !regionalProfile(dist)) return
      linked = true
      var info = slug === 'wheat' ? parseCardParam(card) : null   // CropPage passes no card to the other crops
      if (info) {
        st.district = dist; st.card = info
        for (var p in info.values) { var b = bandForValue(p, info.values[p]); if (b) { st.soil[p] = b; st.src[p] = 'card' } }
        return
      }
      pickDistrict(dist)
    })()

    // Wheat.tsx: the section head names the soil card while card rows are in use (wording only)
    var headSwap = slug === 'wheat' ? [
      ['Adjust the plan for your soil', 'Adjust the plan for this soil card'],
      ['Enter the readings from your soil report. If you have no report, choose your district. The soil rows are then filled with that district’s median readings from the Punjab soil testing programme, taken about 2016 to 2018. A median reading is the middle value of the samples tested in the district. The quantities then change to match those readings.',
        'The soil rows below are filled from the Soil Atlas card for the area near your land, and the quantities change to match that card. If you have your own soil test figures, type them over any row.'],
      ['The list below comes from the Nutrition creator. The Nutrition creator adjusts the quantities to your soil report, or to your district’s median readings if you have no report.', 'The list below comes from the Nutrition creator. The Nutrition creator adjusts the quantities to this soil card.'],
      ['Without a report, it uses your district’s median readings.', 'Without a report, it uses this soil card.'],
    ] : null
    var headCard = false
    function setHead(on) {
      if (!headSwap || on === headCard) return
      headCard = on
      var walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT)
      var nodes = [], n
      while ((n = walker.nextNode())) if (!(tool && tool.contains(n))) nodes.push(n)
      nodes.forEach(function (t) {
        headSwap.forEach(function (pair) { var a = on ? pair[0] : pair[1], b = on ? pair[1] : pair[0]; if (t.nodeValue.indexOf(a) >= 0 && t.nodeValue.indexOf(b) < 0) t.nodeValue = t.nodeValue.replace(a, b) })
      })
    }

    var tool = document.createElement('div')
    tool.className = 'k-card cp-panel nc'
    tool.setAttribute('data-creator', '')

    function messageText(totals, a, ureaDay) {
      var l1 = 'Hello VAN. My ' + cropName + ' plan for ' + plural(a) + ':'
      var ls = totals.lines.map(function (l) { return '• ' + named(l) + ', ' + fmtQty(shownQty(l)) + ' × ' + l.packKg + ' ' + packUnit(l.slug) })
      var fractional = totals.lines.some(function (l) { return Math.abs(shownQty(l) - Math.round(shownQty(l))) > 1e-6 })
      var profile = regionalProfile(st.district)
      var usedDistrictAvg = srcHas('district')
      var usedCard = srcHas('card') && st.card
      var name = profile ? profile.name.replace(' (all districts)', '') : ''
      var teh = profile ? linkTehsilName(st.district) : ''
      var where = teh ? name + ', tehsil ' + teh : name
      var soilNote = profile
        ? usedCard
          ? ['My district: ' + where + '.', 'Soil: no test of my own. The soil rows are from the Soil Atlas card for the area near my land: survey readings within ' + st.card.r + ' km, ' + st.card.n.toLocaleString('en-US') + ' samples. Not a test of my field.']
          : usedDistrictAvg
            ? ['My district: ' + where + '.', 'Soil: no test of my own. The soil rows are the district survey median.']
            : ['My district: ' + where + '.']
        : null
      return [l1].concat(ls, ureaDay != null ? ['(Ordinary urea is left out: my crop is on day ' + ureaDay + ' after sowing.)'] : [], fractional ? ['(Round up to whole packs.)'] : [], soilNote || [], ['Please confirm pricing and availability.'], soilNote ? [] : ['Please confirm my nearest dealer. My district is:']).join('\n')
    }

    function fmtValue(p, v) {
      var unit = D.paramUnit[p]
      var r = v >= 100 ? Math.round(v) : Math.round(v * 100) / 100
      return unit ? r + ' ' + unit : String(r)
    }

    function soilPanel() {
      var profile = regionalProfile(st.district)
      var anySet = Object.keys(st.soil).length > 0
      var card = st.card
      var h = '<div class="k-card k-card--soft nc-soil">'
      h += '<div class="k-cap k-b k-upper">Have a soil test? Adjust the plan for it</div>'
      h += '<p class="k-small k-muted">This soil adjustment is a trial version. For each reading below, type the number from your soil report or choose its level. If a nutrient reading is below Healthy, the plan adds more of the product that supplies that nutrient. The lower the level, the larger the addition, up to ½ of VAN’s published rate at Critical. If the phosphorus, potassium or zinc reading is Healthy, the plan cuts the rate of the product that supplies that nutrient by ¼. ' + esc(crop.sentence) + ' The soil adjustment never reduces the nitrogen rate. Leave a reading blank if your report does not give it.</p>'
      h += '<div class="k-card nc-district"><div class="k-cap k-b k-upper">No soil test yet? Start from your district</div><div class="k-row">'
      h += '<select class="nc-select" data-k="district" aria-label="Your district"><option value="">Choose your district…</option>'
      D.districts.forEach(function (p) { h += '<option value="' + esc(p.key) + '"' + (p.key === st.district ? ' selected' : '') + '>' + esc(p.name) + '</option>' })
      h += '</select>'
      if (anySet) h += '<button type="button" class="btn btn--small btn--ghost" data-k="clear">Clear all</button>'
      h += '</div>'
      if (profile && card && srcHas('card')) {
        h += '<p class="k-cap" data-card-note>These rows are filled in from the Soil Atlas card for the area near your land: the ' + esc(D.regionalSource.survey) + ', ' + esc(D.regionalSource.window) + ', readings within ' + card.r + ' km, ' + card.n.toLocaleString('en-US') + ' samples. They are not a test of your field. Rows for which the card has no reading are left blank and are not filled from the district. To use the district’s readings instead, press Clear all, then choose your district.</p>'
      }
      if (profile && !(card && srcHas('card'))) {
        var t = 'These rows are filled in from the ' + D.regionalSource.survey + ', ' + D.regionalSource.window + ': ' + profile.n.toLocaleString() + ' samples in ' + profile.name + '. ' + D.regionalSource.caution
        var miss = profile.missing.filter(function (m) { return params.indexOf(m) >= 0 && st.soil[m] === undefined })
        if (miss.length > 0) t += ' The survey has no valid ' + miss.map(paramInline).join(', ') + ' reading here, so ' + (miss.length > 1 ? 'those rows are' : 'that row is') + ' left blank.'
        var nc = profile.notComparable.filter(function (m) { return params.indexOf(m) >= 0 && st.soil[m] === undefined })
        if (nc.length) {
          var hasFe = nc.indexOf('Fe') >= 0, hasCu = nc.indexOf('Cu') >= 0
          var lead = hasFe && hasCu ? 'Copper here reads far below every other district, and iron far below most,'
            : hasCu ? 'Copper here reads far below every other district,'
              : hasFe ? 'Iron here reads far below most districts,'
                : nc.map(function (m, i) { return i ? paramInline(m) : D.paramLabel[m] }).join(' and ') + ' here ' + (nc.length > 1 ? 'read' : 'reads') + ' far below other districts,'
          t += ' ' + lead + ' which suggests a different laboratory method rather than a different soil. ' + (nc.length > 1 ? 'The readings are' : 'The reading is') + ' not comparable, so ' + (nc.length > 1 ? 'those rows are' : 'that row is') + ' left blank.'
        }
        h += '<p class="k-cap">' + esc(t) + '</p>'
      }
      h += '</div>'
      h += '<p class="k-cap">Levels, from lowest to highest: Critical, Weak, Average, Moderate, Healthy.</p>'
      h += '<div class="nc-params">'
      params.forEach(function (param) {
        var fromDistrict = st.src[param] === 'district', fromCard = st.src[param] === 'card'
        var dv = profile ? profile.values[param] : undefined
        var cv = card ? card.values[param] : undefined
        var unit = D.paramUnit[param]
        h += '<div class="nc-param" data-param="' + param + '"><span class="k-small k-b">' + esc(D.paramLabel[param])
        if (param === 'EC') h += '<span class="k-cap k-block">Enter the electrical conductivity (EC) measured in a saturation extract (ECe). A reading from a 1:2 soil-to-water extract is on a different scale and cannot be compared with these levels.</span>'
        if (param === 'P2O') h += '<span class="k-cap k-block">Enter the phosphorus (P) figure exactly as your lab report gives it, in ppm. Do not enter a P₂O₅ figure.</span>'
        if (param === 'K2O') h += '<span class="k-cap k-block">Enter the potassium (K) figure exactly as your lab report gives it, in ppm. Do not enter a K₂O figure.</span>'
        if (fromDistrict && dv !== undefined) h += '<span class="k-cap k-block">' + esc(profile.name) + ' typical · ' + esc(fmtValue(param, dv)) + '</span>'
        if (fromCard && cv !== undefined && card) h += '<span class="k-cap k-block" data-card-row="' + param + '">Soil card, ' + card.r + ' km around your land · ' + esc(cardTextByParam(param, cv)) + (unit ? ' ' + esc(unit) : '') + '</span>'
        h += '</span><div class="k-row nc-reading"><label class="k-cap">Your reading<input type="number" inputmode="decimal" step="any" min="0" class="nc-num" data-k="read" data-p="' + param + '" aria-label="' + esc(D.paramLabel[param] + ' reading' + (unit ? ', ' + unit : '')) + '" value="' + esc(st.typed[param] || '') + '">' + (unit ? '<span>' + esc(unit) + '</span>' : '') + '</label>'
        var ty = st.typed[param]
        if (ty && !bandForValue(param, Number(ty))) h += '<span class="k-cap nc-warn">This reading is outside VAN’s table, so the plan does not change for it.</span>'
        h += '</div><div class="nc-bands">'
        D.bandOrder.forEach(function (band) {
          var active = st.soil[param] === band
          var cls = 'nc-band' + (active ? ' is-on nc-band--' + band + (fromDistrict || fromCard ? ' is-typical' : '') : '')
          h += '<button type="button" class="' + cls + '" data-k="band" data-p="' + param + '" data-b="' + band + '" aria-pressed="' + active + '" aria-label="' + esc(D.paramLabel[param] + ': ' + D.bandLabel[band]) + '"><span class="nc-full">' + D.bandLabel[band] + '</span><span class="nc-short" aria-hidden="true">' + { critical: 'Crit', weak: 'Weak', average: 'Avg', moderate: 'Mod', healthy: 'Hlthy' }[band] + '</span></button>'
        })
        h += '</div></div>'
      })
      h += '</div>'
      if (srcHas('district')) h += '<p class="k-cap">Rows marked <em>typical</em> show the survey’s median reading for your district, not a reading from your land. Tap any level to replace it with your own reading.</p>'
      if (srcHas('card')) h += '<p class="k-cap">Rows marked <em>soil card</em> show the survey’s median reading for the area near your land, not a reading from your land. Tap any level to replace it with your own reading.</p>'
      h += '</div>'
      return h
    }

    function render() {
      var a = acres()
      /* 1 Jan 2027: same rule as the shopping list; sowing.js holds it and the visitor's choice */
      var V = window.VANSowing, ureaDay = slug === 'wheat' && V && V.ureaDone && V.setUreaAll ? V.ureaDone() : null
      var ureaAll = ureaDay !== null && V.ureaAll, noUrea = ureaDay !== null && !ureaAll
      var totals = calcPlan(crop, a, st.soil, noUrea)
      var macros = D.macroOrder.filter(function (n) { return totals.nutrientKg[n] > 0.01 })
      var otherEnd = function (n) { return totals.nutrientKg[n] + (crop.delta[n] || 0) * a }
      var cardRows = !!st.card && srcHas('card')
      var ownRows = srcHas('farmer')
      var soilWord = cardRows ? (ownRows ? 'for this soil card and your readings' : 'for this soil card') : 'for your soil'
      setHead(cardRows)
      var text = messageText(totals, a, noUrea ? ureaDay : null)
      var h = ''
      h += '<div class="k-row k-row--between nc-top"><div><span class="k-eyebrow">Nutrition creator · trial version</span><h3>The Nutrition creator list for your acres and your soil</h3><p class="k-muted k-small">Each quantity below is VAN’s published rate per acre for that product, multiplied by the number of acres you set. To adjust the quantities to your soil, enter your soil test readings below or choose your district.</p></div>'
      h += '<div class="k-row nc-acres"><span class="k-b">Acres</span><button type="button" class="nc-step cp-step" data-k="minus" aria-label="Fewer acres"' + (a <= 1 ? ' disabled' : '') + '>−</button><input type="number" min="1" max="50" class="nc-acresin k-fig cp-input cp-c" data-k="acres" aria-label="Acres" value="' + a + '"><button type="button" class="nc-step cp-step" data-k="plus" aria-label="More acres"' + (a >= 50 ? ' disabled' : '') + '>+</button></div></div>'
      h += '<div class="nc-grid"><ul class="k-plain nc-lines">'
      totals.lines.forEach(function (l) {
        var q = shownQty(l), u = packUnit(l.slug)
        h += '<li class="nc-line' + (l.slug ? '' : ' nc-line--other') + '"><div class="nc-pack">' + (packs[l.i] || '') + '</div><div class="nc-name">'
        if (l.slug) h += '<a class="k-pull" href="' + esc(links[l.i] || ('../brands/' + l.slug + '.html' + (({ 'Foliar grade': 'foliar', 'Fertigation grade': 'fertigation', '6:32 grade': '6-32', 'Granules': 'granules', 'Soluble powder': 'powder', 'Powder': 'powder' })[l.grade] ? '#' + ({ 'Foliar grade': 'foliar', 'Fertigation grade': 'fertigation', '6:32 grade': '6-32', 'Granules': 'granules', 'Soluble powder': 'powder', 'Powder': 'powder' })[l.grade] : ''))) + '">' + esc(shownName(l.product)) + '</a>'
        else h += '<span class="k-pull">' + esc(l.product) + '<span class="k-tag">not made by VAN</span></span>'
        h += '<div class="k-cap">' + (l.grade ? esc(l.grade) + (l.split ? ' (' + esc(l.split) + ')' : '') + ' · ' : '') + l.packKg + ' ' + u + ' ' + (u === 'L' || l.packKg === 1 ? 'pack' : 'bag') + '</div></div><div class="nc-qty"><div class="k-fig nc-big">' + fmtQty(q) + '</div><div class="k-cap">' + (Math.round(q * l.packKg * 10) / 10) + ' ' + u + ' total</div>'
        if (l.soilBumpQtyPerAcre > 0) h += '<div class="k-cap nc-up">+' + fmtQty(l.soilBumpQty) + ' ' + soilWord + '</div>'
        if (l.soilBumpQtyPerAcre < 0) h += '<div class="k-cap nc-down">−' + fmtQty(-l.soilBumpQty) + ' ' + soilWord + ', where the reading is healthy</div>'
        if (l.swapQtyPerAcre > 0.001) h += '<div class="k-cap nc-down">+' + fmtQty(l.swapQty) + '. Nitrogen moved here</div>'
        if (l.swapQtyPerAcre < -0.001) h += '<div class="k-cap">' + fmtQty(l.swapQty) + '. Nitrogen moved out</div>'
        h += '</div></li>'
      })
      if (ureaDay !== null) h += '<li class="k-card k-card--soft" data-urea-note><p class="k-small">' + (ureaAll
        ? 'This list is for the whole season and includes ordinary urea. Your crop is on day ' + ureaDay + ' after sowing, so the time for the last urea has passed.'
        : 'Ordinary urea is left out of this list, because your crop is on day ' + ureaDay + ' after sowing. The last urea is given no later than the second irrigation. In Punjab that comes by about day 90, and in lower Sindh it comes earlier.' + (totals.swapStopped ? ' Your pH reading would replace part of the urea with Vital Urea. That change is not made here, because the time for urea has passed.' : '')) +
        '</p><button type="button" class="btn btn--small btn--ghost" data-k="urea">' + (ureaAll ? 'Leave urea out' : 'Show the whole season’s list') + '</button></li>'
      h += '</ul><div class="nc-side"><div class="k-card k-card--soft"><div class="k-cap k-b k-upper">Nutrients applied · ' + plural(a) + '</div><div class="nc-nuts">'
      macros.forEach(function (n) {
        h += '<div class="k-row k-row--between"><span class="k-small">' + esc(D.nutrientLabels[n] || n) + ' <span class="k-cap">(' + esc(D.nutrientUnit[n] || n) + ')</span></span><span class="k-fig">' + fmtPair(totals.nutrientKg[n], otherEnd(n)) + '</span></div>'
      })
      h += '</div>'
      if (crop.bands && crop.bands.length) {
        var K3 = ['N', 'P', 'K']
        h += '<div class="nc-gapbox"><div class="k-cap k-b k-upper">Against the general recommended dose · ' + plural(a) + '</div><div class="nc-tablewrap"><table class="nc-gap"><thead><tr><th></th><th>N</th><th>P₂O₅</th><th>K₂O</th></tr></thead><tbody>'
        h += '<tr class="nc-gap-plan"><th>This plan</th>' + K3.map(function (k) { return '<td class="k-fig">' + Math.round(totals.nutrientKg[k] || 0) + '</td>' }).join('') + '</tr>'
        crop.bands.forEach(function (b) {
          h += '<tr><th>' + esc(b.label === 'Recommended' ? 'General recommended dose' : 'Recommended, ' + b.label.toLowerCase() + ' soil') + '</th>' + K3.map(function (k) { return '<td class="k-fig">' + Math.round(b[k] * a) + '</td>' }).join('') + '</tr>'
        })
        h += '</tbody></table></div>'
        var less = crop.bands.every(function (b) { return K3.filter(function (k) { return Math.round(totals.nutrientKg[k] || 0) < Math.round(b[k] * a) }).length >= 2 })
        h += '<p class="k-cap">Figures are kg in total for the number of acres set above. The general recommended dose figures are the dose for this crop used in VAN’s team calculator, 2026.' + (less ? ' VAN’s plan uses less of most nutrients than the general recommended dose for this crop. VAN’s reason is that less of the nutrient in its brands is lost after application, so a smaller dose is needed for the same result.' : '') + '</p></div>'
      }
      if (noUrea) h += '<p class="k-cap" data-urea-total>These totals are for the whole season, so the nitrogen figure includes the plan’s ordinary urea.' + (totals.swapStopped ? ' They do not include the change from urea to Vital Urea.' : '') + '</p>'
      var cap = crop.ranged ? '' : (crop.source !== 'team' ? 'VAN’s published ' + esc(cropName) + ' plan and the Nutrition creator give the same nutrient totals, so no range is shown.' : '')
      h += cap ? '<p class="k-cap">' + cap + '</p>' : ''
      h += '<div class="nc-not"><div class="k-cap nc-gold">What the Nutrition creator uses</div><div class="k-small k-muted">The Nutrition creator starts from VAN’s published rate per acre. Your soil readings can change the quantities. The yield you expect does not change them.</div></div></div>'
      h += soilPanel()
      h += '</div></div>'
      if (totals.swaps.length > 0) {
        h += '<div class="k-card k-card--soft nc-swap"><div class="k-cap k-b k-upper">The same nitrogen in a different product</div><p class="k-small">' + esc(totals.swaps[0].note) + ' The swap adds no nitrogen: the nitrogen taken off the urea line equals the nitrogen added to the Vital Urea line, which is why one falls as the other rises. If the nitrogen total above changes slightly, the change comes from the phosphate line, which also supplies a little nitrogen.</p><p class="k-cap">Sulfur also rises, because Vital Urea is 13% sulfur. On alkaline calcareous soil this sulfur is a benefit in its own right.</p></div>'
      }
      totals.advisories.forEach(function (adv) {
        var href, label
        if (st.src[adv.parameter] === 'card' && st.card) {
          href = wa('Hello VAN. The soil card for my area from the Soil Atlas shows a salinity (EC) problem near my ' + cropName + ' land (survey readings within ' + st.card.r + ' km, ' + st.card.n.toLocaleString('en-US') + ' samples, not a test of my field). Can your agronomy team advise?')
          label = 'Send the soil card to the agronomy team'
        } else {
          href = wa('Hello VAN. My soil report shows a salinity (EC) problem on my ' + cropName + ' land. Can your agronomy team advise?')
          label = 'Send the report to the agronomy team'
        }
        h += '<div class="k-card nc-alert"><div class="k-cap k-b k-upper nc-rust">Read this before you buy anything</div><h4>' + esc(noStop(adv.headline)) + '</h4><p class="k-small">' + esc(adv.body) + '</p><div class="k-row"><a class="btn btn--small btn--wa" data-wa="advisory" href="' + esc(href) + '" target="_blank" rel="noopener">' + WA_ICON + label + '</a></div></div>'
      })
      h += '<div class="nc-cost">'
      if (!st.showCost) h += '<button type="button" class="btn btn--small btn--ghost" data-k="cost">What will this cost me? →</button>'
      else {
        var total = 0, priced = [], unpriced = []
        totals.lines.forEach(function (l) {
          var q = shownQty(l)
          if (q <= 0.001) return
          if (!l.slug) { unpriced.push({ product: l.product, why: 'A commodity input VAN does not sell. Buy it at the market rate.' }); return }
          if (l.price == null) { unpriced.push({ product: l.product, grade: l.grade, why: l.noPrice }); return }
          var line = q * l.price
          total += line
          priced.push({ product: l.product, grade: l.grade, qty: q, line: line })
        })
        h += '<div class="k-card nc-costbox"><div class="k-row k-row--between"><div><span class="k-eyebrow">' + esc(D.priceSource.label) + '</span><div class="k-fig nc-total">Rs ' + Math.round(total).toLocaleString() + '</div><div class="k-cap">for ' + plural(a) + ' · VAN brands in this plan</div></div><button type="button" class="btn btn--small btn--ghost" data-k="hide">Hide</button></div><div class="nc-priced">'
        priced.forEach(function (c) { h += '<div class="k-row k-row--between k-small"><span>' + esc(named(c)) + ' <span class="k-cap">× ' + fmtQty(c.qty) + '</span></span><span class="k-fig">' + Math.round(c.line).toLocaleString() + '</span></div>' })
        h += '</div><p class="k-cap" data-price-note>This cost is for the amount used on the field. Where the plan says half a bag, 1 bag covers 2 acres.</p>'
        if (unpriced.length) {
          h += '<div class="nc-unpriced"><div class="k-cap k-b k-upper">Not in that total</div>'
          unpriced.forEach(function (u) { h += '<div class="k-cap">' + esc(named(u)) + '. ' + esc(u.why) + '</div>' })
          h += '</div>'
        }
        h += '<p class="k-cap">Prices are valid from ' + esc(D.priceSource.window) + '. ' + esc(D.priceSource.note) + '</p></div>'
      }
      h += '</div>'
      // 2 Dec 2026 (Tahir): one WhatsApp button per crop page; this list's own button and its note are removed.
      if (totals.soilAdjusted) {
        h += '<p class="k-cap">This soil adjustment is a trial version. It has not yet been calibrated against a full season’s results, so confirm any change made for your soil with your VAN dealer before you apply it.'
        if (srcHas('district')) h += ' Part of this plan is adjusted from your district’s survey median rather than a test of your own land. A soil test would make it exact.'
        if (srcHas('card') && st.card) h += ' Part of this plan is adjusted from the Soil Atlas card for the area near your land (survey readings within ' + st.card.r + ' km, ' + st.card.n.toLocaleString('en-US') + ' samples), not a test of your own land. A soil test would make it exact.'
        h += '</p>'
      }

      // keep focus on the field being typed in across the re-render
      var f = document.activeElement, fk = null
      if (f && tool.contains(f)) fk = (f.getAttribute('data-k') || '') + '|' + (f.getAttribute('data-p') || '') + '|' + (f.getAttribute('data-b') || '')
      tool.innerHTML = h
      if (fk) {
        var parts = fk.split('|')
        var sel = '[data-k="' + parts[0] + '"]' + (parts[1] ? '[data-p="' + parts[1] + '"]' : '') + (parts[2] ? '[data-b="' + parts[2] + '"]' : '')
        var el = tool.querySelector(sel)
        if (el) try { el.focus({ preventScroll: true }) } catch (e) { el.focus() }
      }
    }

    tool.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]')
      if (!b || !tool.contains(b) || b.disabled) return
      var k = b.getAttribute('data-k'), a = acres()
      if (k === 'minus') setAcres(Math.max(1, a - 1))
      else if (k === 'plus') setAcres(Math.min(50, a + 1))
      else if (k === 'band') {
        var p = b.getAttribute('data-p'), band = b.getAttribute('data-b')
        st.typed[p] = ''
        setSoilBand(p, st.soil[p] === band ? undefined : band)
      } else if (k === 'clear') { st.typed = {}; clearSoil() }
      else if (k === 'cost') st.showCost = true
      else if (k === 'hide') st.showCost = false
      else if (k === 'urea') {
        var y0 = b.getBoundingClientRect().top
        window.VANSowing.setUreaAll(!window.VANSowing.ureaAll)
        var nb = tool.querySelector('[data-k="urea"]') // both lists change height: keep the button where the finger is
        if (nb) window.scrollBy({ top: nb.getBoundingClientRect().top - y0, behavior: 'instant' })
        return
      }
      render()
    })
    tool.addEventListener('input', function (e) {
      var el = e.target, k = el.getAttribute('data-k')
      if (k === 'acres') {
        var v = parseInt(el.value || '1', 10) || 1
        setAcres(Math.min(50, Math.max(1, v)))
        render()
      } else if (k === 'read') {
        var p = el.getAttribute('data-p'), val = el.value
        st.typed[p] = val
        setSoilBand(p, val === '' ? undefined : bandForValue(p, Number(val)))
        render()
      }
    })
    tool.addEventListener('change', function (e) {
      var el = e.target
      if (el.getAttribute('data-k') === 'district') { pickDistrict(el.value); render() }
    })
    window.addEventListener('van:sown', function (e) { if (slug === 'wheat' && e.detail && e.detail.crop === slug) render() })
    window.addEventListener('van:urea', function () { if (slug === 'wheat') render() })
    window.addEventListener('van-acres', function (e) { if (e.detail && e.detail.crop === slug) render() })

    card0.parentNode.replaceChild(tool, card0)
    render()
    if (linked && !/^#(?!card=|tehsil=)./.test(location.hash)) {
      setTimeout(function () { try { section.scrollIntoView({ block: 'start' }) } catch (e) { } }, 60)
    }
  }

  function start() {
    var s = document.getElementById('creator')
    if (s) mount(s)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
