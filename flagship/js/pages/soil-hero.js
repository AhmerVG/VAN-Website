/* Soil Atlas hero map, 1 Dec 2026 (Tahir: the Soil Atlas gets its own full hero).
   Draws the 4,911 map squares coloured by available phosphorus, from the same data and colour scale as the
   map further down the page (js/pages/soil-data.js, lib/soil colourFor). No figure is computed here.
   The hero button opens the Teesra Khata screens below the hero by pressing their own button. */
(function () {
  'use strict';
  var X = window.VAN_SOILX;
  var cv = document.getElementById('saHeroMap');
  if (X && cv && cv.getContext) {
    var L = X('lib/soil'), G = L.GRID;
    var draw = function () {
      var box = cv.parentNode.getBoundingClientRect();
      var cw0 = G.xScale, w = G.cols * cw0, h = G.rows;
      var ch = Math.max(1, Math.min(box.width / w, (box.height || 9999) / h));
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * ch * dpr); cv.height = Math.round(h * ch * dpr);
      cv.style.width = Math.round(w * ch) + 'px'; cv.style.height = Math.round(h * ch) + 'px';
      var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w * ch, h * ch);
      var cw = ch * cw0;
      for (var i = 0; i < G.cells.length; i++) {
        var c = G.cells[i], rgb = L.colourFor('p', c.p);
        g.fillStyle = rgb ? 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')' : 'rgba(247,244,238,0.25)';
        g.fillRect((c.x - G.minX) * cw, (G.maxY - c.y) * ch, cw + 0.6, ch + 0.6);
      }
      cv.parentNode.classList.add('is-drawn');
    };
    draw();
    var t = 0; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });
  }
  var open = document.getElementById('saHeroOpen');
  if (open) open.addEventListener('click', function (e) {
    var tk = document.getElementById('teesra-khata') || document.getElementById('sa-tk');
    var b = document.querySelector('#sa-tk [data-t="unfold"]');
    if (b) { e.preventDefault(); b.click(); }
    var target = document.getElementById('sa-tk');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
