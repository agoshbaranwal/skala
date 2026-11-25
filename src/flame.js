/* Skala — the streak fire, drawn flat on an ordinary canvas.
 *
 * His brief, 9-10 Nov 2026: a fire owned by a wizard, heavy, deep colours, a bold outline, no face, very active, with the
 * character Flubber had ("no face but a lot of activity and character to it"). Then, on the first go at that: "the outline
 * is made of too much straight lines ... smooth curves ... the shape should always be elegant in each frame ... a lot of
 * frames make the fire look like a doodle ... I need the frames to instantly show that the fire is a part of a larger
 * animation ... completely smooth ... clunky". No confetti or stars: only what adds to the character of a real fire.
 * Frozen means the fire itself is frozen: no box round it, no overlay.
 *
 * 14 Nov 2026 (Round 21), his note "today the fire seems wobbly ... give it characteristics of an actual fire ... the fire
 * design (texture, colours, lines) aren't going along with the rest of the app", and his pick C of three drawn options: a
 * sticker fire. No dark outline: a white rim, a shine, and the thick shadow every button and card in the app stands on;
 * red tips to a pale core; side tongues that grow, lean out and thin away on their own clocks; a little flame breaking off
 * the tip about every half second, one side then the other. Everything below about moving stays as it was.
 *
 * Why the first go was clunky (measured): it moved by kicking velocities, so 28% of frames were a visible jerk. Here nothing
 * is ever kicked. Every move is a curve that starts and ends at rest, the moves are added together, and the whole pose is a
 * plain function of time. Why it looked like a doodle: tongues were separate shapes stuck on. Here there is one outline,
 * drawn as one flowing curve; a lick is a wave that travels up that curve and the colours inside follow it a moment later.
 *
 *   const f = Triviw.Flame.create({ size: 200, state: "lit", tier: 2 });
 *   host.append(f.el);
 *   f.set("risk");           // lit, dozing, risk, frozen, broken
 *   await f.extend();        // +1 day: it gathers, surges up and dances (never a jump)     4.2 s
 *   await f.milestone(tier); // a milestone: two surges, a gold wash, a fountain of sparks 6.4-8 s
 *   await f.freeze();        // the cold spreads from its heart and stops it mid-move      5.0 s
 *   await f.thaw();          // the ember beats, a few cracks open, it bursts out          4.2 s
 *   await f.breakDown();     // it falters, tries twice, goes out; smoke; a grey coal      5.4 s
 *   await f.relight();       // a spark on the coal, hiccups, a new flame                  3.8 s
 *   f.tap();                 // it reaches up at your finger
 *   f.destroy();
 *   Triviw.Flame.icon(state, size, tier)          // a still drawing for small places
 *   await Triviw.Flame.paint(ctx, cx, baseY, h, state, tier)  // on a canvas (the share card)
 *   Triviw.Flame.tierOf(days)                     // 0-4: the fire grows with the streak
 *
 * Moments resolve on a timer too, so a page that draws no frames never waits on them. */
