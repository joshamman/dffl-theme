import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {buildRig} from './rig.js';
const V2=(x,y)=>new T.Vector2(x,y),V3=(x,y,z)=>new T.Vector3(x,y,z);
// The reef is drawn in three steps, so a phone doesn't work out every shadow for every pixel, 60 times a second:
// BAKE, once: which way each bit of reef (and fish) faces, and how high it is.
// LIGHT, every frame, small: shadows and the light in the water. Soft things, so a third of the size is enough.
// PAINT, every frame, full size: colors, which only looks the other two up.
const HEAD=`precision highp float;varying vec2 v;const float A=1.7778;uniform sampler2D reef,reefn,fish,fishn;uniform vec4 map;uniform vec2 aim;uniform vec3 L0,L1,C0,C1;uniform vec4 F;uniform float time,Fr,Ft;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 fuv(vec2 q){vec2 d=q-F.xy;float c=cos(Fr),s=sin(Fr);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y)/(F.z*vec2(1.,.48));d.x*=F.w;float tail=smoothstep(-.1,.5,d.x);d.y+=sin(d.x*7.-Ft)*.055*tail*tail;return d+.5;}
vec2 wrap(vec2 q){vec2 u=abs(q/vec2(A,1.));return 1.-abs(1.-u);}
bool inside(vec2 f){return f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.;}
float cone(vec3 P,vec3 L){return smoothstep(.30,.86,dot(normalize(P-L),normalize(vec3(aim,.16)-L)));}`;
const BAKE=`precision highp float;varying vec2 v;uniform sampler2D src,cut;uniform vec2 span;uniform float isFish;
float hh(vec2 u){float d=texture2D(src,u).r;return isFish>.5?(texture2D(cut,u).a>.5?.25+d*.07:.2):d*.42;}
void main(){vec2 g=vec2(0.);float t=0.,m=0.,w0=0.;for(int j=-6;j<=6;j++)for(int i=-6;i<=6;i++){vec2 d=vec2(i,j)*.0014;float w=exp(-dot(d,d)/.000025),h=hh(v+d/span);g+=w*d*h;t+=w*d.x*d.x;m+=w*h;w0+=w;}vec3 n=normalize(vec3(-g/t*.007,.0085));gl_FragColor=vec4(n.xy*.5+.5,m/w0*2.,1.);}`;
const LIGHT=HEAD+`float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float dep(vec2 q){float d=texture2D(reefn,wrap(q)).b*.5;vec2 f=fuv(q);if(inside(f)&&texture2D(fish,f).a>.5)d=max(d,texture2D(fishn,f).b*.5);return d;}
float shade(vec3 P,vec3 L,vec3 C,float seed){if(C.r+C.g+C.b<.002||cone(P,L)<.004)return 1.;vec3 st=(L-P)/length(L-P)*.030;float sh=1.,j=h21(gl_FragCoord.xy+seed);for(int i=1;i<10;i++){vec3 s=P+st*(float(i)+j-.5);float k=dep(s.xy)-s.z;if(k>.012&&k<.16)sh*=.73;}return sh;}
float shaft(vec2 q,vec3 L,vec3 C){if(C.r+C.g+C.b<.002)return 0.;vec2 d=q-L.xy;float r=length(d),c=dot(d/max(r,.001),normalize(aim-L.xy)),k=smoothstep(.45,1.,c);if(k<=0.)return 0.;k*=exp(-r*2.1)/(.35+r*2.2);float n=.62+.5*ns(d*3.5+vec2(time*.05,-time*.03))+.2*ns(atan(d.y,d.x)*vec2(14.)+time*.03);return sqrt(k*n*.25);}
void main(){vec2 q=(v-.5)*map.xy+map.zw;vec3 P=vec3(q,dep(q)+.004);gl_FragColor=vec4(shade(P,L0,C0,1.),shade(P,L1,C1,7.),shaft(q,L0,C0),shaft(q,L1,C1));}`;
const PAINT=HEAD+`uniform sampler2D light;uniform float reefK,scrimA,flash,asp,veil,amb;uniform vec2 scrimD;uniform vec3 bgA,bgB,bgC;
vec3 lamp(vec3 P,vec3 N,vec3 L,vec3 C,float sh){vec3 d=L-P;float r=length(d);return C*cone(P,L)*(max(0.,dot(N,d/r))*.85+.15)*sh/(.10+r*r*1.25)*exp(-r*vec3(1.15,.34,.2));}
void main(){vec2 q=(v-.5)*map.xy+map.zw;
  vec3 bg=mix(bgA,bgB,smoothstep(0.,1.,v.y*.8+v.x*.25));bg+=bgC*pow(max(0.,1.-length((v-vec2(.55,.55))*vec2(asp,1.)*.8)),1.5);
  vec3 col=bg;
  if(reefK>.003){vec2 u=wrap(q);vec3 base=texture2D(reef,u).rgb;base*=base;vec3 nz=texture2D(reefn,u).rgb;
    vec2 f=fuv(q);if(inside(f)){vec4 ft=texture2D(fish,f);base=mix(base,ft.rgb*ft.rgb*vec3(1.25,1.,.95),ft.a);nz=mix(nz,texture2D(fishn,f).rgb,step(.5,ft.a));}
    vec2 n=nz.xy*2.-1.;vec3 N=vec3(n,sqrt(max(0.,1.-dot(n,n))));float z=nz.b*.5;
    vec4 g=texture2D(light,v);vec3 P=vec3(q,z+.004);vec3 l=lamp(P,N,L0,C0,g.r)+lamp(P,N,L1,C1,g.g);
    float lum=dot(base,vec3(.3,.6,.1));vec3 a=mix(base,vec3(lum),.55)*vec3(.10,.42,.72)*amb*(.55+.9*z);
    vec3 warm=mix(vec3(dot(base,vec3(.33))),base,1.18)*vec3(1.16,1.,.86);
    vec3 s=a+warm*l+(C0*g.b*g.b+C1*g.a*g.a)*.34*vec3(.62,.95,1.);
    // specks in the water
    vec3 near=C0*exp(-length(q-L0.xy)*2.6)+C1*exp(-length(q-L1.xy)*2.6)+vec3(.02,.05,.07)*amb*3.;
    for(int k=0;k<2;k++){float sc=9.+float(k)*12.;vec2 g2=q*sc+vec2(time*.05*float(k+1),time*(.08-.05*float(k))+float(k)*7.);vec2 id=floor(g2);float on=step(.68,h21(id+4.4));if(on>0.){vec2 o=vec2(h21(id+float(k)*3.1),h21(id+9.7+float(k)))*.7+.15;s+=smoothstep(.05+.03*h21(id),.0,length(fract(g2)-o))*near*.55;}}
    s=1.-exp(-s*1.55);s=pow(max(s,0.),vec3(.4545));
    float vg=smoothstep(1.25,.25,length((v-.5)*vec2(1.25,1.)));s*=mix(.55,1.,vg);
    float sm=clamp(dot(v-.5,scrimD)+.5,0.,1.);s*=1.-scrimA*smoothstep(.35,1.,sm);
    col=mix(bg,s,reefK);}
  col=mix(col,bgA,veil);col=mix(col,vec3(1.,.992,.965),flash);col+=(h21(gl_FragCoord.xy+fract(time))-.5)*.012;gl_FragColor=vec4(col,1.);}`;
