/* Triviw — the streak fire: the jelly (his pick C, 9 Nov 2026: "go with the jelly fire. Polish
 * it. Make a better animation, more realistic. The animation duration can be longer. Make all the
 * necessary versions of the animation. Also the freezing part."). Load after ui.js, before more.js.
 *
 * A soft-bodied flame of glossy goo with a bold outline. Its outline is a ring of springs, so a
 * squash, a hop or a poke ripples round it like real jelly; blobs rise off the tip and pinch
 * away; bubbles climb inside and pop near the top; the bright core lags the body; drops that fall
 * splat on the ground and are drawn back in. Every mood changes smoothly, and every moment is a
 * short scene with anticipation, action and follow-through.
 *
 *   const f = Triviw.Flame.create({ size: 200, state: "lit" });  // lit, dozing, risk, frozen, broken
 *   host.append(f.el);
 *   f.set("risk");          // a mood: posture, colour and tempo
 *   await f.extend();       // +1 day: squash, launch, burst, drops fall and splat     (~2.5 s)
 *   await f.milestone();    // a milestone: bigger, a gold wash, two bursts, a ring     (~3.8 s)
 *   await f.freeze();       // a freeze is used: ice climbs from the base, it stops   (~2.4 s)
 *   await f.thaw();         // the ice cracks and falls away, the flame comes back    (~1.7 s)
 *   await f.breakDown();    // the streak ended: it sputters, sags, greys, smokes     (~2.9 s)
 *   await f.relight();      // from a grey ember to a new flame                       (~1.9 s)
 *   f.tap(); f.destroy();
 *   Triviw.Flame.icon(state, size)              // a still jelly for small places (CSS breath only)
 *   Triviw.Flame.paint(ctx, cx, baseY, h, st)   // a still jelly on a canvas (the share card)
 *
 * Moments resolve on a timer too, so a page that draws no frames never waits on them. */
