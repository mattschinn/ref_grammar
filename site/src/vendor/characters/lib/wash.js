/* lib/wash.js — live watercolour washes on WebGL 2, the recipe from
   watercolor-marks.html run per body part.

   Taken from renderers/gait-lab.html (2026-12-23). Used by lib/pencil.js;
   it rarely needs calling directly.

   Each wash is a group of polygons painted as one colour. A fragment shader
   measures the distance to their outline, stacks wobbling outlines for a soft
   edge, darkens the rim, mottles the interior and adds the result as optical
   density.
     · Every shape has its own frame (limb axis, or the head's rotation) and
       all noise is looked up there, so paint is PINNED to the part. Where
       shapes of a wash overlap (the knee) their noise is blended by depth.
     · FLICKER mixes that pinned noise with noise from a fresh random place, as
       cos/sin of the amount, so contrast stays the same along the scale. The
       fresh place changes at each repaint (`rate` per second); `flow`
       crossfades old to new. The repaint is a function of time, so a caller
       that caches frames keys them on floor(time · rate) when flick > 0.
     · A wash first lifts most of the paint beneath it, so near limbs read in
       front of far ones; `through` is how much is left.
     · The paper grain (a tile from lib/pencil.js) is multiplied into the
       paint here, so a wash carries its grain onto any background,
       transparent ones included.

     · WET (off by default) is what makes a wash read as watercolour rather than
       tinted paper: `bleed` lets a warmer and a cooler neighbour of the colour
       run into it, `pool` leaves the top pale and lets paint settle low, and
       `bloom` leaves back-runs, pale inside with a dark crinkled rim.
     · A wash may carry an `fx` (see wash()): a second pigment laid in as one of
       TEXTURES, a feathered edge, its own edge / mottle / wobble settings and
       clip shapes. Washes without one paint exactly as before.

   The main shader comes in four VERSIONS: plain or textured, each with or without
   flicker. As one shader it took the graphics driver seconds to compile, which
   froze a page's first visit (docs/performance-notes.md). The plain and the
   textured one compile beside the page from getWash() on, so calling that early
   helps; end() waits for the versions it paints with.

   One WebGL context per page: getWash() makes it on first use and shares it.
   It works in boxes: begin(w, h, …) sizes the box (device px); the canvas only
   grows. end() returns the canvas and the part of it that holds the box.
   Nothing is allocated per frame once the buffers have grown.             */

import { markOn } from "./contrast.js";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const up = (v, k) => Math.ceil(v / k) * k;
const MAXP = 10, EW = 2048, TAPS = 24;
/* h2() of the shader, for the soft edge's fixed scatter: per tap, offset xy, step, and which taps flicker */
const h2 = (x, y, s) => { let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801) ^ Math.imul(s, 2798796415); n = Math.imul(n ^ n >>> 15, 2246822519); n ^= n >>> 13; return (n & 0xffffff) / 16777215; };
const TAP = Float32Array.from({ length: 4 * TAPS }, (_, i) => h2(i >> 2, (i & 3) + 1, 9));

/* the wash knobs, shared with lib/pencil.js's options */
export const WASH_DEFAULTS = { rate: 12, flow: 0.3, load: 1, wWob: 0.65, fringe: 0.35, edge: 0.6, mottle: 0.7, grain: 0.35, glaze: 0.35, through: 0.04, bleed: 0, pool: 0, bloom: 0 };

/* the second pigment's patterns, in the shader's numbering */
export const TEXTURES = { none: 0, bleed: 1, dots: 2, streak: 3, stripes: 4, rosette: 5, net: 6, meridian: 7, radial: 8, fade: 9, rim: 10, scales: 11 };
const NOFX = { soft: 0, tex: 0, clip: null };

const VS = `#version 300 es
uniform vec4 uB;uniform vec2 uR;out vec2 p;
void main(){p=mix(uB.xy,uB.zw,vec2(gl_VertexID&1,gl_VertexID>>1));gl_Position=vec4(p/uR*2.-1.,0,1);}`;
/* the main shader; version() puts TEX (1: textured) and MIX (1: flicker) in front. Compile time counts here, so
   loops run to uTaps or uThree: always the same numbers, but the compiler can't see that and doesn't write the
   loop out; and the noise functions are called from as few places as possible */
