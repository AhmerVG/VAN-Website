function fmInit() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = [
    { s: "In the soil", h: "Drill, kera, beside the crop or close to the seed", m: "strong, even granules that pass through the drill without breaking. Close to the seed, it must be low in salt, so that it does not harm the seed or the young root.", u: "field crops, for the main fertiliser, and early growth, when the plant needs phosphorus close to its roots." },
    { s: "Fertigation: drum or drip", h: "Fertigation through a drum or a drip line", m: "fully soluble in water. The farmer dissolves it in a drum that runs into the irrigation water from the canal or tubewell, or it goes through a drip line, where nothing may be left to block the small outlets.", u: "field crops under flood irrigation (drum), and orchards and vegetables (drip)." },
    { s: "Fertigation: centre pivot", h: "Fertigation through a centre pivot", m: "able to dissolve or mix fully in the water, without forming solids.", u: "field crops, in several small doses during the season." },
    { s: "Leaf spray", h: "Spraying on the leaf", m: "very fine or fully dissolved, and weak enough not to burn the leaf.", u: "crops short of a micronutrient such as zinc or boron, which the leaf takes in directly." },
    { s: "Drone", h: "Spraying by drone", m: "concentrated, because a drone carries little water, and fine enough not to settle in the tank or block the nozzle.", u: "tall or dense crops that a tractor cannot enter, such as sugarcane, maize, rice and cotton." }
  ];
  const NS = "http://www.w3.org/2000/svg";
  document.querySelectorAll("[data-fm]").forEach((root, ri) => {
    root.innerHTML = `<div class="fm__field"><svg class="fm__ov" viewBox="150 56 540 572" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg></div>
      <div class="fm__card" aria-live="polite"><p class="fm__n"></p><h3></h3><p><b>The product must be:</b> <span data-m></span></p><p><b>Most useful for:</b> <span data-u></span></p><p class="fm__lk"><a class="lnk" href="products.html">See all 24 brands →</a> <a class="lnk" href="partner/index.html">Launch your own brand →</a></p></div>
      <div class="fm__bar"><div class="fm__top"><label for="fm-range-${ri}"><b>5 ways to apply a nutrient</b></label><span>Choose a method</span></div>
      <div class="fm__rng fm__rng--in"><input id="fm-range-${ri}" type="range" min="0" max="4" step="1" value="0"></div><div class="fm__rng"><div class="fm__stops"></div></div></div>`;
    const svg = root.querySelector("svg"), card = root.querySelector(".fm__card"), bar = root.querySelector(".fm__bar"), field = root.querySelector(".fm__field");
    const mk = (p, n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
    const stage = mk(svg, "g", { transform: "translate(130 8) scale(.94)" });
    const layer = i => mk(stage, "g", { class: "fm-m", "data-m": i });
    const tractor = (g, x, y) => {
      const t = mk(g, "g", { class: "fm-drive" });
      [[x - 48, y + 40, 18, 52], [x + 30, y + 40, 18, 52], [x - 38, y - 2, 12, 30], [x + 26, y - 2, 12, 30]].forEach(r => mk(t, "rect", { x: r[0], y: r[1], width: r[2], height: r[3], rx: 5, fill: "#16181A" }));
      mk(t, "rect", { x: x - 28, y, width: 56, height: 96, rx: 10, fill: "#C8402B" });
      mk(t, "rect", { x: x - 20, y: y + 34, width: 40, height: 40, rx: 6, fill: "#F4EEDD" });
      mk(t, "line", { x1: x, y1: y + 96, x2: x, y2: y + 114, stroke: "#16181A", "stroke-width": 6 });
      return t;
    };
    const pill = (g, x, y, t) => { const w = t.length * 11.6 + 24, p = mk(g, "g", { class: "fm-pill" }); mk(p, "rect", { x, y: y - 23, width: w, height: 34, rx: 7, fill: "#0C2318" }); const e = mk(p, "text", { x: x + 11, y: y + 1, fill: "#fff", "font-family": "system-ui,sans-serif", "font-size": 19, "font-weight": 700 }); e.textContent = t; };
    const ground = g => { mk(g, "rect", { x: -900, y: -300, width: 2600, height: 1300, fill: "#CDAE82" }); for (let x = -885; x < 1700; x += 30) mk(g, "line", { x1: x, y1: -300, x2: x, y2: 1000, stroke: "#B7986A", "stroke-width": 3 }); mk(g, "rect", { x: -62, y: -300, width: 13, height: 1300, fill: "#2B8BC4" }); };

    let g = layer(0);
    ground(g);
    for (let x = 60; x <= 300; x += 30) mk(g, "line", { x1: x + 8, y1: 250, x2: x + 8, y2: 640, stroke: "#FFB703", "stroke-width": 6, "stroke-dasharray": "4 10", "stroke-linecap": "round", class: "fm-march" });
    let t = tractor(g, 182, 118);
    mk(t, "rect", { x: 42, y: 232, width: 280, height: 20, rx: 4, fill: "#2B3036" });
    for (let x = 60; x <= 300; x += 60) mk(t, "rect", { x: x - 6, y: 226, width: 28, height: 14, rx: 3, fill: "#E8E4DA" });
    mk(g, "circle", { cx: 392, cy: 470, r: 118, fill: "#C9A877", stroke: "#fff", "stroke-width": 6 });
    mk(g, "rect", { x: 362, y: 366, width: 60, height: 208, rx: 30, fill: "#B08B57" });
    for (let i = 0; i < 3; i++) {
      const y = 410 + i * 60;
      mk(g, "ellipse", { cx: 388, cy: y, rx: 11, ry: 17, fill: "#F6E6BA", stroke: "#7A5A33", "stroke-width": 2.5 });
      mk(g, "path", { d: `M388 ${y - 15}q-4 -14 -16 -19`, stroke: "#2E7D46", "stroke-width": 4, fill: "none", "stroke-linecap": "round" });
      mk(g, "circle", { cx: 414, cy: y - 7, r: 6, fill: "#FFB703", stroke: "#8A5E00", "stroke-width": 2 });
      mk(g, "circle", { cx: 417, cy: y + 9, r: 6, fill: "#FFB703", stroke: "#8A5E00", "stroke-width": 2 });
    }
    pill(g, 286, 366, "Seed"); pill(g, 436, 500, "Product"); pill(g, 60, 596, "Product in lines");

    g = layer(1);
    ground(g);
    /* drum on the bank of the watercourse; the water carries the solution into a flooded, bunded field */
    mk(g, "rect", { x: -70, y: 250, width: 388, height: 40, fill: "#2B8BC4" });
    mk(g, "rect", { x: 18, y: 312, width: 300, height: 268, rx: 10, fill: "#6FB6D9", stroke: "#8A6438", "stroke-width": 14 });
    for (let x = 54; x < 300; x += 42) mk(g, "line", { x1: x, y1: 334, x2: x, y2: 562, stroke: "#2E7D46", "stroke-width": 9, "stroke-dasharray": "3 17", "stroke-linecap": "round" });
    mk(g, "rect", { x: 134, y: 286, width: 68, height: 36, fill: "#2B8BC4" });
    mk(g, "path", { d: "M168 292V560", fill: "none", stroke: "#DDF3FD", "stroke-width": 7, "stroke-dasharray": "12 20", "stroke-linecap": "round", class: "fm-march" });
    mk(g, "line", { x1: -60, y1: 270, x2: 312, y2: 270, stroke: "#BFE6FA", "stroke-width": 5, "stroke-dasharray": "14 18", "stroke-linecap": "round", class: "fm-march" });
    mk(g, "rect", { x: 108, y: 140, width: 92, height: 104, rx: 14, fill: "#1F5FA8", stroke: "#0C2318", "stroke-width": 4 });
    [168, 216].forEach(y => mk(g, "line", { x1: 108, y1: y, x2: 200, y2: y, stroke: "#7FB0E6", "stroke-width": 5 }));
    mk(g, "ellipse", { cx: 154, cy: 140, rx: 46, ry: 15, fill: "#7FD0F5", stroke: "#0C2318", "stroke-width": 4 });
    mk(g, "path", { d: "M200 226H228V240", fill: "none", stroke: "#0C2318", "stroke-width": 11 });
    mk(g, "line", { x1: 228, y1: 242, x2: 228, y2: 270, stroke: "#FFB703", "stroke-width": 9, "stroke-dasharray": "8 6", class: "fm-march" });
    mk(g, "path", { d: "M62 114l44 -20 18 32 -40 20z", fill: "#F4EEDD", stroke: "#0C2318", "stroke-width": 3 });
    for (let k = 0; k < 7; k++) mk(g, "circle", { cx: 122 + (k * 11) % 40, cy: 118 + (k * 7) % 20, r: 3.5, fill: "#FFB703" });
    /* drip: pump line from the same watercourse, a main pipe and drip lines to trees */
    mk(g, "path", { d: "M300 254V150H640", fill: "none", stroke: "#0B5E8A", "stroke-width": 11 });
    for (let x = 376, k = 0; x < 600; x += 100, k++) {
      mk(g, "line", { x1: x + 34, y1: 150, x2: x + 34, y2: 660, stroke: "#39B3EE", "stroke-width": 5 });
      for (let y = 214; y < 540; y += 104) {
        mk(g, "circle", { cx: x + 5, cy: y + 6, r: 36, fill: "rgba(60,40,10,.22)" });
        mk(g, "circle", { cx: x, cy: y, r: 36, fill: "#2E7D46", stroke: "#1B5A32", "stroke-width": 3 });
        mk(g, "circle", { cx: x - 9, cy: y - 9, r: 15, fill: "#3F9A57" });
        mk(g, "circle", { cx: x + 34, cy: y, r: 14, fill: "#0F6FAE", class: "fm-pulse", style: `animation-delay:${-((k * 7 + y) % 24) / 10}s` });
        mk(g, "circle", { cx: x + 34, cy: y, r: 5, fill: "#fff" });
      }
    }
    pill(g, 176, 82, "Drum"); pill(g, 60, 604, "Flood water"); pill(g, 372, 604, "Drip line");

    g = layer(2);
    mk(g, "circle", { cx: 300, cy: 310, r: 230, fill: "#33924F", stroke: "#1B5A32", "stroke-width": 4 });
    [57, 114, 171, 228].forEach(r => mk(g, "circle", { cx: 300, cy: 310, r, fill: "none", stroke: "rgba(8,40,20,.28)", "stroke-width": 3 }));
    const sp = mk(g, "g", { class: "fm-spin" });
    mk(sp, "path", { d: "M300 310L528 310A228 228 0 0 0 461 149Z", fill: "#39B3EE", opacity: .32 });
    mk(sp, "line", { x1: 300, y1: 310, x2: 528, y2: 310, stroke: "#F1EEE6", "stroke-width": 8, "stroke-linecap": "round" });
    [57, 114, 171, 228].forEach(r => mk(sp, "rect", { x: 300 + r - 7, y: 300, width: 14, height: 20, rx: 3, fill: "#2B3036" }));
    mk(g, "circle", { cx: 300, cy: 310, r: 12, fill: "#F1EEE6", stroke: "#2B3036", "stroke-width": 4 });

    g = layer(3);
    const gid = "fm-mist-" + ri, gr = mk(mk(svg, "defs"), "linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 });
    mk(gr, "stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .9 }); mk(gr, "stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 });
    t = tractor(g, 265, 122);
    mk(g, "rect", { x: 60, y: 330, width: 410, height: 400, fill: "rgba(196,236,255,.22)" });
    for (let x = 78; x < 470; x += 34) mk(t, "path", { d: `M${x} 250L${x - 24} 352H${x + 24}Z`, fill: `url(#${gid})` });
    for (let i = 0; i < 60; i++) mk(t, "circle", { cx: 66 + (i * 97) % 398, cy: 262 + (i * 53) % 92, r: 1.6 + (i % 3), fill: "#fff", class: "fm-pulse", style: `animation-delay:${-(i % 12) / 5}s` });
    mk(t, "rect", { x: 60, y: 236, width: 410, height: 12, rx: 4, fill: "#2B3036" });
    for (let x = 75; x < 470; x += 34) mk(t, "rect", { x, y: 246, width: 6, height: 8, fill: "#FFB703" });
    pill(g, 60, 196, "Spray nozzles");

    g = layer(4);
    const D = "M130 640V150Q130 110 170 110H200Q240 110 240 150V450Q240 490 280 490H310Q350 490 350 450V150Q350 110 390 110H420Q460 110 460 150V640";
    const swath = mk(g, "path", { d: D, fill: "none", stroke: "rgba(196,236,255,.5)", "stroke-width": 92, "stroke-linejoin": "round" });
    const fly = mk(g, "path", { d: D, fill: "none", stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "3 9", "stroke-linecap": "round", opacity: .9 });
    const droneAt = mk(g, "g"), drone = mk(droneAt, "g", { transform: "scale(2.3)" });
    mk(drone, "ellipse", { cx: 16, cy: 22, rx: 34, ry: 12, fill: "rgba(0,0,0,.25)" });
    mk(drone, "path", { d: "M-30 -30L30 30M30 -30L-30 30", stroke: "#16181A", "stroke-width": 7, "stroke-linecap": "round" });
    [[-30, -30], [30, -30], [-30, 30], [30, 30]].forEach(p => { mk(drone, "circle", { cx: p[0], cy: p[1], r: 17, fill: "rgba(255,255,255,.4)", stroke: "#fff", "stroke-width": 2, class: "fm-rotor" }); mk(drone, "circle", { cx: p[0], cy: p[1], r: 4, fill: "#16181A" }); });
    mk(drone, "rect", { x: -14, y: -14, width: 28, height: 28, rx: 7, fill: "#16181A" });
    mk(drone, "rect", { x: -9, y: -9, width: 18, height: 18, rx: 4, fill: "#FFB703" });
    const LEN = fly.getTotalLength();
    swath.setAttribute("stroke-dasharray", LEN);
    const place = f => { const p = fly.getPointAtLength(LEN * f); droneAt.setAttribute("transform", `translate(${p.x} ${p.y})`); swath.setAttribute("stroke-dashoffset", LEN * (1 - f)); };
    place(.62);

    const hud = mk(svg, "g", { fill: "none", stroke: "#fff", "stroke-width": 3, opacity: .85 });
    [[166, 72, 1, 1], [674, 72, -1, 1], [166, 612, 1, -1], [674, 612, -1, -1]].forEach(c => mk(hud, "path", { d: `M${c[0]} ${c[1] + 26 * c[3]}V${c[1]}H${c[0] + 26 * c[2]}` }));

    const range = root.querySelector("input"), stopsEl = root.querySelector(".fm__stops");
    const cn = card.querySelector(".fm__n"), ch = card.querySelector("h3"), cm = card.querySelector("[data-m]"), cu = card.querySelector("[data-u]");
    const stops = M.map((d, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "fm__stop"; b.style.left = (i / 4 * 100) + "%"; b.innerHTML = `<i>0${i + 1}</i><span></span>`; b.lastChild.textContent = d.s; b.setAttribute("aria-label", d.h); b.addEventListener("click", () => { played = true; halt(); set(i); }); stopsEl.appendChild(b); return b; });
    const layers = [...svg.querySelectorAll(".fm-m")];
    let cur = -1, raf = 0, t0 = 0, demo = 0, played = false;
    function tick(ts) { if (cur !== 4 || !svg.getBoundingClientRect().width) { raf = 0; return; } if (!t0) t0 = ts; place(((ts - t0) % 15000) / 15000); raf = requestAnimationFrame(tick); }
    function set(i) {
      cur = i; const d = M[i];
      range.value = i; range.style.setProperty("--p", (i / 4 * 100) + "%");
      cn.textContent = `Method ${i + 1} of 5`; ch.textContent = d.h; cm.textContent = d.m; cu.textContent = d.u;
      layers.forEach(l => l.classList.toggle("is-on", +l.dataset.m === i));
      stops.forEach((s, k) => s.setAttribute("aria-pressed", k === i));
      if (i === 4 && !reduce && !raf) { t0 = 0; raf = requestAnimationFrame(tick); }
    }
    const halt = () => { clearInterval(demo); demo = 0; };
    range.addEventListener("input", () => { played = true; halt(); set(+range.value); });
    ["pointerdown", "keydown", "touchstart"].forEach(ev => root.addEventListener(ev, halt, { passive: true })); let rest = false; card.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") rest = true; }); card.addEventListener("pointerleave", () => { rest = false; });
    const mq = matchMedia("(max-width:860px)");
    const seat = () => { root.prepend(bar); field.after(card); };
    mq.addEventListener("change", seat); seat();
    set(0);
    /* the card takes the height of its longest text, so nothing below it moves when the method changes */
    const fit = () => { const k = cur < 0 ? 0 : cur, put = d => { ch.textContent = d.h; cm.textContent = d.m; cu.textContent = d.u; }; card.setAttribute("aria-live", "off"); card.style.minHeight = "0px"; let m = 0; M.forEach(d => { put(d); m = Math.max(m, card.offsetHeight); }); put(M[k]); card.style.minHeight = m + "px"; card.setAttribute("aria-live", "polite"); };
    fit(); addEventListener("resize", fit); addEventListener("load", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    if (!reduce && "IntersectionObserver" in window) {
      new IntersectionObserver((es, ob) => { es.forEach(e => { if (e.isIntersecting && !played) { played = true; ob.disconnect(); let i = 0; demo = setInterval(() => { if (rest) return; i++; set(i); if (i >= 4) halt(); }, 8000); } }); }, { threshold: .45 }).observe(root);
    }
  });
}
