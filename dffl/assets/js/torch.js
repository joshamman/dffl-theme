/**
 * A dark reef and a dive light. On lighting guides it reads the lights from the article's own
 * comparison table, so the numbers can never differ. On the missing page it is just a light.
 */
(() => {
  'use strict';
  const article=document.querySelector('.dffl-reading .dffl-comparison'), lost=document.querySelector('.torch-lost');
  const kit=window.dffl?.kit, {tan,cos,sin,PI,log10,min,max,hypot,round}=Math, TAU=PI*2;
  if (!kit || !(article||lost)) return;
  const clamp=(v,a=0,b=1)=>min(b,max(a,v)), T=(tag,cls,text)=>{const e=document.createElement(tag);if (cls) e.className=cls;if (text) e.textContent=text;return e;};
  const lights=[];
  if (!lost) {
    const table=article.querySelector('table'), heads=[...table.querySelectorAll('thead th')].map(t=>t.textContent.toLowerCase()), L=heads.findIndex(t=>/lumen/.test(t)), B=heads.findIndex(t=>/beam/.test(t));
    if (L<0||B<0) return;
    for (const row of table.querySelectorAll('tr')) {
      const cells=[...row.cells].map(c=>c.textContent.trim()); if (row.closest('thead')||cells.length<=max(L,B)) continue;
      const beams=[...cells[B].matchAll(/(\d+)\s*°\s*(flood|spot)?/gi)].map(m=>[+m[1],(m[2]||'').toLowerCase()]);
      const modes=[...cells[L].matchAll(/(\d[\d,]*\d)\s*(?:on\s+)?(turbo|high|flood|spot)?/gi)].map(m=>({lm:+m[1].replace(/,/g,''),name:(m[2]||'').toLowerCase()}));
      modes.forEach(m=>{m.angle=(beams.find(b=>b[1]&&b[1]===m.name)||beams[0]||[])[0];});
      if (modes.length && modes.every(m=>m.angle>0&&m.angle<180&&m.lm>0)) lights.push({name:cells[0],modes});
    }
    if (lights.length<2) return;
  }
  const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), still=()=>reduce.matches||root.dataset.paused==='true'||root.dataset.motion==='off';
  const box=T('section','torch'+(lost?' is-lost-reef':'')), view=T('div','torch-view'), canvas=T('canvas'); canvas.tabIndex=0; canvas.setAttribute('role','img'); view.append(canvas);
  let w=0,h=0,ratio=1,x=0,y=0,X=0,Y=0,R=90,E=.8,held=-1e5,seen=false,frame=0,prev=0,t=0;
  let light=lights[0], mode=light?.modes[0]||{lm:9000,angle:30}, murky=false, readout;
  if (!lost) {
    const head=T('div','torch-panel'), title=T('h3','','Try the lights in the dark'); title.id='torch-title'; box.setAttribute('aria-labelledby','torch-title');
    head.append(title,T('p','','Pick a light and shine it on the reef.'));
    const group=(label)=>{const g=T('div','torch-choices');g.setAttribute('role','group');g.setAttribute('aria-label',label);return g;};
    const names=group('Light'), levels=group('Setting'), water=group('Water'); readout=T('p','torch-readout'); readout.setAttribute('aria-live','polite');
    const button=(text,on,fn)=>{const b=T('button','',text);b.type='button';b.setAttribute('aria-pressed',String(on));b.addEventListener('click',fn);return b;};
    const fill=()=>{
      [...names.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(lights[i]===light)));
      levels.replaceChildren(...(light.modes.length>1?light.modes.map(m=>button(m.name[0].toUpperCase()+m.name.slice(1),m===mode,()=>{mode=m;fill();levels.children[light.modes.indexOf(m)].focus();})):[])); levels.hidden=light.modes.length<2;
      [...water.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===murky)));
      const wide=2*10*tan(mode.angle*PI/360); readout.replaceChildren(T('strong','',mode.lm.toLocaleString('en-US')+' lumens, '+mode.angle+'° beam'),document.createTextNode(' Ten feet away, that lights a circle about '+(wide<10?wide.toFixed(1):round(wide))+' feet across.'));
      canvas.setAttribute('aria-label','A dark reef lit by the '+light.name+' at '+mode.lm.toLocaleString('en-US')+' lumens with a '+mode.angle+' degree beam in '+(murky?'murky':'clear')+' water. Arrow keys move the light.'); wake();
    };
    lights.forEach(l=>names.append(button(l.name,false,()=>{light=l;mode=l.modes[0];fill();}))); ['Clear water','Murky water'].forEach((text,i)=>water.append(button(text,!i,()=>{murky=!!i;fill();})));
    const row=T('div','torch-row'); row.append(levels,water);
    const foot=T('div','torch-panel torch-foot'); foot.append(names,row,readout,T('small','','A drawing worked out from the numbers in the table above. A real light also has hot spots and spill, and water soaks up some of the light.'));
    box.append(head,view,foot); const after=article.nextElementSibling; (after?.tagName==='P'?after:article).after(box); fill();
  } else {box.append(view);canvas.setAttribute('aria-label','A dark reef lit by one dive light. Arrow keys move the light.');lost.append(box);}

  /* ---- The scene, painted once in daylight and once in the dark ---- */
  const k=canvas.getContext('2d'), day=T('canvas'), dark=T('canvas'), beam=T('canvas'), specks=Array.from({length:150},(_,i)=>[(i*.6180339)%1,(i*.7548776)%1,.6+(i*7%10)/7,i]);
  function scene(c,lit) {
    c.width=round(w*ratio); c.height=round(h*ratio); const g=c.getContext('2d'), I=kit.INK, u=h/100; g.setTransform(ratio,0,0,ratio,0,0);
    const p=(a,b)=>lit?a:b, calm=()=>0, floor=v=>{const q=v/(h*1.9);return 80+5*sin(q*3+1)+3*sin(q*7);}, many=max(1,w/(h*1.9));
    g.fillStyle=p('#0d6f86','#03141f'); g.fillRect(0,0,w,h);
    const ledge=(base,amp,f,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,h);for (let i=0;i<=w+10;i+=10) g.lineTo(i,(base+amp*sin(i/h*f)+amp*.5*sin(i/h*f*2.7+2))*u);g.lineTo(w,h);g.fill();};
    ledge(38,11,2.1,p('#0a5a70','#041a27')); 
    const rnd=kit.seeded(77), palette=[I.orange,I.sea,'#b0436b',I.sun,'#7a5bb0',I.mint];
    const row=(n,base,size,shade)=>{for (let i=0;i<n*many;i++) {const q=(i+.5+(rnd()-.5)*.5)/(n*many), px=q*w, py=(base+rnd()*5)*u, s=(size+rnd()*size*.4)*u, kind=(i*3+n)%5, col=p(palette[(i+n)%6],shade);
      if (kind<2) kit.coral(g,kit.grow(200+i*31+n,1,3),px,py,s,col,calm); else if (kind===2) kit.fan(g,px,py,s*.95,col,calm);
      else if (lit) {for (const d of [-.2,.22,0]) kit.tube(g,px+d*s,py+s*.05,s*.22,s*(d?.62:.86),d*s*.15,palette[(i+n)%2*3]);} else {g.fillStyle=shade;for (const d of [-.2,.22,0]) g.fillRect(px+d*s-s*.1,py-s*(d?.6:.84),s*.2,s);}}};
    row(6,62,30,'#052030'); ledge(66,6,2.7,p('#134e63','#031722')); row(7,88,30,'#04202f');
    for (let i=0;i<9*many;i++) {const q=(i*.381966+.08)%1, fy=(12+(i*29%44))*u, s=u*(.22+(i%4)*.07), left=i%3?1:-1; g.save();g.translate(q*w,fy);g.scale(s*left,s);g.fillStyle=p([I.sun,I.cream,'#6fc7e8'][i%3],'#0a2838');g.fill(kit.FISH);if (lit) {g.fillStyle=I.navy;g.beginPath();g.arc(-13,-1.5,1.7,0,TAU);g.fill();}g.restore();}
    // Shrimp eyes glow orange in a dive light, and only then.
    if (lit) for (let i=0;i<13*many;i++) {const px=((i*.31+.13)%1)*w, py=(floor(px)-6+(i*7%16))*u; g.fillStyle='#ffb35c';for (const d of [-.55,.55]) {g.beginPath();g.arc(px+d*u,py+(i%3-1)*d*.2*u,u*.36,0,TAU);g.fill();}}
    ledge(95,2.5,3.1,p('#1d6173','#02111a'));
  }
  function size() {
    const old=w; w=view.clientWidth;h=view.clientHeight;if (!w) return;ratio=min(devicePixelRatio||1,1.6); canvas.width=beam.width=round(w*ratio);canvas.height=beam.height=round(h*ratio);
    if (!old) {x=X=w*.42;y=Y=h*.55;} else {X=min(X,w);x=min(x,w);} scene(day,true);scene(dark,false);draw(0);
  }
  function draw(dt) {
    const auto=performance.now()-held>3500 && !still(); if (auto) {X=w*(.5+.36*sin(t*.42));Y=h*(.56+.24*sin(t*.67+1));}
    const s=dt?min(1,dt*9):1; x+=(X-x)*s; y+=(Y-y)*s;
    // Everything follows from the printed numbers: how wide the cone is ten feet off, and how thinly it spreads the light.
    const half=mode.angle*PI/360, across=lost?13:w<560?8:12, wantR=max(9,tan(half)*10/across*w), candela=mode.lm/(TAU*(1-cos(half))), wantE=clamp(.36+.29*log10(candela/1300),.3,1);
    R+=(min(wantR,w*4)-R)*s; E+=(wantE-E)*s; const spread=clamp(R/(w*.5)), power=E*(murky?.80:1), b=beam.getContext('2d');
    b.setTransform(1,0,0,1,0,0); b.globalCompositeOperation='source-over'; b.clearRect(0,0,beam.width,beam.height); b.setTransform(ratio,0,0,ratio,0,0);
    const flood=R>w*.45, g=b.createRadialGradient(x,y,0,x,y,flood?w*1.05:R*1.35); g.addColorStop(0,`rgba(0,0,0,${power})`); g.addColorStop(flood?.35:.66,`rgba(0,0,0,${power*(flood?.92:.96)})`); g.addColorStop(flood?1:.78,`rgba(0,0,0,${flood?power*.45:.10*power})`); if (!flood) g.addColorStop(1,'rgba(0,0,0,0)');
    b.fillStyle=g; b.fillRect(0,0,w,h); b.globalCompositeOperation='source-in'; b.drawImage(day,0,0,w,h);
    k.setTransform(ratio,0,0,ratio,0,0); k.globalAlpha=1; k.drawImage(dark,0,0,w,h); k.drawImage(beam,0,0,w,h);
    const lit=(px,py)=>clamp((min(R,w)*1.05-hypot(px-x,py-y))/(min(R,w)*.25));
    // Bits in the water shine back. A wide beam lights far more of them.
    if (murky) {k.fillStyle='#cfe8da';k.globalAlpha=.10+.32*spread*min(1,E*1.5);k.beginPath();k.arc(x,y,min(R,w*2),0,TAU);k.fill();}
    k.fillStyle='#fff6dc'; for (const [a,c,r,i] of specks) {if (!murky && i%6) continue;const px=((a+t*.006*(1+i%3))%1)*w, py=((c+t*.004*(1+i%4))%1)*h+sin(t+i)*2, q=lit(px,py);if (q<=0) continue;k.globalAlpha=q*(murky?.85:.4);k.beginPath();k.arc(px,py,r*(murky?1.5:1),0,TAU);k.fill();}
    if (E>.8 && R<w*.2) {const c=k.createRadialGradient(x,y,0,x,y,R);c.addColorStop(0,'rgba(255,247,222,.42)');c.addColorStop(1,'rgba(255,247,222,0)');k.globalAlpha=1;k.fillStyle=c;k.beginPath();k.arc(x,y,R,0,TAU);k.fill();}
    k.globalAlpha=1; return Math.abs(X-x)+Math.abs(Y-y)+Math.abs(min(wantR,w*4)-R)+Math.abs(wantE-E)*50;
  }
  function tick(now) {frame=0;const dt=min(.05,(now-prev)/1000);prev=now;t+=still()?0:dt;const left=draw(dt);if (seen&&!document.hidden&&(!still()||left>.6)) frame=requestAnimationFrame(tick);}
  function wake() {if (!frame&&seen&&w) {prev=performance.now();frame=requestAnimationFrame(tick);}}
  const point=e=>{const r=canvas.getBoundingClientRect();X=clamp(e.clientX-r.left,0,w);Y=clamp(e.clientY-r.top,0,h);held=performance.now();wake();};
  canvas.addEventListener('pointermove',point); canvas.addEventListener('pointerdown',point);
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if (!d) return;e.preventDefault();X=clamp(X+d[0]*30,0,w);Y=clamp(Y+d[1]*30,0,h);held=performance.now()+9000;wake();});
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;if (seen&&!w) size();wake();},{rootMargin:'200px'}).observe(view); new ResizeObserver(()=>{if (w&&(view.clientWidth!==w||view.clientHeight!==h)) size();}).observe(view);
  addEventListener('dffl:motion',wake); document.addEventListener('visibilitychange',wake);
})();
