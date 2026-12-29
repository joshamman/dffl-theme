/**
 * The About page. Gives the photos depth and moving light, and runs the scenes that follow the scroll.
 * Without 3D the photos stay as they are. With reduced motion or the pause button, everything shows its finished state.
 */
(() => {
  'use strict';
  const page=document.querySelector('.about'); if (!page) return;
  const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), pace=root.dataset.motion==='gentle'?.5:1;
  const {sin,cos,PI,min,max,abs,hypot,round,exp,random}=Math, TAU=PI*2;
  const clamp=(v,a=0,b=1)=>min(b,max(a,v)), step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);}, mix=(a,b,t)=>a+(b-a)*t;
  const $=(s,b=page)=>b.querySelector(s), $$=(s,b=page)=>[...b.querySelectorAll(s)];
  const still=()=>reduce.matches || root.dataset.paused==='true' || root.dataset.motion==='off';
  const nums=s=>(s||'').split(';').filter(Boolean).map(p=>p.split(',').map(Number));
  const mouse={x:0,y:0,cx:-1,cy:-1,at:-1e5,type:'mouse'};
  const point=e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1;mouse.cx=e.clientX;mouse.cy=e.clientY;mouse.type=e.pointerType;mouse.at=performance.now();};
  addEventListener('pointermove',point,{passive:true}); addEventListener('pointerdown',point,{passive:true});

  /* ==== Photos with depth ==== */
  const VERT=`#version 300 es
in vec2 a; out vec2 v; void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
  const FRAG=`#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D photo,map,word; uniform vec4 box; uniform vec2 look,sun; uniform float t,who,named,asp; uniform vec4 rip[6]; uniform vec4 face[2];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float web(vec2 p){float a=0.;for(int i=0;i<3;i++){float k=float(i);p+=vec2(sin(p.y*1.3+t*.6+k),cos(p.x*1.2-t*.5+k*2.))*.55;a+=pow(1.-abs(sin(p.x+cos(p.y+t*.4))),5.);p*=1.45;}return a/3.;}
