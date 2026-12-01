/* The potash loop at the top of the circular economy page, 30 Nov 2026.
   A plain JavaScript port of the published component (source/src/components/story/PotashLoop.tsx and useStepper.ts):
   the same 8 steps, the same drawing, the same controls. It plays through the steps once when it first comes into view
   (3.4 seconds a step), stops on the last, and any press of a control hands the reader the controls. In calm mode
   (reduced motion) it opens on the last step and never plays. The words of the steps are in the page itself. */
(function () {
  'use strict';
  var root = document.querySelector('.ce-story .gs');
  if (!root) return;
  var NAVY = '#171A16', GREEN = '#2D5A3C', GOLD = '#C88A2E', RUST = '#9C4E2A', SAND = '#FBF9F3', SAND2 = '#F0EEE5', SKY = '#E6EEE8', SOIL = '#7A5230', ASH = '#9C9486';
  var FONT = 'font-family: Public Sans, system-ui, sans-serif';
  var MS = 3400;
  // where the potassium mark sits, how full the soil bar is, and where a phone pans the drawing, step by step (PotashLoop.tsx)
  var STEPS = [
    { k: [170, 356], soil: 0.85, x: 170 }, { k: [382, 286], soil: 0.5, x: 380 }, { k: [540, 250], soil: 0.5, x: 540 }, { k: [672, 316], soil: 0.5, x: 670 },
    { k: [852, 262], soil: 0.5, x: 850 }, { k: [535, 98], soil: 0.5, x: 700 }, { k: [170, 352], soil: 0.8, x: 170 }, { k: [852, 262], soil: 0.8, x: 1080 }];
  var cells = [].slice.call(root.querySelectorAll('.gs-cell'));
  var chips = [].slice.call(root.querySelectorAll('.gs-y'));
  var heads = cells.map(function (c) { return c.querySelector('.gs-title').textContent; });
  var N = STEPS.length;
  var pan = root.querySelector('.sc-wrap'), rail = root.querySelector('.gs-years'), play = root.querySelector('.gs-play');

  function corn(i) {
    var s = '';
    for (var k = 0; k < 11; k++) {
      var x = 50 + k * 24;
      s += '<g class="pl-corn" data-k="' + k + '" style="animation-delay:' + ((k % 5) * 0.3) + 's">' +
        '<path class="pl-stub" d="M' + x + ' 330 v-10" stroke="' + SOIL + '" stroke-width="3"/>' +
        '<g class="pl-plant"><path d="M' + x + ' 330 V' + (262 - (k % 3) * 8) + '" stroke="' + GREEN + '" stroke-width="3"/>' +
        '<path d="M' + x + ' ' + (306 - (k % 3) * 4) + ' q-11 -7 -18 -2 M' + x + ' ' + (294 - (k % 3) * 5) + ' q11 -7 18 -2 M' + x + ' ' + (280 - (k % 3) * 6) + ' q-10 -6 -16 -1 M' + x + ' ' + (268 - (k % 3) * 7) + ' q9 -6 14 -1" stroke="' + GREEN + '" stroke-width="2.4" fill="none"/>' +
        '<ellipse cx="' + (x + 5) + '" cy="' + (286 - (k % 3) * 5) + '" rx="4" ry="10" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="1"/></g></g>';
    }
    return s;
  }
  var svg =
    '<rect x="0" y="20" width="1200" height="310" fill="' + SAND + '"/>' +
    '<rect x="0" y="330" width="1000" height="110" fill="' + SAND2 + '"/>' +
    '<rect x="1000" y="330" width="200" height="110" fill="' + SKY + '"/>' +
    '<line x1="0" y1="330" x2="1000" y2="330" stroke="' + NAVY + '" stroke-width="2" opacity=".5"/>' +
    '<path d="M1000 348 q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" stroke="' + NAVY + '" stroke-width="1.5" fill="none" opacity=".3"/>' +
    '<path d="M170 318 H380 L540 300 L672 318 H852" stroke="' + GOLD + '" stroke-width="3" stroke-dasharray="9 8" fill="none" opacity=".75"/>' +
    '<path class="pl-back" d="M852 226 C 760 30, 300 30, 170 238" stroke="' + GREEN + '" stroke-width="3" stroke-dasharray="9 8" fill="none" style="transition: opacity .8s"/>' +
    '<path class="pl-back" d="M178 226 l-8 14 l-4 -16" stroke="' + GREEN + '" stroke-width="3" fill="none"/>' +
    // 1 the field
    '<g class="pl-st" data-s="0">' + corn() +
    '<rect x="40" y="398" width="270" height="14" rx="7" fill="#fff" stroke="' + NAVY + '" stroke-width="1.5"/>' +
    '<rect class="pl-soil" x="42" y="400" height="10" rx="5" fill="' + GREEN + '" style="transition: width 1.2s ease"/>' +
    '<text x="40" y="388" font-size="14" font-weight="700" fill="' + NAVY + '" style="' + FONT + '">Potassium in the soil</text></g>' +
    // 2 harvest
    '<g class="pl-st" data-s="1"><path d="M338 300 h86 l-8 -26 h-70 Z" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="2"/>' +
    [350, 364, 378, 392, 406].map(function (x) { return '<path d="M' + x + ' 276 l6 -14" stroke="' + SOIL + '" stroke-width="2.5"/>'; }).join('') +
    '<rect x="334" y="300" width="94" height="12" fill="' + SAND2 + '" stroke="' + NAVY + '" stroke-width="2"/>' +
    '<circle cx="360" cy="318" r="9" fill="' + NAVY + '"/><circle cx="404" cy="318" r="9" fill="' + NAVY + '"/></g>' +
    // 3 the boiler
    '<g class="pl-st" data-s="2"><rect x="480" y="240" width="120" height="90" fill="' + SAND + '" stroke="' + NAVY + '" stroke-width="2.5"/>' +
    '<rect x="566" y="150" width="22" height="90" fill="' + SAND2 + '" stroke="' + NAVY + '" stroke-width="2.2"/>' +
    '<circle cx="530" cy="286" r="20" fill="' + RUST + '" opacity=".25" stroke="' + NAVY + '" stroke-width="2"/>' +
    '<path d="M522 296 q8 -24 8 -30 q6 12 10 18 q4 -6 2 -14 q10 12 4 26 Z" fill="' + RUST + '" class="pl-flame"/>' +
    '<g class="pl-smoke"><circle cx="577" cy="134" r="8" fill="' + ASH + '" opacity=".5"/><circle cx="590" cy="116" r="11" fill="' + ASH + '" opacity=".35"/><circle cx="606" cy="96" r="14" fill="' + ASH + '" opacity=".2"/></g></g>' +
    // 4 the ash
    '<g class="pl-st" data-s="3"><path d="M628 330 q44 -54 88 0 Z" fill="' + ASH + '" stroke="' + NAVY + '" stroke-width="2"/>' +
    [648, 664, 684, 700].map(function (x, k) { return '<circle cx="' + x + '" cy="' + (318 - (k % 2) * 8) + '" r="2.5" fill="' + SAND + '"/>'; }).join('') + '</g>' +
    // 5 VAN: tested, then recovered
    '<g class="pl-st" data-s="4"><rect x="770" y="230" width="170" height="100" fill="' + SAND + '" stroke="' + NAVY + '" stroke-width="2.5"/>' +
    '<path d="M764 230 L855 196 L946 230 Z" fill="' + NAVY + '" opacity=".85"/>' +
    '<path d="M790 330 v-40 h26 v40" fill="' + SKY + '" stroke="' + NAVY + '" stroke-width="2"/>' +
    '<path d="M836 270 h36 l-10 24 h-16 Z" fill="' + SAND2 + '" stroke="' + NAVY + '" stroke-width="2"/>' +
    '<path d="M854 294 v18" stroke="' + NAVY + '" stroke-width="2"/>' +
    '<rect x="842" y="312" width="24" height="14" rx="2" fill="' + GREEN + '" opacity=".7" stroke="' + NAVY + '" stroke-width="1.5"/>' +
    '<path d="M896 284 h14 M900 262 h6 v10 l8 12 a3 3 0 0 1 -3 4 h-16 a3 3 0 0 1 -3 -4 l8 -12 z" fill="' + SKY + '" stroke="' + NAVY + '" stroke-width="1.6"/>' +
    '<text x="855" y="222" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" style="' + FONT + '">VAN</text>' +
    '<text x="855" y="352" text-anchor="middle" font-size="13" font-weight="700" fill="' + NAVY + '" opacity=".8" style="' + FONT + '">10 t ash → 1 t potash</text></g>' +
    // 6 into fertiliser
    '<g class="pl-st" data-s="5"><path d="M510 60 h50 l4 6 v42 l-4 6 h-50 l-4 -6 v-42 Z" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="2"/>' +
    '<text x="535" y="92" text-anchor="middle" font-size="15" font-weight="800" fill="' + NAVY + '" style="' + FONT + '">K</text></g>' +
    // 8 Pakistan: the import ship each recovered tonne replaces
    '<g class="pl-st pl-ship" data-s="7" style="transition: opacity .8s">' +
    '<path class="pl-hull" d="M1030 368 h130 l-16 22 h-100 Z" fill="' + NAVY + '" style="transition: opacity 1s"/>' +
    '<rect class="pl-box" x="1062" y="344" width="56" height="24" fill="' + RUST + '" stroke="' + NAVY + '" stroke-width="1.5" style="transition: opacity 1s"/>' +
    '<text x="1100" y="420" text-anchor="middle" font-size="13" font-weight="700" fill="' + NAVY + '" style="' + FONT + '">imported potash</text>' +
    '<path class="pl-cross" d="M1050 336 L1150 396 M1150 336 L1050 396" stroke="' + GREEN + '" stroke-width="4" opacity=".8"/></g>' +
    // the potassium itself, moving round the loop
    '<g class="pl-k" style="transition: transform 1.3s cubic-bezier(.5,0,.3,1)"><circle r="15" fill="' + GREEN + '" stroke="#fff" stroke-width="3"/>' +
    '<text y="5.5" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" style="' + FONT + '">K</text></g>';
  var box = root.querySelector('.gs-svg');
  box.innerHTML = svg;
  var el = function (s) { return box.querySelectorAll(s); };
  var PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 5 L19 12 L7 19 Z" fill="currentColor"></path></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor"></rect><rect x="14" y="5" width="4" height="14" fill="currentColor"></rect></svg>';

  var calm = document.documentElement.classList.contains('calm');
  var i = N - 1, playing = false, started = false, timer = null, lastX = null;

  function render() {
    var st = STEPS[i];
    box.setAttribute('aria-label', 'The potash loop: from the field, through the harvest, a boiler and its ash, to VAN\'s recovery and back to the field. Now showing: ' + heads[i] + '.');
    [].forEach.call(el('.pl-back'), function (p) { p.setAttribute('opacity', i >= 5 ? 0.85 : 0.25); });
    [].forEach.call(el('.pl-st'), function (g) {
      var k = +g.getAttribute('data-s');
      g.classList.toggle('on', i === k); g.classList.toggle('past', i > k);
    });
    var cut = i >= 1 && i < 6;
    [].forEach.call(el('.pl-corn'), function (g) { g.classList.toggle('gs-crop', !cut); g.classList.toggle('cut', cut); });
    el('.pl-soil')[0].setAttribute('width', 266 * st.soil);
    var ship = el('.pl-ship')[0];
    ship.style.opacity = i === 7 ? 1 : 0.55;
    el('.pl-hull')[0].setAttribute('opacity', i === 7 ? 0.35 : 0.85);
    el('.pl-box')[0].setAttribute('opacity', i === 7 ? 0.3 : 0.8);
    el('.pl-cross')[0].style.display = i === 7 ? '' : 'none';
    el('.pl-k')[0].style.transform = 'translate(' + st.k[0] + 'px, ' + st.k[1] + 'px)';
    cells.forEach(function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-hidden', k !== i ? 'true' : 'false'); });
    chips.forEach(function (b, k) { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    root.querySelector('.gs-card').setAttribute('aria-live', playing ? 'off' : 'polite');
    play.setAttribute('aria-label', playing ? 'Pause' : 'Play the loop');
    play.innerHTML = playing ? PAUSE : PLAY;
    // keep the current chip in view, and pan the drawing to the step on a phone
    var b = chips[i];
    if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    if (lastX !== st.x && pan.scrollWidth > pan.clientWidth + 4) pan.scrollTo({ left: Math.max(0, st.x / 1200 * pan.scrollWidth - pan.clientWidth / 2), behavior: 'smooth' });
    lastX = st.x;
  }
  function schedule() {
    clearTimeout(timer);
    if (!playing) return;
    timer = setTimeout(function () {
      if (i >= N - 1) playing = false; else i++;
      render(); schedule();
    }, MS);
  }
  function setI(k) { playing = false; clearTimeout(timer); i = Math.max(0, Math.min(N - 1, k)); render(); }
  chips.forEach(function (b, k) { b.addEventListener('click', function () { started = true; setI(k); }); });
  play.addEventListener('click', function () {
    started = true;
    if (playing) { playing = false; clearTimeout(timer); render(); return; }
    if (i >= N - 1) i = 0;
    playing = true; render(); schedule();
  });
  render();
  // plays once when it first comes into view (35% of it showing)
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !started) { started = true; io.disconnect(); i = 0; playing = true; render(); schedule(); }
      });
    }, { threshold: 0.35 });
    io.observe(root);
  }
})();
