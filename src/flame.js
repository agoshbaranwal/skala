/* Triviw — the streak fire: the jelly, now a living thing (his brief, 9 Nov 2026: "go with the jelly
 * fire. Polish it. Make a better animation, more realistic. The animation duration can be longer.
 * Make all the necessary versions of the animation. Also the freezing part.").
 *
 * The body is drawn by a small program on the graphics chip, so it is a real, licking flame made of
 * gel: tongues that rise and fall on their own clocks, a hot core that lags the body, a wet shine
 * that slides as it moves, blobs that neck and pinch off the tip. Round it, on an ordinary canvas:
 * sparks, smoke, snow, shards and drips. Where the chip's drawing isn't available, or the player
 * asked for less motion, a picture of the same fire stands in (fire/*.webp), and every moment still
 * resolves on time.
 *
 *   const f = Triviw.Flame.create({ size: 200, state: "lit", tier: 2 });
 *   host.append(f.el);
 *   f.set("risk");           // lit, dozing, risk, frozen, broken
 *   await f.extend();        // +1 day: it gathers, launches, and settles prouder         4.2 s
 *   await f.milestone(tier); // a milestone: two launches, a gold wash, a fountain      6.4-8 s
 *   await f.freeze();        // a chill, ice climbs from the base, it is caught mid-lick   5.0 s
 *   await f.thaw();          // the ember beats, the ice cracks, shards, it comes back     4.2 s
 *   await f.breakDown();     // it falters, tries twice, goes out; smoke; a grey ember     5.4 s
 *   await f.relight();       // a spark on the ember, hiccups, a new flame                 3.8 s
 *   f.tap(); f.destroy();
 *   Triviw.Flame.icon(state, size, tier)          // a still picture for small places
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
  const TAU = Math.PI * 2;

  // ---- how the fire is drawn ---------------------------------------------------------------

  const VS = "attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  const FS = `#extension GL_OES_standard_derivatives : enable
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform vec4 uView;   // the world on this canvas: x0, y0, width, height
uniform float uT;     // the flame's own clock: it slows and stops as the ice climbs
uniform vec4 uShape;  // height, width, side tongues, licks
uniform vec4 uSp;     // how far the spine is pushed sideways at a quarter, half, 3/4 and the tip
uniform vec4 uHeat;   // heat, pilot light (blue foot), ember, aura (violet edge)
uniform vec4 uFx;     // ice front, ash, gold, glint position
uniform vec3 uBlob[8];
uniform float uPx;    // world units per pixel
uniform float uSeed;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.04+vec2(3.1,7.7);a*=.5;}return s;}
float n2(vec2 p,float lod){return lod>.5?vn(p):vn(p)*.64+vn(p*2.04+vec2(3.1,7.7))*.36;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float S(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float sq(float x){return x*x;}
vec3 voro(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.,id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(hash(n+g),hash(n+g+7.3));vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=hash(n+g+3.1);}else if(d<b){b=d;}}
  return vec3(sqrt(a),sqrt(b)-sqrt(a),id);}

float spine(float v){float c=0.;c=mix(c,uSp.x,S(0.,.25,v));c=mix(c,uSp.y,S(.25,.5,v));c=mix(c,uSp.z,S(.5,.75,v));c=mix(c,uSp.w,S(.75,1.,v));return c;}
float prof(float v){v=clamp(v,0.,1.);return sqrt(v)*pow(1.-v,1.15)*1.16;}

// One teardrop of flame with licks running up each side.
float drop(vec2 p,float H,float W,float lick,float s,float lod){
  float v=(p.y+.03)/(H+.03);
  float c=spine(v)*(H/uShape.x);
  float q=p.x-c;
  float t=uT;
  float lL=n2(vec2(v*2.3-t*1.25,s+3.1),lod)-.5,lR=n2(vec2(v*2.3-t*1.37,s+17.9),lod)-.5;
  float wob=sin(v*7.-t*5.2+s)*.12+sin(v*13.-t*9.1+s*2.)*.05;
  float gr=S(.08,.55,v);
  float w0=prof(v)*W;
  float k=mix(lL,lR,S(-.5,.5,q/max(w0,.02)));
  float w=w0*(1.+gr*lick*(k*1.5+wob));
  float e=.035;
  float d=sqrt(q*q+e*e)-e-w;
  if(v<0.)d=sqrt(q*q+(p.y+.03)*(p.y+.03)+e*e)-e;
  else if(v>1.){float qt=p.x-spine(1.)*(H/uShape.x),dy=p.y-H;d=sqrt(qt*qt+dy*dy+e*e)-e;}
  return d*.74;
}
vec2 map(vec2 p){
  float H=uShape.x,W=uShape.y,tg=uShape.z,fl=uShape.w,t=uT;
  float d=drop(p,H,W,fl,uSeed,0.);
  if(tg>.01){
    float h1=H*(.44+.2*sin(t*2.13+uSeed)+.09*sin(t*5.3))*tg;
    float h2=H*(.52+.22*sin(t*1.71+uSeed*2.)+.08*sin(t*6.1+1.))*tg;
    vec2 q1=p-vec2(-.15*W/.74,0.);q1.x+=q1.y*.36;
    vec2 q2=p-vec2(.18*W/.74,0.);q2.x-=q2.y*.30;
    d=smin(d,drop(q1,max(h1,.05),W*.6,fl*1.2,uSeed+5.,1.),.09);
    d=smin(d,drop(q2,max(h2,.05),W*.58,fl*1.2,uSeed+9.,1.),.09);
  }
  for(int i=0;i<8;i++){vec3 b=uBlob[i];if(b.z>0.){d=smin(d,length(p-b.xy)-b.z,.08);}}
  float dc=drop(p-vec2(uSp.x*.25,0.),H*.66,W*.58,fl*.8,uSeed+21.,1.);
  return vec2(d,dc);
}
vec3 ramp(float h){
  vec3 c0=vec3(.74,.05,.16),c1=vec3(.98,.16,.13),c2=vec3(1.,.42,.07),c3=vec3(1.,.66,.09),c4=vec3(1.,.85,.30),c5=vec3(1.,.96,.76);
  vec3 c=mix(c0,c1,S(0.,.2,h));c=mix(c,c2,S(.18,.42,h));c=mix(c,c3,S(.4,.62,h));c=mix(c,c4,S(.6,.82,h));c=mix(c,c5,S(.82,1.1,h));return c;
}
vec3 goldRamp(float h){
  vec3 c0=vec3(.80,.36,.02),c1=vec3(1.,.62,.05),c2=vec3(1.,.82,.20),c3=vec3(1.,.95,.62),c4=vec3(1.,1.,.94);
  vec3 c=mix(c0,c1,S(0.,.3,h));c=mix(c,c2,S(.28,.55,h));c=mix(c,c3,S(.52,.8,h));c=mix(c,c4,S(.78,1.05,h));return c;
}
void main(){
  vec2 p=uView.xy+vUv*uView.zw;
  float ice=uFx.x,ash=uFx.y,gold=uFx.z,ember=uHeat.z;
  float n0=ice>0.?fbm(p*7.+uSeed)-.5:0.;
  float front=ice*(uShape.x+.25)-.12;
  float frozen=ice>0.?1.-S(front-.05,front+.05,p.y+n0*.16):0.;
  // Far from the flame there is only a whisper of glow: no need to work the shape out.
  float far=max(abs(p.x)-(uShape.y*.62+.52),p.y-(uShape.x+.78));
  vec2 m=far>0.?vec2(1.,1.):map(p);
  float d=m.x,dc=m.y;
  if(frozen>.01){vec3 v0=voro(p*11.+3.);d-=frozen*(.008*S(.5,.1,v0.x)+.004);}
  float px=uPx;
  float a=1.-S(-px,px,d);
  float H=uShape.x;
  float v=clamp(p.y/H,0.,1.2);
  vec3 col=vec3(0.);
  float th=clamp(-d/.19,0.,1.);
  float core=S(0.,.16,-dc);
  if(a>.001){
    float z=S(0.,1.,th);z=sqrt(max(0.,1.-(1.-z)*(1.-z)));
    vec3 n=normalize(vec3(-dFdx(z)/px*.14,-dFdy(z)/px*.14,1.));
    float fl=n2(p*vec2(3.4,1.5)-vec2(0.,uT*1.9),0.)-.5;
    float heat=(th*(1.-.34*v)*.70+core*.46*(1.-.25*v)+fl*.36*th)*uHeat.x;
    vec3 fire=ramp(heat);
    if(gold>0.)fire=mix(fire,goldRamp(heat*1.08),gold);
    if(uHeat.y>0.)fire=mix(fire,vec3(.25,.42,1.),S(.24,.02,v)*(1.-core*.7)*uHeat.y*.9);
    float fres=pow(1.-n.z,2.);
    fire=mix(fire,fire*vec3(.86,.48,.52),fres*.5);
    vec3 L=normalize(vec3(-.48,.6,.64)),V=vec3(0.,0.,1.),Hv=normalize(L+V);
    float ndh=max(dot(n,Hv),0.);
    vec3 c=fire+vec3(1.,.97,.92)*(pow(ndh,120.)*1.1+pow(ndh,16.)*.22);
    c+=vec3(1.,.55,.2)*pow(max(dot(n,normalize(vec3(.62,-.42,.55))),0.),5.)*.22;
    c=mix(c,mix(vec3(.55,.05,.14),vec3(.42,.12,.72),uHeat.w),S(-.018,-.004,d)*.7);
    if(ash>0.){
      float lum=dot(c,vec3(.3,.55,.15));
      vec3 g=mix(vec3(.15,.14,.18),vec3(.50,.48,.54),lum);
      vec2 eq=p-vec2(0.,H*.34);
      float em=exp(-dot(eq,eq)*26.)*ember*(.45+1.5*S(.42,.68,fbm(p*15.+vec2(0.,uT*.5))));
      c=mix(c,g,ash)+vec3(1.,.34,.06)*em*ash;
    }
    if(frozen>.001){
      vec2 wq=p+vec2(fbm(p*3.+1.)-.5,fbm(p*3.+8.)-.5)*.22;
      vec3 vc=voro(wq*vec2(3.2,2.6)+uSeed);
      vec3 ni=normalize(n+vec3((vc.z-.5)*.26,(fract(vc.z*7.)-.5)*.26,0.));
      float depth=S(.05,.95,th);
      vec3 cIce=mix(vec3(.80,.93,1.),vec3(.34,.68,.97),depth);
      cIce=mix(cIce,vec3(.13,.42,.86),core*.9);
      cIce=mix(cIce,vec3(.60,.86,1.),fl*.8*depth);
      float ndi=max(dot(ni,Hv),0.);
      cIce+=vec3(1.)*(pow(ndi,140.)*.95+pow(ndi,20.)*.16);
      cIce=mix(cIce,vec3(.95,.99,1.),pow(1.-n.z,2.5)*.7);
      float hot=S(.25,1.,ember);
      float crack=S(.035+hot*.03,.006,vc.y)*S(.12,.5,th)*S(.25-hot*.25,.7-hot*.5,vn(wq*2.2+5.));
      cIce=mix(cIce,mix(vec3(.93,.98,1.),vec3(1.,.62,.14),hot),crack*.85);
      cIce=mix(cIce,vec3(.97,.99,1.),S(.42,0.,th)*(.45+.55*fbm(p*20.))*.9);
      float gl=exp(-sq((p.x+p.y*.62-uFx.w)/.055));
      cIce+=vec3(1.)*gl*.55*S(0.,.5,th);
      vec2 eq=p-vec2(spine(.2)*.5,H*.26);
      float em=exp(-dot(eq,eq)*(26.-hot*17.))*ember;
      cIce=mix(cIce,vec3(1.,.55,.16),clamp(em*1.6,0.,.9));
      cIce=mix(cIce,vec3(.15,.40,.78),S(-.014,-.003,d)*.8);
      c=mix(c,cIce,frozen);
      float band=exp(-sq((p.y+n0*.16-front)/.02))*(1.-S(.9,1.,ice));
      c=mix(c,vec3(.94,.99,1.),band*.85);
    }
    col=c;
  }
  float g0=exp(-max(d,0.)*9.)*.24*uHeat.x*(1.-S(-.22,0.,far));
  vec3 gc=vec3(1.,.5,.16);
  if(gold>0.)gc=mix(gc,vec3(1.,.8,.25),gold);
  gc=mix(gc,vec3(.62,.36,1.),uHeat.w);
  gc=mix(gc,vec3(.5,.8,1.),clamp(ice*1.2,0.,1.));
  g0*=1.-ash*.82;
  float sh=exp(-sq(p.x/(.34+.2*H))-sq((p.y+.02)/.05))*.18;
  float dn=(hash(gl_FragCoord.xy*.37)-.5)/255.;
  vec3 oc=col*a+gc*g0*(1.-a);
  float oa=a+g0*(1.-a);
  oc+=vec3(.26,.06,.12)*sh*(1.-oa);
  oa+=sh*(1.-oa);
  gl_FragColor=vec4(oc+dn*step(.002,oa),oa+dn*step(.002,oa));
}`;

  // One graphics context for every flame on the page: each flame draws in turn and copies the
  // picture to its own canvas, so any number of flames can be alive at once.
  const GL = {
    canvas: null, gl: null, u: null, dead: false,
    ready() {
      if (this.gl) return true;
      if (this.dead) return false;
      try {
        const cv = document.createElement("canvas");
        const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
        this.tried = gl;
        if (!gl || !gl.getExtension("OES_standard_derivatives")) throw new Error("no webgl");
        const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
        const pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
        gl.useProgram(pr);
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        const u = {};
        ["uView", "uT", "uShape", "uSp", "uHeat", "uFx", "uPx", "uSeed", "uBlob"].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
        // A graphics reset (a phone back from the background, say): drop this context; the next frame makes a new one.
        cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (GL.canvas === cv) { GL.gl = null; GL.u = null; GL.canvas = null; } });
        this.canvas = cv; this.gl = gl; this.u = u;
        return true;
      } catch (e) {
        // Only a real inability is final; a context lost half way through gets another go next frame.
        const lost = !!(this.tried && this.tried.isContextLost && this.tried.isContextLost());
        if (!lost) this.dead = true;
        return false;
      }
    },
    // Draws one frame of the body; the caller copies the bottom-left w x h of the canvas.
    draw(s, w, h) {
      const gl = this.gl, u = this.u, cv = this.canvas;
      if (cv.width < w) cv.width = Math.ceil(w);
      if (cv.height < h) cv.height = Math.ceil(h);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(u.uView, VX, VY, VW, VH);
      gl.uniform1f(u.uT, s.t);
      gl.uniform4f(u.uShape, s.h, s.w, s.tg, s.fl);
      gl.uniform4f(u.uSp, s.sp[0], s.sp[1], s.sp[2], s.sp[3]);
      gl.uniform4f(u.uHeat, s.heat, s.cool, s.ember, s.aura);
      gl.uniform4f(u.uFx, s.ice, s.ash, s.gold, s.glint);
      gl.uniform1f(u.uPx, VW / w);
      gl.uniform1f(u.uSeed, s.seed);
      gl.uniform3fv(u.uBlob, s.blob);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  // The part of the world the body is drawn in, and the bigger square its sparks fly about in.
  const VX = -1.02, VY = -0.24, VW = 2.04, VH = 2.24;
  const CX = -1.3, CY = -0.42, CW = 2.6;
  const UNIT = 1.24; // the box a flame sits in is 1.24 world units tall

  // ---- what each mood aims for --------------------------------------------------------------
  const MOOD = {
    lit: { h: 1.1, w: 0.74, tg: 1, fl: 1, heat: 1, cool: 0, tempo: 1, ice: 0, ash: 0, ember: 0, rate: 1 },
    dozing: { h: 0.6, w: 0.6, tg: 0.5, fl: 0.45, heat: 0.86, cool: 0.5, tempo: 0.6, ice: 0, ash: 0, ember: 0, rate: 0 },
    risk: { h: 0.74, w: 0.58, tg: 0.72, fl: 1.5, heat: 0.92, cool: 0, tempo: 1.3, ice: 0, ash: 0, ember: 0, rate: 0.35 },
    frozen: { h: 1.04, w: 0.72, tg: 1, fl: 1, heat: 1, cool: 0, tempo: 0, ice: 1.4, ash: 0, ember: 0.1, rate: 0 },
    broken: { h: 0.3, w: 0.5, tg: 0.35, fl: 0.2, heat: 0.7, cool: 0, tempo: 0.5, ice: 0, ash: 1, ember: 0.34, rate: 0 }
  };
  // The fire grows with the streak (a week, a month, a hundred days, a year).
  const TIER = [
    { h: 0.92, w: 0.96, tg: 0.85, gold: 0, aura: 0, embers: 0.5 },
    { h: 1, w: 1, tg: 1, gold: 0, aura: 0, embers: 1 },
    { h: 1.1, w: 1.05, tg: 1.08, gold: 0.18, aura: 0, embers: 1.9 },
    { h: 1.16, w: 1.08, tg: 1.12, gold: 0.82, aura: 0, embers: 2.6 },
    { h: 1.22, w: 1.1, tg: 1.15, gold: 1, aura: 0.9, embers: 3.4 }
  ];
  const tierOf = (n) => (n >= 365 ? 4 : n >= 100 ? 3 : n >= 30 ? 2 : n >= 7 ? 1 : 0);

  // ---- little pictures for the particles ------------------------------------------------------
  const SPR = {};
  function glowDot(key, inner, mid) {
    if (SPR[key]) return SPR[key];
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, inner); g.addColorStop(0.28, mid); g.addColorStop(1, mid.replace(/[\d.]+\)$/, "0)"));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (SPR[key] = c);
  }

  // One clock for every live flame on the page.
  const LIVE = new Set();
  let raf = 0, last = 0, slow = 0, quick = 0, quality = 1;
  function loop(now) {
    raf = 0;
    const raw = (now - last) / 1000;
    last = now;
    const dt = clamp(raw, 0, 0.05);
    // A phone that can't keep up draws the fire a little coarser, rather than stuttering.
    if (raw > 0.03 && raw < 0.3) { slow++; quick = 0; if (slow > 24) { quality = Math.max(0.5, quality * 0.84); slow = 0; } }
    else if (raw < 0.0185) { quick++; if (quick > 240) { quality = Math.min(1, quality * 1.08); quick = 0; slow = Math.max(0, slow - 8); } }
    LIVE.forEach((f) => {
      if (!f.el.isConnected) { if (f.seenOnPage) f.destroy(); return; }
      f.seenOnPage = true;
      if (dt > 0 && !f.manual) { try { f.step(dt); if (f.onScreen !== false) f.render(); } catch (e) { if (!f.failed) { f.failed = true; console.error(e); } } }
    });
    if (LIVE.size) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && LIVE.size) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function spring(s, k, c, dt) { // solved implicitly: stable however long the frame
    const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    for (let i = 0; i < n; i++) {
      s.v = (s.v - h * k * (s.x - s.t)) / (1 + h * c + h * h * k * 0);
      s.x += s.v * h;
    }
  }
  const towards = (x, t, rate, dt) => x + (t - x) * (1 - Math.exp(-rate * dt));
  const sp = (x) => ({ x: x, v: 0, t: x });

  // ---- the flame --------------------------------------------------------------------------
  function Flame(opts) {
    opts = opts || {};
    const size = opts.size || 160;
    this.size = size;
    this.unit = size / UNIT;
    this.state = MOOD[opts.state] ? opts.state : "lit";
    this.tier = clamp(opts.tier | 0, 0, 4);
    this.manual = !!opts.manual;
    // Soft shapes hold up well below the screen's full sharpness, and a phone's battery notices.
    const coarse = root.matchMedia && root.matchMedia("(pointer: coarse)").matches;
    this.dpr = Math.min(opts.dpr || root.devicePixelRatio || 1, coarse ? 1.6 : 2);
    this.el = document.createElement("span");
    this.el.className = "ru-flame ru-fire";
    this.el.dataset.state = this.state;
    this.el.style.width = Math.round(size * 0.84) + "px";
    this.el.style.height = Math.round(size) + "px";
    this.el.setAttribute("aria-hidden", "true");
    this.halo = document.createElement("i");
    this.halo.className = "ru-fire-halo";
    this.el.appendChild(this.halo);
    this.useGL = !opts.still && !(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches) && GL.ready();
    if (!this.useGL) {
      this.still = true;
      this.img = document.createElement("img");
      this.img.className = "ru-fire-still";
      this.img.alt = "";
      this.img.decoding = "async";
      this.showStill();
      this.el.appendChild(this.img);
      return;
    }
    const cv = document.createElement("canvas");
    cv.className = "ru-fire-cv";
    const css = CW * this.unit;
    cv.style.width = css + "px"; cv.style.height = css + "px";
    cv.style.left = "calc(50% - " + css / 2 + "px)";
    cv.style.bottom = (CY + 0.06) * this.unit + "px";
    this.cv = cv;
    this.x = cv.getContext("2d");
    this.el.appendChild(cv);

    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit";
    this.t = Math.random() * 40;
    this.seed = rnd(2, 12);
    this.H = sp(m.h * (lit ? tr.h : 1));
    this.W = sp(m.w * (lit ? tr.w : 1));
    this.lean = sp(0);
    this.nodes = [0, 0, 0, 0].map(() => ({ x: 0, v: 0 }));
    this.p = { tg: m.tg, fl: m.fl, heat: m.heat, cool: m.cool, tempo: m.tempo, ice: m.ice, ash: m.ash, ember: m.ember, gold: lit ? tr.gold : 0, aura: lit ? tr.aura : 0, glint: -9 };
    this.blobs = [];
    this.blobArr = new Float32Array(24);
    this.parts = [];
    this.scene = null;
    this.ov = {};     // what a scene asks for this frame, over the mood
    this.shiver = 0;
    this.clockShiver = 0;
    this.nextGesture = rnd(2.5, 5);
    this.nextGlint = rnd(1.2, 2.6);
    this.nextBlob = rnd(0.8, 2);
    this.emberPhase = 0;
    this.acc = { spark: 0, smoke: 0, mist: 0, snow: 0 };
    try { this.render(); } catch (e) { /* the next frame tries again */ }
    if (!this.manual) {
      LIVE.add(this); wake();
      if (root.IntersectionObserver) {
        this.io = new IntersectionObserver((e) => { this.onScreen = e[e.length - 1].isIntersecting; });
        this.io.observe(this.el);
      }
    }
    // The fire leans away from a pointer that comes close, and a poke sets it wobbling.
    this.onMove = (e) => {
      const r = this.el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 1), dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 1);
      const near = clamp(1.4 - Math.hypot(dx, dy), 0, 1);
      this.push = -clamp(dx, -1, 1) * near * 0.22;
    };
    if (root.matchMedia && root.matchMedia("(pointer: fine)").matches) root.addEventListener("pointermove", this.onMove, { passive: true });
  }

  const STILLS = { lit: 1, dozing: 1, risk: 1, frozen: 1, broken: 1 };
  function stillSrc(state, tier) {
    if (state === "lit" && tier >= 3) return "fire/gold.webp";
    return "fire/" + (STILLS[state] ? state : "lit") + ".webp";
  }
  Flame.prototype.showStill = function () { this.img.src = stillSrc(this.state, this.tier); };

  Flame.prototype.set = function (state, tier) {
    if (!MOOD[state]) return;
    this.state = state;
    if (tier !== undefined) this.tier = clamp(tier | 0, 0, 4);
    this.el.dataset.state = state;
    if (this.still) this.showStill();
  };

  // A scene: a timeline, resolved by the clock or, if no frames come, by a timer.
  Flame.prototype.play = function (kind, dur, to) {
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
    if (this.state === "frozen") { this.p.ember = Math.min(0.7, this.p.ember + 0.34); this.p.glint = -1; this.burst("snow", 5); return; }
    if (this.state === "broken") { this.p.ember = Math.min(1, this.p.ember + 0.5); this.burst("spark", 3); return; }
    this.H.v -= 3.4; this.W.v += 1.6;
    this.nodes.forEach((n, i) => { n.v += rnd(-1, 1) * (i + 1) * 1.4; });
    this.tossBlob(1);
    this.burst("spark", 6);
  };
  // A streak freeze earned: a breath of frost round the fire.
  Flame.prototype.kiss = function () { if (!this.still && !this.dead) { this.burst("snow", 12); this.ring("#9CD6FF", 3, 0.8, 0.8); } };
  Flame.prototype.destroy = function () {
    this.dead = true;
    LIVE.delete(this);
    if (this.io) this.io.disconnect();
    if (this.onMove) root.removeEventListener("pointermove", this.onMove);
    if (this.scene && this.scene.resolve) this.scene.resolve();
  };

  // ---- particles ------------------------------------------------------------------------------
  Flame.prototype.spawn = function (o) { if (this.parts.length < 160) this.parts.push(Object.assign({ age: 0, life: 1, x: 0, y: 0, vx: 0, vy: 0, g: 0, r: 0.02, drag: 0, rot: 0, spin: 0 }, o)); };
  Flame.prototype.burst = function (kind, n, a) {
    a = a || {};
    const H = this.H.x, gold = this.p.gold > 0.5 ? "g" : "";
    for (let i = 0; i < n; i++) {
      if (kind === "spark") {
        const ang = rnd(-Math.PI * (a.wide || 0.5), Math.PI * (a.wide || 0.5)) - Math.PI / 2, sp2 = rnd(0.5, a.speed || 1.7);
        this.spawn({ k: "spark", c: gold || (Math.random() < 0.3 ? "y" : "o"), x: rnd(-0.14, 0.14), y: (a.y !== undefined ? a.y : H * rnd(0.55, 0.95)), vx: Math.cos(ang) * sp2 * (a.w || 0.75), vy: -Math.sin(ang) * sp2, g: -0.4, drag: 0.9, r: rnd(0.012, 0.03), life: rnd(0.55, a.life || 1.5) });
      } else if (kind === "suck") {
        const ang = rnd(0, TAU), R = rnd(0.7, 1.1);
        this.spawn({ k: "suck", c: "y", x: Math.cos(ang) * R, y: 0.55 + Math.sin(ang) * R, r: rnd(0.012, 0.026), life: rnd(0.32, 0.5), tx: 0, ty: 0.3 });
      } else if (kind === "snow") {
        this.spawn({ k: "snow", x: rnd(-0.85, 0.85), y: H + rnd(-0.25, 0.42), vx: rnd(-0.12, 0.12), vy: rnd(-0.24, -0.08), r: rnd(0.014, 0.036), life: rnd(1.2, 2.3), rot: rnd(0, 3), spin: rnd(-1, 1) });
      } else if (kind === "shard") {
        const ang = rnd(0, TAU), v = rnd(1, 2.9), s = rnd(0.03, 0.1);
        const pts = [[s * rnd(1.4, 2.2), 0], [-s * rnd(0.2, 0.6), s * rnd(0.34, 0.6)], [-s * rnd(0.7, 1.2), -s * rnd(0.1, 0.4)]];
        this.spawn({ k: "shard", x: rnd(-0.34, 0.34), y: rnd(0.02, H), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.8 + 0.6, g: -3.4, drag: 0.15, life: rnd(0.9, 1.5), rot: rnd(0, 6), spin: rnd(-9, 9), pts: pts });
      } else if (kind === "drip") {
        this.spawn({ k: "drip", x: rnd(-0.36, 0.36), y: rnd(0.3, H * 0.9), vx: rnd(-0.08, 0.08), vy: rnd(-0.2, 0.1), g: -3.8, r: rnd(0.016, 0.032), life: rnd(0.5, 1) });
      } else if (kind === "confetti") {
        const ang = rnd(0, Math.PI), v = rnd(1.1, 3);
        const cs = ["#FF5A5F", "#FFD23F", "#5A3FE0", "#3FDD9B", "#FF8FC0", "#39A7FF"];
        this.spawn({ k: "conf", col: cs[(Math.random() * cs.length) | 0], x: rnd(-0.2, 0.2), y: H * 0.8, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: -2.3, drag: 1.1, r: rnd(0.026, 0.05), life: rnd(1.6, 2.8), rot: rnd(0, 6), spin: rnd(-11, 11) });
      }
    }
  };
  Flame.prototype.ring = function (col, w, life, max) { this.spawn({ k: "ring", col: col, r: 0.1, max: max || 1.25, life: life || 0.8, w: w || 5, y: 0 }); };
  Flame.prototype.puff = function (x, y, big) { this.spawn({ k: "smoke", x: x, y: y, vx: rnd(-0.03, 0.03), vy: rnd(0.34, 0.52), r: big ? rnd(0.05, 0.08) : rnd(0.03, 0.055), grow: 0.1, life: rnd(1.5, 2.6), a: big ? 0.3 : 0.2 }); };
  Flame.prototype.tossBlob = function (power) {
    if (this.blobs.length >= 8) return;
    const H = this.H.x, tip = this.nodes[3].x;
    this.blobs.push({ x: tip, y: H - 0.05, vx: rnd(-0.2, 0.2) * power, vy: rnd(1.5, 2.05) * power, r: rnd(0.05, 0.085), r0: 0, age: 0, life: rnd(0.65, 1.05) });
  };

  // ---- each frame -----------------------------------------------------------------------------
  Flame.prototype.step = function (dt) {
    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit", p = this.p;
    const ov = (this.ov = {});
    this.shiver = 0;
    if (this.scene) this.runScene(dt);
    const a = (k, base) => (ov[k] !== undefined ? ov[k] : base);
    const inFire = !this.scene ? lit : (ov.lit !== undefined ? ov.lit : false);
    // Size, with jelly: a stretched flame thins, a squashed one spreads, and both wobble back.
    const hT = a("h", m.h * (inFire ? tr.h : 1)), wT = a("w", m.w * (inFire ? tr.w : 1));
    this.H.t = hT;
    const vol = Math.sqrt(clamp(m.h * (inFire ? tr.h : 1) / Math.max(this.H.x, 0.1), 0.55, 1.5));
    this.W.t = wT * (ov.noVol ? 1 : vol);
    spring(this.H, ov.hk || 95, ov.hc || 9.5, dt);
    spring(this.W, 70, 10, dt);
    p.tg = towards(p.tg, a("tg", m.tg * (inFire ? tr.tg : 1)), 5, dt);
    p.fl = towards(p.fl, a("fl", m.fl), 6, dt);
    p.heat = towards(p.heat, a("heat", m.heat), ov.heatRate || 7, dt);
    p.cool = towards(p.cool, a("cool", m.cool), 4, dt);
    p.tempo = towards(p.tempo, a("tempo", m.tempo), ov.tempoRate || 5, dt);
    p.ash = ov.ash !== undefined ? ov.ash : towards(p.ash, m.ash, 3, dt);
    p.ice = ov.ice !== undefined ? ov.ice : towards(p.ice, m.ice, 4, dt);
    p.gold = ov.gold !== undefined ? ov.gold : towards(p.gold, inFire ? tr.gold : 0, 2.2, dt);
    p.aura = ov.aura !== undefined ? ov.aura : towards(p.aura, inFire ? tr.aura : 0, 2.2, dt);
    p.ember = ov.ember !== undefined ? ov.ember : towards(p.ember, m.ember, 5, dt);
    this.t += dt * p.tempo;
    const clock = this.t;
    // Wind and sway, felt from the bottom of the flame up: each part of the spine chases the one below.
    const wind = (Math.sin(clock * 1.27 + this.seed) * 0.62 + Math.sin(clock * 2.91 + this.seed * 2) * 0.28 + Math.sin(clock * 5.7) * 0.1) * p.fl;
    this.lean.t = a("lean", 0) + (this.push || 0);
    spring(this.lean, 26, 6, dt);
    let prev = 0;
    this.nodes.forEach((n, i) => {
      const f = (i + 1) / 4, target = prev * 0.92 + (this.lean.x * f * f * 1.6 + wind * 0.11 * f * f * Math.min(1, this.H.x)) / (1 + i * 0.25);
      n.v += ((target - n.x) * (70 - i * 13) - n.v * (7.5 - i * 0.9)) * dt;
      n.x += n.v * dt;
      if (this.shiver) n.x += Math.sin(this.clockShiver * (61 + i * 13)) * this.shiver * 0.018 * f;
      prev = n.x;
    });
    this.clockShiver = (this.clockShiver || 0) + dt;
    // Blobs leave the tip, neck, pinch off and shrink away.
    this.blobs.forEach((b) => {
      b.age += dt; b.vy -= 1.1 * dt; b.vx *= 1 - 0.8 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
      const k = b.age / b.life;
      b.r0 = k < 0.2 ? b.r * ease(k / 0.2) : k > 0.7 ? b.r * (1 - ease((k - 0.7) / 0.3)) : b.r;
    });
    this.blobs = this.blobs.filter((b) => { if (b.age < b.life) return true; if (this.parts.length < 120) this.spawn({ k: "spark", c: "y", x: b.x, y: b.y, vx: rnd(-0.3, 0.3), vy: rnd(0.1, 0.5), r: 0.018, life: 0.5, g: 0, drag: 1 }); return false; });
    // A little life of its own when nothing is happening.
    if (!this.scene) this.idle(dt);
    // Particles.
    this.parts.forEach((q) => {
      q.age += dt;
      q.vy += q.g * dt; if (q.drag) { const d = 1 - q.drag * dt; q.vx *= d; q.vy *= d; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.spin * dt;
      if (q.k === "suck") { const k = 1 - Math.pow(1 - q.age / q.life, 3); q.dx = lerp(q.x, q.tx, k); q.dy = lerp(q.y, q.ty, k); }
      if (q.k === "spark") q.vx += Math.sin(q.age * 9 + q.y * 3) * 0.5 * dt;
      if (q.k === "smoke") { q.r += (q.grow || 0) * dt; q.vx = Math.sin(q.y * 4.2 + this.t * 1.6) * 0.16; }
    });
    this.parts = this.parts.filter((q) => q.age < q.life);
  };

  Flame.prototype.idle = function (dt) {
    const st = this.state, p = this.p, tr = TIER[this.tier];
    this.nextGesture -= dt; this.nextBlob -= dt; this.nextGlint -= dt;
    if (st === "lit") {
      this.acc.spark += dt * 1.1 * tr.embers;
      while (this.acc.spark > 1) { this.acc.spark -= 1; this.burst("spark", 1, { wide: 0.18, speed: 1.05, y: this.H.x * rnd(0.6, 0.98), life: 1.25 }); }
      if (this.nextBlob <= 0) { this.tossBlob(rnd(0.75, 1.05)); this.nextBlob = rnd(1.1, 3.2); }
      if (this.nextGesture <= 0) {
        const g = Math.random();
        if (g < 0.4) { this.H.v += 3.6; this.burst("spark", 4); }
        else if (g < 0.75) { this.lean.v += rnd(-1.6, 1.6) * 3; }
        else { this.H.v -= 2.8; setTimeout(() => { if (!this.dead) this.H.v += 5; }, 170); }
        this.nextGesture = rnd(2.6, 6.2);
      }
    } else if (st === "dozing") {
      if (this.nextGesture <= 0) { this.H.v += 0.9; this.nextGesture = rnd(3.4, 6.5); }
    } else if (st === "risk") {
      this.acc.spark += dt * 0.5;
      while (this.acc.spark > 1) { this.acc.spark -= 1; this.burst("spark", 1, { wide: 0.2, speed: 0.8, life: 0.9 }); }
      if (this.nextGesture <= 0) { this.H.v -= 3.8; p.heat -= 0.12; setTimeout(() => { if (!this.dead) this.H.v += 4.4; }, 190); this.nextGesture = rnd(1.3, 3.1); }
    } else if (st === "frozen") {
      this.emberPhase += dt;
      p.ember = 0.1 + Math.pow(Math.max(0, Math.sin(this.emberPhase * 1.75)), 22) * 0.18 + Math.max(0, p.ember - 0.1 - Math.pow(Math.max(0, Math.sin(this.emberPhase * 1.75)), 22) * 0.18) * Math.exp(-3.2 * dt);
      if (this.nextGlint <= 0) { p.glint = -1.1; this.nextGlint = rnd(2.8, 5.2); }
      this.acc.mist += dt * 2;
      while (this.acc.mist > 1) { this.acc.mist -= 1; this.spawn({ k: "mist", x: rnd(-0.42, 0.42), y: rnd(0.02, 0.3), vx: rnd(-0.14, 0.14), vy: rnd(-0.13, -0.05), r: rnd(0.1, 0.2), grow: 0.2, life: rnd(1.2, 2.2), a: 0.26 }); }
      this.acc.snow += dt * 0.7;
      while (this.acc.snow > 1) { this.acc.snow -= 1; this.burst("snow", 1); }
    } else if (st === "broken") {
      this.acc.smoke += dt * 2.4;
      while (this.acc.smoke > 1) { this.acc.smoke -= 1; if (Math.sin(this.t * 0.9) > -0.2) this.puff(rnd(-0.02, 0.02), this.H.x * 0.9); }
      p.ember = 0.26 + Math.sin(this.t * 2.3) * 0.08;
    }
    if (p.glint > -8) { p.glint += dt * 1.05; if (p.glint > 2.6) p.glint = -9; }
  };

  Flame.prototype.runScene = function (dt) {
    const s = this.scene, ov = this.ov, p = this.p;
    s.t += dt;
    const t = s.t;
    if (this.once("__end", s.dur)) { const r = s.resolve; r(); return; }
    const k = s.kind, tr = TIER[this.tier];
    if (k === "extend") {
      ov.lit = true;
      ov.cool = t < 0.5 ? 0.6 : 0;
      if (t < 0.5) { ov.h = lerp(0.74, 0.46, ease(t / 0.5)); ov.w = 0.86; ov.noVol = true; ov.heat = 0.92; ov.tg = 0.6; ov.fl = 0.5; ov.lean = 0; if ((s.fired.s = (s.fired.s || 0) + dt) > 0.022) { s.fired.s = 0; this.burst("suck", 1); } }
      if (this.once("launch", 0.5)) { this.H.v += 10; this.burst("spark", 34, { wide: 0.42, speed: 2.7, life: 1.5 }); this.ring("#FFB21E", 6, 0.9); for (let i = 0; i < 3; i++) this.tossBlob(1.25); }
      if (t >= 0.5 && t < 0.78) { ov.h = 1.82; ov.w = 0.6; ov.noVol = true; ov.heat = 1.28; ov.tg = 1.2; ov.fl = 1.4; ov.tempo = 2.1; }
      if (t >= 0.78 && t < 2) { ov.h = lerp(1.3, 1.16, seg(0.78, 2, t)); ov.heat = lerp(1.2, 1.04, seg(0.78, 2, t)); ov.fl = 1.3; ov.tempo = 1.5; }
      if (this.once("again", 1.15)) this.burst("spark", 14, { wide: 0.3, speed: 2 });
    } else if (k === "milestone") {
      const lv = this.tierNext || 0, end = s.dur;
      ov.lit = true; ov.cool = 0;
      if (t < 0.7) { ov.h = lerp(0.9, 0.42, ease(t / 0.7)); ov.w = 0.9; ov.noVol = true; ov.heat = 0.95; ov.tg = 0.5; ov.fl = 0.5; if ((s.fired.s = (s.fired.s || 0) + dt) > 0.014) { s.fired.s = 0; this.burst("suck", 2); } }
      if (this.once("l1", 0.7)) { this.H.v += 12; this.burst("spark", 40, { wide: 0.44, speed: 3, life: 1.6 }); this.ring("#FFB21E", 6, 1); }
      if (t >= 0.7 && t < 1.05) { ov.h = 1.72; ov.w = 0.62; ov.noVol = true; ov.heat = 1.3; ov.tempo = 2.2; ov.gold = 0.5; ov.fl = 1.4; }
      if (t >= 1.05 && t < 1.85) { ov.h = lerp(1.22, 0.54, ease(seg(1.05, 1.85, t))); ov.gold = lerp(0.5, 0.75, seg(1.05, 1.85, t)); ov.heat = 1.08; ov.w = lerp(0.72, 0.9, seg(1.05, 1.85, t)); ov.noVol = true; if (t > 1.5 && (s.fired.s = (s.fired.s || 0) + dt) > 0.012) { s.fired.s = 0; this.burst("suck", 2); } }
      if (this.once("l2", 1.85)) { this.H.v += 14; this.burst("spark", 70 + lv * 14, { wide: 0.5, speed: 3.6, life: 2 }); this.burst("confetti", 34 + lv * 10); this.ring("#FFD23F", 8, 1.2, 1.3); this.ring("#FFFFFF", 4, 0.7, 0.9); for (let i = 0; i < 4; i++) this.tossBlob(1.35); }
      if (t >= 1.85 && t < 2.3) { ov.h = 1.92; ov.w = 0.66; ov.noVol = true; ov.heat = 1.4; ov.gold = 1; ov.tempo = 2.4; ov.fl = 1.5; ov.aura = lv >= 4 ? 1 : 0; }
      if (t >= 2.3 && t < end - 1.2) {
        ov.h = 1.4 + Math.sin(t * 4) * 0.05; ov.w = 0.8; ov.heat = 1.22; ov.gold = 1; ov.tempo = 1.7; ov.fl = 1.35; ov.tg = 1.2; ov.aura = lv >= 4 ? 1 : 0;
        if ((s.fired.c = (s.fired.c || 0) + dt) > 0.05) { s.fired.c = 0; this.burst("spark", 2, { wide: 0.3, speed: 2.1, life: 1.5 }); }
      }
      if (this.once("l3", 3.6) && lv >= 2) { this.burst("confetti", 20 + lv * 8); this.ring("#FFD23F", 5, 1, 1.1); this.H.v += 6; }
      if (t >= end - 1.2) { const q = seg(end - 1.2, end, t); ov.gold = lerp(1, TIER[lv].gold, q); ov.aura = lerp(lv >= 4 ? 1 : 0, TIER[lv].aura, q); ov.h = lerp(1.4, 1.1 * TIER[lv].h, ease(q)); ov.heat = lerp(1.22, 1, q); }
      if (t >= end - 0.05 && this.tierNext !== undefined) this.tier = this.tierNext;
    } else if (k === "freeze") {
      ov.noVol = true;
      if (t < 0.9) {
        ov.h = lerp(1.1 * tr.h, 0.98, seg(0, 0.9, t)); ov.heat = lerp(1, 0.86, t / 0.9); ov.fl = lerp(1, 1.6, t / 0.9); ov.tempo = lerp(1, 1.5, t / 0.9); ov.tg = 1; ov.ice = 0; ov.ember = 0; ov.lit = true;
        this.shiver = seg(0.15, 0.9, t);
        if ((s.fired.s = (s.fired.s || 0) + dt) > 0.13) { s.fired.s = 0; this.burst("snow", 1); }
      } else {
        const q = seg(0.9, 3.4, t);
        ov.ice = lerp(0, 1.14, Math.pow(q, 0.82)); ov.tempo = 1.1 * (1 - ease(seg(0.25, 0.96, q))); ov.tempoRate = 30; ov.h = 1.02 + Math.sin(q * Math.PI) * 0.1; ov.w = 0.74; ov.tg = 1; ov.heat = lerp(0.9, 1, q); ov.ember = 0.12; ov.fl = lerp(1.5, 1, q); ov.hk = 40; ov.hc = 12;
        this.shiver = (1 - q) * 0.7;
        if ((s.fired.s = (s.fired.s || 0) + dt) > 0.22 && q < 1) { s.fired.s = 0; this.burst("snow", 1); }
      }
      if (this.once("tink", 3.4)) { p.glint = -1.3; this.burst("snow", 9); this.ring("#9CD6FF", 3, 0.9, 1); }
      if (t >= 3.4) { ov.ice = lerp(1.14, 1.4, seg(3.4, 4, t)); ov.tempo = 0; ov.tempoRate = 30; ov.h = 1.04; ov.w = 0.72; ov.tg = 1; ov.ember = 0.12 + Math.pow(Math.max(0, Math.sin((t - 3.9) * 3)), 8) * 0.4; if ((s.fired.m = (s.fired.m || 0) + dt) > 0.09) { s.fired.m = 0; this.spawn({ k: "mist", x: rnd(-0.42, 0.42), y: rnd(0.02, 0.3), vx: rnd(-0.14, 0.14), vy: rnd(-0.13, -0.05), r: rnd(0.1, 0.2), grow: 0.2, life: rnd(1.2, 2.2), a: 0.26 }); } }
      if (p.glint > -8) { p.glint += dt * 1.05; if (p.glint > 2.6) p.glint = -9; }
    } else if (k === "thaw") {
      if (t < 1.5) {
        // Three heartbeats from inside; each one shakes the ice and spreads the cracks.
        const beats = [0.28, 0.76, 1.22]; let e = 0.14;
        beats.forEach((b, i) => { const x = t - b; if (x >= 0) e = Math.max(e, (0.42 + i * 0.26) * Math.exp(-x * 5)); });
        e = Math.max(e, 0.16 + 0.14 * beats.filter((b) => t > b).length);
        ov.ember = Math.min(1, e); ov.ice = 1.4; ov.tempo = 0; ov.tempoRate = 40; ov.h = 1.04; ov.w = 0.72; ov.tg = 1; ov.noVol = true;
        beats.forEach((b, i) => { if (this.once("beat" + i, b)) { this.H.v -= 1.2 + i * 0.4; this.lean.v += i % 2 ? 2.2 : -2.2; this.burst("snow", 3 + i * 2); } });
        this.shiver = seg(0.9, 1.5, t) * 0.5;
      }
      if (this.once("shatter", 1.5)) { this.burst("shard", 42); this.burst("snow", 8); this.burst("spark", 30, { wide: 0.5, speed: 3 }); this.ring("#9CD6FF", 6, 0.9, 1.25); this.ring("#FFB21E", 5, 0.8, 1); this.H.v += 11; this.burst("drip", 10); }
      if (t >= 1.5 && t < 4.2) {
        const q = seg(1.5, 4.2, t);
        ov.lit = true; ov.ice = 0; ov.ember = 0; ov.tempo = lerp(2, 1, q); ov.tempoRate = 16;
        ov.h = t < 1.82 ? 1.72 : lerp(1.28, 1.1 * tr.h, ease(q)); ov.w = t < 1.82 ? 0.62 : 0.76; ov.noVol = t < 1.82; ov.heat = lerp(1.3, 1, q); ov.fl = lerp(1.5, 1, q);
        ov.lean = Math.sin((t - 1.5) * 13) * 0.2 * (1 - seg(1.5, 3, t));
        if ((s.fired.d = (s.fired.d || 0) + dt) > 0.14 && t < 3) { s.fired.d = 0; this.burst("drip", 1); }
      }
    } else if (k === "break") {
      const tryAt = (a, b, from, to) => lerp(from, to, ease(seg(a, b, t)));
      ov.ice = 0; ov.tempo = t < 3.4 ? 1.35 : 0.5; ov.fl = 1.5; ov.noVol = false;
      if (t < 0.6) { ov.h = tryAt(0, 0.6, 1.08, 0.56); ov.heat = 0.92; ov.w = 0.72; ov.lit = true; }
      else if (t < 1.1) { ov.h = tryAt(0.6, 1.1, 0.56, 0.92); ov.heat = 0.96; ov.w = 0.66; }
      else if (t < 1.8) { ov.h = tryAt(1.1, 1.8, 0.92, 0.36); ov.heat = 0.86; ov.w = 0.6; ov.ash = seg(1.2, 1.8, t) * 0.3; }
      else if (t < 2.3) { ov.h = tryAt(1.8, 2.3, 0.36, 0.62); ov.heat = 0.86; ov.w = 0.56; ov.ash = 0.3; }
      else if (t < 3.4) { ov.h = tryAt(2.3, 3.4, 0.62, 0.2); ov.heat = lerp(0.84, 0.66, seg(2.3, 3.4, t)); ov.w = 0.5; ov.ash = lerp(0.3, 1, seg(2.3, 3.4, t)); ov.ember = 0.8; }
      else { ov.h = 0.26; ov.w = 0.5; ov.ash = 1; ov.heat = 0.7; ov.ember = lerp(0.9, 0.3, seg(3.4, 5.4, t)); ov.tg = 0.35; ov.fl = 0.2; }
      if (this.once("s1", 0.65)) this.burst("spark", 6, { wide: 0.3, speed: 1.2, life: 0.9 });
      if (this.once("s2", 1.85)) this.burst("spark", 4, { wide: 0.3, speed: 0.9, life: 0.8 });
      if (this.once("out", 3.4)) { this.puff(0, this.H.x, true); this.burst("spark", 3, { wide: 0.2, speed: 0.7, life: 0.7 }); }
      if (t > 3.4 && (s.fired.p = (s.fired.p || 0) + dt) > 0.075) { s.fired.p = 0; this.puff(rnd(-0.02, 0.02), this.H.x * 0.95, t < 4.4); }
    } else if (k === "relight") {
      if (t < 0.9) { ov.h = 0.28; ov.w = 0.5; ov.ash = 1; ov.tempo = 0.5; ov.tg = 0.35; ov.fl = 0.3; ov.ember = 0.3 + 0.7 * ease(t / 0.9) * (0.7 + 0.3 * Math.sin(t * 22)); }
      if (this.once("catch", 0.9)) { this.burst("spark", 10, { wide: 0.4, speed: 1.3, y: 0.2 }); this.H.v += 3.4; }
      if (t >= 0.9 && t < 1.5) { const q = seg(0.9, 1.5, t); ov.ash = lerp(0.9, 0.1, q); ov.h = lerp(0.3, 0.56, q); ov.w = 0.56; ov.heat = 0.95; ov.tg = 0.6; ov.ember = lerp(0.9, 0, q); ov.tempo = 1.3; }
      if (t >= 1.5 && t < 2.3) { ov.ash = 0; ov.lit = true; const q = seg(1.5, 2.3, t); ov.h = 0.56 + Math.abs(Math.sin(q * 9)) * 0.36 * (0.5 + q * 0.5); ov.heat = lerp(1, 1.16, q); ov.tempo = 1.8; ov.w = 0.68; ov.fl = 1.3; ov.ember = 0; }
      if (this.once("up", 2.3)) { this.H.v += 9; this.burst("spark", 30, { wide: 0.42, speed: 2.6, life: 1.5 }); this.ring("#FFB21E", 6, 0.9); this.tossBlob(1.2); }
      if (t >= 2.3) { const q = seg(2.3, 3.8, t); ov.lit = true; ov.ash = 0; ov.ember = 0; ov.h = lerp(1.42, 1.1 * tr.h, ease(q)); ov.heat = lerp(1.2, 1, q); ov.tempo = lerp(1.7, 1, q); ov.fl = lerp(1.35, 1, q); }
    }
  };

  // Draws the frame: the body from the graphics chip, then everything round it.
  Flame.prototype.render = function () {
    if (this.still || this.dead) return;
    if ((!GL.gl || !GL.canvas) && !GL.ready()) return;
    const cv = this.cv, q = this.dpr * quality, px = this.unit * q, full = Math.round(CW * px);
    if (cv.width !== full) { cv.width = full; cv.height = full; }
    const x = this.x, gw = Math.round(VW * px), gh = Math.round(VH * px);
    const sp = this.nodes.map((n) => n.x);
    const p = this.p;
    const fl = Math.sin(this.t * 11.3) * Math.sin(this.t * 3.71) * 0.022 * Math.min(1.4, p.fl);
    this.blobs.forEach((b, i) => { this.blobArr[i * 3] = b.x; this.blobArr[i * 3 + 1] = b.y; this.blobArr[i * 3 + 2] = b.r0; });
    for (let i = this.blobs.length; i < 8; i++) this.blobArr[i * 3 + 2] = 0;
    GL.draw({ t: this.t, h: Math.max(0.12, this.H.x * (1 + fl)), w: Math.max(0.3, this.W.x), tg: p.tg, fl: p.fl, sp: sp, heat: p.heat * (1 + fl * 1.4), cool: p.cool, ember: p.ember, aura: p.aura, ice: p.ice, ash: p.ash, gold: p.gold, glint: p.glint, seed: this.seed, blob: this.blobArr }, gw, gh);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, full, full);
    x.drawImage(GL.canvas, 0, GL.canvas.height - gh, gw, gh, Math.round((VX - CX) * px), Math.round(full - (VY - CY + VH) * px), gw, gh);
    this.halo.style.opacity = String(clamp((1 - p.ash) * (0.5 + 0.4 * p.heat + fl * 3), 0, 1));
    const light = p.ice > 0.5 ? "ice" : p.gold > 0.5 ? "gold" : "fire";
    if (light !== this.light) {
      this.light = light;
      this.halo.style.background = light === "ice" ? "radial-gradient(closest-side, rgba(120,200,255,.42), rgba(120,200,255,0))" : light === "gold" ? "radial-gradient(closest-side, rgba(255,205,70,.5), rgba(255,205,70,0))" : "radial-gradient(closest-side, rgba(255,130,50,.42), rgba(255,130,50,0))";
    }
    if (this.parts.length) this.drawParts(x, px, full);
  };
  Flame.prototype.drawParts = function (x, px, full) {
    const X = (w) => (w - CX) * px, Y = (w) => full - (w - CY) * px;
    const spark = { o: glowDot("o", "rgba(255,120,30,1)", "rgba(255,84,30,.62)"), y: glowDot("y", "rgba(255,190,40,1)", "rgba(255,150,30,.62)"), g: glowDot("g", "rgba(255,206,60,1)", "rgba(255,180,40,.66)") };
    const smoke = glowDot("sm", "rgba(150,145,165,.9)", "rgba(150,145,165,.5)"), mist = glowDot("mi", "rgba(205,232,255,.9)", "rgba(205,232,255,.45)");
    this.parts.forEach((q) => {
      const k = q.age / q.life, f = 1 - k;
      if (q.k === "spark" || q.k === "suck") {
        const a = q.k === "suck" ? Math.min(1, k * 4) * 0.9 : Math.min(1, f * 2.2);
        const qx = q.k === "suck" ? q.dx : q.x, qy = q.k === "suck" ? q.dy : q.y;
        const r = q.r * px * (q.k === "suck" ? 2.6 : 3) * (0.5 + f * 0.6);
        x.globalAlpha = a; x.drawImage(spark[q.c] || spark.o, X(qx) - r, Y(qy) - r, r * 2, r * 2);
      } else if (q.k === "smoke" || q.k === "mist") {
        const r = q.r * px * 1.5, a = q.a * Math.sin(Math.min(1, k * 1.08) * Math.PI);
        x.globalAlpha = a; x.drawImage(q.k === "smoke" ? smoke : mist, X(q.x) - r, Y(q.y) - r, r * 2, r * 2);
      } else if (q.k === "snow") {
        x.globalAlpha = Math.min(1, f * 2) * Math.min(1, k * 6); x.strokeStyle = "#7CC4FF"; x.lineWidth = Math.max(1, q.r * px * 0.18); x.lineCap = "round";
        const cx = X(q.x), cy = Y(q.y), R = q.r * px * 0.9;
        x.beginPath();
        for (let i = 0; i < 3; i++) { const a = q.rot + (i / 3) * Math.PI; x.moveTo(cx - Math.cos(a) * R, cy - Math.sin(a) * R); x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
        x.stroke();
      } else if (q.k === "shard") {
        x.save(); x.globalAlpha = Math.min(1, f * 3); x.translate(X(q.x), Y(q.y)); x.rotate(q.rot); x.beginPath();
        q.pts.forEach((pt, i) => { if (i) x.lineTo(pt[0] * px, pt[1] * px); else x.moveTo(pt[0] * px, pt[1] * px); });
        x.closePath(); const g = x.createLinearGradient(-q.pts[0][0] * px, 0, q.pts[0][0] * px, 0); g.addColorStop(0, "rgba(120,190,245,.95)"); g.addColorStop(1, "rgba(232,247,255,.95)"); x.fillStyle = g; x.fill(); x.lineWidth = Math.max(0.6, px * 0.004); x.strokeStyle = "rgba(60,135,216,.7)"; x.stroke(); x.restore();
      } else if (q.k === "drip") {
        x.globalAlpha = Math.min(1, f * 3); x.fillStyle = "#6DB9F2"; const r = q.r * px; x.beginPath(); x.ellipse(X(q.x), Y(q.y), r * 0.82, r * 1.25, 0, 0, TAU); x.fill();
      } else if (q.k === "conf") {
        x.save(); x.globalAlpha = Math.min(1, f * 3); x.translate(X(q.x), Y(q.y)); x.rotate(q.rot); x.scale(1, Math.abs(Math.cos(q.rot * 1.7)) * 0.8 + 0.25); x.fillStyle = q.col; const r = q.r * px; x.fillRect(-r, -r * 0.55, r * 2, r * 1.1); x.restore();
      } else if (q.k === "ring") {
        const r = lerp(q.r, q.max, 1 - Math.pow(f, 2.2));
        const wd = q.w * (px / 100) * (0.5 + f);
        x.strokeStyle = q.col; x.globalAlpha = Math.min(0.34, f * 0.42); x.lineWidth = wd * 2.4; x.beginPath(); x.ellipse(X(0), Y(0), r * px, r * px * 0.22, 0, 0, TAU); x.stroke();
      }
    });
    x.globalAlpha = 1;
  };

  // ---- pictures for small places, and for the share card --------------------------------------
  function icon(state, size, tier) {
    const box = document.createElement("span");
    box.className = "ru-flame ru-flame-ico";
    box.dataset.state = state;
    box.style.width = Math.round(size * 0.84) + "px";
    box.style.height = Math.round(size) + "px";
    box.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.alt = ""; img.decoding = "async"; img.width = Math.round(size * 0.84); img.height = Math.round(size);
    img.src = stillSrc(state, tier || 0);
    box.appendChild(img);
    return { el: box, set: () => {}, tap: () => {}, destroy: () => {} };
  }
  async function paint(ctx, cx, baseY, h, state, tier) {
    tier = tier || 0;
    state = state || "lit";
    const tr = TIER[tier], lit = state === "lit", m = MOOD[state];
    const unit = h / UNIT;
    if (GL.ready()) {
      const px = Math.min(unit, 620), gw = Math.round(VW * px), gh = Math.round(VH * px), blob = new Float32Array(24);
      GL.draw({ t: 12.4, h: m.h * (lit ? tr.h : 1), w: m.w * (lit ? tr.w : 1), tg: m.tg * (lit ? tr.tg : 1), fl: m.fl, sp: [0.01, 0.03, 0.05, 0.09], heat: m.heat, cool: m.cool, ember: m.ember, aura: lit ? tr.aura : 0, ice: m.ice, ash: m.ash, gold: lit ? tr.gold : 0, glint: -9, seed: 3.7, blob: blob }, gw, gh);
      const k = unit / px;
      ctx.drawImage(GL.canvas, 0, GL.canvas.height - gh, gw, gh, cx + VX * unit, baseY - (VY + VH) * unit, gw * k, gh * k);
      return true;
    }
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => { const hh = h * 1.0, w = hh * 0.84; ctx.drawImage(img, cx - w / 2, baseY - hh, w, hh); res(true); };
      img.onerror = () => res(false);
      img.src = stillSrc(state, tier);
    });
  }

  T.Flame = {
    create: (o) => new Flame(o),
    icon: icon,
    paint: paint,
    tierOf: tierOf,
    available: () => GL.ready(),
    // When the number should roll and the week should fill, per moment (ms from the start).
    BEATS: { extend: [600, 1050], first: [600, 1050], milestone: [1950, 2450], thaw: [1700, 2300], relight: [2350, 2750], freeze: [3400, 3400] }
  };
})(typeof window !== "undefined" ? window : globalThis);
