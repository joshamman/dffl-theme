/**
 * The water on every page: article pictures that move, and the reef at the foot of the page.
 * Both draw only while they are on screen. Without 3D the pictures simply stay still.
 */
(() => {
  'use strict';
  const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), gentle=root.dataset.motion==='gentle', pace=gentle?.5:1;
  const {sin,cos,PI,min,max,abs,hypot,floor,round,exp}=Math, TAU=PI*2;
  const clamp=(v,a=0,b=1)=>min(b,max(a,v)), step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const shared=window.dffl=window.dffl||{};
  const moving=()=>!reduce.matches && root.dataset.paused!=='true' && root.dataset.motion!=='off';
  const jobs=new Set(); let frame=0, prev=0, now=0;
  function tick(t) {
    frame=0; const dt=min(.05,(t-prev)/1000); prev=t; now+=dt;
    for (const j of jobs) if (j.seen) j.draw(dt);
    run();
  }
  function run() {if (!frame && !document.hidden && moving() && [...jobs].some(j=>j.seen)) frame=requestAnimationFrame(tick);}
  function wake() {prev=performance.now();run();}
  const watch=new IntersectionObserver(list=>{for (const e of list) {const j=e.target.job;j.seen=e.isIntersecting;if (j.seen) j.show?.();} wake();},{rootMargin:'60px'});
  const add=(el,j)=>{el.job=j;jobs.add(j);watch.observe(el);};
  addEventListener('dffl:motion',wake); document.addEventListener('visibilitychange',wake); reduce.addEventListener('change',wake);
  const mouse={x:-1e4,y:-1e4,at:-1e5}; const point=e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.at=performance.now();};
  addEventListener('pointermove',point,{passive:true}); addEventListener('pointerdown',point,{passive:true});
  const fresh=ms=>performance.now()-mouse.at<ms;

  /* ==== Reef ==== */
  const INK={abyss:'#071F30',navy:'#04263a',mid:'#10384B',ocean:'#087EAA',teal:'#086B78',sea:'#4FC6A0',mint:'#82D9A4',cream:'#FFF0C2',orange:'#E85D18',sun:'#FF8C49'};
  const seeded=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
  // One branching coral, grown once: a list of limbs [parent, angle, length, thickness].
  function grow(seed,wide=1,levels=4) {
    const r=seeded(seed), limbs=[];
    (function limb(parent,angle,len,thick,n) {
      limbs.push([parent,angle,len,thick]); const me=limbs.length-1; if (n<=0) return;
      const k=n===levels?3:2; for (let i=0;i<k;i++) {const spread=(i-(k-1)/2)*(k===3?.80:.86)*wide+(r()-.5)*.34;limb(me,spread,(n===levels?1.05:len)*(.74+r()*.18),thick*.84,n-1);}
    })(-1,0,.62,.42,levels);
    return limbs;
  }
  function coral(k,limbs,x,y,s,color,bend,edge) {
    const at=[]; k.lineCap='round'; k.lineJoin='round';
    for (const pass of edge?[edge,color]:[color]) {
      k.strokeStyle=pass;
      limbs.forEach(([parent,a,len,thick],i)=>{
        const q=parent<0?{x,y,a:-PI/2,d:0}:at[parent], ang=q.a+a+bend(q.d+1)*.10*(q.d+1), l=len*s*.40, X=q.x+cos(ang)*l, Y=q.y+sin(ang)*l;
        at[i]={x:X,y:Y,a:ang,d:q.d+1}; k.lineWidth=thick*s*.36+(pass===edge&&edge?s*.045:0); k.beginPath(); k.moveTo(q.x,q.y); k.lineTo(X,Y); k.stroke();
      });
    }
  }
  function tube(k,x,y,w,h,lean,color=INK.orange) {
    const X=x+lean; k.lineWidth=max(1.5,w*.09); k.strokeStyle=INK.cream; k.fillStyle=color;
    k.beginPath(); k.moveTo(x-w*.36,y); k.quadraticCurveTo(x-w*.42+lean*.3,y-h*.5,X-w*.5,y-h); k.lineTo(X+w*.5,y-h); k.quadraticCurveTo(x+w*.42+lean*.3,y-h*.5,x+w*.36,y); k.fill();
    k.fillStyle='rgba(4,38,58,.28)'; k.beginPath(); k.moveTo(x+w*.05,y); k.quadraticCurveTo(x+w*.15+lean*.3,y-h*.5,X+w*.2,y-h); k.lineTo(X+w*.5,y-h); k.quadraticCurveTo(x+w*.42+lean*.3,y-h*.5,x+w*.36,y); k.fill();
    k.fillStyle=INK.navy; k.beginPath(); k.ellipse(X,y-h,w*.5,w*.19,lean*.004,0,TAU); k.fill(); k.stroke();
  }
  function fan(k,x,y,s,color,bend) {
    k.strokeStyle=color; k.lineCap='round';
    for (let i=-6;i<=6;i++) {
      const a=i*.15, tip=bend(2)*.16; k.lineWidth=max(1.2,s*.032*(1.25-abs(i)*.09)); k.beginPath(); k.moveTo(x,y); const L=s*(1-abs(i)*.045);
      k.quadraticCurveTo(x+sin(a*.5)*L*.6,y-cos(a*.4)*L*.55,x+sin(a+tip)*L,y-cos(a+tip)*L); k.stroke();
    }
    k.lineWidth=max(1,s*.018); for (let j=3;j<=9;j++) {const L=s*j/10; k.beginPath(); for (let i=-6;i<=6;i+=.5) {const a=i*.15*(.62+.38*j/9)+bend(2)*.16*j/9, R=L*(1-abs(i)*.045)+(i*2%2?s*.02:0);k[i===-6?'moveTo':'lineTo'](x+sin(a)*R,y-cos(a)*R);} k.stroke();}
  }
  function brain(k,x,y,r) {
    k.fillStyle=INK.sun; k.beginPath(); k.ellipse(x,y,r,r*.72,0,PI,TAU); k.fill();
    k.save(); k.clip(); k.strokeStyle=INK.orange; k.lineWidth=r*.075; k.lineCap='round';
    for (let j=0;j<7;j++) {k.beginPath(); for (let i=0;i<=26;i++) {const u=i/26*2-1, X=x+u*r, Y=y-r*(.10*j+.03)+sin(i*1.25+j*2.1)*r*.045-(1-u*u)*r*.05;k[i?'lineTo':'moveTo'](X,Y);} k.stroke();}
    k.restore(); k.strokeStyle=INK.cream; k.lineWidth=r*.05; k.beginPath(); k.ellipse(x,y,r,r*.72,0,PI*1.02,PI*1.98); k.stroke();
  }
  // Christmas tree worms: two spiral crowns that snap shut when something comes near.
  function worm(k,x,y,s,open,color) {
    if (open<.04) {k.fillStyle=INK.navy;k.beginPath();k.arc(x,y,s*.10,0,TAU);k.fill();return;}
    k.lineCap='round';
    for (const d of [-1,1]) for (let i=0;i<5;i++) {const h=(i+.6)/5*s*open, w=s*.34*(1-i/5.4)*open, X=x+d*s*.24;k.strokeStyle=i%2?INK.cream:color;k.lineWidth=s*.115;k.beginPath();k.moveTo(X-w*.6,y-h+w*.22);k.quadraticCurveTo(X,y-h-w*.12,X+w*.6,y-h+w*.10);k.stroke();}
  }
  // Garden eels stand in the sand facing the current, and sink when you come close.
  function eel(k,x,y,s,up,sway,left) {
    if (up<.05) {k.fillStyle=INK.abyss;k.beginPath();k.ellipse(x,y,s*.06,s*.022,0,0,TAU);k.fill();return;}
    const h=s*up, d=left?-1:1, path=()=>{k.beginPath();k.moveTo(x,y+2);k.bezierCurveTo(x-d*s*.08+sway*.3,y-h*.4,x+d*s*.10+sway,y-h*.75,x+sway,y-h);k.quadraticCurveTo(x+sway+d*s*.03,y-h-s*.10,x+sway+d*s*.17,y-h-s*.055);};
    k.lineCap='round'; k.strokeStyle=INK.navy; k.lineWidth=s*.088; path(); k.stroke(); k.strokeStyle='#d9b27c'; k.lineWidth=s*.056; path(); k.stroke();
    k.save(); k.setLineDash([.1,s*.06]); k.lineWidth=s*.022; k.strokeStyle='#5b3417'; path(); k.stroke(); k.restore();
    k.fillStyle=INK.navy; k.beginPath(); k.arc(x+sway+d*s*.115,y-h-s*.075,s*.018,0,TAU); k.fill();
  }
  const FISH=new Path2D('M-21 0Q-10-11 4-6L8-9 7-5 14-1Q18-2 22-6L20 0 22 6 14 1Q6 7-1 6L-6 9-5 5Q-16 5-21 0Z');
  shared.kit={INK,grow,coral,tube,fan,brain,worm,eel,seeded,FISH};

  for (const el of document.querySelectorAll('.reef')) {
    const canvas=el.querySelector('canvas'), k=canvas.getContext('2d'); if (!k) continue;
    let w=0,h=0,u=1,ratio=1,phone=false; const reefs=Array.from({length:7},(_,i)=>grow(11+i*37,.86+i%3*.12,3));
    const eels=Array.from({length:9},(_,i)=>({f:i*.028+[0,.012,-.006][i%3],d:[0,3.5,1.2][i%3],up:1,s:20+i*5%9})), worms=Array.from({length:5},(_,i)=>({x:[-.62,-.30,.03,.36,.66][i],y:[.40,.62,.68,.61,.38][i],open:1,wait:0,c:[INK.mint,INK.orange,INK.sea,INK.mint,INK.orange][i]}));
    const school=Array.from({length:12},(_,i)=>({x:(i%4)*30+(i*7%5)*4,y:floor(i/4)*17-17+(i*13%7),s:.42+(i*5%4)*.07,dx:0,dy:0,vx:0,vy:0})), drops=Array.from({length:18},(_,i)=>({x:(i*.6180339)%1,y:(i*.37)%1,r:1.2+i%4,v:9+i%5*3}));
    const size=()=>{w=el.clientWidth;h=el.clientHeight;ratio=min(devicePixelRatio||1,w>1500?1.5:2);canvas.width=round(w*ratio);canvas.height=round(h*ratio);u=h/100;phone=w<700;paint(0);};
    // The sea floor: a soft ridge line. y in percent of the height.
    const floorAt=(x,k1)=>{const t=x/(h*2.6);return k1===2?86+4*sin(t*2.1+.6)+2.2*sin(t*5.3+1):k1===1?72+7*sin(t*1.7+2.1)+3*sin(t*4.1):58+8*sin(t*1.25+4)+4*sin(t*3.3+1.3);};
    function ridge(n,color) {k.fillStyle=color;k.beginPath();k.moveTo(0,h+2);for (let x=0;x<=w+12;x+=12) k.lineTo(x,floorAt(x,n)*u);k.lineTo(w,h+2);k.fill();}
    function paint(dt) {
      const box=canvas.getBoundingClientRect(), live=fresh(4000), mx=mouse.x-box.left, my=mouse.y-box.top, t=now*pace;
      k.setTransform(ratio,0,0,ratio,0,0); k.fillStyle=INK.ocean; k.fillRect(0,0,w,h);
      k.fillStyle=INK.teal; const sun=w*.72; for (let i=0;i<9;i++) {const a=-1.25+i*.31+.03*sin(t*.23+i), b=a+.155; k.beginPath();k.moveTo(sun,-h*.55);k.lineTo(sun+Math.tan(a)*h*1.7,h*1.15);k.lineTo(sun+Math.tan(b)*h*1.7,h*1.15);k.fill();}
      k.save(); k.globalAlpha=.42; k.fillStyle=INK.sea; for (const i of [1,3,5,7]) {const a=-1.25+(i+.5)*.31+.05*sin(t*.31+i*2), b=a+.075; k.beginPath();k.moveTo(sun,-h*.55);k.lineTo(sun+Math.tan(a)*h*1.7,h*1.15);k.lineTo(sun+Math.tan(b)*h*1.7,h*1.15);k.fill();} k.restore();
      const push=(x,y,r=u*30)=>{if (!live) return 0;const d=hypot(x-mx,y-my);return d<r?(x<mx?-1:1)*(1-d/r)*1.6:0;};
      const swing=(x,y,q)=>{const e=push(x,y);return n=>.55*sin(t*.9+x*.006+n*.5+q)+e*n*.5;};
      const plant=(f,n,fn)=>{const x=f*w,y=floorAt(x,n)*u;fn(x,y+u*2);};
      ridge(0,INK.teal);
      for (const [f,i,s] of phone?[[.12,0,30],[.72,2,34]]:[[.07,0,30],[.19,3,24],[.37,1,32],[.58,2,26],[.82,4,34],[.95,5,26]]) plant(f,0,(x,y)=>coral(k,reefs[i],x,y,s*u,'#0a5a68',swing(x,y-s*u*.6,i)));
      // Shoal between the ridges.
      const lead=w*1.15-((t*26+w*.4)%(w*1.5)); k.fillStyle=INK.mint;
      for (const [i,f] of school.entries()) {
        const x=lead+f.x*u*.32, y=h*.30+f.y*u*.24+sin(t*1.4+i)*u*.8, ax=x+f.dx-mx, ay=y+f.dy-my, d=max(1,hypot(ax,ay)), F=live?max(0,u*24-d)*14:0;
        f.vx+=(ax/d*F-f.dx*14-f.vx*6)*dt; f.vy+=(ay/d*F-f.dy*14-f.vy*6)*dt; f.dx+=f.vx*dt; f.dy+=f.vy*dt;
        k.save(); k.translate(x+f.dx,y+f.dy); k.rotate(clamp(f.vy*.003,-.5,.5)+sin(t*2+i)*.05); const s=f.s*u*.24; k.scale(s*(1+cos(t*6+i)*.06),s); k.fill(FISH); k.restore();
      }
      ridge(1,INK.mid);
      for (const [f,i,s] of phone?[[.30,6,34]]:[[.13,6,34],[.50,1,30],[.90,2,36]]) plant(f,1,(x,y)=>coral(k,reefs[i],x,y,s*u,INK.navy,swing(x,y-s*u*.6,i+3)));
      plant(phone?.88:.655,1,(x,y)=>fan(k,x,y,u*36,INK.sea,swing(x,y-u*20,1)));
      plant(phone?.55:.30,1,(x,y)=>coral(k,reefs[3],x,y,u*30,INK.orange,swing(x,y-u*15,8)));
      ridge(2,INK.abyss);
      // Eels in the sand patch.
      const e0=phone?.36:.40; k.save(); k.fillStyle='#1b4d5e'; const ex=(e0+.12*(phone?1.7:1))*w; k.beginPath(); k.ellipse(ex,floorAt(ex,2)*u+u*5,w*(phone?.27:.155),u*4,0,0,TAU); k.fill(); k.restore();
      for (const [i,e] of eels.entries()) {if (phone&&i>6) break; const x=(e0+e.f*(phone?2:1))*w, y=floorAt(ex,2)*u+u*(3.6+e.d*.8), near=live&&hypot(x-mx,(y-u*12-my)*.8)<u*26; e.up+=((near?0:1)-e.up)*min(1,dt*(near?11:.9)); eel(k,x,y,e.s*u,e.up,u*1.7*sin(t*1.2-x*.01+i*.4),x>mx&&live);}
      // Sponges, brain coral with worms.
      const s0=phone?.17:.785; for (const [d,W,H,l] of [[-.034,7,21,-2.4],[.036,6,16,2.6],[0,8.5,29,.4]]) {const x=(s0+d*(phone?2.8:1))*w,y=floorAt(x,2)*u+u*4;tube(k,x,y,W*u,H*u,(l+push(x,y-H*u)*2.2+.8*sin(t*.8+d*30))*u);}
      const bx=(phone?.80:.215)*w, by=floorAt(bx,2)*u+u*4, br=u*(phone?17:20); brain(k,bx,by,br);
      for (const q of worms) {const x=bx+q.x*br, y=by-br*q.y*1.02, near=live&&hypot(x-mx,y-my)<u*17; if (near) q.wait=1.5+q.x; else q.wait-=dt; const go=q.wait>0?0:1; q.open+=(go-q.open)*min(1,dt*(go?1.5:24)); worm(k,x,y,u*9.5,q.open*(.96+.04*sin(t*2+q.x*9)),q.c);}
      k.strokeStyle='#d9fff0'; k.fillStyle='#d9fff0'; k.lineWidth=1.2;
      for (const b of drops) {b.y-=b.v*dt/max(1,h);if (b.y<.02) {b.y=.92;b.x=(b.x+.381966)%1;} k.globalAlpha=.5*step(.02,.18,b.y); k.beginPath();k.arc(b.x*w+sin(t+b.r*9)*u,b.y*h,b.r*u*.16+.6,0,TAU);k.stroke();}
      k.globalAlpha=1;
    }
    const start=()=>{size();el.classList.add('is-live');};
    add(el,{draw:paint,show() {if (!w) start();}}); new ResizeObserver(()=>{if (w) size();}).observe(el);
    shared.reefShot=(W,H,time)=>{canvas.style.cssText=`width:${W}px;height:${H}px`;w=W;h=H;u=h/100;phone=false;ratio=1;canvas.width=W;canvas.height=H;now=time;paint(0);return canvas;};
  }

  /* ==== Living pictures ==== */
  // limbs: hinge x,y, tip x,y, half width, reach, speed, phase. All in shares of the picture's height.
  // rays: where the beams start. eye: x, y, radius. lamps: x, y, resting angle. swell: from which height down.
  const CAST=[
    [/looking-up-in-dominica|in-dominica-look-up/,{wet:1,rays:[1.52,.02],limbs:[[.52,.45,.95,.87,.17,.05,1.5,0],[.34,.40,.13,.66,.115,.040,1.5,.4],[1.24,.64,1.40,.82,.12,.03,1.5,1.4],[.45,.34,.24,.16,.14,.012,.7,1],[1.36,.32,1.18,.35,.05,.012,3,0],[.62,.95,.68,.80,.08,.008,.9,1],[.10,1,.10,.76,.12,.012,.8,2]]}],
    [/bayahibe-(atlantic|shipwreck)/,{wet:1,rays:[1.48,.0],eye:[.352,.527,.062],limbs:[[1.05,.55,1.36,.56,.27,.040,2.6,0],[.52,.60,.62,.82,.10,.022,3.3,1],[.66,.62,.72,.70,.09,.014,4.2,0],[.80,.42,.84,.24,.40,.008,2.1,0],[1.13,1,1.16,.72,.17,.014,.9,1],[1.40,1,1.42,.70,.16,.016,.8,2]]}],
    [/roatan-(luna|fish)/,{wet:.4,rays:[1.5,0],swell:.58,limbs:[[1.05,.62,1.22,.86,.20,.028,1.5,0],[.62,.42,.50,.58,.09,.022,1.9,1],[.50,.28,.26,.29,.10,.010,1.3,.5],[1.12,.86,1.30,.60,.22,.014,2.4,2]]}],
    [/gopro-(dual-hydra|now-has)/,{wet:.5,rays:[.39,.62],lamps:[[.536,.258,-2.2],[.953,.258,-.9]]}],
    [/divelight|high-lumen/,{wet:1.5,limbs:[[.62,.52,.36,.33,.10,.020,1.8,0],[.60,.60,.34,.80,.10,.020,1.8,PI]]}],
    [/lighting/,{wet:.7,rays:[.95,.30],limbs:[[1.12,.05,1.30,.10,.16,.010,2.6,0]]}],
    [/drysuit-2|high-end-d/,{heat:1,rays:[.77,.37]}],
    [/drysuit-under1|comprehensive-review/,{heat:1,rays:[.79,.80]}]
  ];
  const V=`#version 300 es
in vec2 a;out vec2 q;uniform vec4 crop;void main(){q=crop.xy+vec2(a.x,1.-a.y)*crop.zw;gl_Position=vec4(a*2.-1.,0.,1.);}`;
  const F=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D m,n;uniform float asp,t,wet,heat,swell,mood;uniform vec2 rays;uniform vec4 la[8],lb[8],rip[5];uniform vec3 eye;uniform vec2 look;uniform vec4 lamp[2];
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec3 tx(vec2 p){return texture(m,clamp(vec2(p.x/asp,p.y),.002,.998)).rgb;}
// n is the water alone, painted on behind the animals. Its alpha says where water really shows.
vec4 wa(vec2 p){return texture(n,clamp(vec2(p.x/asp,p.y),.002,.998));}
void main(){
 vec2 p=vec2(q.x*asp,q.y);
 vec2 d=wet*.0024*vec2(sin(p.y*19.+t*1.3)+sin(p.y*11.-t*.9),cos(p.x*15.+t*1.1));
 d+=heat*vec2(.0022*sin(p.y*58.-t*5.)*ss(.35,1.,p.y),0.);
 if(swell>0.){float s=ss(swell,1.,p.y);d+=s*vec2(.026*sin(t*.9+p.y*7.),.013*sin(p.x*6.+t*1.35));}
 for(int i=0;i<8;i++){vec4 A=la[i],B=lb[i];if(B.x<=0.)break;vec2 H=A.xy,D=A.zw-A.xy;float L=length(D),s=dot(p-H,D)/(L*L);vec2 N=vec2(-D.y,D.x)/L;float b=abs(dot(p-H,N));
  float w=ss(0.,1.,s)*(1.-ss(1.02,1.3,s))*(1.-ss(B.x*.55,B.x,b));d+=N*w*B.y*mood*sin(t*B.z+B.w-s*1.3);}
 if(eye.z>0.){float r=length(p-eye.xy)/eye.z;d-=look*eye.z*.30*(1.-ss(.35,1.,r));}
 float shine=0.;
 for(int i=0;i<5;i++){vec4 R=rip[i];if(R.w<=0.)continue;vec2 e=p-R.xy;float r=length(e),a=R.z,g=exp(-pow((r-a*.42)*13.,2.))*exp(-a*2.1)*R.w;d+=e/max(r,.01)*g*.030;shine+=g;}
 vec3 c=tx(p+d);
 // Beams turn slowly around their source, behind everything else.
 if(rays.x>-9.){vec2 e=p-rays;float w=(.050*sin(t*.33)+.020*sin(t*.71+length(e)*2.))*(swell>0.?1.-ss(.25,.315,p.y):1.),k=cos(w),s=sin(w);vec2 z=rays+mat2(k,s,-s,k)*e+d;vec4 far=wa(z);c=mix(c,mix(far.rgb,tx(z),far.a),wa(p+d).a);}
 for(int i=0;i<2;i++){vec4 l=lamp[i];if(l.w<=0.)break;vec2 e=p-l.xy;float r=length(e),a=dot(e/max(r,.001),vec2(cos(l.z),sin(l.z))),f=max(fwidth(a),.002);float in1=ss(.972-f,.972+f,a)*ss(.085,.10,r);c=mix(c,vec3(1.,.94,.76),wa(p+d).a*in1*l.w*max(0.,.95-.75*r));}
 c+=shine*vec3(.16,.22,.20);
 o=vec4(c,1.);}`;
  let studio=null;
  function open() {
    if (studio!==null) return studio; studio=false;
    try {
      const c=document.createElement('canvas'), gl=c.getContext('webgl2',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true}); if (!gl) return false;
      const g=gl.createProgram(); for (const [t,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]) {const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(g,x);}
      gl.linkProgram(g); if (!gl.getProgramParameter(g,gl.LINK_STATUS)) {console.warn(gl.getProgramInfoLog(g),gl.getShaderInfoLog(gl.getAttachedShaders(g)[1]));return false;}
      gl.useProgram(g); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(g,'a'),2,gl.FLOAT,false,0,0);
      const u={}; for (let i=0;i<gl.getProgramParameter(g,gl.ACTIVE_UNIFORMS);i++) {const n=gl.getActiveUniform(g,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(g,n);} gl.uniform1i(u.n,1);
      c.addEventListener('webglcontextlost',()=>{studio=false;pictures.forEach(p=>p.stop());}); studio={c,gl,u};
    } catch {studio=false;}
    return studio;
  }
  /** Find the open water or sky in a picture, then carry its colors on behind whatever swims in front of it. */
  function water(bmp,heat) {
    const W=480,H=round(W*bmp.height/bmp.width),N=W*H, c=document.createElement('canvas'); c.width=W;c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(bmp,0,0,W,H);
    const im=g.getImageData(0,0,W,H), d=im.data, on=new Uint8Array(N), list=new Int32Array(N);
    for (let i=0;i<N;i++) {const r=d[i*4]/255,v=d[i*4+1]/255,b=d[i*4+2]/255;on[i]=heat?(r>.8&&v>.4&&v<.86&&b<.42?1:0):(v>r+.12&&v>.3&&v>b*.62&&b+v*.35>.38?1:0);}
    // Small enclosed patches belong to an animal or a tool, so only large areas count.
    for (let i=0;i<N;i++) if (on[i]===1) {let n=0,j=0;list[n++]=i;on[i]=2;while (j<n) {const q=list[j++],x=q%W;for (const z of [x?q-1:-1,x<W-1?q+1:-1,q-W,q+W]) if (z>=0&&z<N&&on[z]===1) {on[z]=2;list[n++]=z;}} if (n<N*.02) for (j=0;j<n;j++) on[list[j]]=0;}
    const soft=new Float32Array(N); for (let y=0;y<H;y++) for (let x=0;x<W;x++) {let q=0;for (let v=-2;v<3;v++) for (let z=-2;z<3;z++) q+=on[min(H-1,max(0,y+v))*W+min(W-1,max(0,x+z))]?1:0;soft[y*W+x]=max(0,(q/25-.72)/.28);}
    const fill=(a,w,h)=>{
      if (w<3||h<3) return a; const W2=w+1>>1,H2=h+1>>1,b=new Float32Array(W2*H2*4);
      for (let y=0;y<h;y++) for (let x=0;x<w;x++) {const i=(y*w+x)*4,j=((y>>1)*W2+(x>>1))*4,k=a[i+3];b[j]+=a[i]*k;b[j+1]+=a[i+1]*k;b[j+2]+=a[i+2]*k;b[j+3]+=k;}
      for (let i=0;i<b.length;i+=4) {const k=b[i+3];if (k) {b[i]/=k;b[i+1]/=k;b[i+2]/=k;b[i+3]=min(1,k);}} fill(b,W2,H2);
      for (let y=0;y<h;y++) for (let x=0;x<w;x++) {const i=(y*w+x)*4,k=a[i+3];if (k>=1) continue;const X=min(W2-1,max(0,(x-.5)/2)),Y=min(H2-1,max(0,(y-.5)/2)),x0=X|0,y0=Y|0,x1=min(W2-1,x0+1),y1=min(H2-1,y0+1),p=X-x0,q=Y-y0;for (let e=0;e<3;e++) {const v=(b[(y0*W2+x0)*4+e]*(1-p)+b[(y0*W2+x1)*4+e]*p)*(1-q)+(b[(y1*W2+x0)*4+e]*(1-p)+b[(y1*W2+x1)*4+e]*p)*q;a[i+e]=a[i+e]*k+v*(1-k);}a[i+3]=1;}
      return a;
    };
    const a=new Float32Array(N*4); for (let i=0;i<N;i++) {a[i*4]=d[i*4];a[i*4+1]=d[i*4+1];a[i*4+2]=d[i*4+2];a[i*4+3]=soft[i];} fill(a,W,H);
    const o=new Uint8Array(N*4); for (let i=0;i<N;i++) {o[i*4]=a[i*4];o[i*4+1]=a[i*4+1];o[i*4+2]=a[i*4+2];o[i*4+3]=soft[i]*255;} return [o,W,H];
  }
  const pictures=[]; let tired=0, spent=0, count=0;
  function picture(img) {
    const src=img.currentSrc||img.src, part=(CAST.find(([r])=>r.test(src))||[])[1], card=img.closest('.tide-card'), holder=img.parentElement;
    const canvas=document.createElement('canvas'); canvas.className='living'; canvas.setAttribute('aria-hidden','true');
    let k=null, tex=null, sea=null, ready=false, dead=false, w=0,h=0,crop=[0,0,1,1], asp=1.5, hover=0, rip=[], lastX=0, lastY=0, off=0, mood=1; const look=[0,0], aim=(part?.lamps||[]).map(l=>l[2]);
    const me={seen:false,stop() {dead=true;canvas.remove();jobs.delete(me);},
      async show() {
        if (tex||dead||!moving()) return; const s=open(); if (!s) {dead=true;return;} tex=1;
        try {
          if (!img.complete) await new Promise((a,b)=>{img.addEventListener('load',a,{once:true});img.addEventListener('error',b,{once:true});});
          asp=img.naturalWidth/img.naturalHeight; const W=min(1280,img.naturalWidth), bmp=await createImageBitmap(img,{resizeWidth:W,resizeHeight:round(W/asp),resizeQuality:'high'}); const gl=s.gl;
          tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bmp);
          gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); for (const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
          if (part?.rays) {const [o,sw,sh]=water(bmp,part.heat); sea=gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,sea); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,sw,sh,0,gl.RGBA,gl.UNSIGNED_BYTE,o); for (const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE); for (const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR); gl.activeTexture(gl.TEXTURE0);}
          k=canvas.getContext('2d',{alpha:false}); holder.classList.add('has-living'); img.after(canvas); fit(); ready=true; wake();
        } catch {me.stop();}
      },
      draw(dt) {
        if (!ready) return; const active=hover>.02||rip.length||part; if (!active) {if (canvas.style.opacity!=='0') canvas.style.opacity='0';return;}
        // Pictures that nobody points at get by with half the frames.
        off=!off; if (off && hover<.05 && !rip.length) return;
        if (tired>1 && hover<.05 && !rip.length) return;
        const {gl,u,c}=studio, t0=performance.now(), W=canvas.width,H=canvas.height; if (c.width<W) c.width=W; if (c.height<H) c.height=H;
        const over=(card||holder).matches(':hover'); hover+=((over?1:0)-hover)*min(1,dt*4); mood+=((over?1.55:1)-mood)*min(1,dt*2);
        const b=canvas.getBoundingClientRect(), x=(crop[0]+(mouse.x-b.left)/b.width*crop[2])*asp, y=crop[1]+(mouse.y-b.top)/b.height*crop[3], on=fresh(1500)&&mouse.x>b.left&&mouse.x<b.right&&mouse.y>b.top&&mouse.y<b.bottom;
        if (on && hypot(x-lastX,y-lastY)>.09) {rip.push([x,y,0,min(1,hypot(x-lastX,y-lastY)*4)]);if (rip.length>5) rip.shift();lastX=x;lastY=y;}
        rip.forEach(r=>{r[2]+=dt;}); rip=rip.filter(r=>r[2]<1.9);
        gl.viewport(0,c.height-H,W,H); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,sea); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex); gl.uniform4f(u.crop,...crop); gl.uniform1f(u.asp,asp); gl.uniform1f(u.t,now*pace); gl.uniform1f(u.mood,mood*(gentle?.5:1));
        gl.uniform1f(u.wet,part?(part.wet||0)*1.2:hover*.6); gl.uniform1f(u.heat,part?.heat||0); gl.uniform1f(u.swell,part?.swell||0); gl.uniform2f(u.rays,...(part?.rays||[-10,0]));
        const A=new Float32Array(32),B=new Float32Array(32),R=new Float32Array(20),L=new Float32Array(8); (part?.limbs||[]).forEach((l,i)=>{A.set(l.slice(0,4),i*4);B.set(l.slice(4),i*4);}); rip.forEach((r,i)=>R.set(r,i*4));
        const ex=part?.eye, a=ex?Math.atan2(y-ex[1],x-ex[0]):0, look1=fresh(5000)?[cos(a),sin(a)]:[cos(now*.5),.4*sin(now*.7)]; look[0]+=(look1[0]-look[0])*min(1,dt*5); look[1]+=(look1[1]-look[1])*min(1,dt*5);
        (part?.lamps||[]).forEach((l,i)=>{const rest=l[2]+.16*sin(now*.6*pace+i*2), to=on?Math.atan2(y-l[1],x-l[0]):rest; let z=to-aim[i]; z=Math.atan2(sin(z),cos(z)); aim[i]+=z*min(1,dt*5); L.set([l[0],l[1],aim[i],.30+.45*hover],i*4);});
        gl.uniform4fv(u.la,A); gl.uniform4fv(u.lb,B); gl.uniform4fv(u.rip,R); gl.uniform4fv(u.lamp,L); gl.uniform3f(u.eye,...(ex||[0,0,0])); gl.uniform2f(u.look,...look);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4); k.drawImage(c,0,0,W,H,0,0,W,H); if (canvas.style.opacity!=='1') canvas.style.opacity='1';
        spent+=performance.now()-t0; if (++count===150) {tired=spent/150>5?2:0;spent=count=0;}
      }};
    function fit() {
      w=img.offsetWidth; h=img.offsetHeight; if (!w||!h) return; const r=min(devicePixelRatio||1,1.6), cs=getComputedStyle(img); let bw=w,bh=h,x=img.offsetLeft,y=img.offsetTop;
      if (cs.objectFit==='cover') {const a=w/h; crop=a>asp?[0,(1-asp/a)/2,1,asp/a]:[(1-a/asp)/2,0,a/asp,1];}
      else {crop=[0,0,1,1]; if (w/h>asp) {bw=h*asp;x+=(w-bw)/2;} else {bh=w/asp;y+=(h-bh)/2;}}
      canvas.style.cssText=`left:${x}px;top:${y}px;width:${bw}px;height:${bh}px;opacity:0`; canvas.width=round(bw*r); canvas.height=round(bh*r);
    }
    pictures.push(me); add(holder,me); new ResizeObserver(()=>{if (ready) fit();}).observe(img);
  }
  if (root.dataset.motion!=='off' && 'createImageBitmap' in window && !navigator.connection?.saveData) {
    const start=()=>document.querySelectorAll('.tide-thumb img,.dffl-story-art img').forEach(picture);
    if (document.readyState==='complete') start(); else addEventListener('load',start,{once:true});
  }

  /* ==== Trip films ==== Silent, and only for a mouse that points at one. */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !navigator.connection?.saveData) document.querySelectorAll('.tide-trips a[data-clip]').forEach(a=>{
    let film=null; const stop=()=>{a.classList.remove('is-playing');film?.pause();};
    a.addEventListener('pointerenter',()=>{
      if (!moving()) return;
      if (!film) {film=document.createElement('video');Object.assign(film,{muted:true,loop:true,playsInline:true,preload:'auto',src:a.dataset.clip,tabIndex:-1});film.setAttribute('aria-hidden','true');film.addEventListener('playing',()=>{if (a.matches(':hover')) a.classList.add('is-playing');});a.querySelector('img').after(film);}
      film.play().catch(()=>{});
    });
    a.addEventListener('pointerleave',stop);
  });
})();
