/**
 * Steve the squirrelfish, on every page. One small canvas follows him around, so the page
 * itself is never repainted. He rests in margins and on pictures, never on text. On narrow
 * screens he peeks in from the edge until there is room. A drawn strip shows at once and
 * stays for computers without 3D. Built by theme-work/life/build.py.
 */
(() => {
  'use strict';
  const root = document.documentElement, box = document.querySelector('.steve');
  if (!box) return;
  const canvas = box.querySelector('canvas'), hit = box.querySelector('.steve-play'), bye = box.querySelector('.steve-bye'), note = document.querySelector('.steve-note');
  const calls = document.querySelectorAll('[data-steve-call]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), gentle = root.dataset.motion === 'gentle';
  const shared = window.dffl = window.dffl || {};
  const {sin,cos,PI,min,max,abs,hypot,floor,round} = Math, TAU = PI*2;
  const rand = (a,b) => a+Math.random()*(b-a), clamp = (v,a=0,b=1) => min(b,max(a,v));
  const step = (a,b,v) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const store = (area,key,value) => {try {return value===undefined ? area().getItem(key) : area().setItem(key,value);} catch {return null;}};
  const local = () => localStorage, session = () => sessionStorage;

  let vw=innerWidth, vh=innerHeight, W=100, side=300, ratio=1, clock=0, prev=0, frame=0, live=false, skip=false;
  let mode='out', painter=null, away=store(local,'dffl-steve')==='away';
  const p = {x:0,y:0,vx:0,vy:0,face:1,want:1,pitch:0,turn:0,beat:0,fin:0,effort:.5,size:1,alpha:1,gx:0,gy:0,peek:false,trick:'',t:0,busy:0};
  const mouse = {x:-999,y:-999,at:-1e5,type:'',free:false};

  /* ---- Finding room ---- */
  const TEXT = '.dffl-ad,.say,.fresh a,.read-out,.profile .wrap,.chart,.pile-part h2,.tide-tabs,.find,.banner-say,.dive-rows,.tide-found,.tide-worlds,h1,h2,h3,h4,h5,h6,p,li,dl,table,pre,blockquote,figcaption,summary,form,label,time,iframe,video,.eyebrow,.tide-meta,.tide-tail,.tide-row>a,.dffl-byline,.dffl-reading-tools,.tide-filters,.dive-strip,.colophon,.tide-credit,.wp-block-button,.trip-name,.torch-panel,.dffl-rail,.water-controls,.steve-keep,.about-link,.about-grip,.about-temp,.about-in,.about-log-say,.about-log-time,.about-parts,.dive-link,.reef-controls';
  let words=[], pictures=[], scanY=0, scanned=-9;
  function scan() {
    words=[]; pictures=[]; scanY=scrollY; scanned=clock;
    for (const el of document.querySelectorAll('#main :is('+TEXT+'),.tide-footer :is('+TEXT+')')) {
      const r=el.getBoundingClientRect();
      if (r.bottom<-60 || r.top>vh+60 || r.width<2 || r.height<2) continue;
      let right=r.right;
      if (/^(H\d|P)$/.test(el.tagName) && r.height<vh) {const q=document.createRange();q.selectNodeContents(el);const t=q.getBoundingClientRect();if (t.width) right=t.right;}
      words.push([r.left-10,r.top-6,right+10,r.bottom+6]);
    }
    for (const el of document.querySelectorAll('.tide-thumb,.dffl-story-art img,.dffl-prose img,.tide-trips a,.reef,.torch-view')) {
      const r=el.getBoundingClientRect();
      if (r.bottom>80 && r.top<vh-40 && r.width>60) pictures.push([r.left,r.top,r.right,r.bottom,el.classList.contains('reef')?2:1]);
    }
  }
  // Share of Steve's body that would cover text at x, y.
  function cover(x,y,k=1) {
    const hw=.5*W*k, hh=.27*W*k, off=scanY-scrollY; let area=0;
    for (const [l,t,r,b] of words) {
      const a=min(x+hw,r)-max(x-hw,l), c=min(y+hh,b+off)-max(y-hh,t+off);
      if (a>0 && c>0) area+=a*c;
    }
    return area/(4*hw*hh);
  }
  const top = () => (parseFloat(getComputedStyle(root).getPropertyValue('--dffl-header-height'))||0);
  function choose(calm) {
    scan(); if (clock<p.guest) return;
    const head=max(0,document.querySelector('.tide-header')?.getBoundingClientRect().bottom||0)+W*.36;
    let best=1e9, at=null;
    for (let y=head;y<vh-W*.32;y+=W*.3) for (let x=W*.58;x<vw-W*.5;x+=W*.3) {
      const c=cover(x,y); if (c>.001) continue;
      let cost=hypot(x-p.x,y-p.y)/vh*(calm?1.1:.45)+abs(y/vh-.55)*.5+rand(0,calm?.12:.75);
      for (const [l,t,r,b,k] of pictures) {
        const inX=x>l&&x<r, inY=y>t&&y<b, edge=min(abs(x-l),abs(x-r),abs(y-t),abs(y-b));
        if (k===2 && inX && inY) cost-=2.2; else if (inX && inY) cost+=edge>W*.5?.5:-.25; else if (edge<W*.8) cost-=.2;
      }
      if (cost<best) {best=cost;at=[x,y];}
    }
    p.peek=!at;
    if (at) [p.gx,p.gy]=at;
    else {p.gx=vw+W*.5-min(W*.36,max(14,vw*.062));p.gy=clamp(vh*.8,head,vh-W*.6);}
    p.busy=clock+rand(3.5,8);
  }

  /* ---- Moving ---- */
  const tricks=['loop','spin','hello','dash'];
  let last='';
  function play(name) {
    if (p.trick || mode!=='page') return;
    const options=tricks.filter(t=>t!==last); p.trick=last=name||options[floor(rand(0,options.length))]; p.t=0; bubbles(6);
    if (p.trick==='dash') {const s=p.x>vw/2?-1:1; p.home=[p.gx,p.gy]; p.vx=s*300; p.want=-s;}
    wake();
  }
  function bubbles(n) {
    if (gentle) return;
    for (let i=0;i<n;i++) {
      const b=document.createElement('i'), s=rand(5,15), d=rand(1.1,2.1); b.className='steve-bubble';
      b.style.cssText=`left:${p.x-p.face*W*.42+rand(-14,14)}px;top:${p.y+rand(-10,10)}px;width:${s}px;height:${s}px;--x:${rand(-26,26)}px;animation-duration:${d}s;animation-delay:${i*.06}s`;
      document.body.append(b); b.addEventListener('animationend',()=>b.remove()); setTimeout(()=>b.remove(),3000);
    }
  }
  function swim(dt) {
    let gx=p.gx, gy=p.gy, cap=240, look=0;
    const quiet=performance.now()-mouse.at, seen=quiet<4500 && mouse.type==='mouse';
    if (mode==='leaving') {gx=p.gx;gy=p.gy;cap=900;}
    else if (mode==='homing') {const g=shared.cover?.spot(); if (!g) {mode='page';choose();} else {[gx,gy]=g;cap=700;}}
    else if (p.trick==='dash') {
      const s=p.vx<0?-1:1; cap=950;
      if (p.t<.9) {gx=p.x+s*400;gy=p.y+sin(p.t*7)*60;if (p.x<-W||p.x>vw+W) {p.x=s>0?-W:vw+W;p.t=.9;}} else {[gx,gy]=p.home;if (hypot(gx-p.x,gy-p.y)<40||p.t>4) p.trick='';}
    } else {
      if (clock>p.busy) choose(true);
      const lure=shared.lure;
      if (lure && !p.trick) {
        // A light! He races to the edge of the beam and circles in it.
        const s=p.x<lure.x?-1:1, a=clock*1.3, d=min(lure.r*.75,W*1.1), x=clamp(lure.x+s*d+cos(a)*W*.25,W*.5,vw-W*.5), y=lure.y+sin(a*1.4)*W*.3;
        if (cover(x,y)<.02) {gx=x;gy=y;cap=560;look=1;p.busy=clock+1;p.peek=false;if (abs(lure.x-p.x)>W*.25) p.want=s;}
      } else if (seen && mouse.free && !p.trick) {
        // Come and look at the pointer, but only where he covers no text.
        const s=p.x<mouse.x?-1:1, x=mouse.x+s*W*.72, y=mouse.y+4;
        if (cover(x,y)<.001 && x>W*.4 && x<vw-W*.4) {gx=x;gy=y;cap=430;look=1;p.busy=clock+1.4;p.peek=false;if (abs(mouse.x-p.x)>W*.3) p.want=s;}
      }
      if (!look) {gx+=sin(clock*.6)*W*.10*(p.peek?0:1); gy+=sin(clock*1.1)*W*.05;}
    }
    const far=hypot(gx-p.x,gy-p.y); if (far>vh*.45) cap=max(cap,620);
    const k=7, c=4.6; p.vx+=((gx-p.x)*k-p.vx*c)*dt; p.vy+=((gy-p.y)*k-p.vy*c)*dt;
    const v=hypot(p.vx,p.vy); cap*=gentle?.6:1; if (v>cap) {p.vx*=cap/v;p.vy*=cap/v;}
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    if (!look && p.trick!=='hello') {
      if (abs(gx-p.x)>W*.35) p.want=gx<p.x?1:-1;
      else if (p.peek) p.want=1;
      else if (seen && abs(mouse.x-p.x)>W*.6) p.want=mouse.x<p.x?1:-1;
    }
    if (p.trick) {p.t+=dt; if (p.trick!=='dash' && p.t>(p.trick==='hello'?2.6:1.15)) p.trick='';}
    const aim=p.trick==='hello'&&p.t<2.1?.12*p.want:p.want, was=p.face;
    p.face+=clamp(aim-p.face,-3*dt,3*dt); p.turn+=((p.face-was)/max(dt,.001)*.5-p.turn)*min(1,dt*7);
    p.pitch+=(clamp(-p.vy/330,-.6,.6)-p.pitch)*min(1,dt*4.5);
    p.beat+=dt*(4.6+min(1,v/300)*13)*(gentle?.6:1); p.fin+=dt*8.5; p.effort=.42+min(1,v/260)*.78;
    const big=(p.trick==='hello'?1+.75*step(0,.7,p.t)*(1-step(2,2.6,p.t)):1)*(mode==='homing'?(shared.cover?.size()||W)/W:1);
    p.size+=(big-p.size)*min(1,dt*(mode==='homing'?1.6:3.2));
    // In a dive light's beam he shines. Outside it he is a shape in the dark.
    const lit=shared.lure; p.lit=(p.lit??1)+((lit?.38+.77*(1-step(lit.r*.8,lit.r*1.7+W*.4,hypot(p.x-lit.x,p.y-lit.y))):1)-(p.lit??1))*min(1,dt*5); box.style.filter=p.lit<.985||p.lit>1.015?`brightness(${p.lit.toFixed(2)})`:'';
    // Fade right back whenever he has to cross text.
    const over=p.peek&&p.x>vw+W*.1?0:mode==='page'||mode==='leaving'?cover(p.x,p.y,.86*max(1,p.size)):0;
    p.alpha+=((over>.02?.16:1)-p.alpha)*min(1,dt*9);
    if (mode==='leaving' && (p.x<-W || p.x>vw+W)) hide();
    if (mode==='homing' && far<34 && shared.cover?.take(p)) hide();
  }

  /* ---- Painting ---- */
  const LIFE_V = `#version 300 es
in vec3 position;in vec3 normal;in vec2 uv;in vec4 wt;uniform mat3 rot;uniform vec4 at;uniform vec2 vp,out1;uniform vec3 cW,cF;uniform vec4 ia,ib;out vec3 vn;out vec2 vu;out vec3 op;
// ia: tail phase, effort, curl   ib: fin phase, fin effort, turtle
void main(){vec3 p=position,n=normal;float s=.5-p.x,sd=p.z<0.?-1.:1.;
 if(ib.z>.5){float fr=max(step(0.,p.x),step(.3,abs(p.z))),r=wt.y*mix(.16,.40,fr),a=ib.x-wt.y*.95,th=cF.x*ib.y*mix(.35,1.25,fr)*sin(a)*(.5+.5*wt.y);
  p.y+=r*sin(th);p.z-=sd*r*(1.-cos(th));p.x+=r*(.42*cos(a)-.12)*ib.y*fr;float c=cos(th),q=sin(th)*sd;n=vec3(n.x,n.y*c+n.z*q,n.z*c-n.y*q);
 }else{p.z+=sd*wt.y*cF.x*ib.y*sin(ib.x+sd*.8);p.x+=wt.y*cF.x*ib.y*.7*cos(ib.x+sd*.8);p.z+=wt.z*cF.y*sin(ib.x*1.35+s*15.+p.y*9.);}
 float R=1.-cW.x,e=max((s-cW.x)/R,0.),A2=cW.y*ia.y,ph=ia.x-cW.z*s,E=A2*(.10*e+.90*e*e),dE=A2*(.10+1.8*e)/R*step(.0001,e),u=s-.38;
 float L=E*sin(ph)-A2*.10*(1.-min(s*2.,1.))*sin(ia.x)-ia.z*.5*u*u*(1.+.6*e),mm=-(dE*sin(ph)-E*cW.z*cos(ph)-ia.z*u*(1.+.6*e)),c1=1./sqrt(1.+mm*mm);
 p=vec3(p.x-p.z*mm*c1,p.y,L+p.z*c1);n=vec3(n.x*c1-n.z*mm*c1,n.y,n.x*mm*c1+n.z*c1);
 vec3 v=rot*p;vn=rot*n;op=position;vu=uv;float k=1.+v.z*.22;vec2 g=at.xy+vec2(v.x,-v.y)*at.z*k+out1;
 gl_Position=vec4(g.x/vp.x*2.-1.,1.-g.y/vp.y*2.,-v.z*.8,1.);}`, LIFE_F = `#version 300 es
precision highp float;in vec3 vn;in vec2 vu;in vec3 op;uniform sampler2D m;uniform vec4 c;uniform vec4 eye;uniform vec3 look;uniform float shell;out vec4 o;
void main(){if(c.a>.5){o=vec4(c.rgb,1.);return;}
 vec3 k=texture(m,vu,-.6).rgb,n=normalize(vn)*(gl_FrontFacing?1.:-1.);
 // Three flat tones: lit, own color, shade.
 float l=dot(n,normalize(vec3(.32,.86,.40))),w=max(fwidth(l),.02);
 float dark=smoothstep(.02+w,.02-w,l),lit=smoothstep(.80-w,.80+w,l);float red=step(.35,k.r-k.b),pale=step(.6,k.b);
 vec3 s=mix(k*vec3(.55,.62,.80),k*vec3(.70,.42,.55),red);s=mix(s,vec3(.55,.80,.74),pale*shell);s=mix(s,k*vec3(.93,.70,.55),pale*(1.-shell));
 vec3 b=mix(min(vec3(1.),k*1.08+.07),vec3(1.,.60,.20),red*(1.-pale));
 k=mix(mix(k,s,dark),b,lit*(1.-pale));
 if(eye.z>0.){vec2 g=(op.xy-eye.xy)/eye.z;float r=length(g),q=fwidth(r)*.8;
  float open=step(abs(g.y),1.15*look.z);vec3 e=mix(vec3(1.,.933,.773),vec3(.004,.114,.192),smoothstep(.90+q,.90-q,r));
  e=mix(e,vec3(1.),smoothstep(.27+q,.27-q,length(g-look.xy*.42)));e=mix(e,vec3(1.),smoothstep(.12+q,.12-q,length(g+look.xy*.36)));
  k=mix(k,mix(vec3(.76,.25,.07),e,open),smoothstep(1.16+q,1.16-q,r));}
 o=vec4(k,1.);}`;
  const turnTo = (yaw,pitch,roll) => {const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);return [a*c,d,-b*c,-a*d*e+b*f,c*e,b*d*e+a*f,a*d*f+b*e,-c*f,-b*d*f+a*e];};
  const eased = () => p.trick==='loop'||p.trick==='spin' ? step(0,1,p.t/1.1)*TAU : 0;
  function strip(img) {
    const ctx=canvas.getContext('2d'), n=12, fw=img.width/n, fh=img.height;
    return {flat:true,draw() {
      const s=W*p.size*1.36, k=ratio; ctx.setTransform(k,0,0,k,0,0); ctx.clearRect(0,0,side,side); ctx.translate(side/2,side/2);
      const f=abs(p.face)<.18?.18*(p.face<0?-1:1):p.face; ctx.scale(f,1); ctx.rotate(p.pitch+(p.trick==='loop'?eased():0)); if (p.trick==='spin') ctx.scale(1,cos(eased()));
      const i=floor(((p.beat%TAU+TAU)%TAU)/TAU*n)%n; ctx.drawImage(img,i*fw,0,fw,fh,-s/2,-s*fh/fw/2,s,s*fh/fw);
    }};
  }
  function solid(gl,j,img) {
    const g=gl.createProgram(); for (const [t,src] of [[gl.VERTEX_SHADER,LIFE_V],[gl.FRAGMENT_SHADER,LIFE_F]]) {const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(g,s);}
    gl.linkProgram(g); if (!gl.getProgramParameter(g,gl.LINK_STATUS)) throw new Error('shader');
    const u={}; for (let i=0;i<gl.getProgramParameter(g,gl.ACTIVE_UNIFORMS);i++) {const q=gl.getActiveUniform(g,i).name;u[q]=gl.getUniformLocation(g,q);}
    const bytes=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer), buffer=(d,t=gl.ARRAY_BUFFER)=>{gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,d,gl.STATIC_DRAW);};
    const attr=(name,d,size,type,norm)=>{const a=gl.getAttribLocation(g,name);buffer(d);if (a<0) return;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,type,norm,0,0);};
    const q=bytes(j.pos,Int16Array), m=bytes(j.nor,Int8Array), pos=new Float32Array(j.n*3), nor=new Float32Array(j.n*3);
    for (let i=0;i<pos.length;i++) {pos[i]=q[i]/32767*j.s;nor[i]=m[i]/127;}
    for (let i=0;i<j.n;i++) {const x=pos[i*3]*.4,y=pos[i*3+1]*1.6,z=pos[i*3+2]*3.2,l=hypot(x,y,z)||1;[x,y,z].forEach((c,k)=>{nor[i*3+k]=nor[i*3+k]*.45+.55*c/l;});}
    attr('position',pos,3,gl.FLOAT,false); attr('normal',nor,3,gl.FLOAT,false); attr('uv',bytes(j.uv,Uint16Array),2,gl.UNSIGNED_SHORT,true); attr('wt',bytes(j.w,Uint8Array),4,gl.UNSIGNED_BYTE,true);
    const idx=bytes(j.idx,Uint16Array); buffer(idx,gl.ELEMENT_ARRAY_BUFFER);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.useProgram(g); gl.uniform3f(u.cW,.24,.085,4.4); gl.uniform3f(u.cF,.055,.012,0); gl.uniform4f(u.eye,.409,.055,.056,0); gl.uniform1f(u.shell,0);
    return {draw() {
      const s=W*p.size, line=clamp(s*.0145,1.4,3.2), left=p.face>0?-1:1, seen=performance.now()-mouse.at<6000;
      const aim=seen?Math.atan2(p.y-mouse.y,mouse.x-p.x):.6+.5*sin(clock*.5);
      gl.viewport(0,0,canvas.width,canvas.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u.vp,side,side); gl.uniform4f(u.at,side/2,side/2,s,0);
      gl.uniformMatrix3fv(u.rot,false,turnTo(PI/2+p.face*PI/2*.94,p.pitch+(p.trick==='loop'?eased():0),-.10*left+(p.trick==='spin'?eased():0)));
      gl.uniform4f(u.ia,p.beat,p.effort,p.turn*1.1,0); gl.uniform4f(u.ib,p.fin,1,0,0); gl.uniform3f(u.look,cos(aim)*left,sin(aim),clock%5.3<.13?.1:1);
      gl.disable(gl.DEPTH_TEST); gl.uniform4f(u.c,.004,.114,.192,1);
      for (let i=0;i<10;i++) {gl.uniform2f(u.out1,line*cos(i/10*TAU),line*sin(i/10*TAU));gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);}
      gl.enable(gl.DEPTH_TEST); gl.uniform2f(u.out1,0,0); gl.uniform4f(u.c,0,0,0,0); gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
    }};
  }
  let view=canvas;
  function fit() {
    vw=root.clientWidth; vh=innerHeight; W=clamp(vw*.088,74,138); side=round(max(W*2.6,(shared.cover?.size()||0)*1.55)); ratio=min(devicePixelRatio||1,2);
    for (const c of box.querySelectorAll('canvas')) {c.width=c.height=round(side*ratio);c.style.width=c.style.height=side+'px';c.style.margin=-side/2+'px';}
  }
  function place() {
    box.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`; box.style.opacity=p.alpha>.98?'':p.alpha.toFixed(2);
    const w=round(W*p.size*.86), h=round(W*p.size*.46); if (hit.w!==w) {hit.w=w;hit.style.cssText=`width:${w}px;height:${h}px;margin:${-h/2}px ${-w/2}px`;bye.style.transform=`translate(${round(w*.32)}px,${round(-h*.5-30)}px)`;}
    box.classList.toggle('is-crossing',p.alpha<.6);
  }
  const base=box.dataset.assets, v='?ver='+box.dataset.ver;
  const picture = async n => {const i=new Image();i.src=base+'images/'+n+'.webp'+v;await i.decode();return i;};
  let asked=false;
  async function load() {
    if (asked) return; asked=true;
    try {painter=strip(await picture('steve-strip'));} catch {return;}
    sync();
    if (navigator.connection?.saveData) return;
    const go=async()=>{
      const c=document.createElement('canvas'), gl=c.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,failIfMajorPerformanceCaveat:true}); if (!gl) return; c.setAttribute('aria-hidden','true');
      const [j,img]=await Promise.all([fetch(base+'models/steve.json'+v).then(r=>r.json()),picture('steve')]);
      const flat=painter, made=solid(gl,j,img); canvas.after(c); fit(); painter=made; made.draw(); canvas.hidden=true; view=c;
      made.leave=()=>{painter=flat;c.remove();canvas.hidden=false;view=canvas;}; c.addEventListener('webglcontextlost',made.leave);
    };
    const start=()=>('requestIdleCallback' in window?requestIdleCallback(()=>go().catch(()=>{}),{timeout:1500}):setTimeout(()=>go().catch(()=>{}),300));
    if (document.readyState==='complete') start(); else addEventListener('load',start,{once:true});
  }

  /* ---- Coming and going ---- */
  // A full-screen story has the screen to itself. He isn't shown there, so he doesn't draw (or load) there either.
  const covered = () => root.classList.contains('story-live') && !root.classList.contains('story-done');
  addEventListener('dffl:story',()=>{if (!covered()) hand(); sync();});
  const allowed = () => !away && !reduce.matches && root.dataset.paused!=='true';
  function hide() {mode='out';box.hidden=true;p.trick='';root.dataset.steve=away?'away':'cover';sync();}
  function enter(from) {
    fit(); p.trick=''; p.size=1; p.alpha=1; p.vx=p.vy=0;
    if (from) Object.assign(p,{x:from.x,y:from.y,face:from.face,want:from.face<0?-1:1,pitch:from.pitch||0,size:(from.W||W)/W,beat:from.beat||p.beat});
    else {const s=Math.random()<.5&&vw>760?-1:1;p.x=s>0?vw+W:-W;p.y=vh*rand(.4,.7);p.face=p.want=s;}
    mode='page'; box.hidden=false; root.dataset.steve='page'; choose(true); sync();
  }
  // The homepage cover owns him while it fills the screen. Then he swims out into the page.
  function hand() {
    if (!allowed() || !painter) return;
    const c=shared.cover, stay=c?.here() ? c.share() : 0;
    if (mode==='out' && root.dataset.steve!=='away' && stay<.45) enter(c?.here()?c.give():recall());
    else if (mode==='page' && stay>.8) {mode='homing';p.trick='';}
    else if (mode==='homing' && stay<.6) {mode='page';choose(true);}
  }
  function recall() {
    let s; try {s=JSON.parse(store(session,'dffl-steve-at')||'null');} catch {}
    return s && Date.now()-s.t<15000 ? {x:s.x*vw,y:s.y*vh,face:s.f,W} : null;
  }
  addEventListener('pagehide',()=>{if (mode==='page') store(session,'dffl-steve-at',JSON.stringify({x:p.x/vw,y:p.y/vh,f:p.face<0?-1:1,t:Date.now()}));});
  let timer=0;
  function say(text) {if (!note) return;note.textContent=text;note.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>note.classList.remove('show'),6500);}
  function setAway(value) {
    away=value; store(local,'dffl-steve',value?'away':'here'); labels();
    dispatchEvent(new CustomEvent('dffl:steve',{detail:{away}}));
    if (away) {
      say(box.dataset.gone); root.dataset.steve='away';
      if (mode==='page'||mode==='homing') {mode='leaving';p.trick='';const s=p.x>vw/2?1:-1;p.gx=s>0?vw+W*2.2:-W*2.2;p.gy=p.y-40;p.want=-s;bubbles(8);} else hide();
    } else {
      note?.classList.remove('show'); root.dataset.steve='cover'; load();
      if (mode==='leaving') {mode='page';choose(true);} else hand();
      if (mode==='page') {bubbles(8);setTimeout(()=>play('loop'),1100);}
    }
    sync();
  }
  function labels() {calls.forEach(b=>{b.setAttribute('aria-pressed',String(!away));b.title=away?b.dataset.call:b.dataset.send;const s=b.querySelector('span');if (s) s.textContent=b.title;else b.setAttribute('aria-label',b.title);});}
  calls.forEach(b=>b.addEventListener('click',()=>setAway(!away)));
  hit.addEventListener('click',()=>{play();box.classList.add('is-met');clearTimeout(hit.t);hit.t=setTimeout(()=>box.classList.remove('is-met'),4500);});
  bye.addEventListener('click',e=>{e.stopPropagation();setAway(true);calls[0]?.offsetParent&&calls[0].focus({preventScroll:true});});

  /* ---- Clock ---- */
  let slow=0, frames=0;
  function tick(t) {
    frame=0; if (!live) return;
    const raw=t-prev;
    // Idle fish need half the frames.
    const calm=hypot(p.vx,p.vy)<55 && !p.trick; if (calm && raw<24) {frame=requestAnimationFrame(tick);return;}
    prev=t; const dt=min(.045,raw/1000); clock+=dt;
    swim(dt); if (mode==='out') return;
    painter.draw(); place();
    if (raw<400 && !calm) {slow+=raw;frames++;} if (frames===80) {if (slow/80>45) painter.leave?.();slow=frames=0;}
    frame=requestAnimationFrame(tick);
  }
  function wake() {if (live && !frame) {prev=performance.now();frame=requestAnimationFrame(tick);}}
  function sync() {
    const ok=allowed()||mode==='leaving'; if (!ok && mode!=='out') {mode='out';box.hidden=true;}
    live=mode!=='out' && !!painter && !document.hidden && !covered(); if (allowed() && !covered()) load();
    if (live) {slow=frames=0;wake();} else {cancelAnimationFrame(frame);frame=0;}
  }
  let lastY=scrollY, rest=0;
  addEventListener('scroll',()=>{
    const d=scrollY-lastY; lastY=scrollY;
    if (mode==='page') {
      // The water carries him, then he catches up.
      p.y=clamp(p.y-clamp(d,-vh,vh)*.6,-W*.4,vh+W*.4); p.vy-=clamp(d,-80,80)*1.4;
      clearTimeout(rest); rest=setTimeout(()=>{if (mode==='page') choose(true);},170); if (abs(d)>90 && Math.random()<.3) bubbles(2);
    }
    hand();
  },{passive:true});
  addEventListener('resize',()=>{fit();if (mode==='page') choose(true);});
  const over = e => {mouse.x=e.clientX;mouse.y=e.clientY;mouse.type=e.pointerType;mouse.at=performance.now();if (mode==='page') mouse.free=!box.contains(e.target) && cover(mouse.x,mouse.y,.12)<.001;};
  addEventListener('pointermove',over,{passive:true}); addEventListener('pointerdown',over,{passive:true});
  document.addEventListener('visibilitychange',sync); reduce.addEventListener('change',sync);
  addEventListener('dffl:motion',()=>{sync();hand();}); addEventListener('dffl:cover',hand);
  addEventListener('pageshow',e=>{if (e.persisted) {away=store(local,'dffl-steve')==='away';labels();if (away) hide();else {sync();hand();}}});
  shared.steve={state:p,play,
    // Come over and say hello, for example next to the words about squirrelfish.
    visit(x,y) {if (mode!=='page') return;p.gx=x;p.gy=y;p.peek=false;p.busy=p.guest=clock+6;setTimeout(()=>play('hello'),900);},
    where:()=>mode==='page'||mode==='homing'?[p.x,p.y]:null};
  root.dataset.steve=away?'away':'cover'; labels(); fit();
  if (!away && !covered()) load();
  setInterval(()=>{if (!document.hidden) hand();},700);
})();