void main(){
  vec2 uv=box.xy+v*box.zw, w=vec2(0); float calm=0.;
  for(int i=0;i<2;i++){vec2 d=abs(uv-(face[i].xy+face[i].zw)*.5)/max((face[i].zw-face[i].xy)*.5,vec2(1e-4));calm=max(calm,1.-smoothstep(.9,1.35,max(d.x,d.y)));}
  float crest=0.;
  for(int i=0;i<6;i++){if(rip[i].w<=0.)continue;vec2 d=(uv-rip[i].xy)*vec2(asp,1.);float r=length(d),q=r-rip[i].z*.28,e=exp(-q*q*900.)*rip[i].w;w+=normalize(d+1e-5)*sin(q*90.)*e*.010;crest+=e*(.5+.5*cos(q*90.));}
  uv-=w*(1.-calm);
  vec2 p=uv; for(int i=0;i<6;i++)p=uv+look*(texture(map,p).r-who);
  vec3 m=texture(map,p).rgb;
  vec2 sway=vec2(sin(p.y*22.+t*.9)+sin(p.y*37.-t*.6),cos(p.x*19.+t*.7))*.0009*(1.-m.r)*(1.-smoothstep(.02,.3,m.g));
  vec3 c=texture(photo,clamp(p+sway,.001,.999)).rgb;
  float body=smoothstep(.35,.65,m.g);
  float lace=web(p*vec2(asp,1.)*mix(17.,9.,m.r));
  c+=c*lace*m.b*.62; c+=vec3(.85,1.,.9)*lace*m.b*.045;
  vec2 s=(p-sun)*vec2(asp,1.); float ang=atan(s.x,s.y), far=length(s);
  float ray=n(vec2(ang*9.+t*.05,t*.11))*.6+n(vec2(ang*23.-t*.07,t*.17+4.))*.4;
  ray=smoothstep(.48,.95,ray)*exp(-far*1.25)*(1.-.55*m.r)*(1.-.75*body);
  c+=vec3(.62,.93,1.)*ray*.42;
  if(named>.5){vec4 k=texture(word,v+look/box.zw*(who-.34)*-1.);k.rgb/=max(k.a,.001);c=mix(c,k.rgb*(.9+lace*.16)+ray*.14,k.a*(1.-body));}
  vec2 g=p*vec2(asp,1.)*46.+vec2(t*.10,-t*.16); vec2 id=floor(g); float r=h(id); vec2 q=fract(g)-.5-vec2(h(id+7.)-.5,h(id+3.)-.5)*.6;
  c+=vec3(.7,.95,1.)*step(.93,r)*smoothstep(.055,.0,length(q))*.24*(.5+.5*sin(t*1.3+r*80.))*(1.-body);
  c+=vec3(.7,.95,1.)*crest*.10*(1.-calm);
  o=vec4(c,1.);
}`;
  let gl=null, at={}, glass=null, broken=false, level=1, slow=0;
  function boot() {
    if (gl || broken) return !!gl;
    try {
      if (navigator.connection?.saveData) throw 0;
      glass=document.createElement('canvas');
      const g=glass.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true}); if (!g) throw 0;
      const make=(kind,text)=>{const s=g.createShader(kind);g.shaderSource(s,text);g.compileShader(s);if (!g.getShaderParameter(s,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));return s;};
      const p=g.createProgram(); g.attachShader(p,make(g.VERTEX_SHADER,VERT)); g.attachShader(p,make(g.FRAGMENT_SHADER,FRAG)); g.linkProgram(p); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
      const a=g.getAttribLocation(p,'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      for (const n of ['photo','map','word','box','look','sun','t','who','named','asp','rip','face']) at[n]=g.getUniformLocation(p,n);
      g.uniform1i(at.photo,0); g.uniform1i(at.map,1); g.uniform1i(at.word,2);
      glass.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;broken=true;scenes.forEach(s=>s.off());});
      gl=g; return true;
    } catch (e) {broken=true;if (e) console.info('About: photos stay still.',e.message||'');return false;}
  }
  function texture(src) {
    const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    for (const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
    return t;
  }
  const WHO={8066:.80,7852:.72,7862:.80,7881:.42,7887:.7};

  function scene(el) {
    const view=$('.deep-view',el), img=$('.deep-photo',view), big=$('.about-big',view), id=el.dataset.photo, room=!!el.dataset.room;
    const faces=nums(el.dataset.faces), mouths=nums(el.dataset.breath), sun=nums(el.dataset.sun)[0];
    const s={el,seen:false,t:random()*40,x:0,y:0,p:.5,pan:null,box:[0,0,1,1],off(){el.classList.remove('is-live');}};
    let cv=null, k=null, tex=null, loading=false, W=0, H=0, word=null, bubbles=[], breath=mouths.map((_,i)=>1+i*1.7), rings=[], held=null;
    const focus=getComputedStyle(el).getPropertyValue('--focus').split(' ').map(v=>parseFloat(v)/100);
    const BASE=.15; if (room) s.t=0, s.pan={x:focus[0],y:BASE,tx:focus[0],ty:BASE,used:-1e5};
    // Steve swims around these, so he never covers a face.
    const keep=faces.map(()=>{const d=document.createElement('i');d.className='steve-keep';view.append(d);return d;});
    const mark=()=>keep.forEach((d,i)=>{const [a,b,c,e]=faces[i],[X,Y,w,h]=s.box;d.style.cssText=`left:${(a-X)/w*100}%;top:${(b-Y)/h*100}%;width:${(c-a)/w*100}%;height:${(e-b)/h*100}%`;});
    let marked=9;
    async function load() {
      if (loading || broken) return; loading=true;
      try {
        img.loading='eager'; const m=new Image(); m.src=page.dataset.maps+id+'-map.webp?ver='+page.dataset.ver;
        await Promise.all([img.decode(),m.decode()]); if (!boot()) return;
        cv=document.createElement('canvas'); k=cv.getContext('2d',{alpha:false});
        if (room) {cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',img.alt+' '+(page.dataset.around||''));hold();}
        else cv.setAttribute('aria-hidden','true');
        tex={photo:texture(img),map:texture(m)}; view.append(cv); size();
      } catch {loading='failed';}
    }
    function size() {
      if (!cv) return; const r=view.getBoundingClientRect(), q=min(devicePixelRatio||1,1.6,2100/r.width)*level;
      W=r.width; H=r.height; cv.width=round(W*q); cv.height=round(H*q); if (big) name();
    }
    function name() {
      const c=document.createElement('canvas'), b=c.getContext('2d'), st=getComputedStyle(big), q=min(1.5,2048/W), f=parseFloat(st.fontSize);
      c.width=round(W*q); c.height=round(H*q); b.scale(q,q); b.font=`900 ${f}px ${st.fontFamily}`; b.letterSpacing=st.letterSpacing; b.textAlign='center'; b.textBaseline='alphabetic'; b.fillStyle=st.color;
      const text=big.textContent.toUpperCase(), box=b.measureText(text), x=parseFloat(st.left), y=big.offsetTop+big.offsetHeight/2+(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2;
      b.fillText(text,x,y); if (word) gl.deleteTexture(word); word=texture(c);
    }
    // Drag, swipe sideways or use the arrow keys to look around.
    function hold() {
      const move=(dx,dy)=>{s.pan.tx=clamp(s.pan.tx+dx);s.pan.ty=clamp(s.pan.ty+dy);s.pan.used=performance.now();};
      cv.addEventListener('pointerdown',e=>{held={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);});
      cv.addEventListener('pointermove',e=>{if (!held) return;const [,,bw,bh]=s.box;move(-(e.clientX-held.x)/W*bw/max(.02,1-bw),-(e.clientY-held.y)/H*bh/max(.02,1-bh));held={x:e.clientX,y:e.clientY};});
      for (const n of ['pointerup','pointercancel']) cv.addEventListener(n,()=>{held=null;});
      cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if (d) {e.preventDefault();move(...d);}});
    }
    view.addEventListener('click',e=>{
      if (still()) return; const r=view.getBoundingClientRect(), x=s.box[0]+(e.clientX-r.left)/r.width*s.box[2], y=s.box[1]+(e.clientY-r.top)/r.height*s.box[3];
      rings.push({x,y,t:0}); if (rings.length>6) rings.shift(); puff(x,y,7,.7);
    });
    function puff(x,y,n,s2=1) {for (let i=0;i<n;i++) bubbles.push({x:x+(random()-.5)*.012,y:y-random()*.01,r:(.0016+random()*random()*.0052)*s2,v:.075+random()*.07,q:random()*TAU,w:random()*-.5,life:0});if (bubbles.length>150) bubbles.splice(0,bubbles.length-150);}
    s.near=load; s.size=size;
    s.draw=dt=>{
      if (!cv || !gl) return; s.t+=dt*pace; const t=s.t, r=view.getBoundingClientRect();
      const fine=mouse.type==='mouse'&&performance.now()-mouse.at<4000, tx=fine?mouse.x:sin(t*.33)*.55, ty=fine?mouse.y:cos(t*.27)*.4;
      const e=1-exp(-dt*2.6); s.x+=(tx-s.x)*e; s.y+=(ty-s.y)*e;
      // The movement starts from the plain photo, so the change is never seen.
      s.rise=el.classList.contains('is-live')?min(1,(s.rise||0)+dt/1.8):0; const up=step(.3,1,s.rise);
      const va=W/H, zoom=mix(1,room?1.06+.20*step(0,1,s.p):1.035,up), bw=min(1,va/1.5)/zoom, bh=min(1,1.5/va)/zoom; let fx=focus[0], fy=focus[1];
      if (room) {
        const p=s.pan; if (!held && performance.now()-p.used>5000) {p.tx=clamp(focus[0]+(fine?mouse.x*.42:sin(t*.16)*.28));p.ty=clamp(BASE+(fine?mouse.y*.25:sin(t*.13)*.15));}
        const f=1-exp(-dt*(held?14:2)); p.x+=(p.tx-p.x)*f; p.y+=(p.ty-p.y)*f; fx=p.x; fy=p.y;
      }
      s.box=[fx*(1-bw),fy*(1-bh),bw,bh];
      if ((marked+=dt)>.5) {marked=0;mark();}
      const scroll=clamp((r.top+r.height/2-innerHeight/2)/innerHeight,-1,1), a=(room?.034:.022)*min(1,bw*1.3)*up;
      glass.width!==cv.width&&(glass.width=cv.width); glass.height!==cv.height&&(glass.height=cv.height);
      gl.viewport(0,0,cv.width,cv.height);
      [[tex.photo,0],[tex.map,1],[word,2]].forEach(([x,i])=>{if (x) {gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);}});
      gl.uniform4fv(at.box,s.box); const lx=s.x*a, ly=(s.y*.6+scroll*1.1)*a; gl.uniform2f(at.look,lx,ly); gl.uniform2fv(at.sun,sun);
      gl.uniform1f(at.t,t); gl.uniform1f(at.who,WHO[id]); gl.uniform1f(at.named,word?1:0); gl.uniform1f(at.asp,1.5);
      const rip=new Float32Array(24); rings=rings.filter(g=>(g.t+=dt)<2.4); rings.forEach((g,i)=>rip.set([g.x,g.y,g.t,exp(-g.t*1.7)],i*4)); gl.uniform4fv(at.rip,rip);
      const fc=new Float32Array(8).fill(9); faces.slice(0,2).forEach((f,i)=>fc.set(f,i*4)); gl.uniform4fv(at.face,fc);
      gl.drawArrays(gl.TRIANGLES,0,3); k.drawImage(glass,0,0);
      // Breathing out: a burst from each mouthpiece every few seconds.
      mouths.forEach((m,i)=>{breath[i]-=dt*pace;if (breath[i]<0) {const c=-breath[i];if (c<1.5) {if (random()<dt*26) puff(m[0],m[1],1);} else breath[i]=3.4+random()*2;}});
      const px=v=>(v-s.box[0])/bw*cv.width, py=v=>(v-s.box[1])/bh*cv.height, u=cv.height/bh;
      bubbles=bubbles.filter(b=>{b.life+=dt;return b.y>-.05&&b.life<14;});
      for (const b of bubbles) {
        b.y-=b.v*dt*pace*(1+b.r*60); b.x+=sin(b.life*5+b.q)*.00035; b.r*=1+dt*.05;
        const x=px(b.x), y=py(b.y), R=max(1,b.r*u*min(1,.3+b.life*2)); if (x<-R||x>cv.width+R||y<-R) continue;
        k.globalAlpha=min(1,b.life*4)*.8; k.fillStyle='rgba(150,220,240,.16)'; k.strokeStyle='rgba(225,248,255,.75)'; k.lineWidth=max(.7,R*.13);
        k.beginPath(); k.ellipse(x,y,R*(1+.12*sin(b.life*9+b.q)),R*(1-.10*sin(b.life*9+b.q)),0,0,TAU); k.fill(); k.stroke();
        k.fillStyle='rgba(255,255,255,.85)'; k.beginPath(); k.arc(x-R*.36,y-R*.38,R*.2,0,TAU); k.fill();
      }
      k.globalAlpha=1; el.classList.add('is-live');
    };
    return s;
  }
  const scenes=$$('.deep').map(scene);

  /* ==== One clock for everything ==== */
  let frame=0, prev=0, first=0; const actors=[];
  function tick(now) {
    frame=0; const gap=now-prev, dt=min(.05,gap/1000); prev=now; const live=scenes.filter(s=>s.seen&&s.el.classList.contains('is-live'));
    for (const s of scenes) if (s.seen) s.draw(dt);
    for (const a of actors) a(dt);
    // A slow computer gets fewer dots first, and a still photo if that is not enough.
    if (live.length && gap<400) {
      slow=slow*.93+gap*.07; first++;
      if (first>14 && slow>48) {broken=true;gl=null;scenes.forEach(s=>s.off());}
      else if (first>50 && slow>27) {first=0;slow=16;if (level>.5) {level*=.7;scenes.forEach(s=>s.size());} else {broken=true;scenes.forEach(s=>s.off());gl=null;}}
    }
    run();
  }
  const run=()=>{if (!frame && !document.hidden && !still()) frame=requestAnimationFrame(tick);};
  const wake=()=>{prev=performance.now();if (still()) {scenes.forEach(s=>s.off());settle();} page.classList.toggle('is-diving',!still());measure();scroll();run();};
  const near=new IntersectionObserver(l=>l.forEach(e=>{if (e.isIntersecting && !still()) scenes.find(s=>s.el===e.target).near();}),{rootMargin:'90% 0px'});
  const seen=new IntersectionObserver(l=>l.forEach(e=>{scenes.find(s=>s.el===e.target).seen=e.isIntersecting;}));
  scenes.forEach(s=>{near.observe(s.el);seen.observe(s.el);});

  /* ==== Scenes that follow the scroll ==== */
  const name=$('.about-name'), letters=$('.about-letters'), fins=$('.about-fins'), zoom=$('.about-zoom'), fake=$('.about-fake'), cold=$('.about-cold'), dark=$('.about-dark');
  const through=el=>{const r=el.getBoundingClientRect(), d=r.height-innerHeight;return d>40?clamp(-r.top/d):r.top<innerHeight*.5?1:0;};
  for (const [a,b,c,d] of nums($('.about-hello').dataset.faces)) {const i=document.createElement('i');i.className='steve-keep';i.style.cssText=`left:${a*100}%;top:${b*100}%;width:${(c-a)*100}%;height:${(d-b)*100}%`;zoom.append(i);}
  let shut=2, tight=1, open=1;
  function measure() {
    letters.style.setProperty('--p',1); letters.style.setProperty('--s',1);
    const f=parseFloat(getComputedStyle(letters).fontSize);
    for (const i of $$('i',letters)) {i.style.removeProperty('--w');i.style.setProperty('--w',(i.scrollWidth/f+.01).toFixed(3)+'em');}
    open=letters.getBoundingClientRect().width; letters.style.setProperty('--p',0); const r=letters.getBoundingClientRect(); tight=r.width; shut=min(innerWidth*.80/max(1,r.width),innerHeight*.62/max(1,r.height));
  }
  function scroll() {
    const calm=still();
    let p=calm?1:step(.16,.74,through(name)); letters.style.setProperty('--p',p.toFixed(4)); letters.style.setProperty('--s',min(mix(shut,1,p),innerWidth*.9/mix(tight,open,p)).toFixed(4)); name.style.setProperty('--p',p.toFixed(4));
    p=calm?1:through(fins); const vw=fins.clientWidth, vh=fins.firstElementChild.clientHeight, W=zoom.offsetWidth, H=zoom.offsetHeight, wide=innerWidth>820, q=step(.10,.62,p);
    const end=max(1.35,min(vw,vh)*(wide?.46:.5)/(W*.104)), s=exp(Math.log(end)*q), X=mix(.43,.205,q), Y=mix(.48,.585,q), gx=mix(.5,wide?.29:.5,q)*vw, gy=mix(.5,wide?.5:.29,q)*vh;
    const tx=clamp(gx-X*W*s,vw-W*s,0), ty=clamp(gy-Y*H*s,vh-H*s,0);
    fins.style.setProperty('--zoom',`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`);
    fins.style.setProperty('--close',step(1.2,1.8,s).toFixed(3)); fins.style.setProperty('--ring',step(.58,.76,p).toFixed(3)); fins.style.setProperty('--say',step(.52,.70,p).toFixed(3));
    const f=scenes.find(x=>x.el===fake); f.p=through(fake);
    if (calm) dark.style.setProperty('--night',0);
  }
  addEventListener('scroll',scroll,{passive:true});
  let later; addEventListener('resize',()=>{clearTimeout(later);later=setTimeout(()=>{scenes.forEach(s=>s.size());measure();scroll();},120);});

  /* ==== Numbers that count ==== */
  const counts=$$('[data-count]');
  function settle() {counts.forEach(c=>{c.textContent=c.dataset.count;c.closest('div')?.style.removeProperty('--grow');});}
  const counter=new IntersectionObserver(l=>l.forEach(e=>{
    if (!e.isIntersecting) return; counter.unobserve(e.target); if (still()) return;
    const c=e.target, to=+c.dataset.count, from=+(c.dataset.from||0), row=c.closest('.about-match div'), begin=performance.now(), span=from?2600:700+to*32;
    (function go(now) {const q=still()?1:clamp((now-begin)/span), z=1-(1-q)**3;c.textContent=round(mix(from,to,z));row?.style.setProperty('--grow',z);if (q<1) requestAnimationFrame(go);})(begin);
  }),{threshold:.6});
  counts.forEach(c=>counter.observe(c));

  /* ==== January and September ==== */
  const shift=$('.about-shift'), knob=$('input',shift);
  const slide=v=>{shift.style.setProperty('--at',v+'%');shift.style.setProperty('--cut',`inset(0 ${100-v}% 0 0)`);};
  let touched=false; knob.addEventListener('input',()=>{touched=true;slide(+knob.value);});
  new IntersectionObserver((l,o)=>l.forEach(e=>{
    if (!e.isIntersecting || touched) return; o.disconnect(); if (still()) return; const begin=performance.now();
    (function go(now) {if (touched || still()) return;const q=clamp((now-begin)/2600), v=mix(96,50,step(0,1,q))+sin(q*PI*2)*-14*(q>.0);slide(clamp(v,4,96));if (q<1) requestAnimationFrame(go);else {slide(50);knob.value=50;}})(begin);
  }),{threshold:.55}).observe(shift);

  /* ==== Prints on the table: drag them, throw them ==== */
  let top=5;
  $$('.about-prints img').forEach((im,i)=>{
    const o={x:0,y:0,vx:0,vy:0,last:null}; im.style.zIndex=i+1;
    const put=()=>{im.style.setProperty('--x',o.x);im.style.setProperty('--y',o.y);};
    im.addEventListener('pointerdown',e=>{if (e.button) return;im.setPointerCapture(e.pointerId);im.style.zIndex=++top;o.last=[e.clientX,e.clientY,performance.now()];o.vx=o.vy=0;});
    im.addEventListener('pointermove',e=>{if (!o.last) return;const n=performance.now(), d=max(8,n-o.last[2])/1000, dx=e.clientX-o.last[0], dy=e.clientY-o.last[1];o.x+=dx;o.y+=dy;o.vx=dx/d;o.vy=dy/d;o.last=[e.clientX,e.clientY,n];put();});
    const drop=()=>{if (!o.last) return;if (performance.now()-o.last[2]>90 || still()) o.vx=o.vy=0;o.last=null;};
    im.addEventListener('pointerup',drop); im.addEventListener('pointercancel',drop);
    actors.push(dt=>{
      if (o.last) return; const limX=im.parentElement.clientWidth*.55, limY=im.parentElement.clientHeight*.55, out=abs(o.x)>limX||abs(o.y)>limY;
      if (!out && hypot(o.vx,o.vy)<4) return; const f=exp(-dt*5); o.vx=clamp(o.vx*f,-1600,1600); o.vy=clamp(o.vy*f,-1600,1600); o.x+=o.vx*dt; o.y+=o.vy*dt;
      if (abs(o.x)>limX) o.x+=(clamp(o.x,-limX,limX)-o.x)*min(1,dt*8); if (abs(o.y)>limY) o.y+=(clamp(o.y,-limY,limY)-o.y)*min(1,dt*8); if (abs(abs(o.x)-limX)<1) o.x=clamp(o.x,-limX,limX); put();
    });
  });

  /* ==== A light in cold water ==== */
  const lamp={x:30,y:40,on:false,t:0,r:24}; dark.addEventListener('click',()=>{lamp.on=!lamp.on;});
  actors.push(dt=>{
    const r=dark.getBoundingClientRect(); if (r.bottom<0 || r.top>innerHeight) return; lamp.t+=dt*pace;
    const mx=(mouse.cx-r.left)/r.width*100, my=(mouse.cy-r.top)/r.height*100, on=mouse.type==='mouse'&&mx>-8&&mx<108&&my>-8&&my<108;
    const tx=on?mx:48+sin(lamp.t*.7)*34, ty=on?my:42+sin(lamp.t*1.1+1)*22, e=1-exp(-dt*(on?12:2.5)); lamp.x+=(tx-lamp.x)*e; lamp.y+=(ty-lamp.y)*e; lamp.r+=((lamp.on?110:21)-lamp.r)*(1-exp(-dt*4));
    dark.style.setProperty('--lx',lamp.x.toFixed(2)+'%'); dark.style.setProperty('--ly',lamp.y.toFixed(2)+'%'); dark.style.setProperty('--lr',(lamp.r*r.width/100).toFixed(1)+'px');
    // The lights come up as you leave, so everyone sees all seventeen pumpkins.
    dark.style.setProperty('--night',step(.20,.40,(r.top+r.height/2)/innerHeight).toFixed(3));
  });

  /* ==== Steve hears his name ==== */
  const fish=$('[data-fish]');
  new IntersectionObserver((l,o)=>l.forEach(e=>{
    if (!e.isIntersecting || still() || !window.dffl?.steve?.visit) return; o.disconnect(); const r=fish.getBoundingClientRect();
    window.dffl.steve.visit(r.left+min(r.width*.4,130),min(innerHeight-90,r.bottom+80));
  }),{threshold:1,rootMargin:'0px 0px -18% 0px'}).observe(fish);

  addEventListener('dffl:motion',wake); reduce.addEventListener('change',wake); document.addEventListener('visibilitychange',()=>{prev=performance.now();run();});
  (document.fonts?.ready||Promise.resolve()).then(()=>{scenes.forEach(s=>s.size());wake();}); wake();
})();
