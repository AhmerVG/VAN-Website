/* The shopping list ("What to buy for your acres", #list) and the application methods picker ("Tap a method to read it")
   on the crop plan pages. Plain JavaScript port of the old site's ListBuilder.tsx, SoilAdjustmentPanel.tsx (the soil layer
   the list carries on banana year 2, date palm, mango and guava) and MethodsStrip.tsx, 30 Nov 2026. Same words, same
   arithmetic, same WhatsApp message. Data: js/crop-tools/list-data.js (window.VAN_LIST_DATA).

   Shared state, in memory only, as on the old site:
     window.VANAcres                      get(crop) (1 when unset) / set(crop, n): 1 acres value per crop, shared by the
                                          list and the Nutrition creator (old lib/sharedAcres.ts). set fires window event
                                          "van-acres" {crop, acres}. Defined by whichever crop tool loads first (same
                                          contract as js/crop-tools/creator.js).
     window.VAN_CROP_STATE                publish(key, value|null) / get(key): what a tool has made, for other parts of
                                          the page (old lib/shareState.ts):
                                          "list:<crop>" {text, active, district} from this list,
                                          "calc:<crop>" {text, active, district} from the Nutrition creator (read here
                                          for the district). Fires document event "van:shared" {key, value}.
   Nothing is stored beyond the page, as on the old site. */
