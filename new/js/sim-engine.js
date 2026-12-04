/* Farm discipline simulator, engine. 4 Dec 2026.
   Pure functions, no page code. Runs in the browser (window.VAN_SIM_ENGINE) and in node (tests).
   Yield range = ceiling x product of (1 - loss) over every driver, with the low and high loss of each driver.
   Water: daily FAO-56 soil water balance (Hargreaves ET0 from station monthly normals) and stage Ky (Pakistan values from FAO Paper 66 Table 2 for wheat and cotton, FAO 33 or FAO 66 for the others). */
(function (root) {
  'use strict';
  var DAY = 86400000;
  var MID = [15, 45, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349]; // mid-month day of year

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function r1(x) { return Math.round(x * 10) / 10; }

  /* ---- dates ---- */
  // 'MM-DD' to a Date in the season of the crop. The season year starts at the month of sowMin.
  function seasonDate(md, startMonth, year) {
    var m = +md.slice(0, 2), d = +md.slice(3, 5);
    var y = (m < startMonth) ? year + 1 : year;
    return new Date(Date.UTC(y, m - 1, d));
  }
  // The season a sowing date belongs to: the year whose default sowing date is nearest to it.
  function seasonYear(md, startMonth, sow) {
    var Y = sow.getUTCFullYear(), best = Y, bd = Infinity;
    [Y - 2, Y - 1, Y, Y + 1].forEach(function (y) { var d = Math.abs(seasonDate(md, startMonth, y) - sow); if (d < bd) { bd = d; best = y; } });
    return best;
  }
  function doy(date) { return Math.floor((date - Date.UTC(date.getUTCFullYear(), 0, 1)) / DAY) + 1; }
  function addDays(date, n) { return new Date(date.getTime() + n * DAY); }
  function daysBetween(a, b) { return Math.round((b - a) / DAY); }
  function iso(date) { return date.toISOString().slice(0, 10); }
  function parseIso(s) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return p ? new Date(Date.UTC(+p[1], +p[2] - 1, +p[3])) : null; }

  /* ---- climate ---- */
  function monthly(arr, day) { // linear between mid-month values, wraps the year
    var n = day;
    for (var i = 0; i < 12; i++) {
      var a = MID[i], b = i < 11 ? MID[i + 1] : MID[0] + 365;
      var dd = n < MID[0] ? n + 365 : n;
      if (dd >= a && dd < b) { var f = (dd - a) / (b - a); return arr[i] + f * (arr[(i + 1) % 12] - arr[i]); }
    }
    return arr[0];
  }
  function ra(latDeg, J) { // FAO-56 eq 21, MJ per m2 per day
    var phi = latDeg * Math.PI / 180, dr = 1 + 0.033 * Math.cos(2 * Math.PI * J / 365),
      de = 0.409 * Math.sin(2 * Math.PI * J / 365 - 1.39), ws = Math.acos(clamp(-Math.tan(phi) * Math.tan(de), -1, 1));
    return 24 * 60 / Math.PI * 0.0820 * dr * (ws * Math.sin(phi) * Math.sin(de) + Math.cos(phi) * Math.cos(de) * Math.sin(ws));
  }
  function et0(st, J) { // Hargreaves, FAO-56 eq 52, mm per day
    var tx = monthly(st.tmax, J), tn = monthly(st.tmin, J), tm = (tx + tn) / 2;
    return 0.0023 * (tm + 17.8) * Math.sqrt(Math.max(0, tx - tn)) * 0.408 * ra(st.lat, J);
  }
  var MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  // Effective rain, FAO Irrigation Water Management Training Manual 3 (Brouwer and Heibloem), chapter 3:
  // Pe = 0.8 P - 25 when P > 75 mm a month, Pe = 0.6 P - 10 when P < 75 mm a month, never below 0. Spread evenly over the month.
  function effRain(P) { return Math.max(0, P > 75 ? 0.8 * P - 25 : 0.6 * P - 10); }
  function rainDay(st, date) { var m = date.getUTCMonth(); return effRain(st.precip[m]) / MDAYS[m]; }
  function tmaxDay(st, J) { return monthly(st.tmax, J); }

  /* ---- crop coefficient curve, FAO-56 single Kc ---- */
  function kcAt(w, day) {
    var s = w.stages, k = w.kc, ini = k.ini == null ? 0.3 : k.ini;
    var a = s[0], b = a + s[1], c = b + s[2], d = c + s[3];
    if (day < a) return ini;
    if (day < b) return ini + (k.mid - ini) * (day - a) / s[1];
    if (day < c) return k.mid;
    if (day < d) return k.mid + (k.end - k.mid) * (day - c) / s[3];
    return k.end;
  }
  function seasonLength(w) { return w.stages.reduce(function (x, y) { return x + y; }, 0); }

  /* ---- daily soil water balance ----
     opts: { w: crop water block, st: station, sow: Date, taw: mm per m, irr: [days after sowing] }
     Each irrigation adds up to IRR_NET mm (about 75 mm) and never more than the root zone can hold.
     Root zone starts full at sowing (pre-sowing irrigation). With skipInit, the initial stage is held without stress
     (Tahir's ruling of 4 Dec 2026 for wheat, potato, maize and canola). */
  // Root depth grows in a straight line from 0.2 m at sowing to the maximum at the start of the mid-season stage
  // (FAO-56 chapter 8, root growth for annual crops). Soil below the roots is taken as moist from the pre-sowing irrigation.
  var ZR0 = 0.2;
  // Net water 1 irrigation puts into the root zone, mm (model assumption: a flood irrigation of about 3 inches).
  var IRR_NET = 75;
  function rootAt(w, t) { var full = w.stages[0] + w.stages[1]; return w.zr0 === false ? w.zr : clamp(ZR0 + (w.zr - ZR0) * t / full, ZR0, w.zr); }
  function balance(o) {
    var w = o.w, L = seasonLength(w), Dr = 0, irr = {}, days = [], TAW;
    (o.irr || []).forEach(function (d) { irr[Math.round(d)] = true; });
    for (var t = 0; t < L; t++) {
      var date = addDays(o.sow, t), J = doy(date), kc = kcAt(w, t), etc = kc * et0(o.st, J);
      TAW = o.taw * rootAt(w, t);
      var p = clamp(w.p + 0.04 * (5 - etc), 0.1, 0.8), RAW = p * TAW;
      if (irr[t]) Dr = Math.max(0, Dr - IRR_NET);
      var hold = w.skipInit && t < w.stages[0];
      if (hold) Dr = 0;
      var ks = Dr > RAW ? clamp((TAW - Dr) / (TAW - RAW), 0, 1) : 1;
      var eta = ks * etc;
      Dr = clamp(Dr - rainDay(o.st, date) + eta, 0, TAW);
      days.push({ t: t, date: date, etc: etc, eta: eta, ks: ks, dr: Dr, raw: RAW, taw: TAW, irr: !!irr[t] });
    }
    return days;
  }
  function stageLosses(w, days) {
    return w.ky.map(function (s) {
      var c = 0, a = 0;
      for (var t = s.from; t < s.to && t < days.length; t++) { c += days[t].etc; a += days[t].eta; }
      var ratio = c > 0 ? a / c : 1, loss = clamp(s.ky * (1 - ratio), 0, 1);
      return { label: s.label, from: s.from, to: s.to, ky: s.ky, deficit: 1 - ratio, loss: loss };
    });
  }
  // Wheat only: a Pakistani trial measured 12% to 20% loss when the crop is stressed at crown root initiation.
  // The FAO balance does not see this stage (the pre-sowing irrigation keeps the soil moist), so it is added as its own rule:
  // no irrigation between day w.cri.from and day w.cri.to after sowing.
  // The window moves with the crop: a late-sown crop germinates more slowly. Window = from 18 days after sowing (or 3 days
  // before the end of germination, if later) for 13 days; best day 3 days into it. Model assumption.
  function criWindow(w) {
    if (!w.cri) return null;
    var from = Math.max(w.cri.from, w.stages[0] - 3);
    return { from: from, to: from + (w.cri.to - w.cri.from), best: from + 3, loss: w.cri.loss, label: w.cri.label };
  }
  function criMissed(w, irrDays) {
    var c = criWindow(w);
    if (!c || !irrDays) return false;
    return !irrDays.some(function (t) { return t >= c.from && t <= c.to; });
  }
  function waterLoss(w, days, irrDays) {
    var r = waterLoss0(w, days);
    if (criMissed(w, irrDays)) {
      r.cri = true; r.lossLo = 1 - (1 - r.loss) * (1 - w.cri.loss[0] / 100); r.lossHi = 1 - (1 - r.loss) * (1 - w.cri.loss[1] / 100);
      r.stages = [{ label: w.cri.label, cri: true, lo: w.cri.loss[0] / 100, hi: w.cri.loss[1] / 100, loss: (w.cri.loss[0] + w.cri.loss[1]) / 200 }].concat(r.stages);
    } else { r.lossLo = r.lossHi = r.loss; }
    r.mid = (r.lossLo + r.lossHi) / 2;
    return r;
  }
  function waterLoss0(w, days) {
    if (w.seasonalKy) {
      var c = 0, a = 0; days.forEach(function (d) { c += d.etc; a += d.eta; });
      var l = clamp(w.seasonalKy * (1 - (c ? a / c : 1)), 0, 1);
      return { loss: l, stages: [{ label: 'whole season', loss: l, deficit: c ? 1 - a / c : 0 }] };
    }
    var st = stageLosses(w, days), f = 1;
    st.forEach(function (s) { f *= (1 - s.loss); });
    return { loss: 1 - f, stages: st };
  }
  // The schedule that the soil asks for: irrigate on the day the depletion passes the readily available water.
  function soilSchedule(o) {
    var w = o.w, L = seasonLength(w), Dr = 0, out = [], TAW, cri = criWindow(w);
    for (var t = 0; t < L - 10; t++) { // no irrigation in the last 10 days before harvest
      var date = addDays(o.sow, t), J = doy(date), etc = kcAt(w, t) * et0(o.st, J);
      TAW = o.taw * rootAt(w, t);
      var RAW = clamp(w.p + 0.04 * (5 - etc), 0.1, 0.8) * TAW;
      var criDue = cri && t === cri.best && !out.some(function (x) { return x >= cri.from; });
      if (w.skipInit && t < w.stages[0] && !(cri && t >= cri.from)) { if (criDue) out.push(t); Dr = 0; continue; }
      if (Dr >= RAW * 0.9 || criDue) { out.push(t); Dr = Math.max(0, Dr - IRR_NET); }
      Dr = clamp(Dr - rainDay(o.st, date) + etc, 0, TAW);
    }
    return out;
  }
  function evenSchedule(L, n) { var out = []; for (var i = 0; i < n; i++) out.push(Math.round((i + 0.5) * (L - 10) / n)); return out; }
  // Best timing for a fixed number of irrigations: greedy placement, then one pass of moving each date.
  function bestForCount(o, n) {
    var L = seasonLength(o.w), cand = [], chosen = [];
    var cw = criWindow(o.w), t0 = o.w.skipInit ? Math.min(o.w.stages[0], cw ? cw.from : o.w.stages[0]) : 1;
    for (var t = t0; t < L - 10; t += 2) cand.push(t);
    function near(list, c) { return list.some(function (x) { return Math.abs(x - c) < 7; }); } // irrigations at least 7 days apart
    function lossOf(list) { return waterLoss(o.w, balance(Object.assign({}, o, { irr: list })), list).mid; }
    for (var k = 0; k < n; k++) {
      var best = null, bl = 2;
      cand.forEach(function (c) { if (near(chosen, c)) return; var l = lossOf(chosen.concat([c])); if (l < bl - 1e-9) { bl = l; best = c; } });
      if (best == null) break; chosen.push(best);
    }
    for (var i = 0; i < chosen.length; i++) {
      var cur = lossOf(chosen);
      cand.forEach(function (c) { var others = chosen.filter(function (x, k) { return k !== i; }); if (near(others, c)) return; var tr = chosen.slice(); tr[i] = c; var l = lossOf(tr); if (l < cur - 1e-9) { cur = l; chosen = tr; } });
    }
    chosen.sort(function (a, b) { return a - b; });
    var soil = soilSchedule(o);
    if (soil.length === n && lossOf(soil) < lossOf(chosen)) return soil;
    return chosen;
  }

  /* ---- wheat stages from the VAN wheat plan calendar ----
     The VAN wheat plan gives stage dates for 3 sowing dates (20 Oct, 1 Nov, 20 Nov): end of germination, end of early growth,
     end of grand growth (start of boot and flowering) and maturity. Stage days for another sowing date are interpolated
     between the 3 anchors (extrapolated outside them). Flowering is taken as the first third of the grain formation stage
     and grain filling as the rest (model assumption). */
  function gddStages(w, st, sow) {
    if (!w.calendar) return w;
    var A = w.calendar, startMonth = 8, year = seasonYear(A[1].sow, startMonth, sow);
    var xs = A.map(function (a) { return seasonDate(a.sow, startMonth, year).getTime(); }), x = sow.getTime();
    function das(a, k) { var s0 = seasonDate(a.sow, startMonth, year); return daysBetween(s0, seasonDate(a[k], startMonth, year)); }
    function at(k) {
      var i = x <= xs[1] ? 0 : 1, f = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return Math.round(das(A[i], k) + f * (das(A[i + 1], k) - das(A[i], k)));
    }
    var gr = at('grand'), m = at('mature'), g = Math.max(5, at('germ')), e = clamp(at('early'), g + 10, gr - 20), fl = gr + Math.round((m - gr) / 3);
    var c = Object.assign({}, w);
    c.stages = [g, e - g, fl - e, m - fl].map(function (x) { return Math.max(1, x); });
    c.ky = [{ from: g, to: gr, ky: w.ky[0].ky, label: w.ky[0].label },
            { from: gr, to: fl, ky: w.ky[1].ky, label: w.ky[1].label },
            { from: fl, to: m, ky: w.ky[2].ky, label: w.ky[2].label }];
    if (w.kyByStage) { var b0 = 0; c.ky = c.stages.map(function (len, i) { var k = { from: b0, to: b0 + len, ky: w.kyByStage[i].ky, label: w.kyByStage[i].label }; b0 += len; return k; }); }
    return c;
  }
  // n irrigations spaced by the crop's net water demand (crop water use less rain), not by the calendar.
  function demandSchedule(o, n) {
    var w = o.w, L = seasonLength(w), net = [], tot = 0;
    for (var t = 0; t < L - 10; t++) { var d = addDays(o.sow, t), v = Math.max(0, kcAt(w, t) * et0(o.st, doy(d)) - rainDay(o.st, d)); tot += v; net.push(tot); }
    var out = [];
    for (var k = 1; k <= n; k++) { var target = tot * k / (n + 1); for (var i = 0; i < net.length; i++) if (net[i] >= target) { out.push(i); break; } }
    return out;
  }

  /* ---- response curves ---- */
  function curveAt(points, date, startMonth, year) {
    var xs = points.map(function (p) { return seasonDate(p[0], startMonth, year).getTime(); }), x = date.getTime();
    if (x <= xs[0]) return points[0][1];
    for (var i = 1; i < points.length; i++) if (x <= xs[i]) return points[i - 1][1] + (points[i][1] - points[i - 1][1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
    return points[points.length - 1][1];
  }
  function soilDates(M, inp) { // the soil-timed schedule as dates, for the default answer
    var C = M.crops[inp.crop]; if (!C.water || C.water.mode !== 'balance') return [];
    var W = gddStages(C.water, inp.station, inp.sow);
    return soilSchedule({ w: W, st: inp.station, sow: inp.sow, taw: inp.taw }).map(function (t) { return iso(addDays(inp.sow, t)); });
  }
  // Expected number of days above the limit: each day's maximum temperature varies around the normal with a
  // standard deviation of 3 degrees C (model assumption), so the count rises smoothly with later sowing.
  function phi(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2),
    p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  function heatDays(w, st, sow) {
    var h = w.heat, n = 0;
    for (var t = h.from; t < h.to; t++) { var d = addDays(sow, t), tx = tmaxDay(st, doy(d)); n += 1 - phi((h.tmax - tx) / (h.sd || 3)); }
    return { days: n };
  }

  // Irrigation dates to days after sowing: dates before sowing or after harvest, and repeated dates, are not counted.
  function irrDaysOf(list, sow, L) {
    var seen = {}, out = [];
    (list || []).forEach(function (s) { var d = parseIso(s); if (!d) return; var t = daysBetween(sow, d); if (t >= 0 && t < L && !seen[t]) { seen[t] = 1; out.push(t); } });
    return out.sort(function (a, b) { return a - b; });
  }
  // Season facts the page needs: harvest date and the last day an irrigation is counted.
  function seasonInfo(M, inp) {
    var C = M.crops[inp.crop];
    if (!C.water || !C.water.stages) return null;
    var W = gddStages(C.water, inp.station, inp.sow), L = seasonLength(W);
    return { length: L, harvest: iso(addDays(inp.sow, L)), lastIrr: iso(addDays(inp.sow, L - 1)) };
  }

  /* ---- the model run ----
     inp: { crop, station, sow (Date), taw, irr: [ISO dates], count, answers: {driverId: value}, weed, score: {leverIndex: 'bad'|'ok'|'best'}, potato: VAN_DATA.simulator.potato } */
  function run(M, inp) {
    var C = M.crops[inp.crop], startMonth = +C.sowMin.slice(0, 2), sow = inp.sow, year = seasonYear(C.sowDefault, startMonth, sow);
    var lines = [], water = null;
    function add(d, lo, hi, extra) {
      lo = clamp(lo, 0, 100); hi = clamp(Math.max(lo, hi), 0, 100);
      lines.push(Object.assign({ id: d.id, tier: d.tier, name: d.name, lo: lo / 100, hi: hi / 100, advice: d.advice, adviceOnly: !!d.adviceOnly }, extra || {}));
    }
    var A = inp.answers || {};
    C.drivers.forEach(function (d) {
      var v = A[d.id];
      switch (d.input) {
        case 'sowdate':
          if (d.adviceOnly || !d.curve) {
            var flag = false;
            if (d.window) { var a = seasonDate(d.window[0], startMonth, year), b = seasonDate(d.window[1], startMonth, year); flag = sow < a || sow > b; }
            add(d, 0, 0, { flag: flag, adviceOnly: true }); break;
          }
          add(d, curveAt(d.curve.lo, sow, startMonth, year), curveAt(d.curve.hi, sow, startMonth, year)); break;
        case 'number':
          var x = v == null || v === '' || isNaN(+v) ? d.num.def : clamp(+v, d.num.min, d.num.max);
          if (d.lodge) add(d, 0, x * d.lodge / 100);
          else if (d.gapRatio) add(d, x * d.gapRatio, x * d.gapRatio);
          else if (d.nZero) { var kg = d.nPlanKg ? x / 100 * d.nPlanKg : null, l = d.nZero * clamp(1 - (kg != null ? kg / d.nFullKg : x / 100), 0, 1); add(d, l, l); }
          else add(d, 0, 0, { flag: d.adviceBelow != null && x < d.adviceBelow, adviceOnly: true });
          break;
        case 'ece':
          if (v == null || v === '' || isNaN(+v)) { add(d, 0, 0, { unknown: true }); break; }
          var s = clamp(d.sal.slope * (clamp(+v, 0, 40) - d.sal.thr), 0, 100); add(d, s, s); break;
        case 'choice':
          var o = d.opts.filter(function (q) { return q.v === v; })[0] || d.opts[0], ex = { choice: o.v, flag: o.note === 'advice' };
          if (o.lossMaunds) { add(d, 0, 0, Object.assign(ex, { absLo: o.lossMaunds[0], absHi: o.lossMaunds[1] })); break; }
          if (o.loss === 'partial' || o.loss === 'full') {
            var wd = d.weeds.filter(function (q) { return q.v === inp.weed; })[0] || d.weeds[0];
            add(d, o.loss === 'full' ? wd.full : 0, wd.full, ex); break;
          }
          if (o.loss === 'springcurve') {
            var pd = inp.springDate || sow;
            add(d, curveAt(d.spring.lo, pd, 1, pd.getUTCFullYear()), curveAt(d.spring.hi, pd, 1, pd.getUTCFullYear()), ex); break;
          }
          if (d.byDate) { // the season follows the planting date
            var mo = sow.getUTCMonth() + 1, autumn = mo >= d.byDate.autumn[0] && mo <= d.byDate.autumn[1];
            if (autumn) add(d, 0, 0, { choice: 'autumn' });
            else {
              var sp = mo === 12 ? seasonDate(d.spring.lo[0][0], 1, sow.getUTCFullYear() + 1) : sow; // December counts as early spring
              add(d, curveAt(d.spring.lo, sp, 1, sp.getUTCFullYear()), curveAt(d.spring.hi, sp, 1, sp.getUTCFullYear()), { choice: 'spring' });
            }
            break;
          }
          add(d, o.loss[0], o.loss[1], ex); break;
        case 'irrigation':
        case 'count':
          var W = gddStages(C.water, inp.station, sow), wb = { w: W, st: inp.station, sow: sow, taw: inp.taw };
          var L = seasonLength(W), irrDays;
          if (d.input === 'count') irrDays = demandSchedule(wb, inp.count == null || isNaN(+inp.count) ? C.water.count.def : clamp(Math.round(+inp.count), C.water.count.min, C.water.count.max));
          else irrDays = irrDaysOf(inp.irr, sow, L);
          var days = balance(Object.assign({ irr: irrDays }, wb)), wl = waterLoss(W, days, irrDays);
          water = { w: W, days: days, stages: wl.stages, irr: irrDays, count: irrDays.length, lo: wl.lossLo, hi: wl.lossHi, cri: !!wl.cri };
          add(d, wl.lossLo * 100, wl.lossHi * 100, { stages: wl.stages, count: irrDays.length, cri: !!wl.cri }); break;
        case 'heat':
          var hd = heatDays(C.water, inp.station, sow), hm = hd.days * C.water.heat.maundsPerDay;
          add(d, 0, 0, { heatDays: hd.days, absLo: hm, absHi: hm }); break;
      }
    });
    if (C.scorecard && inp.potato) {
      inp.potato.levers.forEach(function (lv, i) {
        var sc = (inp.score || {})[i] || 'best', l = sc === 'bad' ? lv.w : sc === 'ok' ? lv.w / 2 : 0;
        lines.push({ id: 'lever' + i, tier: 'scorecard', name: lv.name, lo: l / 100, hi: l / 100, choice: sc, advice: lv.best });
      });
    }
    return total(C, lines, water);
  }

  function total(C, lines, water) {
    var groups = (C.groupCap || []).map(function (g) { return { ids: g.ids, hi: g.hi / 100 }; });
    lines.forEach(function (l) { l.absLo = l.absLo || 0; l.absHi = l.absHi || 0; });
    // key 'lo' gives the highest yield, key 'hi' the lowest yield; skipId leaves 1 practice out (as if put right)
    function yieldOf(key, skipId) {
      var f = 1, done = {}, abs = 0;
      groups.forEach(function (g) {
        var gl = lines.filter(function (l) { return g.ids.indexOf(l.id) >= 0 && l.id !== skipId; });
        var gf = 1; gl.forEach(function (l) { gf *= (1 - l[key]); done[l.id] = true; });
        if (key === 'hi' && gl.length > 1) gf = Math.max(gf, 1 - g.hi);
        f *= gf;
      });
      lines.forEach(function (l) { if (!done[l.id] && l.id !== skipId) f *= (1 - l[key]); if (l.id !== skipId) abs += key === 'lo' ? l.absLo : l.absHi; });
      return Math.max(0, C.ceiling * f - abs);
    }
    var yHi = yieldOf('lo'), yLo = yieldOf('hi'), mid = (yHi + yLo) / 2;
    lines.forEach(function (l) {
      l.mLo = l.lo * C.ceiling + l.absLo; l.mHi = l.hi * C.ceiling + l.absHi;
      var fixedHi = yieldOf('lo', l.id), fixedLo = yieldOf('hi', l.id);
      l.recover = Math.max(0, (fixedHi + fixedLo) / 2 - mid); // maunds back if this practice alone were put right
      l.recoverLo = Math.max(0, fixedHi - yHi); l.recoverHi = Math.max(0, fixedLo - yLo);
    });
    var ranked = lines.filter(function (l) { return l.recover > 0.05; }).sort(function (a, b) { return b.recover - a.recover; });
    return { ceiling: C.ceiling, unit: C.unit, lo: yLo, hi: yHi, mid: mid, lines: lines, ranked: ranked, water: water };
  }

  // "Count is not timing": the same number of irrigations, timed by the soil, against the farmer's dates.
  function countVersusTiming(M, inp) {
    var C = M.crops[inp.crop]; if (!C.water || C.water.mode !== 'balance') return null;
    var W = gddStages(C.water, inp.station, inp.sow), wb = { w: W, st: inp.station, sow: inp.sow, taw: inp.taw };
    var L = seasonLength(W);
    var mine = irrDaysOf(inp.irr, inp.sow, L);
    var n = mine.length, best = bestForCount(wb, n);
    var lm = waterLoss(W, balance(Object.assign({ irr: mine }, wb)), mine).mid, lb = waterLoss(W, balance(Object.assign({ irr: best }, wb)), best).mid;
    var soil = soilSchedule(wb);
    return { count: n, mineLoss: lm, bestLoss: lb, bestDays: best, bestDates: best.map(function (t) { return iso(addDays(inp.sow, t)); }),
      mineDays: mine, mineMaunds: lm * C.ceiling, bestMaunds: lb * C.ceiling, soilCount: soil.length, soilDates: soil.map(function (t) { return iso(addDays(inp.sow, t)); }) };
  }

  var E = { run: run, balance: balance, waterLoss: waterLoss, soilSchedule: soilSchedule, bestForCount: bestForCount, evenSchedule: evenSchedule,
    countVersusTiming: countVersusTiming, effRain: effRain, criWindow: criWindow, seasonInfo: seasonInfo, seasonYear: seasonYear, irrDaysOf: irrDaysOf, gddStages: gddStages, demandSchedule: demandSchedule, soilDates: soilDates, et0: et0, ra: ra, kcAt: kcAt, rootAt: rootAt, seasonLength: seasonLength, curveAt: curveAt, seasonDate: seasonDate,
    heatDays: heatDays, iso: iso, parseIso: parseIso, addDays: addDays, doy: doy, r1: r1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.VAN_SIM_ENGINE = E;
})(this);
