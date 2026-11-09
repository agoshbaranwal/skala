/* Triviw — the streak fire, drawn flat on an ordinary canvas. His brief, 9 Nov 2026: "plain and bold but with more
 * weight to its body and darker shade and slightly bolder outline. The 2 curves on left and right make it look like a
 * campfire thing. I want it to look like it is a fire owned by a wizard. Very active, a lot of excitement and energy
 * to it, a lot of movement but no face ... how flubber had this goo with no face but a lot of activity and character".
 *
 * So: one heavy body with one tip, on springs. It has no side tongues at rest. It is never still: it hops and lands
 * with a splat, whips its tip, stretches and snaps back, curls like a flourish, shimmies, shoots out fingers of fire
 * that run up its sides, and throws blobs that fall back and are swallowed. Where its outline touches something of
 * its own it merges, like goo. Its character is all in the timing; it has no face.
 *
 *   const f = Triviw.Flame.create({ size: 200, state: "lit", tier: 2 });
 *   host.append(f.el);
 *   f.set("risk");           // lit, dozing, risk, frozen, broken
 *   await f.extend();        // +1 day: it gathers, leaps, splats, dances                 4.2 s
 *   await f.milestone(tier); // a milestone: two leaps, a gold wash, a fountain           6.4-8 s
 *   await f.freeze();        // a chill, ice climbs, it is caught mid-move                5.0 s
 *   await f.thaw();          // the ember beats, the ice cracks, shards, it bursts out    4.2 s
 *   await f.breakDown();     // it falters, tries twice, goes out; smoke; a grey coal     5.4 s
 *   await f.relight();       // a spark on the coal, hiccups, a new flame                 3.8 s
 *   f.tap();                 // it jumps and throws off blobs
 *   f.destroy();
 *   Triviw.Flame.icon(state, size, tier)          // a still drawing for small places
 *   await Triviw.Flame.paint(ctx, cx, baseY, h, state, tier)  // on a canvas (the share card)
 *   Triviw.Flame.tierOf(days)                     // 0-4: the fire grows with the streak
 *
 * Moments resolve on a timer too, so a page that draws no frames never waits on them. */
