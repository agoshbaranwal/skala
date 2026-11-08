/* Triviw — the streak fire (8 Nov 2026). Load after ui.js, before more.js.
 *
 * His brief: no face; character comes from movement, many small motions, extremely
 * polished, in the range of the best streak fires (docs/FIRE-BRIEF.md). Every layer runs
 * on its own clock (durations that never line up), and small gestures come at random,
 * so it never visibly loops. Transform and opacity only.
 *
 *   const f = Triviw.Flame.create({ size: 160, state: "lit" });   // lit, dozing, frozen, broken
 *   el.append(f.el);
 *   f.set("dozing");        // posture, colour and tempo change smoothly
 *   await f.extend();       // the day's celebration: crouch, launch, settle, sparks
 *   await f.milestone();    // bigger: longer crouch, a colour wipe, a double burst
 *   await f.freeze();       // ice grows from the base and the flame slows to a stop
 *   await f.thaw();         // the ice cracks and falls away, the flame relights
 *   f.destroy();            // stops its timers
 *   Triviw.Flame.icon(state, size)   // a light copy for small places: CSS only, no timers
 */
(function (root) {
  "use strict";
  const T = root.Triviw;
  if (!T) throw new Error("Triviw: load ui.js before flame.js");
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  const SHAPES = {
    outer: "M100 222C54 222 34 192 36 160C38 130 56 112 66 90C70 106 78 114 86 118C82 94 90 66 108 42C112 66 128 82 140 100C152 116 166 134 164 166C162 198 142 222 100 222Z",
    mid: "M100 216C66 216 52 194 54 170C56 148 70 136 76 120C80 132 86 138 92 140C90 122 96 100 110 82C114 100 126 112 134 126C142 138 150 152 148 174C146 198 130 216 100 216Z",
    inner: "M100 211C76 211 66 196 68 178C70 162 80 154 85 142C89 152 94 156 99 157C99 143 104 128 113 116C118 132 127 142 131 154C135 165 137 176 135 188C133 202 121 211 100 211Z",
    core: "M100 206C86 206 80 197 81 186C82 177 88 171 91 164C94 170 97 172 100 172C101 164 104 156 109 150C112 160 117 166 119 173C121 180 121 187 119 194C117 201 110 206 100 206Z",
    tl: "M60 124C47 105 47 84 56 64C60 84 70 97 86 106Z",
    tr: "M144 118C157 101 161 80 154 58C148 78 136 91 120 99Z",
    tt: "M97 80C90 56 95 30 112 8C112 31 121 50 131 72Z",
    shine: "M58 170C57 152 64 139 71 129"
  };
  const PALETTES = {
    lit: ["#FF4D2E", "#FF8A1F", "#FFA21F", "#FFD23F", "#FFF4B8", "#FFB547"],
    dozing: ["#C3BBD3", "#D3CCE0", "#DAD4E5", "#E7E3EF", "#F5F3F9", "#D9D3E4"],
    frozen: ["#3D8BFF", "#5FB6FF", "#8FD2FF", "#B9E4FF", "#E6F6FF", "#7CCBFF"],
    broken: ["#8E879F", "#A7A0B6", "#B9B3C6", "#CFCADA", "#E3E0EA", "#B8B2C6"]
  };
  const EMBER_COLORS = ["#FFB627", "#FF7A1F", "#FFE066"];

  function el(tag, attrs, kids) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    (kids || []).forEach((c) => c && n.appendChild(c));
    return n;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  // Effects scale and turn about their own centre, not the picture's corner.
  function own(n) { n.style.transformBox = "fill-box"; n.style.transformOrigin = "center"; return n; }
  const reduced = () => root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function build(k, lite) {
    const g = (cls, kids, extra) => el("g", Object.assign({ class: cls }, extra || {}), kids);
    const path = (d, cls, fill) => el("path", { d: d, class: cls || "", fill: fill });
    const defs = el("defs", null, [
      el("linearGradient", { id: "fo" + k, x1: "0", y1: "0", x2: "0", y2: "1" }, [el("stop", { offset: "0", class: "s1" }), el("stop", { offset: "1", class: "s2" })]),
      el("radialGradient", { id: "fg" + k, cx: "50%", cy: "72%", r: "55%" }, [el("stop", { offset: "0", class: "g1" }), el("stop", { offset: "1", class: "g2" })]),
      el("clipPath", { id: "fc" + k }, [el("rect", { class: "fl-cliprect", x: "0", y: "0", width: "200", height: "240" })]),
      el("clipPath", { id: "fb" + k }, [path(SHAPES.outer)])
    ]);
    const outerFill = "url(#fo" + k + ")";
    const body = g("fl-body", [
      g("fl-t fl-tl", [path(SHAPES.tl, "", outerFill)]),
      g("fl-t fl-tr", [path(SHAPES.tr, "", outerFill)]),
      g("fl-t fl-tt", [path(SHAPES.tt, "", outerFill)]),
      g("fl-outer", [path(SHAPES.outer, "", outerFill)]),
      g("fl-mid", [path(SHAPES.mid, "p-mid")]),
      g("fl-inner", [path(SHAPES.inner, "p-inner")]),
      g("fl-core", [path(SHAPES.core, "p-core")]),
      el("path", { d: SHAPES.shine, class: "fl-shine", fill: "none", stroke: "#FFFFFF", "stroke-width": "6", "stroke-linecap": "round" })
    ]);
    // The ice: a pale copy of the body, grown from the base by a rising clip, with crystals and a glint.
    const ice = g("fl-ice", [
      g("", [
        path(SHAPES.outer, "", "#BFE6FF"),
        path(SHAPES.mid, "", "#D8F0FF"),
        el("path", { d: "M62 140l20-20M58 162l10-10M140 132l-14 14M128 196l12-12M80 200l-8-8", stroke: "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", fill: "none", opacity: ".8" }),
        g("", [el("rect", { class: "fl-glint", x: "-90", y: "0", width: "56", height: "240", fill: "#FFFFFF", opacity: ".6" })], { "clip-path": "url(#fb" + k + ")" })
      ], { "clip-path": "url(#fc" + k + ")" })
    ]);
    const svg = el("svg", { viewBox: "0 0 200 240", class: "fl-svg", "aria-hidden": "true", focusable: "false" }, [
      defs,
      g("fl-scene", [
        el("ellipse", { class: "fl-glow", cx: "100", cy: "172", rx: "100", ry: "74", fill: "url(#fg" + k + ")" }),
        el("ellipse", { class: "fl-shadow", cx: "100", cy: "226", rx: "48", ry: "7", fill: "#17122B" }),
        g("fl-gesture", [g("fl-root", [g("fl-breath", [g("fl-wobble", [body])])])]),
        ice,
        lite ? null : g("fl-heat", [
          el("path", { class: "fl-h fl-h1", d: "M104 36c-5-6 5-10 0-16s5-10 0-16", fill: "none", "stroke-width": "2.4", "stroke-linecap": "round" }),
          el("path", { class: "fl-h fl-h2", d: "M118 48c-4-5 4-8 0-13s4-8 0-13", fill: "none", "stroke-width": "2", "stroke-linecap": "round" })]),
        g("fl-fx")
      ])
    ]);
    return svg;
  }

  function create(o) {
    o = o || {};
    const k = "f" + (++uid), size = o.size || 120, lite = !!o.lite;
    const wrap = document.createElement("span");
    wrap.className = "ru-flame" + (lite ? " lite" : "");
    wrap.style.width = size + "px";
    wrap.style.height = Math.round(size * 1.2) + "px";
    const svg = build(k, lite);
    wrap.appendChild(svg);
    const q = (s) => svg.querySelector(s);
    const fx = q(".fl-fx"), gesture = q(".fl-gesture"), scene = q(".fl-scene"), tt = q(".fl-tt"), clip = q(".fl-cliprect");
    let state = null, timers = [], alive = true, busy = false;
    const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter((x) => x !== t); if (alive) fn(); }, ms); timers.push(t); return t; };
    const anim = (node, frames, opts) => (node && node.animate && !reduced() ? node.animate(frames, opts) : null);
    const done = (a) => (a ? a.finished.catch(() => {}) : Promise.resolve());

    function paint(name) {
      const p = PALETTES[name] || PALETTES.lit;
      wrap.style.setProperty("--fl-o1", p[0]); wrap.style.setProperty("--fl-o2", p[1]);
      wrap.style.setProperty("--fl-m", p[2]); wrap.style.setProperty("--fl-i", p[3]);
      wrap.style.setProperty("--fl-c", p[4]); wrap.style.setProperty("--fl-g", p[5]);
    }

    // ---- small things that happen now and then -----------------------------------------
    function ember(big) {
      if (!fx.isConnected) return;
      const r = big ? rnd(2.6, 3.6) : [1.4, 2, 2.6][Math.floor(Math.random() * 3)];
      const x = rnd(70, 130), y = rnd(70, 120);
      const c = own(el("circle", { cx: String(x), cy: String(y), r: String(r), fill: EMBER_COLORS[Math.floor(Math.random() * 3)] }));
      fx.appendChild(c);
      const dx = rnd(-10, 10), h = rnd(26, 46), dur = rnd(1200, 2200);
      const a = anim(c, [
        { transform: "translate(0,0) scale(1)", opacity: 0 },
        { transform: "translate(" + (dx * 0.4) + "px," + (-h * 0.3) + "px) scale(1)", opacity: 1, offset: 0.15 },
        { transform: "translate(" + (-dx * 0.5) + "px," + (-h * 0.65) + "px) scale(.7)", opacity: 0.9, offset: 0.6 },
        { transform: "translate(" + dx + "px," + (-h) + "px) scale(.2)", opacity: 0 }], { duration: dur, easing: "cubic-bezier(.2,.6,.4,1)" });
      if (a) a.onfinish = () => c.remove(); else c.remove();
    }
    // A small tip pinches off the top and rises away.
    function pinch() {
      if (!fx.isConnected) return;
      const d = own(el("path", { d: "M112 22c-3-7 0-13 4-18c0 6 3 10 2 15c-1 3-4 5-6 3z", fill: "var(--fl-o2)" }));
      fx.appendChild(d);
      const a = anim(d, [{ transform: "translate(0,0) scale(1)", opacity: 0.95 }, { transform: "translate(" + rnd(-3, 4) + "px,-16px) scale(.3)", opacity: 0 }], { duration: 640, easing: "ease-out" });
      if (a) a.onfinish = () => d.remove(); else d.remove();
    }
    // A gesture now and then: a stretch with a crouch first, a double flick, or a lean.
    function gestureOnce() {
      if (busy) return;
      const pick = Math.random();
      if (pick < 0.4) {
        anim(gesture, [{ transform: "scale(1,1)" }, { transform: "scale(1.06,.9)", offset: 0.22 }, { transform: "scale(.95,1.12)", offset: 0.5 }, { transform: "scale(1.02,.98)", offset: 0.78 }, { transform: "scale(1,1)" }], { duration: 760, easing: "ease-in-out" });
      } else if (pick < 0.7) {
        anim(tt, [{ transform: "scale(1,1)" }, { transform: "scale(.9,1.32) rotate(5deg)", offset: 0.25 }, { transform: "scale(1,.9)", offset: 0.5 }, { transform: "scale(.92,1.28) rotate(-4deg)", offset: 0.75 }, { transform: "scale(1,1)" }], { duration: 620, easing: "ease-in-out", composite: "add" });
        ember(true);
      } else {
        const side = Math.random() < 0.5 ? -1 : 1;
        anim(gesture, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + (side * 6) + "deg) scale(1.02,.98)", offset: 0.45 }, { transform: "rotate(" + (-side * 1.5) + "deg)", offset: 0.8 }, { transform: "rotate(0deg)" }], { duration: 1100, easing: "ease-in-out" });
      }
    }
    // At risk (late and not played): the flame dips now and then.
    function dip() {
      anim(q(".fl-wobble"), [{ opacity: 1, transform: "scale(1,1)" }, { opacity: 0.68, transform: "scale(.97,.9)", offset: 0.4 }, { opacity: 1, transform: "scale(1,1)" }], { duration: 260, easing: "ease-in-out" });
    }
    function loop() {
      timers.forEach(clearTimeout); timers = [];
      if (lite || reduced()) return;
      const s = state;
      if (s === "lit") {
        (function e() { ember(); later(e, rnd(600, 1800)); })();
        (function p() { later(() => { pinch(); p(); }, rnd(4000, 9000)); })();
        (function gst() { later(() => { gestureOnce(); gst(); }, rnd(6000, 12000)); })();
      } else if (s === "frozen") {
        (function tw() { later(() => { twinkle(); tw(); }, rnd(1200, 2600)); })();
      } else if (s === "dozing" || s === "risk") {
        (function e() { later(() => { ember(); e(); }, rnd(3500, 7000)); })();
        if (s === "risk") (function d() { later(() => { dip(); d(); }, rnd(1800, 4200)); })();
      }
    }

    function set(name) {
      if (name === state) return api;
      state = name;
      wrap.dataset.state = name;
      paint(name === "risk" ? "dozing" : name);
      if (name === "frozen") { clip.setAttribute("y", "0"); if (!deco.firstChild) [[28, 92, 10, 0], [174, 70, 12, 0], [180, 168, 8, 0], [20, 176, 9, 0], [100, -2, 8, 0]].forEach((f) => flake(f[0], f[1], f[2], f[3])); }
      else { clip.setAttribute("y", "240"); clearDeco(); }
      loop();
      return api;
    }

    function burst(n, spread, colors) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2), dist = spread * rnd(0.7, 1.15);
        const s = own(el("circle", { cx: "100", cy: "140", r: String(rnd(2.4, 4.6)), fill: (colors || EMBER_COLORS)[i % (colors || EMBER_COLORS).length] }));
        fx.appendChild(s);
        const x = Math.cos(a) * dist, y = Math.sin(a) * dist * 0.9 - 20;
        const an = anim(s, [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + x + "px," + y + "px) scale(.4)", opacity: 0 }], { duration: rnd(480, 640), delay: i * 15, easing: "cubic-bezier(.15,.7,.3,1)", fill: "backwards" });
        if (an) an.onfinish = () => s.remove(); else s.remove();
      }
      const ring = own(el("circle", { cx: "100", cy: "140", r: "60", fill: "none", stroke: (colors || EMBER_COLORS)[0], "stroke-width": "4" }));
      fx.appendChild(ring);
      const ra = anim(ring, [{ transform: "scale(.6)", opacity: 0.9 }, { transform: "scale(1.6)", opacity: 0 }], { duration: 560, easing: "ease-out" });
      if (ra) ra.onfinish = () => ring.remove(); else ring.remove();
    }

    // The day's celebration: crouch, launch with overshoot, settle, sparks, the camera breathes.
    async function extend(big) {
      if (state !== "lit") set("lit");
      if (reduced()) return;
      busy = true;
      const crouch = big ? 400 : 180;
      await done(anim(gesture, [{ transform: "scale(1,1)" }, { transform: "scale(1.12,.82)" }], { duration: crouch, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" }));
      anim(scene, [{ transform: "scale(1)" }, { transform: "scale(1.06)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 900, easing: "ease-out" });
      burst(big ? 14 : 12, big ? 88 : 72);
      if (big) later(() => burst(12, 110, ["#FFD23F", "#FFFFFF", "#FF8A1F"]), 220);
      for (let i = 0; i < 5; i++) later(() => ember(true), i * 70);
      await done(anim(gesture, [{ transform: "scale(1.12,.82)" }, { transform: "scale(1.35,1.35)" }], { duration: 260, easing: "cubic-bezier(.2,1.6,.4,1)", fill: "forwards" }));
      await done(anim(gesture, [{ transform: "scale(1.35,1.35)" }, { transform: "scale(.94,.94)", offset: 0.35 }, { transform: "scale(1.04,1.04)", offset: 0.7 }, { transform: "scale(1,1)" }], { duration: 620, easing: "ease-out" }));
      gesture.getAnimations && gesture.getAnimations().forEach((a) => a.cancel());
      busy = false;
    }
    async function milestone() {
      if (reduced()) { set("lit"); return; }
      // A bright wipe climbs the body first.
      const wipe = el("rect", { x: "0", y: "240", width: "200", height: "240", fill: "#FFF4B8", opacity: ".55" });
      const holder = el("g", { "clip-path": "url(#fb" + k + ")" }, [wipe]);
      q(".fl-body").appendChild(holder);
      anim(wipe, [{ transform: "translateY(0)" }, { transform: "translateY(-260px)" }], { duration: 700, easing: "ease-in-out", fill: "forwards" });
      later(() => holder.remove(), 760);
      await extend(true);
    }
    // Snowflakes that spin in around the ice and stay while it's frozen; twinkles on the ice.
    function flake(x, y, r, delay) {
      const arms = [0, 60, 120].map((a) => el("path", { transform: "rotate(" + a + ")", d: "M0 -" + r + "V" + r + "M-" + (r * 0.36) + " -" + (r * 0.7) + "L0 -" + (r * 0.4) + "L" + (r * 0.36) + " -" + (r * 0.7) + "M-" + (r * 0.36) + " " + (r * 0.7) + "L0 " + (r * 0.4) + "L" + (r * 0.36) + " " + (r * 0.7) }));
      const inner = own(el("g", { stroke: "#7CC8FF", "stroke-width": "2.4", "stroke-linecap": "round", fill: "none" }, arms));
      const g = el("g", { class: "fl-flake", transform: "translate(" + x + " " + y + ")" }, [inner]);
      deco.appendChild(g);
      anim(inner, [{ transform: "scale(0) rotate(-90deg)", opacity: 0 }, { transform: "scale(1.2) rotate(20deg)", opacity: 1, offset: 0.7 }, { transform: "scale(1) rotate(0deg)", opacity: 1 }], { duration: 520, delay: delay, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "backwards" });
      anim(inner, [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: rnd(14000, 22000), delay: delay + 520, iterations: Infinity, composite: "add" });
    }
    function twinkle() {
      if (state !== "frozen" || !deco.isConnected) return;
      const x = rnd(62, 138), y = rnd(110, 200), r = rnd(3, 5.5);
      const d4 = "M" + x + " " + (y - r * 2) + "Q" + (x + r * 0.3) + " " + (y - r * 0.3) + " " + (x + r * 2) + " " + y + "Q" + (x + r * 0.3) + " " + (y + r * 0.3) + " " + x + " " + (y + r * 2) + "Q" + (x - r * 0.3) + " " + (y + r * 0.3) + " " + (x - r * 2) + " " + y + "Q" + (x - r * 0.3) + " " + (y - r * 0.3) + " " + x + " " + (y - r * 2) + "Z";
      const t = own(el("path", { d: d4, fill: "#FFFFFF" }));
      deco.appendChild(t);
      const a = anim(t, [{ transform: "scale(0) rotate(0deg)", opacity: 0 }, { transform: "scale(1.15) rotate(45deg)", opacity: 1, offset: 0.45 }, { transform: "scale(0) rotate(90deg)", opacity: 0 }], { duration: 900, easing: "ease-in-out" });
      if (a) a.onfinish = () => t.remove(); else t.remove();
    }
    const deco = el("g", { class: "fl-deco" });
    scene.appendChild(deco);
    function clearDeco() { while (deco.firstChild) deco.firstChild.remove(); }

    // Ice grows from the base; the flame slows, then stops; a glint passes every few seconds.
    async function freeze() {
      set("lit");
      busy = true;
      if (reduced()) { set("frozen"); busy = false; return; }
      wrap.classList.add("cooling");
      clip.setAttribute("y", "240");
      wrap.dataset.state = "frozen";
      paint("frozen");
      await done(anim(clip, [{ transform: "translateY(0)" }, { transform: "translateY(-240px)" }], { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }));
      clip.setAttribute("y", "0");
      clip.getAnimations && clip.getAnimations().forEach((a) => a.cancel());
      anim(gesture, [{ transform: "translateX(0)" }, { transform: "translateX(-2.5px)", offset: 0.2 }, { transform: "translateX(2.5px)", offset: 0.4 }, { transform: "translateX(-1.5px)", offset: 0.6 }, { transform: "translateX(1px)", offset: 0.8 }, { transform: "translateX(0)" }], { duration: 420 });
      burst(10, 70, ["#BFE6FF", "#FFFFFF", "#7CCBFF"]);
      [[28, 92, 10, 0], [174, 70, 12, 90], [180, 168, 8, 180], [20, 176, 9, 260], [100, -2, 8, 340]].forEach((f) => flake(f[0], f[1], f[2], f[3]));
      wrap.classList.remove("cooling");
      state = "frozen";
      loop();
      busy = false;
    }
    async function thaw() {
      busy = true;
      if (!reduced()) {
        anim(gesture, [{ transform: "rotate(0)" }, { transform: "rotate(-3deg)", offset: 0.25 }, { transform: "rotate(3deg)", offset: 0.5 }, { transform: "rotate(-2deg)", offset: 0.75 }, { transform: "rotate(0)" }], { duration: 360 });
        burst(8, 80, ["#BFE6FF", "#FFFFFF", "#8FD2FF"]);
        [...deco.querySelectorAll(".fl-flake > g")].forEach((f, i) => anim(f, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2) rotate(120deg)" }], { duration: 380, delay: i * 30, fill: "forwards", composite: "add" }));
        await done(anim(clip, [{ transform: "translateY(0)" }, { transform: "translateY(240px)" }], { duration: 420, easing: "ease-in", fill: "forwards" }));
        clip.getAnimations && clip.getAnimations().forEach((a) => a.cancel());
      }
      state = null;
      set("lit");
      busy = false;
      await extend();
    }
    // A broken streak: a few failing flickers, a curl of smoke, a grey ember left.
    async function breakDown() {
      busy = true;
      if (!reduced()) {
        await done(anim(q(".fl-wobble"), [{ opacity: 1, transform: "scale(1)" }, { opacity: 0.6, transform: "scale(.9,.8)", offset: 0.25 }, { opacity: 0.85, transform: "scale(.95,.92)", offset: 0.45 }, { opacity: 0.35, transform: "scale(.8,.6)", offset: 0.75 }, { opacity: 1, transform: "scale(.55,.45)" }], { duration: 1200, easing: "ease-in", fill: "forwards" }));
        const smoke = el("path", { d: "M100 150c-10-14 10-22 0-36s10-22 0-36", fill: "none", stroke: "#8E879F", "stroke-width": "5", "stroke-linecap": "round", opacity: ".5" });
        fx.appendChild(smoke);
        const sa = anim(smoke, [{ transform: "translateY(0)", opacity: 0.55 }, { transform: "translateY(-40px)", opacity: 0 }], { duration: 1500, easing: "ease-out" });
        if (sa) sa.onfinish = () => smoke.remove(); else smoke.remove();
      }
      set("broken");
      busy = false;
    }
    function tap() {
      if (busy || reduced()) return;
      anim(gesture, [{ transform: "scale(1,1)" }, { transform: "scale(1.08,.9)", offset: 0.18 }, { transform: "scale(.94,1.12)", offset: 0.45 }, { transform: "scale(1.02,.98)", offset: 0.75 }, { transform: "scale(1,1)" }], { duration: 480, easing: "ease-out" });
      if (state === "lit") for (let i = 0; i < 3; i++) later(() => ember(true), i * 60);
    }
    function destroy() { alive = false; timers.forEach(clearTimeout); timers = []; }

    const api = { el: wrap, set: set, extend: () => extend(false), milestone: milestone, freeze: freeze, thaw: thaw, breakDown: breakDown, tap: tap, destroy: destroy, get state() { return state; } };
    // Timers stop by themselves once the flame leaves the page.
    if (root.MutationObserver) {
      const watch = () => { if (!wrap.isConnected && alive && wrap.dataset.seen) destroy(); else if (wrap.isConnected) wrap.dataset.seen = "1"; };
      later(function check() { watch(); if (alive) later(check, 2000); }, 2000);
    }
    set(o.state || "lit");
    return api;
  }

  T.Flame = { create: create, icon: (state, size) => create({ state: state, size: size, lite: true }) };
})(typeof globalThis !== "undefined" ? globalThis : this);