(function (root) {
  "use strict";
  const T = root.Triviw;
  if (!T) throw new Error("Triviw: load ui.js before flame.js");
  const NS = "http://www.w3.org/2000/svg", TAU = Math.PI * 2;

  // ---- small helpers -----------------------------------------------------------------------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const f1 = (n) => Math.round(n * 10) / 10;
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); }
  function noise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
  const HEX = {};
  function hex(c) { if (HEX[c]) return HEX[c]; const n = parseInt(c.slice(1), 16); return (HEX[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  function mix(a, b, t) { const A = typeof a === "string" ? hex(a) : a, B = typeof b === "string" ? hex(b) : b; t = clamp(t, 0, 1); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]; }
  const rgb = (c) => "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  let uid = 0;

  // Points round a teardrop flame, tip first, clockwise; f(v, side, i) nudges each by [dx, dy].
  // v is the height on the flame: 0 at the base, 1 at the tip.
  function teardrop(cx, by, w, h, n, f) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, s = Math.sin(a / 2);
      const sx = (Math.sin(a) * Math.pow(Math.abs(s), 1.4)) / 0.69, v = (1 + Math.cos(a)) / 2;
      let x = cx + (sx * w) / 2, y = by - v * h;
      if (f) { const d = f(v, sx >= 0 ? 1 : -1, i); x += d[0]; y += d[1]; }
      pts.push([x, y]);
    }
    return pts;
  }
  // A smooth closed path through points (Catmull-Rom as cubic curves).
  function pathOf(p) {
    const n = p.length;
    let d = "M" + f1(p[0][0]) + " " + f1(p[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += "C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " + f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
    }
    return d + "Z";
  }
  function star(cx, cy, r) {
    const q = r * 0.26;
    return "M" + f1(cx) + " " + f1(cy - r) + "Q" + f1(cx + q) + " " + f1(cy - q) + " " + f1(cx + r) + " " + f1(cy) + "Q" + f1(cx + q) + " " + f1(cy + q) + " " + f1(cx) + " " + f1(cy + r) + "Q" + f1(cx - q) + " " + f1(cy + q) + " " + f1(cx - r) + " " + f1(cy) + "Q" + f1(cx - q) + " " + f1(cy - q) + " " + f1(cx) + " " + f1(cy - r) + "Z";
  }
  function flake(cx, cy, r) {
    let d = "";
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU, ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r, bx = cx + Math.cos(a) * r * 0.55, by = cy + Math.sin(a) * r * 0.55;
      d += "M" + f1(cx) + " " + f1(cy) + "L" + f1(ex) + " " + f1(ey) + "M" + f1(bx) + " " + f1(by) + "L" + f1(bx + Math.cos(a + 0.8) * r * 0.3) + " " + f1(by + Math.sin(a + 0.8) * r * 0.3) + "M" + f1(bx) + " " + f1(by) + "L" + f1(bx + Math.cos(a - 0.8) * r * 0.3) + " " + f1(by + Math.sin(a - 0.8) * r * 0.3);
    }
    return d;
  }

  // ---- colours: the body bottom to top, the core, the outline, the glow --------------------
  const PAL = {
    fire: { body: ["#FF2F6D", "#FF5A36", "#FF8F1F", "#FFB21E"], core: ["#FFC93C", "#FFE38A", "#FFF6CF"], line: "#3E0B4A", glow: "#FF8A3D" },
    doze: { body: ["#D7638A", "#E1856C", "#E9A262", "#EEBB66"], core: ["#F3D37A", "#F6E2A8", "#FBF1D8"], line: "#4B2C57", glow: "#FFB98A" },
    risk: { body: ["#E5204B", "#EF3F2B", "#F4641C", "#F7851F"], core: ["#FFAD36", "#FFCF70", "#FFEAB8"], line: "#3E0B4A", glow: "#FF5A2E" },
    ice: { body: ["#2F7DD1", "#4A9BE6", "#6FB8F2", "#A8E0FF"], core: ["#D8F2FF", "#EEF9FF", "#FFFFFF"], line: "#0E2A57", glow: "#8FCBFF" },
    ash: { body: ["#8C859D", "#9A94AB", "#ABA5BC", "#BCB7CB"], core: ["#C9A49A", "#D6CCD8", "#E5E2EC"], line: "#4A4458", glow: "#B8B2C6" },
    gold: { body: ["#FFB21E", "#FFCC3D", "#FFE27A", "#FFF4C2"], core: ["#FFFFFF", "#FFFFFF", "#FFFFFF"], line: "#5A2300", glow: "#FFD23F" }
  };
  // What each mood aims for: size, flicker, blobs a second, bubbles, breath, tip lean, colours.
  const MOOD = {
    lit: { sc: 1, flick: 1, rate: 2.6, bub: 1, breath: 0.022, bs: 2.0, lean: 0, doze: 0, risk: 0, ice: 0, ash: 0 },
    dozing: { sc: 0.8, flick: 0.32, rate: 0, bub: 0.35, breath: 0.045, bs: 0.85, lean: 4.5, doze: 1, risk: 0, ice: 0, ash: 0 },
    risk: { sc: 0.78, flick: 1.3, rate: 0.7, bub: 0.6, breath: 0.03, bs: 3.2, lean: 0, doze: 0.25, risk: 1, ice: 0, ash: 0 },
    frozen: { sc: 0.97, flick: 0, rate: 0, bub: 0, breath: 0, bs: 0, lean: 0, doze: 0, risk: 0, ice: 1, ash: 0 },
    broken: { sc: 0.44, flick: 0.1, rate: 0, bub: 0, breath: 0.035, bs: 0.6, lean: 0, doze: 0, risk: 0, ice: 0, ash: 1 }
  };

  // One clock for every live flame on the page.
  const LIVE = new Set();
  let raf = 0, last = 0;
  function loop(now) {
    raf = 0;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    LIVE.forEach((f) => {
      if (!f.el.isConnected) { if (f.seenOnPage) f.destroy(); return; }
      f.seenOnPage = true;
      if (dt > 0) { try { f.step(dt); } catch (e) { if (!f.failed) { f.failed = true; console.error(e); } } }
    });
    if (LIVE.size) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && LIVE.size) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function spring(s, k, c, dt) { s.v += (-k * (s.x - s.t) - c * s.v) * dt; s.x += s.v * dt; }

  // ---- the live flame ----------------------------------------------------------------------
  function Jelly(opts) {
    opts = opts || {};
    const k = ++uid, lite = !!opts.lite, size = opts.size || 160;
    this.lite = lite;
    this.still = !!opts.still || !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    this.state = MOOD[opts.state] ? opts.state : "lit";
    this.el = document.createElement("span");
    this.el.className = "ru-flame ru-jelly";
    this.el.dataset.state = this.state;
    this.el.style.width = Math.round(size * 0.84) + "px";
    this.el.style.height = Math.round(size) + "px";
    this.el.setAttribute("aria-hidden", "true");
    const svg = el("svg", { viewBox: "0 0 100 120", class: "fl-svg", overflow: "visible" });
    this.el.appendChild(svg);
    const defs = el("defs", null, svg);
    // The goo: blur, then a hard alpha edge, then a bold outline from a grown copy.
    const goo = el("filter", { id: "jg" + k, x: "-50%", y: "-50%", width: "200%", height: "200%", "color-interpolation-filters": "sRGB" }, defs);
    el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: lite ? "2.6" : "3.2", result: "b" }, goo);
    el("feColorMatrix", { in: "b", type: "matrix", values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 34 -14", result: "g" }, goo);
    el("feGaussianBlur", { in: "g", stdDeviation: size < 90 ? "1.2" : "1.55", result: "gb" }, goo);
    el("feColorMatrix", { in: "gb", type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 28 -1.5", result: "d" }, goo);
    this.lineFlood = el("feFlood", { "flood-color": PAL.fire.line, result: "fc" }, goo);
    el("feComposite", { in: "fc", in2: "d", operator: "in", result: "ol" }, goo);
    const mg = el("feMerge", null, goo); el("feMergeNode", { in: "ol" }, mg); el("feMergeNode", { in: "g" }, mg);
    const goo2 = el("filter", { id: "jc" + k, x: "-50%", y: "-50%", width: "200%", height: "200%", "color-interpolation-filters": "sRGB" }, defs);
    el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "2.4", result: "b" }, goo2);
    el("feColorMatrix", { in: "b", type: "matrix", values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -12" }, goo2);
    const soft = el("filter", { id: "js" + k, x: "-80%", y: "-80%", width: "260%", height: "260%" }, defs);
    el("feGaussianBlur", { stdDeviation: "2.2" }, soft);
    // Colours run up the flame by height, so tongues and blobs match the body they leave.
    const grad = el("linearGradient", { id: "jb" + k, gradientUnits: "userSpaceOnUse", x1: "0", y1: "110", x2: "0", y2: "12" }, defs);
    this.grad = grad;
    this.stops = [0, 1, 2, 3, 4, 5, 6, 7].map((o) => el("stop", { offset: String(f1((o / 7) * 100) / 100) }, grad));
    const cgrad = el("linearGradient", { id: "jk" + k, gradientUnits: "userSpaceOnUse", x1: "0", y1: "108", x2: "0", y2: "50" }, defs);
    this.cgrad = cgrad;
    this.cstops = [0, 0.6, 1].map((o) => el("stop", { offset: String(o) }, cgrad));
    const glowG = el("radialGradient", { id: "jw" + k }, defs);
    this.glowStop = el("stop", { offset: "0" }, glowG);
    this.glowEdge = el("stop", { offset: "1", "stop-opacity": "0", "stop-color": "#FF8A3D" }, glowG);
    const sheen = el("linearGradient", { id: "jh" + k, x1: "0", y1: "0", x2: "1", y2: "1" }, defs);
    el("stop", { offset: "0", "stop-color": "#FFFFFF", "stop-opacity": "0.9" }, sheen);
    el("stop", { offset: "0.45", "stop-color": "#FFFFFF", "stop-opacity": "0.15" }, sheen);
    el("stop", { offset: "1", "stop-color": "#FFFFFF", "stop-opacity": "0" }, sheen);
    const clip = el("clipPath", { id: "jx" + k }, defs);
    this.clipPath = el("path", null, clip);

    this.glow = el("ellipse", { fill: "url(#jw" + k + ")", cx: "50", cy: "76" }, svg);
    this.shadow = el("ellipse", { cx: "50", cy: "113", ry: "3.3", fill: "#2A0A30", opacity: "0.15" }, svg);
    this.ring = el("ellipse", { cx: "50", cy: "110", fill: "none", stroke: "#FFB21E", "stroke-width": "2.5", opacity: "0" }, svg);
    this.smokeG = el("g", { filter: "url(#js" + k + ")" }, svg);
    this.wob = el("g", null, svg);
    this.outerG = el("g", { filter: "url(#jg" + k + ")" }, this.wob);
    this.coreG = el("g", { filter: "url(#jc" + k + ")" }, this.wob);
    this.detail = el("g", { "clip-path": "url(#jx" + k + ")" }, this.wob);
    this.fx = el("g", null, this.wob);
    const bodyFill = "url(#jb" + k + ")";
    this.tongues = [el("path", { fill: bodyFill }, this.outerG), el("path", { fill: bodyFill }, this.outerG)];
    this.body = el("path", { fill: bodyFill }, this.outerG);
    this.blobs = Array.from({ length: lite ? 6 : 20 }, () => ({ e: el("ellipse", { rx: "0", ry: "0" }, this.outerG), on: false }));
    this.core = el("path", { fill: "url(#jk" + k + ")" }, this.coreG);
    this.cblobs = Array.from({ length: lite ? 2 : 6 }, () => ({ e: el("ellipse", { rx: "0", ry: "0" }, this.coreG), on: false }));
    this.bubbles = lite ? [] : Array.from({ length: 10 }, () => ({ e: el("circle", { r: "0", fill: "#FFFFFF" }, this.detail), on: false }));
    this.sheen = el("rect", { x: "0", y: "0", width: "100", height: "120", fill: "url(#jh" + k + ")", opacity: "0" }, this.detail);
    this.band = el("rect", { x: "-30", y: "-20", width: "14", height: "170", fill: "#FFFFFF", opacity: "0" }, this.detail);
    this.cracks = [0, 1, 2].map(() => el("path", { fill: "none", stroke: "#FFFFFF", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "60", "stroke-dashoffset": "60", opacity: "0" }, this.detail));
    this.gloss = el("ellipse", { fill: "#FFFFFF" }, this.fx);
    this.dot = el("circle", { fill: "#FFFFFF" }, this.fx);
    this.flakes = lite ? [] : Array.from({ length: 6 }, () => el("path", { fill: "none", stroke: "#FFFFFF", "stroke-width": "1.25", "stroke-linecap": "round", opacity: "0" }, this.fx));
    this.sparks = lite ? [] : Array.from({ length: 12 }, () => ({ e: el("path", { opacity: "0" }, svg), on: false }));
    this.shards = lite ? [] : Array.from({ length: 10 }, () => ({ e: el("polygon", { points: "-2.4,-1.6 2.6,-1 1.4,2.2 -1.8,1.6", fill: "#CFEBFF", stroke: "#FFFFFF", "stroke-width": "0.6", opacity: "0" }, svg), on: false }));
    this.confetti = lite ? [] : Array.from({ length: 14 }, () => ({ e: el("circle", { r: "0", stroke: PAL.fire.line, "stroke-width": "0.9" }, svg), on: false }));
    this.smoke = lite ? [] : Array.from({ length: 7 }, () => ({ e: el("circle", { r: "0", fill: "#A39DB3" }, this.smokeG), on: false }));

    // The body: a ring of springs that chases a moving teardrop.
    this.N = lite ? 18 : 30;
    this.nodes = [];
    this.t = Math.random() * 40;
    this.seed = Math.random() * 100;
    const m = MOOD[this.state];
    this.p = Object.assign({}, m); // the mood as it is now; it eases towards MOOD[state]
    this.sc = { x: m.sc, v: 0, t: m.sc };
    this.sx = { x: 1, v: 0, t: 1 };
    this.sy = { x: 1, v: 0, t: 1 };
    this.lean = { x: m.lean, v: 0, t: m.lean };
    this.lag = { x: 0, v: 0, t: 0 };
    this.tl = [{ x: 0, v: 0, t: 0 }, { x: 0, v: 0, t: 0 }];
    this.coreBoost = { x: 1, v: 0, t: 1 };
    this.pulse = { x: 1, v: 0, t: 1 };
    this.front = { ice: m.ice, ash: m.ash, gold: 0 };
    this.frontT = { ice: m.ice, ash: m.ash, gold: 0 };
    this.acc = 0; this.bacc = 0; this.cacc = 0;
    this.nextGesture = rnd(3, 7);
    this.scene = null;
    this.shake = 0;
    this.bandT = -1;
    const rest = this.restShape();
    for (let i = 0; i < this.N; i++) this.nodes.push({ x: rest[i][0], y: rest[i][1], vx: 0, vy: 0 });
    this.draw(0);
    if (!this.still) { LIVE.add(this); wake(); }
  }

  Jelly.prototype.restShape = function () {
    const sc = this.sc.x, W = 54 * sc * this.sx.x, H = 96 * sc * this.sy.x, t = this.t, p = this.p;
    const fl = p.flick * this.ts(), lean = this.lean.x, seed = this.seed;
    return teardrop(50, 108, W, H, this.N, (v, side) => {
      const a = Math.sin(v * 6.2 + t * 4.4 + side * 0.9 + seed) * 2.2 + noise(t * 1.7 + side * 3.1 + v * 2.3 + seed) * 1.5;
      const out = Math.max(0, a) * v * fl * 0.8;
      return [lean * v * v + side * out, v > 0.84 ? -Math.abs(a) * fl * 0.7 : 0];
    });
  };
  // Time runs slower as ice climbs, and stops when it's frozen through.
  Jelly.prototype.ts = function () { return 1 - ease(this.front.ice); };

  Jelly.prototype.set = function (state) {
    if (!MOOD[state]) return;
    this.state = state;
    this.el.dataset.state = state;
    const m = MOOD[state];
    this.sc.t = m.sc; this.lean.t = m.lean;
    this.frontT.ice = m.ice; this.frontT.ash = m.ash;
    if (this.still) {
      this.p = Object.assign({}, m); this.sc.x = m.sc; this.lean.x = m.lean;
      this.front.ice = m.ice; this.front.ash = m.ash; this.front.gold = 0;
      this.snap(); this.draw(0);
    }
  };
  Jelly.prototype.snap = function () {
    const rest = this.restShape();
    this.nodes.forEach((n, i) => { n.x = rest[i][0]; n.y = rest[i][1]; n.vx = n.vy = 0; });
  };

  // A scene: a timeline of steps, resolved by the clock or, if no frames come, by a timer.
  Jelly.prototype.play = function (kind, dur, to) {
    if (this.scene && this.scene.resolve) this.scene.resolve();
    this.scene = null;
    return new Promise((resolve) => {
      if (this.still || this.dead) {
        this.set(to);
        setTimeout(resolve, this.dead ? 0 : 450);
        return;
      }
      let done = false;
      const finish = () => { if (done) return; done = true; if (this.scene && this.scene.kind === kind) { this.scene = null; this.set(to); } resolve(); };
      this.scene = { kind: kind, t: 0, dur: dur, fired: {}, to: to, resolve: finish };
      setTimeout(finish, dur * 1000 + 160);
      wake();
    });
  };
  Jelly.prototype.once = function (name, at) {
    const s = this.scene;
    if (!s || s.fired[name] || s.t < at) return false;
    s.fired[name] = true;
    return true;
  };

  Jelly.prototype.extend = function () { this.set("lit"); return this.play("extend", 2.5, "lit"); };
  Jelly.prototype.milestone = function () { this.set("lit"); return this.play("milestone", 3.8, "lit"); };
  Jelly.prototype.freeze = function () { return this.play("freeze", 2.4, "frozen"); };
  Jelly.prototype.thaw = function () { return this.play("thaw", 1.7, "lit"); };
  Jelly.prototype.breakDown = function () { return this.play("break", 2.9, "broken"); };
  Jelly.prototype.relight = function () { return this.play("relight", 1.9, "lit"); };
  Jelly.prototype.tap = function () {
    if (this.still) return;
    if (this.state === "frozen" || this.state === "broken") { this.pulse.v -= 1.4; wake(); return; }
    this.sy.v -= 2.2; this.sx.v += 1.4;
    this.nodes.forEach((n) => { n.vx += (n.x - 50) * rnd(1.5, 3); n.vy += rnd(-14, 14); });
    for (let j = 0; j < 2; j++) this.drop(this.nodes[0].x, this.nodes[0].y + 6, rnd(-35, 35), rnd(-70, -50), rnd(2.2, 3));
    wake();
  };
  Jelly.prototype.destroy = function () {
    this.dead = true;
    LIVE.delete(this);
    if (this.scene && this.scene.resolve) this.scene.resolve();
  };

  // ---- particles ---------------------------------------------------------------------------
  function take(pool) { for (let i = 0; i < pool.length; i++) if (!pool[i].on) return pool[i]; return null; }
  Jelly.prototype.rise = function (x, y, r0, vx, vy, life, burst) {
    const b = take(this.blobs);
    if (b) Object.assign(b, { on: true, kind: "rise", x: x, y: y, vx: vx, vy: vy, r0: r0, age: 0, life: life, burst: burst || 0, g: burst ? 230 : -18, dying: false });
  };
  Jelly.prototype.drop = function (x, y, vx, vy, r) {
    const b = take(this.blobs);
    if (b) Object.assign(b, { on: true, kind: "drop", x: x, y: y, vx: vx, vy: vy, r0: r, age: 0, life: 3, g: 240, burst: 0 });
  };
  Jelly.prototype.sparkle = function (x, y, r, col, life) {
    const s = take(this.sparks);
    if (!s) return;
    Object.assign(s, { on: true, x: x, y: y, r: r, age: 0, life: life || 0.9 });
    s.e.setAttribute("fill", col || "#FFB21E");
  };
  Jelly.prototype.burst = function (x, y, n, sp, spread) {
    for (let j = 0; j < n; j++) {
      const a = -Math.PI / 2 + (j / Math.max(1, n - 1) - 0.5) * (spread || 2.4) + rnd(-0.12, 0.12), s = sp * rnd(0.75, 1.15);
      this.drop(x, y, Math.cos(a) * s, Math.sin(a) * s, rnd(2.8, 4));
    }
  };
  Jelly.prototype.puff = function () {
    const s = take(this.smoke), tip = this.nodes[0];
    if (s) Object.assign(s, { on: true, x: tip.x + rnd(-2, 2), y: tip.y + 4, vx: rnd(-4, 4), vy: rnd(-22, -16), r: rnd(1.8, 2.6), age: 0, life: rnd(1.6, 2.2), ph: rnd(0, TAU) });
  };

  // ---- the scenes --------------------------------------------------------------------------
  Jelly.prototype.direct = function (dt) {
    const s = this.scene;
    if (!s) return;
    s.t += dt;
    const t = s.t, tip = this.nodes[0];
    if (s.kind === "extend") {
      if (this.once("crouch", 0)) { this.sy.t = 0.8; this.sx.t = 1.16; this.coreBoost.t = 1.3; }
      if (this.once("launch", 0.32)) {
        this.sy.t = 1.3; this.sx.t = 0.88; this.sy.v += 3;
        this.rise(tip.x, tip.y + 8, 8, 0, -150, 0.46, 7);
      }
      if (this.once("settle", 0.56)) { this.sy.t = 1; this.sx.t = 1; }
      for (let j = 0; j < 5; j++) if (this.once("sp" + j, 0.62 + j * 0.16)) this.sparkle(rnd(18, 82), rnd(12, 70), rnd(2.4, 4), "#FFB21E");
      if (this.once("calm", 1.2)) this.coreBoost.t = 1;
    } else if (s.kind === "milestone") {
      if (this.once("crouch", 0)) { this.sy.t = 0.72; this.sx.t = 1.22; this.coreBoost.t = 1.35; }
      if (t < 0.5) this.lean.x = Math.sin(t * 70) * 1.2;
      if (this.once("launch", 0.5)) {
        this.sy.t = 1.42; this.sx.t = 0.84; this.sy.v += 4;
        this.rise(tip.x, tip.y + 8, 11, 0, -175, 0.5, 9);
        this.frontT.gold = 1; this.ringAt = t;
      }
      if (this.once("settle", 0.85)) { this.sy.t = 1; this.sx.t = 1; }
      if (this.once("again", 1.3)) {
        this.sy.v += 2.6; this.ringAt = t;
        const cols = ["#FF5A36", "#FFB21E", "#5A3FE0", "#3DDC97", "#FF2F6D", "#FFE27A"];
        this.confetti.forEach((c, j) => {
          const a = -Math.PI / 2 + (j / Math.max(1, this.confetti.length - 1) - 0.5) * 3.2, sp = rnd(70, 120);
          Object.assign(c, { on: true, x: tip.x, y: tip.y + 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, r: rnd(1.8, 2.8), age: 0, life: 1.8 });
          c.e.setAttribute("fill", cols[j % cols.length]);
        });
      }
      if (this.once("ungold", 1.75)) this.frontT.gold = 0;
      for (let j = 0; j < 10; j++) if (this.once("sp" + j, 0.7 + j * 0.17)) this.sparkle(rnd(10, 90), rnd(4, 76), rnd(2.6, 4.6), j % 3 ? "#FFB21E" : "#FF5A36");
      if (this.once("calm", 2.2)) this.coreBoost.t = 1;
    } else if (s.kind === "freeze") {
      if (this.once("start", 0)) {
        this.frontT.ice = 1; this.iceRate = 0.62; this.sy.t = 0.98;
        this.blobs.forEach((b) => { if (b.on && b.kind === "rise") { b.life = Math.min(b.life, b.age + 0.25); b.dying = true; } });
        this.cblobs.forEach((c) => { if (c.on) { c.life = Math.min(c.life, c.age + 0.25); c.dying = true; } });
      }
      if (this.once("clink", 1.65)) { this.pulse.v += 1.6; this.bandT = 0; for (let j = 0; j < 4; j++) this.sparkle(rnd(24, 76), rnd(14, 92), rnd(2.4, 3.8), "#8FD2FF", 1.1); }
    } else if (s.kind === "thaw") {
      if (this.once("crack", 0)) this.crackStart = 0;
      if (t < 0.4) this.shake = 1.3 * (1 - t / 0.4);
      if (this.once("break", 0.4)) {
        this.shake = 0; this.frontT.ice = 0; this.iceRate = 2.4;
        this.shards.forEach((sh, j) => {
          const n = this.nodes[Math.floor((j / this.shards.length) * this.N)], a = Math.atan2(n.y - 70, n.x - 50);
          Object.assign(sh, { on: true, x: n.x, y: n.y, vx: Math.cos(a) * rnd(30, 60), vy: Math.sin(a) * rnd(20, 40) - 40, r: rnd(0, 360), vr: rnd(-500, 500), age: 0, life: 1 });
        });
      }
      if (this.once("jolt", 0.5)) { this.sy.v += 3; this.sx.v -= 1; }
      for (let j = 0; j < 3; j++) if (this.once("sp" + j, 0.7 + j * 0.15)) this.sparkle(rnd(22, 78), rnd(14, 70), rnd(2.4, 3.6), "#FFB21E");
    } else if (s.kind === "break") {
      if (t < 0.95) {
        this.p.flick = 2.2;
        if (this.once("sp" + Math.floor(t / 0.13), 0)) {
          this.sc.v += rnd(-0.9, 0.5);
          if (Math.random() < 0.5) this.drop(tip.x, tip.y + 6, rnd(-45, 45), rnd(-50, -20), rnd(1.6, 2.4));
        }
      }
      if (this.once("drain", 0.8)) { this.frontT.ash = 1; this.ashRate = 0.8; this.sy.t = 0.62; this.sx.t = 1.18; this.lean.t = -6; }
      if (this.once("shrink", 1.6)) { this.sc.t = MOOD.broken.sc; this.sy.t = 1; this.sx.t = 1; this.lean.t = 0; }
      for (let j = 0; j < 5; j++) if (this.once("smoke" + j, 1.75 + j * 0.2)) this.puff();
    } else if (s.kind === "relight") {
      if (this.once("spark", 0)) { this.coreBoost.t = 0.6; this.sparkle(50, 98, 3, "#FFE27A", 0.7); }
      if (this.once("warm", 0.3)) { this.frontT.ash = 0; this.ashRate = 1.6; this.sc.t = 0.7; this.sy.t = 0.84; }
      if (this.once("pop", 0.82)) {
        this.sc.t = 1; this.sy.t = 1.24; this.sy.v += 3; this.coreBoost.t = 1.2;
        this.burst(this.nodes[0].x, this.nodes[0].y + 10, 5, 80, 2);
        for (let j = 0; j < 4; j++) this.sparkle(rnd(20, 80), rnd(10, 70), rnd(2.4, 3.6), "#FFB21E");
      }
      if (this.once("settle", 1.05)) { this.sy.t = 1; this.coreBoost.t = 1; }
    }
    if (this.scene && s.t >= s.dur) { const fin = s.resolve; if (fin) fin(); }
  };

  // ---- one frame ----------------------------------------------------------------------------
  Jelly.prototype.step = function (dt) {
    this.direct(dt);
    const ts = this.ts(), d = dt * ts, m = MOOD[this.state], sceneKind = this.scene ? this.scene.kind : "";
    this.t += d;
    // the mood eases towards its targets (scenes steer some of them directly)
    const p = this.p, ap = (key, rate) => { p[key] += clamp(m[key] - p[key], -dt * rate, dt * rate); };
    ap("flick", sceneKind === "break" ? 0 : 1.6); ap("rate", 3); ap("bub", 2); ap("breath", 0.2); ap("bs", 2); ap("doze", 1.3); ap("risk", 1.3);
    // colour fronts: ice climbs from the base, ash drains from the top, gold washes up
    const fr = (key, rate) => { this.front[key] += clamp(this.frontT[key] - this.front[key], -dt * rate, dt * rate); };
    fr("ice", this.iceRate || 1.4); fr("ash", this.ashRate || 1.2); fr("gold", 1.6);
    // the posture springs run on the real clock, so a freezing flame can still settle
    const h = dt / 3;
    for (let q = 0; q < 3; q++) {
      spring(this.sc, 120, 13, h); spring(this.sx, 170, 11, h); spring(this.sy, 170, 11, h);
      spring(this.lean, 60, 9, h); spring(this.coreBoost, 90, 12, h); spring(this.pulse, 220, 16, h);
      spring(this.tl[0], 90, 7, h); spring(this.tl[1], 90, 7, h);
    }
    // breathing, and each mood's own little habits
    if (!this.scene) {
      const br = Math.sin(this.t * p.bs) * p.breath;
      this.sy.t = 1 + br; this.sx.t = 1 - br * 0.6;
      this.nextGesture -= d;
      if (this.nextGesture <= 0 && ts > 0.5) this.gesture();
    }
    // the soft body: each node chases its place on the moving teardrop, and its neighbours
    const rest = this.restShape(), N = this.N, nodes = this.nodes, hh = d / 3;
    if (hh > 0) for (let q = 0; q < 3; q++) {
      for (let i = 0; i < N; i++) {
        const n = nodes[i], a = nodes[(i - 1 + N) % N], b = nodes[(i + 1) % N], r = rest[i];
        n.vx += (320 * (r[0] - n.x) + 90 * ((a.x + b.x) / 2 - n.x) - 15 * n.vx) * hh;
        n.vy += (320 * (r[1] - n.y) + 90 * ((a.y + b.y) / 2 - n.y) - 15 * n.vy) * hh;
      }
      for (let i = 0; i < N; i++) { nodes[i].x += nodes[i].vx * hh; nodes[i].y += nodes[i].vy * hh; }
    }
    // the core lags the tip; the side tongues lag the lean
    this.lag.t = (nodes[0].x - 50) * 0.55;
    spring(this.lag, 70, 7, d);
    this.tl[0].t = this.lean.x * 0.5 - 1.5; this.tl[1].t = this.lean.x * 0.5 + 1.5;
    // blobs off the tip, little ones off the core, bubbles from the base
    const sc = this.sc.x, tip = nodes[0];
    this.acc += d * p.rate;
    while (this.acc >= 1) { this.acc--; this.rise(tip.x + rnd(-3, 3), tip.y + rnd(8, 16) * sc, rnd(4, 6.8) * sc, rnd(-6, 6), rnd(-34, -20), rnd(0.75, 1.15)); }
    this.cacc += d * p.rate * 0.6;
    while (this.cacc >= 1) { this.cacc--; const c = take(this.cblobs); if (c) Object.assign(c, { on: true, x: 50 + this.lag.x * 0.5 + rnd(-2, 2), y: 108 - 40 * sc, vy: rnd(-20, -13), r0: rnd(3, 4.4) * sc, age: 0, life: rnd(0.7, 1), dying: false }); }
    this.bacc += d * p.bub * 2.4;
    while (this.bacc >= 1) { this.bacc--; const b = take(this.bubbles); if (b) Object.assign(b, { on: true, x: 50 + rnd(-12, 12) * sc, y: 104, vy: rnd(-13, -7), r: rnd(0.6, 1.5) * sc, age: 0, ph: rnd(0, TAU), pop: 0 }); }
    this.moveParticles(dt, d);
    this.draw(dt);
  };

  Jelly.prototype.gesture = function () {
    const st = this.state, r = Math.random(), tip = this.nodes[0];
    if (st === "lit") {
      this.nextGesture = rnd(4.5, 10);
      if (r < 0.34) { this.sy.v += 1.7; this.sx.v -= 0.8; }                               // a little hop
      else if (r < 0.67) this.lean.v += (Math.random() < 0.5 ? -1 : 1) * 26;               // a flick to one side
      else this.rise(tip.x, tip.y + 6, 6.5 * this.sc.x, 0, -62, 0.9);                       // a big blob lets go
    } else if (st === "dozing") {
      this.nextGesture = rnd(7, 13);
      this.sy.v += 0.9; this.lean.t = (Math.random() < 0.5 ? -1 : 1) * rnd(3, 5.5);         // a slow stretch, then it slumps the other way
    } else if (st === "risk") {
      this.nextGesture = rnd(0.7, 2.1);
      this.sc.v -= rnd(0.5, 1.1); this.p.flick = 1.9;                                       // it gutters, and catches again
      if (r < 0.35) this.drop(tip.x, tip.y + 6, rnd(-30, 30), rnd(-40, -20), 1.8);
    } else if (st === "broken") {
      this.nextGesture = rnd(4, 7);
      this.puff();                                                                            // a wisp from the ember
    } else this.nextGesture = rnd(3, 6);
  };

  Jelly.prototype.moveParticles = function (dt, d) {
    const sc = this.sc.x, top = 108 - 96 * sc * this.sy.x;
    this.blobs.forEach((b) => {
      if (!b.on) return;
      const dd = b.kind === "rise" && !b.dying ? d : dt; // drops already in the air finish their fall
      b.age += dd;
      if (b.kind === "rise") {
        b.vy += b.g * dd; b.vx *= 1 - 1.2 * dd;
        b.x += b.vx * dd; b.y += b.vy * dd;
        if (b.age >= b.life) { b.on = false; if (b.burst) this.burst(b.x, b.y, b.burst, 92, 2.6); }
      } else if (b.kind === "drop") {
        b.vy += b.g * dd; b.vx *= 1 - 0.4 * dd;
        b.x += b.vx * dd; b.y += b.vy * dd;
        if (b.y >= 109 - b.r0 * 0.4) { b.kind = "splat"; b.y = 109.5 - b.r0 * 0.3; b.age = 0; b.life = 0.5; b.vx = (50 - b.x) * 0.8; }
        if (b.age > 3) b.on = false;
      } else {
        b.x += b.vx * dd;
        if (b.age >= b.life) b.on = false;
      }
    });
    this.cblobs.forEach((c) => { if (!c.on) return; const dd = c.dying ? dt : d; c.age += dd; c.y += c.vy * dd; if (c.age >= c.life) c.on = false; });
    this.bubbles.forEach((b) => {
      if (!b.on) return;
      b.age += d; b.y += b.vy * d;
      if (!b.pop && b.y < top + 34 * sc) b.pop = 0.0001;
      if (b.pop) { b.pop += d / 0.18; if (b.pop >= 1) b.on = false; }
    });
    this.sparks.forEach((s) => { if (!s.on) return; s.age += dt; if (s.age >= s.life) s.on = false; });
    this.shards.forEach((s) => { if (!s.on) return; s.age += dt; s.vy += 220 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; if (s.age >= s.life) s.on = false; });
    this.confetti.forEach((c) => { if (!c.on) return; c.age += dt; c.vy += 170 * dt; c.vx *= 1 - 0.9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.age >= c.life || c.y > 116) c.on = false; });
    this.smoke.forEach((s) => { if (!s.on) return; s.age += dt; s.x += (s.vx + Math.sin(s.age * 3 + s.ph) * 7) * dt; s.y += s.vy * dt; s.r += 3.2 * dt; if (s.age >= s.life) s.on = false; });
    if (this.bandT >= 0) { this.bandT += dt; if (this.bandT > 1.1) this.bandT = -1; }
  };

  // the colour of the body at a height (for blobs that leave it)
  Jelly.prototype.colAt = function (y) {
    const h = this.bodyH || 98;
    return rgb(this.bodyCol(clamp((110 - y) / h, 0, 1)));
  };
  // A colour along one of the palettes' runs (stops at 0, .36, .7, 1).
  const POS = [0, 0.36, 0.7, 1];
  function runAt(list, v) {
    for (let i = 1; i < list.length; i++) if (v <= POS[i]) return mix(list[i - 1], list[i], (v - POS[i - 1]) / (POS[i] - POS[i - 1]));
    return hex(list[list.length - 1]);
  }
  // The body's colour at height v: the mood, then fronts of gold (up), ice (up, with a frost
  // line where it meets the flame) and ash (down).
  Jelly.prototype.bodyCol = function (v) {
    const p = this.p, fr = this.front;
    let c = mix(runAt(PAL.fire.body, v), runAt(PAL.doze.body, v), p.doze);
    c = mix(c, runAt(PAL.risk.body, v), p.risk);
    if (fr.gold > 0.001) c = mix(c, runAt(PAL.gold.body, v), ease((fr.gold * 1.3 - v) / 0.16));
    if (fr.ice > 0.001) {
      const line = fr.ice * 1.22 - 0.06;
      c = mix(c, runAt(PAL.ice.body, v), ease((line - v) / 0.07 + 0.5));
      if (fr.ice < 0.995) c = mix(c, "#F4FBFF", Math.max(0, 1 - Math.abs(v - line) / 0.05) * 0.85);
    }
    if (fr.ash > 0.001) c = mix(c, runAt(PAL.ash.body, v), ease((fr.ash * 1.25 - (1 - v)) / 0.12 + 0.3));
    return c;
  };

  Jelly.prototype.palette = function () {
    const p = this.p, fr = this.front, body = [], core = [];
    for (let i = 0; i < 8; i++) body.push(this.bodyCol(i / 7));
    for (let i = 0; i < 3; i++) {
      let c = mix(PAL.fire.core[i], PAL.doze.core[i], p.doze);
      c = mix(c, PAL.risk.core[i], p.risk);
      c = mix(c, PAL.gold.core[i], fr.gold);
      c = mix(c, PAL.ice.core[i], ease((fr.ice * 1.35 - i * 0.16) / 0.5));
      c = mix(c, PAL.ash.core[i], ease((fr.ash * 1.35 - (2 - i) * 0.16) / 0.5));
      core.push(c);
    }
    let line = mix(PAL.fire.line, PAL.doze.line, p.doze);
    line = mix(line, PAL.gold.line, fr.gold * 0.6);
    line = mix(line, PAL.ice.line, fr.ice);
    line = mix(line, PAL.ash.line, fr.ash);
    let glow = mix(PAL.fire.glow, PAL.risk.glow, p.risk);
    glow = mix(glow, PAL.gold.glow, fr.gold);
    glow = mix(glow, PAL.ice.glow, fr.ice);
    return { body: body, core: core, line: line, glow: glow };
  };

  // set an attribute only when it changes (most of the scene is still most of the time)
  function at(e, k, v) { if (e.getAttribute(k) !== v) e.setAttribute(k, v); }

  Jelly.prototype.draw = function (dt) {
    const pal = this.palette(), nodes = this.nodes, sc = this.sc.x, sy = this.sy.x, sx = this.sx.x, fr = this.front, p = this.p;
    this.cols = pal.body;
    this.stops.forEach((s, i) => at(s, "stop-color", rgb(pal.body[i])));
    this.bodyH = 98 * sc * sy;
    at(this.grad, "y2", String(f1(108 - this.bodyH)));
    this.cstops.forEach((s, i) => at(s, "stop-color", rgb(pal.core[i])));
    at(this.lineFlood, "flood-color", rgb(pal.line));
    const sh = this.shake;
    const d = pathOf(nodes.map((n) => [n.x + (sh ? rnd(-sh, sh) : 0), n.y]));
    this.body.setAttribute("d", d);
    this.clipPath.setAttribute("d", d);
    // side tongues, merged into the body by the goo
    const W = 54 * sc * sx, H = 96 * sc * sy, t = this.t, fl = p.flick * this.ts();
    const tongueOn = 1 - fr.ash;
    [[-1, 0.36, 0.42, 0.5, 2.1], [1, 0.34, 0.38, 0.45, 4.2]].forEach(([side, off, w, hgt, ph], j) => {
      const cx = 50 + side * W * off, lean = (side * (12 + 2.6 * Math.sin(t * 2.3 + ph) * fl) + this.tl[j].x) * sc;
      const tp = teardrop(cx, 108 - H * 0.1, W * w * tongueOn, H * hgt * tongueOn * (1 + 0.08 * Math.sin(t * 3.1 + ph) * fl), 16, (v) => [lean * v, 0]);
      this.tongues[j].setAttribute("d", pathOf(tp));
    });
    // the core: a smaller flame that lags the body; it swells in a celebration
    const cb = this.coreBoost.x * (1 - 0.35 * fr.ash);
    const ch = H * 0.52 * cb * (1 - p.doze * 0.12);
    const ct = teardrop(50 + this.lag.x * 0.45, 106, W * 0.5 * cb, ch, 18, (v, side) => {
      const a = Math.sin(v * 5 + t * 3.6 + side + 1.7) * 1.4 * v * fl;
      return [this.lag.x * 0.4 * v * v + side * Math.max(0, a) * 0.6, 0];
    });
    this.core.setAttribute("d", pathOf(ct));
    at(this.cgrad, "y2", String(f1(106 - ch)));
    // blobs
    this.blobs.forEach((b) => {
      if (!b.on) { at(b.e, "rx", "0"); at(b.e, "ry", "0"); return; }
      const u = clamp(b.age / b.life, 0, 1);
      let r = b.r0, rx, ry, ang = 0;
      if (b.kind === "rise") {
        r = b.r0 * Math.pow(1 - u, b.burst ? 0.3 : 0.9);
        const s = clamp(Math.hypot(b.vx, b.vy) / 160, 0, 0.45);
        rx = r * (1 - s * 0.35); ry = r * (1 + s); ang = (Math.atan2(b.vy, b.vx) * 180) / Math.PI + 90;
      } else if (b.kind === "drop") {
        const s = clamp(Math.hypot(b.vx, b.vy) / 160, 0, 0.6);
        rx = r * (1 - s * 0.3); ry = r * (1 + s * 0.8); ang = (Math.atan2(b.vy, b.vx) * 180) / Math.PI + 90;
      } else { r = b.r0 * (1 - u); rx = r * 1.7; ry = r * 0.55; }
      b.e.setAttribute("cx", f1(b.x)); b.e.setAttribute("cy", f1(b.y)); b.e.setAttribute("rx", f1(Math.max(0, rx))); b.e.setAttribute("ry", f1(Math.max(0, ry)));
      b.e.setAttribute("transform", "rotate(" + f1(ang) + " " + f1(b.x) + " " + f1(b.y) + ")");
      b.e.setAttribute("fill", this.colAt(b.y));
    });
    this.cblobs.forEach((c) => {
      if (!c.on) { at(c.e, "rx", "0"); at(c.e, "ry", "0"); return; }
      const r = c.r0 * Math.pow(1 - c.age / c.life, 0.9);
      c.e.setAttribute("cx", f1(c.x)); c.e.setAttribute("cy", f1(c.y)); c.e.setAttribute("rx", f1(r)); c.e.setAttribute("ry", f1(r * 1.25));
      at(c.e, "fill", rgb(pal.core[2]));
    });
    this.bubbles.forEach((b) => {
      if (!b.on) { at(b.e, "r", "0"); return; }
      b.e.setAttribute("cx", f1(b.x + Math.sin(b.age * 5 + b.ph) * 1.4)); b.e.setAttribute("cy", f1(b.y));
      b.e.setAttribute("r", f1(b.r * (1 + (b.pop || 0) * 0.6)));
      b.e.setAttribute("opacity", f1((b.pop ? 1 - b.pop : Math.min(1, b.age * 3)) * 0.55));
    });
    // the gloss sits on the upper left of the body and rides its wobble
    const gi = Math.round(this.N * 0.84), gn = nodes[gi % this.N], gm = nodes[(gi + 1) % this.N];
    const gx = (gn.x + gm.x) / 2 + 6.5 * sc, gy = (gn.y + gm.y) / 2 + 4 * sc;
    const go = String(f1(clamp(0.82 + fr.ice * 0.14 - fr.ash * 0.5 - p.doze * 0.18, 0, 1)));
    this.gloss.setAttribute("cx", f1(gx)); this.gloss.setAttribute("cy", f1(gy));
    this.gloss.setAttribute("rx", f1(4.3 * sc)); this.gloss.setAttribute("ry", f1((8.8 + fr.ice * 2.5) * sc * sy));
    this.gloss.setAttribute("transform", "rotate(" + f1(-24 + this.lean.x * 1.5) + " " + f1(gx) + " " + f1(gy) + ")");
    at(this.gloss, "opacity", go);
    this.dot.setAttribute("cx", f1(gx + 4.2 * sc)); this.dot.setAttribute("cy", f1(gy - 12.5 * sc * sy)); this.dot.setAttribute("r", f1(2 * sc)); at(this.dot, "opacity", go);
    // light on the ground, and the shadow under it
    const heat = (1 - fr.ash) * (1 - p.doze * 0.45) * (1 - fr.ice * 0.4);
    at(this.glowStop, "stop-color", rgb(pal.glow)); at(this.glowEdge, "stop-color", rgb(pal.glow));
    this.glowStop.setAttribute("stop-opacity", String(f1(clamp(0.34 * heat * (1 + noise(t * 3) * 0.12 * fl), 0, 0.5) * 100) / 100));
    this.glow.setAttribute("rx", f1(54 * sc)); this.glow.setAttribute("ry", f1(58 * sc)); this.glow.setAttribute("cy", f1(108 - 40 * sc));
    this.shadow.setAttribute("rx", f1(25 * sc * sx));
    // ice: a sheen, a light that sweeps across now and then, frost flakes; cracks when it breaks
    at(this.sheen, "opacity", String(f1(0.32 * ease(fr.ice))));
    if (this.bandT >= 0) {
      const bx = -30 + this.bandT * 150;
      this.band.setAttribute("x", f1(bx)); this.band.setAttribute("transform", "rotate(24 " + f1(bx) + " 60)");
      this.band.setAttribute("opacity", f1(0.55 * Math.sin(Math.PI * clamp(this.bandT / 1.1, 0, 1))));
    } else at(this.band, "opacity", "0");
    if (this.state === "frozen" && !this.scene && this.bandT < 0 && Math.random() < dt / 3.2) this.bandT = 0;
    this.flakes.forEach((fk, j) => {
      const s = ease((fr.ice - 0.55 - j * 0.06) / 0.25);
      if (s <= 0.01) { at(fk, "opacity", "0"); return; }
      const n = nodes[Math.floor(((j + 0.5) / this.flakes.length) * this.N)];
      fk.setAttribute("d", flake(lerp(n.x, 50, 0.3), lerp(n.y, 76, 0.22), (2.6 + (j % 3) * 0.6) * sc * s));
      fk.setAttribute("opacity", f1(s * 0.95));
    });
    const sc0 = this.scene;
    const lines = [[[50, 58], [44, 70], [49, 80], [41, 92]], [[54, 64], [61, 74], [57, 86]], [[47, 40], [52, 50], [48, 58]]];
    this.cracks.forEach((c, j) => {
      if (!sc0 || sc0.kind !== "thaw") { at(c, "opacity", "0"); return; }
      at(c, "d", "M" + lines[j].map((q) => q.join(" ")).join("L"));
      const u = clamp((sc0.t - j * 0.07) / 0.28, 0, 1);
      c.setAttribute("stroke-dashoffset", f1(60 * (1 - u)));
      c.setAttribute("opacity", f1(sc0.t < 0.45 ? 1 : clamp(1 - (sc0.t - 0.45) / 0.3, 0, 1)));
    });
    this.shards.forEach((s) => {
      if (!s.on) { at(s.e, "opacity", "0"); return; }
      s.e.setAttribute("transform", "translate(" + f1(s.x) + " " + f1(s.y) + ") rotate(" + f1(s.r) + ")");
      s.e.setAttribute("opacity", f1(clamp((1 - s.age / s.life) * 1.4, 0, 1)));
    });
    this.sparks.forEach((s) => {
      if (!s.on) { at(s.e, "opacity", "0"); return; }
      const u = s.age / s.life, kk = Math.sin(Math.PI * u);
      s.e.setAttribute("d", star(s.x, s.y - u * 4, s.r * kk)); s.e.setAttribute("opacity", f1(kk));
    });
    this.confetti.forEach((c) => {
      if (!c.on) { at(c.e, "r", "0"); return; }
      c.e.setAttribute("cx", f1(c.x)); c.e.setAttribute("cy", f1(c.y)); c.e.setAttribute("r", f1(c.r * clamp((c.life - c.age) * 3, 0, 1)));
    });
    this.smoke.forEach((s) => {
      if (!s.on) { at(s.e, "r", "0"); return; }
      const u = s.age / s.life;
      s.e.setAttribute("cx", f1(s.x)); s.e.setAttribute("cy", f1(s.y)); s.e.setAttribute("r", f1(s.r));
      s.e.setAttribute("opacity", f1(0.55 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - u)));
    });
    // a ring on the ground for a milestone
    if (this.ringAt !== undefined && sc0 && sc0.kind === "milestone") {
      const u = clamp((sc0.t - this.ringAt) / 0.8, 0, 1);
      this.ring.setAttribute("rx", f1(20 + u * 62)); this.ring.setAttribute("ry", f1(4 + u * 12));
      this.ring.setAttribute("opacity", f1((1 - u) * 0.9)); this.ring.setAttribute("stroke-width", f1(3 * (1 - u) + 0.4));
    } else at(this.ring, "opacity", "0");
    const pu = this.pulse.x;
    at(this.wob, "transform", Math.abs(pu - 1) < 0.002 ? "" : "translate(50 110) scale(" + f1(pu * 100) / 100 + " " + f1((2 - pu) * 100) / 100 + ") translate(-50 -110)");
  };

  // ---- a still flame: small places and the share card --------------------------------------
  // The same shapes at rest, with a little character in the tongues; the outline comes from a
  // fatter plum copy underneath, so it needs no filter and stays crisp at 20 pixels.
  const STILL = {};
  function stillShapes(state) {
    if (STILL[state]) return STILL[state];
    const sc = state === "broken" ? 0.56 : state === "dozing" || state === "risk" ? 0.88 : 1, W = 54 * sc, H = 96 * sc;
    const lean = state === "dozing" ? 4 : 0;
    const body = teardrop(50, 108, W, H, 30, (v, side) => [lean * v * v + side * Math.max(0, Math.sin(v * 6.2 + side * 0.9 + 1.2) * 2) * v * 0.6, 0]);
    const tongues = state === "broken" ? [] : [[-1, 0.36, 0.42, 0.5], [1, 0.34, 0.38, 0.45]].map(([side, off, w, hh]) => teardrop(50 + side * W * off, 108 - H * 0.1, W * w, H * hh, 16, (v) => [side * 12 * sc * v, 0]));
    const core = teardrop(50 + lean * 0.3, 106, W * 0.5, H * 0.52 * (state === "dozing" ? 0.85 : 1), 18, (v) => [lean * 0.4 * v * v, 0]);
    const pal = state === "frozen" ? PAL.ice : state === "broken" ? PAL.ash : state === "dozing" ? PAL.doze : state === "risk" ? PAL.risk : PAL.fire;
    return (STILL[state] = { body: pathOf(body), tongues: tongues.map(pathOf), core: pathOf(core), pal: pal, sc: sc, top: 108 - H, lean: lean });
  }
  function icon(state, size) {
    state = MOOD[state] ? state : "lit";
    const k = ++uid, sh = stillShapes(state), pal = sh.pal, px = size || 24;
    const wrap = document.createElement("span");
    wrap.className = "ru-flame ru-flame-ico";
    wrap.dataset.state = state;
    wrap.style.width = Math.round(px * 0.84) + "px";
    wrap.style.height = px + "px";
    wrap.setAttribute("aria-hidden", "true");
    const svg = el("svg", { viewBox: "0 0 100 120", overflow: "visible" });
    wrap.appendChild(svg);
    const defs = el("defs", null, svg);
    const g = el("linearGradient", { id: "ib" + k, gradientUnits: "userSpaceOnUse", x1: "0", y1: "110", x2: "0", y2: String(f1(sh.top)) }, defs);
    pal.body.forEach((c, i) => el("stop", { offset: String([0, 0.36, 0.7, 1][i]), "stop-color": c }, g));
    const cg = el("linearGradient", { id: "ic" + k, gradientUnits: "userSpaceOnUse", x1: "0", y1: "108", x2: "0", y2: String(f1(108 - 50 * sh.sc)) }, defs);
    pal.core.forEach((c, i) => el("stop", { offset: String([0, 0.6, 1][i]), "stop-color": c }, cg));
    const all = sh.tongues.concat([sh.body]);
    const b = el("g", { class: "fl-b" }, svg);
    const line = px < 40 ? 12 : 8;
    all.forEach((d) => el("path", { d: d, fill: pal.line, stroke: pal.line, "stroke-width": String(line), "stroke-linejoin": "round" }, b));
    all.forEach((d) => el("path", { d: d, fill: "url(#ib" + k + ")" }, b));
    el("path", { d: sh.core, fill: "url(#ic" + k + ")" }, b);
    if (px >= 30) {
      const gx = 39 + sh.lean * 0.3, gy = 108 - 52 * sh.sc;
      el("ellipse", { cx: f1(gx), cy: f1(gy), rx: f1(4.3 * sh.sc), ry: f1(8.8 * sh.sc), fill: "#FFFFFF", opacity: state === "broken" ? "0.35" : "0.82", transform: "rotate(-24 " + f1(gx) + " " + f1(gy) + ")" }, b);
    }
    if (state === "frozen" && px >= 30) el("path", { d: flake(60, 74, 5), fill: "none", stroke: "#FFFFFF", "stroke-width": "2", "stroke-linecap": "round" }, b);
    return { el: wrap };
  }
  // Paints a still flame on a canvas: centred on cx, standing on baseY, h tall.
  function paint(ctx, cx, baseY, h, state) {
    const sh = stillShapes(MOOD[state] ? state : "lit"), pal = sh.pal, s = h / 98;
    ctx.save();
    ctx.translate(cx - 50 * s, baseY - 108 * s);
    ctx.scale(s, s);
    const all = sh.tongues.concat([sh.body]).map((d) => new Path2D(d));
    ctx.lineJoin = "round"; ctx.lineWidth = 9; ctx.strokeStyle = pal.line; ctx.fillStyle = pal.line;
    all.forEach((q) => { ctx.fill(q); ctx.stroke(q); });
    const g = ctx.createLinearGradient(0, 110, 0, sh.top);
    pal.body.forEach((c, i) => g.addColorStop([0, 0.36, 0.7, 1][i], c));
    ctx.fillStyle = g; all.forEach((q) => ctx.fill(q));
    const cg = ctx.createLinearGradient(0, 108, 0, 108 - 50 * sh.sc);
    pal.core.forEach((c, i) => cg.addColorStop([0, 0.6, 1][i], c));
    ctx.fillStyle = cg; ctx.fill(new Path2D(sh.core));
    ctx.translate(39, 108 - 52 * sh.sc); ctx.rotate((-24 * Math.PI) / 180);
    ctx.fillStyle = "rgba(255,255,255,0.82)"; ctx.beginPath(); ctx.ellipse(0, 0, 4.3 * sh.sc, 8.8 * sh.sc, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  T.Flame = {
    create: (opts) => new Jelly(opts),
    icon: icon,
    paint: paint,
    MOODS: Object.keys(MOOD)
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
