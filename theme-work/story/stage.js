import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {buildRig} from './rig.js';
const V2=(x,y)=>new T.Vector2(x,y),V3=(x,y,z)=>new T.Vector3(x,y,z);
const FRAG=`precision highp float;varying vec2 v;uniform sampler2D reef,reefd,fish,fishh;uniform vec4 map;uniform float time,reefK,scrimA,flash,asp,veil;uniform vec2 scrimD;uniform vec3 L0,L1,C0,C1,bgA,bgB,bgC;uniform vec2 aim;uniform vec4 F;uniform float Fr,Ft,amb;
const float A=1.7778;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec2 fuv(vec2 q){vec2 d=q-F.xy;float c=cos(Fr),s=sin(Fr);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y)/(F.z*vec2(1.,.48));d.x*=F.w;float tail=smoothstep(-.1,.5,d.x);d.y+=sin(d.x*7.-Ft)*.055*tail*tail;return d+.5;}
float dep(vec2 q){vec2 u=q/vec2(A,1.);u=abs(u);u=1.-abs(1.-u);float d=texture2D(reefd,u).r*.42;vec2 f=fuv(q);if(f.x>.0&&f.x<1.&&f.y>0.&&f.y<1.){float a=texture2D(fish,f).a;if(a>.5)d=max(d,.25+texture2D(fishh,f).r*.07);}return d;}
vec3 lamp(vec3 P,vec3 N,vec3 L,vec3 C,float seed){if(C.r+C.g+C.b<.002)return vec3(0.);vec3 d=L-P;float r=length(d);d/=r;
  vec3 ax=normalize(vec3(aim,.16)-L);float cone=smoothstep(.30,.86,dot(-d,ax));
  float nl=max(0.,dot(N,d))*.85+.15;float sh=1.;vec3 st=(L-P)*vec3(1.)/r*.30/10.;float j=h21(gl_FragCoord.xy+seed);for(int i=1;i<10;i++){vec3 s=P+st*(float(i)+j-.5);float k=dep(s.xy)-s.z;if(k>.012&&k<.16){sh*=.73;}}
  return C*cone*nl*sh/(.10+r*r*1.25)*exp(-r*vec3(1.15,.34,.2));}
vec3 shaft(vec2 q,vec3 L,vec3 C){vec2 d=q-L.xy;float r=length(d);vec2 ax=normalize(aim-L.xy);float c=dot(d/max(r,.001),ax);float k=smoothstep(.45,1.,c)*exp(-r*2.1)/(.35+r*2.2);float n=.62+.5*ns(d*3.5+vec2(time*.05,-time*.03))+.2*ns(atan(d.y,d.x)*vec2(14.)+time*.03);return C*k*n*.085*vec3(.62,.95,1.);}
void main(){vec2 q=(v-.5)*map.xy+map.zw;
  vec3 bg=mix(bgA,bgB,smoothstep(0.,1.,v.y*.8+v.x*.25));bg+=bgC*pow(max(0.,1.-length((v-vec2(.55,.55))*vec2(asp,1.)*.8)),1.5);
  vec3 col=bg;
  if(reefK>.003){vec2 u=q/vec2(A,1.);u=abs(u);u=1.-abs(1.-u);vec3 tx=texture2D(reef,u).rgb;tx*=tx;float z=texture2D(reefd,u).r*.42;
    vec2 f=fuv(q);vec4 ft=vec4(0.);if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){ft=texture2D(fish,f);}vec3 fc=ft.rgb*ft.rgb;
    vec2 e=vec2(.0035,0.);vec3 N=normalize(vec3(-(dep(q+e.xy)-dep(q-e.xy)),-(dep(q+e.yx)-dep(q-e.yx)),.0085));
    z=mix(z,.25+texture2D(fishh,f).r*.07,step(.5,ft.a));vec3 base=mix(tx,fc*vec3(1.25,1.,.95),ft.a);
    vec3 P=vec3(q,z+.004);vec3 l=lamp(P,N,L0,C0,1.)+lamp(P,N,L1,C1,7.);
    float lum=dot(base,vec3(.3,.6,.1));vec3 a=mix(base,vec3(lum),.55)*vec3(.10,.42,.72)*amb*(.55+.9*z);
    vec3 warm=mix(vec3(dot(base,vec3(.33))),base,1.18)*vec3(1.16,1.,.86);
    vec3 s=a+warm*l;s+=shaft(q,L0,C0)+shaft(q,L1,C1);
    // specks in the water
    for(int k=0;k<3;k++){float sc=9.+float(k)*8.;vec2 g=q*sc+vec2(time*.05*float(k+1),time*(.08-.05*float(k))+float(k)*7.);vec2 id=floor(g);vec2 o=vec2(h21(id+float(k)*3.1),h21(id+9.7+float(k)))*.7+.15;float d=length(fract(g)-o);float on=step(.72,h21(id+4.4));float sp=on*smoothstep(.05+.03*h21(id),.0,d);vec3 li=C0*exp(-length(q-L0.xy)*2.6)+C1*exp(-length(q-L1.xy)*2.6)+vec3(.02,.05,.07)*amb*3.;s+=sp*li*.55;}
    s=1.-exp(-s*1.55);s=pow(max(s,0.),vec3(.4545));
    float vg=smoothstep(1.25,.25,length((v-.5)*vec2(1.25,1.)));s*=mix(.55,1.,vg);
    float sm=clamp(dot(v-.5,scrimD)+.5,0.,1.);s*=1.-scrimA*smoothstep(.35,1.,sm);
    col=mix(bg,s,reefK);}
  col=mix(col,bgA,veil);col=mix(col,vec3(1.,.992,.965),flash);col+=(h21(gl_FragCoord.xy+fract(time))-.5)*.012;gl_FragColor=vec4(col,1.);}`;