const seen={},hex=h=>{if(!seen[h]){const c=new T.Color(h);c.convertLinearToSRGB();seen[h]=V3(c.r,c.g,c.b)}return seen[h]};
export function makeStage(canvas,o={}){
  const still=o.still;let R;
  try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){return null}
  R.autoClear=false;R.toneMapping=T.ACESFilmicToneMapping;const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,60);
    const key=new T.DirectionalLight(0xfff3dc,2.2);key.position.set(3,6,5);const rim=new T.DirectionalLight(0x7fe0ff,3);rim.position.set(-5,3,-6);const fill=new T.DirectionalLight(0xffffff,1);fill.position.set(-3,1,-5);scene.add(key,rim,fill);
  const tl=new T.TextureLoader();tl.setCrossOrigin(null);let need=4,ready=false;const load=u=>{const t=tl.load(u,()=>{if(!--need){ready=true;begin()}});t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t};
  const b=o.base,reefd=load(b+'reef-d.webp'),fishh=load(b+'fish-h.webp'),small=(w,h)=>new T.WebGLRenderTarget(w,h,{depthBuffer:false}),RN=small(1024,576),FN=small(512,256),LT=small(8,8),LS=small(128,78);
  const U={reef:{value:load(b+'reef.webp')},fish:{value:load(b+'fish.webp')},reefn:{value:RN.texture},fishn:{value:FN.texture},light:{value:LT.texture},map:{value:new T.Vector4()},time:{value:0},reefK:{value:1},scrimA:{value:0},scrimD:{value:V2(-1,0)},flash:{value:0},veil:{value:0},asp:{value:1},L0:{value:V3()},L1:{value:V3()},C0:{value:V3()},C1:{value:V3()},bgA:{value:V3()},bgB:{value:V3()},bgC:{value:V3()},aim:{value:V2()},F:{value:new T.Vector4(1.14,.82,.74,1)},Fr:{value:0},Ft:{value:0},amb:{value:1}};
  const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mat=(f,u)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false}),paint=mat(PAINT,U),light=mat(LIGHT,U),BU={src:{value:null},cut:{value:null},span:{value:V2(1,1)},isFish:{value:0}},bake=mat(BAKE,BU);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),paint);quad.frustumCulled=false;const qs=new T.Scene();qs.add(quad);const qc=new T.Camera();
  const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,qc);R.setRenderTarget(null)};let baked=0;
  function bakeAll(fs){baked=fs;BU.src.value=reefd;BU.span.value.set(1.7778,1);BU.isFish.value=0;pass(bake,RN);BU.src.value=fishh;BU.cut.value=U.fish.value;BU.span.value.set(fs,fs*.48);BU.isFish.value=1;pass(bake,FN)}
  const live=new T.WebGLRenderTarget(384,232);let rig=null,cold=[];
  const def={reef:1,amb:1,pL:0,pR:0,pw:1,spread:.55,toe:1,parts:[],fish:'home',flash:0,veil:0,scrim:[-1,0,0],bg:['#071F30','#0b3a50','#0e5c6b'],cam:{az:0,el:.1,d:9,x:0,y:0,z:0,sx:0,sy:0},env:1,warm:0,fx:1.13,fy:.8,zoom:1,lamps:'rig',pulse:0};
  let want={...def},S=null;const cur={reef:1,amb:1,pL:0,pR:0,spread:.55,flash:0,veil:0,sa:0,sdx:-1,sdy:0,az:0,el:.1,d:9,x:0,y:0,z:0,sx:0,sy:0,env:1,pulse:0,fx:1.13,fy:.8,zoom:1,power:1};const bgc=[hex('#071F30'),hex('#0b3a50'),hex('#0e5c6b')].map(v=>v.clone());
  let up=false,W=1,H=1,dpr=1,last=0,run=false,hidden=document.hidden,away=false,t=0,quality=o.quality||1,slow=0,good=0,tried=0,base=16.7;const fish={x:1.13,y:.8,vx:0,gone:0,dir:1};
  function size(){const r=canvas.parentElement.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,W<700?1.75:1.5)*quality;const mx=Math.sqrt((W<700?1.1e6:1.9e6)/(W*H))*quality;dpr=Math.min(dpr,mx);R.setPixelRatio(dpr);R.setSize(W,H,false);LT.setSize(Math.ceil(W*dpr/3),Math.ceil(H*dpr/3));cam.aspect=W/H;U.asp.value=W/H;wake()}
  const P=V3();const project=(obj,out={})=>{obj.getWorldPosition(P);P.project(cam);out.x=(P.x*.5+.5)*W;out.y=(-P.y*.5+.5)*H;out.ok=P.z<1;return out};
  function set(st){S=want={...def,...st,cam:{...def.cam,...(st.cam||{})}};wake()}
  function frame(now){if(!run||hidden||away||still()){run=false;return}requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000||.016);last=now;
    const gap=now-(frame.p||now);if(ready&&t>1&&gap>0&&gap<400){base+=(Math.min(gap,base)-base)*.3+.01;if(base>34)base=34;slow=slow*.94+(gap>base*1.55?.06:0);good=gap>base*1.55?0:good+gap;
      // Fewer pixels at the first signs of trouble. More again after a calm while, and only once if that didn't hold.
      if(slow>.3&&quality>.5){quality=Math.max(.5,quality*.82);slow=good=0;if(up)tried++;up=false;size();o.onquality&&o.onquality(quality)}
      else if(good>6000&&quality<1&&tried<1&&!o.busy()){quality=Math.min(1,quality/.82);good=0;up=true;size()}}frame.p=now;tick(dt)}
  function tick(dt){const sn=still();if(!sn)t+=dt;const k=(r)=>sn?1:1-Math.exp(-dt*r);const g=(n,v,r=3.2)=>{cur[n]+=(v-cur[n])*k(r)};
    const c=want.cam,tall=W/H<.8;g('reef',want.reef,4);g('amb',want.amb);g('pL',want.pL*want.pw,want.pL>cur.pL?16:11);g('pR',want.pR*want.pw,want.pR>cur.pR?16:11);g('spread',want.spread,4);g('flash',want.flash,want.flash>cur.flash?10:1.6);g('veil',want.veil);g('sa',want.scrim[2]);g('sdx',want.scrim[0]);g('sdy',want.scrim[1]);
    for(const n of['az','el','x','y','z'])g(n,c[n],2.2);g('d',c.d*(tall?(c.tall||1.9):Math.max(1,1.5/(W/H))),2.2);g('sx',tall?0:c.sx,2.4);g('sy',tall?(c.ty??.12):c.sy,2.4);g('env',want.env);g('pulse',want.pulse,6);g('fx',want.fx);g('fy',want.fy);g('zoom',want.zoom*(tall?1:1),2);g('power',want.pw,8);
    want.bg.forEach((h,i)=>{bgc[i].lerp(hex(h),k(3.4))});
    const ba=cur.az+(sn?0:Math.sin(t*.35)*.05)+(px*.10),be=cur.el+(sn?0:Math.sin(t*.27)*.02)+py*.06;cam.position.set(cur.x+Math.sin(ba)*Math.cos(be)*cur.d,cur.y+Math.sin(be)*cur.d,cur.z+Math.cos(ba)*Math.cos(be)*cur.d);cam.lookAt(cur.x,cur.y,cur.z);cam.setViewOffset(W,H,-cur.sx*W,cur.sy*H,W,H);cam.updateMatrixWorld();
    scene.environmentIntensity=.75*cur.env;key.intensity=2.4*cur.env;rim.intensity=1.2+1.8*cur.env;fill.intensity=1.2*cur.env;
    if(rig){rig.step({spread:cur.spread,toe:want.toe,parts:want.parts,on:want.pL>0,power:cur.power,pulse:cur.pulse*(.35+.3*Math.sin(t*9))},dt,sn);rig.glow(cur.pL,cur.pR,cam)}
    // reef framing: cover, then shift so that the fish sits where the state says
    const a=W/H;let mw,mh;if(a>1.7778){mw=1.7778;mh=1.7778/a}else{mh=1;mw=a}mw/=cur.zoom;mh/=cur.zoom;
    const cx=Math.min(1.7778-mw/2,Math.max(mw/2,tall?1.10:.889+(px*.012))),cy=Math.min(1-mh/2,Math.max(mh/2,a>1.7778?1-mh/2-.01:.5))+py*.008;U.map.value.set(mw,mh,cx,cy);
    const sxy=(x,y)=>V2((x/W-.5)*mw+cx,(.5-y/H)*mh+cy);
    const fs=tall?.44:.74;const hx=tall?1.10:cur.fx,hy=tall?.70:cur.fy;
    // the fish: home, gone (bolts left), peek
    const wg=want.fish;if(sn){fish.x=wg==='gone'?-1:hx;fish.y=hy}else{if(wg==='gone'){fish.vx+=(-3.4-fish.vx)*k(5);fish.x+=fish.vx*dt;fish.y+=.10*dt;if(fish.x<-1.2){fish.x=-1.2;fish.vx=0}fish.gone=1}else{if(fish.gone&&fish.x<cx-mw/2-.3){fish.x=cx+mw/2+.5;fish.y=hy-.04;fish.gone=0}const tx=hx+(wg==='peek'?mw*.5+.02:0);fish.vx+=((tx-fish.x)*1.9-fish.vx)*k(4);fish.x+=fish.vx*dt;fish.y+=(hy-fish.y)*k(1.5)}}
    U.Ft.value+=dt*(sn?0:3.2+Math.abs(fish.vx)*16);U.F.value.set(fish.x+(sn?0:Math.sin(t*.7)*.008),fish.y+(sn?0:Math.sin(t*.9)*.007),fs,1);U.Fr.value=(sn?0:Math.sin(t*.6)*.025)-Math.min(.25,Math.abs(fish.vx)*.03);
    // lamps in reef space
    const free=want.lamps!=='rig'||!rig;let q0,q1;if(!free){const a=project(rig.A.lampLLens);q0=sxy(a.x,a.y);const b=project(rig.A.lampRLens);q1=sxy(b.x,b.y)}const fl=free?(want.lamps==='rig'?[-.3,.3,.3,.3]:want.lamps):null;
    const a0=free?V2(cx+fl[0]*mw,cy+fl[1]*mh):q0,a1=free?V2(cx+fl[2]*mw,cy+fl[3]*mh):q1;const r=sn?1:k(free?4:9);U.L0.value.x+=(a0.x-U.L0.value.x)*r;U.L0.value.y+=(a0.y-U.L0.value.y)*r;U.L1.value.x+=(a1.x-U.L1.value.x)*r;U.L1.value.y+=(a1.y-U.L1.value.y)*r;U.L0.value.z=U.L1.value.z=.62;
    U.aim.value.set(hx-.05,hy-.12);const w=want.warm,lc=(p)=>V3(1,1-.18*w,1-.5*w).multiplyScalar(p*p*2.1+p*.55);U.C0.value.copy(lc(cur.pL));U.C1.value.copy(lc(cur.pR));
    U.time.value=t;U.reefK.value=cur.reef;U.amb.value=cur.amb;U.flash.value=cur.flash;U.veil.value=cur.veil;U.scrimA.value=cur.sa;U.scrimD.value.set(cur.sdx,cur.sdy);U.bgA.value.copy(bgc[0]);U.bgB.value.copy(bgc[1]);U.bgC.value.copy(bgc[2]);
    o.onframe&&o.onframe(cur,t,dt);if(dry||!ready)return;if(baked!==fs)bakeAll(fs);
    const reefOn=cur.reef>.003&&cur.veil<.99;
    if(rig&&rig.parts.gopro.visible&&((tick.n=(tick.n||0)+1)%3===0||sn)){const m=U.map.value.clone(),sv=[U.reefK.value,U.scrimA.value,U.flash.value,U.veil.value];U.map.value.set(1.15,.694,fs>.5?hx-.02:1.1,Math.min(.653,hy-.05));U.reefK.value=1;U.scrimA.value=0;U.flash.value=sv[2]*.9;U.veil.value=0;pass(light,LS);U.light.value=LS.texture;pass(paint,live);U.light.value=LT.texture;U.map.value.copy(m);[U.reefK.value,U.scrimA.value,U.flash.value,U.veil.value]=sv}
    if(reefOn)pass(light,LT);if(cold.length&&(hurry||!o.busy()||!(tick.w=((tick.w||0)+1)%12)))warmOne();
    R.clear();pass(paint,null);if(rig&&(want.parts.length||rigOn()))R.render(scene,cam);if(!shown){shown=true;o.onready&&o.onready()}}
  // The 3D rig is built, compiled and sent to the graphics chip one small piece at a time, long before the part that shows it.
  let hurry=false,shown=false,begun=false,built=null;
  function begin(){begun=true;wake();go();o.later&&o.later(prepare())}
  function*prepare(){yield;// The little camera screen is drawn into a picture of its own, and the chip sets itself up anew for that: once now, not when it comes into view.
    pass(light,LS);U.light.value=LS.texture;pass(paint,live);U.light.value=LT.texture;yield;const pm=new T.PMREMGenerator(R);yield;scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;yield;
    const r=yield*buildRig(live.texture);r.root.position.y=-1.05;scene.add(r.root);yield;r.step({spread:.55,toe:1,parts:[],on:false,power:1,pulse:0},.016,true);
    for(const c of[...r.root.children])yield R.compileAsync(c,cam,scene);cold=Object.values(r.parts).filter(p=>p.userData.from).concat(r.cables);built=r;wake()}
  // One part, drawn in a corner of 32 dots that the reef covers in the same frame. It has to fill real dots: a part that is out of view prepares nothing.
  const eye=new T.PerspectiveCamera(40,1,.01,100),boxed=new T.Box3(),ball=new T.Sphere();
  function warmOne(){const p=cold.shift(),on=p.visible,all=built.root.children.map(c=>[c,c.visible]);all.forEach(([c])=>c.visible=false);p.visible=true;p.updateWorldMatrix(true,true);boxed.setFromObject(p).getBoundingSphere(ball);
    if(ball.radius>0){eye.position.copy(ball.center).add(V3(.35,.3,1).multiplyScalar(ball.radius*2.4));eye.lookAt(ball.center);eye.updateMatrixWorld();const v=R.getViewport(new T.Vector4());R.setViewport(0,0,32,32);R.setScissor(0,0,32,32);R.setScissorTest(true);R.clear();R.render(scene,eye);R.setScissorTest(false);R.setViewport(v)}
    all.forEach(([c,v])=>c.visible=v);p.visible=on;if(!cold.length){rig=built;o.onrig&&o.onrig()}}
  const rigOn=()=>Object.values(rig.parts).some(p=>p.userData.t>.01);
  let px=0,py=0,tx=0,ty=0;if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  function wake(){if(still()&&ready){clearTimeout(wake.t);wake.t=setTimeout(()=>{const more=cold.length;for(let i=0;i<2;i++)tick(.016);if(more)wake()},30)}}
  function start(){size();new ResizeObserver(size).observe(canvas.parentElement);began=true;setInterval(()=>{if(run){px+=(tx-px)*.12;py+=(ty-py)*.12}},33);go()}
  document.addEventListener('visibilitychange',()=>{hidden=document.hidden;go()});
  // Draws only while somebody can see it, and never after "Pause motion".
  function go(){if(still())return wake();if(run||hidden||away||!began)return;run=true;last=frame.p=performance.now();requestAnimationFrame(frame)}let began=false;
  const rest=v=>{if(v!==away){away=v;go()}};
  let dry=false;const tickOnly=dt=>{dry=true;tick(dt);dry=false};return{tickOnly,motion:go,rest,set,start,project,get rig(){return rig},get warm(){return!!rig&&!cold.length},hurry(v){hurry=v},get cur(){return cur},get S(){return want},cam,fish,tick,get size(){return[W,H]},fishScreen(){const m=U.map.value;return{x:((U.F.value.x-m.z)/m.x+.5)*W,y:(.5-(U.F.value.y-m.w)/m.y)*H}}}
}
