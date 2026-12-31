/* The reef: swims through real photos. Each photo is a sheet of small triangles, pushed
   toward or away from you by its own depth map, with what the near things hide filled in behind.
   Plain WebGL2, no library. */
window.Reef = (canvas, scenes, opt) => {
'use strict';
const gl = canvas.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'});
if (!gl) return null;
const {sin, cos, PI, min, max, abs, random} = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = t => t * t * (3 - 2 * t);
const small = opt.small, NEAR = .05, FAR = 12;
const HEAD = `#version 300 es
precision highp float;`;
const PROJ = `
uniform vec2 uView; uniform vec3 uCam; uniform float uPivot; uniform vec2 uShift;
vec4 project(vec3 P){ float w=P.z-uCam.z; vec2 q=(P.xy-uCam.xy)/w+uCam.xy/uPivot+uShift; q*=uView; return vec4(q*w,(w*${((FAR + NEAR) / (FAR - NEAR)).toFixed(5)}-${(2 * FAR * NEAR / (FAR - NEAR)).toFixed(5)}),w); }
float zOf(float d){return 1./(.14+.5*d);}`;
const program = (v, f) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, HEAD + v], [gl.FRAGMENT_SHADER, HEAD + f]]) {const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o);}
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n);}
  return {p, u};
};
const photo = program(`
in vec2 at; uniform sampler2D uDepth; uniform float uBack; out vec2 uv; out float vD; out vec3 vP; out float vW; out float vE; uniform vec2 uCell;` + PROJ + `
float depth(vec2 p){ p=abs(p); p=1.-abs(1.-p); p.y=clamp(p.y,.002,.998); return texture(uDepth,vec2(p.x,(p.y+uBack)/3.)).r; }
void main(){ uv=at; vD=depth(at); float e1=depth(at+vec2(uCell.x,0.)),e2=depth(at-vec2(uCell.x,0.)),e3=depth(at+vec2(0.,uCell.y)),e4=depth(at-vec2(0.,uCell.y)); vE=max(max(max(e1,e2),max(e3,e4)),vD)-min(min(min(e1,e2),min(e3,e4)),vD); float z=zOf(vD)+uBack*.01; vP=vec3((at.x-.5)*1.5*z,(.5-at.y)*z,z); gl_Position=project(vP); vW=vP.z-uCam.z; }`, `
in vec2 uv; in float vD; in vec3 vP; in float vW; in float vE; out vec4 o;
uniform sampler2D uPhoto,uDepth,uMatte; uniform float uOcc,uCut,uShade; uniform float uBack,uTime,uFade,uLight,uBleach,uDark,uMurk,uSplit,uClip,uHaze; uniform vec3 uFog; uniform vec4 uBeam,uBeam2; uniform vec2 uRes; uniform float uGain;
float depth(vec2 p){ p=abs(p); p=1.-abs(1.-p); p.y=clamp(p.y,.002,.998); return texture(uDepth,vec2(p.x,(p.y+uBack)/3.)).r; }
float caustic(vec2 p){ float t=uTime*.55; vec2 q=p; float c=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+t+float(i)*2.1),cos(q.x*1.6-t*.9+float(i)*1.3))*.55; c+=1./(1.+22.*abs(sin(q.x*1.35+q.y*.9))); } return c*.33; }
void main(){
  float d=depth(uv);
  if(uBack<.5 && (uOcc<=0. || vD<uOcc) && (abs(d-vD)>.045 || (vE>.05 && abs(d-vD)>.012))) discard;
  float occ=1.; if(uOcc>0.){ occ=smoothstep(uCut,1.,texture(uMatte,uv).r); if(occ<.01) discard; }
  vec2 s=gl_FragCoord.xy/uRes; float line=0.;
  if(uClip>-1.){ float a=uRes.x/uRes.y, y=uClip+.018*sin(s.x*a*5.+uTime*1.7)+.009*sin(s.x*a*13.-uTime*2.6); if(s.y>y) discard; line=smoothstep(.022,.0,y-s.y)+.5*smoothstep(.16,.0,y-s.y); }
  vec3 c=texture(uPhoto,uv).rgb;
  float near=smoothstep(.16,.42,d);
  if(uLight>0.){ float k=caustic(vec2(vP.x*2.2,vP.z*2.4+vP.y*1.6)); c+=c*k*near*uLight*smoothstep(1.1,.5,uv.y*.7+.1)*2.2; }
  if(uBleach>0.){ float l=dot(c,vec3(.35,.5,.15)); vec3 w=vec3(.93,.95,.90)*(.20+1.05*pow(l,.62)); c=mix(c,w,near*uBleach*(1.-smoothstep(.0,.35,c.b-max(c.r,c.g*.92))*.85)); }
  if(uDark>0.){
    vec4 B=uSplit>.5&&s.x>.5?uBeam2:uBeam; vec2 a=vec2(uRes.x/uRes.y,1.), m=(s-B.xy)*a; float r=length(m);
    float e=.004; vec2 g=vec2(depth(uv+vec2(e,0.))-depth(uv-vec2(e,0.)),depth(uv+vec2(0.,e*1.5))-depth(uv-vec2(0.,e*1.5)));
    vec3 n=normalize(vec3(-g*7.,1.)); vec3 L=normalize(vec3(-m.x*2.2,m.y*2.2,.75)); float f=clamp(dot(n,L),0.,1.);
    float R=B.z; float core=1.-smoothstep(R*.72,R*1.12,r), hot=exp(-r*r/(R*R)*2.2), spill=.17*exp(-r*r*4.);
    float fall=1./(.55+.16*vW*vW); float li=(core*.75+hot*.55+spill)*B.w*(.35+.85*f)*fall*mix(1.,exp(-.2*vW),uMurk);
    vec3 dim=vec3(dot(c,vec3(.12,.5,.38)))*vec3(.03,.19,.27);
    vec3 lit=dim+c*li*vec3(1.04,1.,.93); lit=lit/(1.+max(lit-.75,0.)*.6);
    // Bits in the water shine back. A wide beam lights more of them.
    float mist=(core*.8+spill*1.6)*B.w*(.05+.95*smoothstep(.1,1.2,R))*uMurk; lit=lit*(1.-.45*uMurk*core*smoothstep(.1,1.2,R))+vec3(.40,.56,.44)*mist*.52+vec3(.008,.03,.022)*uMurk;
    c=mix(c,lit,uDark);
  }
  if(uOcc>0.) c*=1.-uShade;
  c=mix(c,uFog,clamp(uHaze*smoothstep(1.5,7.2,vW),0.,1.));
  c+=line*vec3(.55,.8,.82);
  float fd=uFade+uBack*.3*smoothstep(-.2,.15,uFade); if(uBack<.5&&uOcc<=0.){ vec2 q=abs(uv); q=1.-abs(1.-q); q.y=clamp(q.y,.004,.996); occ=smoothstep(mix(.12,.35,smoothstep(-.19,.1,uFade)),mix(.6,.8,smoothstep(-.19,.1,uFade)),texture(uDepth,vec2(q.x,(q.y+2.)/3.)).r); }
  float al=smoothstep(fd-.13,fd+.13,vD+.001)*smoothstep(.10,.42,vW)*occ;
  o=vec4(c*uGain,al);
}`);
const glyph = program(`
in vec2 at; uniform vec4 uBox,uUv; uniform float uZ,uTurn; out vec2 uv; out float vW;` + PROJ + `
void main(){ vec2 q=(at-.5); float a=uTurn; q=vec2(q.x*cos(a)*uBox.z-q.y*sin(a)*uBox.w,q.x*sin(a)*uBox.z+q.y*cos(a)*uBox.w); vec3 P=vec3((uBox.xy+q)*uZ,uZ); uv=uUv.xy+vec2(at.x,1.-at.y)*uUv.zw; gl_Position=project(P); vW=uZ-uCam.z; }`, `
in vec2 uv; in float vW; out vec4 o; uniform sampler2D uText; uniform vec4 uInk; uniform float uTime,uClip; uniform vec2 uRes;
void main(){ if(uClip>-1. && gl_FragCoord.y/uRes.y>uClip) discard; float a=texture(uText,uv).a; if(a<.02) discard; o=vec4(uInk.rgb,a*uInk.a*smoothstep(.2,.8,vW)); }`);
const fish = program(`
in vec2 at; uniform vec4 uAt; uniform vec2 uSize; uniform float uTime,uDir,uTilt; out vec2 uv; out float vW;` + PROJ + `
void main(){ float tail=pow(at.x,1.5); vec2 q=(at-.5)*uSize; float w=sin(at.x*3.2-uTime)*tail; q.x*=1.-.10*abs(w); q.y+=w*uSize.y*.05; float yaw=w*.55+sin(uTime*.31)*.12; float x=q.x*cos(yaw), z=q.x*sin(yaw)*.8; q.x=x*uDir; float c=cos(uTilt),s=sin(uTilt); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vec3 P=vec3(uAt.xy*uAt.z+q,uAt.z+z); uv=vec2(at.x,1.-at.y); gl_Position=project(P); vW=P.z-uCam.z; }`, `
in vec2 uv; in float vW; out vec4 o; uniform sampler2D uPhoto; uniform vec3 uFog; uniform float uAlpha,uGain;
void main(){ vec4 c=texture(uPhoto,uv); c.rgb/=max(c.a,.001); c.rgb=mix(c.rgb*1.12,uFog,clamp((vW-1.)*.13,0.,.7)); o=vec4(c.rgb*uGain,c.a*uAlpha); }`);
// The whales: real models, bent along the spine. A shark sweeps its tail side to side, a whale up and down.
const giant = program(`
in vec3 at; in vec3 nm; in vec2 uvs; uniform vec3 uAt; uniform mat3 uRot; uniform float uSize,uBeat,uUp,uTurnIn; out vec2 uv; out vec3 vN; out vec3 vP; out float vW;` + PROJ + `
float wave(float s){ float e=.006+.075*pow(clamp((s+.2)/.7,0.,1.),2.); return e*sin(s*(uUp>.5?2.6:4.6)-uBeat)*(uUp>.5?.85:1.)+uTurnIn*s*s; }
void main(){ vec3 p=at,n=nm; float s=p.x,k=(wave(s+.01)-wave(s-.01))*50.,c=1./sqrt(1.+k*k),q=k*c;
  if(uUp>.5){ p=vec3(s-q*p.y,wave(s)+c*p.y,p.z); n=vec3(c*n.x-q*n.y,q*n.x+c*n.y,n.z); } else { p=vec3(s-q*p.z,p.y,wave(s)+c*p.z); n=vec3(c*n.x-q*n.z,n.y,q*n.x+c*n.z); }
  vec3 P=vec3(uAt.xy*uAt.z,uAt.z)+uRot*p*uSize; uv=vec2(uvs.x,1.-uvs.y); vN=uRot*n; vP=P; gl_Position=project(P); vW=P.z-uCam.z; }`, `
in vec2 uv; in vec3 vN; in vec3 vP; in float vW; out vec4 o; uniform sampler2D uPhoto; uniform vec3 uFog; uniform float uAlpha,uGain,uTime,uDim; uniform vec2 uRes;
void main(){ vec3 n=normalize(vN), c=texture(uPhoto,uv).rgb; vec2 q=vP.xz*1.7+vP.y*.6; float t=uTime*.6,k=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+t+float(i)*2.1),cos(q.x*1.6-t*.9+float(i)*1.3))*.55; k+=1./(1.+22.*abs(sin(q.x*1.35+q.y*.9))); }
  float up=clamp(n.y,0.,1.); c=c*(.50+.62*up+.16*clamp(-n.z,0.,1.))+c*k*.55*up; c*=mix(vec3(1.),uFog*1.5+.25,.45);
  o=vec4(mix(c,uFog,uDim)*uGain,uAlpha); }`);
