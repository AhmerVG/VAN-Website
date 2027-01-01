/* The sowing tools of the crop plan pages, 29 Nov 2026: "When did you sow?" (block 01), "Where your crop is now"
   (block 02) and the season ring at the top. Ported from the old site's React components SowingDate.tsx, CropNow.tsx,
   SeasonRing.tsx and lib/sowing.ts, with the same words and the same behaviour. Data: js/crop-tools/sowing-data.js.

   Shared state: the answer is kept in this browser only, in localStorage under "van.sown.<crop slug>" (the old
   site's key), as "YYYY-MM-DD", "not-sown" or "unknown". Every change is announced on window as the event
   "van:sown" (detail: { crop, value }), and window.VANSowing.get(crop) / .set(crop, value) read and write it,
   so other blocks (the water use block, the shopping list) can follow the same answer. */
(function () {
  'use strict'
  var D = window.VAN_SOWING
  if (!D) return

  /* ── helpers copied from lib/season.ts and lib/sowing.ts ───────────────────────────────────── */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  var PLANTED = ['banana-year1', 'potato', 'sugarcane']
  var ORCHARD = ['citrus', 'mango', 'guava', 'date-palm', 'banana-year2', 'sugarcane-ratoon']

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
  function parseSowing(s) {
    var t = s.replace(/sowing/i, '').trim()
    return t.split('/').map(function (p) { return p.trim() }).filter(Boolean).map(function (p) {
      var ab = p.split(/[–-]/).map(function (x) { return x.trim() })
      var start = MONTHS.indexOf(ab[0])
      var end = ab[1] ? MONTHS.indexOf(ab[1]) : start
      return { start: start < 0 ? 0 : start, end: end < 0 ? start : end }
    })
  }
  function inWindow(w, m) { return w.start <= w.end ? (m >= w.start && m <= w.end) : (m >= w.start || m <= w.end) }
  function windowLabel(w) { return w.start === w.end ? MONTHS[w.start] : MONTHS[w.start] + ' to ' + MONTHS[w.end] }
  function sowingLabel(c) { return parseSowing(c.sowing).map(windowLabel).join(' / ') }
  function cropBySlug(s) { for (var i = 0; i < D.crops.length; i++) if (D.crops[i].slug === s) return D.crops[i]; return null }
  function seasonWords(s) {
    if (PLANTED.indexOf(s) > -1) return { kind: 'plant', tag: 'planting', windowTitle: 'Planting window', window: 'planting window', date: 'planting date', started: 'Planted', after: 'after planting', before: 'Before planting', done: 'once the crop is planted' }
    if (ORCHARD.indexOf(s) > -1) return { kind: 'orchard', tag: 'season start', windowTitle: 'Season start', window: 'season window', date: 'season start date', started: 'Season started', after: 'since the season started', before: 'Before the season starts', done: 'once the season has started' }
    return { kind: 'sow', tag: 'sowing', windowTitle: 'Sowing window', window: 'sowing window', date: 'sowing date', started: 'Sown', after: 'after sowing', before: 'Before sowing', done: 'once the crop is sown' }
  }
  function words(s) {
    if (PLANTED.indexOf(s) > -1) return { q: 'When did you plant?', date: 'Planting date', not: 'I haven’t planted yet', did: 'You planted on', window: 'planting window', aria: 'The date you planted your', notText: 'Before planting, use the plan and the shopping list below. Once the crop is planted, come back to this question and the page will follow your season.' }
    if (ORCHARD.indexOf(s) > -1) return { q: 'When did your season start?', date: 'Season start date', startNote: s === 'sugarcane-ratoon' ? ' The season starts with stubble shaving.' : ' The season starts with the new leaf flush, the pruning or the first irrigation.', not: 'It hasn’t started yet', did: 'Your season started on', window: 'season window', aria: 'The date your season started, for your', notText: 'Before the season starts, use the plan and the shopping list below. Once it has started, come back to this question and the page will follow your season.' }
    return { q: 'When did you sow?', date: 'Sowing date', not: 'I haven’t sown yet', did: 'You sowed on', window: 'sowing window', aria: 'The date you sowed your', notText: 'Before sowing, use the plan and the shopping list below. Once the crop is sown, come back to this question and the page will follow your season.' }
  }
  function sowingNowNext(month) {
    var now = D.crops.filter(function (c) { return parseSowing(c.sowing).some(function (w) { return inWindow(w, month) }) })
    var n1 = (month + 1) % 12
    var next = D.crops.filter(function (c) { return now.indexOf(c) < 0 && parseSowing(c.sowing).some(function (w) { return w.start === n1 }) })
    if (!next.length) {
      var n2 = (month + 2) % 12
      next = D.crops.filter(function (c) { return now.indexOf(c) < 0 && parseSowing(c.sowing).some(function (w) { return w.start === n2 }) })
    }
    return { now: now, next: next }
  }

  /* dates */
  function pad(n) { return String(n).padStart(2, '0') }
  function atMidnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()) }
  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
    if (!m) return null
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    return isNaN(d.getTime()) ? null : d
  }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function daysAfterSowing(iso) {
    var s = parseIso(iso)
    if (!s) return null
    return Math.round((atMidnight(new Date()).getTime() - atMidnight(s).getTime()) / 86400000)
  }
  function addDays(iso, days) {
    var s = parseIso(iso)
    if (!s) return null
    var d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + days)
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
  }
  function prettyDate(iso) { var d = parseIso(iso); return d ? d.getDate() + ' ' + MONTHS_LONG[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : iso }

  /* the published sowing window: in it, or how many whole months outside it */
  function windowCheck(s, iso) {
    var crop = cropBySlug(s), d = parseIso(iso)
    if (!crop || !d) return null
    var wins = parseSowing(crop.sowing)
    if (!wins.length) return null
    var m = d.getMonth()
    var label = wins.map(function (w) { return w.start === w.end ? MONTHS_LONG[w.start] : MONTHS_LONG[w.start] + '–' + MONTHS_LONG[w.end] }).join(' or ')
    if (wins.some(function (w) { return inWindow(w, m) })) return { inWindow: true, label: label, monthsOut: 0, direction: null }
    var best = 12, dir = 'late'
    wins.forEach(function (w) {
      var before = ((w.start - m) + 12) % 12, after = ((m - w.end) + 12) % 12
      if (before < best) { best = before; dir = 'early' }
      if (after < best) { best = after; dir = 'late' }
    })
    return { inWindow: false, label: label, monthsOut: best, direction: dir }
  }

  /* the stage model: wheat only, from its published table and degree days on the Lahore normals */
  function spansFromPublished(rows) {
    var out = []
    rows.forEach(function (r, i) {
      var m = /^(\d+)\s*[–-]\s*(\d+)(\+)?$/.exec(r.das)
      if (!m) return
      out.push({ stage: r.stage, from: Number(m[1]), to: /\+/.test(r.das) ? null : Number(m[2]), events: r.events, published: i + 1, publishedTotal: rows.length })
    })
    return out.map(function (s, i) { return Object.assign({}, s, { to: i === out.length - 1 ? null : out[i + 1].from }) })
  }
  var STAGE_MODEL = { wheat: spansFromPublished(D.wheatGdd) }
  var WHEAT_GDD = [0, 150, 450, 900, 1400]
  function lerpMonthly(arr, d) {
    var y = d.getFullYear(), anchors = []
    ;[y - 1, y, y + 1].forEach(function (yy) { for (var m = 0; m < 12; m++) anchors.push([Date.UTC(yy, m, 15), arr[m]]) })
    var t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
    for (var i = 0; i < anchors.length - 1; i++) {
      var a = anchors[i][0], va = anchors[i][1], b = anchors[i + 1][0], vb = anchors[i + 1][1]
      if (t >= a && t < b) return va + (vb - va) * (t - a) / (b - a)
    }
    return arr[d.getMonth()]
  }
  function wheatStageDays(sowIso) {
    var d0 = parseIso(sowIso)
    if (!d0) return null
    var st = D.lahore, out = [0], acc = 0, day = 0, d = new Date(d0.getTime())
    while (out.length < WHEAT_GDD.length && day < 400) {
      acc += Math.max(0, (lerpMonthly(st.tmax, d) + lerpMonthly(st.tmin, d)) / 2 - 10)
      day++
      d.setDate(d.getDate() + 1)
      if (acc >= WHEAT_GDD[out.length]) out.push(day)
    }
    return out.length === WHEAT_GDD.length ? out : null
  }
  function stageNow(s, das, sowIso) {
    var i, m, model, last
    if (s === 'wheat' && sowIso) {
      var days = wheatStageDays(sowIso), base = STAGE_MODEL.wheat
      if (days && base.length === 4) {
        model = base.map(function (x, k) { return Object.assign({}, x, { from: days[k], to: k < 3 ? days[k + 1] : null }) })
        last = model[3]
        if (das >= days[4]) return { stage: last.stage, index: last.published, total: last.publishedTotal, das: das, events: last.events, nextAt: null, next: null, past: true }
        for (i = 0; i < model.length; i++) {
          m = model[i]
          if (das >= m.from && das < (m.to === null ? Infinity : m.to)) return { stage: m.stage, index: m.published, total: m.publishedTotal, das: das, events: m.events, nextAt: model[i + 1] ? model[i + 1].from : null, next: model[i + 1] ? model[i + 1].stage : null, past: false }
        }
      }
    }
    model = STAGE_MODEL[s]
    if (!model || das < 0) return null
    last = model[model.length - 1]
    if (das > 120) return { stage: last.stage, index: last.published, total: last.publishedTotal, das: das, events: last.events, nextAt: null, next: null, past: true }
    for (i = 0; i < model.length; i++) {
      m = model[i]
      if (das >= m.from && das < (m.to === null ? Infinity : m.to)) return { stage: m.stage, index: m.published, total: m.publishedTotal, das: das, events: m.events, nextAt: model[i + 1] ? model[i + 1].from : null, next: model[i + 1] ? model[i + 1].stage : null, past: false }
    }
    return null
  }
  function rowsDue(s, stage) {
    if (s !== 'wheat') return []
    return D.wheatRows.filter(function (r) { return r.stage.toLowerCase() === stage.toLowerCase() })
  }

  /* ── the stored answer ─────────────────────────────────────────────────────────────────────── */
  function key(c) { return 'van.sown.' + c }
  function readSown(c) {
    try {
      var raw = localStorage.getItem(key(c))
      if (!raw) return null
      if (raw === 'not-sown' || raw === 'unknown') return { kind: raw }
      return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? { kind: 'date', iso: raw } : null
    } catch (e) { return null }
  }
  function setSown(c, v) {
    window.VANSowing.ureaAll = false // a new answer starts again with the urea rule on
    try {
      if (v === null) localStorage.removeItem(key(c))
      else localStorage.setItem(key(c), v.kind === 'date' ? v.iso : v.kind)
    } catch (e) { /* private mode or blocked storage: the answer still works for this visit */ }
    try { window.dispatchEvent(new CustomEvent('van:sown', { detail: { crop: c, value: v } })) } catch (e) { }
  }
  /* 1 Jan 2027: ureaAll is the visitor's choice to see the whole season's urea in both lists (shopping list and Nutrition creator), for this visit only */
  window.VANSowing = { get: readSown, set: setSown, key: key, ureaAll: false, setUreaAll: function (on) {
    window.VANSowing.ureaAll = !!on
    try { window.dispatchEvent(new CustomEvent('van:urea')) } catch (e) { }
  } }

  /* which crop page is this */
  var slug = (location.pathname.split('/').pop() || '').replace(/\.html$/, '')
  var crop = cropBySlug(slug)
  if (!crop) return
  var cropName = crop.lower
  var W = words(slug), SW = seasonWords(slug)

  /* ── block 01 + 02: "When did you sow?" and "Where your crop is now" ───────────────────────── */
  function findSowSection() {
    var byId = document.getElementById('sown')
    if (byId) return byId.closest('section') || byId
    var secs = document.querySelectorAll('main section')
    for (var i = 0; i < secs.length; i++) {
      var s = secs[i]
      if (s.querySelector('input') && s.querySelector('button') && /Your (sowing|planting|season start) date/.test(s.textContent) && s.textContent.indexOf('I don’t remember') > -1) return s
    }
    return null
  }

  var sown = null
  function mountSowing() {
    var sec = findSowSection()
    if (!sec) return
    var hadN = !!sec.querySelector('.k-sec__head .k-n')
    sec.classList.add('sw-sec')
    sec.innerHTML =
      '<header class="k-sec__head"><span class="k-eyebrow">' + (hadN ? '<span class="k-n"></span>' : '') + 'Your ' + esc(SW.date) + '</span><h2 class="k-h2">' + esc(W.q) + '</h2></header>' +
      '<div class="sw-panel" id="sown">' +
        '<p class="sw-cap sw-intro">You can skip this question. If you enter your ' + esc(SW.date) + ', the page counts the days since that date and calculates the crop’s water use from the same date. The date does not change the rates, quantities or methods in the plan.' + (slug === 'wheat' ? ' Once the time for the last urea has passed, the shopping list and the Nutrition creator leave ordinary urea out.' : '') + (W.startNote || '') + '</p>' +
        '<div class="sw-controls">' +
          '<label class="sw-date"><span class="sw-cap">' + esc(W.date) + '</span>' +
          '<input type="date" class="sw-input" max="' + todayIso() + '" aria-label="' + esc(W.aria + ' ' + cropName) + '"></label>' +
          '<span class="sw-cap">or</span>' +
          '<button type="button" class="sw-chip" data-kind="not-sown" aria-pressed="false">' + esc(W.not) + '</button>' +
          '<button type="button" class="sw-chip" data-kind="unknown" aria-pressed="false">I don’t remember</button>' +
        '</div>' +
        '<div class="sw-result" aria-live="polite"></div>' +
      '</div>' +
      '<div class="sw-now-wrap" hidden></div>'
    var input = sec.querySelector('.sw-input'), res = sec.querySelector('.sw-result'), nowWrap = sec.querySelector('.sw-now-wrap')
    var chips = sec.querySelectorAll('.sw-chip')

    function set(v) { sown = v; setSown(slug, v); paint() }
    function paint() {
      var want = sown && sown.kind === 'date' ? sown.iso : ''
      if (input.value !== want) input.value = want
      input.max = todayIso()
      for (var i = 0; i < chips.length; i++) {
        var on = !!sown && sown.kind === chips[i].getAttribute('data-kind')
        chips[i].classList.toggle('is-on', on)
        chips[i].setAttribute('aria-pressed', on ? 'true' : 'false')
      }
      res.innerHTML = resultHtml()
      res.hidden = !res.innerHTML
      var now = cropNowHtml()
      nowWrap.innerHTML = now
      nowWrap.hidden = !now
    }
    input.addEventListener('input', onDate)
    input.addEventListener('change', onDate)
    function onDate() {
      var v = input.value ? { kind: 'date', iso: input.value } : null
      if ((v && sown && sown.kind === 'date' && sown.iso === v.iso) || (!v && !sown)) return
      set(v)
    }
    for (var i = 0; i < chips.length; i++) chips[i].addEventListener('click', function (e) {
      var k = e.currentTarget.getAttribute('data-kind')
      set(sown && sown.kind === k ? null : { kind: k })
    })
    window.addEventListener('van:sown', function (e) {
      if (!e.detail || e.detail.crop !== slug) return
      var v = e.detail.value
      if (JSON.stringify(v) === JSON.stringify(sown)) return
      sown = v; paint()
    })
    sown = readSown(slug)
    paint()
  }

  function months(n) { return n + ' month' + (n === 1 ? '' : 's') }
  function resultHtml() {
    if (!sown) return ''
    if (sown.kind === 'not-sown') return '<p class="sw-small">' + esc(W.notText) + '</p>'
    if (sown.kind === 'unknown') return '<p class="sw-small">The whole plan is below. If you find the date later, enter it, and the page will count the days since that date.</p>'
    var ahead = sown.iso > todayIso()
    var check = windowCheck(slug, sown.iso)
    var pd = esc(prettyDate(sown.iso))
    if (ahead) return '<p class="sw-small"><b>' + pd + '</b> is in the future, so the page treats it as your planned date' + (check ? '; VAN’s published ' + esc(cropName) + ' ' + W.window + ' is <b>' + esc(check.label) + '</b>' : '') + '.</p>'
    if (!check) return ''
    return '<p class="sw-small">' + esc(W.did) + ' <b>' + pd + '</b>. ' + (check.inWindow
      ? 'That is inside VAN’s published ' + esc(cropName) + ' ' + W.window + ' (' + esc(check.label) + ').'
      : 'VAN’s published ' + esc(cropName) + ' ' + W.window + ' is <b>' + esc(check.label) + '</b>, so this date is about <b>' + months(check.monthsOut) + ' ' + check.direction + '</b>. The plan below does not change, because it is not written for a particular ' + SW.date + '. For wheat and potato, sowing time is scored separately, as 1 of the 10 practices in the farm discipline simulator.') + '</p>'
  }

  function panel(inner) {
    return '<div class="sw-panel sw-now" id="now"><span class="k-eyebrow sw-green">Where your crop is now</span><div class="sw-mt-s">' + inner + '</div></div>'
  }
  /* 1 Jan 2027: the one rule for "the last urea has passed", read by this panel, the shopping list (list.js) and the Nutrition creator (creator.js).
     Gives the day after sowing when wheat is past day 90 and not yet at maturity, otherwise null. After maturity the plan is next season's, so urea counts again. */
  function ureaDone() {
    if (slug !== 'wheat' || !sown || sown.kind !== 'date') return null
    var das = daysAfterSowing(sown.iso)
    if (das === null || das <= 90) return null
    var st = stageNow(slug, das, sown.iso)
    return st && !st.past ? das : null
  }
  window.VANSowing.ureaDone = ureaDone
  function cropNowHtml() {
    if (!sown || sown.kind !== 'date') return ''
    var das = daysAfterSowing(sown.iso)
    if (das === null) return ''
    var check = windowCheck(slug, sown.iso)
    var pd = esc(prettyDate(sown.iso))
    if (das < 0) return panel('<p class="sw-lead">' + pd + ' is in the future.</p><p class="sw-small sw-mt-s">' + SW.before + ', use the plan and the shopping list below. Come back to this question ' + SW.done + '.</p>')
    var st = STAGE_MODEL[slug] ? stageNow(slug, das, sown.iso) : null
    var h = ''
    if (st) {
      var due = rowsDue(slug, st.stage)
      // Tahir, 31 Dec 2026: the last urea goes in no later than the second irrigation (80 to 90 days in Punjab), so the tool stops listing it after day 90
      var ureaOver = ureaDone() !== null && due.some(function (r) { return r.product === 'Urea' })
      if (ureaOver) due = due.filter(function (r) { return r.product !== 'Urea' })
      var nextIso = st.nextAt !== null ? addDays(sown.iso, st.nextAt) : null
      h += '<div class="sw-now-grid"><div>'
      h += '<div class="sw-row"><span class="k-tag k-tag--green">Stage ' + st.index + ' of ' + st.total + '</span><span class="sw-cap">day ' + das + ' ' + SW.after + '</span></div>'
      h += '<h3 class="sw-h3">' + (st.past ? 'Your ' + esc(cropName) + ' is at or past maturity' : esc(st.stage)) + '</h3>'
      if (!st.past) h += '<p class="sw-muted sw-mt-s">' + esc(st.events) + '</p>'
      else h += '<p class="sw-muted sw-mt-s">In a normal Lahore season, your crop has passed the 1,400 growing degree days at which the wheat stage table places maturity. Your crop is on day ' + das + ' after sowing. Nothing in the plan below is due this season, and it stays here for next season.</p>'
      if (!st.past && nextIso && st.next) h += '<p class="sw-small sw-mt"><b>Next stage</b>. ' + esc(st.next) + ', from about <b>' + esc(prettyDate(nextIso)) + '</b> (day ' + st.nextAt + ').</p>'
      if (check && !check.inWindow) h += '<p class="sw-cap sw-mt">Sown about ' + months(check.monthsOut) + ' ' + (check.direction === 'early' ? 'before' : 'after') + ' VAN’s published ' + esc(check.label) + ' sowing window. The stage dates above are calculated in growing degree days from your own sowing date, so they follow normal Lahore temperatures after your sowing date.</p>'
      h += '</div><div>'
      h += '<div class="sw-upper">Due at this stage · per acre</div>'
      if (st.past) h += '<p class="sw-small">Nothing is due. All of this season’s applications have passed.</p>'
      else if (!due.length) h += '<p class="sw-small">The published ' + esc(cropName) + ' plan applies nothing at this stage.' + (st.next ? ' The next application is at ' + esc(st.next) + '.' : '') + '</p>'
      else {
        h += '<ul class="sw-due">' + due.map(function (r) {
          return '<li>' + (r.slug ? '<img src="../img/packs/' + esc(r.slug) + '.webp?v=2" alt="' + esc(r.product) + '" loading="lazy">' : '') +
            '<span class="sw-due__t"><b' + (r.commodity ? ' class="sw-commodity"' : '') + '>' + esc(r.product) + '</b><span class="sw-cap sw-block">' + esc(r.label) + ' · ' + esc(r.method) + '</span></span></li>'
        }).join('') + '</ul>'
        h += '<p class="sw-cap sw-mt-s">These are the rows of VAN’s published ' + esc(cropName) + ' plan for this stage.</p>'
        if (ureaOver) h += '<p class="sw-small sw-mt-s">Urea is not listed any more. The last urea is given no later than the second irrigation, which in Punjab comes by about day 90.</p>'
        else if (slug === 'wheat' && st.stage === 'Grand Growth' && due.some(function (r) { return r.product === 'Urea' })) h += '<p class="sw-small sw-mt-s">Give the last urea no later than the second irrigation. In Punjab that is about 80 to 90 days after sowing. In lower Sindh it comes earlier, before the ear is out.</p>'
      }
      h += '<div class="sw-row sw-mt"><a class="btn btn--small btn--amber" href="#list">Turn this into bags for my acres →</a><a class="btn btn--small btn--ghost" href="#programme">See the whole season →</a></div>'
      h += '</div></div>'
      return panel(h)
    }
    h += '<div class="sw-now-grid"><div>'
    h += '<span class="sw-cap">' + SW.started + ' ' + pd + '</span>'
    h += '<h3 class="sw-h3">Your ' + esc(cropName) + ': day ' + das + ' ' + SW.after + '</h3>'
    h += '<p class="sw-muted sw-mt-s">VAN publishes the ' + esc(cropName) + ' plan stage by stage, but not how many days each stage lasts, so your current stage cannot be shown yet.</p>'
    h += '</div><div>'
    h += '<div class="sw-upper">The stages, in order</div>'
    h += '<ol class="sw-stages">' + crop.stages.map(function (s, i) { return '<li><span class="sw-cap">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>' }).join('') + '</ol>'
    if (check && !check.inWindow) h += '<p class="sw-cap sw-mt">Your date is about ' + months(check.monthsOut) + ' ' + (check.direction === 'early' ? 'before' : 'after') + ' VAN’s published ' + esc(check.label) + ' ' + SW.window + '.</p>'
    h += '<div class="sw-row sw-mt"><a class="btn btn--small btn--amber" href="#list">What to buy for my acres →</a></div>'
    h += '</div></div>'
    return panel(h)
  }

  /* ── the season ring ───────────────────────────────────────────────────────────────────────── */
  var CX = 300, CY = 300
  function polar(r, deg) { var a = (deg - 90) * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)] }
  function arcPath(r, a0, a1) {
    var p0 = polar(r, a0), p1 = polar(r, a1)
    return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1)
  }
  function sectorPath(r0, r1, a0, a1) {
    var a = polar(r1, a0), b = polar(r1, a1), c = polar(r0, a1), d = polar(r0, a0)
    return 'M' + a[0] + ' ' + a[1] + ' A' + r1 + ' ' + r1 + ' 0 0 1 ' + b[0] + ' ' + b[1] + ' L' + c[0] + ' ' + c[1] + ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + d[0] + ' ' + d[1] + ' Z'
  }
  var cropHref = function (c) { return '../crops/' + c.slug + '.html' }

  function mountRing() {
    var svg0 = document.querySelector('svg[aria-label^="Season ring"]')
    if (!svg0) return
    var box = svg0.parentElement
    box.classList.add('sw-ring')
    var SIZE = 380
    box.style.width = SIZE + 'px'
    box.style.maxWidth = '100%'
    var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    var month = new Date().getMonth()
    var hover = null, sel = crop, picked = null, spun = rm
    var list = D.crops.map(function (c) { return { c: c, w: parseSowing(c.sowing) } })
      .sort(function (a, b) { return (a.w[0].start - b.w[0].start) || a.c.group.localeCompare(b.c.group) })
    var r0 = 96, r1 = 252, step = (r1 - r0) / (list.length - 1)
    var Wd = SIZE, svg, caption

    function measure() {
      var cw = box.getBoundingClientRect().width
      return cw > 0 ? Math.round(Math.max(200, Math.min(SIZE, cw))) : Wd
    }
    function build() {
      var scale = Wd / 690, compact = 12 * scale < 11, monthFs = Math.max(15, 11.5 / scale)
      var h = '<svg viewBox="-45 -45 690 690" width="100%" role="group" aria-label="Season ring: sowing windows for 28 crops" style="display:block;height:auto">'
      MONTHS.forEach(function (m, i) {
        var t = polar(279, i * 30 + 15)
        h += '<g class="sw-month" data-m="' + i + '" role="button" tabindex="0" aria-label="' + MONTHS_LONG[i] + ': show the crops sown in it" style="cursor:pointer">' +
          '<path d="' + sectorPath(258, 300, i * 30 + 1, (i + 1) * 30 - 1) + '" fill="transparent"/>' +
          '<path class="sw-sector" d="' + sectorPath(262, 296, i * 30 + 1, (i + 1) * 30 - 1) + '"/>' +
          '<text x="' + t[0] + '" y="' + t[1] + '" text-anchor="middle" dominant-baseline="middle" font-size="' + monthFs + '" font-weight="700" font-family="Public Sans, sans-serif">' + m + '</text></g>'
      })
      h += '<path d="' + sectorPath(r0 - 8, 258, month * 30, (month + 1) * 30) + '" fill="var(--gold)" opacity=".16"/>'
      h += '<path class="sw-picked" fill="var(--navy)" opacity=".07" style="pointer-events:none"/>'
      ;[r0 - 10, r1 + 8].forEach(function (r) { h += '<circle cx="' + CX + '" cy="' + CY + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="1"/>' })
      list.forEach(function (x, i) {
        var r = r0 + i * step, col = D.groupColour[x.c.group] || 'var(--green)'
        h += '<g class="sw-crop" data-i="' + i + '" role="button" tabindex="0" aria-label="' + esc(x.c.name + ': ' + sowingLabel(x.c)) + '" style="cursor:pointer">'
        x.w.forEach(function (win) {
          var a0 = win.start * 30 + 2, a1 = (win.end < win.start ? win.end + 12 : win.end) * 30 + 30 - 2, d = arcPath(r, a0, a1)
          h += '<g><path d="' + d + '" fill="none" stroke="transparent" stroke-width="14" style="pointer-events:stroke"/><path d="' + d + '" class="ring-arc" fill="none" stroke="' + col + '" stroke-width="4.2" stroke-linecap="round" style="pointer-events:none"/></g>'
        })
        h += '</g>'
      })
      var rays = ''
      for (var k = 0; k < 8; k++) { var a = k * 45 * Math.PI / 180; rays += '<line x1="' + Math.cos(a) * 16 + '" y1="' + Math.sin(a) * 16 + '" x2="' + Math.cos(a) * 21 + '" y2="' + Math.sin(a) * 21 + '" stroke="var(--navy)" stroke-width="2.5" stroke-linecap="round"/>' }
      h += '<g class="sw-sun" style="pointer-events:none;transform-origin:300px 300px;transform:rotate(0deg)' + (rm ? ';transition:none' : '') + '"><g transform="translate(' + CX + ' ' + (CY - 324) + ')"><circle r="13" fill="var(--gold-2)" stroke="var(--navy)" stroke-width="2"/>' + rays + '</g></g>'
      h += '<circle cx="' + CX + '" cy="' + CY + '" r="' + (r0 - 16) + '" fill="#fff" stroke="var(--line)" stroke-width="1.5"/>'
      h += compact ? '<circle class="sw-dot" cx="' + CX + '" cy="' + CY + '" r="10"/>' : '<g class="sw-centre"></g>'
      h += '</svg>' + (compact ? '<div class="sw-ring__cap" aria-live="polite"></div>' : '')
      box.innerHTML = h
      svg = box.querySelector('svg')
      caption = box.querySelector('.sw-ring__cap')
      box._compact = compact
      update()
    }
    function update() {
      var active = hover || sel, compact = box._compact
      var view = picked === null ? month : picked
      var nn = sowingNowNext(month), viewCount = sowingNowNext(view).now.length
      svg.setAttribute('class', active ? 'ring-dim' : '')
      var ms = svg.querySelectorAll('.sw-month')
      for (var i = 0; i < ms.length; i++) {
        var on = i === month, pk = picked === i, p = ms[i].querySelector('.sw-sector')
        ms[i].setAttribute('aria-pressed', pk ? 'true' : 'false')
        p.setAttribute('fill', on ? 'var(--gold)' : pk ? 'var(--paper)' : '#fff')
        p.setAttribute('stroke', pk ? 'var(--navy)' : on ? 'var(--gold)' : 'var(--line)')
        p.setAttribute('stroke-width', pk ? 3 : 1.5)
        ms[i].querySelector('text').setAttribute('fill', on ? 'var(--navy)' : 'var(--muted)')
      }
      var pp = svg.querySelector('.sw-picked')
      if (picked !== null) { pp.setAttribute('d', sectorPath(r0 - 8, 258, picked * 30, (picked + 1) * 30)); pp.removeAttribute('display') } else pp.setAttribute('display', 'none')
      var cs = svg.querySelectorAll('.sw-crop')
      for (var j = 0; j < cs.length; j++) {
        var isOn = !!active && active.slug === list[j].c.slug
        var arcs = cs[j].querySelectorAll('.ring-arc')
        for (var q = 0; q < arcs.length; q++) { arcs[q].setAttribute('class', 'ring-arc' + (isOn ? ' on' : '')); arcs[q].setAttribute('stroke-width', isOn ? 9 : 4.2) }
      }
      var sun = svg.querySelector('.sw-sun')
      sun.style.transform = 'rotate(' + (spun ? month * 30 + (compact ? 4 : 15) : 0) + 'deg)'
      if (compact) {
        svg.querySelector('.sw-dot').setAttribute('fill', active ? (D.groupColour[active.group] || 'var(--green)') : 'var(--gold)')
        caption.innerHTML = active
          ? '<div class="sw-ring__name">' + esc(active.name) + '</div><div class="sw-cap">' + esc(sowingLabel(active)) + '</div><a class="btn btn--small btn--amber" href="' + cropHref(active) + '">Open plan →</a>'
          : '<div class="sw-cap sw-ring__month">' + (picked === null ? 'THIS MONTH · ' + MONTHS_LONG[view].toUpperCase() : MONTHS_LONG[view].toUpperCase()) + '</div><div class="sw-cap">' +
            (picked === null ? 'Crops sown this month: ' + nn.now.length + ' · crops starting next month: ' + nn.next.length + ' more · tap a month or a crop’s arc' : viewCount + ' crops sown, listed below') + '</div>'
      } else {
        var c = svg.querySelector('.sw-centre')
        if (active) {
          var nm = active.name.length > 22 ? active.name.slice(0, 21) + '…' : active.name
          c.style.pointerEvents = sel ? 'auto' : 'none'
          c.innerHTML = '<text x="' + CX + '" y="' + (CY - 16) + '" text-anchor="middle" font-size="' + (active.name.length > 16 ? 13 : 16) + '" font-weight="700" font-family="Public Sans, sans-serif" fill="var(--navy)">' + esc(nm) + '</text>' +
            '<text x="' + CX + '" y="' + (CY + 6) + '" text-anchor="middle" font-size="13" fill="var(--muted)">' + esc(sowingLabel(active)) + '</text>' +
            '<a href="' + cropHref(active) + '"><rect x="' + (CX - 44) + '" y="' + (CY + 16) + '" width="88" height="30" rx="15" fill="var(--gold)"/><text x="' + CX + '" y="' + (CY + 35) + '" text-anchor="middle" font-size="13" font-weight="700" fill="var(--navy)">Open plan →</text></a>'
        } else {
          c.style.pointerEvents = ''
          c.innerHTML = '<text x="' + CX + '" y="' + (CY - 18) + '" text-anchor="middle" font-size="12" font-weight="700" letter-spacing="1.5" fill="var(--green)">' + (picked === null ? 'THIS MONTH' : 'PICKED') + '</text>' +
            '<text x="' + CX + '" y="' + (CY + 6) + '" text-anchor="middle" font-size="20" font-weight="700" font-family="Public Sans, sans-serif" fill="var(--navy)">' + MONTHS_LONG[view] + '</text>' +
            '<text x="' + CX + '" y="' + (CY + 28) + '" text-anchor="middle" font-size="12" fill="var(--muted)">' + (picked === null ? 'Crops sown: ' + nn.now.length + ' · starting next month: ' + nn.next.length + ' more' : viewCount + ' crops sown, listed below') + '</text>' +
            '<text x="' + CX + '" y="' + (CY + 48) + '" text-anchor="middle" font-size="11" fill="var(--muted)">▸ tap a month or a crop’s arc</text>'
        }
      }
    }
    function pickMonth(i) { picked = (i === month || i === picked) ? null : i; update() }
    function pick(c) { sel = sel && sel.slug === c.slug ? null : c; update() }
    function target(e, cls) { var t = e.target; return t && t.closest ? t.closest(cls) : null }
    box.addEventListener('click', function (e) {
      var m = target(e, '.sw-month'); if (m) { pickMonth(Number(m.getAttribute('data-m'))); return }
      var c = target(e, '.sw-crop'); if (c) pick(list[Number(c.getAttribute('data-i'))].c)
    })
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return
      var m = target(e, '.sw-month'), c = target(e, '.sw-crop')
      if (!m && !c) return
      e.preventDefault()
      if (m) pickMonth(Number(m.getAttribute('data-m'))); else pick(list[Number(c.getAttribute('data-i'))].c)
    })
    box.addEventListener('mouseover', function (e) {
      var c = target(e, '.sw-crop'), h = c ? list[Number(c.getAttribute('data-i'))].c : null
      if (h !== hover) { hover = h; update() }
    })
    box.addEventListener('mouseleave', function () { if (hover) { hover = null; update() } })

    Wd = measure()
    build()
    setTimeout(function () { spun = true; update() }, 80)
    if ('ResizeObserver' in window) new ResizeObserver(function () { var w = measure(); if (w !== Wd) { Wd = w; build() } }).observe(box)
  }

  function start() { mountRing(); mountSowing() }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
