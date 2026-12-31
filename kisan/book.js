/* Khet Ki Baat slide book. Urdu book order: swipe left to right = next page; Next is on the left. 24 Dec 2026. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reader = document.getElementById('reader');
  if (!reader) return;
  var data = JSON.parse(document.getElementById('lesson').textContent);
  var pages = data.pages, last = pages.length - 1;
  var stage = reader.querySelector('.stage');
  var book = reader.querySelector('.book');
  var under = book.querySelector('.under'), leaf = book.querySelector('.leaf');
  var underImg = under.querySelector('img'), leafImg = leaf.querySelector('img');
  var shade = leaf.querySelector('.shade');
  var marks = book.querySelector('.marks');
  var nextBtn = reader.querySelector('.next'), backBtn = reader.querySelector('.back');
  var count = reader.querySelector('.count'), say = reader.querySelector('.say');
  var fullBtn = reader.querySelector('.full'), shutBtn = reader.querySelector('.shut');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var cur = Math.min(Math.max(+window.BAATPOS || 0, 0), pages.length - 1);
  var anim = null;      /* the page turn now running */
  var cache = {};
  var retry = reader.querySelector('.retry');
  var waiting = null;   /* the slide asked for, while its picture is still on the way */

  function load(i) {
    if (i < 0 || i > last) return null;
    if (!cache[i]) {
      var img = cache[i] = new Image();
      img.addEventListener('error', function () { if (cache[i] === img) delete cache[i]; });
      img.src = pages[i];
    }
    return cache[i];
  }
  function arrived(img) { return !!img && img.complete && img.naturalWidth > 0; }

  /* a picture that did not arrive: a round arrow to try again, with no words */
  var missed = null;    /* what to do when the reader asks to try again */
  var alone = false;    /* true only for the slide on screen: a page must never turn by itself */
  var asked = 0;        /* counts requests to turn, so a late answer to an old one is ignored */
  function lost(again, byItself) { missed = again; alone = !!byItself; book.classList.remove('wait'); retry.hidden = false; }
  function tryAgain() {
    if (!missed) return;
    var again = missed; missed = null; retry.hidden = true;
    again();
  }
  var slow = 0;         /* the slide on screen, still not here after 20 seconds */
  function watch() {
    clearTimeout(slow);
    slow = setTimeout(function () {
      if (!leafImg.complete && waiting === null) lost(reloadShown, true);
    }, 20000);
  }
  function reloadShown() {                 /* the slide on screen itself failed or is stuck, as on a first visit */
    var at = cur, old = pages[at];
    book.classList.add('wait');
    delete cache[at];
    if (!leafImg.complete) {               /* still on its way: keep that request and ask again beside it */
      var first = new Image();
      first.onload = function () {
        if (cur !== at || waiting !== null || arrived(leafImg)) return;
        pages[at] = old; leafImg.src = old;
      };
      first.src = old;
      pages[at] = old + '&again=' + (++asked);
    }
    leafImg.removeAttribute('src'); leafImg.src = pages[at];
    watch();
  }
  leafImg.addEventListener('error', function () { if (leafImg.getAttribute('src') === pages[cur]) lost(reloadShown, true); });
  leafImg.addEventListener('load', function () {
    if (waiting === null) { book.classList.remove('wait'); missed = null; retry.hidden = true; }
  });
  function alt(i) { return data.name + ', slide ' + (i + 1) + ' of ' + pages.length; }
  function put(img, i) { if (img.getAttribute('src') !== pages[i]) img.src = pages[i]; img.alt = alt(i); }
  function pose(p) {           /* p: 0 = flat, 1 = turned away on its right-hand hinge */
    leaf.style.transform = p ? 'rotateY(' + (p * 92) + 'deg)' : '';
    shade.style.opacity = p;
  }
  function hideAnswers() { marks.classList.remove('on'); }

  function show() {
    put(leafImg, cur);
    put(underImg, cur);
    underImg.alt = '';
    pose(0);
    hideAnswers();
    count.textContent = (cur + 1) + ' / ' + pages.length;
    var held = document.activeElement;
    nextBtn.disabled = cur === last;
    backBtn.disabled = cur === 0;
    if ((held === nextBtn || held === backBtn) && held.disabled) book.focus({ preventScroll: true });
    missed = null; retry.hidden = true;
    waiting = null;
    book.classList.remove('wait');
    book.style.setProperty('--stack', ((last - cur) * 0.9).toFixed(1) + 'px');
    clearTimeout(slow);
    if (!leafImg.complete) { book.classList.add('wait'); watch(); }
    else if (!leafImg.naturalWidth) lost(reloadShown, true);
    load(cur + 1); load(cur + 2); load(cur - 1);
  }

  /* lay out the two layers for a turn towards page t */
  function prepare(t) {
    hideAnswers();
    load(t);
    if (t > cur) { put(leafImg, cur); put(underImg, t); underImg.alt = ''; pose(0); }
    else { put(underImg, cur); underImg.alt = ''; put(leafImg, t); pose(1); }
  }

  function settle() {
    if (!anim) return;
    var a = anim; anim = null;
    a.run.cancel(); a.dim.cancel();
    cur = a.to;
    show();
  }

  /* animate from where the leaf is now; 'keep' false means the reader let go too early */
  function play(t, from, keep) {
    var forward = t > cur;
    var end = forward === keep ? 1 : 0;
    var done = keep ? t : cur;
    if (calm.matches || !leaf.animate) { cur = done; show(); return; }
    var ms = 120 + 420 * Math.abs(end - from);
    var opt = { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' };
    pose(from);
    var run = leaf.animate([{ transform: 'rotateY(' + (from * 92) + 'deg)' }, { transform: 'rotateY(' + (end * 92) + 'deg)' }], opt);
    var dim = shade.animate([{ opacity: from }, { opacity: end }], opt);
    var mine = anim = { run: run, dim: dim, to: done };
    run.onfinish = function () { if (anim === mine) settle(); };
  }

  /* a page turns only when its picture is here, so the number and the slide never disagree */
  function turn(step) {
    settle();
    var t = cur + step;
    if (t < 0 || t > last || waiting === t) return;
    missed = null; retry.hidden = true;
    var img = load(t);
    var mine = ++asked, late = 0;
    function live() { return mine === asked && waiting === t; }
    function go() {
      clearTimeout(late);
      waiting = null; missed = null; retry.hidden = true; book.classList.remove('wait');
      prepare(t); play(t, t > cur ? 0 : 1, true);
    }
    if (arrived(img)) return go();
    waiting = t;
    hideAnswers();
    book.classList.add('wait');
    img.addEventListener('load', function () {
      if (waiting !== t) return;
      cache[t] = img; pages[t] = img.getAttribute('src'); go();
    });
    img.addEventListener('error', function () {
      clearTimeout(late);
      if (live()) { waiting = null; lost(function () { turn(t - cur); }); }
    });
    late = setTimeout(function () {       /* a very weak line: offer to ask again, but still turn if it arrives */
      if (!live()) return;
      lost(function () {
        asked++; waiting = null;
        delete cache[t];                  /* the first request is left running */
        pages[t] += '&again=' + mine;     /* a new address, or the browser waits on the stuck request again */
        turn(t - cur);
      });
    }, 20000);
  }

  function answers() {
    if (cur !== last || anim || waiting !== null || !arrived(leafImg)) return;
    var on = marks.classList.toggle('on');
    say.textContent = on ? 'Answers shown' : 'Answers hidden';
  }

  retry.addEventListener('click', tryAgain);
  window.addEventListener('online', function () {
    if (alone && missed) tryAgain();
    else if (leafImg.complete && !leafImg.naturalWidth) reloadShown();
  });
  nextBtn.addEventListener('click', function () { turn(1); });
  backBtn.addEventListener('click', function () { turn(-1); });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); turn(-1); }
    else if (e.key === 'Escape' && root.classList.contains('reading')) close();
    else if (((e.key === 'Enter' && (e.target === book || e.target === document.body)) || (e.key === ' ' && e.target === book)) && cur === last) { e.preventDefault(); answers(); }
  });

  /* ---------- swipe and tap ---------- */
  var drag = null;
  function zoomed() { return window.visualViewport && window.visualViewport.scale > 1.05; }
  function turned() { return root.classList.contains('reading') && stage.dataset.turned === '1'; }
  function along(e) {          /* the movement measured along the book, also when the book is turned 90 degrees */
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    return turned() ? { x: dy, y: -dx } : { x: dx, y: dy };
  }

  book.addEventListener('pointerdown', function (e) {
    if (!e.isPrimary) { cancel(); return; }
    if (e.button > 0) return;
    settle();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: null, p: 0, moved: false, lx: 0, lt: e.timeStamp, v: 0, zoomed: !!zoomed() };
  });

  book.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) { cancel(); return; }   /* the button was let go off the book */
    var m = along(e);
    if (Math.abs(m.x) > 8 || Math.abs(m.y) > 8) drag.moved = true;
    if (drag.zoomed) return;               /* zoomed in: the finger moves the picture, not the page */
    if (drag.t === null) {
      if (Math.abs(m.x) < 10 || Math.abs(m.x) < Math.abs(m.y)) return;
      var t = cur + (m.x > 0 ? 1 : -1);
      if (t < 0 || t > last) return;
      if (!arrived(load(t))) return;       /* not here yet: the lift of the finger asks for it */
      drag.t = t;
      waiting = null; book.classList.remove('wait');
      prepare(t);
      try { book.setPointerCapture(e.pointerId); } catch (x) { /* the pointer is already gone */ }
    }
    var forward = drag.t > cur;
    var part = Math.max(0, Math.min(1, (forward ? m.x : -m.x) / (book.offsetWidth * 0.8)));
    drag.p = forward ? part : 1 - part;
    if (!calm.matches) pose(drag.p);
    drag.v = (m.x - drag.lx) / Math.max(1, e.timeStamp - drag.lt);
    drag.lx = m.x; drag.lt = e.timeStamp;
  });

  book.addEventListener('pointerup', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag, m = along(e);
    drag = null;
    if (d.t !== null) {
      var way = d.t > cur ? 1 : -1;
      var keep = m.x * way > book.offsetWidth * 0.16 || (d.v * way > 0.35 && m.x * way > 20);
      play(d.t, d.p, keep);
    } else if (!d.moved) {
      if (missed) tryAgain(); else answers();
    } else if (!d.zoomed && Math.abs(m.x) > book.offsetWidth * 0.16 && Math.abs(m.x) > Math.abs(m.y)) {
      turn(m.x > 0 ? 1 : -1);
    }
  });

  function cancel() {
    if (drag && drag.t !== null) show();
    drag = null;
  }
  book.addEventListener('pointercancel', cancel);
  /* a finger that is turning a page must not also count as a scroll: otherwise the next tap is swallowed */
  book.addEventListener('touchmove', function (e) {
    if (drag && drag.t !== null && e.touches.length === 1 && e.cancelable) e.preventDefault();
  }, { passive: false });
  book.addEventListener('dragstart', function (e) { e.preventDefault(); });
  book.addEventListener('contextmenu', function (e) { if (drag) e.preventDefault(); });

  /* ---------- full screen ---------- */
  var pushed = false, native = false;
  var noRatio = !(window.CSS && CSS.supports && CSS.supports('aspect-ratio', '16 / 9'));
  function fit() {
    if (root.classList.contains('reading')) {
      var r = reader.getBoundingClientRect(), pad = window.getComputedStyle(reader);
      var w = r.width - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);   /* clear of the notch */
      var h = r.height - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
      var flip = h > w && w < 600;                 /* an upright phone */
      var sw = flip ? h : w, sh = flip ? w : h;
      stage.dataset.turned = flip ? '1' : '0';
      stage.style.setProperty('--rot', flip ? '90deg' : '0deg');
      stage.style.setProperty('--sw', sw + 'px');
      stage.style.setProperty('--sh', sh + 'px');
      stage.style.setProperty('--fw', Math.floor(Math.min(sw - 112, sh * 16 / 9)) + 'px');
    }
    book.style.setProperty('--pw', book.offsetWidth + 'px');
    if (noRatio) book.style.height = Math.round(book.offsetWidth * 9 / 16) + 'px';
    book.classList.toggle('zoomed', !!zoomed());
  }

  function behind(off) {
    var parts = document.querySelectorAll('.top, .head, .acts, .onwrap, footer');
    for (var i = 0; i < parts.length; i++) parts[i].inert = off;
  }

  function open() {
    cancel();
    root.classList.add('reading');
    behind(true);
    try { history.pushState({ reading: 1 }, ''); pushed = true; } catch (x) { pushed = false; }
    var ask = reader.requestFullscreen || reader.webkitRequestFullscreen;
    if (ask) {
      var p = ask.call(reader);
      if (p && p.then) p.then(function () {
        native = true;
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
      }, function () {});
    }
    fit();
    book.focus({ preventScroll: true });
  }

  function close(fromHistory) {
    if (!root.classList.contains('reading')) return;
    cancel();
    root.classList.remove('reading');
    behind(false);
    stage.removeAttribute('style'); stage.dataset.turned = '0';
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    native = false;
    if (pushed && fromHistory !== true) history.back();
    pushed = false;
    fit();
    fullBtn.focus({ preventScroll: true });
    fullBtn.scrollIntoView({ block: 'center' });
  }

  fullBtn.addEventListener('click', open);
  shutBtn.addEventListener('click', function () { close(); });
  window.addEventListener('popstate', function () { close(true); });
  function left() { if (native && !document.fullscreenElement && !document.webkitFullscreenElement) close(); }
  document.addEventListener('fullscreenchange', left);
  document.addEventListener('webkitfullscreenchange', left);
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(book);

  root.classList.add('js');
  if (history.state && history.state.reading) history.back();
  show();
  fit();
})();