const dust = program(`
in vec4 at; uniform float uTime,uTravel,uBub,uDpr; uniform vec2 uView; uniform vec4 uBeam; uniform float uDark,uAsp; out float vA; out float vK;
void main(){
  float z=mod(at.z*6.-uTravel*1.2,6.)+.25; vec2 p=vec2(at.x*3.-1.5+.06*sin(uTime*.3+at.w*40.),mod(at.y+uTime*(uBub>0.?.10+.25*at.w:-.004-.006*at.w),1.)-.5)*vec2(1.,1.15)*z*1.1;
  if(uBub>0.) p.x+=.05*sin(uTime*3.+at.w*50.);
  gl_Position=vec4(p*uView/z,0.,1.); gl_PointSize=uDpr*(uBub>0.?mix(3.,26.,at.w*at.w):mix(1.4,3.6,at.w))*min(3.,1.9/z);
  vK=uBub; vA=smoothstep(.25,.7,z)*smoothstep(6.2,3.,z);
  if(uDark>0.&&uBub<=0.){ vec2 s=(gl_Position.xy*.5+.5-uBeam.xy)*vec2(uAsp,1.); float r=length(s); vA*=mix(1.,.08+uBeam.w*.9*(1.-smoothstep(uBeam.z*.5,uBeam.z*1.4,r)),uDark); }
}`, `
in float vA; in float vK; out vec4 o; uniform float uAlpha;
void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); if(r>1.) discard; float a=vK>0.?(smoothstep(.62,.95,r)*(1.-smoothstep(.95,1.,r))*.8+.10+.9*exp(-dot(q-vec2(-.35,-.4),q-vec2(-.35,-.4))*22.)):pow(1.-r,1.5)*.55; o=vec4(vec3(.88,.98,.96),a*vA*uAlpha); }`);

