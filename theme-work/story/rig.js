// The rig, modelled from the makers' own product pictures. 1 unit = 10 cm.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
function tex(w,h,draw,rx=1,ry=1,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
/** Built in steps (it's a generator), so that building never holds up a scroll. */
export function*buildRig(screenMap){
  const M={
    black:new T.MeshPhysicalMaterial({color:0x14171a,roughness:.42,metalness:.55,clearcoat:.25,clearcoatRoughness:.5}),
    tray:new T.MeshStandardMaterial({color:0x17191b,roughness:.5,metalness:.6}),
    steel:new T.MeshStandardMaterial({color:0xdfe3e6,roughness:.24,metalness:1}),
    rubber:new T.MeshStandardMaterial({color:0x0e1012,roughness:.85}),
    white:new T.MeshStandardMaterial({color:0xf2f0e6,roughness:.5,emissive:0xf2f0e6,emissiveIntensity:.15}),
    glass:new T.MeshPhysicalMaterial({color:0x05080c,roughness:.06,metalness:.2,clearcoat:1,clearcoatRoughness:.03})
  };
  const knurl=tex(64,64,(c,w,h)=>{c.fillStyle='#777';c.fillRect(0,0,w,h);c.strokeStyle='#111';c.lineWidth=7;for(let i=-64;i<128;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+64,64);c.stroke();c.beginPath();c.moveTo(i+64,0);c.lineTo(i,64);c.stroke()}},14,1.5);
  M.knurl=new T.MeshStandardMaterial({color:0x1b1e21,roughness:.45,metalness:.6,bumpMap:knurl,bumpScale:3});
  const quilt=tex(256,256,(c,w,h)=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.abs(((x+y)/w*1%1+1)%1-.5)*2,b=Math.abs(((x-y)/w*1%1+1)%1-.5)*2,d=Math.min(1-a,1-b);const v=Math.round(255*Math.min(1,Math.pow(Math.max(0,d)*1.9,.55)));const i=(y*w+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}c.putImageData(im,0,0)},5,4);yield;
  M.blue=new T.MeshStandardMaterial({color:0x1f62d8,roughness:.62,bumpMap:quilt,bumpScale:9});
  const weave=tex(64,64,(c)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const on=((x+y*1)%4)<2;c.fillStyle=on?'#3a4046':'#15181b';c.fillRect(x*8,y*8,8,8);c.fillStyle=on?'rgba(255,255,255,.10)':'rgba(0,0,0,.25)';c.fillRect(x*8,y*8,8,2)}},10,7,1);
  M.carbon=new T.MeshPhysicalMaterial({map:weave,roughness:.3,metalness:.35,clearcoat:1,clearcoatRoughness:.12});
  const foam=tex(128,128,(c,w,h)=>{c.fillStyle='#888';c.fillRect(0,0,w,h);for(let i=0;i<1400;i++){c.fillStyle=`rgba(0,0,0,${Math.random()*.5})`;c.beginPath();c.arc(Math.random()*w,Math.random()*h,Math.random()*2.2,0,7);c.fill()}},4,2);
  M.foam=new T.MeshStandardMaterial({color:0x3a4147,roughness:1,bumpMap:foam,bumpScale:2});
  const mesh=(g,m,p,r)=>{const o=new T.Mesh(g,m);if(p)o.position.copy(p);if(r)o.rotation.set(...r);return o};
  const cyl=(a,b,h,m,p,r,seg=40)=>mesh(new T.CylinderGeometry(a,b,h,seg),m,p,r);
  const root=new T.Group(),parts={};
  const part=(n,from)=>{const g=new T.Group();g.userData={from,t:0,v:0};parts[n]=g;root.add(g);return g};
  const anchor=(g,n,p)=>{const o=new T.Object3D();o.position.copy(p);g.add(o);A[n]=o};const A={};

  // tray: the crescent, bulging forward (-z)
  {const g=part('tray',V(0,-3.2,0));const s=new T.Shape(),R=1.74,r=1.28,cx=0,cy=-.98,m=1.51,c=.23;const a0=.60,a1=Math.PI-.60;
    s.absarc(cx,cy,R,a0,a1,false);s.absarc(cx+Math.cos(a1)*m,cy+Math.sin(a1)*m,c,a1,a1+Math.PI,false);s.absarc(cx,cy,r,a1,a0,true);s.absarc(cx+Math.cos(a0)*m,cy+Math.sin(a0)*m,c,a0+Math.PI,a0+2*Math.PI,false);
    const slot=(b0,b1)=>{const h=new T.Path();h.absarc(cx,cy,R-.09,b0,b1,false);h.absarc(cx,cy,r+.09,b1,b0,true);h.closePath();s.holes.push(h)};
    slot(1.78,2.1);slot(2.2,2.38);slot(1.04,1.36);slot(.64+.12,.94);
    const e=mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.016,bevelThickness:.016,bevelSegments:3,curveSegments:48}),M.tray,V(0,0,0),[-Math.PI/2,0,0]);g.add(e);
    for(const [x,z]of[[-1.25,.1],[1.25,.1]])g.add(cyl(.07,.07,.1,M.steel,V(x,.07,z)));
    anchor(g,'tray',V(-.62,.06,-.32))}
  yield;
  // handles
  const handle=(n,x)=>{const g=part(n,V(x*2.6,1.2,1.5));g.position.set(x*1.25,.08,.1);const o=new T.Group();g.add(o);g.userData.home=g.position.clone();
    o.add(cyl(.16,.17,.2,M.black,V(0,.1,0)),cyl(.2,.2,.05,M.rubber,V(0,.22,0)));
    const pr=[];for(let i=0;i<=40;i++){const t=i/40;pr.push(new T.Vector2(.19+.022*Math.sin(t*Math.PI)+.012*Math.sin(t*Math.PI*8),.24+t*.96))}
    o.add(mesh(new T.LatheGeometry(pr,64),M.blue),cyl(.2,.2,.03,M.blue,V(0,1.2,0)),cyl(.07,.09,.16,M.black,V(0,1.29,0)),mesh(new T.SphereGeometry(.125,32,24),M.black,V(0,1.45,0)),mesh(new T.TorusGeometry(.124,.012,8,40),M.rubber,V(0,1.45,0),[Math.PI/2,0,0]));
    anchor(g,n,V(x*.2,.7,0));return g};
  handle('handleL',-1);yield;handle('handleR',1);yield;
  // GoPro HERO13 Black: 72 x 51 x 34 mm
  {const g=part('gopro',V(0,2.6,-2.4));g.position.set(0,.62,-.5);g.userData.home=g.position.clone();
    const body=new T.MeshStandardMaterial({color:0x3b3f43,roughness:.75,metalness:.1});
    g.add(mesh(new RoundedBoxGeometry(.72,.51,.27,6,.075),body));
    g.add(mesh(new RoundedBoxGeometry(.7,.49,.02,4,.01),M.rubber,V(0,0,.13)));
    const scr=new T.Mesh(new T.PlaneGeometry(.58,.35),new T.ShaderMaterial({uniforms:{m:{value:screenMap}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(m,v).rgb*1.08,1.);}',toneMapped:false}));scr.position.set(0,0,.1425);g.add(scr);parts.screen=scr;
    // front (-z): lens block, glass, front screen
    g.add(mesh(new RoundedBoxGeometry(.35,.35,.1,5,.05),M.black,V(-.17,.07,-.16)),mesh(new RoundedBoxGeometry(.29,.29,.03,4,.03),M.glass,V(-.17,.07,-.205)));
    g.add(mesh(new T.TorusGeometry(.095,.016,12,48),M.black,V(-.17,.07,-.222)),mesh(new T.SphereGeometry(.085,32,16,0,7,0,1.1),new T.MeshPhysicalMaterial({color:0x0b1026,roughness:.03,metalness:.5,clearcoat:1,iridescence:.6}),V(-.17,.07,-.165),[-Math.PI/2,0,0]));
    const face=tex(256,256,(c,w,h)=>{c.fillStyle='#050709';c.fillRect(0,0,w,h);const gr=c.createLinearGradient(0,30,0,190);gr.addColorStop(0,'#0a4a66');gr.addColorStop(1,'#26b0c4');c.fillStyle=gr;c.fillRect(24,24,208,160);c.fillStyle='#e33';c.beginPath();c.arc(52,52,10,0,7);c.fill();c.fillStyle='#fff';c.font='800 30px Barlow Condensed,sans-serif';c.fillText('00:13',72,63);c.fillStyle='#22a7f0';for(let i=0;i<4;i++)c.fillRect(66+i*32,208,26,22)},1,1,1);
    g.add(mesh(new T.PlaneGeometry(.27,.37),new T.MeshStandardMaterial({map:face,emissiveMap:face,emissive:0xffffff,emissiveIntensity:.55,roughness:.25}),V(.185,0,-.1362),[0,Math.PI,0]));
    for(let i=0;i<7;i++)g.add(mesh(new T.BoxGeometry(.012,.1,.02),M.rubber,V(-.28+i*.035,-.175,-.136)));
    // fingers and thumbscrew
    for(const x of[-.05,0,.05])g.add(mesh(new T.BoxGeometry(.026,.2,.15),M.black,V(x,-.33,0)));
    g.add(cyl(.02,.02,.3,M.steel,V(.05,-.37,0),[0,0,Math.PI/2]),cyl(.055,.055,.09,M.black,V(.2,-.37,0),[0,0,Math.PI/2],10),mesh(new RoundedBoxGeometry(.28,.07,.28,3,.025),M.black,V(0,-.46,0)));
    anchor(g,'gopro',V(.1,.24,0));anchor(g,'goproF',V(0,0,-.2))}
  yield;
  // arms: clamp, one carbon float arm, clamp. They swing with "spread".
  const clamp=()=>{const g=new T.Group();for(const z of[-.075,.075])g.add(mesh(new RoundedBoxGeometry(.2,.46,.06,3,.03),M.black,V(0,0,z)));g.add(cyl(.03,.03,.3,M.steel,V(0,0,0),[Math.PI/2,0,0]),mesh(new RoundedBoxGeometry(.07,.26,.05,3,.02),M.black,V(0,.02,.19)));return g};
  const arm=(n,x)=>{const g=part(n,V(x*3.4,1.6,0));g.position.set(x*1.25,1.53,.1);g.userData.home=g.position.clone();const c1=clamp();c1.position.y=.12;g.add(c1);
    const sw=new T.Group();sw.position.y=.24;g.add(sw);g.userData.sw=sw;const L=1.25;
    sw.add(mesh(new T.SphereGeometry(.12,24,16),M.black),cyl(.07,.07,.2,M.black,V(0,.15,0)));
    const pr=[[0,0],[.1,0],[.17,.05],[.19,.12],[.19,L-.52],[.17,L-.45],[.1,L-.4],[0,L-.4]].map(a=>new T.Vector2(...a));
    sw.add(mesh(new T.LatheGeometry(pr,48),M.carbon,V(0,.22,0)),cyl(.07,.07,.2,M.black,V(0,L-.1,0)),mesh(new T.SphereGeometry(.12,24,16),M.black,V(0,L,0)));
    anchor(sw,n,V(0,.62,.1));const tip=new T.Object3D();tip.position.y=L;sw.add(tip);g.userData.tip=tip;return g};
  arm('armL',-1);yield;arm('armR',1);yield;
  // Hydra 10000: lens toward -z
  const glowT=tex(256,256,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,252,238,.75)');g.addColorStop(.4,'rgba(190,232,255,.2)');g.addColorStop(1,'rgba(120,200,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
  const lamp=(n,x)=>{const g=part(n,V(x*4.5,2.4,-1));const o=new T.Group();g.add(o);g.userData.aim=o;const rx=[Math.PI/2,0,0];
    const pr=[[0,-.72],[.3,-.72],[.315,-.7],[.315,-.52],[.285,-.5],[.285,.02],[.31,.04],[.31,.2],[.295,.22],[.295,.42],[.37,.56],[.4,.6],[.4,.64]].map(a=>new T.Vector2(...a));
    o.add(mesh(new T.LatheGeometry(pr,64),M.black,0,[-Math.PI/2,0,0]),cyl(.319,.319,.15,M.knurl,V(0,0,.61),rx,64),cyl(.315,.315,.13,M.knurl,V(0,0,-.12),rx,64));
    o.add(mesh(new T.CylinderGeometry(.395,.395,.05,64,1,true),M.white,V(0,0,-.655),rx),mesh(new T.TorusGeometry(.385,.035,16,64),M.black,V(0,0,-.7)));
    for(let i=0;i<3;i++)o.add(mesh(new T.TorusGeometry(.297,.012,8,64),M.rubber,V(0,0,-.3-.045*i)));
    for(let i=0;i<8;i++){const a=i/8*6.283;o.add(mesh(new RoundedBoxGeometry(.07,.02,.42,2,.01),M.rubber,V(Math.cos(a)*.285,Math.sin(a)*.285,.26),[0,0,a+Math.PI/2]))}
    const refl=new T.MeshStandardMaterial({color:0xb9bec2,roughness:.3,metalness:1,envMapIntensity:.8,side:T.DoubleSide,emissive:0xfff4d8,emissiveIntensity:0});
    o.add(mesh(new T.CylinderGeometry(.35,.17,.2,64,1,true),refl,V(0,0,-.58),[-Math.PI/2,0,0]));
    const cob=new T.MeshBasicMaterial({color:0xe9c02c});const cb=mesh(new T.CircleGeometry(.17,48),cob,V(0,0,-.49),[0,Math.PI,0]);o.add(cb);
    o.add(mesh(new T.CircleGeometry(.35,64),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.05,roughness:.1,envMapIntensity:.5}),V(0,0,-.69),[0,Math.PI,0]));
    // dial on top, mount below
    o.add(cyl(.15,.16,.06,M.rubber,V(0,.31,-.18)),cyl(.1,.1,.12,M.steel,V(0,.39,-.18),0,10),cyl(.06,.06,.02,M.steel,V(0,.455,-.18)));
    o.add(mesh(new RoundedBoxGeometry(.07,.24,.22,3,.03),M.black,V(0,-.38,.1)),mesh(new T.SphereGeometry(.12,24,16),M.black,V(0,-.56,.1)));
    const halo=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));halo.position.set(0,0,-.95);o.add(halo);
    g.userData.cob=cob;g.userData.refl=refl;g.userData.halo=halo;const cl=clamp();cl.position.set(0,-.66,.1);cl.scale.setScalar(.8);o.add(cl);
    anchor(o,n,V(x*.3,.2,.1));anchor(o,n+'Lens',V(0,0,-.72));
    const f=part('float'+n.slice(4),V(x*2,2.5,0));f.userData.on=o;f.add(mesh(new T.CylinderGeometry(.43,.43,.34,48,1,false),M.foam,V(0,0,.29),rx));anchor(f,'float'+n.slice(4),V(x*.35,.3,.3));return g};
  lamp('lampL',-1);yield;lamp('lampR',1);yield;
  // RC-02, by the right thumb
  {const g=part('remote',V(.4,2.8,2.6));g.position.set(.74,1.16,.1);g.rotation.set(-.12,-.1,0);g.userData.home=g.position.clone();
    const face=tex(1024,340,(c,w,h)=>{c.fillStyle='#16191c';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#f4f4ee';c.lineWidth=4;c.textAlign='center';c.font='900 52px Barlow Condensed,sans-serif';c.fillText('KRAKEN',330,58);
      c.font='600 24px Inter,sans-serif';const arc=(x,y,r,l)=>l.forEach((s,i)=>{const a=-2.5+i*.62;c.fillText(s,x+Math.cos(a)*r,y+Math.sin(a)*r+8)});arc(190,205,118,['STBY','W/1','R/S/2','G/3','B/4','U/5']);arc(480,205,110,['S','LTD','H']);
      for(const y of[130,235]){c.beginPath();c.arc(665,y,26,0,7);c.fillStyle='#4d5a55';c.fill();c.stroke()}c.fillStyle='#f4f4ee';c.beginPath();c.arc(860,210,112,-.9,.9);c.stroke();c.font='600 46px Inter';c.fillText('+',985,300);c.fillText('–',985,135)},1,1,1);
    const b=mesh(new RoundedBoxGeometry(.96,.32,.24,5,.03),M.black);g.add(b,mesh(new T.PlaneGeometry(.92,.3),new T.MeshStandardMaterial({map:face,roughness:.5,metalness:.3}),V(0,0,.1215)));
    const knob=(x)=>{const k=new T.Group();k.position.set(x,-.03,.13);k.add(cyl(.075,.085,.05,M.rubber,V(0,0,.02),[Math.PI/2,0,0]),mesh(new RoundedBoxGeometry(.055,.19,.13,4,.02),M.steel,V(0,-.01,.09)));g.add(k);return k};
    g.userData.k1=knob(-.29);g.userData.k2=knob(-.03);const k3=new T.Group();k3.position.set(.31,-.03,.13);k3.add(cyl(.078,.078,.09,M.steel,V(0,0,.05),[Math.PI/2,0,0],12),cyl(.05,.05,.01,M.rubber,V(0,0,.1),[Math.PI/2,0,0]));g.add(k3);g.userData.k3=k3;
    g.add(cyl(.14,.14,.13,M.knurl,V(-.545,0,0),[0,0,Math.PI/2]),cyl(.05,.05,.2,M.black,V(.36,.24,0)),mesh(new T.SphereGeometry(.1,24,16),M.black,V(.36,.38,0)),mesh(new T.TorusGeometry(.1,.012,8,32),M.white,V(.36,.38,0),[Math.PI/2,0,0]));
    anchor(g,'remote',V(-.1,.17,.1));for(const[i,x]of[[0,-.3],[1,.12]]){const o=new T.Object3D();o.position.set(x,.16,-.04);g.add(o);g.userData['p'+i]=o}}
  const cableM=new T.MeshPhysicalMaterial({color:0x0c0f12,roughness:.35,clearcoat:.6});const lightM=new T.MeshBasicMaterial({color:0x7fe9ff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
  yield;
  // Two cables that bend with the arms. The same points move; nothing new is made while you scroll.
  const SEG=28,RAD=6,hose=(m,r)=>{const g=new T.BufferGeometry(),n=(SEG+1)*(RAD+1),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));for(let i=0;i<SEG;i++)for(let j=0;j<RAD;j++){const a=i*(RAD+1)+j,b=a+RAD+1;ix.push(a,b,a+1,b,b+1,a+1)}g.setIndex(ix);const o=new T.Mesh(g,m);o.userData.r=r;root.add(o);return o};
  const cT=V(),cN=V(),cB=V(),cP=V(),cQ=V(),cU=V(0,0,1);
  const bend=(o,cv)=>{const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;let k=0;for(let i=0;i<=SEG;i++){cv.getPoint(i/SEG,cP);cv.getTangent(i/SEG,cT);cN.crossVectors(cU,cT).normalize();cB.crossVectors(cT,cN);for(let j=0;j<=RAD;j++,k++){const a=j/RAD*6.28319;cQ.copy(cN).multiplyScalar(Math.cos(a)).addScaledVector(cB,Math.sin(a));n.setXYZ(k,cQ.x,cQ.y,cQ.z);p.setXYZ(k,cP.x+cQ.x*o.userData.r,cP.y+cQ.y*o.userData.r,cP.z+cQ.z*o.userData.r)}}p.needsUpdate=n.needsUpdate=true};
  const cables=[0,1].map(()=>({m:hose(cableM,.022),h:hose(lightM,.03)}));
  const mid=new T.Object3D();root.add(mid);A.cable=mid;
  let key='';const a=V(),b=V(),q=new T.Quaternion();
  function place(S){ // S.spread 0..1, S.aim (world z depth of the target)
    for(const[s,x]of[['L',-1],['R',1]]){const ar=parts['arm'+s],sw=ar.userData.sw;sw.rotation.z=-x*(.02+S.spread*1.22);sw.rotation.x=-.25+.2*S.spread;
      root.updateMatrixWorld(true);const la=parts['lamp'+s];a.copy(ar.userData.home);b.set(0,1.25,0).applyEuler(sw.rotation);a.add(b).add(V(0,.24,0));
      la.userData.home=la.userData.home||V();la.userData.home.copy(a).add(V(0,.74,-.08));
      la.userData.aim.rotation.y=x*(.12+.42*S.spread)*(S.toe??1);la.userData.aim.rotation.x=-.1-.06*S.spread;
      const f=parts['float'+s];f.userData.home=la.userData.home;f.rotation.copy(la.userData.aim.rotation)}
  }
  const ease=t=>{t=Math.min(1,Math.max(0,t));return 1-Math.pow(1-t,3)};
  function step(S,dt,still){place(S);let moving=false;
    for(const n in parts){const g=parts[n];if(!g.userData.from)continue;const want=S.parts==='all'||S.parts.includes(n)?1:0;if(still)g.userData.t=want;else{const d=want-g.userData.t;if(Math.abs(d)>.001){g.userData.t+=Math.sign(d)*Math.min(Math.abs(d),dt*(want?.85:1.3));moving=true}}
      const e=ease(g.userData.t),h=g.userData.home||V();g.position.copy(h).addScaledVector(g.userData.from,1-e);g.visible=e>.01;const sp=(1-e)*1.6;if(n==='gopro'||n==='remote')g.rotation.z=sp;else if(n.startsWith('handle'))g.rotation.z=sp*(n.endsWith('L')?1:-1);}
    const r=parts.remote.userData;r.k1.rotation.z+=((S.on?-.9:.5)-r.k1.rotation.z)*Math.min(1,dt*9);r.k2.rotation.z=-.35;r.k3.rotation.z=-S.power*3.4;
    root.updateMatrixWorld(true);const show=['remote','lampL','lampR'].every(n=>parts[n].userData.t>.97);
    cables.forEach((c,i)=>{c.m.visible=show;c.h.visible=show&&S.pulse>.01;if(!show)return;const s=i?'R':'L',x=i?1:-1;const k=s+S.spread.toFixed(2);if(c.k!==k||moving){c.k=k;const p0=root.worldToLocal(parts.remote.userData['p'+i].getWorldPosition(V()));const la=parts['lamp'+s];const p3=root.worldToLocal(la.userData.aim.localToWorld(V(x*-.05,.05,.72)));
        const p1=p0.clone().add(V(x*.1,.5,.12)),h=parts['handle'+s].position;const p2=V(h.x+x*(.25+.5*S.spread),2.05,.5);const cv=new T.CatmullRomCurve3([p0,p1,p2,p3.clone().add(V(0,-.25,.45)),p3]);bend(c.m,cv);bend(c.h,cv);if(!i)mid.position.copy(cv.getPoint(.45))}});
    lightM.opacity=S.pulse||0;return moving}
  function glow(pL,pR,cam){for(const[s,p]of[['L',pL],['R',pR]]){const u=parts['lamp'+s].userData;const k=Math.min(1,Math.pow(p,.5));u.cob.color.setRGB(.91+k*6,.75+k*6,.17+k*5.5);u.refl.emissiveIntensity=k*3;
      const lens=A['lamp'+s+'Lens'].getWorldPosition(V()),d=V(0,0,-1).transformDirection(u.aim.matrixWorld),t=cam.position.clone().sub(lens).normalize();const f=Math.max(0,d.dot(t));u.halo.material.opacity=k*(.18+.82*Math.pow(f,1.5));const z=1.2+k*(1.2+5*f*Math.sqrt(k));u.halo.scale.set(z,z,1)}}
  // One piece per material in every part that moves on its own: about 30 things to draw in place of 150.
  const own=new Set();for(const g of Object.values(parts)){const u=g.userData;own.add(g);for(const n of['sw','aim','k1','k2','k3'])if(u[n])own.add(u[n])}
  const inv=new T.Matrix4(),m4=new T.Matrix4();root.updateMatrixWorld(true);
  for(const node of own){if(!node.isGroup)continue;const bins=new Map(),walk=o=>{for(const c of o.children){if(own.has(c))continue;if(c.isMesh&&c!==parts.screen){const l=bins.get(c.material)||[];l.push(c);bins.set(c.material,l)}walk(c)}};walk(node);inv.copy(node.matrixWorld).invert();
    for(const[m,l]of bins){if(l.length<2)continue;const gs=l.map(c=>{let g=c.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);g.clearGroups();return g.applyMatrix4(m4.multiplyMatrices(inv,c.matrixWorld))});
      const g=mergeGeometries(gs);if(!g)continue;l.forEach(c=>{c.parent.remove(c);c.geometry.dispose()});node.add(new T.Mesh(g,m))}yield}
  root.traverse(o=>{o.frustumCulled=false});
  return{root,parts,A,step,glow,M,cables:cables.map(c=>c.m)}
}