const FM = `
precision highp float;precision highp int;
uniform sampler2D N,E;uniform int uN,uKind;uniform ivec2 uS[${MAXP}];uniform vec4 uF[${MAXP}],uQ[${MAXP}]; // uF: origin, axis   uQ: scale, seed xy
uniform vec3 uAbs,uMix;uniform vec2 uJ[3];uniform int uC,uTK,uOnly,uTaps,uThree;uniform vec4 uTap[${TAPS}];uniform vec3 uAb2;uniform vec4 uTF,uTP,uTB;uniform float uSoft,uTS; // uTF: texture origin, axis   uTP: unit px, amount, softness, seed   uTB: first shape's bounds
uniform vec3 uCool,uWarm,uWet; // the neighbours of uAbs; bleed, pool, bloom
uniform float uAmt,uFade, uLoad,uWob,uFri,uEdge,uMot,uGra,uGla,uThr,uPx;
in vec2 p;out vec4 o;
float h2(ivec2 i,int s){uint n=uint(i.x)*1597334677u^uint(i.y)*3812015801u^uint(s)*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;return float(n&0xffffffu)/16777215.;}
float vn(vec2 q,int s){ivec2 i=ivec2(floor(q));vec2 f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i,s),h2(i+ivec2(1,0),s),f.x),mix(h2(i+ivec2(0,1),s),h2(i+ivec2(1,1),s),f.x),f.y);}
vec4 T0(vec2 u){return textureLod(N,u,0.);}
#if MIX
// uMix: how much pinned, current and upcoming paint; squares sum to 1. uJ: where each is looked up.
vec4 T(vec2 u){return uMix.x*T0(u)+uMix.y*T0(u+uJ[1])+uMix.z*T0(u+uJ[2]);}
#else
vec4 T(vec2 u){return T0(u);}
#endif
float v2(vec2 q,int s){return .6*vn(q,s)+.4*vn(q*2.+57.,s+1)-.5;}
#if MIX
float V(vec2 q,int s){float v=0.;for(int i=0;i<uThree;i++)if(uMix[i]>0.)v+=uMix[i]*v2(q+floor(uJ[i]*4096.),s);return v+.5;}
#else
float V(vec2 q,int s){return v2(q,s)+.5;}
#endif
float wn(vec2 q){q/=9.;return clamp(.5+.145*(T0(mat2(.8,.6,-.6,.8)*q+uTP.w).r+T0(mat2(.39,-.92,.92,.39)*q*1.13+uTP.w+.5).r),0.,1.);} // two turned copies, so the lattice doesn't show
#if TEX
/* how much of the second pigment is here, 0…1 */
float tex2(){
  vec2 g=p-uTF.xy,q=vec2(dot(g,uTF.zw),dot(g,vec2(-uTF.w,uTF.z)))/uTP.x;
  vec2 b=(p-.5*(uTB.xy+uTB.zw))/max(.5*(uTB.zw-uTB.xy),vec2(1.));
  float A=uTP.y,s=max(uTP.z,.02);int sd=int(uTP.w*977.);
  vec2 w=vec2(T0(q/22.+uTP.w).r,T0(q/22.+uTP.w+.4).r)*.12;
  if(uTK==1||uTK==9||uTK==10){float n=wn(q); // bleed, fade, rim
    return smoothstep(-s,s,uTK==1?n-1.+A:uTK==9?dot(b,vec2(-uTF.w,uTF.z))*.5+.5-1.+A+.16*(n-.5):length(b)-1.+A*.7+.3*(n-.5));}
  if(uTK==11){vec2 c=vec2(q.x+.5*mod(floor(q.y),2.),q.y),f=fract(c);float d0=length(vec2(f.x-.5,f.y))-.62;return clamp((1.-smoothstep(.02,.02+s*.6,abs(d0)))*A*1.3,0.,1.);}
  if(uTK==2||uTK==5||uTK==6){float m=0.,a=9.,z=9.;vec2 qq=q+w;ivec2 c=ivec2(floor(uTK==6?qq:q)); // dots, rosette, net: the nine cells around
    for(int i=0;i<3*uThree;i++){ivec2 k=c+ivec2(i%3-1,i/3-1);vec2 j=vec2(h2(k,sd+1),h2(k,sd+2))-.5;
      if(uTK==6){float d=length(qq-vec2(k)-.5-.7*j);if(d<a){z=a;a=d;}else if(d<z)z=d;continue;}
      if(h2(k,sd)>A)continue;
      vec2 d=qq-vec2(k)-.5-.55*j;d.x*=.8+.5*h2(k,sd+4);float r=.2+.24*h2(k,sd+3),l=length(d);
      if(uTK==5){r=.3+.1*h2(k,sd+3);float an=atan(d.y,d.x);m=max(m,(1.-smoothstep(.07,.07+s*.5,abs(l-r)))*smoothstep(-.75,-.45,sin(an*2.+6.*h2(k,sd+5))));m=max(m,.4*(1.-smoothstep(r-.1,r,l)));}
      else m=max(m,1.-smoothstep(r-s*.5,r+s*.5,l));}
    return uTK==6?1.-smoothstep(A*.3,A*.3+s,z-a):m;}
  vec4 e=vec4(0);vec2 e2=vec2(0);vec3 f=vec3(0); // the rest are bands of stretched noise: up to three layers, at e.xy, e.zw, e2, by f
  if(uTK==3){e=vec4(q.x,q.y*.13,q.x*2.3,q.y*.3);f=vec3(.65,.35,0.);}
  else if(uTK==4){e.xy=q*vec2(.35,.8);f.x=1.;}
  else if(uTK==7){float lon=asin(clamp(b.x/sqrt(max(1.-b.y*b.y,.05)),-1.,1.));e=vec4(lon*9./uTS,b.y*1.1,lon*23./uTS,b.y*2.);f=vec3(.6,.4,0.);}
  else if(uTK==8){float l=length(g)/uTP.x;vec2 d=g/max(length(g),1.);e=vec4(d*5./uTS+20.,d*13./uTS+20.);e2=vec2(l*.6);f=vec3(.6,.4,.15);}
  float v=0.;for(int i=0;i<uThree;i++)if(f[i]>0.)v+=f[i]*(vn(i==0?e.xy:i==1?e.zw:e2,sd+i)-(i==2?.5:0.));
  if(uTK==4)v=.5+.5*sin(6.2832*(q.y+w.x*2.+.25*(v-.5)));
  return smoothstep(1.-A-s,1.-A+s,v);
}
#endif
void main(){
  float sd[${MAXP}];vec2 nr[${MAXP}];float D=-1e9;int b=0;
  float Dc=-1e9;
  for(int k=0;k<uN+uC;k++){ // signed distance to each polygon, and its nearest edge point
    int s=uS[k].x,c=uS[k].y;vec2 a=texelFetch(E,ivec2((s+c-1)%${EW},(s+c-1)/${EW}),0).xy;float d=1e18;bool in_=false;
    for(int i=0;i<c;i++){
      vec2 v=texelFetch(E,ivec2((s+i)%${EW},(s+i)/${EW}),0).xy,e=v-a,w=p-a;
      vec2 h=a+e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.),g=p-h;float l=dot(g,g);if(l<d){d=l;nr[k]=h;}
      if((a.y>p.y)!=(v.y>p.y)&&p.x<e.x*(p.y-a.y)/e.y+a.x)in_=!in_;
      a=v;
    }
    sd[k]=in_?sqrt(d):-sqrt(d);if(k>=uN)Dc=max(Dc,sd[k]);else if(sd[k]>D){D=sd[k];b=k;}
  }
  float Du=D;if(uC>0)D=min(D,Dc);
  if(uKind==1){o=vec4(0,0,0,clamp(D+.5,0.,1.)*uLoad);return;} // reserved white: lift paint, add none
  float R=uQ[b].x;if(D<-(.3+uSoft)*R-4.)discard;
  float tw=0.,base=0.,mot=0.,gr=0.,env=0.,rim=0.;vec2 L,NL;
  for(int k=0;k<uN;k++){
    float w=exp((sd[k]-Du)*4./R);if(w<.02)continue;
    float r=uQ[k].x;vec2 ax=uF[k].zw,g=p-uF[k].xy,h=nr[k]-uF[k].xy,sv=uQ[k].yz;
    vec2 l=vec2(dot(g,ax),dot(g,vec2(-ax.y,ax.x)))/r,n=vec2(dot(h,ax),dot(h,vec2(-ax.y,ax.x)))/r;
    if(k==b){L=l;NL=n;}
    vec2 u=l/9.+sv;vec2 wp=vec2(T(u*1.1+.37).r,T(u*1.1+.71).r)*.035;
    tw+=w;base+=w*T(l/8.+sv+.13).r;mot+=w*T(u+wp).r;
    vec2 gq=l*r/(2.1*uPx)+floor(sv*4096.);gr+=w*V(gq,5);
    env+=w*T(n/16.+sv+.53).b;rim+=w*T(n/14.+sv+.29).b;
  }
  base/=tw;mot=clamp(.5+.12*mot/tw,0.,1.);gr/=tw;env/=tw;rim/=tw;
  vec2 sv=uQ[b].yz;float fr=0.;
  if(uFri>0.&&D<.3*R){float cell=clamp(R*.028,1.5*uPx,6.*uPx);vec2 f=NL*R/cell+floor(sv*4096.);float k=max(0.,(V(f,3)-.42)/.4);fr=uFri*clamp(env*.8+.25,0.,1.)*k*k*R*.1;}
  float e=D+.045*R*uWob*base+fr,lim=.065*R*uWob+1.5,cov=0.;
  if(uSoft>0.)cov=smoothstep(-.8*uSoft*R,uSoft*R,e+.1*uSoft*R*base);
  else if(e>.035*R+lim)cov=1.;
  else if(e>-lim){
    for(int i=0;i<uTaps;i++){vec4 t=uTap[i];vec2 q=L/4.+sv+t.xy;
#if MIX
      if(t.w<uAmt)q+=h2(ivec2(i,5),9)<uFade?uJ[2]:uJ[1];
#endif
      cov+=clamp((e-.035*R*t.z+T0(q).g*.018*R*uWob)*.6+.5,0.,1.);}
    cov/=float(uTaps);}
  if(cov<=0.)discard;
  float inset=e-.0175*R,ring=inset>0.?exp(-inset/(.075*R)):1.,ang=(.3+.7*clamp(rim*.5+.5,0.,1.))*(1.-min(1.,uSoft*4.));
  float lift=cov*(1.-uThr),dn=.55*max(.12,1.+uMot*2.2*(mot-.5));
  if(uKind==2){float k=smoothstep(0.,.55*R,inset);dn*=k;lift*=k;}else dn+=uEdge*1.2*ring*ang*(.75+.5*mot); // 2: dropped in wet, no rim
  if(uGla>0.&&uKind==0){ // a second pass over part of the shape
    vec2 c=(fract(uQ[b].yz*7.)-.5)*vec2(1.1,.7);float g=(.62-length(L-c))*R+.07*R*uWob*T(L/6.+sv+.8).r;
    dn+=uGla*clamp(g*.35/uPx+.5,0.,1.)*(.3+.45*(g>0.?exp(-g/(.12*R)):1.)*(.25+.75*min(uEdge,1.)));
  }
  dn*=cov*max(0.,1.+uGra*1.3*(gr-.5))*uLoad;
  vec3 col=uAbs;
  if(uKind==0&&uWet.x+uWet.y+uWet.z>0.){
    vec2 q=L/21.+sv,c=(p-.5*(uTB.xy+uTB.zw))/max(.5*(uTB.zw-uTB.xy),vec2(1.));q+=vec2(T(q*1.7+.21).b,T(q*1.7+.63).b)*.02;
    float n1=T(q+.17).r,n2=T(q+.59).r,n3=T(q*.8+.83).r;
    col=mix(col,uCool,uWet.x*smoothstep(-.15,1.1,n1+.45*c.y));col=mix(col,uWarm,uWet.x*smoothstep(-.05,1.2,n2-.35*c.y));
    dn*=max(.3,1.+uWet.y*(.42*c.y+.14*c.x+.3*n3));
    float k=n1*.6-n3*.8+.10*T0(L/2.5+sv).r-.75; // > 0 inside a back-run
    dn*=1.+uWet.z*(k>0.?-.45*smoothstep(0.,.5,k):.75*exp(k/.07));
  }
#if TEX
  if(uTK>0){float m=clamp(tex2(),0.,1.);if(uOnly==1){dn*=m;lift*=m;}else{col=mix(uAbs,uAb2,m);dn*=1.+.5*m*(1.-m);}}
#endif
  o=vec4(col*dn,lift);
}`;
const version = (tex, mix) => `#version 300 es\n#define TEX ${tex}\n#define MIX ${mix}` + FM;
/* density → colour on paper; uG = paper grain: offset (device px), 1/q, strength */
const FF = `#version 300 es
precision highp float;uniform sampler2D N,G;uniform vec3 uPap;uniform vec2 uR;uniform vec4 uG;in vec2 p;out vec4 o;
void main(){vec2 q=vec2(p.x,uR.y-p.y);vec4 d=texelFetch(N,ivec2(q),0);vec3 T=exp(-d.rgb);float a=max(d.a+(1.-d.a)*(1.-min(T.r,min(T.g,T.b))),0.);
vec3 c=max(uPap*(T-1.+a),0.);if(uG.w>0.)c*=1.-uG.w+uG.w*texture(G,(q*uG.z+uG.xy)/1024.).rgb;o=vec4(c,a);}`;