const hex=h=>{const c=new T.Color(h);c.convertLinearToSRGB();return V3(c.r,c.g,c.b)};
export function makeStage(canvas,o={}){
  const still=o.still;let R;
  try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){return null}
  R.autoClear=false;R.toneMapping=T.ACESFilmicToneMapping;const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,60);
  const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;
  const key=new T.DirectionalLight(0xfff3dc,2.2);key.position.set(3,6,5);const rim=new T.DirectionalLight(0x7fe0ff,3);rim.position.set(-5,3,-6);const fill=new T.DirectionalLight(0xffffff,1);fill.position.set(-3,1,-5);scene.add(key,rim,fill);
  const tl=new T.TextureLoader();let need=4;const load=(u)=>{const t=tl.load(u,()=>{need--;if(!need){ready=true;o.onready&&o.onready()}wake()});t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t};let ready=false;
  const b=o.base;const U={reef:{value:load(b+'reef.webp')},reefd:{value:load(b+'reef-d.webp')},fish:{value:load(b+'fish.webp')},fishh:{value:load(b+'fish-h.webp')},map:{value:new T.Vector4()},time:{value:0},reefK:{value:1},scrimA:{value:0},scrimD:{value:V2(-1,0)},flash:{value:0},veil:{value:0},asp:{value:1},L0:{value:V3()},L1:{value:V3()},C0:{value:V3()},C1:{value:V3()},bgA:{value:V3()},bgB:{value:V3()},bgC:{value:V3()},aim:{value:V2()},F:{value:new T.Vector4(1.14,.82,.74,1)},Fr:{value:0},Ft:{value:0},amb:{value:1}};
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FRAG,depthTest:false,depthWrite:false,toneMapped:false}));quad.frustumCulled=false;const qs=new T.Scene();qs.add(quad);const qc=new T.Camera();
  const live=new T.WebGLRenderTarget(384,232);const rig=buildRig(live.texture);rig.root.position.y=-1.05;scene.add(rig.root);
  const def={reef:1,amb:1,pL:0,pR:0,pw:1,spread:.55,toe:1,parts:[],fish:'home',flash:0,veil:0,scrim:[-1,0,0],bg:['#071F30','#0b3a50','#0e5c6b'],cam:{az:0,el:.1,d:9,x:0,y:0,z:0,sx:0,sy:0},env:1,warm:0,fx:1.13,fy:.8,zoom:1,lamps:'rig',pulse:0};
  let want={...def},S=null;const cur={reef:1,amb:1,pL:0,pR:0,spread:.55,flash:0,veil:0,sa:0,sdx:-1,sdy:0,az:0,el:.1,d:9,x:0,y:0,z:0,sx:0,sy:0,env:1,pulse:0,fx:1.13,fy:.8,zoom:1,power:1};const bgc=[hex('#071F30'),hex('#0b3a50'),hex('#0e5c6b')].map(v=>v.clone());
  let W=1,H=1,dpr=1,last=0,run=false,hidden=document.hidden,away=false,t=0,quality=1,slow=0;const fish={x:1.13,y:.8,vx:0,gone:0,dir:1};
  function size(){const r=canvas.parentElement.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,W<700?1.75:1.5)*quality;const mx=Math.sqrt(2.0e6/(W*H));dpr=Math.min(dpr,mx);R.setPixelRatio(dpr);R.setSize(W,H,false);cam.aspect=W/H;U.asp.value=W/H;wake()}
  const P=V3();const project=(obj,out={})=>{obj.getWorldPosition(P);P.project(cam);out.x=(P.x*.5+.5)*W;out.y=(-P.y*.5+.5)*H;out.ok=P.z<1;return out};
  function set(st){S=want={...def,...st,cam:{...def.cam,...(st.cam||{})}};wake()}
  function frame(now){if(!run||hidden||away||still()){run=false;return}requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000||.016);last=now;
    if(ready&&t>1.5&&!o.noadapt){slow=slow*.95+((now-(frame.p||now))>30?1:0)*.05;if(slow>.55&&quality>.55){quality*=.85;slow=0;size()}}frame.p=now;tick(dt)}
  function tick(dt){const sn=still();if(!sn)t+=dt;const k=(r)=>sn?1:1-Math.exp(-dt*r);const g=(n,v,r=3.2)=>{cur[n]+=(v-cur[n])*k(r)};
    const c=want.cam,tall=W/H<.8;g('reef',want.reef,4);g('amb',want.amb);g('pL',want.pL*want.pw,want.pL>cur.pL?16:11);g('pR',want.pR*want.pw,want.pR>cur.pR?16:11);g('spread',want.spread,4);g('flash',want.flash,want.flash>cur.flash?10:1.6);g('veil',want.veil);g('sa',want.scrim[2]);g('sdx',want.scrim[0]);g('sdy',want.scrim[1]);
    for(const n of['az','el','x','y','z'])g(n,c[n],2.2);g('d',c.d*(tall?(c.tall||1.9):Math.max(1,1.5/(W/H))),2.2);g('sx',tall?0:c.sx,2.4);g('sy',tall?(c.ty??.12):c.sy,2.4);g('env',want.env);g('pulse',want.pulse,6);g('fx',want.fx);g('fy',want.fy);g('zoom',want.zoom*(tall?1:1),2);g('power',want.pw,8);
    want.bg.forEach((h,i)=>{bgc[i].lerp(hex(h),k(3.4))});
    const ba=cur.az+(sn?0:Math.sin(t*.35)*.05)+(px*.10),be=cur.el+(sn?0:Math.sin(t*.27)*.02)+py*.06;cam.position.set(cur.x+Math.sin(ba)*Math.cos(be)*cur.d,cur.y+Math.sin(be)*cur.d,cur.z+Math.cos(ba)*Math.cos(be)*cur.d);cam.lookAt(cur.x,cur.y,cur.z);cam.setViewOffset(W,H,-cur.sx*W,cur.sy*H,W,H);cam.updateMatrixWorld();
    scene.environmentIntensity=.75*cur.env;key.intensity=2.4*cur.env;rim.intensity=1.2+1.8*cur.env;fill.intensity=1.2*cur.env;
    rig.step({spread:cur.spread,toe:want.toe,parts:want.parts,on:want.pL>0,power:cur.power,pulse:cur.pulse*(.35+.3*Math.sin(t*9))},dt,sn);rig.glow(cur.pL,cur.pR,cam);
    // reef framing: cover, then shift so that the fish sits where the state says
    const a=W/H;let mw,mh;if(a>1.7778){mw=1.7778;mh=1.7778/a}else{mh=1;mw=a}mw/=cur.zoom;mh/=cur.zoom;
    const cx=Math.min(1.7778-mw/2,Math.max(mw/2,tall?1.10:.889+(px*.012))),cy=Math.min(1-mh/2,Math.max(mh/2,a>1.7778?1-mh/2-.01:.5))+py*.008;U.map.value.set(mw,mh,cx,cy);
    const sxy=(x,y)=>V2((x/W-.5)*mw+cx,(.5-y/H)*mh+cy);
    const fs=tall?.44:.74;const hx=tall?1.10:cur.fx,hy=tall?.70:cur.fy;
    // the fish: home, gone (bolts left), peek
    const wg=want.fish;if(sn){fish.x=wg==='gone'?-1:hx;fish.y=hy}else{if(wg==='gone'){fish.vx+=(-3.4-fish.vx)*k(5);fish.x+=fish.vx*dt;fish.y+=.10*dt;if(fish.x<-1.2){fish.x=-1.2;fish.vx=0}fish.gone=1}else{if(fish.gone&&fish.x<cx-mw/2-.3){fish.x=cx+mw/2+.5;fish.y=hy-.04;fish.gone=0}const tx=hx+(wg==='peek'?mw*.5+.02:0);fish.vx+=((tx-fish.x)*1.9-fish.vx)*k(4);fish.x+=fish.vx*dt;fish.y+=(hy-fish.y)*k(1.5)}}
    U.Ft.value+=dt*(sn?0:3.2+Math.abs(fish.vx)*16);U.F.value.set(fish.x+(sn?0:Math.sin(t*.7)*.008),fish.y+(sn?0:Math.sin(t*.9)*.007),fs,1);U.Fr.value=(sn?0:Math.sin(t*.6)*.025)-Math.min(.25,Math.abs(fish.vx)*.03);
    // lamps in reef space
    const q0=sxy(project(rig.A.lampLLens).x,project(rig.A.lampLLens).y),q1=sxy(project(rig.A.lampRLens).x,project(rig.A.lampRLens).y);const free=want.lamps!=='rig';const fl=free?want.lamps:null;
    const a0=free?V2(cx+fl[0]*mw,cy+fl[1]*mh):q0,a1=free?V2(cx+fl[2]*mw,cy+fl[3]*mh):q1;const r=sn?1:k(free?4:9);U.L0.value.x+=(a0.x-U.L0.value.x)*r;U.L0.value.y+=(a0.y-U.L0.value.y)*r;U.L1.value.x+=(a1.x-U.L1.value.x)*r;U.L1.value.y+=(a1.y-U.L1.value.y)*r;U.L0.value.z=U.L1.value.z=.62;
    U.aim.value.set(hx-.05,hy-.12);const w=want.warm,lc=(p)=>V3(1,1-.18*w,1-.5*w).multiplyScalar(p*p*2.1+p*.55);U.C0.value.copy(lc(cur.pL));U.C1.value.copy(lc(cur.pR));
    U.time.value=t;U.reefK.value=cur.reef;U.amb.value=cur.amb;U.flash.value=cur.flash;U.veil.value=cur.veil;U.scrimA.value=cur.sa;U.scrimD.value.set(cur.sdx,cur.sdy);U.bgA.value.copy(bgc[0]);U.bgB.value.copy(bgc[1]);U.bgC.value.copy(bgc[2]);
    if(!dry&&rig.parts.gopro.visible&&(tick.n=(tick.n||0)+1)%2===0||!dry&&sn){const m=U.map.value.clone(),sv=[U.reefK.value,U.scrimA.value,U.flash.value,U.asp.value,U.veil.value];U.map.value.set(1.15,.694,fs>.5?hx-.02:1.1,Math.min(.653,hy-.05));U.reefK.value=1;U.scrimA.value=0;U.flash.value=sv[2]*.9;U.veil.value=0;R.setRenderTarget(live);R.clear();R.render(qs,qc);R.setRenderTarget(null);U.map.value.copy(m);[U.reefK.value,U.scrimA.value,U.flash.value,U.asp.value,U.veil.value]=sv}
    o.onframe&&o.onframe(cur,t,dt);if(dry)return;R.clear();R.render(qs,qc);if(want.parts.length||rigOn())R.render(scene,cam)}
  const rigOn=()=>Object.values(rig.parts).some(p=>p.userData.t>.01);
  let px=0,py=0,tx=0,ty=0;if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  function wake(){if(still()){clearTimeout(wake.t);wake.t=setTimeout(()=>{for(let i=0;i<2;i++)tick(.016)},30)}}
  function start(){size();new ResizeObserver(size).observe(canvas.parentElement);began=true;setInterval(()=>{if(run){px+=(tx-px)*.12;py+=(ty-py)*.12}},33);go()}
  document.addEventListener('visibilitychange',()=>{hidden=document.hidden;go()});
  // Draws only while somebody can see it, and never after "Pause motion".
  function go(){if(still())return wake();if(run||hidden||away||!began)return;run=true;last=frame.p=performance.now();requestAnimationFrame(frame)}let began=false;
  const rest=v=>{if(v!==away){away=v;go()}};
  let dry=false;const tickOnly=dt=>{dry=true;tick(dt);dry=false};return{tickOnly,motion:go,rest,set,start,project,rig,get cur(){return cur},get S(){return want},cam,fish,tick,get size(){return[W,H]},fishScreen(){const m=U.map.value;return{x:((U.F.value.x-m.z)/m.x+.5)*W,y:(.5-(U.F.value.y-m.w)/m.y)*H}}}
}
