import {makeStage} from './stage.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,hook={};
let still=false;const calm=()=>still=root.dataset.motion!=='full'||root.dataset.paused==='true'||matchMedia('(prefers-reduced-motion:reduce)').matches;calm();
const marks=$$('.story [data-st]');
const ALL='all',navy=['#051824','#0a3348','#0f6070'],teal=['#06323f','#0a5f6d','#17707a'],hot=['#FFF0C2','#FFF6DC','#FFFFFF'];
const far={az:.0,el:.1,d:9.4},pov={az:0,el:.16,d:9.6,y:.3,sy:.10,ty:.12,tall:1.9};
const ST={
 start:{amb:.34,scrim:[-1,-.5,.5],lamps:[-.62,-.25,.55,-.45]},
 lit:{amb:.5,pL:1,pR:1,pw:.62,scrim:[-1,-.6,.62],lamps:[-.35,-.3,.55,-.4]},
 one:{pL:.0,pR:.42,warm:1,amb:.5,scrim:[-1,0,.7],lamps:[-.6,-.5,.42,-.44],fx:1.16,zoom:1.06},
 two:{amb:.4,pL:1,pR:1,pw:.8,scrim:[0,-1,.6],lamps:[-.42,.3,.44,.36],fx:.93,fy:.56,zoom:1.0},
 rc:{reef:0,bg:['#04141f','#0a3a4f','#125f6c']},
 fish:{pL:0,pR:.55,amb:.5,scrim:[-1,0,.75],lamps:[-.1,-.5,.5,-.4],zoom:1.22,fx:1.22,fy:.74},
 p1:{parts:ALL,cam:pov,spread:.35,amb:.45,scrim:[0,0,0]},
 p2:{parts:ALL,cam:{...pov,d:10},spread:.72,amb:.45},
 p3:{parts:ALL,cam:{...pov,d:7.4,y:-.05},spread:.72,amb:.45},
 p4:{parts:ALL,cam:{...pov,d:6.6,x:.45,y:-.05},spread:.72,amb:.42},
 p5:{parts:ALL,cam:{...pov,d:10},spread:.72,amb:.55,fish:'gone'},
 r1:{parts:ALL,cam:{az:.16,el:.12,d:4.2,x:.9,y:.1,sx:.25,ty:.14,tall:1.5},spread:.72,amb:.45,fish:'gone',env:.9},
 r2:{parts:ALL,cam:{az:.24,el:.2,d:8.4,x:.2,y:.6,sx:.23,ty:.1,tall:2},spread:.72,amb:.45,fish:'peek',pulse:1},
 r3:{parts:ALL,cam:{...pov,sx:.2,d:10.6},spread:.72,pL:1,pR:1,pw:.55},
 a0:{reef:0,bg:teal,parts:['handleL'],cam:{az:2.5,el:.42,d:5,x:-1.1,y:-.3,sx:.2,ty:.16,tall:1.5}},
 a1:{reef:0,bg:teal,parts:['tray','handleL','handleR'],cam:{az:2.72,el:.45,d:6.6,y:-.45,sx:.23,ty:.18,tall:1.7}},
 a2:{reef:0,bg:teal,parts:['tray','handleL','handleR','gopro'],cam:{az:3.5,el:.3,d:6,y:-.4,sx:.23,ty:.18,tall:1.7}},
 a3:{reef:0,bg:teal,parts:['tray','handleL','handleR','gopro','armL','armR','lampL','lampR','floatL','floatR'],cam:{az:3.62,el:.2,d:10,y:.7,sx:.23,ty:.17,tall:1.7},spread:.5,pL:.0,pR:.0},
 a4:{reef:0,bg:['#04202b','#0a4f5e','#1d7f80'],parts:ALL,cam:{az:3.14,el:.05,d:11.6,y:.62,sy:.09,ty:.15,tall:1.9},spread:.62,pL:.5,pR:.5},
 beam:{parts:ALL,cam:{...pov,sx:.21,d:11},spread:.8,amb:.4,pL:1,pR:1,pw:.3,scrim:[-1,0,.72]},
 c1:{parts:ALL,cam:{...pov,sx:.21,d:10.6},spread:.8,amb:.4,pL:1,pR:1,pw:.2,scrim:[-1,0,.72]},
 c2:{parts:ALL,cam:{...pov,sx:.21,d:10.6},spread:.8,amb:.4,pL:1,pR:1,pw:1.35,fish:'gone',scrim:[-1,0,.1]},
 hot:{reef:0,bg:hot,parts:[],fish:'gone',pL:1,pR:1},
 end:{amb:.5,pL:1,pR:1,pw:.35,scrim:[-1,-.3,.7],lamps:[-.35,-.35,.5,-.42],fish:'home'}
};
const canvas=$('.s-stage canvas');
const scout=window.dfflScout,KEY='dffl-sharp';let sharp=1;try{sharp=+sessionStorage.getItem(KEY)||1}catch{}
const stage=makeStage(canvas,{still:()=>still,base:canvas.dataset.base,quality:sharp,busy:()=>!!scout&&scout.busy(),onframe:c=>hook.draw&&hook.draw(c),
  onready(){canvas.classList.add('is-ready');dispatchEvent(new Event('dffl:story-ready'))},
  onquality(q){try{sessionStorage.setItem(KEY,q)}catch{}},
  later(steps){if(!scout){(async()=>{for(let s=steps.next();!s.done;s=steps.next())await(s.value||new Promise(r=>setTimeout(r)))})();return}const job=scout.later(steps);
    // The rig has to be ready before the first part that shows it. Getting close? Then it no longer waits for a quiet moment.
    const rigged=marks.filter(m=>ST[m.dataset.st]?.parts),first=rigged[0];if(first){scout.add(first,()=>{job.hurry=true;stage.hurry(true);return new Promise(done=>{const t=setInterval(()=>{if(stage.warm){clearInterval(t);stage.hurry(false);done()}},60)})},150,canvas.parentElement,rigged[rigged.length-1])}}});