(function (root) {
  "use strict";
  const T = root.Triviw;
  if (!T) throw new Error("Triviw: load ui.js before flame.js");

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (a, b, t) => clamp((t - a) / (b - a), 0, 1);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const coin = () => (Math.random() < 0.5 ? -1 : 1);
  const TAU = Math.PI * 2;
  const towards = (x, t, rate, dt) => x + (t - x) * (1 - Math.exp(-rate * dt));
  const sp = (x) => ({ x: x, v: 0, t: x });
  function spring(s, k, c, dt) { // solved implicitly: stable however long the frame
    const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    for (let i = 0; i < n; i++) { s.v = (s.v - h * k * (s.x - s.t)) / (1 + h * c); s.x += s.v * h; }
  }

  // ---- colours: deep and bold; every state is a mix of these ------------------------------
  const COL = {
    hot:  { line: [43, 11, 51], out: [193, 18, 47], mid: [232, 67, 26], inn: [255, 138, 18], cor: [255, 197, 46], top: [255, 233, 138] },
    gold: { line: [74, 27, 10], out: [214, 104, 10], mid: [250, 156, 20], inn: [255, 203, 52], cor: [255, 234, 146], top: [255, 250, 214] },
    dim:  { line: [38, 14, 40], out: [120, 40, 46], mid: [164, 76, 36], inn: [206, 130, 52], cor: [230, 184, 98], top: [244, 220, 160] },
    ice:  { line: [16, 44, 92], out: [70, 138, 214], mid: [130, 196, 244], inn: [196, 232, 252], cor: [236, 249, 255], top: [255, 255, 255] },
    ash:  { line: [21, 16, 31], out: [62, 54, 76], mid: [62, 54, 76], inn: [70, 62, 84], cor: [78, 70, 92], top: [120, 112, 136] }
  };
  const KEYS = Object.keys(COL.hot);
  const rgb = (c) => "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
  function palette(p) {
    const o = {};
    KEYS.forEach((k) => {
      let c = COL.hot[k].slice();
      [["dim", p.dim], ["gold", p.gold], ["ice", clamp(p.ice, 0, 1)], ["ash", p.ash]].forEach(([n, a]) => { if (a > 0) c = c.map((v, i) => lerp(v, COL[n][k][i], clamp(a, 0, 1))); });
      if (p.flash > 0 && k !== "line") c = c.map((v) => lerp(v, 255, clamp(p.flash, 0, 0.3)));
      o[k] = rgb(c);
    });
    return o;
  }

  // ---- what each mood aims for --------------------------------------------------------------
  const MOOD = {
    lit:    { h: 1,    w: 1,    energy: 1,    tempo: 1,    ice: 0,   ash: 0, ember: 0,    dim: 0 },
    dozing: { h: 0.62, w: 0.9,  energy: 0.2,  tempo: 0.42, ice: 0,   ash: 0, ember: 0,    dim: 0.72 },
    risk:   { h: 0.76, w: 0.9,  energy: 1.25, tempo: 1.55, ice: 0,   ash: 0, ember: 0,    dim: 0.14 },
    frozen: { h: 1.02, w: 0.94, energy: 0,    tempo: 0,    ice: 1.4, ash: 0, ember: 0.1,  dim: 0 },
    broken: { h: 0.3,  w: 0.6,  energy: 0.1,  tempo: 0.5,  ice: 0,   ash: 1, ember: 0.34, dim: 0 }
  };
  // The fire grows with the streak (a week, a month, a hundred days, a year).
  const TIER = [
    { h: 0.92, w: 0.96, gold: 0,    aura: 0,   stars: 0.7 },
    { h: 1,    w: 1,    gold: 0,    aura: 0,   stars: 1 },
    { h: 1.08, w: 1.04, gold: 0.18, aura: 0,   stars: 1.7 },
    { h: 1.14, w: 1.07, gold: 0.82, aura: 0,   stars: 2.4 },
    { h: 1.2,  w: 1.1,  gold: 1,    aura: 0.9, stars: 3.2 }
  ];
  const tierOf = (n) => (n >= 365 ? 4 : n >= 100 ? 3 : n >= 30 ? 2 : n >= 7 ? 1 : 0);

  // ---- the shape: one fat body that comes to one point ----------------------------------------
  const CAP = 0.32, LEN = 2.16, W0 = 0.84, SPN = 6, GRAV = 15;
  const prof = (s) => Math.pow(1 - s, 1.42) * (1 + 2.55 * s);
  const LAYERS = [{ c: "mid", s: 0.76, lift: 0.08, rip: 0.8, ph: 1.4, lag: 0 }, { c: "inn", s: 0.52, lift: 0.11, rip: 0.6, ph: 2.9, lag: 1 }, { c: "cor", s: 0.28, lift: 0.14, rip: 0.4, ph: 4.2, lag: 2 }];
  function spineX(nodes, s) {
    const k = clamp(s, 0, 0.9999) * SPN, i = Math.floor(k), a = i === 0 ? 0 : nodes[i - 1], b = nodes[i], f = k - i;
    return lerp(a, b, f * f * (3 - 2 * f));
  }
  function bodyPath(M, f, scale, lift, rip, ph, nodes, H, W) {
    const p = new Path2D(), n = 15, L = LEN * H * scale, w0 = W0 * W * scale, cap = CAP * scale, y0 = f.y + lift, x0 = f.xo, R = [], Lf = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = Math.pow(Math.sin(Math.PI * Math.min(s, 0.999)), 0.7), q = s * s * s * s;
      const cx = x0 + spineX(nodes, s * scale) + f.curl * q * 0.95 * scale * scale, y = y0 + cap + s * L - Math.abs(f.curl) * q * 0.4 * scale, w = prof(s) * w0;
      const r1 = rip * a * (Math.sin(s * 9 - f.T * 8.3 + ph) * 0.6 + Math.sin(s * 15 - f.T * 12.1 + ph * 1.7) * 0.4);
      const r2 = rip * a * (Math.sin(s * 8 - f.T * 7.3 + ph + 2.1) * 0.6 + Math.sin(s * 14 - f.T * 11.3 + ph * 1.3 + 1) * 0.4);
      R.push([cx + w + r1, y]); Lf.push([cx - w - r2, y]);
    }
    const X = M.X, Y = M.Y, bw = R[0][0] - x0, bl = x0 - Lf[0][0];
    p.moveTo(X(x0), Y(y0));
    p.bezierCurveTo(X(x0 + bw * 0.72), Y(y0 - cap * 0.03), X(R[0][0] + 0.02), Y(y0 + cap * 0.3), X(R[0][0]), Y(R[0][1]));
    const side = (A) => { for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(X(A[i][0]), Y(A[i][1]), X((A[i][0] + A[i + 1][0]) / 2), Y((A[i][1] + A[i + 1][1]) / 2)); };
    side(R);
    p.quadraticCurveTo(X(R[n - 1][0]), Y(R[n - 1][1]), X(R[n][0]), Y(R[n][1])); // the tip is a point
    const back = Lf.slice().reverse();
    p.quadraticCurveTo(X(back[1][0]), Y(back[1][1]), X((back[1][0] + back[2][0]) / 2), Y((back[1][1] + back[2][1]) / 2));
    for (let i = 2; i < n; i++) p.quadraticCurveTo(X(back[i][0]), Y(back[i][1]), X((back[i][0] + back[i + 1][0]) / 2), Y((back[i][1] + back[i + 1][1]) / 2));
    p.quadraticCurveTo(X(Lf[0][0]), Y(Lf[0][1]), X(Lf[0][0]), Y(Lf[0][1]));
    p.bezierCurveTo(X(Lf[0][0] - 0.02), Y(y0 + cap * 0.3), X(x0 - bl * 0.72), Y(y0 - cap * 0.03), X(x0), Y(y0));
    p.closePath();
    return p;
  }
  // Where a finger of fire stands on the body, and where its tip is.
  function fingerAt(f, t) {
    const L = LEN * f.H, w = prof(t.s) * W0 * f.W, bx = f.xo + spineX(f.nodes, t.s) + t.side * w * 0.86, by = f.y + CAP + t.s * L;
    const ang = t.side * t.ang + f.lean * 0.55 + Math.sin(f.T * 6.5 + t.wob) * 0.16;
    return { bx: bx, by: by, ang: ang, tx: bx + Math.sin(ang) * t.len.x, ty: by + Math.cos(ang) * t.len.x };
  }
  function fingerPath(M, f, t, k) {
    const len = t.len.x * k;
    if (len < 0.04) return null;
    const a = fingerAt(f, t), X = M.X, Y = M.Y, b = (0.13 + t.len.x * 0.2) * (0.55 + k * 0.45), s = Math.sin(a.ang), c = Math.cos(a.ang), tx = a.bx + s * len, ty = a.by + c * len;
    const ax = a.bx - t.side * 0.16, p = new Path2D();
    p.moveTo(X(ax), Y(a.by - b));
    p.bezierCurveTo(X(ax + t.side * (b * 1.3 + len * 0.22)), Y(a.by - b + len * 0.14), X(tx + t.side * len * 0.08 - s * len * 0.12), Y(ty - c * len * 0.56), X(tx), Y(ty));
    p.bezierCurveTo(X(tx - t.side * len * 0.14 - s * len * 0.1), Y(ty - c * len * 0.36), X(ax + t.side * b * 0.5), Y(a.by + b + len * 0.1), X(ax), Y(a.by + b));
    p.closePath();
    return p;
  }
  // A blob of goo: round in front, drawn to a point behind it as it flies.
  function blobPath(M, d, k) {
    const p = new Path2D(), v = Math.hypot(d.vx, d.vy), ang = Math.atan2(d.vx, d.vy), r = d.r * k * Math.min(1, d.scale) * M.U, x0 = M.X(d.x), y0 = M.Y(d.y), ca = Math.cos(ang), sa = Math.sin(ang), tail = 1.5 + clamp(v * 0.14, 0, 1);
    const P = (u, w) => [x0 + u * ca + w * sa, y0 + u * sa - w * ca], B = (a, b, c) => p.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]), tip = P(0, -tail * r);
    p.moveTo(tip[0], tip[1]);
    B(P(r * 0.5, -r * tail * 0.66), P(r * 1.05, -r * 0.5), P(r * 1.02, r * 0.05));
    B(P(r, r * 0.78), P(r * 0.5, r * 1.08), P(0, r * 1.08));
    B(P(-r * 0.5, r * 1.08), P(-r, r * 0.78), P(-r * 1.02, r * 0.05));
    B(P(-r * 1.05, -r * 0.5), P(-r * 0.5, -r * tail * 0.66), tip);
    p.closePath();
    return p;
  }

  // The whole fire at one moment. `f` is a snapshot; nothing here changes anything.
  function drawFire(x, f, cx, gy, U, o) {
    o = o || {};
    const M = { X: (u) => cx + u * U, Y: (v) => gy - v * U, U: U }, pal = f.pal, lw = o.icon ? Math.max(1.2, U * 0.16) : U * 0.095;
    if (!o.icon) {
      const sh = clamp(1 - f.y * 0.28, 0.25, 1);
      x.fillStyle = "rgba(10,4,30," + 0.34 * sh + ")"; x.beginPath(); x.ellipse(cx + f.xo * U, gy + U * 0.1, U * 1.0 * f.W * sh, U * 0.13 * sh, 0, 0, TAU); x.fill();
    }
    const body = bodyPath(M, f, 1, 0, f.rip, 0, f.nodes, f.H, f.W), shapes = [body];
    (f.fingers || []).forEach((t) => { const q = fingerPath(M, f, t, 1); if (q) shapes.push(q); });
    const blobs = (f.blobs || []).map((d) => blobPath(M, d, 1));
    x.lineJoin = "round"; x.lineCap = "round"; x.strokeStyle = pal.line; x.lineWidth = lw * 2;
    if (!o.icon) { x.save(); x.translate(0, U * 0.05); shapes.forEach((p) => x.stroke(p)); x.restore(); } // the same chunky edge the game's buttons have
    shapes.forEach((p) => x.stroke(p));
    x.lineWidth = lw * 1.5; blobs.forEach((p) => x.stroke(p));
    x.fillStyle = pal.out; shapes.forEach((p) => x.fill(p)); blobs.forEach((p) => x.fill(p));
    x.fillStyle = pal.mid;
    (f.fingers || []).forEach((t) => { const q = fingerPath(M, f, t, 0.56); if (q) x.fill(q); });
    x.fillStyle = pal.top; x.globalAlpha = 0.7;
    (f.blobs || []).forEach((d) => { const r = d.r * Math.min(1, d.scale) * U; x.beginPath(); x.arc(M.X(d.x) - r * 0.32, M.Y(d.y) - r * 0.3, r * 0.24, 0, TAU); x.fill(); });
    x.globalAlpha = 1;
    if (f.ash < 0.92) LAYERS.forEach((l) => { x.fillStyle = pal[l.c]; x.fill(bodyPath(M, f, l.s, l.lift, f.rip * l.rip, l.ph, f.lag[l.lag], f.lagH[l.lag], f.lagW[l.lag])); });
    if (f.ember > 0.02) {
      x.save(); x.globalAlpha = clamp(f.ember * 1.4, 0, 1);
      x.fillStyle = "#FF6A24"; x.fill(bodyPath(M, f, 0.62, 0.06, 0, 0, f.nodes, Math.max(f.H, 0.3) * 0.72, f.W * 0.9));
      x.fillStyle = "#FFC24A"; x.fill(bodyPath(M, f, 0.32, 0.1, 0, 0, f.nodes, Math.max(f.H, 0.3) * 0.72, f.W * 0.9));
      x.restore();
    }
    if (!o.icon && f.ash < 0.5 && f.H > 0.45) { // a slick of light that slides on the body, like wet goo
      const s0 = 0.2 + Math.sin(f.T * 2.3) * 0.05, pts = [];
      for (let i = 0; i <= 6; i++) { const s = s0 + (i / 6) * 0.2; pts.push([f.xo + spineX(f.nodes, s) - prof(s) * W0 * f.W * 0.72, f.y + CAP + s * LEN * f.H]); }
      x.save(); x.strokeStyle = pal.top; x.globalAlpha = 0.42; x.lineWidth = U * 0.075; x.beginPath(); x.moveTo(M.X(pts[0][0]), M.Y(pts[0][1])); pts.forEach((q) => x.lineTo(M.X(q[0]), M.Y(q[1]))); x.stroke(); x.restore();
    }
    if (f.ice > 0.01) drawIce(x, f, M);
  }
  function drawIce(x, f, M) {
    // The block is cut to fit whatever pose the ice caught.
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i <= 12; i++) { const k = i / 12, c = f.xo + spineX(f.nodes, k) + f.curl * k * k * k * k * 0.95, wd = prof(k) * W0 * f.W; lo = Math.min(lo, c - wd); hi = Math.max(hi, c + wd); }
    const U = M.U, q = clamp(f.ice, 0, 1), W = Math.max(2.3, hi - lo + 0.5), H = CAP + LEN * f.H + 0.34, l = M.X((hi + lo) / 2 - W / 2), w = W * U, full = H * U, h = full * q, top = M.Y(0) - h + U * 0.04, r = U * 0.24;
    x.save();
    const rad = Math.min(r, h / 2);
    x.beginPath(); x.moveTo(l + rad, top); x.arcTo(l + w, top, l + w, top + h, rad); x.arcTo(l + w, top + h, l, top + h, rad); x.arcTo(l, top + h, l, top, rad); x.arcTo(l, top, l + w, top, rad); x.closePath(); x.fillStyle = "rgba(164,224,255,.46)"; x.fill();
    x.lineWidth = Math.max(1.6, U * 0.055); x.strokeStyle = "rgba(255,255,255,.95)"; x.stroke();
    x.clip();
    x.fillStyle = "rgba(255,255,255,.5)";
    x.beginPath(); x.moveTo(l + w * 0.1, top + full * 0.46); x.lineTo(l + w * 0.42, top + r * 0.6); x.lineTo(l + w * 0.6, top + r * 0.6); x.lineTo(l + w * 0.1, top + full * 0.68); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(l + w * 0.93, top + full * 0.3); x.lineTo(l + w * 0.84, top + full * 0.34); x.lineTo(l + w * 0.68, top + full * 0.74); x.lineTo(l + w * 0.76, top + full * 0.72); x.closePath(); x.fill();
    if (f.glint > -8) { const g = l + w / 2 + f.glint * U; x.fillStyle = "rgba(255,255,255,.65)"; x.beginPath(); x.moveTo(g - U * 0.3, top + h); x.lineTo(g - U * 0.05, top + h); x.lineTo(g + U * 0.75, top); x.lineTo(g + U * 0.5, top); x.closePath(); x.fill(); }
    if (f.crack > 0.01) {
      x.strokeStyle = "rgba(255,255,255,.92)"; x.lineWidth = Math.max(1.2, U * 0.04); x.lineJoin = "miter";
      const cc = l + w / 2, cy = top + full * 0.56, n = Math.round(4 + f.crack * 6), reach = f.crack * U * 1.3;
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.5, b = a + 0.5; x.beginPath(); x.moveTo(cc, cy); x.lineTo(cc + Math.cos(a) * reach * 0.55, cy + Math.sin(a) * reach * 0.55); x.lineTo(cc + Math.cos(b) * reach, cy + Math.sin(b) * reach); x.stroke(); }
    }
    x.restore();
  }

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
      if (dt > 0 && !f.manual) { try { f.step(dt); if (f.onScreen !== false) f.render(); } catch (e) { if (!f.failed) { f.failed = true; console.error(e); } } }
    });
    if (LIVE.size) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && LIVE.size) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  // ---- the flame --------------------------------------------------------------------------
  function Flame(opts) {
    opts = opts || {};
    const size = opts.size || 160;
    this.size = size;
    this.U = size / 2.55;
    this.state = MOOD[opts.state] ? opts.state : "lit";
    this.tier = clamp(opts.tier | 0, 0, 4);
    this.manual = !!opts.manual;
    this.dpr = Math.min(opts.dpr || root.devicePixelRatio || 1, 2);
    this.el = document.createElement("span");
    this.el.className = "ru-flame ru-fire";
    this.el.dataset.state = this.state;
    this.el.style.width = Math.round(size * 0.84) + "px";
    this.el.style.height = Math.round(size) + "px";
    this.el.setAttribute("aria-hidden", "true");
    const cv = document.createElement("canvas");
    cv.className = "ru-fire-cv";
    this.S = Math.round(size * 2.3);
    this.ground = this.S * 0.8;
    cv.style.width = this.S + "px"; cv.style.height = this.S + "px";
    cv.style.left = "calc(50% - " + this.S / 2 + "px)";
    cv.style.bottom = -Math.round(this.S * 0.2) + "px";
    this.cv = cv;
    this.x = cv.getContext("2d");
    this.el.appendChild(cv);

    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit";
    this.t = Math.random() * 40;
    this.seed = rnd(2, 12);
    this.H = sp(m.h * (lit ? tr.h : 1));
    this.W = sp(m.w * (lit ? tr.w : 1));
    this.lean = sp(0);
    this.curl = sp(0);
    this.hx = sp(0);
    this.y = 0; this.vy = 0; this.airborne = false;
    this.nodes = Array.from({ length: SPN }, () => ({ x: 0, v: 0 }));
    this.lag = LAYERS.map(() => new Array(SPN).fill(0));
    this.lagH = LAYERS.map(() => this.H.x);
    this.lagW = LAYERS.map(() => this.W.x);
    this.rip = 0.05;
    this.p = { energy: m.energy, tempo: m.tempo, ice: m.ice, ash: m.ash, ember: m.ember, dim: m.dim, gold: lit ? tr.gold : 0, aura: lit ? tr.aura : 0, flash: 0, glint: -9, crack: 0 };
    this.fingers = []; this.blobs = []; this.parts = []; this.q = [];
    this.scene = null;
    this.ov = {};
    this.shiver = 0; this.shT = 0;
    this.nextG = rnd(0.2, 0.7); this.nextF = rnd(0.05, 0.3); this.nextGlint = rnd(1.2, 2.6);
    this.acc = { star: 0, ember: 0, smoke: 0, snow: 0, s: 0 };
    this.still = !!opts.still || !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try { this.render(); } catch (e) { /* the next frame tries again */ }
    if (this.still) return;
    if (!this.manual) {
      LIVE.add(this); wake();
      if (root.IntersectionObserver) {
        this.io = new IntersectionObserver((e) => { this.onScreen = e[e.length - 1].isIntersecting; });
        this.io.observe(this.el);
      }
    }
    // It shies away from a pointer that comes close.
    this.onMove = (e) => {
      const r = this.el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 1), dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 1);
      this.push = -clamp(dx, -1, 1) * clamp(1.5 - Math.hypot(dx, dy), 0, 1) * 0.5;
    };
    if (root.matchMedia && root.matchMedia("(pointer: fine)").matches) root.addEventListener("pointermove", this.onMove, { passive: true });
  }

  Flame.prototype.set = function (state, tier) {
    if (!MOOD[state]) return;
    this.state = state;
    if (tier !== undefined) this.tier = clamp(tier | 0, 0, 4);
    this.el.dataset.state = state;
    if (this.still) {
      const m = MOOD[state], tr = TIER[this.tier], lit = state === "lit", p = this.p;
      this.H.x = this.H.t = m.h * (lit ? tr.h : 1); this.W.x = this.W.t = m.w * (lit ? tr.w : 1);
      this.lagH = LAYERS.map(() => this.H.x); this.lagW = LAYERS.map(() => this.W.x);
      p.ice = m.ice; p.ash = m.ash; p.ember = m.ember; p.dim = m.dim; p.gold = lit ? tr.gold : 0; p.aura = lit ? tr.aura : 0;
      try { this.render(); } catch (e) { /* nothing to show */ }
    }
  };

  // A scene: a timeline, resolved by the clock or, if no frames come, by a timer.
  Flame.prototype.play = function (kind, dur, to) {
    if (this.scene && this.scene.resolve) this.scene.resolve();
    this.scene = null;
    return new Promise((resolve) => {
      if (this.still || this.dead) { this.set(to); setTimeout(resolve, this.dead ? 0 : 450); return; }
      let done = false;
      const finish = () => { if (done) return; done = true; if (this.scene && this.scene.kind === kind) { this.scene = null; this.set(to); } resolve(); };
      this.scene = { kind: kind, t: 0, dur: dur, fired: {}, to: to, resolve: finish };
      setTimeout(finish, dur * 1000 + 200);
      wake();
    });
  };
  Flame.prototype.once = function (name, at) {
    const s = this.scene;
    if (!s || s.fired[name] || s.t < at) return false;
    s.fired[name] = true;
    return true;
  };
  Flame.prototype.every = function (name, gap, dt) {
    const f = this.scene.fired;
    f[name] = (f[name] || 0) + dt;
    if (f[name] < gap) return false;
    f[name] = 0;
    return true;
  };
  Flame.prototype.extend = function () { this.set("lit"); return this.play("extend", 4.2, "lit"); };
  Flame.prototype.milestone = function (tier) {
    if (tier !== undefined) this.tierNext = clamp(tier | 0, 0, 4);
    this.set("lit");
    return this.play("milestone", 6.4 + (this.tierNext || 0) * 0.4, "lit");
  };
  Flame.prototype.freeze = function () { return this.play("freeze", 5, "frozen"); };
  Flame.prototype.thaw = function () { return this.play("thaw", 4.2, "lit"); };
  Flame.prototype.breakDown = function () { return this.play("break", 5.4, "broken"); };
  Flame.prototype.relight = function () { return this.play("relight", 3.8, "lit"); };
  Flame.prototype.tap = function () {
    if (this.still || this.dead) return;
    wake();
    if (this.state === "frozen") { this.p.ember = Math.min(0.7, this.p.ember + 0.34); this.p.glint = -1.2; this.shiver = 0.6; this.burst("snow", 5); return; }
    if (this.state === "broken") { this.p.ember = Math.min(1, this.p.ember + 0.5); this.burst("star", 3, { y: 0.3 }); return; }
    // It jumps at your finger and comes apart a little.
    this.leap(rnd(4.6, 5.6), coin() * rnd(0.15, 0.4));
    this.throwBlobs(3, 2.6);
    this.burst("star", 7);
    this.p.flash = 0.2;
  };
  // A streak freeze earned: a breath of frost round the fire.
  Flame.prototype.kiss = function () { if (!this.still && !this.dead) { this.burst("snow", 14); this.ring("#9CD6FF", 0.8, 1.5); } };
  Flame.prototype.destroy = function () {
    this.dead = true;
    LIVE.delete(this);
    if (this.io) this.io.disconnect();
    if (this.onMove) root.removeEventListener("pointermove", this.onMove);
    if (this.scene && this.scene.resolve) this.scene.resolve();
  };

  // ---- what it can do -------------------------------------------------------------------------
  Flame.prototype.after = function (sec, fn) { this.q.push({ at: sec, fn: fn }); };
  Flame.prototype.leap = function (v, side) { // a crouch, then up
    if (this.airborne || this.crouching) return;
    this.crouching = true;
    this.H.v -= 5.5; this.W.v += 3.4; this.rip = Math.max(this.rip, 0.1);
    this.after(0.09, () => {
      this.crouching = false; this.airborne = true; this.vy = v; this.y = 0.001;
      this.hx.t = clamp(this.hx.t + (side || 0), -0.4, 0.4); this.H.v += v * 1.5; this.W.v -= v * 0.7;
      this.lean.v += (side || 0) * -2.6;
      this.burst("ember", 4);
    });
  };
  Flame.prototype.land = function (speed) {
    const k = clamp(speed / 7, 0.2, 1.4);
    this.H.v -= 9 * k; this.W.v += 6 * k; this.rip = Math.max(this.rip, 0.1 + 0.16 * k);
    this.hx.t *= 0.45;
    this.lean.v += coin() * 3 * k;
    if (k > 0.42) this.throwBlobs(Math.round(1 + k * 2), 1.9 + k * 0.9, true);
    this.burst("ember", Math.round(3 + k * 5), { ground: true });
  };
  Flame.prototype.whip = function (dir, amt) { this.lean.v += dir * amt; this.nodes.forEach((n, i) => { n.v -= dir * amt * (0.15 + i * 0.1); }); this.rip = Math.max(this.rip, 0.11); };
  Flame.prototype.stretch = function (a) { this.H.v += a; this.W.v -= a * 0.55; this.rip = Math.max(this.rip, 0.09); };
  Flame.prototype.addFinger = function (o) {
    if (this.fingers.length >= (o && o.len ? 4 : 2)) return;
    o = o || {};
    const side = o.side || (this.fingers.length ? this.fingers[0].side : (Math.abs(this.lean.x) > 0.04 ? Math.sign(this.lean.x) : coin())), tall = o.len || rnd(0.26, 0.66);
    this.fingers.push({ side: side, s: o.s !== undefined ? o.s : rnd(0.22, 0.62), vs: rnd(0.18, 0.5), ang: o.ang || rnd(0.2, 0.68), wob: rnd(0, 6), len: { x: 0, v: rnd(2, 6), t: tall }, age: 0, hold: o.hold || rnd(0.14, 0.42), spit: o.spit !== undefined ? o.spit : Math.random() < 0.34 });
  };
  Flame.prototype.throwBlobs = function (n, v, fromTop) {
    for (let i = 0; i < n && this.blobs.length < 16; i++) {
      const a = rnd(-1.15, 1.15), s = rnd(0.82, 1.15), L = LEN * this.H.x;
      this.blobs.push({ x: this.hx.x + Math.sin(a) * 0.5, y: this.y + CAP + (fromTop ? rnd(0.5, 0.9) : rnd(0.7, 1)) * L, vx: Math.sin(a) * v * 0.8 + this.hx.v * 0.2, vy: Math.cos(a) * v * s, r: rnd(0.1, 0.2), scale: 0.1, age: 0, life: rnd(1.5, 2.4), float: Math.random() < 0.18, armed: 0.28 });
    }
  };
  Flame.prototype.spawn = function (o) { if (this.parts.length < 180) this.parts.push(Object.assign({ age: 0, life: 1, x: 0, y: 0, vx: 0, vy: 0, g: 0, r: 0.03, drag: 0, rot: 0, spin: 0 }, o)); };
  const STARCOL = ["#FFE36B", "#FFF3B8", "#FFB23E", "#FF8AD0", "#C9B4FF"];
  Flame.prototype.burst = function (kind, n, a) {
    a = a || {};
    const H = this.H.x * LEN + CAP;
    for (let i = 0; i < n; i++) {
      if (kind === "star") {
        const ang = rnd(-1.5, 1.5), v = rnd(1.2, a.speed || 3.4);
        this.spawn({ k: "star", col: STARCOL[(Math.random() * STARCOL.length) | 0], x: this.hx.x + rnd(-0.5, 0.5), y: this.y + (a.y !== undefined ? a.y : H * rnd(0.3, 0.92)), vx: Math.sin(ang) * v, vy: Math.cos(ang) * v, g: -2.2, drag: 1, r: rnd(0.07, 0.15), life: rnd(0.6, 1.25), rot: rnd(0, 3), spin: rnd(-7, 7), wob: rnd(0, 6) });
      } else if (kind === "ember") {
        const ang = rnd(-1.3, 1.3), v = rnd(0.8, 2.2);
        this.spawn({ k: "dot", col: Math.random() < 0.5 ? "#FF8A12" : "#FFC52E", x: this.hx.x + rnd(-0.7, 0.7), y: a.ground ? rnd(0.02, 0.2) : this.y + H * rnd(0.2, 0.8), vx: Math.sin(ang) * v, vy: Math.cos(ang) * v, g: -3, r: rnd(0.025, 0.05), life: rnd(0.35, 0.7) });
      } else if (kind === "suck") {
        const ang = rnd(0, TAU), R = rnd(1.2, 2);
        this.spawn({ k: "mote", col: STARCOL[(Math.random() * 3) | 0], x0: Math.cos(ang) * R, y0: 1.1 + Math.sin(ang) * R, r: rnd(0.03, 0.06), life: rnd(0.3, 0.5) });
      } else if (kind === "snow") {
        this.spawn({ k: "snow", x: rnd(-1.15, 1.15), y: H + rnd(-0.6, 0.6), vx: rnd(-0.2, 0.2), vy: rnd(-0.55, -0.2), r: rnd(0.03, 0.06), life: rnd(1.1, 2.1), rot: rnd(0, 3), spin: rnd(-1, 1) });
      } else if (kind === "shard") {
        const ang = rnd(0, TAU), v = rnd(2, 5.4), s = rnd(0.06, 0.2), pts = [[s * rnd(1.4, 2.2), 0], [-s * rnd(0.2, 0.6), s * rnd(0.34, 0.6)], [-s * rnd(0.7, 1.2), -s * rnd(0.1, 0.4)]];
        this.spawn({ k: "shard", x: rnd(-0.8, 0.8), y: rnd(0.1, H), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.8 + 1.1, g: -7, drag: 0.15, life: rnd(0.8, 1.4), rot: rnd(0, 6), spin: rnd(-10, 10), pts: pts });
      } else if (kind === "drip") {
        this.spawn({ k: "drip", x: rnd(-0.7, 0.7), y: rnd(0.3, H * 0.9), vx: rnd(-0.15, 0.15), vy: rnd(-0.3, 0.2), g: -7.5, r: rnd(0.035, 0.065), life: rnd(0.45, 0.9) });
      } else if (kind === "confetti") {
        const ang = rnd(-1.4, 1.4), v = rnd(2.2, 6), cs = ["#FF5A5F", "#FFD23F", "#7C63FF", "#3FDD9B", "#FF8FC0", "#39A7FF"];
        this.spawn({ k: "conf", col: cs[(Math.random() * cs.length) | 0], x: rnd(-0.4, 0.4), y: H * 0.85, vx: Math.sin(ang) * v, vy: Math.cos(ang) * v, g: -4.6, drag: 1.1, r: rnd(0.05, 0.1), life: rnd(1.5, 2.6), rot: rnd(0, 6), spin: rnd(-11, 11) });
      }
    }
  };
  Flame.prototype.ring = function (col, life, max) { this.spawn({ k: "ring", col: col, r: 0.3, max: max || 2.2, life: life || 0.8, y: 1.05 }); };
  Flame.prototype.puff = function (big) { this.spawn({ k: "smoke", x: rnd(-0.05, 0.05), y: this.H.x * LEN + CAP, vx: rnd(-0.08, 0.08), vy: rnd(0.7, 1.05), r: big ? rnd(0.2, 0.3) : rnd(0.12, 0.2), grow: 0.26, life: rnd(1.5, 2.5) }); };

  // A piece of its character: picked at random, never the same twice in a row.
  const MOVES = [["hop", 5], ["whip", 5], ["reach", 3], ["splat", 2], ["curl", 3], ["shimmy", 2], ["sneak", 1], ["spit", 2]];
  Flame.prototype.gesture = function (nervous) {
    let total = 0, k;
    const moves = MOVES.filter((m) => m[0] !== this.lastMove && (!nervous || !(m[0] === "hop" || m[0] === "sneak")));
    moves.forEach((m) => { total += m[1]; });
    let r = Math.random() * total;
    for (const m of moves) { r -= m[1]; if (r <= 0) { k = m[0]; break; } }
    k = k || "whip"; this.lastMove = k;
    const d = coin();
    if (k === "hop") this.leap(rnd(3.4, 5.6), d * rnd(0.15, 0.4));
    else if (k === "whip") this.whip(d, rnd(5.2, 9.5));
    else if (k === "reach") { this.stretch(rnd(5, 8.5)); this.burst("star", 2); }
    else if (k === "splat") { this.H.v -= rnd(7, 10); this.W.v += 5; this.rip = 0.22; }
    else if (k === "curl") { this.curl.v += d * rnd(9, 13); this.after(0.3, () => this.burst("star", 3)); }
    else if (k === "shimmy") this.shimmy = 0.5;
    else if (k === "sneak") { this.lean.t = d * 0.55; this.H.v -= 3; this.after(0.34, () => { this.lean.t = 0; this.whip(-d, 12); this.stretch(6); }); }
    else if (k === "spit") { this.addFinger({ len: rnd(0.8, 1.15), spit: true, s: rnd(0.3, 0.6), hold: 0.12 }); this.throwBlobs(1, 3); }
  };

  // ---- each frame -----------------------------------------------------------------------------
  Flame.prototype.step = function (dt) {
    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit", p = this.p;
    const ov = (this.ov = {});
    this.shiver = Math.max(0, this.shiver - dt * 0.8);
    this.q = this.q.filter((j) => { j.at -= dt; if (j.at <= 0) { j.fn(); return false; } return true; });
    if (this.scene) this.runScene(dt);
    const a = (k, base) => (ov[k] !== undefined ? ov[k] : base);
    const inFire = !this.scene ? lit : ov.lit !== undefined ? ov.lit : false;
    // What it aims for.
    p.ice = ov.ice !== undefined ? ov.ice : towards(p.ice, m.ice, 4, dt);
    p.ash = ov.ash !== undefined ? ov.ash : towards(p.ash, m.ash, 3, dt);
    p.dim = ov.dim !== undefined ? ov.dim : towards(p.dim, inFire ? 0 : m.dim, 6, dt);
    p.gold = ov.gold !== undefined ? ov.gold : towards(p.gold, inFire ? tr.gold : 0, 2.2, dt);
    p.aura = ov.aura !== undefined ? ov.aura : towards(p.aura, inFire ? tr.aura : 0, 2.2, dt);
    p.ember = ov.ember !== undefined ? ov.ember : towards(p.ember, m.ember, 5, dt);
    p.energy = towards(p.energy, a("energy", m.energy), 5, dt);
    p.tempo = towards(p.tempo, a("tempo", m.tempo), ov.tempoRate || 5, dt);
    p.flash = Math.max(0, p.flash - dt * 1.3);
    p.crack = ov.crack !== undefined ? ov.crack : towards(p.crack, 0, 6, dt);
    const live = clamp(1 - p.ice, 0, 1); // ice stops everything
    const d2 = dt * live;
    this.t += dt * p.tempo;
    const clock = this.t;
    this.H.t = a("h", m.h * (inFire ? tr.h : 1));
    this.W.t = a("w", m.w * (inFire ? tr.w : 1));
    spring(this.H, ov.hk || 120, ov.hc || 8, d2);
    spring(this.W, 100, 9, d2);
    this.curl.t = Math.sin(this.t * 1.05 + this.seed) * 0.4 * p.energy;
    spring(this.curl, 60, 5.5, d2);
    this.rip = towards(this.rip, 0.018 + 0.05 * p.energy, 3.2, d2);
    // In the air, and landing.
    if (this.airborne) {
      this.vy -= GRAV * dt; this.y += this.vy * dt;
      if (this.y <= 0) { const s = -this.vy; this.y = 0; this.vy = 0; this.airborne = false; this.land(s); }
    }
    spring(this.hx, 26, 5, d2);
    if (!this.airborne) this.hx.t = towards(this.hx.t, 0, 0.9, d2);
    // The spine: each part chases the one below it, so a move runs up the body and ends in a flick.
    spring(this.lean, 24, 3.6, d2);
    const wind = (Math.sin(clock * 3.1 + this.seed) * 0.65 + Math.sin(clock * 7.3 + this.seed * 2) * 0.35) * 0.16 * p.energy;
    const lean = this.lean.x + (this.push || 0) + a("lean", 0);
    if (this.shimmy > 0) { this.shimmy -= dt; this.lean.v += Math.sin(this.shimmy * 62) * 30 * dt; this.rip = Math.max(this.rip, 0.16); }
    let prev = lean * 0.18;
    this.shT += dt;
    this.nodes.forEach((n, i) => {
      const f = (i + 1) / SPN, target = prev * 0.94 + (lean * f * f * 1.25 + wind * f) / (1 + i * 0.3);
      n.v += ((target - n.x) * (150 - i * 22) - n.v * (11.5 - i * 1.25)) * d2;
      n.x += n.v * d2;
      if (this.shiver) n.x += Math.sin(this.shT * (61 + i * 13)) * this.shiver * 0.03 * f;
      prev = n.x;
    });
    // The colours inside slosh after the body, like liquid in something shaken.
    LAYERS.forEach((l, j) => {
      const r = [15, 10, 7][j];
      this.nodes.forEach((n, i) => { this.lag[j][i] = towards(this.lag[j][i], n.x, r * live + 0.001, dt); });
      this.lagH[j] = towards(this.lagH[j], this.H.x, r * 1.3 * live + 0.001, dt);
      this.lagW[j] = towards(this.lagW[j], this.W.x, r * 1.3 * live + 0.001, dt);
    });
    // Fingers run up the sides; some throw a blob off their tip.
    this.fingers = this.fingers.filter((t) => {
      t.age += d2; t.s = clamp(t.s + t.vs * d2, 0.08, 0.82);
      if (t.age > t.hold && t.len.t > 0) {
        if (t.spit && t.len.x > 0.3) { const q = fingerAt(this.snap(), t); this.blobs.push({ x: q.tx, y: q.ty, vx: Math.sin(q.ang) * rnd(1.8, 3), vy: Math.cos(q.ang) * rnd(2.2, 3.6), r: rnd(0.09, 0.16), scale: 0.6, age: 0, life: rnd(1.3, 2.1), float: Math.random() < 0.3, armed: 0.3 }); }
        t.len.t = 0;
      }
      spring(t.len, 150, 11, d2);
      return !(t.len.t === 0 && t.len.x < 0.05);
    });
    // Blobs arc away and are swallowed when they come back.
    const f0 = this.snap();
    this.blobs = this.blobs.filter((d) => {
      d.age += dt; d.scale = Math.min(1, d.scale + dt * 8);
      d.armed -= dt;
      d.vy -= (d.float ? -1.1 : 6.4) * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.float) { d.vx *= 1 - dt; d.r *= 1 - dt * 1.4; if (d.r < 0.02) return false; }
      if (d.y <= 0.06 && !d.float) { if (Math.abs(d.vy) > 1.6) { d.vy = -d.vy * 0.5; d.y = 0.07; this.burst("ember", 1, { ground: true }); } else return false; }
      if (d.armed <= 0 && !d.float) {
        const s = clamp((d.y - this.y - CAP) / (LEN * this.H.x), 0, 1), half = prof(s) * W0 * this.W.x;
        if (d.y >= this.y && Math.abs(d.x - f0.xo - spineX(f0.nodes, s)) < half * 0.94) { this.rip = Math.max(this.rip, 0.13); this.H.v += 1.1; this.lean.v += (d.x - f0.xo) * 2.4; return false; }
        d.vx += (this.hx.x - d.x) * dt * 3.2; // pulled home
      }
      return d.age < d.life;
    });
    if (!this.scene) this.idle(dt);
    else if (ov.lively) this.idle(dt, true);
    // Particles.
    this.parts.forEach((q) => {
      q.age += dt;
      q.vy += q.g * dt; if (q.drag) { const r = 1 - q.drag * dt; q.vx *= r; q.vy *= r; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.spin * dt;
      if (q.k === "star") q.x += Math.sin(q.age * 11 + q.wob) * 0.9 * dt;
      if (q.k === "smoke") { q.r += (q.grow || 0) * dt; q.x += Math.sin(q.y * 3.2 + this.t * 1.6) * 0.3 * dt; }
    });
    this.parts = this.parts.filter((q) => q.age < q.life);
  };
  // A plain picture of where everything is, for drawing and for working things out.
  Flame.prototype.snap = function () {
    const stretch = this.airborne ? clamp(this.vy * 0.05, -0.14, 0.34) : 0, H = Math.max(0.12, this.H.t * 0.58, this.H.x * (1 + stretch)), vol = Math.sqrt(clamp(this.H.t / Math.max(H, 0.1), 0.55, 1.7));
    return { T: this.t, y: this.y, xo: this.hx.x, H: H, W: clamp(this.W.x * vol, 0.3, this.W.t * 1.3), nodes: this.nodes.map((n) => n.x), curl: this.curl.x, lean: this.lean.x, rip: this.rip, lag: this.lag, lagH: this.lagH, lagW: this.lagW.map((w) => w * vol), fingers: this.fingers, blobs: this.blobs, ash: this.p.ash, ember: this.p.ember, ice: this.p.ice, glint: this.p.glint, crack: this.p.crack };
  };

  Flame.prototype.idle = function (dt, inScene) {
    const st = inScene ? "lit" : this.state, p = this.p, tr = TIER[this.tier];
    this.nextG -= dt; this.nextF -= dt; this.nextGlint -= dt;
    if (st === "lit" || st === "risk") {
      const nervous = st === "risk";
      if (this.nextF <= 0) { this.addFinger(nervous ? { len: rnd(0.22, 0.5) } : undefined); this.nextF = rnd(0.14, 0.46); }
      if (this.nextG <= 0) { this.gesture(nervous); this.nextG = (nervous ? rnd(0.3, 0.75) : rnd(0.42, 1.2)); }
      this.acc.star += dt * 2 * tr.stars * (nervous ? 0.4 : 1);
      while (this.acc.star > 1) { this.acc.star -= 1; this.burst("star", 1, { speed: 2.4 }); }
      this.acc.ember += dt * 5;
      while (this.acc.ember > 1) { this.acc.ember -= 1; this.burst("ember", 1); }
    } else if (st === "dozing") {
      // Asleep and heavy: slow breaths, and now and then a twitch.
      this.H.v += Math.sin(this.t * 2.4) * 0.5 * dt * 6;
      if (this.nextG <= 0) { if (Math.random() < 0.5) this.whip(coin(), 1.8); else this.addFinger({ len: rnd(0.14, 0.3), spit: false, hold: 0.4 }); this.nextG = rnd(1.2, 3); }
    } else if (st === "frozen") {
      if (this.nextGlint <= 0) { p.glint = -1.4; this.nextGlint = rnd(2.8, 5.2); }
      this.acc.snow += dt * 1.6;
      while (this.acc.snow > 1) { this.acc.snow -= 1; this.burst("snow", 1); }
      p.ember = 0.1 + Math.pow(Math.max(0, Math.sin(this.t * 0 + performance.now() / 570)), 22) * 0.2;
    } else if (st === "broken") {
      this.acc.smoke += dt * 2.2;
      while (this.acc.smoke > 1) { this.acc.smoke -= 1; if (Math.sin(this.t * 1.6) > -0.2) this.puff(); }
      p.ember = 0.26 + Math.sin(this.t * 3) * 0.1;
      if (this.nextG <= 0) { this.H.v += 2.2; this.burst("ember", 2, { ground: true }); this.nextG = rnd(1.4, 3.2); } // it still tries
    }
    if (p.glint > -8) { p.glint += dt * 2.4; if (p.glint > 2.2) p.glint = -9; }
  };

  Flame.prototype.runScene = function (dt) {
    const s = this.scene, ov = this.ov, p = this.p;
    s.t += dt;
    const t = s.t;
    if (this.once("__end", s.dur)) { const r = s.resolve; r(); return; }
    const k = s.kind, tr = TIER[this.tier];
    if (k === "extend") {
      if (t < 0.5) { // it gathers itself, shaking
        ov.h = lerp(0.72, 0.5, ease(t / 0.5)); ov.w = 1.18; ov.energy = 0.3; ov.dim = lerp(0.72, 0.2, t / 0.5); ov.lit = false; this.shiver = 0.5 + t;
        if (this.every("s", 0.02, dt)) this.burst("suck", 1);
      } else ov.lit = true;
      if (this.once("launch", 0.5)) { p.flash = 0.3; this.vy = 6.8; this.y = 0.001; this.airborne = true; this.H.v += 13; this.burst("star", 22, { speed: 5 }); this.ring("#FFB21E", 0.9); this.throwBlobs(6, 4.4); }
      if (t >= 0.5 && t < 1.25) { ov.h = 1.36; ov.w = 0.86; ov.energy = 1.4; ov.tempo = 1.4; }
      if (this.once("d1", 1.6)) this.leap(4.8, -0.4);
      if (this.once("d2", 2.25)) this.leap(5.2, 0.5);
      if (this.once("d3", 2.95)) { this.curl.v += 13; this.burst("star", 8); }
      if (t >= 1.25) { ov.lively = true; ov.energy = 1.25; ov.tempo = 1.2; }
    } else if (k === "milestone") {
      const lv = this.tierNext || 0, end = s.dur;
      ov.lit = true;
      if (t < 0.7) { ov.h = lerp(0.96, 0.54, ease(t / 0.7)); ov.w = 1.16; ov.energy = 0.3; this.shiver = 0.4 + t * 0.6; if (this.every("s", 0.012, dt)) this.burst("suck", 2); }
      if (this.once("l1", 0.7)) { p.flash = 0.3; this.vy = 6.8; this.y = 0.001; this.airborne = true; this.H.v += 12; this.burst("star", 28, { speed: 5 }); this.ring("#FFB21E", 1); this.throwBlobs(5, 4.4); }
      if (t >= 0.7 && t < 1.2) { ov.h = 1.36; ov.w = 0.86; ov.energy = 1.4; ov.tempo = 1.45; ov.gold = 0.5; }
      if (t >= 1.2 && t < 1.85) { ov.h = lerp(1.2, 0.56, ease(seg(1.2, 1.85, t))); ov.w = 1.14; ov.gold = lerp(0.5, 0.75, seg(1.2, 1.85, t)); ov.energy = 0.5; this.shiver = 0.5; if (t > 1.5 && this.every("s", 0.012, dt)) this.burst("suck", 2); }
      if (this.once("l2", 1.85)) { p.flash = 0.3; this.vy = 7.6; this.y = 0.001; this.airborne = true; this.H.v += 16; this.burst("star", 46 + lv * 12, { speed: 6.2 }); this.burst("confetti", 34 + lv * 10); this.ring("#FFD23F", 1.2, 2.6); this.ring("#FFFFFF", 0.7, 1.9); this.throwBlobs(9, 5.2); }
      if (t >= 1.85 && t < 2.5) { ov.h = 1.5; ov.w = 0.88; ov.energy = 1.5; ov.gold = 1; ov.tempo = 1.5; ov.aura = lv >= 4 ? 1 : 0; }
      if (t >= 2.5 && t < end - 1.2) {
        ov.h = 1.32 + Math.sin(t * 4.2) * 0.05; ov.w = 1.02; ov.gold = 1; ov.tempo = 1.3; ov.energy = 1.4; ov.aura = lv >= 4 ? 1 : 0; ov.lively = true;
        if (this.every("c", 0.09, dt)) this.burst("star", 3, { speed: 5.4 });
      }
      if (this.once("l3", 3.6) && lv >= 2) { this.burst("confetti", 20 + lv * 8); this.ring("#FFD23F", 1, 2.2); this.leap(5.4, 0); }
      if (t >= end - 1.2) { const q = seg(end - 1.2, end, t); ov.gold = lerp(1, TIER[lv].gold, q); ov.aura = lerp(lv >= 4 ? 1 : 0, TIER[lv].aura, q); ov.h = lerp(1.32, TIER[lv].h, ease(q)); ov.lively = true; ov.energy = 1.1; }
      if (t >= end - 0.05 && this.tierNext !== undefined) this.tier = this.tierNext;
    } else if (k === "freeze") {
      if (t < 0.9) { // it feels it coming and panics
        ov.lit = true; ov.energy = 1.3; ov.tempo = lerp(1, 1.6, t / 0.9); ov.lively = true; ov.ice = 0; ov.ember = 0; this.shiver = seg(0.15, 0.9, t) * 1.2;
        if (this.every("s", 0.11, dt)) this.burst("snow", 2);
      } else {
        const q = seg(0.9, 3.4, t);
        ov.ice = lerp(0, 1.14, Math.pow(q, 0.82)); ov.tempo = 1.1 * (1 - ease(seg(0.25, 0.96, q))); ov.tempoRate = 30; ov.energy = 1 - q; ov.h = 1.12; ov.w = 0.92; ov.ember = 0.12;
        this.shiver = (1 - q) * 0.8;
        if (this.every("s", 0.2, dt) && q < 1) this.burst("snow", 2);
      }
      if (this.once("last", 1.5)) { this.whip(coin(), 9); this.stretch(8); } // caught in the middle of one last move
      if (this.once("tink", 3.4)) { p.glint = -1.3; this.burst("snow", 10); this.ring("#9CD6FF", 0.9, 2); }
      if (t >= 3.4) { ov.ice = lerp(1.14, 1.4, seg(3.4, 4, t)); ov.tempo = 0; ov.tempoRate = 30; ov.energy = 0; ov.ember = 0.12 + Math.pow(Math.max(0, Math.sin((t - 3.9) * 3)), 8) * 0.4; }
      if (p.glint > -8) { p.glint += dt * 2.4; if (p.glint > 2.2) p.glint = -9; }
    } else if (k === "thaw") {
      if (t < 1.5) {
        // Three heartbeats from inside; each one shakes the ice and spreads the cracks.
        const beats = [0.28, 0.76, 1.22]; let e = 0.14;
        beats.forEach((b, i) => { const x = t - b; if (x >= 0) e = Math.max(e, (0.42 + i * 0.26) * Math.exp(-x * 5)); });
        ov.ember = Math.min(1, Math.max(e, 0.16 + 0.14 * beats.filter((b) => t > b).length)); ov.ice = 1.4; ov.tempo = 0; ov.tempoRate = 40; ov.energy = 0; ov.crack = beats.filter((b) => t > b).length / 3;
        beats.forEach((b, i) => { if (this.once("beat" + i, b)) { this.burst("snow", 3 + i * 2); this.shiver = 0.4 + i * 0.2; } });
      }
      if (this.once("shatter", 1.5)) { p.flash = 0.3; this.burst("shard", 46); this.burst("snow", 8); this.burst("star", 22, { speed: 5.6 }); this.ring("#9CD6FF", 0.9, 2.5); this.ring("#FFB21E", 0.8, 2); this.burst("drip", 10); this.y = 0.001; this.vy = 6; this.airborne = true; this.H.v += 8; this.throwBlobs(5, 4); }
      if (t >= 1.5) {
        const q = seg(1.5, 4.2, t);
        ov.lit = true; ov.ice = 0; ov.ember = 0; ov.tempo = lerp(1.5, 1, q); ov.tempoRate = 16; ov.energy = 1.3; ov.lively = t > 2;
        ov.h = t < 1.9 ? 1.36 : lerp(1.2, tr.h, ease(q));
        if (this.once("shake", 2.1)) this.shimmy = 0.7; // shakes itself dry
        if (t < 3 && this.every("d", 0.12, dt)) this.burst("drip", 2);
      }
    } else if (k === "break") {
      const tryAt = (a, b, from, to) => lerp(from, to, ease(seg(a, b, t)));
      ov.ice = 0; ov.tempo = t < 3.4 ? 1.3 : 0.5;
      if (t < 0.6) { ov.h = tryAt(0, 0.6, 1, 0.5); ov.w = 0.95; ov.energy = 0.9; ov.lit = true; ov.dim = 0.2; }
      else if (t < 1.1) { ov.h = tryAt(0.6, 1.1, 0.5, 0.92); ov.w = 0.86; ov.energy = 1.1; ov.dim = 0.25; }
      else if (t < 1.8) { ov.h = tryAt(1.1, 1.8, 0.92, 0.36); ov.w = 0.78; ov.ash = seg(1.2, 1.8, t) * 0.3; ov.dim = 0.45; ov.energy = 0.6; }
      else if (t < 2.3) { ov.h = tryAt(1.8, 2.3, 0.36, 0.62); ov.w = 0.7; ov.ash = 0.3; ov.dim = 0.55; ov.energy = 0.7; }
      else if (t < 3.4) { ov.h = tryAt(2.3, 3.4, 0.62, 0.24); ov.w = 0.64; ov.ash = lerp(0.3, 1, seg(2.3, 3.4, t)); ov.ember = 0.8; ov.energy = 0.3; }
      else { ov.h = 0.3; ov.w = 0.6; ov.ash = 1; ov.ember = lerp(0.9, 0.3, seg(3.4, 5.4, t)); ov.energy = 0.1; }
      if (this.once("t1", 0.62)) { this.stretch(9); this.burst("ember", 8); }
      if (this.once("t2", 1.82)) { this.stretch(7); this.burst("ember", 5); this.whip(coin(), 5); }
      if (this.once("out", 3.4)) { this.puff(true); this.burst("ember", 3, { ground: true }); }
      if (t > 3.4 && this.every("p", 0.11, dt)) this.puff(t < 4.4);
    } else if (k === "relight") {
      if (t < 0.9) { ov.h = 0.3; ov.w = 0.6; ov.ash = 1; ov.tempo = 0.5; ov.energy = 0.1; ov.ember = 0.3 + 0.7 * ease(t / 0.9) * (0.7 + 0.3 * Math.sin(t * 22)); }
      if (this.once("catch", 0.9)) { this.burst("star", 10, { y: 0.4 }); this.H.v += 5; }
      if (t >= 0.9 && t < 1.5) { const q = seg(0.9, 1.5, t); ov.ash = lerp(0.9, 0.1, q); ov.h = lerp(0.3, 0.56, q); ov.w = 0.72; ov.ember = lerp(0.9, 0, q); ov.tempo = 1.3; ov.energy = 0.7; ov.dim = 0.3; }
      if (t >= 1.5 && t < 2.3) { ov.ash = 0; ov.lit = true; const q = seg(1.5, 2.3, t); ov.h = 0.56 + q * 0.34 + Math.sin(q * 11) * 0.05; ov.tempo = 1.3; ov.w = lerp(0.76, 0.96, q); ov.ember = 0; ov.energy = 1; }
      if (this.once("hop1", 1.7)) this.leap(4.6, 0.3);
      if (this.once("up", 2.3)) { p.flash = 0.3; this.y = 0.001; this.vy = 6.2; this.airborne = true; this.H.v += 11; this.burst("star", 20, { speed: 4.8 }); this.ring("#FFB21E", 0.9); this.throwBlobs(4, 3.8); }
      if (t >= 2.3) { const q = seg(2.3, 3.8, t); ov.lit = true; ov.ash = 0; ov.ember = 0; ov.h = lerp(1.3, tr.h, ease(q)); ov.w = lerp(0.9, tr.w, ease(q)); ov.tempo = lerp(1.3, 1, q); ov.energy = 1.2; ov.lively = true; }
    }
  };

  // Draws the frame.
  Flame.prototype.render = function () {
    if (this.dead) return;
    const cv = this.cv, full = Math.round(this.S * this.dpr);
    if (cv.width !== full) { cv.width = full; cv.height = full; }
    const x = this.x, f = this.snap(), cx = this.S / 2;
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.S, this.S);
    f.pal = palette(this.p);
    if (this.p.aura > 0.05) this.drawAura(x, f, cx);
    drawFire(x, f, cx, this.ground, this.U);
    if (this.parts.length) this.drawParts(x, cx);
  };
  Flame.prototype.drawAura = function (x, f, cx) {
    const U = this.U, a = this.p.aura, gy = this.ground, t = performance.now() / 1000;
    for (let i = 0; i < 5; i++) {
      const ang = t * 1.5 + (i / 5) * TAU, rx = U * 1.35, ry = U * 0.44, px = cx + Math.cos(ang) * rx, py = gy - U * 1.2 + Math.sin(ang) * ry;
      x.fillStyle = STARCOL[i % STARCOL.length]; x.globalAlpha = a * (0.55 + 0.45 * Math.sin(ang)); star(x, px, py, U * 0.13, ang); x.fill();
    }
    x.globalAlpha = 1;
  };
  function star(x, X, Y, R, rot) {
    x.beginPath();
    for (let i = 0; i < 8; i++) { const a = rot + (i / 8) * TAU, r = i % 2 ? R * 0.34 : R; const px = X + Math.cos(a) * r, py = Y + Math.sin(a) * r; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
    x.closePath();
  }
  Flame.prototype.drawParts = function (x, cx) {
    const U = this.U, gy = this.ground, X = (u) => cx + u * U, Y = (v) => gy - v * U;
    this.parts.forEach((q) => {
      const k = q.age / q.life, f = 1 - k;
      if (q.k === "star") { x.globalAlpha = Math.min(1, f * 2.4); x.fillStyle = q.col; star(x, X(q.x), Y(q.y), q.r * U * (0.55 + 0.45 * f), q.rot); x.fill(); }
      else if (q.k === "dot") { x.globalAlpha = Math.min(1, f * 2.2); x.fillStyle = q.col; x.beginPath(); x.arc(X(q.x), Y(q.y), q.r * U * (0.5 + f * 0.5), 0, TAU); x.fill(); }
      else if (q.k === "mote") { const c = 1 - Math.pow(1 - k, 3); x.globalAlpha = Math.min(1, k * 4) * (1 - k * k); x.fillStyle = q.col; x.beginPath(); x.arc(X(lerp(q.x0, 0, c)), Y(lerp(q.y0, 0.7, c)), q.r * U, 0, TAU); x.fill(); }
      else if (q.k === "smoke") { const r = q.r * U; x.globalAlpha = Math.min(1, f * 1.5) * 0.75; x.fillStyle = "#CFC9E2"; x.beginPath(); x.arc(X(q.x), Y(q.y), r, 0, TAU); x.arc(X(q.x) + r * 0.78, Y(q.y) + r * 0.22, r * 0.7, 0, TAU); x.arc(X(q.x) - r * 0.78, Y(q.y) + r * 0.26, r * 0.66, 0, TAU); x.fill(); }
      else if (q.k === "snow") { x.globalAlpha = Math.min(1, f * 2) * Math.min(1, k * 6); x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(X(q.x), Y(q.y), q.r * U, 0, TAU); x.fill(); }
      else if (q.k === "shard") { x.save(); x.globalAlpha = Math.min(1, f * 3); x.translate(X(q.x), Y(q.y)); x.rotate(q.rot); x.beginPath(); q.pts.forEach((pt, i) => { if (i) x.lineTo(pt[0] * U, pt[1] * U); else x.moveTo(pt[0] * U, pt[1] * U); }); x.closePath(); x.fillStyle = "#CFEBFF"; x.fill(); x.lineWidth = Math.max(1, U * 0.03); x.strokeStyle = "#5FA8E8"; x.stroke(); x.restore(); }
      else if (q.k === "drip") { x.globalAlpha = Math.min(1, f * 3); x.fillStyle = "#7CC4F4"; const r = q.r * U; x.beginPath(); x.ellipse(X(q.x), Y(q.y), r * 0.8, r * 1.3, 0, 0, TAU); x.fill(); }
      else if (q.k === "conf") { x.save(); x.globalAlpha = Math.min(1, f * 3); x.translate(X(q.x), Y(q.y)); x.rotate(q.rot); x.scale(1, Math.abs(Math.cos(q.rot * 1.7)) * 0.8 + 0.25); x.fillStyle = q.col; const r = q.r * U; x.fillRect(-r, -r * 0.55, r * 2, r * 1.1); x.restore(); }
      else if (q.k === "ring") { const r = lerp(q.r, q.max, 1 - Math.pow(f, 2.2)); x.strokeStyle = q.col; x.globalAlpha = Math.min(0.75, f * 0.95); x.lineWidth = Math.max(2, U * 0.075 * (0.4 + f)); x.beginPath(); x.ellipse(X(0), Y(q.y), r * U, r * U * 0.9, 0, 0, TAU); x.stroke(); }
    });
    x.globalAlpha = 1;
  };

  // ---- pictures for small places, and for the share card --------------------------------------
  function restPose(state, tier) {
    const st = MOOD[state] ? state : "lit", m = MOOD[st], tr = TIER[tier || 0], lit = st === "lit";
    const H = m.h * (lit ? tr.h : 1), W = m.w * (lit ? tr.w : 1), nodes = st === "lit" ? [0.01, 0.03, 0.06, 0.11, 0.18, 0.26] : new Array(SPN).fill(0), flat = LAYERS.map(() => nodes);
    const f = { T: 12.4, y: 0, xo: 0, H: H, W: W, nodes: nodes, curl: st === "lit" ? 0.14 : 0, lean: 0, rip: 0, lag: flat, lagH: LAYERS.map(() => H), lagW: LAYERS.map(() => W), fingers: [], blobs: [], ash: m.ash, ember: m.ember, ice: m.ice, glint: -9, crack: 0 };
    f.pal = palette({ dim: m.dim, gold: lit ? tr.gold : 0, ice: m.ice, ash: m.ash, flash: 0 });
    return f;
  }
  function icon(state, size, tier) {
    const box = document.createElement("span"), w = Math.round(size * 0.84), hh = Math.round(size);
    box.className = "ru-flame ru-flame-ico";
    box.dataset.state = state;
    box.style.width = w + "px";
    box.style.height = hh + "px";
    box.setAttribute("aria-hidden", "true");
    const c = document.createElement("canvas"), dpr = Math.min(root.devicePixelRatio || 1, 2);
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(hh * dpr); c.style.width = w + "px"; c.style.height = hh + "px"; c.style.display = "block";
    const x = c.getContext("2d");
    if (x) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const f = restPose(state, tier), U = hh / (Math.max(f.H, 1) * LEN + CAP + 0.34);
      drawFire(x, f, w / 2, hh - U * 0.2, U, { icon: true });
    }
    box.appendChild(c);
    return { el: box, set: () => {}, tap: () => {}, destroy: () => {} };
  }
  async function paint(ctx, cx, baseY, h, state, tier) {
    const f = restPose(state || "lit", tier || 0);
    ctx.save();
    drawFire(ctx, f, cx, baseY, h / 2.55);
    ctx.restore();
    return true;
  }

  T.Flame = {
    create: (o) => new Flame(o),
    icon: icon,
    paint: paint,
    tierOf: tierOf,
    available: () => true,
    // When the number should roll and the week should fill, per moment (ms from the start).
    BEATS: { extend: [600, 1050], first: [600, 1050], milestone: [1950, 2450], thaw: [1700, 2300], relight: [2350, 2750], freeze: [3400, 3400] }
  };
})(typeof window !== "undefined" ? window : globalThis);
