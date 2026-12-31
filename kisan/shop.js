/* دکان کی بات: the dealer's shop. He writes his shop's name on the board, lifts the shutter, and moves sideways through the 5 parts and the shelf.
   Everything he writes stays in his own phone (the same memory as baat.js); a message leaves only when he presses send in WhatsApp.
   The shutter's position is 1 number p (0 closed, 1 open) in the CSS variable --p: the light, the photo and the dawn follow it. */
(function () {
  'use strict';
  var V = window.VANS; if (!V) { if (window.VANX) window.VANX(); return }
  window.VANOK = 1;
  /* the page gave up waiting on a slow line and showed the plain page: he is already reading, so he starts inside */
  var late = !document.documentElement.classList.contains('c-js'), tr0 = document.getElementById('c-track'), at0 = late && tr0.clientWidth ? Math.round(Math.abs(tr0.scrollLeft) / tr0.clientWidth) : 0;
  if (late) document.documentElement.classList.add('c-js', 'c-in');
  var D = document, R = D.documentElement, $ = function (i) { return D.getElementById(i) }, all = V.all, one = function (s, r) { return (r || D).querySelector(s) }, keep = V.keep;
  var stage = $('c-stage'), front = $('c-front'), walk = $('c-walk'), say = JSON.parse($('say').textContent), m = V.load(), VAN = '923005003041';
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var shopName = function () { return m.shop || say.door }, state = function (s) { if (s) stage.dataset.state = s; return stage.dataset.state };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k] || '____' }) };
  var wa = function (n, t) { window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(t), '_blank', 'noopener') };
  var again = function (e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c) };

  /* ---- sound and touch: steel ticks and a low roll while the shutter moves, 1 thud when it stops. He can turn it off in the menu. ---- */
  var ac, noise, rumG, soundOn = !m.quiet;
  function audio() {
    if (ac || !soundOn) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      noise = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate);
      var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var rum = ac.createBufferSource(), lp = ac.createBiquadFilter(); rum.buffer = noise; rum.loop = true; lp.type = 'lowpass'; lp.frequency.value = 380;
      rumG = ac.createGain(); rumG.gain.value = 0; rum.connect(lp); lp.connect(rumG); rumG.connect(ac.destination); rum.start();
    } catch (e) { ac = null }
  }
  function rumble(x) { if (rumG && ac) try { rumG.gain.setTargetAtTime(soundOn ? Math.min(.55, x) : 0, ac.currentTime, .04) } catch (e) {} }
  function hit(freq, len, vol, q) {
    if (!ac || !soundOn) return;
    try {
      if (ac.state === 'suspended') ac.resume();
      var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
      s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 3;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + len);
    } catch (e) {}
  }
  var buzz = function (ms) { try { if (soundOn && navigator.vibrate) navigator.vibrate(ms) } catch (e) {} };
  var tick = function () { hit(1700 + Math.random() * 900, .035, .16, 5); buzz(4) };
  var thud = function () { hit(140, .22, .9, 1.2); hit(2300, .06, .2, 4); buzz(28) };

  /* ---- the name on the board: chalk while he types, paint when he confirms ---- */
  var nm = $('c-nm'), chalk = nm.firstElementChild, paint = nm.lastElementChild, inp = $('c-shopname'), slate = $('c-slate'), clean = function (s) { return s.replace(/\s+/g, ' ').trim() };
  function fit() {
    if (!nm.offsetParent) return;
    nm.style.fontSize = ''; var max = parseFloat(getComputedStyle(nm).fontSize), box = nm.parentNode.clientWidth - 8, w = chalk.scrollWidth;
    if (w > box) nm.style.fontSize = Math.max(16, Math.floor(max * box / w)) + 'px';
  }
  function sketch(t) { chalk.textContent = paint.textContent = t || say.ghost; nm.classList.toggle('c-ghost', !t); fit() }
  function paintName(fast) {
    nm.classList.remove('c-ghost');
    if (fast || calm) { nm.classList.add('c-painted'); return }
    nm.parentNode.classList.add('c-brushing'); hit(900, .9, .05, .7);
    requestAnimationFrame(function () { nm.classList.add('c-painted') });
    setTimeout(function () { nm.parentNode.classList.remove('c-brushing') }, 1050);
  }
  function ready(fast) {
    state('ready'); $('c-rename').hidden = false;
    if (!fast) setTimeout(function () { hit(2600, .05, .3, 6); buzz(10) }, 250);
    if (!calm) {                                           // the shutter lifts a little by itself once, so he sees that it moves
      setTimeout(function () { if (idle()) { target = .07; run() } }, fast ? 900 : 700);
      setTimeout(function () { if (state() === 'ready' && !drag && target === .07) { target = 0; run() } }, fast ? 1250 : 1050);
    }
  }
  inp.addEventListener('input', function () { sketch(clean(inp.value)); hit(5200, .04, .05, 2) });
  slate.addEventListener('submit', function (e) {
    e.preventDefault(); audio(); var v = clean(inp.value);
    if (!v) { again(slate, 'c-no'); inp.focus(); return }
    keep('shop', v); keep('lifted', 1); m = V.load(); inp.blur(); V.sign(); sketch(v); paintName();
    setTimeout(function () { slate.classList.add('c-fall') }, 500);
    setTimeout(function () { slate.hidden = true; ready() }, 1250);
  });
  $('c-later').addEventListener('click', function () { audio(); keep('lifted', 1); m = V.load(); sketch(m.shop); slate.classList.add('c-fall'); paintName(); setTimeout(function () { slate.hidden = true; ready() }, 800) });
  function rename() {
    outside(); setP(0); nm.classList.remove('c-painted'); slate.hidden = false; slate.classList.remove('c-fall'); state('name');
    $('c-rename').hidden = true; inp.value = m.shop; sketch(m.shop); setTimeout(function () { inp.focus() }, 50);
  }
  $('c-rename').addEventListener('click', rename);
  addEventListener('resize', fit); if (D.fonts && D.fonts.ready) D.fonts.ready.then(fit);

  /* ---- the shutter: it follows the finger, has weight, and settles with a spring ---- */
  var door = $('c-door'), shut = $('c-shut'), p = 0, v = 0, target = null, drag = null, raf = 0, lastSlat = 0, lastT = 0;
  function setP(x) {
    p = x; front.style.setProperty('--p', Math.max(0, Math.min(1.03, p)).toFixed(4));
    var s = Math.floor(p * door.clientHeight / 24); if (s !== lastSlat) { lastSlat = s; tick() }
  }
  function loop(t) {
    var dt = Math.min(.034, (t - lastT) / 1000 || .016); lastT = t;
    if (drag) { var np = p + (drag.want - p) * Math.min(1, dt * 16); v = (np - p) / dt; setP(np) }      // heavy: it trails the finger a little
    else if (target !== null) {
      v += (150 * (target - p) - 15 * v) * dt; var q = p + v * dt;
      if (q < 0) { q = 0; if (v < -.25) thud(); v = -v * .28 }
      setP(q);
      if (Math.abs(target - p) < .002 && Math.abs(v) < .02) { setP(target); var done = target; target = null; v = 0; if (done === 1) opened() }
    }
    raf = (drag || target !== null) ? requestAnimationFrame(loop) : 0; rumble(raf ? Math.abs(v) * .4 : 0);
  }
  function idle() { return state() === 'ready' && !drag && target === null && p < .01 }
  function run() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop) } }
  function lift() { if (state() !== 'ready') return; audio(); if (calm) { setP(1); opened(); return } target = 1; v = Math.max(v, .9); run() }
  door.addEventListener('pointerdown', function (e) {
    if (state() !== 'ready') return;
    audio(); drag = { y: e.clientY, p0: p, want: p, moved: 0 }; target = null; try { door.setPointerCapture(e.pointerId) } catch (x) {} run();
  });
  door.addEventListener('pointermove', function (e) {
    if (!drag) return; var dy = drag.y - e.clientY; drag.moved = Math.max(drag.moved, Math.abs(dy));
    var w = drag.p0 + dy / door.clientHeight; drag.want = w > 1 ? 1 + (w - 1) * .15 : w < 0 ? w * .15 : w;     // rubber at both ends
  });
  function drop() {
    if (!drag) return; var tap = drag.moved < 6; drag = null;
    if (calm && tap) { setP(1); opened(); return }
    target = (tap || v > .7 || (p > .4 && v > -.7)) ? 1 : 0; if (tap) v = .9; run();
  }
  door.addEventListener('pointerup', drop); door.addEventListener('pointercancel', drop);
  $('c-rail').addEventListener('click', function (e) { if (e.detail === 0) lift() });     // a screen reader sends only a click
  $('c-rail').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); lift() } });
  var wheelT;
  front.addEventListener('wheel', function (e) {            // on a laptop the wheel lifts it too
    if (state() !== 'ready') return; e.preventDefault(); target = null;
    setP(Math.max(0, Math.min(1, p + e.deltaY / 700))); clearTimeout(wheelT);
    wheelT = setTimeout(function () { target = p > .4 ? 1 : 0; v = 0; run() }, 160);
  }, { passive: false });

  /* ---- open: the clunk, the greeting, then the camera walks in under the board ---- */
  var motes = $('c-motes'); for (var i = 0; i < 14; i++) { var mo = D.createElement('i'); mo.style.cssText = 'left:' + (10 + Math.random() * 80) + '%;top:' + (30 + Math.random() * 60) + '%;animation-delay:' + (Math.random() * 7).toFixed(1) + 's'; motes.appendChild(mo) }
  function opened() {
    if (state() !== 'ready') return;
    state('open'); thud(); shut.classList.add('c-clunk'); keep('lifted', 1); try { sessionStorage.setItem('van-lift', '1') } catch (e) {}
    setTimeout(enter, calm ? 300 : 1300);
  }
  function enter() {
    place(); void walk.offsetWidth; front.classList.add('c-zoom'); walk.classList.add('c-inside'); state('walk');
    setTimeout(function () { R.classList.remove('c-out'); R.classList.add('c-in'); arrive(cur < 0 ? 0 : cur, true) }, calm ? 0 : 1100);
  }
  function outside() {
    menu(false); R.classList.remove('c-in'); R.classList.add('c-out'); walk.classList.remove('c-inside'); shut.classList.remove('c-clunk'); void front.offsetWidth; front.classList.remove('c-zoom'); fit();
  }
  function replay() { outside(); setP(0); sketch(m.shop); paintName(true); slate.hidden = true; ready(true) }

  /* ---- inside: the backdrop slides as he moves between the parts ---- */
  var track = $('c-track'), bg = $('c-bg'), stops = all('.c-stop', track), ids = stops.map(function (s) { return s.id }), tabs = all('[data-go]'), cur = -1, toast = $('c-toast'), hinted = 0, allSeen = false, toastT;
  var inside = function () { return R.classList.contains('c-in') };
  stage.appendChild(toast);                                // above the card too
  function tell(t, dot, ms) { toast.innerHTML = (dot ? '<b></b>' : '') + '<span></span>'; toast.lastChild.textContent = t; toast.classList.add('c-show'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('c-show') }, ms) }
  function place() {
    if (inside()) rest();
    var max = track.scrollWidth - track.clientWidth, prog = max > 0 ? Math.abs(track.scrollLeft) / max : 0, n = stops.length - 1;
    bg.style.transform = 'translate3d(' + (prog * Math.max(0, bg.offsetWidth - innerWidth)).toFixed(1) + 'px,0,0)';
    stops.forEach(function (s, k) { s.firstElementChild.style.translate = ((k - prog * n) * -70).toFixed(1) + 'px 0' });
    if (prog > .1 && hinted === 1) { hinted = 2; toast.classList.remove('c-show') }
    var i = Math.round(prog * n); if (i !== cur && inside()) arrive(i);
  }
  function arrive(i, first) {
    cur = i; var id = ids[i]; m = V.load(); walk.dataset.at = id;
    stops.forEach(function (s, k) { s.classList.toggle('c-on', k === i) });
    tabs.forEach(function (t) { t.setAttribute('aria-current', String(t.dataset.go === id)) });
    $('c-pv').disabled = i === 0; $('c-nxs').disabled = i === stops.length - 1; tick();
    quietHash = first && !location.hash; rest();
    if (id === 'counter' && !asked) ask();
    if (id === 'table') showCase();
    if (!hinted && first) { hinted = 1; tell(innerWidth >= 760 ? say.arrows : say.swipe, 1, 5000); if (!calm && innerWidth < 760) setTimeout(function () { if (cur === 0 && hinted === 1) again(track, 'c-nudge') }, 1500) }
  }
  /* a part counts as seen only when he has stopped at it, not when the page slides past it */
  var restT, quietHash = false;
  function rest() { clearTimeout(restT); restT = setTimeout(settle, 260) }
  function settle() {
    if (!inside() || cur < 0) return; var id = ids[cur]; keep('went', id); seen();
    try { if (location.hash.slice(1) !== id && !(quietHash && cur === 0)) history.replaceState(history.state, '', '#' + id) } catch (e) {}
    var five = ids.slice(0, 5); var told = 1; try { told = sessionStorage.getItem('van-all') } catch (e) {}
    if (!allSeen && !told && five.every(function (k) { return m.went.indexOf(k) >= 0 })) { allSeen = true; try { sessionStorage.setItem('van-all', '1') } catch (e) {} setTimeout(function () { tell(say.allseen, 0, 2400); thud() }, 900) }
  }
  function seen() { m = V.load(); tabs.forEach(function (t) { t.classList.toggle('c-seen', m.went.indexOf(t.dataset.go) >= 0) }) }
  function go(i, jump) { i = Math.max(0, Math.min(stops.length - 1, i)); stops[i].scrollIntoView({ behavior: calm || jump ? 'auto' : 'smooth', inline: 'start', block: 'nearest' }) }
  var ALIAS = { join: 'back', khad: 'shelf', talks: 'shelf', sift: 'shelf', results: 'shelf' };
  function byHash(jump) {
    var h = location.hash.slice(1), id = ALIAS[h] || h, i = ids.indexOf(id); if (i < 0) return false;
    if (!inside()) return false; go(i, jump); if (h === 'join') { openBack(); showReg() }
    if (h === 'khad' || h === 'talks') { var t = $(h); if (t) setTimeout(function () { reveal(t) }, 60) }
    return true;
  }
  track.addEventListener('scroll', place, { passive: true }); addEventListener('resize', place);
  D.addEventListener('click', function (e) {
    var a = e.target.closest('[data-go]'); if (a) { e.preventDefault(); menu(false); go(ids.indexOf(a.dataset.go)); return }
    var l = e.target.closest('a[href^="#"]'); if (l && l.closest('.c-stage') && !l.dataset.sheet) { var h = l.getAttribute('href').slice(1), i = ids.indexOf(ALIAS[h] || h); if (i >= 0) { e.preventDefault(); go(i) } }
  });
  $('c-pv').addEventListener('click', function () { go(cur - 1) }); $('c-nxs').addEventListener('click', function () { go(cur + 1) });
  track.addEventListener('keydown', function (e) { if (e.target !== track) return; if (e.key === 'ArrowLeft') { go(cur + 1); e.preventDefault() } if (e.key === 'ArrowRight') { go(cur - 1); e.preventDefault() } });
  addEventListener('hashchange', function () { byHash() });
  function reveal(el) { var s = el.closest('.c-sheet,.c-lib'); if (s) s.scrollTo({ top: Math.max(0, el.offsetTop - 12), behavior: calm ? 'auto' : 'smooth' }) }

  /* the small menu on the name bar */
  var pop = $('c-pop'), menub = $('c-menub');
  function menu(on) { pop.hidden = !on; menub.setAttribute('aria-expanded', String(on)) }
  menub.addEventListener('click', function (e) { e.stopPropagation(); menu(pop.hidden) });
  D.addEventListener('click', function (e) { if (!pop.hidden && !e.target.closest('#c-pop button[data-snd]')) menu(false) });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); if (!$('c-veil').hidden) shutCard() } });
  var sndb = one('[data-snd]', pop), sndPaint = function () { sndb.lastElementChild.textContent = soundOn ? say.on : say.off; sndb.setAttribute('aria-pressed', String(soundOn)) };
  sndb.addEventListener('click', function () { soundOn = !soundOn; keep('quiet', soundOn ? 0 : 1); sndPaint(); if (soundOn) { audio(); tick() } else rumble(0) }); sndPaint();
  one('[data-again]', pop).addEventListener('click', function () { audio(); replay() });
  one('[data-rename]', pop).addEventListener('click', rename);

  /* ---- 1. counter: a farmer speaks, the dealer thinks, then sees the answer. Grouped by what the farmer says. ---- */
  var QA = say.qa, grp = 0, qi = 0, asked = false, typing = 0, fq = $('c-fq'), fb = $('c-fb'), db = $('c-db'), acts = $('c-acts'), rev = $('c-rev'), qbox = $('c-qchips');
  var list = function () { return QA.filter(function (x) { return !grp || x.g === grp }) };
  say.groups.forEach(function (t, k) {
    var b = D.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(k === 0));
    b.addEventListener('click', function () { grp = k; qi = 0; all('button', qbox).forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)) }); ask() }); qbox.appendChild(b);
  });
  function ask() {
    asked = true; var L = list(), q = L[qi % L.length]; clearTimeout(typing);
    $('c-fn').textContent = say.prodl + ': ' + q.n; db.hidden = acts.hidden = true; rev.hidden = false; rev.disabled = true; again(fb, 'c-pop'); fq.className = 'c-dots'; fq.textContent = '';
    typing = setTimeout(function () {
      fq.className = ''; fq.textContent = ''; q.q.split(' ').forEach(function (w, k) { if (k) fq.appendChild(D.createTextNode(' ')); var s = D.createElement('span'); s.textContent = w; fq.appendChild(s) });
      var sp = fq.children, k = 0; (function next() { if (k < sp.length) { sp[k++].className = 'c-s'; typing = setTimeout(next, calm ? 0 : 85) } else rev.disabled = false })();
    }, calm ? 0 : 650);
  }
  var nowQ = function () { var L = list(); return L[qi % L.length] };
  rev.addEventListener('click', function () {
    var q = nowQ(); $('c-fa').textContent = q.a; $('c-fw').textContent = q.w; $('c-fl').href = 'khad/' + q.id + '.html'; rev.hidden = true; db.hidden = acts.hidden = false;
    again(db, 'c-pop'); tick(); toast.classList.remove('c-show'); setTimeout(function () { var s = acts.closest('.c-sheet'); s.scrollTo({ top: s.scrollHeight, behavior: calm ? 'auto' : 'smooth' }) }, 60);
  });
  $('c-nx').addEventListener('click', function () { qi++; ask(); fb.closest('.c-sheet').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) });

  /* the مشورہ کارڈ: the answer as a picture with his shop's name, made in his own phone. WhatsApp gets the picture where the phone allows it, the words where it does not. */
  var veil = $('c-veil'), cardBlob = null, cardText = '', save = $('c-csave');
  var quote = function (t) { return '"' + t + '"' };
  /* the width of each word is measured once and scaled; the picture is then drawn once. Measuring and drawing at many sizes took 6 seconds the first time. */
  var CF = "Nast,'Noto Nastaliq Urdu',serif", mctx = null, widths = {};
  function wid(word, bold) { var k = (bold ? 'b' : 'n') + word; if (!(k in widths)) { mctx = mctx || D.createElement('canvas').getContext('2d'); var f = (bold ? '700 ' : '400 ') + '50px ' + CF; if (mctx.font !== f) mctx.font = f; widths[k] = mctx.measureText(word).width / 50 } return widths[k] }
  function wrap(text, size, bold, maxW) { var out = [], line = '', lw = 0, sp = wid(' ', bold) * size; text.split(' ').forEach(function (w) { var x = wid(w, bold) * size; if (line && lw + sp + x > maxW) { out.push(line); line = w; lw = x } else { line = line ? line + ' ' + w : w; lw += (lw ? sp : 0) + x } }); if (line) out.push(line); return out }
  function layout(q, s, mw) {
    var y = 316 + 70 * s, L = [], put = function (t, size, color, bold) { L.push([t, y, Math.round(size), color, bold]) };
    var block = function (label, text, size, color, bold) { put(label, 34 * s, '#4a6070'); y += 124 * s; wrap(text, size * s, bold, mw).forEach(function (l) { put(l, size * s, color, bold); y += size * s * 2 }); y += 26 * s };
    put(say.prodl + ': ' + q.n, 40 * s, '#0d5994', true); y += 88 * s; block(say.cq, quote(q.q), 50, '#13293a'); block(say.ca, q.a, 54, '#0d5994', true);
    y -= 40 * s; wrap(q.w, 44 * s, false, mw).forEach(function (l) { put(l, 44 * s, '#13293a'); y += 88 * s });
    return { lines: L, over: y > 1350 - 150 };
  }
  function drawCard(q) {
    var W = 1080, H = 1350, mw = W - 180, s = 1.36, l; do { s -= .06; l = layout(q, s, mw) } while (l.over && s > .55);
    var c = D.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.direction = 'rtl'; x.textBaseline = 'middle';
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); x.fillStyle = '#0d5994'; x.fillRect(0, 0, W, 300); x.fillStyle = '#f2c230'; x.fillRect(0, 300, W, 16);
    var name = shopName(), z = Math.max(44, Math.min(130, Math.floor((W - 120) / wid(name, true)))); x.textAlign = 'center'; x.font = '700 ' + z + 'px ' + CF;
    x.fillStyle = '#062f52'; x.fillText(name, W / 2 + 5, 158, W - 120); x.fillStyle = '#ffe27a'; x.fillText(name, W / 2, 152, W - 120); x.textAlign = 'right';
    l.lines.forEach(function (a) { x.font = (a[4] ? '700 ' : '400 ') + a[2] + 'px ' + CF; x.fillStyle = a[3]; x.fillText(a[0], W - 90, a[1], mw) });
    x.fillStyle = '#f2c230'; x.fillRect(90, H - 122, mw, 6); x.font = '400 34px ' + CF; x.fillStyle = '#4a6070'; x.textAlign = 'center'; x.fillText(say.cfoot, W / 2, H - 66);
    return c;
  }
  /* the green button waits until the picture is ready, so the picture is what goes. If it cannot be made, the button opens and the words go. */
  var cwa = $('c-cwa'), cwaT = cwa.lastElementChild.textContent, job = 0;
  function cardReady(on) { cwa.disabled = !on; cwa.lastElementChild.textContent = on ? cwaT : say.making || cwaT }
  function makeCard(q) {
    var me = ++job; cardBlob = null; save.hidden = true; cardReady(false); setTimeout(function () { if (me === job) cardReady(true) }, 12000);
    var go1 = function () { setTimeout(function () { if (me !== job) return; try { drawCard(q).toBlob(function (b) { if (me !== job) return; cardBlob = b; if (b) { if (save.dataset.u) URL.revokeObjectURL(save.dataset.u); save.dataset.u = save.href = URL.createObjectURL(b); save.hidden = false } cardReady(true) }, 'image/png') } catch (e) { cardReady(true) } }, 60) };
    if (D.fonts && D.fonts.load) D.fonts.load('700 60px Nast', q.q + shopName()).then(go1, go1); else go1();
  }
  function shutCard(back) { if (veil.hidden) return; veil.hidden = true; $('c-mk').focus({ preventScroll: true }); if (!back) history.back() }
  addEventListener('popstate', function () { shutCard(true) });       // the phone's Back button closes the card
  function fitBar() { var b = one('.c-barnm'), z = 30; b.style.fontSize = ''; z = parseFloat(getComputedStyle(b).fontSize); while (b.scrollWidth > b.clientWidth + 1 && z > 12) b.style.fontSize = --z + 'px' }
  addEventListener('resize', fitBar); if (D.fonts && D.fonts.ready) D.fonts.ready.then(fitBar);
  function fitCard() { var b = one('.c-chead b'), z = 30, w = b.parentNode.clientWidth - 20; b.style.fontSize = z + 'px'; while (b.scrollWidth > w && z > 14) b.style.fontSize = --z + 'px' }
  $('c-mk').addEventListener('click', function () {
    var q = nowQ(); $('c-cn').textContent = say.prodl + ': ' + q.n; $('c-cq').textContent = quote(q.q); $('c-ca').textContent = q.a + ' ' + q.w;
    cardText = shopName() + '\n' + say.prodl + ': ' + q.n + '\n' + say.cq + ': ' + quote(q.q) + '\n' + say.ca + ': ' + q.a + ' ' + q.w + '\n(' + say.cfoot + ')';
    history.pushState({ card: 1 }, ''); veil.hidden = false; fitCard(); again($('c-card'), 'c-flip'); hit(600, .25, .25, 1); makeCard(q); $('c-cx').focus();
  });
  $('c-cwa').addEventListener('click', function () {
    var f = cardBlob && window.File ? new File([cardBlob], 'mashwara-card.png', { type: 'image/png' }) : null;
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (e && e.name === 'AbortError') return; tell(say.trysave, 0, 6000); wa('', cardText) });
    else wa('', cardText);
  });
  save.addEventListener('click', function () { tell(say.saved, 0, 4000) });
  $('c-cx').addEventListener('click', function () { shutCard() }); veil.addEventListener('click', function (e) { if (e.target === veil) shutCard() });

  /* ---- 2 to 5: the same forms as before. His name, shop and district are asked once, kept in his phone, and go with what he sends to our team. ---- */
  var pick = function (k) { var b = one('[data-opts="' + k + '"] [aria-pressed=true]'); return b ? b.textContent : '' }, val = function (k) { var t = one('[data-text="' + k + '"]'); return t ? t.value.trim() : '' };
  var who = function () { return m.me + ' · ' + m.shop + ' · ' + m.dist }, cs = 0;
  var form = one('form[data-join]'), nextform = one('form[data-back]'), forms = [form, nextform].concat(all('form[data-gate]'));
  var got = function (f) { return { me: f.me.value.trim(), shop: f.shop.value.trim(), dist: f.dist.value.trim() } }, lic = function () { var r = one('input[name=lic]:checked', form); return r ? r.value : '' };
  var asks = function () { return fill(say.askmsg, { shop: m.shop ? fill(say.fromshop, { shop: m.shop }) : say.noshop, q: pick('askq') }) };
  var joinText = function (g) { return fill(say.joinmsg, g) + (lic() ? '\n' + say.lic + ': ' + lic() : '') };
  function paint5() {
    m = V.load(); var ok = !!(m.sent && m.me && m.shop && m.dist);
    all('[data-gate]').forEach(function (g) { g.hidden = ok; g.nextElementSibling.hidden = !ok });
    one('[data-preview=wall]').textContent = asks(); one('[data-preview=join]').textContent = joinText(got(form));
  }
  function sent(b, text) { var t = b.nextElementSibling; t.textContent = say.opened + (text ? '' : ' ' + say.novoice); t.hidden = false }
  function showCase() { var c = say.case, x = c[(Math.floor(Date.now() / 6048e5) + cs) % c.length], b = one('[data-case]'); one('.c-cn', b).textContent = x[1]; one('.c-cq', b).textContent = x[2]; var a = one('.c-ans', b); a.hidden = true; a.firstElementChild.textContent = x[3]; a.lastElementChild.href = 'khad/' + x[0] + '.html'; one('[data-show]', b).hidden = false; b.hidden = false }
  form.addEventListener('input', paint5); form.addEventListener('change', paint5);
  forms.forEach(function (f) {
    ['me', 'shop', 'dist'].forEach(function (k) { f[k].value = m[k] });
    f.addEventListener('input', function () { var g = got(f); if (g.me && g.shop && g.dist) one('.c-need', f).hidden = true });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var g = got(f), no = one('.c-need', f); if (!g.me || !g.shop || !g.dist) { no.hidden = false; return } no.hidden = true;
      if (f === nextform && !pick('who')) { one('.c-pickone', f).hidden = false; return }
      ['me', 'shop', 'dist'].forEach(function (k) { keep(k, g[k]); forms.forEach(function (x) { x[k].value = g[k] }) }); keep('sent', 1); m = V.load(); V.sign();
      if (f === form) { wa(VAN, joinText(g)); one('.c-thanks', f).hidden = false }
      if (f === nextform) { one('.c-thanks', f).hidden = false; wa(VAN, fill(say.backmsg, { me: g.me, shop: g.shop, dist: g.dist, who: pick('who') })) }
      paint5();
    });
  });
  D.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !b.closest('.c-stage')) return; var d = b.dataset;
    if (b.parentNode.dataset.opts) { all('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)) }); all('.c-pickone').forEach(function (x) { x.hidden = true }); paint5(); if (b.parentNode.dataset.opts === 'askq') { again(one('.c-poster p'), 'c-sw'); tick() } }
    else if ('show' in d) { b.hidden = true; one('.c-ans').hidden = false }
    else if ('other' in d) { cs++; showCase() }
    else if (d.send) {
      m = V.load(); var cn = one('.c-cn').textContent, cq = one('.c-cq').textContent;
      if (d.send === 'wall') wa('', asks());
      else if (d.send === 'friend') wa('', cn + ': ' + cq + '\n' + say.web + '#table' + (m.shop ? '\n' + m.shop : ''));
      else if (d.send === 'table') wa(VAN, (cq ? cn + ': ' + cq + '\n' : '') + (val('table') || say.byvoice) + '\n' + who()), sent(b, val('table'));
      else if (d.send === 'box') { var n = $('c-note'), bx = one('.c-sbox'); n.textContent = val('box'); again(n, 'c-go'); again(bx, 'c-jig'); setTimeout(thud, 850); wa(VAN, pick('about') + ': ' + (val('box') || say.byvoice) + '\n' + who()); sent(b, val('box')) }
    }
  });

  /* 3. the bag: he taps a number and reads what it means */
  $('c-bag').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    all('button', this).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)) });
    $('c-bagk').textContent = say.bag[b.dataset.k][0]; $('c-bagt').textContent = say.bag[b.dataset.k][1]; again($('c-bagsay'), 'c-pop'); tick();
  });

  /* 5. the back room: the door opens on his khata. His real orders and purchases need a sign-in, so those rows stay locked. */
  var back = $('c-backsheet');
  function openBack() { if (back.classList.contains('c-open')) return; back.classList.add('c-open'); hit(300, .5, .3, 1); buzz(12); try { sessionStorage.setItem('van-back', '1') } catch (e) {} }
  function showReg() { $('c-reg').hidden = false; paint5(); setTimeout(function () { reveal($('c-reg')) }, 80) }
  $('c-bdoor').addEventListener('click', openBack);
  try { if (sessionStorage.getItem('van-back')) back.classList.add('c-open') } catch (e) {}
  all('.c-row', back).forEach(function (r) { r.addEventListener('click', function () { again(r, 'c-jig'); tick(); reveal($('c-lockmsg')) }) });
  var num = function (i) { return parseFloat((($('c-c' + i).value || '').replace(/[\u06f0-\u06f9\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) & 15 }).replace(/[,\u060c\u066c\s]/g, '').replace(/\u066b/g, '.').match(/\d+(\.\d+)?/) || [0])[0]) || 0 }, fmt = function (n) { return Math.round(n).toLocaleString('en-US') };
  function calc() {
    var b = num(0), s = num(1), f = num(2), n = num(3), res = $('c-res'); res.textContent = '';
    res.classList.remove('c-loss'); if (!b || !s) { res.textContent = say.calc0; return }
    res.classList.toggle('c-loss', s - b - f < 0);
    var per = s - b - f, add = function (t, x) { res.appendChild(D.createTextNode(t + ': ')); var e = D.createElement('b'); e.textContent = fmt(Math.abs(x)) + ' ' + say.rs; res.appendChild(e) };
    add(per < 0 ? say.perl : say.per, per); if (n) { res.appendChild(D.createTextNode('۔ ')); add(per < 0 ? say.totl : say.tot, per * n) } res.appendChild(D.createElement('br')); res.appendChild(D.createTextNode(say.calc1));
  }
  [0, 1, 2, 3].forEach(function (i) { $('c-c' + i).addEventListener('input', calc) });
  $('c-regb').addEventListener('click', showReg); one('[data-reg]').addEventListener('click', showReg);
  /* on the shelf a filter shows its result at once */
  one('.c-lib').addEventListener('click', function (e) { if (e.target.closest('[data-set]')) setTimeout(function () { reveal($('sift')) }, 30) });

  /* ---- start ---- */
  var lastShop = null;
  V.refresh = function () { m = V.load(); V.sign(); paint5(); seen() };
  V.onsign = function () { m = V.load(); fitBar(); if (m.shop !== lastShop) { lastShop = m.shop; forms.forEach(function (f) { f.shop.value = m.shop }) } if (!R.classList.contains('c-out') || state() !== 'name') sketch(m.shop); paint5() };
  V.sign(); paint5(); seen();
  if (inside()) { try { sessionStorage.setItem('van-lift', '1') } catch (e) {} state('walk'); slate.hidden = true; sketch(m.shop); paintName(true); if (late) go(at0, true); else if (!byHash(true)) go(0, true); requestAnimationFrame(function () { place(); if (cur < 0) arrive(0) }) }
  else if (m.shop || m.lifted) { inp.value = m.shop; sketch(m.shop); slate.hidden = true; paintName(true); ready(true) }
  else sketch('');
})();