if(!stage)dispatchEvent(new Event('dffl:story-flat'));else{
let name='start',on=null;
const tags=$$('.s-tag').map(e=>({e,in:e.dataset.in.split(' '),at:e.dataset.at,o:e.dataset.o.split(',').map(Number),l:null,a:0}));
const over=$('.s-over');tags.forEach(t=>{t.l=document.createElement('i');t.l.className='s-rod';t.c=document.createElement('i');t.c.className='s-dot';over.prepend(t.l,t.c)});
const hud=$('.s-hud');let seq=[];
const bm=$('[data-st=beam]');function beam(){const q=still?1:Math.min(1,Math.max(0,(innerHeight*.45-box.beam+scrollY)/(box.beamH-innerHeight*.75)));return{...ST.beam,spread:.05+.95*q,pw:Math.round((1-.8*q)*10)/10}}
function go(n){if(n===name&&go.done)return;go.done=1;name=n;seq.forEach(clearTimeout);seq=[];
  let s=ST[n];if(n==='start'&&on)s=ST.lit;if(n==='beam')s=beam();
  if(n==='c2'&&!still){stage.set({...ST.c1,pL:0,pR:0});say('Off');seq.push(setTimeout(()=>{stage.set({...s,flash:.85});say('100%',1)},900),setTimeout(()=>stage.set(s),1150))}
  else{stage.set(s);say(n==='c1'?'20%':n==='c2'?'100%':'',n==='c2')}
  tags.forEach(t=>{const v=t.in.includes(n);t.e.classList.toggle('is-on',v)})}
function say(t,b){hud.textContent=t?t:'';hud.classList.toggle('is-on',!!t);hud.classList.toggle('is-full',!!b)}
hook.draw=function(cur){const[W,H]=stage.size,sm=W<700;for(const t of tags){const v=t.e.classList.contains('is-on');t.a+=((v?1:0)-t.a)*(still?1:.14);if(t.a<.02){if(t.h!==0){t.h=0;t.e.style.visibility='hidden';t.l.style.opacity=t.c.style.opacity=0}continue}t.h=1;
   let p;if(t.at==='fish')p=stage.fishScreen();else{if(!stage.rig)continue;p=stage.project(stage.rig.A[t.at])}const k=sm?.5:Math.min(1,W/1440),w=t.w||(t.w=t.e.offsetWidth),h=t.ht||(t.ht=t.e.offsetHeight);
   let x=p.x+t.o[0]*k,y=p.y+t.o[1]*k;x=Math.min(W-w/2-12,Math.max(w/2+12,x));y=Math.min(H-h/2-14,Math.max(h/2+(sm?60:70),y));
   t.e.style.visibility='visible';t.e.style.opacity=t.a;t.e.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px)`;
   const ex=Math.max(x-w/2,Math.min(x+w/2,p.x)),ey=Math.max(y-h/2,Math.min(y+h/2,p.y));const dx=ex-p.x,dy=ey-p.y;t.l.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${Math.atan2(dy,dx).toFixed(4)}rad) scaleX(${(Math.hypot(dx,dy)/100).toFixed(3)})`;t.c.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;t.l.style.opacity=t.c.style.opacity=t.a}}
