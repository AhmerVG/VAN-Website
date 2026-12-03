/* Landing page, rework of 2 and 3 Dec 2026. Loads after site.js and landing.js.
   1. Hero: the drawn field. Draws the rows and the wheat, and changes the slide (3 tabs).
   2. Section 02: adds the soil grains to the 2 drawings, and lights the headline as it is read.
   3. Section 03: fills the amber timeline over the 6 steps as the section is read.
   4. Verify: the batch check in the page. It asks the batch service only for the number the visitor types.
      The number printed on the card is an example and is never looked up. No figure is stored in the page.
   Test hook: ?slide=0, 1 or 2 opens the hero at that slide. */
(function () {
  'use strict';
  var S = window.VANSite; if (!S) return;
  var $ = S.$, $$ = S.$$, NS = 'http://www.w3.org/2000/svg';
  var param = function (k) { var m = new RegExp('[?&]' + k + '=([^&]+)').exec(window.location.search); return m ? decodeURIComponent(m[1]) : null; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function svg(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var f1 = function (n) { return n.toFixed(1); };

  /* ---------- 1. Hero, 3 Dec 2026: the drawn field (Tahir chose Concept B) ----------
     Draws the rows and the wheat, and changes the slide. The slide changes by itself every 7 seconds
     until the visitor chooses one. It waits while the hero is out of view. Calm mode: no automatic change.
     Test hook: ?slide=0, 1 or 2 opens that slide and stops the automatic change. */
  (function field() {
    var field = $('#field'); if (!field) return;
    // Rows that run away from the viewer to 1 point on the far edge of the field.
    var VX = 720, VY = 520, TOP = 562, BOT = 830;
    function rows(g, n, colours, opacity) {
      if (!g) return;
      var at = function (x, y) { return f1(VX + (x - VX) * (y - VY) / (BOT - VY)) + ' ' + y; };
      for (var i = 0; i < n; i++) {
        var a = -1700 + (i / n) * 4840, b = a + 4840 / n * 0.5;
        svg('path', { d: 'M' + at(a, TOP) + 'L' + at(b, TOP) + 'L' + f1(b) + ' ' + BOT + 'L' + f1(a) + ' ' + BOT + 'Z', fill: colours[i % colours.length], opacity: opacity }, g);
      }
    }
    rows($('#furrows'), 26, ['#7A583A', '#8C6947', '#7A583A', '#B9CBD1', '#7A583A', '#8C6947', '#6E4E33', '#8C6947', '#7A583A', '#8C6947', '#B9CBD1', '#7A583A', '#8C6947'], 0.85);
    rows($('#rowsG'), 34, ['#3F7F4E', '#5C9450'], 0.5);
    rows($('#rowsY'), 34, ['#B98A2E', '#D9B45A'], 0.5);
    // Wheat in the foreground: stems, leaves and ears. Ripe ears hang down.
    function blades(g, seed, cols, ear, droop) {
      if (!g) return;
      var r = rng(seed), n = window.innerWidth < 800 ? 90 : 170;
      for (var i = 0; i < n; i++) {
        var x = -40 + r() * 1520, h = 90 + r() * 190, lean = (r() - 0.5) * 70, base = 820, tx = x + lean, ty = base - h, c = cols[Math.floor(r() * cols.length)];
        svg('path', { d: 'M' + f1(x) + ' ' + base + 'Q' + f1(x + lean * 0.2) + ' ' + f1(base - h * 0.6) + ' ' + f1(tx) + ' ' + f1(ty), fill: 'none', stroke: c, 'stroke-width': f1(2.4 + r() * 2.4), 'stroke-linecap': 'round' }, g);
        if (r() < 0.55) {
          var ex = tx + (droop ? lean * 0.5 + (lean < 0 ? -14 : 14) : lean * 0.12), ey = ty + (droop ? 6 : -34);
          svg('path', { d: 'M' + f1(tx) + ' ' + f1(ty) + 'Q' + f1((tx + ex) / 2) + ' ' + f1(ty - (droop ? 22 : 18)) + ' ' + f1(ex) + ' ' + f1(ey), fill: 'none', stroke: ear, 'stroke-width': f1(7 + r() * 3), 'stroke-linecap': 'round' }, g);
        } else {
          svg('path', { d: 'M' + f1(x + lean * 0.3) + ' ' + f1(base - h * 0.5) + 'q' + f1(26 * (r() < 0.5 ? -1 : 1)) + ' -34 ' + f1(46 * (r() < 0.5 ? -1 : 1)) + ' -20', fill: 'none', stroke: c, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g);
        }
      }
    }
    blades($('#bladesG'), 77, ['#2F6B3E', '#3F7F4E', '#5C9450', '#77A85C'], '#8DB866', false);
    blades($('#bladesY'), 91, ['#B98A2E', '#C99A3B', '#D9B45A', '#A87A24'], '#E9CC7C', true);

    var tabs = $$('.tab', field), cur = 0, timer = 0, auto = !S.calm, inView = true;
    function show(n) {
      cur = n; field.setAttribute('data-slide', String(n));
      tabs.forEach(function (t, j) { t.classList.toggle('is-on', j === n); t.setAttribute('aria-pressed', j === n ? 'true' : 'false'); });
    }
    function next() { clearTimeout(timer); if (auto && inView) timer = setTimeout(function () { show((cur + 1) % tabs.length); next(); }, 7000); }
    function stop() { auto = false; clearTimeout(timer); field.classList.remove('is-auto'); }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { stop(); show(j); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
      inView = en[0].isIntersecting; field.classList.toggle('is-paused', !inView);
      if (inView) { if (auto) { show(cur); next(); } } else clearTimeout(timer);
    }, { threshold: 0.35 }).observe(field);
    var s0 = parseInt(param('slide') || '', 10);
    if (s0 >= 0 && s0 <= 2) { stop(); show(s0); } else { if (!auto) field.classList.remove('is-auto'); show(0); next(); }
  })();

  /* ---------- 2. Section 02: soil grains for the 2 drawings ---------- */
  $$('#pbCmp [data-grains]').forEach(function (g) {
    var r = rng(parseInt(g.getAttribute('data-grains'), 10) * 977 + 5), B = ['#B89A76', '#A88860', '#C9AE8A', '#96784F'];
    for (var i = 0; i < 150; i++) {
      var x = r() * 360, y = 132 + r() * 204, lime = r() < 0.125, rad = lime ? 2.4 + r() * 2 : 1.8 + r() * 2.8;
      svg('ellipse', { cx: f1(x), cy: f1(y), rx: f1(rad), ry: f1(rad * (0.6 + r() * 0.3)), fill: lime ? '#F4EEDF' : B[Math.floor(r() * 4)], opacity: lime ? 0.95 : f1(0.5 + r() * 0.4) }, g);
    }
  });

  /* The section 02 headline lights up word by word as it is read. Full motion only. */
  var lit = $('#problems .band__head .h-lg');
  if (lit && S.animate) {
    lit.removeAttribute('data-reveal'); lit.classList.add('h-lit');
    var words = S.splitWords(lit);
    gsap.fromTo(words, { opacity: 0.28 }, { opacity: 1, ease: 'none', stagger: 0.4, scrollTrigger: { trigger: lit, start: 'top 86%', end: 'top 36%', scrub: true } });
  }

  /* ---------- 3. Section 03: the amber timeline ---------- */
  (function method() {
    var track = $('#methodTrack'), steps = $$('.step', track || document);
    if (!track || !steps.length) return;
    steps.forEach(function (s) { var b = document.createElement('span'); b.className = 'step__beam'; b.setAttribute('aria-hidden', 'true'); b.appendChild(document.createElement('i')); s.insertBefore(b, s.firstChild); });
    var tick = false;
    function fill() {
      tick = false;
      var b = track.getBoundingClientRect(), vh = window.innerHeight, p = S.calm ? 1 : clamp((vh * 0.82 - b.top) / (b.height + vh * 0.3), 0, 1);
      steps.forEach(function (s, i) { var f = clamp(p * steps.length - i, 0, 1); s.style.setProperty('--f', f.toFixed(3)); s.classList.toggle('is-lit', f > 0.02); });
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(fill); } }, { passive: true });
    window.addEventListener('resize', fill);
    fill();
  })();

  /* ---------- 4. Verify: the batch check, in the page (3 Dec 2026) ----------
     Number in, lab report out, without leaving the page. It asks the same address as the Verify page
     (js/pages/verify.js) and uses that page's wording. The report shown is the approved report held by the
     batch service: this page stores no measured figure and never shows one of its own.
     The number printed on the card is only an example of the format: it is not clickable and is never looked up. */
  (function batchCheck() {
    var form = $('#batchForm'), out = $('#batchResult'), sec = $('#verify');
    if (!form || !out || !window.fetch) return;
    var input = $('#batchInput'), btn = $('.stamp__go', form), label = $('span', btn);
    var IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    var base = IS_LOCAL && !param('livebatch') ? 'http://localhost:3000/api/public' : 'https://van-control-tower.onrender.com/api/public';
    var norm = function (s) { return s.trim().toUpperCase().replace(/\s+/g, ''); };
    var busy = false;
    function fmtDate(iso) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
      var p = iso.split('-').map(Number);
      if (p[1] < 1 || p[1] > 12 || p[2] < 1 || p[2] > 31) return iso;
      return p[2] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] + ' ' + p[0];
    }
    function lookup(raw) {
      var batch = norm(raw), ctrl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
      return fetch(base + '/batch/' + encodeURIComponent(batch), { signal: ctrl ? ctrl.signal : undefined, headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (res.status === 404) return res.text().then(function (b) { return { ok: false, reason: b.trim() ? 'offline' : 'not-found' }; });
          if (res.status === 429) return { ok: false, reason: 'too-many' };
          if (!res.ok) return { ok: false, reason: 'offline' };
          return res.json().then(function (j) {
            var url = j && typeof j.report_url === 'string' ? j.report_url : '';
            if (!(IS_LOCAL ? /^https?:\/\//i : /^https:\/\//i).test(url)) return { ok: false, reason: 'offline' };
            return { ok: true, batch: String(j.batch != null ? j.batch : batch), approvedOn: typeof j.approved_on === 'string' ? j.approved_on : '', url: url };
          });
        })
        .catch(function () { return { ok: false, reason: 'offline' }; })
        .then(function (r) { clearTimeout(t); return r; });
    }
    function node(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function show(kind, parts) {
      out.innerHTML = '';
      var box = node('div', 'stamp__report stamp__report--' + kind);
      parts.forEach(function (p) { if (p) box.appendChild(p); });
      out.appendChild(box);
    }
    function render(r, asked) {
      if (r.ok) {
        var fr = node('iframe'); fr.src = r.url; fr.title = 'Lab report for batch ' + r.batch; fr.loading = 'lazy';
        var a = node('a', 'btn btn--small', 'Open the report'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        var pa = node('p'); pa.appendChild(a);
        // 3 Dec 2026 (Tahir): a neutral line. It is true whether the service's date is the test date or the approval date.
        show('found', [node('h3', '', r.approvedOn ? 'The lab report for batch ' + r.batch + ' is dated ' + fmtDate(r.approvedOn) + '.' : 'The lab report for batch ' + r.batch + ' is approved.'), fr, pa]);
      } else if (r.reason === 'not-found') {
        show('rust', [node('h3', '', 'This batch number is not in VAN\'s records, or its lab report is not approved yet.'), node('p', 'note', 'Check the batch number printed on the bag.')]);
      } else if (r.reason === 'too-many') {
        show('gold', [node('h3', '', 'Too many checks have been made. Please try again in 10 minutes.')]);
      } else {
        // 3 Dec 2026 (Tahir): when the service cannot be reached, the card offers WhatsApp, in the Verify page's own words.
        var v = node('a', 'btn btn--small', 'Send ' + asked + ' on WhatsApp'); v.target = '_blank'; v.rel = 'noopener';
        v.href = 'https://wa.me/923005003041?text=' + encodeURIComponent('Hello VAN. Please send me the lab report for batch number ' + asked);
        var pv = node('p'); pv.appendChild(v);
        show('gold', [node('h3', '', 'The lab report cannot be fetched at the moment.'),
          node('p', 'note', 'Send the number and someone will look it up in the plant\'s records and answer you today.'), pv]);
      }
    }
    function state() { btn.disabled = !norm(input.value) || busy; label.textContent = busy ? 'Checking…' : 'Get the lab report'; }
    function run() {
      var b = norm(input.value); if (!b || busy) return;
      busy = true; state(); show('wait', [node('p', 'note', 'Checking ' + b + '…')]);
      lookup(b).then(function (r) { busy = false; state(); render(r, b); });
    }
    input.addEventListener('input', state);
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    // 3 Dec 2026 (Tahir): the number printed on the card is only an example of the format. It is not clickable and is never looked up.
    state();
  })();
})();