(function () {
  'use strict'
  var D = window.VAN_LIST_DATA
  if (!D) return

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
  var S = window.VAN_CROP_STATE = window.VAN_CROP_STATE || (function () {
    var shared = {}
    function fire(name, detail) { try { document.dispatchEvent(new CustomEvent(name, { detail: detail })) } catch (e) { } }
    return {
      publish: function (key, value) { if (value) shared[key] = value; else delete shared[key]; fire('van:shared', { key: key, value: value || null }) },
      get: function (key) { return shared[key] },
    }
  })()

  var WA_PATH = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8zm-3.3 4.4c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.2 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.5-.4-.5-.6-.5h-.5z'

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
  function wa(text) { return 'https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(text) }
  function waButton(href, label, lg) {
    var z = lg ? 24 : 20
    return '<a class="btn btn--small btn--wa' + (lg ? ' cp-btnlg' : '') + '" href="' + esc(href) + '" target="_blank" rel="noopener"><svg width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + WA_PATH + '"></path></svg>' + esc(label) + '</a>'
  }
  function noStop(t) { return /[^.]\.$/.test(t) ? t.slice(0, -1) : t }

  /* lib/season.ts */
  function fmtUnits(n) {
    var whole = Math.floor(n), f = n - whole
    if (whole === 0 && n > 0 && f < 0.375) return 'under ½'
    if (f >= 0.875) return '' + (whole + 1)
    var frac = f >= 0.625 ? '¾' : f >= 0.375 ? '½' : f >= 0.125 ? '¼' : ''
    return ('' + (whole || '') + frac) || '0'
  }
  function fmtQty(n, unit) { return fmtUnits(n) + ' ' + unit + (n >= 1.125 ? 's' : '') }
  /* 31 Dec 2026: a product sold in grades or forms gets 1 line for each grade */
  function lineKey(r) { return r.product + '|' + r.pack + (r.grade ? '|' + r.grade : '') }
  function named(l) { return l.product + (l.grade ? ', ' + l.grade : '') }
  function buildList(ticked, acres, rows) {
    var map = {}, order = []
    rows.forEach(function (r) {
      if (!ticked[r.stage]) return
      if (r.basis === 'plant') return
      var key = lineKey(r)
      var line = map[key]
      if (!line) { line = map[key] = { key: key, product: r.product, slug: r.slug, commodity: r.commodity, pack: r.pack, unit: r.unit, size: r.size, measure: r.measure, grade: r.grade || '', units: 0, stages: [] }; order.push(key) }
      line.units += r.units
      if (line.stages.indexOf(r.stage) < 0) line.stages.push(r.stage)
    })
    return order.map(function (k) { var l = map[k]; var o = {}; for (var p in l) o[p] = l[p]; o.units = l.units * acres; return o })
      .sort(function (a, b) { return Number(a.commodity) - Number(b.commodity) })
  }
  function buildPlantDoses(ticked, rows) {
    return rows.filter(function (r) { return r.basis === 'plant' && ticked[r.stage] })
  }
  function hasSprayBasis(ticked, rows) { return rows.some(function (r) { return r.basis === 'per200L' && ticked[r.stage] }) }
  /* ListBuilder.tsx unpackedRate */
  function unpackedRate(plan, product, acres) {
    var r = null
    for (var i = 0; i < plan.length; i++) if (plan[i].product === product && !/\d+(?:\.\d+)?\s*(kg|L)\b/i.test(plan[i].pack)) { r = plan[i]; break }
    if (!r) return null
    var m = r.rate.match(/^\s*(\d+(?:\.\d+)?)\s*(?:(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*)?([A-Za-z]+)\s*$/)
    if (!m || /^(bag|pack)s?$/i.test(m[3])) return null
    var lo = Number(m[1]) * acres, hi = m[2] ? Number(m[2]) * acres : null
    return hi !== null ? lo + ' to ' + hi + ' ' + m[3].toLowerCase() : lo + ' ' + m[3].toLowerCase()
  }
  /* data/alternatives.ts, data/pricing.ts */
  function alternativeFor(slug) { if (!slug) return undefined; for (var i = 0; i < D.alternatives.length; i++) if (D.alternatives[i].slug === slug) return D.alternatives[i] }
  function offersAlternative(method) { return !/fertigation/i.test(method) }
  function priceForPack(slug, size) {
    if (!slug || !D.price.packs[slug]) return undefined
    var ps = D.price.packs[slug]
    for (var i = 0; i < ps.length; i++) if (Math.abs(ps[i].size - size) < 0.01) return ps[i]
  }
  /* data/soilThresholds.ts, lib/soilAdjustment.ts, data/regionalSoil.ts */
  var SOIL = D.soil
  function bandForValue(p, value) {
    if (value === null || value === undefined || !isFinite(value)) return undefined
    var rs = SOIL.ranges[p]
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i]
      var min = r.min == null ? -Infinity : r.min, max = r.max == null ? Infinity : r.max   /* JSON writes Infinity as null */
      var aboveMin = r.minOpen ? value > min : value >= min
      var belowMax = r.maxClosed ? value <= max : value < max
      if (aboveMin && belowMax) return r.band
    }
    return undefined
  }
  var SOIL_REDUCE = { P2O: 0.25, K2O: 0.25, Zn: 0.25 }
  function computeSoilBumps(inputs, qty, soilMap) {
    var bumps = {}
    soilMap.forEach(function (entry) {
      var band = inputs[entry.parameter]
      if (!band) return
      var multiplier = SOIL.multiplier[band]
      var reduce = band === 'healthy' ? SOIL_REDUCE[entry.parameter] : undefined
      if (reduce) {
        if (!bumps[entry.slug]) bumps[entry.slug] = { bagsPerAcre: 0, parameters: [] }
        bumps[entry.slug].bagsPerAcre -= (qty[entry.slug] || 0) * reduce
        bumps[entry.slug].parameters.push(entry.parameter)
        return
      }
      if (multiplier <= 0) return
      var added = (qty[entry.slug] || 0) * 0.5 * multiplier
      if (!bumps[entry.slug]) bumps[entry.slug] = { bagsPerAcre: 0, parameters: [] }
      bumps[entry.slug].bagsPerAcre += added
      bumps[entry.slug].parameters.push(entry.parameter)
    })
    Object.keys(bumps).forEach(function (slug) {
      var cap = qty[slug] !== undefined ? qty[slug] : Infinity
      if (bumps[slug].bagsPerAcre > cap) bumps[slug].bagsPerAcre = cap
      var floor = -(qty[slug] || 0) * 0.5
      if (bumps[slug].bagsPerAcre < floor) bumps[slug].bagsPerAcre = floor
    })
    return bumps
  }
  function computeSoilSwaps(inputs, costPlan) {
    var swaps = []
    SOIL.substitutions.forEach(function (sub) {
      var band = inputs[sub.parameter]
      if (!band) return
      var multiplier = SOIL.multiplier[band]
      if (multiplier <= 0) return
      var from = costPlan.filter(function (r) { return r.product === sub.fromProduct })[0]
      var to = costPlan.filter(function (r) { return r.slug === sub.toSlug })[0]
      if (!from || !to) return
      var fromPctN = from.analysisPct[sub.nutrient] || 0, toPctN = to.analysisPct[sub.nutrient] || 0
      if (!fromPctN || !toPctN) return
      var nInFrom = from.qtyPerAcre * from.packKg * (fromPctN / 100)
      var shiftN = Math.min(nInFrom, nInFrom * 0.5 * multiplier)
      if (shiftN <= 0.01) return
      swaps.push({ fromProduct: sub.fromProduct, toSlug: sub.toSlug, fromDelta: -(shiftN / (from.packKg * (fromPctN / 100))), toDelta: shiftN / (to.packKg * (toPctN / 100)), parameter: sub.parameter, note: sub.note })
    })
    return swaps
  }
  function soilAdvisories(inputs, crop) {
    return SOIL.advisories.filter(function (a) {
      if (a.crops && !(crop && a.crops.indexOf(crop) >= 0)) return false
      var band = inputs[a.parameter]
      return band ? a.bands.indexOf(band) >= 0 : false
    })
  }
  function regionalProfile(key) { if (!key) return undefined; for (var i = 0; i < SOIL.profiles.length; i++) if (SOIL.profiles[i].key === key) return SOIL.profiles[i] }
  function linkTehsilName(district) {
    if (!district) return ''
    var v = ''
    try { var m = /#tehsil=([^#&;]*)/.exec(window.location.hash); if (m) v = decodeURIComponent(m[1]) } catch (e) { return '' }
    if (!v) return ''
    var k = v.trim().toUpperCase()
    for (var i = 0; i < D.tehsils.length; i++) { var t = D.tehsils[i]; if (t[0] === district && (t[1] === k || t[2].toUpperCase() === k)) return t[2] }
    return ''
  }
  function fmtValue(p, value) {
    var unit = SOIL.paramUnit[p]
    var rounded = value >= 100 ? Math.round(value) : Math.round(value * 100) / 100
    return unit ? rounded + ' ' + unit : String(rounded)
  }

  /* components/bits.tsx DrawnBag */
  function bagLines(label) {
    var words = label.split(/\s+/).filter(Boolean), lines = []
    words.forEach(function (w) {
      var last = lines[lines.length - 1]
      if (last !== undefined && (last + ' ' + w).length <= 9) lines[lines.length - 1] = last + ' ' + w
      else lines.push(w)
    })
    return lines.length > 3 ? [lines[0], lines[1], lines.slice(2).join(' ')] : lines
  }
  function drawnBag(grey, label, width) {
    var fill = grey ? '#D9DDE1' : '#FFFFFF', stroke = grey ? '#8A968C' : '#14231A'
    var lines = bagLines(label || '')
    var longest = Math.max.apply(null, [1].concat(lines.map(function (l) { return l.length })))
    var fs = longest <= 6 ? 11 : Math.max(6, Math.floor(62 / longest))
    var top = 49 - ((lines.length - 1) * (fs + 1)) / 2
    var aria = fs * width / 70 < 11 ? ' aria-hidden="true"' : ' aria-label="' + esc(label || 'Commodity input') + '" role="img"'
    return '<svg width="' + width + '" viewBox="0 0 70 100"' + aria + '><path d="M12 12h46l4 8v66a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V20z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5" stroke-linejoin="round"></path><path d="M12 12l-4 8h54l-4-8" fill="none" stroke="' + stroke + '" stroke-width="2.5" stroke-linejoin="round"></path><rect x="10" y="30" width="50" height="38" rx="3" fill="' + (grey ? '#C3C9CE' : '#E6EEE8') + '"></rect>' +
      lines.map(function (l, i) { return '<text x="35" y="' + (top + i * (fs + 1) + fs / 3) + '" text-anchor="middle" font-family="Public Sans, sans-serif" font-weight="700" font-size="' + fs + '" fill="' + stroke + '">' + esc(l) + '</text>' }).join('') + '</svg>'
  }
  function packShot(slug) {
    var p = slug && D.products[slug]
    if (!slug) return drawnBag(true, '', 70)
    if (!p || !p.img) return drawnBag(false, '', 70)
    return '<img alt="' + esc(p.name) + '" src="../img/packs/' + esc(slug) + '.webp?v=2" class="k-pack">'
  }
  function stageCap(stages) { return stages.map(function (st) { return st.replace(/\//g, '/​') }).join(' · ') }

  /* ---------------------------------------------------------------- the shopping list */
  function ListTool(card, slug, C) {
    var isAge = C.mode === 'age'
    var stages = C.stages, allRows = C.rows, plan = allRows, ureaDay = null, ureaAll = false, cropName = C.cropName, published = C.published, soil = C.soil
    var defaultTicked = isAge ? [stages[stages.length - 1]] : stages.slice()
    var ticked = {}; defaultTicked.forEach(function (s) { ticked[s] = true })
    var showCost = false, swapped = {}, soilInputs = {}, bandSource = {}, district = '', typed = {}
    var el = document.createElement('div')
    el.className = 'k-card cp-panel lt-tool'
    el.setAttribute('data-list-tool', slug)
    card.parentNode.replaceChild(el, card)

    /* The Nutrition creator's district (old: useShared('calc:<crop>').district). Read from VAN_CROP_STATE when the creator
       publishes it there, otherwise from the creator's own district box. */
    function creatorDistrict() {
      var sel = document.querySelector('#creator select[aria-label="Your district"]')
      return sel ? sel.value : ''
    }
    function acresNow() { return window.VANAcres.get(slug) }
    function setAcres(v) { window.VANAcres.set(slug, v) }
    function tickedSet() { var o = {}; stages.forEach(function (s) { if (ticked[s]) o[s] = true }); return o }

    /* 1 Jan 2027: once the last urea of wheat has passed (sowing.js holds the rule), the list stops counting urea */
    function readUrea() {
      var V = window.VANSowing
      ureaDay = slug === 'wheat' && V && V.ureaDone && V.setUreaAll ? V.ureaDone() : null
      ureaAll = ureaDay !== null && V.ureaAll
      plan = ureaDay === null || ureaAll ? allRows : allRows.filter(function (r) { return r.product !== 'Urea' })
    }
    function ureaPassed(tk) { return ureaDay !== null && allRows.some(function (r) { return r.product === 'Urea' && tk[r.stage] }) }
    function compute() {
      readUrea()
      var acres = acresNow(), tk = tickedSet()
      var rawLines = buildList(tk, acres, plan)
      var perAcreBySlug = {}
      buildList(tk, 1, plan).forEach(function (l) { if (l.slug) perAcreBySlug[l.slug] = (perAcreBySlug[l.slug] || 0) + l.units })
      var bumps = soil ? computeSoilBumps(soilInputs, perAcreBySlug, C.soilMap) : {}
      var swaps = soil ? computeSoilSwaps(soilInputs, C.costRows) : []
      var advisories = soil ? soilAdvisories(soilInputs, slug) : []
      var lines = !soil ? rawLines : rawLines.map(function (l) {
        var slugTotal = l.slug ? (perAcreBySlug[l.slug] || 0) : 0
        var perAcreHere = slugTotal > 0 ? (l.units / acres) : 0
        var share = slugTotal > 0 ? perAcreHere / slugTotal : 0
        var bump = l.slug ? ((bumps[l.slug] ? bumps[l.slug].bagsPerAcre : 0) || 0) * share * acres : 0
        var swap = swaps.reduce(function (a, w) { return a + (w.fromProduct === l.product ? w.fromDelta * acres : 0) + (l.slug && w.toSlug === l.slug ? w.toDelta * acres : 0) }, 0)
        var added = bump + swap
        var o = {}; for (var p in l) o[p] = l[p]
        o.units = Math.max(0, l.units + added); o.added = added
        return o
      })
      var shown = lines.map(function (l) {
        var fertigated = plan.some(function (r) { return tk[r.stage] && lineKey(r) === l.key && !offersAlternative(r.method) })
        var alt = fertigated ? undefined : alternativeFor(l.slug)
        var o = {}; for (var p in l) o[p] = l[p]
        o.alt = alt; o.isAlt = false
        if (alt && swapped[l.key]) { o.isAlt = true; o.product = alt.altName; o.slug = alt.altSlug; o.grade = '' }
        return o
      })
      /* 31 Dec 2026: a sealed pack is bought whole, so a form split off into its own line lists whole packs and keeps the kg the plan needs */
      shown.forEach(function (l) { l.need = l.units; if (l.grade && l.unit === 'pack') l.units = Math.ceil(l.units - 0.001) })
      var soilAdjusted = soil && (Object.keys(bumps).length > 0 || swaps.length > 0)
      var van = shown.filter(function (l) { return !l.commodity })
      var commodity = shown.filter(function (l) { return l.commodity })
      var total = 0, priced = [], unpriced = []
      shown.forEach(function (l) {
        if (l.units <= 0.001) return
        if (!l.slug) { unpriced.push({ product: l.product, why: 'A commodity input VAN does not sell.' }); return }
        var pr = priceForPack(l.slug, l.size)
        if (!pr) { unpriced.push({ product: l.product, why: D.price.noPrice[l.slug] || D.price.noPack }); return }
        var line = l.units * pr.pricePkr
        total += line
        priced.push({ product: named(l), units: l.units, line: line })
      })
      var calcShared = S.get('calc:' + slug)
      var knownDistrict = district || (calcShared && calcShared.district) || creatorDistrict() || ''
      var prof = regionalProfile(knownDistrict)
      var districtName = prof ? prof.name.replace(' (all districts)', '') : ''
      var st = stages.filter(function (s) { return tk[s] })
      var what = published ? 'My ' + cropName + ' list from VAN\'s published ' + cropName + ' plan, for' : 'My ' + cropName + ' list for'
      var pl = acres > 1 ? 's' : ''
      var l1 = isAge
        ? 'Hello VAN. ' + what + ' ' + acres + ' acre' + pl + ' (orchard age: ' + (st.join(', ') || 'none') + '):'
        : 'Hello VAN. ' + what + ' ' + acres + ' acre' + pl + ' (stages: ' + (st.join(', ') || 'none') + '):'
      var ls = van.map(function (l) { return '• ' + named(l) + ', ' + fmtQty(l.units, l.unit) + ' of ' + l.size + ' ' + l.measure })
      var cs = commodity.map(function (l) { var u = l.size > 0 ? null : unpackedRate(plan, l.product, acres); return '(plus ' + l.product + ', not a VAN product: ' + (u != null ? u : fmtQty(l.units, l.unit) + ' of ' + l.size + ' ' + l.measure) + ')' })
      var soilNote = soilAdjusted
        ? ['(these quantities are adjusted for my soil reading: ' + Object.keys(soilInputs).map(function (k) { return k + ' ' + soilInputs[k] }).join(', ') + ')']
        : published ? ['(The published plan, not adjusted for my soil.)'] : []
      var ureaNote = ureaPassed(tk) && !ureaAll ? ['(Ordinary urea is left out: my crop is on day ' + ureaDay + ' after sowing.)'] : []
      var teh = linkTehsilName(knownDistrict)
      var ask = districtName
        ? 'Please send price, availability and my nearest dealer. My district: ' + districtName + (teh ? ', tehsil ' + teh : '') + '.'
        : 'Please send price, availability and my nearest dealer. My district is:'
      var text = [l1].concat(ls, cs, ureaNote, soilNote, [ask]).join('\n')
      var tickedChanged = st.length !== defaultTicked.length || defaultTicked.some(function (s) { return !tk[s] })
      return { acres: acres, tk: tk, lines: lines, shown: shown, van: van, commodity: commodity, swaps: swaps, advisories: advisories, soilAdjusted: soilAdjusted,
        cost: { total: total, priced: priced, unpriced: unpriced }, text: text, districtName: districtName, knownDistrict: knownDistrict,
        active: acres !== 1 || tickedChanged || !!district || Object.keys(soilInputs).length > 0,
        plantDoses: buildPlantDoses(tk, plan), sprayBasis: hasSprayBasis(tk, plan) }
    }

    function brands(lines) { var seen = {}; lines.forEach(function (l) { seen[l.product] = 1 }); return Object.keys(seen).length }

    function stageCount(s) {
      var seen = {}, n = 0
      plan.forEach(function (r) { if (r.stage === s && !seen[r.product]) { seen[r.product] = 1; n++ } })
      return n ? n + ' ' + (n === 1 ? 'product' : 'products') : 'nothing applied at this stage'
    }

    function soilPanelHtml() {
      var profile = regionalProfile(district)
      var params = C.params
      var anySet = Object.keys(soilInputs).length > 0
      var h = '<div class="k-card k-card--soft cp-panel lt-soil"><div class="k-cap k-b k-upper">Have a soil test? Adjust the plan for it</div>' +
        '<p class="k-small k-muted">This soil adjustment is a trial version. For each reading below, type the number from your soil report or choose its level. If a nutrient reading is below Healthy, the plan adds more of the product that supplies that nutrient. The lower the level, the larger the addition, up to ½ of VAN’s published rate at Critical. If the ' + (slug === 'date-palm' ? 'phosphorus or potassium' : 'phosphorus, potassium or zinc') + ' reading is Healthy, the plan cuts the rate of the product that supplies that nutrient by ¼. ' + esc(C.readingSentence) + ' The soil adjustment never reduces the nitrogen rate. Leave a reading blank if your report does not give it.</p>' +
        '<div class="k-card cp-panel"><div class="k-cap k-b k-upper">No soil test yet? Start from your district</div><div class="k-row">' +
        '<select class="cp-input" aria-label="Your district" data-act="district" data-focus="district"><option value="">Choose your district…</option>' +
        SOIL.profiles.map(function (p) { return '<option value="' + esc(p.key) + '"' + (p.key === district ? ' selected' : '') + '>' + esc(p.name) + '</option>' }).join('') + '</select>' +
        (anySet ? '<button class="btn btn--small" data-act="clear">Clear all</button>' : '') + '</div>'
      if (profile) {
        var miss = profile.missing.filter(function (m) { return params.indexOf(m) >= 0 && soilInputs[m] === undefined })
        var nc = profile.notComparable.filter(function (m) { return params.indexOf(m) >= 0 && soilInputs[m] === undefined })
        var t = 'These rows are filled in from the ' + SOIL.source.survey + ', ' + SOIL.source.window + ': ' + profile.n.toLocaleString() + ' samples in ' + profile.name + '. ' + SOIL.source.caution
        if (miss.length > 0) t += ' The survey has no valid ' + miss.map(function (m) { return SOIL.paramInline[m] }).join(', ') + ' reading here, so ' + (miss.length > 1 ? 'those rows are' : 'that row is') + ' left blank.'
        if (nc.length > 0) {
          var hasFe = nc.indexOf('Fe') >= 0, hasCu = nc.indexOf('Cu') >= 0
          var lead = hasFe && hasCu ? 'Copper here reads far below every other district, and iron far below most,'
            : hasCu ? 'Copper here reads far below every other district,'
            : hasFe ? 'Iron here reads far below most districts,'
            : nc.map(function (m, i) { return i ? SOIL.paramInline[m] : SOIL.paramLabel[m] }).join(' and ') + ' here ' + (nc.length > 1 ? 'read' : 'reads') + ' far below other districts,'
          t += ' ' + lead + ' which suggests a different laboratory method rather than a different soil. ' + (nc.length > 1 ? 'The readings are' : 'The reading is') + ' not comparable, so ' + (nc.length > 1 ? 'those rows are' : 'that row is') + ' left blank.'
        }
        h += '<p class="k-cap">' + esc(t) + '</p>'
      }
      h += '</div><p class="k-cap">Levels, from lowest to highest: Critical, Weak, Average, Moderate, Healthy.</p><div class="k-grid k-grid--1">'
      params.forEach(function (param) {
        var fromDistrict = bandSource[param] === 'district'
        var dv = profile ? profile.values[param] : undefined
        var unit = SOIL.paramUnit[param], label = SOIL.paramLabel[param]
        h += '<div class="k-grid k-grid--1 lt-param"><span class="k-small k-b">' + esc(label)
        if (param === 'EC') h += '<span class="k-cap k-block lt-n">Enter the electrical conductivity (EC) measured in a saturation extract (ECe). A reading from a 1:2 soil-to-water extract is on a different scale and cannot be compared with these levels.</span>'
        if (param === 'P2O') h += '<span class="k-cap k-block lt-n">Enter the phosphorus (P) figure exactly as your lab report gives it, in ppm. Do not enter a P₂O₅ figure.</span>'
        if (param === 'K2O') h += '<span class="k-cap k-block lt-n">Enter the potassium (K) figure exactly as your lab report gives it, in ppm. Do not enter a K₂O figure.</span>'
        if (fromDistrict && dv !== undefined) h += '<span class="k-cap k-block lt-n">' + esc(profile.name) + ' typical · ' + esc(fmtValue(param, dv)) + '</span>'
        h += '</span><div class="k-row"><label class="k-cap k-row">Your reading<input class="cp-input cp-sb-num" aria-label="' + esc(label + ' reading' + (unit ? ', ' + unit : '')) + '" type="number" value="' + esc(typed[param] || '') + '" min="0" step="any" inputmode="decimal" data-act="typed" data-param="' + param + '" data-focus="t-' + param + '">' + (unit ? '<span>' + esc(unit) + '</span>' : '') + '</label>'
        if (typed[param] && !bandForValue(param, Number(typed[param]))) h += '<span class="k-cap lt-rust">This reading is outside VAN’s table, so the plan does not change for it.</span>'
        h += '</div><div class="k-grid k-grid--1 lt-bands">'
        SOIL.bandOrder.forEach(function (band) {
          var active = soilInputs[param] === band
          var style = active ? 'background:' + SOIL.bandColor[band] + ';color:' + (band === 'critical' || band === 'healthy' ? '#fff' : '#0C1710') + ';border:' + (fromDistrict ? '2px dashed #0C1710' : '1px solid transparent') : ''
          var short = { critical: 'Crit', weak: 'Weak', average: 'Avg', moderate: 'Mod', healthy: 'Hlthy' }[band]
          h += '<button class="btn btn--small cp-sb lt-sb" data-act="band" data-param="' + param + '" data-band="' + band + '" aria-pressed="' + active + '" aria-label="' + esc(label + ': ' + SOIL.bandLabel[band]) + '"' + (style ? ' style="' + style + '"' : '') + '><span class="cp-sb-full">' + esc(SOIL.bandLabel[band]) + '</span><span class="cp-sb-short" aria-hidden="true">' + short + '</span></button>'
        })
        h += '</div></div>'
      })
      h += '</div>'
      var anyDistrict = Object.keys(bandSource).some(function (k) { return bandSource[k] === 'district' })
      if (anyDistrict) h += '<p class="k-cap">Rows marked <em>typical</em> show the survey’s median reading for your district, not a reading from your land. Tap any level to replace it with your own reading.</p>'
      return h + '</div>'
    }

    function render() {
      var R = compute()
      var acres = R.acres, pl = acres > 1 ? 's' : ''
      var h = '<div class="k-grid k-grid--split"><div class="cp-sticky"><span class="k-eyebrow">Shopping list</span>' +
        '<h3>' + (isAge ? 'Bags for your orchard’s age band and acres' : 'Bags and packs for the stages and acres you choose') + '</h3>' +
        '<p class="k-muted k-small">' + (isAge ? 'For each product, the number of bags shown is that age band’s published rate per acre, multiplied by the number of acres you enter.' : 'For each product, the number of bags or packs shown is VAN’s published rate per acre, added up for the stages you tick and multiplied by the number of acres you enter.') + '</p>' +
        '<div class="k-grid k-grid--1">' +
        stages.map(function (s, k) {
          var on = !!ticked[s]
          return '<label class="k-card k-row cp-panel cp-click cp-st' + (k % 6) + ' lt-stage' + (on ? ' is-on' : '') + '"><input type="' + (isAge ? 'radio' : 'checkbox') + '"' + (isAge ? ' name="van-age-band"' : '') + (on ? ' checked' : '') + ' data-act="stage" data-stage="' + esc(s) + '" data-focus="s-' + k + '"><span class="k-b">' + esc(s) + '</span><span class="k-cap cp-r">' + esc(stageCount(s)) + '</span></label>'
        }).join('') + '</div>' +
        '<div class="k-row"><span class="k-b">Acres</span><button class="cp-step" data-act="minus" data-focus="minus" aria-label="Fewer acres"' + (acres <= 1 ? ' disabled' : '') + '>−</button>' +
        '<input class="k-fig cp-input cp-c" aria-label="Acres" type="number" value="' + acres + '" min="1" max="50" data-act="acres" data-focus="acres">' +
        '<button class="cp-step" data-act="plus" data-focus="plus" aria-label="More acres"' + (acres >= 50 ? ' disabled' : '') + '>+</button><span class="k-cap">1 to 50</span></div>' +
        (soil ? '<div>' + soilPanelHtml() + '</div>' : '') + '</div><div>'
      h += '<div class="k-row k-row--between"><div class="k-b">Your list · ' + acres + ' acre' + pl + '</div><div class="k-cap">' + brands(R.van) + ' VAN brand' + (brands(R.van) === 1 ? '' : 's') + '</div></div>'
      if (!R.lines.length) h += '<p class="k-muted k-card k-card--soft lt-empty">' + (isAge ? 'Choose your orchard age to build a list.' : 'Tick at least 1 stage to build a list.') + '</p>'
      h += '<ul class="k-plain k-grid k-grid--1">'
      R.van.forEach(function (l) {
        var p = l.slug && D.products[l.slug]
        var href = l.slug && p && p.page ? ' href="../brands/' + esc(l.slug) + '.html' + (({ 'Foliar grade': 'foliar', 'Fertigation grade': 'fertigation', '6:32 grade': '6-32', 'Granules': 'granules', 'Soluble powder': 'powder', 'Powder': 'powder' })[l.grade] ? '#' + ({ 'Foliar grade': 'foliar', 'Fertigation grade': 'fertigation', '6:32 grade': '6-32', 'Granules': 'granules', 'Soluble powder': 'powder', 'Powder': 'powder' })[l.grade] : '') + '"' : ''
        h += '<li class="k-step"><div class="k-stack"><div>' + packShot(l.slug) + '</div><div><a class="k-pull"' + href + '>' + esc(l.product) + '</a><div class="k-cap lt-wrap">' + esc((l.grade ? l.grade + ' · ' : '') + l.size + ' ' + l.measure + ' ' + l.unit + ' · ' + stageCap(l.stages)) + '</div></div>' +
          '<div class="cp-r"><div class="k-fig">' + fmtUnits(l.units) + '</div><div class="k-cap">' + esc(l.unit + (l.units >= 1.125 ? 's' : '') + ' · ' + (Math.round(l.need * l.size * 100) / 100) + ' ' + l.measure + (Math.abs(l.units - l.need) > 0.001 ? ' needed' : '')) + '</div>'
        if ('added' in l && Math.abs(l.added) > 0.01) h += '<div class="k-cap ' + (l.added > 0 ? 'lt-rust' : 'cp-green') + '">' + (l.added > 0 ? '+' : '−') + fmtUnits(Math.abs(l.added)) + ' for your soil</div>'
        h += '</div>'
        if (l.alt) {
          h += '<div class="lt-alt"><div class="k-row"><span class="k-cap">Your choice:</span>' +
            '<button class="cp-chip cp-chip--xs' + (!l.isAlt ? ' is-on' : '') + '" aria-pressed="' + !l.isAlt + '" data-act="swap" data-key="' + esc(l.key) + '" data-v="0">Green Phosphate</button>' +
            '<button class="cp-chip cp-chip--xs' + (l.isAlt ? ' is-on' : '') + '" aria-pressed="' + l.isAlt + '" data-act="swap" data-key="' + esc(l.key) + '" data-v="1">' + esc(l.alt.altName) + '</button></div>' +
            '<p class="k-cap">' + esc(l.alt.difference) + '</p></div>'
        }
        h += '</div></li>'
      })
      R.commodity.forEach(function (l) {
        var u = l.size > 0 ? null : unpackedRate(plan, l.product, acres)
        h += '<li class="k-step"><div class="k-stack"><div>' + drawnBag(true, l.product, 40) + '</div><div><div class="k-pull">' + esc(l.product) + ' <span class="k-tag k-tag--grey">not made by VAN</span></div>' +
          '<div class="k-cap lt-wrap">' + esc((l.size > 0 ? l.size + ' ' + l.measure + ' ' + l.unit + ' · ' : '') + stageCap(l.stages)) + '</div></div><div class="cp-r">'
        if (u) h += '<div class="k-fig">' + esc(u) + '</div>'
        else h += '<div class="k-fig">' + fmtUnits(l.units) + '</div><div class="k-cap">' + esc(l.unit + (l.units >= 1.125 ? 's' : '') + (l.size > 0 ? ' · ' + (Math.round(l.units * l.size * 100) / 100) + ' ' + (l.measure || 'kg') : '')) + '</div>'
        if ('added' in l && l.added < -0.01) h += '<div class="k-cap cp-green">−' + fmtUnits(Math.abs(l.added)) + ' moved to Vital Urea</div>'
        h += '</div></div></li>'
      })
      h += '</ul>'
      if (ureaPassed(R.tk)) h += '<div class="k-card k-card--soft cp-panel" data-urea-note><p class="k-small">' + (ureaAll
        ? 'This list is for the whole season and includes ordinary urea. Your crop is on day ' + ureaDay + ' after sowing, so the time for the last urea has passed.'
        : 'Ordinary urea is left out of this list, because your crop is on day ' + ureaDay + ' after sowing. The last urea is given no later than the second irrigation. In Punjab that comes by about day 90, and in lower Sindh it comes earlier.') +
        '</p><button class="btn btn--small btn--ghost" data-act="urea" data-focus="urea">' + (ureaAll ? 'Leave urea out' : 'Show the whole season’s list') + '</button></div>'
      if (R.soilAdjusted) {
        h += '<div class="k-card k-card--soft cp-panel"><div class="k-cap k-b k-upper">What your soil readings changed</div><p class="k-small">The quantities above now take account of your soil readings as well as the crop plan. Where a reading is below Healthy, more of the product that supplies that nutrient is added. Where a reading is Healthy, nothing is added, and for phosphorus, potash and zinc the rate is cut by 1/4.</p>'
        if (R.swaps.length > 0) h += '<p class="k-small"><b>Nitrogen has been moved to a different product, not increased.</b> ' + esc(R.swaps[0].note) + ' The total nitrogen applied to your field is unchanged. It is now supplied in a form that stays where it is placed.</p>'
        h += '</div>'
      }
      R.advisories.forEach(function (a) {
        h += '<div class="k-card cp-panel lt-warn"><span class="k-eyebrow cp-rust">Read this before buying anything</span><h4>' + esc(noStop(a.headline)) + '</h4><p class="k-small">' + esc(a.body) + '</p>' +
          waButton(wa('Hello VAN. My ' + cropName + ' field reads high on salts (EC). Please advise before I buy fertiliser. My district and soil report:'), 'Send my soil report') + '</div>'
      })
      if (R.sprayBasis) h += '<p class="k-cap k-card k-card--soft">The spray rates in this plan are published <b>per 200 litres of water</b>. The list assumes 1 tank of 200 litres per acre. Larger trees need more spray to cover them, and so more product. Tell VAN your tree size and spray volume. VAN will then adjust the quantities.</p>'
      if (R.plantDoses.length > 0) {
        h += '<div class="k-card cp-panel lt-dashed"><span class="k-eyebrow cp-navy">Per-plant doses, not counted above</span><p class="k-small k-muted">These doses are published <b>per plant</b>, not per acre, so they cannot be converted into bags until the number of trees per acre is known. Send your tree count and row spacing, and <b>VAN will calculate the quantities for your own orchard</b>.</p><ul class="k-plain k-grid k-grid--1">' +
          R.plantDoses.map(function (d) { return '<li class="k-step"><div class="k-stack"><span class="k-b">' + esc(named(d)) + '</span><span class="k-fig">' + esc(d.rate.replace(/dose/i, '').trim().replace(/(\d)(kg|g|ml|L)\b/g, '$1 $2')) + ' per plant</span><span class="k-cap">' + esc(d.stage + ' · ' + d.method) + '</span></div></li>' }).join('') +
          '</ul></div>' // 2 Dec 2026 (Tahir): one WhatsApp button per crop page; 'Send my orchard details' removed
      }
      if (showCost) {
        var c = R.cost
        h += '<div class="k-card cp-panel lt-cost"><div class="k-row k-row--between"><div><span class="k-eyebrow cp-navy">' + esc(D.price.source.label) + '</span><div class="k-fig lt-total">Rs ' + Math.round(c.total).toLocaleString() + '</div>' +
          '<div class="k-cap">for ' + acres + ' acre' + pl + ' · VAN brands ' + (isAge ? 'at this orchard age' : 'in the stages you ticked') + '</div></div><button class="btn btn--small btn--ghost" data-act="hide" data-focus="hide">Hide</button></div>' +
          '<div class="lt-lines">' + c.priced.map(function (x) { return '<div class="lt-line k-small"><span>' + esc(x.product) + ' <span class="k-cap">× ' + fmtUnits(x.units) + '</span></span><span class="k-fig">' + Math.round(x.line).toLocaleString() + '</span></div>' }).join('') + '</div>' +
          '<p class="k-cap" data-price-note>This cost is for the amount used on the field. Where the plan says half a bag, 1 bag covers 2 acres.</p>'
        if (c.unpriced.length > 0) h += '<div class="lt-unpriced"><div class="k-cap k-b k-upper">Not in that total</div>' + c.unpriced.map(function (u) { return '<div class="k-cap">' + esc(u.product + '. ' + u.why) + '</div>' }).join('') + '</div>'
        h += '<p class="k-cap">Prices are valid from ' + esc(D.price.source.window) + '. ' + esc(D.price.source.note) + '</p></div>'
      }
      // 2 Dec 2026 (Tahir): one PDF button (in the hero) and one WhatsApp button per page; the row now holds only the cost button.
      if (!showCost) h += '<div class="k-row"><button class="btn btn--small btn--ghost cp-btnlg" data-act="cost" data-focus="cost">What will this cost me? →</button></div>'
      var dn = R.districtName
      // 2 Dec 2026: the notes that explained the removed WhatsApp button are removed with it.
      h += '</div></div>'

      var focusKey = document.activeElement && el.contains(document.activeElement) ? document.activeElement.getAttribute('data-focus') : null
      el.innerHTML = h
      if (focusKey) { var f = el.querySelector('[data-focus="' + focusKey + '"]'); if (f) try { f.focus({ preventScroll: true }) } catch (e) { f.focus() } }
      var pub = { text: R.text, active: R.active, district: R.knownDistrict }
      var prev = S.get('list:' + slug)
      if (!prev || prev.text !== pub.text || prev.active !== pub.active || prev.district !== pub.district) S.publish('list:' + slug, pub)
    }

    function setBand(p, band) {
      if (band) { soilInputs[p] = band; bandSource[p] = 'farmer' } else { delete soilInputs[p]; delete bandSource[p] }
    }
    function pickDistrict(key) {
      district = key
      var profile = regionalProfile(key)
      if (!profile) {
        Object.keys(soilInputs).forEach(function (p) { if (bandSource[p] === 'district') delete soilInputs[p] })
        Object.keys(bandSource).forEach(function (p) { if (bandSource[p] === 'district') delete bandSource[p] })
        return
      }
      Object.keys(soilInputs).forEach(function (p) { if (bandSource[p] === 'district' && !(p in profile.bands)) delete soilInputs[p] })
      Object.keys(profile.bands).forEach(function (p) { if (bandSource[p] === 'farmer') return; soilInputs[p] = profile.bands[p] })
      Object.keys(bandSource).forEach(function (p) { if (bandSource[p] === 'district' && !(p in profile.bands)) delete bandSource[p] })
      Object.keys(profile.bands).forEach(function (p) { if (bandSource[p] === 'farmer') return; bandSource[p] = 'district' })
    }

    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-act]')
      if (!t || !el.contains(t)) return
      var act = t.getAttribute('data-act')
      if (act === 'minus') { setAcres(Math.max(1, acresNow() - 1)); render() }
      else if (act === 'plus') { setAcres(Math.min(50, acresNow() + 1)); render() }
      else if (act === 'swap') { swapped[t.getAttribute('data-key')] = t.getAttribute('data-v') === '1'; render() }
      else if (act === 'urea') {
        var y0 = t.getBoundingClientRect().top
        window.VANSowing.setUreaAll(!ureaAll)
        var nb = el.querySelector('[data-act="urea"]') // the lists change height: keep the button where the finger is
        if (nb) window.scrollBy({ top: nb.getBoundingClientRect().top - y0, behavior: 'instant' })
      }
      else if (act === 'cost') { showCost = true; render(); var hb = el.querySelector('[data-act="hide"]'); if (hb) hb.focus({ preventScroll: true }) }
      else if (act === 'hide') { showCost = false; render(); var cb = el.querySelector('[data-act="cost"]'); if (cb) cb.focus({ preventScroll: true }) }
      else if (act === 'clear') { typed = {}; soilInputs = {}; bandSource = {}; district = ''; render() }
      else if (act === 'band') {
        var p = t.getAttribute('data-param'), band = t.getAttribute('data-band')
        typed[p] = ''
        setBand(p, soilInputs[p] === band ? undefined : band); render()
      }
    })
    el.addEventListener('change', function (e) {
      var t = e.target, act = t.getAttribute('data-act')
      if (act === 'stage') {
        var s = t.getAttribute('data-stage')
        if (isAge) { ticked = {}; ticked[s] = true } else { if (ticked[s]) delete ticked[s]; else ticked[s] = true }
        render()
      } else if (act === 'district') { pickDistrict(t.value); render() }
    })
    el.addEventListener('input', function (e) {
      var t = e.target, act = t.getAttribute('data-act')
      if (act === 'acres') { setAcres(Math.min(50, Math.max(1, parseInt(t.value || '1', 10) || 1))); render() }
      else if (act === 'typed') {
        var p = t.getAttribute('data-param'), v = t.value
        typed[p] = v
        setBand(p, v === '' ? undefined : bandForValue(p, Number(v)))
        render()
      }
    })
    setTimeout(render, 0)   /* the creator (loaded after this script) may take a district from the link */
    window.addEventListener('van:sown', function (e) { if (slug === 'wheat' && e.detail && e.detail.crop === slug) render() })
    window.addEventListener('van:urea', function () { if (slug === 'wheat') render() })
    window.addEventListener('van-acres', function (e) { if (e.detail && e.detail.crop === slug) render() })
    document.addEventListener('change', function (e) { var t = e.target; if (t && t.tagName === 'SELECT' && !el.contains(t) && t.getAttribute('aria-label') === 'Your district') setTimeout(render, 0) })   /* the creator redraws its box, so the target may already be detached */
    document.addEventListener('van:shared', function (e) { if (e.detail && e.detail.key === 'calc:' + slug) render() })
    render()
  }

  /* ---------------------------------------------------------------- the application methods */
  function MethodsTool(wrap, orchard) {
    var METHODS = orchard ? D.methodsOrchard : D.methods
    var grid = wrap.querySelector('.k-grid--5')
    var cards = Array.prototype.slice.call(grid.querySelectorAll(':scope > button'))
    var cap = null, panel = null
    for (var n = grid.nextElementSibling; n; n = n.nextElementSibling) {
      if (!cap && n.tagName === 'P') cap = n
      else if (!panel && n.classList.contains('k-card')) panel = n
    }
    if (!panel) return
    var nameEl = panel.querySelector('.k-pull')
    var textEl = panel.querySelector(':scope > div:last-child > p')
    var ruleEl = panel.querySelector(':scope > div:last-child > p.k-small')
    var sel = 0, auto = true, inView = false, timer = 0
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    function rm() { return !!(mq && mq.matches) }
    wrap.classList.add('lt-methods')
    function paint() {
      cards.forEach(function (b, i) {
        b.setAttribute('aria-pressed', String(sel === i))
        b.classList.toggle('cp-picked', sel === i)
      })
      if (cap) cap.textContent = '▸ Tap a method to read it' + (auto && !rm() ? ', or watch them take turns' : '')
      nameEl.textContent = METHODS[sel][0]
      textEl.textContent = METHODS[sel][1]
      if (ruleEl) ruleEl.innerHTML = '<b>Vital Urea has its own rule.</b> ' + esc(orchard ? D.ureaRuleOrchard : D.ureaRule)
    }
    function schedule() {
      if (timer) { clearInterval(timer); timer = 0 }
      if (!inView || !auto || rm()) return
      timer = setInterval(function () { sel = (sel + 1) % METHODS.length; paint() }, 3200)
    }
    cards.forEach(function (b, i) {
      b.addEventListener('click', function () { sel = i; auto = false; paint(); schedule() })
    })
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { paint(); schedule() })
    if (typeof IntersectionObserver === 'undefined') { inView = true; wrap.classList.add('lt-on') }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { inView = true; wrap.classList.add('lt-on'); io.disconnect(); paint(); schedule() } })
      }, { threshold: 0.2, rootMargin: '0px 0px -5% 0px' })
      io.observe(wrap)
    }
    paint(); schedule()
  }

  function init() {
    var slug = (location.pathname.split('/').pop() || '').replace(/\.html$/, '')
    try { slug = decodeURIComponent(slug) } catch (e) { }
    var C = D.crops[slug]
    if (!C) return
    var list = document.getElementById('list')
    if (list) {
      var card = list.querySelector(':scope > .k-card.cp-panel') || list.querySelector('.k-card.cp-panel')
      if (card) { try { ListTool(card, slug, C) } catch (e) { if (window.console) console.warn('list tool', e) } }
    }
    Array.prototype.forEach.call(document.querySelectorAll('.k-grid--5'), function (g) {
      var names = Array.prototype.map.call(g.querySelectorAll(':scope > button .k-pull'), function (x) { return x.textContent.trim() })
      // 16 Dec 2026 (Tahir, booklet rulings): broadcasting is no longer a method card; the methods grid is the one with Fertigation and Spray.
      if (names.indexOf('Fertigation') < 0 || names.indexOf('Spray') < 0) return
      try { MethodsTool(g.parentElement, C.orchard) } catch (e) { if (window.console) console.warn('methods tool', e) }
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