/* ---- Shapes ---- */
const COLS = small || opt.fixed < 1 ? 230 : 420, ROWS = Math.round(COLS / 1.5), M = .17;
const buffer = (data, target = gl.ARRAY_BUFFER) => {const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b;};
function shape(prog, data, size, index) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); buffer(data); const l = gl.getAttribLocation(prog.p, 'at'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  if (index) buffer(index, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return {vao, n: index ? index.length : data.length / size};
}
function swap([v, x]) {return [v, 2, x];}
function grid(c, r, m = 0) {
  const v = new Float32Array((c + 1) * (r + 1) * 2), x = new Uint32Array(c * r * 6); let i = 0;
  for (let y = 0; y <= r; y++) for (let k = 0; k <= c; k++) {v[i++] = -m + (1 + 2 * m) * k / c; v[i++] = -m + (1 + 2 * m) * y / r;} i = 0;
  for (let y = 0; y < r; y++) for (let k = 0; k < c; k++) {const a = y * (c + 1) + k, b = a + c + 1; x[i++] = a; x[i++] = b; x[i++] = a + 1; x[i++] = a + 1; x[i++] = b; x[i++] = b + 1;}
  return [v, x];
}
const sheet = shape(photo, ...swap(grid(COLS, ROWS, M))), body = shape(fish, ...swap(grid(14, 2))), quad = shape(glyph, ...swap(grid(1, 1)));
const flecks = shape(dust, Float32Array.from({length: (small ? 260 : 620) * 4}, random), 4);

/* ---- Pictures ---- */
const image = async src => {const b = await (await fetch(src)).blob(); try {return await createImageBitmap(b, {premultiplyAlpha: src.includes('/c-') ? 'premultiply' : 'none'});} catch {const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i;}};
function texture(img, mip) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mip ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
  if (mip) {gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);} else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return t;
}
const store = {}, waiting = {};
function load(n) {
  return waiting[n] = waiting[n] || Promise.all(['', 'b', 'd', ...(scenes[n].words ? ['m'] : [])].map(k => image(`${opt.base}${n}${k}.webp`))).then(([a, b, d, m]) => {store[n] = {photo: texture(a, 1), back: texture(b, 1), depth: texture(d), matte: m && texture(m)}; [a, b, d].forEach(i => i.close?.()); wake(); return n;});
}
const kinds = []; let schoolAsked = 0;
const loadFish = () => schoolAsked ||= Promise.all(['tang2', 'tang3', 'tang2'].map(async (n, i) => {const m = await image(`${opt.base}c-${n}.webp`); kinds[i] = {tex: texture(m, 1), k: m.height / m.width};}));