addEventListener('resize',()=>tags.forEach(t=>t.w=t.ht=0));document.fonts&&document.fonts.ready.then(()=>tags.forEach(t=>t.w=t.ht=0));
const pair=$('.s-pair');
// Measured once, and again when the page changes size. Scrolling only compares numbers.
let M=[],box={};function measure(){const y=scrollY,at=e=>e?e.getBoundingClientRect().top+y:0;M=marks.map(m=>[at(m),m.dataset.st]);box={pair:at(pair),beam:at(bm),beamH:bm.offsetHeight}}
let lp=null;function scroll(){const y=scrollY+innerHeight*.58;let best=M[0];for(const m of M){if(m[0]<y)best=m;else break}go(best[1]);if(name==='beam'){const b=beam();stage.set(b);say(Math.round(b.pw*10)*10+'%')}
  // The two big lights swing in on their own, moved by the graphics chip. Tied to the scroll, they shook: a tablet scrolls ahead of the page's own sums.
  if(pair){const p=still||scrollY>box.pair-innerHeight*.5;if(p!==lp){lp=p;pair.classList.toggle('is-in',p)}}
  if(scrollY>innerHeight*.16&&on===null){on=true;btn()}}
let asked=false;const soon=()=>{if(!asked){asked=true;requestAnimationFrame(()=>{asked=false;scroll()})}};
const B=$('#remote');function btn(){B.setAttribute('aria-pressed',!!on);$('span',B).textContent=on?'Turn the lights off':'Turn the lights on';root.classList.toggle('is-lit',!!on);if(name==='start'){go.done=0;go('start')}}
B.addEventListener('click',()=>{on=!on;btn();if(on&&!still&&name==='start'){stage.set({...ST.lit,pw:1,flash:.28});setTimeout(()=>{if(name==='start'&&on)stage.set(ST.lit)},160)}});
// Nothing waits for a press: the lights come on by themselves.
setTimeout(()=>{if(on===null){on=true;btn()}},still?0:2600);
const watch=()=>stage.rest(!root.classList.contains('story-live')||root.classList.contains('story-done'));new MutationObserver(watch).observe(root,{attributes:true,attributeFilter:['class']});
addEventListener('dffl:motion',()=>{calm();stage.motion();scroll()});
addEventListener('scroll',soon,{passive:true});new ResizeObserver(()=>{measure();soon()}).observe($('.story > article'));measure();stage.start();watch();go('start');scroll();
}
