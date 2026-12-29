/**
 * The About page. Gives the photos depth and moving light, and runs the scenes that follow the scroll.
 * Without 3D the photos stay as they are. With reduced motion or the pause button, everything shows its finished state.
 */
(() => {
  'use strict';
  const page=document.querySelector('.about'); if (!page) return;
  const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), pace=root.dataset.motion==='gentle'?.5:1;
  const {sin,cos,PI,min,max,abs,hypot,round,exp,floor,random}=Math, TAU=PI*2;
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
uniform sampler2D photo,map,word; uniform vec4 box; uniform vec2 look,sun; uniform float t,who,named,asp,fade; uniform vec4 rip[6]; uniform vec4 face[2];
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
  o=vec4(c,fade);
}`;
  // The same photo as 150,000 loose dots with real depth. q = 0 is a cloud, q = 1 is the photo.
  const DOTS=`#version 300 es
precision highp float; uniform sampler2D photo,map; uniform vec4 box; uniform vec2 look,size,grid; uniform float q,t,asp; out vec3 c; out float a;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 id=vec2(mod(float(gl_VertexID),grid.x),floor(float(gl_VertexID)/grid.x)), uv=(id+.5)/grid; float d=texture(map,uv).r, r=h(id), r2=h(id+31.);
  c=texture(photo,uv).rgb; vec2 flat2=((uv-box.xy)/box.zw*2.-1.)*vec2(1,-1);
  float wait=uv.x*.35+r*.25, e=smoothstep(0.,1.,clamp((q*1.6-wait)/1.,0.,1.)), o=1.-e;
  vec3 p=vec3((uv.x-.5)*1.5,.5-uv.y,(d-.45)*1.15);
  float s=r*6.283+t*.35; p+=vec3(sin(s+uv.y*9.),cos(s*1.3+uv.x*7.),sin(s*.7+r2*6.))*(.02+.34*o*o*r2);
  p.y+=.03*sin(uv.x*6.+t*.8)*o; float yaw=o*(-.75+look.x*.7)+sin(t*.2)*.12*o, tilt=o*(.28-look.y*.4);
  p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz; p.yz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p.yz;
  float z=1.75-p.z; vec2 cloud=p.xy*2.9/z*vec2(1./max(asp,.62),1.);
  gl_Position=vec4(mix(cloud,flat2,e*e),mix(clamp(z*.3-.1,-.9,.9),0.,e),1.);
  float full=size.x/grid.x/box.z*1.7; gl_PointSize=max(1.,mix(full*.62/z*(.6+r2),full,e)); a=.35+.65*e; c*=1.+.35*o;
}`;
  const DOT=`#version 300 es