const PAP = [247, 243, 234];   // the paper colour the density is laid on (#F7F3EA)
let SHARED = null;
/** the page's watercolour engine (made on first call) */
export function getWash() { return SHARED || (SHARED = createWash()); }

function createWash() {
  const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  let ok = !!(gl && gl.getExtension("EXT_color_buffer_float"));
  let PF, noise, edges, dens, dfb, grainTex = null, grainSrc = null;
  let CW = 0, CH = 0, edgeRows = 0;           // allocated canvas / density size, edge texture rows
  let W = 0, H = 0, q = 1, dpr = 1, opts = WASH_DEFAULTS;
  let EDGE = new Float32Array(EW * 2 * 4), elen = 0;
  const groups = []; let ng = 0;
  const J = new Float32Array(6), RES = { canvas: cv, sw: 0, sh: 0 };

  /* start compiling: the driver works on it while the page goes on. Asking anything about the program waits for it */
  const start = (v, f) => {
    const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; });
    gl.linkProgram(p); gl.flush(); return { p, sh };
  };
  const finish = ({ p, sh }) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(sh.map((o) => gl.getShaderInfoLog(o)).join("") + gl.getProgramInfoLog(p));
    for (const o of sh) gl.deleteShader(o);
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); }
    return { p, u, frame: 0 };
  };
  /* the versions of the main shader, by key (1: textured, +2: flicker): compiling ({ p, sh }), ready ({ p, u }), or null (failed) */
  let PM = [], frame = 0;
  const keyOf = (kind, fx, flick) => (kind === 1 ? 0 : (fx.tex ? 1 : 0) + (flick ? 2 : 0));   // reserved white looks nothing up
  const want = (k) => { if (PM[k] === undefined) PM[k] = start(VS, version(k & 1, k >> 1)); };
  function main(k) {
    want(k); const m = PM[k]; if (!m || m.u) return m;
    try { PM[k] = finish(m); gl.useProgram(PM[k].p); gl.uniform1i(PM[k].u.uTaps, TAPS); gl.uniform1i(PM[k].u.uThree, 3); gl.uniform4fv(PM[k].u.uTap, TAP); }
    catch (e) { console.error(e); PM[k] = null; if (!k) ok = false; }
    return PM[k];
  }
  const usable = () => ok && !!main(0) && ok;   // the plain version has to work; the rest can be done without
  const par = (f, w) => { for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, w); };
  function init() {
    PM = []; want(0); const pf = start(VS, FF);
    if (gl.getExtension("KHR_parallel_shader_compile") && navigator.hardwareConcurrency >= 4) want(1);   // the first character is rarely far behind; elsewhere it waits until a wash asks
    gl.bindVertexArray(gl.createVertexArray());
    // tileable noise with unit variance: r = outline and mottle, g = per-layer detail, b = slow envelopes
    const S = 512, d = new Float32Array(S * S * 4), r = rng(99);
    [[0.5, 6], [0.62, 6], [0.5, 2]].forEach(([gain, oct], ch) => {
      for (let o = 0, a = 1; o < oct; o++, a *= gain) {
        const c = 8 << o, g = Float32Array.from({ length: c * c }, () => r() - 0.5), s = c / S;
        for (let y = 0; y < S; y++) {
          const j = (y * s) | 0; let v = y * s - j; v = v * v * (3 - 2 * v); const A = j * c, B = (j + 1) % c * c;
          for (let x = 0; x < S; x++) { const i = (x * s) | 0, k = (i + 1) % c; let u = x * s - i; u = u * u * (3 - 2 * u); d[(y * S + x) * 4 + ch] += a * ((g[A + i] * (1 - u) + g[A + k] * u) * (1 - v) + (g[B + i] * (1 - u) + g[B + k] * u) * v); }
        }
      }
      let m = 0, z = 0; for (let i = ch; i < d.length; i += 4) { m += d[i]; z += d[i] * d[i]; } m /= S * S; const sd = Math.sqrt(z / (S * S) - m * m); for (let i = ch; i < d.length; i += 4) d[i] = (d[i] - m) / sd;
    });
    noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, noise); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, S, S, 0, gl.RGBA, gl.FLOAT, d); par(gl.LINEAR, gl.REPEAT);
    edges = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, edges); par(gl.NEAREST, gl.CLAMP_TO_EDGE);
    dens = gl.createTexture(); dfb = gl.createFramebuffer();
    CW = CH = edgeRows = 0; grainTex = null; grainSrc = null;
    PF = finish(pf);
  }
  if (ok) try { init(); } catch (e) { console.error(e); ok = false; }
  // if the graphics driver resets, report no wash (callers fall back to flat colour) and pick it up again when it returns
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); ok = false; });
  cv.addEventListener("webglcontextrestored", () => { try { ok = !!gl.getExtension("EXT_color_buffer_float"); if (ok) init(); } catch (e) { console.error(e); ok = false; } if (usable()) dispatchEvent(new Event("washrestored")); });

  /* grow the canvas and the density buffer to hold a w×h box (wash px) */
  function fit(w, h) {
    if (w <= CW && h <= CH) return;
    CW = Math.max(CW, up(w, 128)); CH = Math.max(CH, up(h, 128));
    cv.width = CW; cv.height = CH;
    gl.bindTexture(gl.TEXTURE_2D, dens); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, CW, CH, 0, gl.RGBA, gl.HALF_FLOAT, null); par(gl.NEAREST, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dens, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) ok = false;
  }

  const cc = document.createElement("canvas").getContext("2d"), AC = new Map(), SC = new Map();
  function absorb(style) {
    let a = AC.get(style); if (a) return a; cc.fillStyle = style; const h = cc.fillStyle;
    a = [1, 3, 5].map((i, k) => Math.max(0, -Math.log(Math.max(0.02, parseInt(h.slice(i, i + 2), 16) / PAP[k]))) / 0.78);
    if (AC.size > 600) AC.clear(); AC.set(style, a); return a;
  }
  /* the pigments a painter would let run into this one: { cool, warm } as absorption */
  const NC = new Map();
  function neighbours(style) {
    let o = NC.get(style); if (o) return o; cc.fillStyle = style; const hx = cc.fillStyle, [r, g, b] = [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16) / 255);
    const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    const h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 * 60 : M === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
    const turn = (to, by) => { const e = ((to - h + 540) % 360) - 180; return h + Math.sign(e) * Math.min(Math.abs(e), by); };
    const css = (h, s, l) => `hsl(${((h % 360) + 360) % 360} ${clamp(s, 0, 1) * 100}% ${clamp(l, 0.2, 0.93) * 100}%)`;
    const tan = h > 8 && h < 58 ? clamp((s * (1 - Math.abs(2 * l - 1)) - 0.3) / 0.4, 0, 1) : 1;   // skin, fur and wood keep their hue: a tan that turns far goes pink
    if (l > 0.88 && d < 0.12) o = { cool: absorb("hsl(222 38% 78%)"), warm: absorb("hsl(36 60% 82%)") };          // white: cool shadow, warm light
    else o = d < (l > 0.8 ? 0.035 : 0.1) ? { cool: absorb(css(225, 0.17, l * 0.88)), warm: absorb(css(28, 0.17, l * 0.97)) }    // greys, whites and blacks: blue and umber
      : { cool: absorb(css(turn(h < 70 || h > 300 ? 345 : 235, 7 + 13 * tan), s, l * 0.84)), warm: absorb(css(turn(h > 200 && h < 300 ? 180 : 48, 8 + 14 * tan), Math.min(1, s * 1.1), l * 1.04)) };
    const mk = markOn(hx);   // eyes and mouths must still show: a coat that takes pale marks is laid on richer and more even, a mid tone under ink a little thinner
    o.pool = mk.pale ? 0.35 : clamp((mk.ratio - 3) / 5, 0.4, 1); o.load = mk.pale ? 1.28 : mk.ratio < 7 ? 0.88 : 1;
    if (NC.size > 600) NC.clear(); NC.set(style, o); return o;
  }
  function seed(key) {
    let s = SC.get(key); if (s) return s;
    let h = 2166136261; for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    const r = rng(h); s = [r(), r()]; if (SC.size > 400) SC.clear(); SC.set(key, s); return s;
  }
  const group = () => groups[ng] || (groups[ng] = { S: new Int32Array(2 * MAXP), F: new Float32Array(4 * MAXP), Q: new Float32Array(4 * MAXP), B: new Float32Array(4), abs: null, kind: 0, load: 1, thr: 0, flick: 0, n: 0, nc: 0, fx: NOFX, TF: new Float32Array(4), TB: new Float32Array(4), abs2: null, near: null });
  function pushPt(x, y) {
    if (elen + 2 > EDGE.length) { const nb = new Float32Array(EDGE.length * 2); nb.set(EDGE); EDGE = nb; }
    EDGE[elen++] = x; EDGE[elen++] = y;
  }

  return {
    get ok() { return usable(); },
    /** start a frame: a w×h box in device px at density px (the wash is painted at 0.7× above 1.25) */
    begin(w, h, px = 1, o = WASH_DEFAULTS) {
      ng = 0; elen = 0; opts = o; dpr = px; q = px > 1.25 ? 0.7 : 1;    // washes are soft: paint them a little below screen resolution
      W = Math.max(1, Math.round(w * q)); H = Math.max(1, Math.round(h * q));
      if (ok) fit(W, H);
    },
    /**
     * Queue a wash. shapes[0…count): { poly: {b, o, n} (flat xy in device px),
     * ox, oy (frame origin), ax, ay (frame axis, unit), R (size, px), key (paint seed) }.
     * kind: 0 wash, 1 reserved white (lifts paint), 2 soft drop (no rim).
     * through: paint left under it (default opts.through). flick: 0 pinned … 1 new.
     * fx: { tex (a TEXTURES number), style2 (its colour), scale (px per pattern
     *   unit), n (meridian / radial: bigger = wider bands), amt (0…1 cover),
     *   blur (its softness), ang, seed (0…1), ox, oy (its origin), only (paint
     *   just the pattern, in `style`), soft (feathered edge, × R), clip
     *   (up to 4 shapes the wash stays inside), and wWob / fringe / edge /
     *   mottle / grain / glaze to override the page's settings }
     */
    wash(shapes, count, style, kind = 0, load = 1, through, flick = 0, fx = null) {
      if (!usable()) return;
      const abs = absorb(style), thr = through ?? opts.through;
      const F = fx || NOFX, nc = F.clip ? Math.min(4, F.clip.length) : 0, room = MAXP - nc;
      if (count > 0) want(keyOf(kind, F, flick));
      const wet = kind === 0 && !F.only && (opts.bleed > 0 || opts.pool > 0 || opts.bloom > 0);
      for (let i = 0; i < count; i += room) {
        const g = group(); ng++;
        const n = Math.min(room, count - i); g.nc = nc; g.fx = F; g.abs2 = F.tex && !F.only ? absorb(F.style2) : abs; g.n = n; g.abs = abs; g.kind = kind; g.load = load; g.thr = thr; g.flick = flick || 0;
        let b0 = 1e9, b1 = 1e9, b2 = -1e9, b3 = -1e9;
        for (let k = 0; k < n + nc; k++) {
          const s = k < n ? shapes[i + k] : F.clip[k - n], P = s.poly, pb = P.b, m = s.R * q * (0.3 + F.soft) + 4;
          g.S[2 * k] = elen / 2; g.S[2 * k + 1] = P.n;
          for (let j = 0; j < P.n; j++) {
            const x = pb[P.o + 2 * j] * q, y = pb[P.o + 2 * j + 1] * q; pushPt(x, y);
            if (k < n) { if (x - m < b0) b0 = x - m; if (y - m < b1) b1 = y - m; if (x + m > b2) b2 = x + m; if (y + m > b3) b3 = y + m; }
          }
          if (k >= n) continue;
          const sv = seed(wet ? s.key + style : s.key);   // two coats don't share their blotches
          g.F[4 * k] = s.ox * q; g.F[4 * k + 1] = s.oy * q; g.F[4 * k + 2] = s.ax; g.F[4 * k + 3] = s.ay;
          g.Q[4 * k] = Math.max(1, s.R * q); g.Q[4 * k + 1] = sv[0]; g.Q[4 * k + 2] = sv[1]; g.Q[4 * k + 3] = 0;
        }
        g.near = wet ? neighbours(style) : null; if (wet) g.load *= g.near.load;
        if (wet && !F.tex) {   // where the wash's top and bottom are
          const m = 4; let R = 0; for (let k = 0; k < n; k++) R = Math.max(R, shapes[i + k].R * q * (0.3 + F.soft) + m);
          g.TB[0] = b0 + R; g.TB[1] = b1 + R; g.TB[2] = b2 - R; g.TB[3] = b3 - R;
        }
        if (F.tex) {   // the pattern is laid out over the whole wash, so its shapes share it
          let t0 = 1e9, t1 = 1e9, t2 = -1e9, t3 = -1e9; const P = shapes[0].poly;
          for (let j = 0; j < P.n; j++) { const x = P.b[P.o + 2 * j] * q, y = P.b[P.o + 2 * j + 1] * q; if (x < t0) t0 = x; if (x > t2) t2 = x; if (y < t1) t1 = y; if (y > t3) t3 = y; }
          g.TB[0] = t0; g.TB[1] = t1; g.TB[2] = t2; g.TB[3] = t3;
          g.TF[0] = (F.ox ?? shapes[0].ox) * q; g.TF[1] = (F.oy ?? shapes[0].oy) * q; g.TF[2] = Math.cos(F.ang || 0); g.TF[3] = Math.sin(F.ang || 0);
        }
        g.B[0] = b0; g.B[1] = b1; g.B[2] = b2; g.B[3] = b3;
      }
    },
    get pending() { return ng; },
    /**
     * Paint the queued washes. time: seconds (drives flicker repaints).
     * grain: { canvas (1024² tile), strength, ox, oy } or null.
     * Returns { canvas, sw, sh }: the box is canvas (0, 0, sw, sh); draw it at the box's size.
     */
    end(time = 0, grain = null) {
      if (!usable()) return null;
      const O = opts, rows = Math.max(1, Math.ceil(elen / 2 / EW));
      if (EDGE.length < rows * EW * 2) { const nb = new Float32Array(rows * EW * 2); nb.set(EDGE.subarray(0, elen)); EDGE = nb; }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, edges);
      if (rows > edgeRows) { edgeRows = up(rows, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, EW, edgeRows, 0, gl.RG, gl.FLOAT, null); }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, EW, rows, gl.RG, gl.FLOAT, EDGE);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, noise);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dfb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // the repaint "places": where fresh paint is looked up at beat n and n+1
      const beat = time * O.rate, n = Math.floor(beat);
      let r = rng(1 + n * 7919); r(); J[2] = r(); J[3] = r();
      r = rng(1 + (n + 1) * 7919); r(); J[4] = r(); J[5] = r();
      const x = O.flow > 0 ? clamp((beat - n - 1 + O.flow) / O.flow, 0, 1) : 0, fade = x * x * (3 - 2 * x);
      let at = null; frame++;
      for (let i = 0; i < ng; i++) {
        const g = groups[i], X = g.fx, M = main(keyOf(g.kind, X, g.flick)) || (X.only ? null : main(0));   // a version that failed: paint it plain, or leave the marking out
        if (!M) continue;
        const u = M.u;
        if (at !== M) { at = M; gl.useProgram(M.p); }
        if (M.frame !== frame) {   // its first wash of this drawing
          M.frame = frame; gl.uniform1i(u.N, 0); gl.uniform1i(u.E, 1); gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uPx, dpr * q);
          gl.uniform2fv(u.uJ, J); gl.uniform1f(u.uFade, fade);
        }
        gl.uniform1f(u.uWob, X.wWob ?? O.wWob); gl.uniform1f(u.uFri, X.fringe ?? O.fringe); gl.uniform1f(u.uEdge, X.edge ?? O.edge); gl.uniform1f(u.uMot, X.mottle ?? O.mottle);
        gl.uniform1f(u.uGra, X.grain ?? O.grain); gl.uniform1f(u.uGla, X.glaze ?? O.glaze);
        gl.uniform1i(u.uC, g.nc); gl.uniform1f(u.uSoft, X.soft); gl.uniform1i(u.uTK, X.tex); gl.uniform1i(u.uOnly, X.only ? 1 : 0);
        if (g.near) { const c = g.near.cool, w = g.near.warm; gl.uniform3f(u.uCool, c[0], c[1], c[2]); gl.uniform3f(u.uWarm, w[0], w[1], w[2]); gl.uniform3f(u.uWet, O.bleed, O.pool * g.near.pool, O.bloom * g.near.pool); gl.uniform4fv(u.uTB, g.TB); } else gl.uniform3f(u.uWet, 0, 0, 0);
        if (X.tex) {
          gl.uniform3f(u.uAb2, g.abs2[0], g.abs2[1], g.abs2[2]); gl.uniform4fv(u.uTF, g.TF); gl.uniform4fv(u.uTB, g.TB);
          gl.uniform4f(u.uTP, Math.max(0.5, X.scale * q), X.amt, X.blur, X.seed || 0); gl.uniform1f(u.uTS, X.n || 1);
        }
        gl.uniform4f(u.uB, g.B[0], g.B[1], g.B[2], g.B[3]); gl.uniform1i(u.uN, g.n); gl.uniform1i(u.uKind, g.kind);
        gl.uniform2iv(u.uS, g.S); gl.uniform4fv(u.uF, g.F); gl.uniform4fv(u.uQ, g.Q);
        gl.uniform3f(u.uAbs, g.abs[0], g.abs[1], g.abs[2]);
        const am = g.flick * Math.PI / 2, fr = g.flick > 0 ? Math.sin(am) : 0; gl.uniform1f(u.uAmt, g.flick);
        gl.uniform3f(u.uMix, g.flick < 1 ? Math.cos(am) : 0, fr * Math.cos(fade * Math.PI / 2), fade > 0 ? fr * Math.sin(fade * Math.PI / 2) : 0);
        gl.uniform1f(u.uThr, g.thr); gl.uniform1f(u.uLoad, g.kind === 1 ? g.load : g.load * O.load);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.BLEND);
      // density → colour, into the top-left W×H of the canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, CH - H, W, H); gl.useProgram(PF.p); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, dens); gl.uniform1i(PF.u.N, 0); gl.uniform2f(PF.u.uR, W, H); gl.uniform4f(PF.u.uB, 0, 0, W, H);
      gl.uniform3f(PF.u.uPap, PAP[0] / 255, PAP[1] / 255, PAP[2] / 255);
      if (grain && grain.canvas && grain.strength > 0) {
        gl.activeTexture(gl.TEXTURE2);
        if (grainSrc !== grain.canvas) {
          grainSrc = grain.canvas; if (!grainTex) grainTex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, grainTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, grain.canvas); par(gl.LINEAR, gl.REPEAT);
        } else gl.bindTexture(gl.TEXTURE_2D, grainTex);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(PF.u.G, 2); gl.uniform4f(PF.u.uG, grain.ox || 0, grain.oy || 0, 1 / q, grain.strength);
      } else gl.uniform4f(PF.u.uG, 0, 0, 1, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      RES.sw = W; RES.sh = H;
      return RES;
    },
  };
}