/* ---- The whales ---- */
const whales = {}; let calm = false; // They are big files, so they wait until the page has settled.
const settle = () => setTimeout(() => {calm = true; wake();}, 1500); if (document.readyState === 'complete') settle(); else addEventListener('load', settle, {once: true});
function loadGiant(k) {
  return whales[k] ||= Promise.all([fetch(`${opt.models}${k}.json`).then(r => r.json()), image(`${opt.base}../${k}-3d.webp`)]).then(([j, img]) => {
    const raw = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const [n, d, size, type] of [['at', raw(j.at, Int16Array), 3, gl.SHORT], ['nm', raw(j.nm, Int8Array), 3, gl.BYTE], ['uvs', raw(j.uv, Uint16Array), 2, gl.UNSIGNED_SHORT]]) {const l = gl.getAttribLocation(giant.p, n); buffer(d); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, true, 0, 0);}
    buffer(raw(j.x, Uint16Array), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
    whales[k].shape = {vao, n: j.n, tex: texture(img, 1)}; img.close?.(); wake();
  }).catch(() => {});
}
// One pass across the photo, then a rest, then back the other way.
function cruise(dt) {
  for (const n of [view.a, view.b]) {
    const g = scenes[n]?.giant; if (!g) continue; if (!whales[g.k]?.shape) {if (calm && store[n]) loadGiant(g.k); continue;}
    const tall = W / H < 1, edge = .5 * 2 / frameFor(scenes[n]).view[0] + long(g) / g.z * .62;
    if (g.x == null) {g.dir = g.first || 1; g.x = -g.dir * edge * (tall ? .9 : .82); g.beat = 0; g.go = 1; g.rest = 0; g.roll = 0; g.tilt = 0; g.show = 0;}
    if (g.rest > 0) {g.rest -= dt; if (g.rest <= 0) {g.dir *= -1; g.x = -g.dir * edge; g.pass = (g.pass || 0) + 1;} continue;}
    g.trick = max(0, (g.trick || 0) - dt / g.trickTime); g.go += ((g.trick ? 1.9 : 1) - g.go) * dt * 1.5; g.show = min(1, g.show + dt * .7);
    g.x += g.dir * g.speed * g.go * dt; g.beat += dt * g.quick * (.55 + .45 * g.go); if (g.x * g.dir > edge) g.rest = g.wait || 9;
  }
}
const mul = (a, b) => {const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]); return o;};
// Things in front of a whale turn dark against it.
const long = g => W / H < 1 ? g.size * .62 : g.size;
const shade = g => !g?.cut || g.x == null || g.rest > 0 || still || !whales[g.k]?.shape ? 0 : .72 * ease(clamp((long(g) / g.z * .62 - abs(g.x)) / .22)) * g.show;
function drawGiant(s, cz, fade) {
  const g = s.giant, m = g && whales[g.k]?.shape; if (!m || g.x == null || g.rest > 0 || still) return;
  const u = giant.u, e = ease(1 - g.trick), up = g.k === 'sperm', bob = sin(time * .35), yaw = (g.dir > 0 ? PI : 0) + g.dir * (g.lean + .10 * sin(time * .21)), roll = .10 * sin(time * .27) + (g.trick && !up ? e * PI * 2 : 0), pitch = g.dir * (.05 * sin(time * .33) + (g.trick && up ? sin(e * PI * 2) * .42 : 0)), d = (1 / g.z - .14) / .5;
  const Y = [cos(yaw), 0, -sin(yaw), 0, 1, 0, sin(yaw), 0, cos(yaw)], Z = [cos(pitch), sin(pitch), 0, -sin(pitch), cos(pitch), 0, 0, 0, 1], X = [1, 0, 0, 0, cos(roll), sin(roll), 0, -sin(roll), cos(roll)], F = [1, 0, 0, 0, 1, 0, 0, 0, -1];
  gl.useProgram(giant.p); base(giant, s, cz); gl.uniformMatrix3fv(u.uRot, false, mul(Z, mul(F, mul(Y, X)))); gl.uniform3f(u.uAt, g.x, (W / H < 1 ? g.yTall ?? g.y : g.y) + bob * .012 + (g.trick && up ? sin(e * PI * 2) * -.05 : 0), g.z);
  gl.uniform1f(u.uSize, long(g)); gl.uniform1f(u.uBeat, g.beat); gl.uniform1f(u.uUp, up ? 1 : 0); gl.uniform1f(u.uTurnIn, .05 * sin(time * .21)); gl.uniform3fv(u.uFog, s.fog); gl.uniform1f(u.uDim, g.dim); gl.uniform1f(u.uGain, fx.gain); gl.uniform1f(u.uTime, time); gl.uniform2f(u.uRes, W, H); gl.uniform1i(u.uPhoto, 0);
  const t = clamp((d + .001 - fade + .13) / .26), a = t * t * (3 - 2 * t) * g.show; if (a < .01) return; gl.uniform1f(u.uAlpha, a);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
}
// Is the pointer on a whale? x and y are shares of the screen.
function whaleAt(x, y) {
  const s = scenes[view.t > .5 && view.b ? view.b : view.a], g = s?.giant; if (!g || g.x == null || g.rest > 0 || still || !whales[g.k]?.shape) return null;
  const f = frameFor(s), mx = (x * 2 - 1) / f.view[0] - f.shift[0], my = (1 - y * 2) / f.view[1] - f.shift[1], L = long(g) / g.z; return abs(mx - g.x) < L * .46 && abs(my - (W / H < 1 ? g.yTall ?? g.y : g.y)) < L * .11 ? g : null;
}