precision highp float; in vec3 c; in float a; out vec4 o; uniform float q;
void main(){vec2 p=gl_PointCoord-.5; if(q<.97&&dot(p,p)>.25)discard; o=vec4(c,1.);}`;
  let gl=null, dots=null, dat={}, main=null, at={}, glass=null, broken=false, level=1, slow=0;
  function boot() {
    if (gl || broken) return !!gl;
    try {
      if (navigator.connection?.saveData) throw 0;
      glass=document.createElement('canvas');
      const g=glass.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true}); if (!g) throw 0;
      const make=(kind,text)=>{const s=g.createShader(kind);g.shaderSource(s,text);g.compileShader(s);if (!g.getShaderParameter(s,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));return s;};
      const link=(v,f)=>{const p=g.createProgram();g.attachShader(p,make(g.VERTEX_SHADER,v));g.attachShader(p,make(g.FRAGMENT_SHADER,f));g.linkProgram(p);if (!g.getProgramParameter(p,g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));g.useProgram(p);return p;};
      dots=link(DOTS,DOT); for (const n of ['photo','map','box','look','size','grid','q','t','asp']) dat[n]=g.getUniformLocation(dots,n); g.uniform1i(dat.photo,0); g.uniform1i(dat.map,1);
      const p=main=link(VERT,FRAG); g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
      const a=g.getAttribLocation(p,'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      for (const n of ['photo','map','word','box','look','sun','t','who','named','asp','fade','rip','face']) at[n]=g.getUniformLocation(p,n);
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
    const s={el,seen:false,t:random()*40,x:0,y:0,p:.5,q:1,pan:null,box:[0,0,1,1],off(){el.classList.remove('is-live');}};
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
      if (room && s.q>=1) {
        const p=s.pan; if (!held && performance.now()-p.used>5000) {p.tx=clamp(focus[0]+(fine?mouse.x*.42:sin(t*.16)*.28));p.ty=clamp(BASE+(fine?mouse.y*.25:sin(t*.13)*.15));}
        const f=1-exp(-dt*(held?14:2)); p.x+=(p.tx-p.x)*f; p.y+=(p.ty-p.y)*f; fx=p.x; fy=p.y;
      }
      s.box=[fx*(1-bw),fy*(1-bh),bw,bh];
      if ((marked+=dt)>.5) {marked=0;mark();}
      const scroll=clamp((r.top+r.height/2-innerHeight/2)/innerHeight,-1,1), a=(room?.034:.022)*min(1,bw*1.3)*up;
      glass.width!==cv.width&&(glass.width=cv.width); glass.height!==cv.height&&(glass.height=cv.height);
      gl.viewport(0,0,cv.width,cv.height);
      [[tex.photo,0],[tex.map,1],[word,2]].forEach(([x,i])=>{if (x) {gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);}});
      const q=room?s.q:1;
      if (q<1) {
        const g=innerWidth<700?[300,200]:[480,320];
        gl.useProgram(dots); gl.enable(gl.DEPTH_TEST); gl.clearColor(.016,.09,.14,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform4fv(dat.box,s.box); gl.uniform2f(dat.look,s.x,s.y); gl.uniform2f(dat.size,cv.width,cv.height); gl.uniform2fv(dat.grid,g); gl.uniform1f(dat.q,min(1,q/.9)); gl.uniform1f(dat.t,t); gl.uniform1f(dat.asp,va);
        gl.drawArrays(gl.POINTS,0,g[0]*g[1]); gl.disable(gl.DEPTH_TEST); gl.useProgram(main); gl.enable(gl.BLEND);
      }
      gl.uniform1f(at.fade,step(.86,1,q));
      gl.uniform4fv(at.box,s.box); const lx=s.x*a, ly=(s.y*.6+scroll*1.1)*a; gl.uniform2f(at.look,lx,ly); gl.uniform2fv(at.sun,sun);
      gl.uniform1f(at.t,t); gl.uniform1f(at.who,WHO[id]); gl.uniform1f(at.named,word?1:0); gl.uniform1f(at.asp,1.5);
      const rip=new Float32Array(24); rings=rings.filter(g=>(g.t+=dt)<2.4); rings.forEach((g,i)=>rip.set([g.x,g.y,g.t,exp(-g.t*1.7)],i*4)); gl.uniform4fv(at.rip,rip);
      const fc=new Float32Array(8).fill(9); faces.slice(0,2).forEach((f,i)=>fc.set(f,i*4)); gl.uniform4fv(at.face,fc);
      if (q>.86) gl.drawArrays(gl.TRIANGLES,0,3); gl.disable(gl.BLEND); k.drawImage(glass,0,0);
      // Breathing out: a burst from each mouthpiece every few seconds.
      if (q>.95) mouths.forEach((m,i)=>{breath[i]-=dt*pace;if (breath[i]<0) {const c=-breath[i];if (c<1.5) {if (random()<dt*26) puff(m[0],m[1],1);} else breath[i]=3.4+random()*2;}});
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
  const wake=()=>{prev=performance.now(); apart();if (still()) {scenes.forEach(s=>s.off());settle();} page.classList.toggle('is-diving',!still());measure();scroll();run();};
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
    const f=scenes.find(x=>x.el===fake); p=through(fake); f.q=calm||broken?1:clamp(p/.50); f.p=clamp((p-.55)/.45); fake.style.setProperty('--real',(calm||broken?1:step(.84,1,f.q)).toFixed(3));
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

  /* ==== January 2023 and February 2024 ==== */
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

  /* ==== The photo, taken apart ==== */
  const made=$('.about-made'), stack=$('.about-stack'), pile=stack.firstElementChild, parts=$$('.about-parts li'); let layers=[], lit=-1, sheen=null, ax=0, ay=0;
  async function split() {
    if (layers.length) return; const photo=$('img',pile), map=new Image(); layers=[photo]; map.src=page.dataset.maps+'7881-map.webp?ver='+page.dataset.ver;
    try {await Promise.all([photo.decode(),map.decode()]);} catch {layers=[];return;}
    const w=600, h=400, c=document.createElement('canvas'), g=c.getContext('2d',{willReadFrequently:true}); c.width=w; c.height=h; g.drawImage(map,0,0,w,h); const m=g.getImageData(0,0,w,h).data; g.drawImage(photo,0,0,w,h); const f=g.getImageData(0,0,w,h).data;
    const draw=fn=>{const o=document.createElement('canvas'), b=o.getContext('2d'), d=b.createImageData(w,h);o.width=w;o.height=h;for (let i=0;i<m.length;i+=4) {const v=fn(i);d.data[i]=v[0];d.data[i+1]=v[1];d.data[i+2]=v[2];d.data[i+3]=v[3];}b.putImageData(d,0,0);pile.append(o);layers.push(o);return o;};
    const near=[[7,42,72],[8,126,170],[130,217,164],[255,240,194],[255,140,73]];
    draw(i=>{const v=clamp(m[i]/255*1.05)*3.999, k=v|0, q=v-k, a=near[k], b=near[k+1], band=(m[i]>>3)%4===0?.8:1;return [0,1,2].map(j=>mix(a[j],b[j],q)*band).concat(235);});
    draw(i=>m[i+1]>110?[f[i],f[i+1],f[i+2],255]:m[i+1]>50?[255,240,194,255]:[7,31,48,i%(4*w)<8||i<w*32||i>w*(h-8)*4||i%(4*w)>w*4-9?150:70]);
    sheen={cv:draw(i=>[0,0,0,0]),m,w,h}; layers.forEach((l,i)=>l.style.setProperty('--i',i)); stack.classList.add('is-ready'); shine(0); apart();
  }
  function shine(t) {
    const {cv,m}=sheen, w=150, h=100; if (cv.width!==w) {cv.width=w;cv.height=h;} const g=cv.getContext('2d'), d=g.createImageData(w,h);
    for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
      const j=(y*4*sheen.w+x*4)*4, n=m[j]/255, k=mix(.32,.17,n); let X=x*k, Y=y*k, v=0;
      for (let i=0;i<3;i++) {X+=sin(Y*1.3+t*.6+i)*.55;Y+=cos(X*1.2-t*.5+i*2)*.55;v+=(1-abs(sin(X+cos(Y+t*.4))))**5;X*=1.45;Y*=1.45;}
      const i=(y*w+x)*4; d.data[i]=215;d.data[i+1]=250;d.data[i+2]=235;d.data[i+3]=min(255,20+v/3*(120+m[j+2])*1.7);
    }
    g.putImageData(d,0,0);
  }
  function apart() {
    const r=made.getBoundingClientRect(), calm=still(), p=calm?1:step(.02,.55,r.height>innerHeight*1.3?through(made):clamp((innerHeight*.75-stack.getBoundingClientRect().top)/innerHeight));
    stack.style.setProperty('--apart',p.toFixed(3)); if (lit<0) parts.forEach((l,i)=>l.classList.toggle('is-on',p>.12+i*.22));
  }
  parts.forEach((l,i)=>{const on=()=>{lit=i;stack.classList.add('has-pick');parts.forEach((x,j)=>x.classList.toggle('is-on',i===j));layers.forEach((x,j)=>x.classList.toggle('is-pick',i===j));}, off=()=>{lit=-1;stack.classList.remove('has-pick');layers.forEach(x=>x.classList.remove('is-pick'));apart();};
    l.addEventListener('pointerenter',e=>{if (e.pointerType==='mouse') on();}); l.addEventListener('pointerleave',e=>{if (e.pointerType==='mouse') off();}); l.addEventListener('click',e=>{if (e.pointerType!=='mouse') lit===i?off():on();});});
  new IntersectionObserver((l,o)=>l.forEach(e=>{if (e.isIntersecting) {o.disconnect();split();}}),{rootMargin:'80% 0px'}).observe(made);
  addEventListener('scroll',apart,{passive:true}); let beat=0;
  actors.push(dt=>{
    const r=made.getBoundingClientRect(); if (r.bottom<0 || r.top>innerHeight || !sheen) return; beat+=dt; const fine=mouse.type==='mouse'&&performance.now()-mouse.at<4000, e=1-exp(-dt*3);
    ax+=((fine?mouse.x:sin(beat*.4)*.5)-ax)*e; ay+=((fine?mouse.y:cos(beat*.3)*.4)-ay)*e; stack.style.setProperty('--tx',ax.toFixed(3)); stack.style.setProperty('--ty',ay.toFixed(3));
    if ((sheen.wait=(sheen.wait||0)+dt)>.05) {sheen.wait=0;shine(beat);}
  });

  /* ==== Every dive, one after the other. The scroll swims through them. ==== */
  (() => {
    const el=$('.about-log'), cv=$('canvas',el), k=cv.getContext('2d',{alpha:false}), say=$('.about-log-say'), bar=$('.about-log-time input'), years=$('.about-log-time div'), T=['when','line','stats'].map(n=>$('.about-log-'+n)), h3=$('h3',say), a=$('a',say);
    const D=JSON.parse($('script',el).textContent).map(r=>({id:r[0],title:r[1],place:r[2],when:r[3],ft:r[4],min:r[5],f:r[6],reg:r[7],real:r[8],shot:r[9],p:r[10],line:r[11]})), N=D.length;
    const INK={lakes:[130,217,164],roatan:[255,140,73],bayahibe:[255,240,194],dominica:[96,205,240]}, FT=.44, GAP=30, AHEAD=72;
    const shots=new Image(); let W=0, H=0, q=1, on=false, z=0, cx=0, cy=14, now=-1, t=0, trace=0, over=null, bub=[], live=false, lean=1, zoom=1, tick=0, lag=16, seen=0;
    for (const d of D) {d.pts=[];for (let i=0;i<d.p.length;i+=2) d.pts.push([d.p[i],d.p[i+1]]);d.end=d.pts[d.pts.length-1][0];d.low=d.pts.reduce((m,p)=>p[1]>m[1]?p:m);}
    const at=(d,m)=>{let i=1;while (i<d.pts.length-1&&d.pts[i][0]<m) i++;const [a,b]=d.pts[i-1],[c,e]=d.pts[i];return mix(b,e,clamp((m-a)/((c-a)||1)));};
    bar.max=N-1; let y0=''; D.forEach((d,i)=>{const y=d.when.slice(0,4);if (y!==y0) {y0=y;const s=document.createElement('span');s.textContent=y;s.style.left=i/(N-1)*100+'%';years.append(s);}});
    const day=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
    function tell(i) {
      if (i===now) return; now=i; const d=D[i]; T[0].textContent=day.format(new Date(d.when+'T12:00Z')); h3.textContent=d.title; T[1].textContent=d.line;
      T[2].textContent=''; for (const v of [d.place,[d.ft+' ft',d.min+' min',d.f&&d.f+'°F'].filter(Boolean).join(' · '),!d.real&&'The line is a sketch. The numbers are real.']) if (v) {const s=document.createElement('span');s.textContent=v;T[2].append(s);}
      a.href=el.dataset.dive+d.id; bar.value=i; bar.setAttribute('aria-valuetext',`${d.title}, ${day.format(new Date(d.when+'T12:00Z'))}, ${d.ft} feet`); trace=0;
    }
    function size() {const r=cv.getBoundingClientRect();q=min(devicePixelRatio||1,1.75)*(level<.6?.7:1)*lean;W=r.width;H=r.height;cv.width=round(W*q);cv.height=round(H*q);if (still()) paint(0);}
    // The swim rests at each dive, then moves on to the next.
    const spot=()=>{const v=clamp(through(el)*1.04-.02)*(N-1), n=floor(v);return n+step(.28,.72,v-n);};
    function flag(x,y,s) {
      k.lineCap='round'; k.strokeStyle='#fff0c2'; k.lineWidth=max(1.5,s*.07); k.beginPath(); k.moveTo(x,y); k.lineTo(x,y-s*1.75); k.stroke();
      const w=s*1.25, h=s*.95, n=14; for (let i=0;i<n;i++) {
        const u=i/n, wob=v=>sin(v*5-t*4)*s*.07*v, X=x+u*w, Y=y-s*1.72+wob(u), c=w/n+1; k.fillStyle='#d3222a'; k.fillRect(X,Y,c,h);
        const m=(u+.5/n)*h, b=h*.15; k.fillStyle='#fff'; k.beginPath(); const l=u*h, r=(u+1/n)*h; k.moveTo(X,Y+clamp(l-b,0,h)); k.lineTo(X+c,Y+clamp(r-b,0,h)); k.lineTo(X+c,Y+clamp(r+b,0,h)); k.lineTo(X,Y+clamp(l+b,0,h)); k.fill();
      }
      k.fillStyle='#e85d18'; k.beginPath(); k.ellipse(x,y,s*.34,s*.2,0,0,TAU); k.fill();
    }
    function paint(dt) {
      if (!W) return; t+=dt*pace; const calm=still(), wide=W>820, goal=calm?+bar.value:spot(); z+=(goal-z)*(calm?1:1-exp(-dt*7)); const i=clamp(round(z),0,N-1); tell(i);
      const d=D[i], F=min(H*.92,W*(wide?.62:1.12))*zoom, hor=H*(wide?.46:.355), e=calm?1:1-exp(-dt*2.2), fine=!calm&&mouse.type==='mouse'&&performance.now()-mouse.at<4000;
      cx+=((d.low[0]-d.end/2)*(wide?.25:.6)+(fine?mouse.x*7:sin(t*.3)*2)-cx)*e; zoom+=(1-clamp((d.ft-60)/200)-zoom)*e;
      // The flag stays below the header and the heading.
      cy+=(min((d.ft*FT+(wide?19:15))*.5,(hor-(wide?98:150))*AHEAD/F-6.5)+(fine?mouse.y*2:0)-cy)*e;
      k.setTransform(q,0,0,q,0,0); const bg=k.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#0a5f7c'); bg.addColorStop(.45,'#083f58'); bg.addColorStop(1,'#051825'); k.fillStyle=bg; k.fillRect(0,0,W,H);
      const cam=z*GAP-AHEAD, last=min(N-1,i+round((wide?13:9)*lean)), PX=(x,s)=>W*(wide?.66:.5)+(x-cx)*s, PY=(y,s)=>hor+(y-cy)*s; over=null;
      for (let j=last;j>=0;j--) {
        const dz=j*GAP-cam; if (dz<AHEAD-29) break; const b=D[j], s=F/dz, ink=INK[b.reg], far=clamp(dz/(GAP*13)), show=clamp((dz-AHEAD+29)/14)*(1-far*far), here=j===i, x0=-b.end/2, c=ink.join();
        const X=m=>PX(x0+m,s), Y=f=>PY(f*FT,s), top=Y(0);
        k.globalAlpha=show; k.strokeStyle=`rgba(${c},.28)`; k.lineWidth=max(.6,s*.05); k.beginPath(); for (let g=0;g<=24;g++) {const wx=-90+g*7.5;k.lineTo(PX(wx,s),top+sin(wx*.35+j+t*1.4)*s*.22);} k.stroke();
        const line=()=>{b.pts.forEach(([m,f],n)=>n?k.lineTo(X(m),Y(f)):k.moveTo(X(m),Y(f)));};
        const deep=Y(b.ft), fill=k.createLinearGradient(0,top,0,max(deep,top+2)); fill.addColorStop(0,`rgba(${c},.05)`); fill.addColorStop(1,`rgba(${c},${here?.34:.2})`);
        k.beginPath(); line(); k.closePath(); k.fillStyle='rgba(5,38,55,.55)'; k.fill(); k.fillStyle=fill; k.fill();
        k.lineJoin='round'; if (!b.real) k.setLineDash([s*.9,s*.8]);
        k.beginPath(); line(); k.strokeStyle=`rgba(${c},.18)`; k.lineWidth=max(2,s*1.3); if (lean>.7&&(here||dz<GAP*5)) k.stroke(); k.strokeStyle=`rgba(${c},${here?1:.75})`; k.lineWidth=max(1,s*(here?.34:.22)); k.stroke(); k.setLineDash([]);
        // Each dive carries a photo, hung from its deepest point.
        if (b.shot>=0 && shots.naturalWidth) {
          const pw=(wide?26:24)*s, ph=pw*.75, px=X(b.low[0]), py=Y(b.low[1])+s*3, sw=calm?0:sin(t*.8+j)*.035; k.save(); k.translate(px,py-s*3); k.rotate(sw); k.strokeStyle=`rgba(${c},.8)`; k.lineWidth=max(.5,s*.1); k.beginPath(); k.moveTo(0,0); k.lineTo(0,s*3); k.stroke();
          const m=max(1.5,s*.5); k.fillStyle='#f7f7ed'; k.fillRect(-pw/2-m,s*3-m,pw+m*2,ph+m*2); k.drawImage(shots,b.shot%8*256,(b.shot>>3)*192,256,192,-pw/2,s*3,pw,ph); if (!here) {k.fillStyle=`rgba(5,38,55,${.25+far*.4})`;k.fillRect(-pw/2-m,s*3-m,pw+m*2,ph+m*2);} k.restore();
        }
        if (here) {
          k.globalAlpha=1; const r=cv.getBoundingClientRect(), mx=mouse.cx-r.left, my=mouse.cy-r.top, m0=(mx-X(0))/s, hot=fine&&m0>=0&&m0<=b.end&&my>top-20&&my<max(deep+30,top+80);
          trace=hot?m0/b.end:calm?b.low[0]/b.end:(trace+dt*pace/9)%1; const m=trace*b.end, f=at(b,m), x=X(m), y=Y(f);
          flag(X(0)-s*3,top,s*3.6);
          const glow=k.createRadialGradient(x,y,0,x,y,s*4); glow.addColorStop(0,'rgba(255,255,255,.85)'); glow.addColorStop(.25,`rgba(${c},.55)`); glow.addColorStop(1,`rgba(${c},0)`); k.fillStyle=glow; k.beginPath(); k.arc(x,y,s*4,0,TAU); k.fill(); k.fillStyle='#fff'; k.beginPath(); k.arc(x,y,max(3,s*.55),0,TAU); k.fill();
          const fs=wide?15:13, txt=`${round(f)} ft`; k.font=`600 ${fs}px "IBM Plex Mono",monospace`; const tw=k.measureText(txt).width+16, tx=clamp(x+14,8,W-tw-8), ty=y-34; k.fillStyle='#071f30'; k.beginPath(); k.roundRect(tx,ty,tw,fs+12,4); k.fill(); k.fillStyle='#fff0c2'; k.textBaseline='middle'; k.fillText(txt,tx+8,ty+(fs+12)/2+1);
          if (!calm && f>2 && random()<dt*7) bub.push({x,y,r:1+random()*3.4,q:random()*TAU,top});
        }
      }
      k.globalAlpha=.8; k.strokeStyle='#e1f8ff'; k.lineWidth=1.2; bub=bub.filter(b=>b.y>b.top); for (const b of bub) {b.y-=dt*(55+b.r*16);b.x+=sin(t*5+b.q)*.4;k.beginPath();k.arc(b.x,b.y,b.r,0,TAU);k.stroke();} k.globalAlpha=1;
      if (!live) {live=true;el.classList.add('is-live');}
    }
    bar.addEventListener('input',()=>{
      if (still()) {paint(0);return;} const r=el.getBoundingClientRect(), d=r.height-innerHeight; scrollTo({top:scrollY+r.top+d*clamp((+bar.value/(N-1)+.02)/1.04),behavior:'instant'});
    });
    new IntersectionObserver((l,o)=>l.forEach(e=>{if (e.isIntersecting) {o.disconnect();shots.onload=()=>{if (still()) paint(0);};shots.src=el.dataset.shots;}}),{rootMargin:'150% 0px'}).observe(el);
    new IntersectionObserver(l=>l.forEach(e=>{on=e.isIntersecting;if (on && !W) size();})).observe(cv);
    // A slow computer gets a smaller picture and fewer dives in the distance.
    const ease=()=>{const n=performance.now(), d=n-tick; tick=n; if (d>400) {seen=0;return;} lag+=(d-lag)*.06; if (++seen>45&&lag>27&&lean>.9) {lean*=.72;seen=0;lag=16;size();}};
    actors.push(dt=>{if (on) {ease();paint(dt);}}); addEventListener('resize',()=>setTimeout(size,140)); addEventListener('dffl:motion',()=>setTimeout(size,60)); reduce.addEventListener('change',()=>setTimeout(size,60)); tell(0); size();
  })();

  addEventListener('dffl:motion',wake); reduce.addEventListener('change',wake); document.addEventListener('visibilitychange',()=>{prev=performance.now();run();});
  (document.fonts?.ready||Promise.resolve()).then(()=>{scenes.forEach(s=>s.size());wake();}); wake();
})();
