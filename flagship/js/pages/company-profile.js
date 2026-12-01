/* The company profile, 30 Nov 2026. A plain JavaScript port of the year rail of the published page
   (source/src/components/about/AboutScene.tsx, as the profile uses it: no year picked at first, 'Today' and 2007 left out).
   Picking a year lights the part of the drawing it belongs to, dims the other parts and puts the year's sentence under the rail.
   On a phone the drawing pans to that part. The years, titles and sentences are the published ones (ABOUT.timeline in the old source), with the editor's write-out of NP and Tahir's 2012 wording (30 Nov 2026). */
(function () {
  'use strict';
  var RAIL = [{"year": "2009", "title": "The first research farm", "text": "We opened our first research farm in 2009, 1 year before the company was incorporated. Trials have run on our research farms every season since then. In 2026, the trials cover 17 years."}, {"year": "2010", "title": "The company and the land", "text": "Vital Agri Nutrients (Pvt) Ltd was incorporated, and we bought the land for the plant."}, {"year": "2011", "title": "Building the plant", "text": "Building work on the plant started, and we made our first blended fertiliser."}, {"year": "2012", "title": "Largest local manufacturer of humic acid in Pakistan", "text": "By 2012, within 2 years of incorporation, we had become the largest local manufacturer of humic acid in Pakistan, by local production."}, {"year": "2014", "title": "The coating line and the soil baseline study", "text": "We added a coating line to the plant. Its first product was boron-coated nitro potash, now sold as Vital Potash. We also began analysing soil ourselves and started a soil baseline study."}, {"year": "2015", "title": "Crop-specific and soil-specific nutrition", "text": "From 2015, we based our crop plans on the needs of each crop and each type of soil."}, {"year": "2017", "title": "Our own shops", "text": "We opened our own shops, the Vital Agri Centers."}, {"year": "2019", "title": "Vital Urea and Vital Green", "text": "We launched Vital Urea, our sulfur coated urea. In the same year, Vital Green was founded to sell our range direct to growers."}, {"year": "2023", "title": "Potassium recovered from crop residue ash", "text": "We made our first commercial batch of potassium recovered from crop residue ash."}, {"year": "2024", "title": "Laboratory accreditation", "text": "Our laboratory was accredited by the Pakistan National Accreditation Council (PNAC) to ISO/IEC 17025:2017, under accreditation number LAB 336."}, {"year": "2026", "title": "Patent, biological laboratory and a planned nitrogen and phosphorus (NP) line", "text": "Pakistan Patent 144684 was granted for Vital Urea, our sulfur coated urea. We set up our first biological laboratory. A new granulation line for nitrogen and phosphorus (NP) fertilisers is planned for the plant site."}];
  var ZONE = { '2009': 'farm', '2010': 'plant', '2011': 'plant', '2012': 'plant', '2014': 'plant', '2015': 'farm', '2017': 'farm', '2019': 'plant', '2023': 'plant', '2024': 'lab', '2026': 'all' };
  var ZONE_X = { farm: 0, plant: 0.42, lab: 0.86, all: 0 };
  var ACCENT = ['var(--navy)', 'var(--green)', 'var(--gold)', 'var(--rust)'];
  var sec = document.getElementById('what');
  if (!sec) return;
  var rail = sec.querySelector('.sc-rail'), wrap = sec.querySelector('.sc-wrap'), svg = sec.querySelector('svg.sc-svg');
  if (!rail || !svg) return;
  var panel = rail.nextElementSibling;
  // the 3 parts of the drawing: the research farm, the plant and the laboratory, in that order
  var parts = [].filter.call(svg.querySelectorAll('g'), function (g) { return /opacity/.test(g.getAttribute('style') || ''); });
  var names = ['farm', 'plant', 'lab'];
  var btns = [].slice.call(rail.querySelectorAll('.sc-year'));
  rail.setAttribute('role', 'tablist'); rail.setAttribute('aria-label', 'VAN by year');
  btns.forEach(function (b, i) {
    b.setAttribute('type', 'button'); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
    b.style.setProperty('--sc-accent', ACCENT[i % 4]);
    b.addEventListener('click', function () { pick(RAIL[i].year); });
  });
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function pick(year) {
    var zone = ZONE[year] || 'all';
    var item = RAIL.filter(function (t) { return t.year === year; })[0];
    btns.forEach(function (b, i) { var on = RAIL[i].year === year; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    parts.forEach(function (g, i) { g.setAttribute('opacity', zone === 'all' || zone === names[i] ? 1 : 0.32); });
    panel.innerHTML = '<span class="cp-yr">' + esc(item.year) + '</span><b>' + esc(item.title) + '</b><p class="k-small">' + esc(item.text) + '</p>';
    if (wrap && wrap.scrollWidth > wrap.clientWidth) wrap.scrollTo({ left: Math.round((wrap.scrollWidth - wrap.clientWidth) * ZONE_X[zone]), behavior: 'smooth' });
  }
})();