(function (root) {
  "use strict";
  const T = root.Triviw;
  if (!T) throw new Error("Skala: load ui.js before flame.js");

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (a, b, t) => clamp((t - a) / (b - a), 0, 1);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const coin = () => (Math.random() < 0.5 ? -1 : 1);
  const TAU = Math.PI * 2;
  const towards = (x, t, rate, dt) => x + (t - x) * (1 - Math.exp(-rate * dt));
  const soft = (x, limit) => limit * Math.tanh(x / limit);
  // A cap with no corner (Round 21): the same as Math.min(x, m) well below m, rounding into m over about s. A hard cap put a
  // corner in the motion every time a surge carried the height past it, and the tip jolted (the "never jerks" check).
  const smin = (x, m, s) => m - s * Math.log1p(Math.exp((m - x) / s));
  const smax = (x, m, s) => -smin(-x, -m, s);
  const sp = (x) => ({ x: x, v: 0, t: x });
  // Moves toward a target with a little give. Only targets ever change, never speeds, so nothing can jerk.
  function spring(s, k, c, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) { s.v = (s.v - h * k * (s.x - s.t)) / (1 + h * c); s.x += s.v * h; }
  }
  // The shapes every move is made of: each starts and ends perfectly still.
  const bump = (t) => { const s = Math.sin(Math.PI * clamp(t, 0, 1)); return s * s * s; };
  const swing = (t) => Math.sin(TAU * clamp(t, 0, 1)) * bump(t);

  // ---- colours (his pick C, 14 Nov 2026, the sticker fire): red tips, an orange body, a yellow heart and a pale core, as
  // a real fire runs from cool tips to a hot centre. No dark outline: a white rim, and "line" is the thick shadow under it,
  // the same shadow every button and card in the app stands on. Every state is a mix of these.
  const COL = {
    hot:  { line: [194, 51, 31], out: [255, 79, 58], mid: [255, 138, 31], inn: [255, 201, 60], cor: [255, 241, 194] },
    gold: { line: [176, 92, 0], out: [255, 128, 20], mid: [255, 178, 30], inn: [255, 220, 84], cor: [255, 248, 210] },
    dim:  { line: [138, 58, 52], out: [206, 98, 84], mid: [218, 140, 86], inn: [230, 184, 120], cor: [242, 222, 186] },
    ice:  { line: [40, 98, 164], out: [104, 176, 236], mid: [160, 214, 252], inn: [206, 236, 255], cor: [242, 250, 255] },
    ash:  { line: [34, 28, 46], out: [88, 80, 104], mid: [88, 80, 104], inn: [100, 92, 116], cor: [112, 104, 128] }
  };
  const KEYS = Object.keys(COL.hot);
  const rgb = (c) => "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
  function palette(p, frozen) {
    const o = {};
    KEYS.forEach((k) => {
      let c = COL.hot[k].slice();
      [["dim", p.dim], ["gold", p.gold], ["ash", p.ash]].forEach(([n, a]) => { if (a > 0) c = c.map((v, i) => lerp(v, COL[n][k][i], clamp(a, 0, 1))); });
      if (p.glow > 0 && k !== "line") c = c.map((v) => lerp(v, 255, clamp(p.glow, 0, 0.3)));
      if (frozen) c = COL.ice[k].slice();
      o[k] = rgb(c);
    });
    return o;
  }

  // ---- what each mood aims for --------------------------------------------------------------
  const MOOD = {
    lit:    { h: 1,    w: 1,    energy: 1,    tempo: 1,    frost: 0, ash: 0, ember: 0,    dim: 0 },
    dozing: { h: 0.74, w: 0.86, energy: 0.4,  tempo: 0.6,  frost: 0, ash: 0, ember: 0,    dim: 0.68 },
    risk:   { h: 0.76, w: 0.92, energy: 1.1,  tempo: 1.5,  frost: 0, ash: 0, ember: 0,    dim: 0.14 },
    frozen: { h: 1,    w: 1,    energy: 0.9,  tempo: 0,    frost: 1, ash: 0, ember: 0.08, dim: 0 },
    broken: { h: 0.3,  w: 0.62, energy: 0.08, tempo: 0.5,  frost: 0, ash: 1, ember: 0.34, dim: 0 }
  };
  // The fire grows with the streak (a week, a month, a hundred days, a year).
  const TIER = [
    { h: 0.92, w: 0.96, gold: 0,    embers: 0.7 },
    { h: 1,    w: 1,    gold: 0,    embers: 1 },
    { h: 1.08, w: 1.04, gold: 0.18, embers: 1.5 },
    { h: 1.14, w: 1.07, gold: 0.82, embers: 2 },
    { h: 1.2,  w: 1.1,  gold: 1,    embers: 2.8 }
  ];
  const tierOf = (n) => (n >= 365 ? 4 : n >= 100 ? 3 : n >= 30 ? 2 : n >= 7 ? 1 : 0);

  // ---- the moves: what it can do. Each adds to the pose as a curve in time. ----------------
  const MOVE = {
    rise: (u, g, o) => { const b = bump(u) * g.a; o.h += b; o.w -= b * 0.42; o.wave += b * 0.5; },
    dive: (u, g, o) => { const b = -swing(u) * g.a; o.h += b; o.w -= b * 0.5; },              // down, then up
    sway: (u, g, o) => { o.lean += swing(u) * g.a * g.dir; o.wave += bump(u) * 0.35; },
    bend: (u, g, o) => { const b = bump(u) * g.a * g.dir; o.lean += b; o.curl -= b * 0.55; },
    curl: (u, g, o) => { o.curl += bump(u) * g.a * g.dir; },
    swirl: (u, g, o) => { o.wave += bump(u) * g.a; o.h += bump(u) * 0.06; },
    shimmy: (u, g, o) => { o.lean += bump(u) * g.a * Math.sin(u * g.d * TAU * 2.8); o.wave += bump(u) * 0.3; },
    // His note, 10 Nov 2026: "I don't want it to jump. It can do any other kind of movement but no jumps." What was a hop is
    // a surge: it gathers low, stretches tall from where it stands and settles back. Its foot never leaves the ground.
    hop: (u, g, o) => {
      const crouch = bump(seg(0, 0.36, u)), land = bump(seg(0.64, 1, u));
      const fly = bump(seg(0.12, 0.52, u)) + bump(seg(0.48, 0.88, u));
      o.x += g.dir * g.s * bump(u) * 0.25; // 14 Nov 2026: the foot stays put (a fire doesn't slide); only a hint of it
      o.h += -0.16 * crouch - 0.12 * land + (0.16 + 0.22 * Math.min(g.a, 1.25)) * fly;
      o.w += 0.1 * crouch + 0.1 * land - 0.09 * fly;
      o.wave += 0.5 * land + 0.35 * fly; // what the leap's flight gave in liveliness, now in the body: it ripples as it stretches
      o.lean += swing(seg(0.15, 0.95, u)) * g.dir * 0.22;
    }
  };

  // ---- the shape: one body that comes to one point ----------------------------------------
  const CAP = 0.5, LEN = 2, W0 = 0.86, EDGE = 56, TRAIL = 0.13;
  // Heavy low down, then a long concave taper: where the elegance is.
  const prof = (v) => Math.pow(1 - v, 1.35) * (1 + 1.1 * v + 1.4 * v * v);
  // The foot leads and the tip follows a moment behind, so every frame shows where it has just been.
  function spine(P, v) {
    const q = v * v;
    return lerp(P.x, P.tx, q) + lerp(P.lean, P.tl, v) * q + lerp(P.curl, P.tc, v) * q * q
      + P.a1 * Math.pow(v, 1.6) * Math.sin(TAU * (0.75 * v - 0.85 * P.T) + P.s1)
      + P.a2 * Math.pow(v, 2.4) * Math.sin(TAU * (1.45 * v - 1.4 * P.T) + P.s2);
  }
  // A lick: a wave that swells on one edge, climbs, and thins out.
  function lick(P, side, v) {
    let e = 0;
    for (const l of P.licks) {
      if (l.side !== side) continue;
      const u = (P.T - l.t0) / l.d;
      if (u <= 0 || u >= 1) continue;
      const c = l.c0 + l.rise * ease(u), d = (v - c) / l.w;
      e += l.a * bump(u) * Math.exp(-d * d);
    }
    return e * P.lickK;
  }
  const smoothEnd = (v) => ease(seg(0.08, 0.3, v)) * (1 - ease(seg(0.8, 0.98, v)));
  function outline(P, scale, lift, ph) {
    const cap = CAP * scale, w0 = W0 * P.W * scale, L = LEN * P.H * scale, y0 = P.y + lift, pts = [], A = P.rip, baseX = P.x * lerp(scale, 1, 0.55);
    const edge = (side, v) => {
      const env = Math.sin(Math.PI * Math.min(v, 0.999)), sv = v * (0.55 + 0.45 * scale);
      const r = A * env * scale * (Math.sin(TAU * (1.05 * v - 0.9 * P.T) + ph + side * 1.3) * 0.75 + Math.sin(TAU * (1.9 * v - 1.35 * P.T) + ph * 1.7 + side * 2.1) * 0.25);
      const e = lick(P, side, sv) * scale * smoothEnd(v), ang = 0.72;
      return [spine(P, sv) * lerp(scale, 1, 0.55) + side * (prof(v) * w0 + r + e * Math.sin(ang)), y0 + cap + v * L + e * Math.cos(ang) * 0.9];
    };
    const arc = 10;
    for (let i = 0; i <= arc; i++) { const a = -Math.PI / 2 + (i / arc) * (Math.PI / 2); pts.push([baseX + Math.cos(a) * w0, y0 + cap + Math.sin(a) * cap]); }
    for (let i = 1; i <= EDGE; i++) pts.push(edge(1, i / EDGE));
    const tip = pts.length - 1;
    for (let i = EDGE - 1; i >= 0; i--) pts.push(edge(-1, i / EDGE));
    for (let i = arc - 1; i >= 0; i--) { const a = -Math.PI / 2 + (i / arc) * (Math.PI / 2); pts.push([baseX - Math.cos(a) * w0, y0 + cap + Math.sin(a) * cap]); }
    return { pts: pts, tip: tip };
  }
  // One flowing curve through every point, with a true point only at the tip.
  function pathOf(M, o) {
    const p = new Path2D(), q = o.pts, X = M.X, Y = M.Y, n = q.length;
    p.moveTo(X((q[n - 1][0] + q[0][0]) / 2), Y((q[n - 1][1] + q[0][1]) / 2));
    for (let i = 0; i < n; i++) {
      const a = q[i], b = q[(i + 1) % n];
      if (i === o.tip) { p.lineTo(X(a[0]), Y(a[1])); p.lineTo(X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2)); continue; }
      p.quadraticCurveTo(X(a[0]), Y(a[1]), X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2));
    }
    p.closePath();
    return p;
  }
  // The little flame that breaks off the tip: a teardrop stretched along its way.
  function wispPath(M, d, k) {
    const p = new Path2D(), v = Math.hypot(d.vx, d.vy), ang = Math.atan2(d.vx, d.vy), r = d.r * k * d.scale * M.U, x0 = M.X(d.x), y0 = M.Y(d.y), ca = Math.cos(ang), sa = Math.sin(ang), nose = 2 + clamp(v * 0.5, 0, 1.2);
    const P = (u, w) => [x0 + u * ca + w * sa, y0 + u * sa - w * ca], B = (a, b, c) => p.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]), tip = P(0, nose * r);
    p.moveTo(tip[0], tip[1]);
    B(P(-r * 0.3, nose * r * 0.55), P(-r * 1.05, r * 0.5), P(-r, -r * 0.1));
    B(P(-r * 0.95, -r * 0.8), P(-r * 0.45, -r * 1.05), P(0, -r * 1.05));
    B(P(r * 0.45, -r * 1.05), P(r * 0.95, -r * 0.8), P(r, -r * 0.1));
    B(P(r * 1.05, r * 0.5), P(r * 0.3, nose * r * 0.55), tip);
    p.closePath();
    return p;
  }

  /* A real fire (his pick C, 14 Nov 2026, and the research behind it: Google's animated fire, Pixar's "cusps and curves",
   * 2D effects guides): beside the main body a tongue on each side lives its own life on its own clock. It grows, leans
   * out and thins away, and the two clocks never line up, so the fire never visibly repeats. They grow with the fire's
   * energy (none on a coal, small on a dozing fire), keep their points (a rounded tip reads as goo), and stop dead with
   * the rest of it when it freezes, because they follow the fire's own time. The main body keeps the one long curve and
   * the one point it has had since Round 8. */
  const TONGUE = [{ side: -1, per: 1.73, ph: 0.37 }, { side: 1, per: 2.21, ph: 0.81 }];
  function tongues(P) {
    const k = clamp(((P.E === undefined ? 1 : P.E) - 0.15) / 0.7, 0, 1);
    if (k < 0.02) return [];
    return TONGUE.map((g) => {
      const c = P.T / g.per + g.ph, life = bump(c - Math.floor(c)), dx = g.side * (0.34 + 0.1 * life) * W0 * P.W;
      return Object.assign({}, P, {
        x: P.x + dx, tx: P.tx + dx, H: P.H * (0.5 + 0.3 * life) * k, W: P.W * (0.46 + 0.06 * life),
        lean: P.lean + g.side * 0.26 * life, tl: P.tl + g.side * 0.2 * life, curl: P.curl * 0.5 + g.side * 0.16 * life, tc: P.tc * 0.5,
        s1: P.s1 + 1.9 * g.side, s2: P.s2 + 2.7, a1: P.a1 * 0.7, a2: P.a2 * 1.1, licks: [], lickK: 0, rip: P.rip * 1.3
      });
    });
  }
  // The fire at one moment. `f` is a snapshot; nothing here changes anything.
  const LAYERS = [{ c: "mid", s: 0.76, lift: 0.07, ph: 1.4, lag: 0 }, { c: "inn", s: 0.53, lift: 0.1, ph: 2.9, lag: 1 }, { c: "cor", s: 0.29, lift: 0.13, ph: 4.2, lag: 2 }];
  function drawFire(x, f, cx, gy, U, o) {
    o = o || {};
    const M = { X: (u) => cx + u * U, Y: (v) => gy - v * U, U: U }, lw = o.icon ? Math.max(1, U * 0.12) : U * 0.095;
    const hot = f.pal, ice = f.ice, frost = f.frost;
    // His note, 10 Nov 2026: it freezes "from the inside out rather than down to up". The cold starts at the fire's heart
    // and spreads out to its skin: inside the ring it's ice, outside it the fire.
    const heart = { X: M.X(spine(f.P, 0.32)), Y: M.Y(f.P.y + CAP + 0.32 * LEN * f.P.H) }, reach = U * (CAP + LEN * f.P.H) * 0.92;
    const paint = (k) => {
      if (frost <= 0.001) return hot[k];
      if (frost >= 0.999) return ice[k];
      const g = x.createRadialGradient(heart.X, heart.Y, 0, heart.X, heart.Y, reach), a = clamp(frost - 0.06, 0, 1), b = clamp(frost + 0.06, 0, 1);
      g.addColorStop(0, ice[k]); g.addColorStop(a, ice[k]); g.addColorStop(b, hot[k]); g.addColorStop(1, hot[k]);
      return g;
    };
    if (!o.icon) {
      const sh = clamp(1 - f.P.y * 0.3, 0.3, 1);
      x.fillStyle = "rgba(10,4,30," + 0.2 * sh + ")"; x.beginPath(); x.ellipse(cx + f.P.x * U, gy + U * 0.14, U * 1.02 * f.P.W * sh, U * 0.12 * sh, 0, 0, TAU); x.fill();
    }
    if (frost > 0.98 && !o.icon && f.cold !== undefined) drawCold(x, f, M);
    const side = f.ash < 0.92 ? tongues(f.P) : [];
    const body = pathOf(M, outline(f.P, 1, 0, 0)), all = new Path2D();
    all.addPath(body); side.forEach((q) => all.addPath(pathOf(M, outline(q, 1, 0, 0))));
    const wisps = (f.wisps || []).map((d) => wispPath(M, d, 1));
    x.lineJoin = "round"; x.lineCap = "round";
    // The thick shadow under it, as under every button and card in the app; then a white rim; then the fire.
    x.save(); x.translate(0, U * (o.icon ? 0.12 : 0.08)); x.fillStyle = paint("line"); x.fill(all); wisps.forEach((p) => x.fill(p)); x.restore();
    x.strokeStyle = f.ash > 0.6 ? "rgba(255,255,255,0.55)" : "#FFFFFF"; x.lineWidth = lw * (o.icon ? 1.7 : 2.3);
    x.stroke(all);
    wisps.forEach((p, i) => { x.lineWidth = lw * 1.5 * clamp(f.wisps[i].scale * 1.5, 0, 1); x.stroke(p); });
    x.fillStyle = paint("out"); x.fill(all);
    wisps.forEach((p) => x.fill(p));
    if (f.ash < 0.92) LAYERS.forEach((l, j) => {
      x.fillStyle = paint(l.c);
      x.fill(pathOf(M, outline(f.lag[j], l.s, l.lift, l.ph)));
      // The tongues carry the fire's middle colour up into them; its heart and core stay calm in the main body.
      if (j === 0) tongues(f.lag[0]).forEach((q) => x.fill(pathOf(M, outline(q, l.s * 0.92, l.lift, l.ph))));
    });
    if (f.ember > 0.02) { // a warm heart, seen through ash or ice
      x.save(); x.globalAlpha = clamp(f.ember * 1.4, 0, 1);
      const P = Object.assign({}, f.P, { licks: [], rip: 0, H: Math.max(f.P.H, 0.34) * 0.72, W: f.P.W * 0.9 });
      x.fillStyle = "#FF6A24"; x.fill(pathOf(M, outline(P, 0.58, 0.06, 0)));
      x.fillStyle = "#FFC24A"; x.fill(pathOf(M, outline(P, 0.3, 0.1, 0)));
      x.restore();
    }
    // A shine on its belly, like the light on the app's tiles (not on ice, which has its own light, nor on a coal).
    if (!o.icon && frost < 0.4 && f.ash < 0.5) {
      const P = f.P, at = (v) => [M.X(spine(P, v) - 0.56 * prof(v) * W0 * P.W), M.Y(P.y + CAP + v * LEN * P.H)];
      x.save(); x.globalAlpha = 0.5 * (1 - frost * 2.5); x.strokeStyle = "#FFFFFF"; x.lineWidth = U * 0.085;
      x.beginPath(); for (let i = 0; i <= 10; i++) { const q = at(0.12 + 0.26 * (i / 10)); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); } x.stroke(); x.restore();
    }
    if (frost > 0.02 && !o.icon) drawFrost(x, f, M, all);
  }
  /* His note, 10 Nov 2026: "Once it freezes there should be some slight animation of cold air ... Minimal, should look good and
   * polished." Cold air sinks: a few faint strands slide off the foot of the ice and spread along the ground, fading as they go.
   * All of it is behind the fire and below its middle, never over it (his older rule: no overlay on the frozen fire). */
  function drawCold(x, f, M) {
    const P = f.P, U = M.U, t = f.cold, base = W0 * P.W;
    x.save();
    // Soft puffs of cold fog roll off the foot of the ice on both sides, spread along the ground and fade: no lines, no edges.
    for (let i = 0; i < 10; i++) {
      const u = ((t / 4.8) + i / 10) % 1, side = i % 2 ? 1 : -1, k = Math.pow(bump(u), 0.8), lane = (i >> 1) % 3;
      if (k < 0.02) continue;
      const fx = P.x + side * (base * 0.35 + (0.25 + 1.0 * u) * (0.75 + 0.2 * lane)), fy = 0.05 + 0.1 * Math.sin(Math.PI * u) * (0.7 + 0.3 * lane);
      const r = U * (0.3 + 0.38 * u), cxp = M.X(fx), cyp = M.Y(fy);
      const g = x.createRadialGradient(cxp, cyp, 0, cxp, cyp, r * 2.2);
      g.addColorStop(0, "rgba(206,234,255," + 0.15 * k + ")"); g.addColorStop(0.55, "rgba(206,234,255," + 0.06 * k + ")"); g.addColorStop(1, "rgba(206,234,255,0)");
      x.fillStyle = g; x.beginPath(); x.ellipse(cxp, cyp, r * 2.2, r * 0.75, 0, 0, TAU); x.fill();
    }
    const breathe = 0.5 + 0.5 * Math.sin(t * 1.6), cxp = M.X(P.x), cyp = M.Y(0.04), rr = U * base * (1.25 + 0.08 * breathe);
    const g = x.createRadialGradient(cxp, cyp, 0, cxp, cyp, rr);
    g.addColorStop(0, "rgba(226,243,255," + (0.12 + 0.05 * breathe) + ")"); g.addColorStop(1, "rgba(226,243,255,0)");
    x.fillStyle = g; x.beginPath(); x.ellipse(cxp, cyp, rr, rr * 0.3, 0, 0, TAU); x.fill(); // the cold pooling under it
    x.restore();
  }
  // What makes it read as frozen solid: light running along the flow, cracks when it thaws. All of it inside the fire's own shape.
  function drawFrost(x, f, M, body) {
    const P = f.P, U = M.U;
    x.save();
    x.clip(body);
    const line = (from, to, off, w, a) => {
      x.beginPath();
      for (let i = 0; i <= 18; i++) {
        const v = lerp(from, to, i / 18), px = spine(P, v) + off * prof(v) * W0 * P.W, py = P.y + CAP + v * LEN * P.H;
        if (i) x.lineTo(M.X(px), M.Y(py)); else x.moveTo(M.X(px), M.Y(py));
      }
      x.lineWidth = w * U; x.strokeStyle = "rgba(255,255,255," + a * clamp(f.frost * 2 - 1, 0, 1) + ")"; x.lineCap = "round"; x.stroke();
    };
    line(0.1, 0.62, -0.62, 0.075, 0.75);
    line(0.3, 0.8, -0.3, 0.04, 0.55);
    line(0.14, 0.42, 0.56, 0.05, 0.4);
    if (f.sheen > -8) { // light sliding up the ice
      const k = clamp(f.sheen, 0, 1); line(clamp(k - 0.13, 0, 1), clamp(k + 0.13, 0, 1), -0.05, 0.11, 0.5 * bump(k));
    }
    // His note, 10 Nov 2026: the cracks "should appear uneven ... Only a few cracks here and there rather than coming from the
    // centre". Each heartbeat opens one or two more, each its own jagged line in its own place, growing out from where it starts.
    if (f.crack > 0.01 && f.cracks) {
      x.lineJoin = "round"; x.lineCap = "round";
      const at = (v, off) => [M.X(spine(P, v) + off * prof(v) * W0 * P.W), M.Y(P.y + CAP + v * LEN * P.H)];
      f.cracks.forEach((c) => {
        const grow = clamp((f.crack - c.from) / 0.22, 0, 1);
        if (grow <= 0) return;
        const pts = c.pts.map(([v, off]) => at(v, off)), n = (pts.length - 1) * grow;
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i <= Math.ceil(n); i++) { const k = Math.min(1, n - (i - 1)), a = pts[i - 1], b = pts[i]; x.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); }
        // A crack in ice: a dark line with light catching its edge, so it shows on the pale heart and the deep blue alike.
        x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = Math.max(2, U * (c.w + 0.03)); x.stroke();
        x.strokeStyle = "rgba(18,52,104,.9)"; x.lineWidth = Math.max(1.1, U * c.w); x.stroke();
      });
    }
    x.restore();
  }

  // Cracks for one thaw: four or five jagged lines in different parts of the ice, of different lengths, a few with a branch.
  // Points are [height up the fire 0-1, side -1 to 1]; "from" is how far into the thaw each one opens.
  function makeCracks() {
    const n = 4 + (Math.random() < 0.5 ? 1 : 0), out = [];
    const spots = [[0.18, -0.45], [0.3, 0.42], [0.5, -0.2], [0.62, 0.3], [0.4, 0.05], [0.72, -0.15]].sort(() => Math.random() - 0.5).slice(0, n);
    // Lengths from a shuffled set that holds no value more than twice, so the cracks are never all one length (a fully random
    // pick made them all alike about once in thirty thaws: Round 24's run of every check caught it).
    const lens = [2, 3, 4, 2, 4].sort(() => Math.random() - 0.5);
    spots.forEach(([v0, o0], i) => {
      const pts = [[v0, o0]], steps = lens[i];
      let v = v0, o = o0, dir = rnd(0, TAU);
      for (let k = 0; k < steps; k++) {
        dir += rnd(-0.9, 0.9); const len = rnd(0.05, 0.13);
        v = clamp(v + Math.sin(dir) * len, 0.06, 0.86); o = clamp(o + Math.cos(dir) * len * 2.2, -0.82, 0.82); pts.push([v, o]);
      }
      out.push({ pts: pts, w: rnd(0.04, 0.06), from: [0.04, 0.36, 0.38, 0.7, 0.72, 0.9][i] || 0.9 });
      if (Math.random() < 0.35) { const [bv, bo] = pts[1]; out.push({ branch: true, pts: [[bv, bo], [clamp(bv + rnd(-0.08, 0.08), 0.06, 0.86), clamp(bo + rnd(-0.25, 0.25), -0.82, 0.82)]], w: 0.034, from: Math.min(0.95, out[out.length - 1].from + 0.12) }); }
    });
    return out;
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
    this.U = size / 2.6;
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
    this.s1 = rnd(0, TAU); this.s2 = rnd(0, TAU);
    this.H = sp(m.h * (lit ? tr.h : 1));
    this.W = sp(m.w * (lit ? tr.w : 1));
    this.lean = sp(this.state === "frozen" ? rnd(0.18, 0.34) * coin() : 0);
    this.moves = []; this.licks = []; this.wisps = []; this.parts = [];
    this.p = { energy: m.energy, tempo: m.tempo, frost: m.frost, ash: m.ash, ember: m.ember, dim: m.dim, gold: lit ? tr.gold : 0, glow: 0, sheen: -9, crack: 0, shiver: 0 };
    this.scene = null;
    this.ov = {};
    this.nextMove = rnd(0.2, 0.6); this.nextLick = rnd(0.05, 0.3); this.nextWisp = 0.3; this.nextSheen = rnd(1.2, 2.6);
    this.acc = { ember: 0, smoke: 0, vapor: 0, s: 0 };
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
      this.lean.t = -clamp(dx, -1, 1) * clamp(1.5 - Math.hypot(dx, dy), 0, 1) * 0.42;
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
      p.frost = m.frost; p.ash = m.ash; p.ember = m.ember; p.dim = m.dim; p.gold = lit ? tr.gold : 0;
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
  Flame.prototype.thaw = function () { this.cracks = makeCracks(); return this.play("thaw", 4.2, "lit"); };
  Flame.prototype.breakDown = function () { return this.play("break", 5.4, "broken"); };
  Flame.prototype.relight = function () { return this.play("relight", 3.8, "lit"); };
  Flame.prototype.tap = function () {
    if (this.still || this.dead) return;
    wake();
    if (this.state === "frozen") { this.p.ember = Math.min(0.6, this.p.ember + 0.3); this.p.sheen = 0; return; }
    if (this.state === "broken") { this.p.ember = Math.min(1, this.p.ember + 0.5); this.burst("spark", 5, { y: 0.4 }); return; }
    // It leaps at your finger.
    this.add("hop", { a: rnd(0.8, 1.05), d: 0.95, dir: coin(), s: rnd(0.1, 0.3) });
    this.add("swirl", { a: 0.7, d: 1.1 });
    this.addLick({ a: 0.75, side: coin() });
    this.after(0.25, () => this.burst("spark", 9));
    this.p.glow = 0.18;
  };
  // A streak freeze earned: a breath of cold round the fire.
  Flame.prototype.kiss = function () { if (!this.still && !this.dead) this.burst("vapor", 14); };
  Flame.prototype.destroy = function () {
    this.dead = true;
    LIVE.delete(this);
    if (this.io) this.io.disconnect();
    if (this.onMove) root.removeEventListener("pointermove", this.onMove);
    if (this.scene && this.scene.resolve) this.scene.resolve();
  };

  // ---- what it does -------------------------------------------------------------------------
  Flame.prototype.add = function (k, o) { this.moves.push(Object.assign({ k: k, t0: this.t, d: 1, a: 1, dir: 1, s: 0 }, o)); };
  Flame.prototype.after = function (sec, fn) { (this.q = this.q || []).push({ at: sec, fn: fn }); };
  Flame.prototype.addLick = function (o) {
    o = o || {};
    if (this.licks.filter((l) => this.t < l.t0 + l.d).length >= 2) return;
    // One side at a time: a pair standing left and right looks like a campfire.
    const live = this.licks.find((l) => this.t < l.t0 + l.d), lean = this.lean.x;
    const side = o.side || (live ? live.side : (this.lastSide ? -this.lastSide : (lean ? Math.sign(lean) : coin())));
    this.lastSide = side;
    this.licks.push({ side: live ? live.side : side, t0: this.t, d: o.d || rnd(0.75, 1.15), c0: rnd(0.34, 0.5), rise: rnd(0.28, 0.4), w: rnd(0.16, 0.22), a: o.a || rnd(0.2, 0.36) });
  };
  Flame.prototype.spawn = function (o) { if (this.parts.length < 150) this.parts.push(Object.assign({ age: 0, life: 1, x: 0, y: 0, vx: 0, vy: 0, g: 0, r: 0.03, drag: 0, rot: 0, spin: 0 }, o)); };
  Flame.prototype.burst = function (kind, n, a) {
    a = a || {};
    const P = this.P || {}, H = (P.H || this.H.x) * LEN + CAP, base = P.x || 0, y0 = P.y || 0;
    for (let i = 0; i < n; i++) {
      if (kind === "spark") { // a hot fleck thrown off, drawn as a short streak along its way
        const ang = rnd(-0.6, 0.6), v = rnd(1.8, a.speed || 4);
        this.spawn({ k: "spark", col: Math.random() < 0.5 ? "#FFC52E" : "#FF9A1F", x: base + rnd(-0.5, 0.5), y: y0 + (a.y !== undefined ? a.y : H * rnd(0.45, 0.95)), vx: Math.sin(ang) * v, vy: Math.cos(ang) * v, g: -3.2, drag: 0.9, r: rnd(0.02, 0.038), life: rnd(0.45, 0.95) });
      } else if (kind === "ember") { // drifts up on the heat, swaying
        this.spawn({ k: "ember", col: Math.random() < 0.55 ? "#FF8A12" : "#FFC52E", x: base + rnd(-0.6, 0.6), y: y0 + H * rnd(0.25, 0.8), vx: rnd(-0.2, 0.2), vy: rnd(0.85, 1.5), r: rnd(0.022, 0.044), life: rnd(0.8, 1.6), wob: rnd(0, 6) });
      } else if (kind === "gather") { // embers drawn in before a leap
        const ang = rnd(0, TAU), R = rnd(1.1, 1.8);
        this.spawn({ k: "gather", col: Math.random() < 0.5 ? "#FF9A1F" : "#FFC52E", x0: Math.cos(ang) * R, y0: 0.9 + Math.sin(ang) * R, r: rnd(0.025, 0.045), life: rnd(0.3, 0.5) });
      } else if (kind === "vapor") { // cold breath, sinking and spreading
        this.spawn({ k: "vapor", x: rnd(-1, 1), y: rnd(0.1, H * 0.7), vx: rnd(-0.16, 0.16), vy: rnd(-0.22, -0.04), r: rnd(0.16, 0.3), grow: 0.22, life: rnd(1.4, 2.4) });
      } else if (kind === "shard") {
        const ang = rnd(0, TAU), v = rnd(2, 4.6), s = rnd(0.1, 0.24), pts = [[s * rnd(1.4, 2.2), 0], [-s * rnd(0.2, 0.6), s * rnd(0.34, 0.6)], [-s * rnd(0.7, 1.2), -s * rnd(0.1, 0.4)]];
        this.spawn({ k: "shard", x: rnd(-0.8, 0.8), y: rnd(0.1, H), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.8 + 1.1, g: -7, drag: 0.15, life: rnd(0.8, 1.4), rot: rnd(0, 6), spin: rnd(-9, 9), pts: pts });
      } else if (kind === "drip") {
        this.spawn({ k: "drip", x: rnd(-0.7, 0.7), y: rnd(0.3, H * 0.9), vx: rnd(-0.15, 0.15), vy: rnd(-0.3, 0.2), g: -7.5, r: rnd(0.035, 0.065), life: rnd(0.45, 0.9) });
      }
    }
  };
  Flame.prototype.puff = function (big) { this.spawn({ k: "smoke", x: rnd(-0.05, 0.05), y: this.H.x * LEN + CAP, vx: rnd(-0.08, 0.08), vy: rnd(0.7, 1.05), r: big ? rnd(0.14, 0.22) : rnd(0.09, 0.15), grow: 0.2, life: rnd(1.5, 2.5) }); };

  // A piece of its character: chosen at random, never the same twice running.
  const REPERTOIRE = [["hop", 4], ["dive", 3], ["sway", 4], ["bend", 3], ["curl", 3], ["swirl", 3], ["shimmy", 1]];
  Flame.prototype.gesture = function (nervous) {
    // A surge and a dive both work the height: never one on top of the other (Round 21: stacked, the tip changed pace in a
    // jolt, the one roughness left in the "never jerks" measure). Each still comes, one after the other.
    const busy = this.moves.filter((g) => { const u = (this.t - g.t0) / g.d; return u > 0 && u < 1 && (g.k === "hop" || g.k === "dive"); }).length > 0;
    const moves = REPERTOIRE.filter((m) => m[0] !== this.lastMove && (!nervous || m[0] !== "hop") && !(busy && (m[0] === "hop" || m[0] === "dive")));
    let r = Math.random() * moves.reduce((s, m) => s + m[1], 0), k = "sway";
    for (const m of moves) { r -= m[1]; if (r <= 0) { k = m[0]; break; } }
    this.lastMove = k;
    const d = coin();
    if (k === "hop") this.add("hop", { a: rnd(0.45, 0.95), d: rnd(0.85, 1.15), dir: d, s: rnd(0.08, 0.3) });
    else if (k === "dive") this.add("dive", { a: rnd(0.3, 0.46), d: rnd(0.8, 1.15) });
    else if (k === "sway") this.add("sway", { a: rnd(0.3, 0.55), d: rnd(0.9, 1.3), dir: d });
    else if (k === "bend") this.add("bend", { a: rnd(0.26, 0.46), d: rnd(0.9, 1.3), dir: d });
    else if (k === "curl") this.add("curl", { a: rnd(0.4, 0.75), d: rnd(0.9, 1.3), dir: d });
    else if (k === "swirl") this.add("swirl", { a: rnd(0.6, 1), d: rnd(1, 1.4) });
    else this.add("shimmy", { a: rnd(0.12, 0.22), d: 0.8 });
  };

  // ---- each frame -----------------------------------------------------------------------------
  Flame.prototype.step = function (dt) {
    const p = this.p, ov = (this.ov = {});
    if (this.q) this.q = this.q.filter((j) => { j.at -= dt; if (j.at <= 0) { j.fn(); return false; } return true; });
    if (this.scene) this.runScene(dt);
    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit"; // read after the scene: its last frame may change the mood
    const a = (k, base) => (ov[k] !== undefined ? ov[k] : base);
    const inFire = !this.scene ? lit : ov.lit !== undefined ? ov.lit : false;
    p.frost = ov.frost !== undefined ? ov.frost : towards(p.frost, m.frost, 4, dt);
    p.ash = ov.ash !== undefined ? ov.ash : towards(p.ash, m.ash, 3, dt);
    p.dim = ov.dim !== undefined ? ov.dim : towards(p.dim, inFire ? 0 : m.dim, 6, dt);
    p.gold = ov.gold !== undefined ? ov.gold : towards(p.gold, inFire ? tr.gold : 0, 2.2, dt);
    p.ember = ov.ember !== undefined ? ov.ember : towards(p.ember, m.ember, 5, dt);
    if (p.tempo > 0.02) p.energy = towards(p.energy, a("energy", m.energy), 4, dt); // ice holds exactly the shape it caught
    p.tempo = towards(p.tempo, a("tempo", m.tempo), ov.tempoRate || 4, dt);
    if (p.tempo < 0.004 && a("tempo", m.tempo) === 0) p.tempo = 0;
    p.glow = Math.max(0, p.glow - dt * 0.9);
    p.crack = ov.crack !== undefined ? ov.crack : towards(p.crack, 0, 6, dt);
    p.shiver = towards(p.shiver, ov.shiver || 0, 8, dt);
    this.cold = (this.cold || 0) + dt;
    this.t += dt * p.tempo;
    this.H.t = a("h", m.h * (inFire ? tr.h : 1));
    this.W.t = a("w", m.w * (inFire ? tr.w : 1));
    if (p.tempo > 0.02) { spring(this.H, 90, 11, dt); spring(this.W, 80, 11, dt); spring(this.lean, 26, 9, dt); } // ice stops everything
    // Finished moves and licks fall away.
    this.moves = this.moves.filter((g) => this.t < g.t0 + g.d + 0.4);
    this.licks = this.licks.filter((l) => this.t < l.t0 + l.d + 0.4);
    this.P = this.pose(this.t);
    // The little flames that have broken away.
    this.wisps = this.wisps.filter((d) => { d.age += dt; const u = d.age / d.life; d.scale = bump(Math.pow(Math.min(1, u), 0.6)); d.vx *= 1 - dt * 0.9; d.vx += Math.sin(d.age * 7 + d.wob) * dt * 0.9; d.vy += dt * 0.5; d.x += d.vx * dt; d.y += d.vy * dt; return u < 1; });
    if (!this.scene) this.idle(dt);
    else if (ov.lively) this.idle(dt, true);
    this.parts.forEach((q) => {
      q.age += dt;
      q.vy += q.g * dt; if (q.drag) { const r = 1 - q.drag * dt; q.vx *= r; q.vy *= r; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.spin * dt;
      if (q.k === "ember") q.x += Math.sin(q.age * 5 + q.wob) * 0.42 * dt;
      if (q.k === "smoke" || q.k === "vapor") { q.r += (q.grow || 0) * dt; if (q.k === "smoke") q.x += Math.sin(q.y * 3.2 + this.t * 1.6) * 0.3 * dt; }
    });
    this.parts = this.parts.filter((q) => q.age < q.life);
  };
  // Where everything is at time t: a plain sum of smooth curves.
  Flame.prototype.sum = function (t) {
    const o = { h: 0, w: 0, lean: 0, curl: 0, y: 0, x: 0, wave: 0 };
    for (const g of this.moves) { const u = (t - g.t0) / g.d; if (u > 0 && u < 1) MOVE[g.k](u, g, o); }
    return o;
  };
  // The height is softer going down than up, blended (Round 21: it switched sharply at 0, a corner in the motion).
  Flame.prototype.pose = function (t) {
    const o = this.sum(t), b = this.sum(t - TRAIL), p = this.p, E = p.energy;
    const H = this.H.x * (1 + soft(o.h, 0.34 + 0.08 * Math.tanh(o.h / 0.06))), W = this.W.x * (1 + soft(o.w, 0.2)), wave = 1 + soft(o.wave, 1.1);
    const sh = p.shiver > 0.002 ? Math.sin(performance.now() * 0.05) * p.shiver * 0.012 : 0;
    const k = Math.min(1, E + 0.3), lean = (q) => soft(this.lean.x + q.lean, 0.72) * k, curl = (q, at) => soft(q.curl + Math.sin(at * 1.05 + this.s1) * 0.32 * E, 0.8);
    return {
      T: t, y: 0, x: soft(o.x, 0.42) + sh, tx: soft(b.x, 0.42) + sh, H: H, W: W * Math.sqrt(smin(smax(this.H.x / Math.max(H, 0.1), 0.7, 0.03), 1.12, 0.03)),
      lean: lean(o), tl: lean(b), curl: curl(o, t), tc: curl(b, t - TRAIL),
      a1: 0.15 * E * wave * smin(H, 1.2, 0.06), a2: 0.085 * E * wave * smin(H, 1.2, 0.06), s1: this.s1, s2: this.s2,
      rip: 0.022 + 0.03 * E * wave, licks: this.licks, lickK: clamp(E, 0, 1.2) * smin(H * 1.1, 1, 0.05), E: E
    };
  };
  // A plain picture of the moment, for drawing and for working things out.
  Flame.prototype.snap = function () {
    const P = this.P || this.pose(this.t), p = this.p, tempo = Math.max(p.tempo, 0.05);
    const lag = LAYERS.map((l, j) => this.pose(this.t - (0.05 + j * 0.05) * Math.min(1.4, tempo)));
    lag.forEach((q) => { const dx = P.x - q.x; q.x += dx; q.tx += dx; q.y = P.y; });
    return { P: P, lag: lag, wisps: this.wisps, ash: p.ash, ember: p.ember, frost: p.frost, sheen: p.sheen, crack: p.crack, cracks: this.cracks, cold: this.cold };
  };
  Flame.prototype.tipPoint = function () { const q = outline(this.P || this.pose(this.t), 1, 0, 0); return q.pts[q.tip].slice(); };
  Flame.prototype.outlinePoints = function () { return outline(this.P || this.pose(this.t), 1, 0, 0); };
  // The side tongues' heights now (for the checks: test/final.py "fire").
  Flame.prototype.tongueHeights = function () { return (this.p.ash < 0.92 ? tongues(this.P || this.pose(this.t)) : []).map((q) => +q.H.toFixed(4)); };

  Flame.prototype.idle = function (dt, inScene) {
    const st = inScene ? "lit" : this.state, p = this.p, tr = TIER[this.tier];
    this.nextMove -= dt; this.nextLick -= dt; this.nextWisp -= dt; this.nextSheen -= dt;
    if (st === "lit" || st === "risk") {
      const nervous = st === "risk";
      if (this.nextLick <= 0) { this.addLick(nervous ? { a: rnd(0.2, 0.36) } : undefined); this.nextLick = rnd(0.38, 0.85); }
      if (this.nextMove <= 0) { this.gesture(nervous); this.nextMove = nervous ? rnd(0.35, 0.7) : rnd(0.38, 0.8); }
      this.acc.ember += dt * 3 * tr.embers * (nervous ? 0.5 : 1);
      while (this.acc.ember > 1) { this.acc.ember -= 1; this.burst("ember", 1); }
      if (this.nextWisp <= 0) { // a little flame breaks off the tip
        const tip = this.tipPoint();
        this.wispSide = -(this.wispSide || 1);
        this.wisps.push({ x: tip[0], y: tip[1] - 0.02, vx: this.P.lean * 0.5 + this.wispSide * rnd(0.08, 0.2), vy: rnd(1.4, 2), r: rnd(0.05, 0.085), scale: 0, age: 0, life: rnd(0.5, 0.65), wob: rnd(0, 6) });
        this.nextWisp = rnd(0.42, 0.62);
      }
    } else if (st === "dozing") {
      // Heavy and half asleep: slow breaths, and now and then a stir.
      if (this.nextMove <= 0) { this.add(Math.random() < 0.6 ? "sway" : "bend", { a: rnd(0.14, 0.24), d: rnd(1.8, 2.6), dir: coin() }); this.nextMove = rnd(1.4, 2.6); }
      if (this.nextLick <= 0) { this.addLick({ a: rnd(0.14, 0.22), d: rnd(1.5, 2.1) }); this.nextLick = rnd(1.6, 3); }
    } else if (st === "frozen") {
      if (this.nextSheen <= 0) { p.sheen = 0; this.nextSheen = rnd(2.8, 5.2); }
      p.ember = 0.06 + Math.pow(Math.max(0, Math.sin(performance.now() / 570)), 22) * 0.2;
    } else if (st === "broken") {
      this.acc.smoke += dt * 2.2;
      while (this.acc.smoke > 1) { this.acc.smoke -= 1; if (Math.sin(this.t * 1.6) > -0.2) this.puff(); }
      p.ember = 0.26 + Math.sin(this.t * 3) * 0.1;
      if (this.nextMove <= 0) { this.add("rise", { a: 0.4, d: 0.9 }); this.burst("spark", 2, { y: 0.4, speed: 2 }); this.nextMove = rnd(1.4, 3.2); } // it still tries
    }
    if (p.sheen > -8) { p.sheen += dt * 0.7; if (p.sheen > 1.2) p.sheen = -9; }
  };

  Flame.prototype.runScene = function (dt) {
    const s = this.scene, ov = this.ov, p = this.p;
    s.t += dt;
    const t = s.t;
    if (this.once("__end", s.dur)) { const r = s.resolve; r(); return; }
    const k = s.kind, tr = TIER[this.tier];
    const leap = (a, d, dir, sp2) => this.add("hop", { a: a, d: d, dir: dir || 0, s: sp2 || 0 });
    if (k === "extend") {
      if (t < 0.5) { ov.h = lerp(0.72, 0.52, ease(t / 0.5)); ov.w = 1.14; ov.energy = 0.3; ov.dim = lerp(0.72, 0.2, t / 0.5); ov.lit = false; ov.shiver = 0.5 + t * 1.2; if (this.every("s", 0.02, dt)) this.burst("gather", 1); }
      else ov.lit = true;
      if (this.once("launch", 0.46)) { leap(1.25, 1.15); this.add("swirl", { a: 1, d: 1.3 }); }
      if (this.once("sparks", 0.72)) { p.glow = 0.26; this.burst("spark", 11, { speed: 4.8 }); this.burst("ember", 12); }
      if (t >= 0.5 && t < 1.3) { ov.h = 1.28; ov.w = 0.92; ov.energy = 1.3; ov.tempo = 1.3; }
      if (this.once("d1", 1.7)) leap(0.72, 0.95, -1, 0.34);
      if (this.once("d2", 2.4)) leap(0.82, 0.95, 1, 0.38);
      if (this.once("d3", 3.05)) this.add("curl", { a: 0.8, d: 1.1, dir: coin() });
      if (t >= 1.3) { ov.lively = true; ov.energy = 1.15; ov.tempo = 1.15; }
    } else if (k === "milestone") {
      const lv = this.tierNext || 0, end = s.dur;
      ov.lit = true;
      if (t < 0.7) { ov.h = lerp(0.96, 0.54, ease(t / 0.7)); ov.w = 1.14; ov.energy = 0.3; ov.shiver = 0.4 + t * 0.6; if (this.every("s", 0.012, dt)) this.burst("gather", 2); }
      if (this.once("l1", 0.62)) { leap(1.15, 1.1); this.add("swirl", { a: 1, d: 1.2 }); }
      if (this.once("f1", 0.9)) { p.glow = 0.26; this.burst("spark", 12, { speed: 4.8 }); }
      if (t >= 0.7 && t < 1.25) { ov.h = 1.28; ov.w = 0.92; ov.energy = 1.3; ov.tempo = 1.35; ov.gold = 0.5; }
      if (t >= 1.25 && t < 1.85) { ov.h = lerp(1.15, 0.56, ease(seg(1.25, 1.85, t))); ov.w = 1.12; ov.gold = lerp(0.5, 0.75, seg(1.25, 1.85, t)); ov.energy = 0.5; ov.shiver = 0.5; if (t > 1.5 && this.every("s", 0.012, dt)) this.burst("gather", 2); }
      if (this.once("l2", 1.78)) { leap(1.2, 1.25); this.add("swirl", { a: 1.2, d: 1.5 }); }
      if (this.once("f2", 2.08)) { p.glow = 0.3; this.burst("spark", 20 + lv * 3, { speed: 5.6 }); this.burst("ember", 26); }
      if (t >= 1.85 && t < 2.6) { ov.h = 1.3; ov.w = 0.94; ov.energy = 1.4; ov.gold = 1; ov.tempo = 1.4; }
      if (t >= 2.6 && t < end - 1.2) { ov.h = 1.28 + Math.sin(t * 4.2) * 0.04; ov.w = 1.02; ov.gold = 1; ov.tempo = 1.25; ov.energy = 1.3; ov.lively = true; if (this.every("c", 0.16, dt)) this.burst("spark", 1, { speed: 4.6 }); }
      if (this.once("l3", 3.6) && lv >= 2) { leap(0.9, 1, coin(), 0.3); this.burst("ember", 18); }
      if (t >= end - 1.2) { const q = seg(end - 1.2, end, t); ov.gold = lerp(1, TIER[lv].gold, q); ov.h = lerp(1.28, TIER[lv].h, ease(q)); ov.lively = true; ov.energy = 1.05; }
      if (t >= end - 0.05 && this.tierNext !== undefined) this.tier = this.tierNext;
    } else if (k === "freeze") {
      if (t < 0.9) { ov.lit = true; ov.energy = 1.25; ov.tempo = lerp(1, 1.5, t / 0.9); ov.lively = true; ov.frost = 0; ov.ember = 0; ov.shiver = seg(0.15, 0.9, t) * 1.1; }
      else {
        // Frost climbs from the feet; the higher it gets the slower the fire goes, until it stops mid-move.
        const q = seg(0.9, 3.4, t);
        ov.frost = Math.pow(q, 0.82); ov.tempo = 1.1 * (1 - ease(seg(0.3, 0.98, q))); ov.tempoRate = 30; ov.energy = 1.05; ov.h = 1.08; ov.w = 1; ov.ember = 0.1; ov.lit = true; ov.shiver = (1 - q) * 0.6;
      }
      if (this.once("last", 1.3)) { this.add("sway", { a: 0.55, d: 1.7, dir: coin() }); this.add("rise", { a: 0.2, d: 1.8 }); this.addLick({ a: 0.7, d: 1.8 }); } // caught in the middle of one last move
      if (this.once("set", 3.4)) p.sheen = 0;
      if (t >= 3.4) { ov.frost = 1; ov.tempo = 0; ov.tempoRate = 30; ov.energy = 1.05; ov.ember = 0.08 + Math.pow(Math.max(0, Math.sin((t - 3.9) * 3)), 8) * 0.34; }
      if (p.sheen > -8) { p.sheen += dt * 0.7; if (p.sheen > 1.2) p.sheen = -9; }
    } else if (k === "thaw") {
      if (t < 1.5) {
        // Three heartbeats from inside; each one spreads the cracks.
        const beats = [0.28, 0.76, 1.22]; let e = 0.14;
        beats.forEach((b, i) => { const x = t - b; if (x >= 0) e = Math.max(e, (0.42 + i * 0.26) * Math.exp(-x * 5)); });
        ov.ember = Math.min(1, Math.max(e, 0.16 + 0.14 * beats.filter((b) => t > b).length)); ov.frost = 1; ov.tempo = 0; ov.tempoRate = 40; ov.energy = 0.9; ov.crack = beats.reduce((c, b) => c + ease(seg(b, b + 0.2, t)), 0) / 3; // each beat opens its cracks, growing
        ov.shiver = t > 0.9 ? 0.6 : 0;
      }
      if (this.once("shatter", 1.5)) { p.glow = 0.3; this.burst("shard", 20); this.burst("spark", 6, { speed: 4.4 }); this.burst("drip", 10); leap(1.1, 1.1); this.add("swirl", { a: 1, d: 1.3 }); }
      if (t >= 1.5) {
        const q = seg(1.5, 4.2, t);
        ov.lit = true; ov.frost = 1 - ease(seg(1.5, 1.75, t)); ov.ember = 0; ov.tempo = lerp(1.4, 1, q); ov.tempoRate = 16; ov.energy = 1.2; ov.lively = t > 2;
        ov.h = t < 1.9 ? 1.26 : lerp(1.15, tr.h, ease(q));
        if (this.once("shake", 2.5)) this.add("shimmy", { a: 0.26, d: 0.9 }); // shakes itself dry
        if (t < 3 && this.every("d", 0.12, dt)) this.burst("drip", 2);
      }
    } else if (k === "break") {
      const tryAt = (a, b, from, to) => lerp(from, to, ease(seg(a, b, t)));
      ov.tempo = t < 3.4 ? 1.2 : 0.5;
      if (t < 0.6) { ov.h = tryAt(0, 0.6, 1, 0.52); ov.w = 0.96; ov.energy = 0.9; ov.lit = true; ov.dim = 0.2; }
      else if (t < 1.1) { ov.h = tryAt(0.6, 1.1, 0.52, 0.92); ov.w = 0.9; ov.energy = 1; ov.dim = 0.25; }
      else if (t < 1.8) { ov.h = tryAt(1.1, 1.8, 0.92, 0.38); ov.w = 0.82; ov.ash = seg(1.2, 1.8, t) * 0.3; ov.dim = 0.45; ov.energy = 0.6; }
      else if (t < 2.3) { ov.h = tryAt(1.8, 2.3, 0.38, 0.62); ov.w = 0.76; ov.ash = 0.3; ov.dim = 0.55; ov.energy = 0.65; }
      else if (t < 3.4) { ov.h = tryAt(2.3, 3.4, 0.62, 0.26); ov.w = 0.68; ov.ash = lerp(0.3, 1, seg(2.3, 3.4, t)); ov.ember = 0.8; ov.energy = 0.3; }
      else { ov.h = 0.3; ov.w = 0.62; ov.ash = 1; ov.ember = lerp(0.9, 0.3, seg(3.4, 5.4, t)); ov.energy = 0.08; }
      if (this.once("t1", 0.62)) this.burst("spark", 7, { speed: 2.6 });
      if (this.once("t2", 1.82)) this.burst("spark", 5, { speed: 2.2 });
      if (this.once("out", 3.4)) this.puff(true);
      if (t > 3.4 && this.every("p", 0.24, dt)) this.puff(t < 4.2);
    } else if (k === "relight") {
      if (t < 0.9) { ov.h = 0.3; ov.w = 0.62; ov.ash = 1; ov.tempo = 0.5; ov.energy = 0.1; ov.ember = 0.3 + 0.7 * ease(t / 0.9) * (0.7 + 0.3 * Math.sin(t * 22)); }
      if (this.once("catch", 0.9)) this.burst("spark", 10, { y: 0.4, speed: 3 });
      if (t >= 0.9 && t < 1.5) { const q = seg(0.9, 1.5, t); ov.ash = lerp(0.9, 0.1, q); ov.h = lerp(0.3, 0.56, q); ov.w = 0.76; ov.ember = lerp(0.9, 0, q); ov.tempo = 1.25; ov.energy = 0.7; ov.dim = 0.3; }
      if (t >= 1.5 && t < 2.3) { ov.ash = 0; ov.lit = true; const q = seg(1.5, 2.3, t); ov.h = 0.56 + q * 0.34; ov.tempo = 1.25; ov.w = lerp(0.8, 0.98, q); ov.ember = 0; ov.energy = 1; }
      if (this.once("hop1", 1.6)) leap(0.6, 0.9, 1, 0.22);
      if (this.once("up", 2.18)) { leap(1.15, 1.1); this.add("swirl", { a: 1, d: 1.2 }); }
      if (this.once("sp", 2.4)) { p.glow = 0.24; this.burst("spark", 10, { speed: 4.6 }); this.burst("ember", 10); }
      if (t >= 2.3) { const q = seg(2.3, 3.8, t); ov.lit = true; ov.ash = 0; ov.ember = 0; ov.h = lerp(1.24, tr.h, ease(q)); ov.w = lerp(0.94, tr.w, ease(q)); ov.tempo = lerp(1.25, 1, q); ov.energy = 1.1; ov.lively = true; }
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
    f.pal = palette(this.p); f.ice = palette(this.p, true);
    if (this.parts.length) this.drawParts(x, cx, true);
    drawFire(x, f, cx, this.ground, this.U);
    if (this.parts.length) this.drawParts(x, cx, false);
  };
  Flame.prototype.drawParts = function (x, cx, behind) {
    const U = this.U, gy = this.ground, X = (u) => cx + u * U, Y = (v) => gy - v * U;
    this.parts.forEach((q) => {
      if ((q.k === "vapor") !== behind) return;
      const k = q.age / q.life, f = 1 - k;
      if (q.k === "spark") { const r = q.r * U * (0.5 + f * 0.5), v = Math.hypot(q.vx, q.vy) || 1, len = clamp(v * 0.05, 0.03, 0.2) * U, dx = (q.vx / v) * len, dy = -(q.vy / v) * len; x.globalAlpha = Math.min(1, f * 2.4); x.strokeStyle = q.col; x.lineWidth = r * 1.5; x.lineCap = "round"; x.beginPath(); x.moveTo(X(q.x), Y(q.y)); x.lineTo(X(q.x) - dx, Y(q.y) - dy); x.stroke(); }
      else if (q.k === "ember") { x.globalAlpha = Math.min(1, f * 2.2) * Math.min(1, k * 8); x.fillStyle = q.col; x.beginPath(); x.arc(X(q.x), Y(q.y), q.r * U * (0.5 + f * 0.5), 0, TAU); x.fill(); }
      else if (q.k === "gather") { const c = 1 - Math.pow(1 - k, 3); x.globalAlpha = Math.min(1, k * 4) * (1 - k * k); x.fillStyle = q.col; x.beginPath(); x.arc(X(lerp(q.x0, 0, c)), Y(lerp(q.y0, 0.7, c)), q.r * U, 0, TAU); x.fill(); }
      else if (q.k === "smoke") { const r = q.r * U; x.globalAlpha = Math.min(1, f * 1.5) * Math.min(1, k * 5) * 0.75; x.fillStyle = "#CFC9E2"; x.beginPath(); x.arc(X(q.x), Y(q.y), r, 0, TAU); x.arc(X(q.x) + r * 0.78, Y(q.y) + r * 0.22, r * 0.7, 0, TAU); x.arc(X(q.x) - r * 0.78, Y(q.y) + r * 0.26, r * 0.66, 0, TAU); x.fill(); }
      else if (q.k === "vapor") { const r = q.r * U; x.globalAlpha = bump(k) * 0.3; x.fillStyle = "#D4ECFF"; x.beginPath(); x.ellipse(X(q.x), Y(q.y), r * 1.4, r * 0.62, 0, 0, TAU); x.fill(); }
      else if (q.k === "shard") { x.save(); x.globalAlpha = Math.min(1, f * 3); x.translate(X(q.x), Y(q.y)); x.rotate(q.rot); x.beginPath(); q.pts.forEach((pt, i) => { if (i) x.lineTo(pt[0] * U, pt[1] * U); else x.moveTo(pt[0] * U, pt[1] * U); }); x.closePath(); x.fillStyle = "#CFEBFF"; x.fill(); x.lineWidth = Math.max(1, U * 0.03); x.strokeStyle = "#5FA8E8"; x.stroke(); x.restore(); }
      else if (q.k === "drip") { x.globalAlpha = Math.min(1, f * 3); x.fillStyle = "#7CC4F4"; const r = q.r * U; x.beginPath(); x.ellipse(X(q.x), Y(q.y), r * 0.8, r * 1.3, 0, 0, TAU); x.fill(); }
    });
    x.globalAlpha = 1;
  };

  // ---- pictures for small places, and for the share card --------------------------------------
  function restPose(state, tier) {
    const st = MOOD[state] ? state : "lit", m = MOOD[st], tr = TIER[tier || 0], lit = st === "lit", E = lit ? 1 : 0.4;
    const P = { E: st === "broken" ? 0.08 : lit ? 1 : st === "frozen" ? 0.9 : 0.4, T: 12.4, y: 0, x: 0, tx: 0, tl: lit ? 0.12 : 0.04, tc: lit ? 0.22 : 0.08, H: m.h * (lit ? tr.h : 1), W: m.w * (lit ? tr.w : 1), lean: lit ? 0.12 : 0.04, curl: lit ? 0.22 : 0.08, a1: 0.11 * E, a2: 0.05 * E, s1: 1.1, s2: 2.6, rip: 0.02, licks: [], lickK: 0 };
    const p = { dim: m.dim, gold: lit ? tr.gold : 0, ash: m.ash, glow: 0 };
    return { P: P, lag: LAYERS.map(() => P), wisps: [], ash: m.ash, ember: m.ember, frost: m.frost, sheen: -9, crack: 0, pal: palette(p), ice: palette(p, true) };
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
      const f = restPose(state, tier), U = hh / (Math.max(f.P.H, 1) * LEN + CAP + 0.36);
      drawFire(x, f, w / 2, hh - U * 0.2, U, { icon: true });
    }
    box.appendChild(c);
    return { el: box, set: () => {}, tap: () => {}, destroy: () => {} };
  }
  async function paint(ctx, cx, baseY, h, state, tier) {
    const f = restPose(state || "lit", tier || 0);
    ctx.save();
    drawFire(ctx, f, cx, baseY, h / 2.6);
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