/* ---- Words that float inside a photo ---- */
const atlas = document.createElement('canvas'), ink = atlas.getContext('2d'), written = {};
function write(text) {
  if (written[text]) return written[text];
  const F = 300, chars = [...text]; ink.font = `900 ${F}px 'Barlow Condensed'`; const w = chars.map(c => ink.measureText(c).width), W = w.reduce((a, b) => a + b, 0), pad = 24;
  atlas.width = W + pad * 2 * chars.length; atlas.height = F * .92; ink.font = `900 ${F}px 'Barlow Condensed'`; ink.fillStyle = '#fff'; ink.textBaseline = 'alphabetic'; let x = 0, pos = 0; const letters = [];
  chars.forEach((c, i) => {ink.fillText(c, x + pad, F * .8); if (c !== ' ') letters.push({at: (pos + w[i] / 2) / F, w: (w[i] + pad * 2) / F, uv: [x / atlas.width, 0, (w[i] + pad * 2) / atlas.width, 1], y: 0, r: 0, a: 1, px: 0, py: 0, vx: 0, vy: 0, s: random() * 9}); x += w[i] + pad * 2; pos += w[i] * .975;});
  return written[text] = {letters, wide: pos / F, high: .92, tex: texture(atlas)};
}

/* ---- Drawing ---- */
let W = 1, H = 1, dpr = 1, frame = 0, last = 0, time = 0, travel = 0, on = true, slow = 0, count = 0, still = false, dirty = true;
const cap = small ? 1.6 : 1.75; let scale = opt.fixed || 1;
const view = {a: null, b: null, t: 0, kind: 'fly', push: 0}, look = {x: 0, y: 0, tx: 0, ty: 0, px: .5, py: .5, on: false}, fx = {bleach: 0, dark: {}, murk: 0, split: 0, beam2: {x: .75, y: .5, r: 1, i: 1}, beam: {x: .5, y: .5, r: .2, i: 1}, gain: 1, words: 1, haze: 0}, school = [];
function fit() {const r = canvas.getBoundingClientRect(); dpr = min(devicePixelRatio || 1, cap) * scale; W = canvas.width = max(2, Math.round(r.width * dpr)); H = canvas.height = max(2, Math.round(r.height * dpr)); wake();}
function frameFor(s) {
  const va = W / H, z = s.zoom || 1.06, x = va > 1.5 ? 2 / 1.5 * z : 2 / va * z, y = x * va;
  const room = max(0, .75 - 1 / x), roomY = max(0, .5 - 1 / y), f = va < 1 ? (s.tall ?? s.focus ?? .5) : (s.focus ?? .5);
  return {view: [x, y], shift: [clamp(-(f - .5) * 1.5, -room, room), clamp((((va < 1 ? s.tallY : 0) || s.focusY || .5) - .5), -roomY, roomY)]};
}
const base = (g, s, cz, k = 1) => {const f = frameFor(s); gl.uniform2fv(g.u.uView, f.view); gl.uniform2fv(g.u.uShift, f.shift); gl.uniform1f(g.u.uPivot, s.pivot || 3); gl.uniform3f(g.u.uCam, look.x * .22 * k, look.y * .13 * k, cz);};
function scene(n, cz, fade, clip) {
  const q = store[n], s = scenes[n]; if (!q) return false;
  const u = photo.u; gl.useProgram(photo.p); base(photo, s, cz);
  gl.uniform1i(u.uPhoto, 0); gl.uniform1i(u.uDepth, 1); gl.uniform1i(u.uMatte, 2); gl.uniform1f(u.uOcc, 0); gl.uniform2f(u.uCell, (1 + 2 * M) / COLS, (1 + 2 * M) / ROWS); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uLight, s.light ?? .5); gl.uniform1f(u.uBleach, n === fx.bleachOn ? fx.bleach : 0);
  gl.uniform1f(u.uDark, fx.dark[n] || 0); gl.uniform1f(u.uMurk, fx.murk || 0); gl.uniform1f(u.uSplit, fx.split || 0); gl.uniform4f(u.uBeam2, fx.beam2.x, 1 - fx.beam2.y, fx.beam2.r, fx.beam2.i); gl.uniform1f(u.uClip, clip ?? -2); gl.uniform1f(u.uHaze, (s.haze || 0) + fx.haze); gl.uniform3fv(u.uFog, s.fog || [.03, .33, .47]);
  gl.uniform4f(u.uBeam, fx.beam.x, 1 - fx.beam.y, fx.beam.r, fx.beam.i); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uGain, fx.gain);
  gl.bindVertexArray(sheet.vao); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q.depth); gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, q.back); gl.uniform1f(u.uBack, 1); gl.drawElements(gl.TRIANGLES, sheet.n, gl.UNSIGNED_INT, 0);
  gl.bindTexture(gl.TEXTURE_2D, q.photo); gl.uniform1f(u.uBack, 0); gl.drawElements(gl.TRIANGLES, sheet.n, gl.UNSIGNED_INT, 0);
  if (s.giant) {gl.clear(gl.DEPTH_BUFFER_BIT); drawGiant(s, cz, fade); gl.clear(gl.DEPTH_BUFFER_BIT);}
  if (s.words && fx.words && s.words.some(w => (w.show ?? 1) > .01)) {
    gl.disable(gl.DEPTH_TEST); words(s, cz, clip); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(photo.p); gl.bindVertexArray(sheet.vao); gl.bindTexture(gl.TEXTURE_2D, q.photo); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, q.matte); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uMatte, 2); gl.uniform1f(u.uOcc, s.words[0].d ?? .2); gl.uniform1f(u.uCut, s.giant?.cut || 0); gl.uniform1f(u.uShade, shade(s.giant)); gl.drawElements(gl.TRIANGLES, sheet.n, gl.UNSIGNED_INT, 0); gl.uniform1f(u.uOcc, 0);
  }
  return true;
}
function words(s, cz, clip) {
  const u = glyph.u, f = frameFor(s), narrow = W / H < 1; gl.useProgram(glyph.p); base(glyph, s, cz); gl.bindVertexArray(quad.vao); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uClip, clip ?? -2); gl.uniform2f(u.uRes, W, H); gl.uniform1i(u.uText, 0);
  for (const w of s.words) {
    const o = narrow && w.tall ? {...w, ...w.tall} : w, m = write(w.t), z = 1 / (.14 + .5 * (o.d ?? .2));
    // Sizes are shares of the screen, so the words always fit.
    const size = min(o.size * 2 / f.view[1], (o.fit || .92) * 2 / f.view[0] / m.wide), cx = (o.x * 2 - 1) / f.view[0] - f.shift[0], cy = (1 - o.y * 2) / f.view[1] - f.shift[1], left = cx - m.wide * size * (o.align ?? .5);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex); gl.uniform1f(u.uZ, z); w.box = {left, size, cy, f};
    for (const l of m.letters) {
      const a = clamp((w.show ?? 1) * l.a); if (a < .01) continue; const bob = still ? 0 : sin(time * .9 + l.s) * .012;
      gl.uniform4f(u.uBox, left + (l.at + l.px) * size, cy + (l.y + l.py + bob) * size, l.w * size, .92 * size); gl.uniform4fv(u.uUv, l.uv); gl.uniform1f(u.uTurn, l.r + l.px * .5 + bob); gl.uniform4f(u.uInk, ...(w.ink || [1, .94, .76]), a);
      gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_INT, 0);
    }
  }
}
// Letters drift away from the pointer and spring back.
function nudge(dt) {
  for (const s of [scenes[view.a], scenes[view.b]]) if (s?.words) for (const w of s.words) {
    if (!w.box) continue; const {left, size, cy, f} = w.box, mx = (look.px * 2 - 1) / f.view[0] - f.shift[0], my = (1 - look.py * 2) / f.view[1] - f.shift[1];
    for (const l of written[w.t].letters) {
      const dx = (left + (l.at + l.px) * size - mx) / size, dy = (cy + l.py * size - my) / size, r = Math.hypot(dx, dy), k = look.on && r < .8 ? (1 - r / .8) * 9 : 0;
      l.vx += (dx / (r + .05) * k - l.px * 26 - l.vx * 3.6) * dt; l.vy += (dy / (r + .05) * k - l.py * 26 - l.vy * 3.6) * dt; l.px += l.vx * dt; l.py += l.vy * dt;
    }
  }
}
function swim(dt) {
  for (let i = school.length; i--;) {
    const f = school[i]; f.age += dt; const dx = f.x - (look.px * 2 - 1) * .75, dy = f.y - (1 - look.py * 2) * .5, r = Math.hypot(dx, dy);
    if (look.on && r < .3) {f.vy += dy / r * dt * 1.6; f.go = min(2.6, f.go + dt * 5);} f.go += (1 - f.go) * dt * .7; f.vy *= 1 - dt * 1.3;
    f.x += f.dir * f.speed * f.go * dt; f.y += (f.vy + sin(time * .7 + f.s) * .018) * dt; f.beat += dt * (5 + 6 * f.go) * f.quick; if (f.age > 0 && f.x * f.dir > 1.5) school.splice(i, 1);
  }
}
function drawFish(s) {
  if (!school.length || !kinds[0]) return; const u = fish.u; gl.useProgram(fish.p); base(fish, s, 0, .6); gl.uniform1i(u.uPhoto, 0); gl.uniform3fv(u.uFog, s.fog || [.03, .33, .47]); gl.uniform1f(u.uGain, 1); gl.bindVertexArray(body.vao); gl.activeTexture(gl.TEXTURE0); gl.disable(gl.DEPTH_TEST);
  for (const f of school.sort((a, b) => b.z - a.z)) {const k = kinds[f.kind]; if (!k) continue; gl.bindTexture(gl.TEXTURE_2D, k.tex); gl.uniform4f(u.uAt, f.x, f.y, f.z, 0); gl.uniform2f(u.uSize, f.size, f.size * k.k); gl.uniform1f(u.uTime, f.beat); gl.uniform1f(u.uDir, -f.dir); gl.uniform1f(u.uTilt, clamp(f.vy * 1.2, -.5, .5) * f.dir); gl.uniform1f(u.uAlpha, 1); gl.drawElements(gl.TRIANGLES, body.n, gl.UNSIGNED_INT, 0);}
  gl.enable(gl.DEPTH_TEST);
}
function specks(s, amount, bubbles) {
  const u = dust.u; gl.useProgram(dust.p); gl.uniform2fv(u.uView, frameFor(s).view); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uTravel, travel); gl.uniform1f(u.uBub, bubbles ? 1 : 0); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uAlpha, amount); gl.uniform1f(u.uAsp, W / H); gl.uniform1f(u.uDark, fx.dark[view.t > .5 && view.b ? view.b : view.a] || 0); gl.uniform4f(u.uBeam, fx.beam.x, 1 - fx.beam.y, fx.beam.r, fx.beam.i);
  gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(flecks.vao); gl.drawArrays(gl.POINTS, 0, bubbles ? flecks.n * .35 : flecks.n); gl.enable(gl.DEPTH_TEST);
}
gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.clearColor(.028, .122, .188, 1);
function draw() {
  gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const {a, b, t, kind, push} = view; if (!a) return; const s = scenes[a], n = scenes[b];
  if (!b || t <= .0005 || !store[b]) {scene(a, push, -1);}
  else if (kind === 'dip') { // down through the surface
    scene(a, push + ease(clamp(t * 1.5)) * .55, -1); gl.clear(gl.DEPTH_BUFFER_BIT); const e = clamp((t - .04) / .8); scene(b, -.5 * (1 - ease(clamp(t))), -1, -.04 + 1.12 * e * e * (3 - 2 * e));
  } else { // past the near things, into the next photo
    const e = ease(clamp(t * 1.02)); scene(b, -.6 * (1 - ease(clamp((t - .1) / .9))), -1); gl.clear(gl.DEPTH_BUFFER_BIT); if (t < .985) scene(a, push + e * 1.75, -.2 + 1.45 * clamp((t - .06) / .86));
  }
  const l = t > .5 && n ? n : s; drawFish(l);
  const under = (s.air ? 0 : 1 - t) + (n && !n.air ? t : 0); if (under > .02) specks(l, under * .9); if (kind === 'dip' && t > .1 && t < 1) specks(n, sin(PI * clamp((t - .1) / .9)), true);
}
let hook = () => {};
function tick(now) {
  frame = 0; if (!on) return; const raw = now - last, dt = min(.05, raw / 1000); last = now; if (!still) time += dt;
  look.x += (look.tx - look.x) * min(1, dt * 3.2); look.y += (look.ty - look.y) * min(1, dt * 3.2); hook(dt, time); if (!still) {nudge(dt); swim(dt); cruise(dt);} travel = view.trip || 0; draw(); dirty = false;
  if (raw < 300) {slow += raw; if (++count === 50) {const ms = slow / 50; if (!opt.fixed && ms > 30 && scale > .5) {scale = max(.5, scale * .8); fit();} slow = count = 0;}}
  if (!still || abs(look.tx - look.x) > .001) frame = requestAnimationFrame(tick);
}
function wake() {if (on && !frame) {last = performance.now(); frame = requestAnimationFrame(tick);}}
new ResizeObserver(fit).observe(canvas);
canvas.addEventListener('webglcontextlost', e => {e.preventDefault(); on = false; opt.lost?.();});
return {view, look, fx, load, whaleAt, whales, trick(g) {if (!g.trick) g.trick = 1;}, loadFish, wake, write, scenes, onframe: f => hook = f, letters: t => write(t).letters, loaded: n => !!store[n],
  pause(v) {still = v; if (v) {school.length = 0; look.tx = look.ty = 0;} wake();}, run(v) {if (on === v) return; on = v; v ? wake() : cancelAnimationFrame(frame); if (!v) frame = 0;}, get size() {return [W, H];},
  school(n, dir = 1, y = 0) {if (still) return; loadFish(); for (let i = 0; i < n; i++) {const z = 1.5 + random() * random() * 3.2; school.push({x: -dir * (1.0 + random() * .9) , y: y + (random() - .5) * .62, z, dir, speed: .16 + random() * .12, go: 1.3, vy: 0, size: .30 + random() * .16, kind: Math.floor(random() * 3), beat: random() * 9, quick: .8 + random() * .5, s: random() * 9, age: 0});} wake();}};
};
