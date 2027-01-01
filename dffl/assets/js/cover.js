/**
 * The living cover. The printed artwork (cover.webp) always loads first and is the
 * whole picture without JavaScript, WebGL or motion. Once its layers have arrived,
 * two canvases take over: one paints the sunbeams, the whale shark, Steve and the
 * turtle, the other the shoal, the plankton and the bubbles. They never take clicks
 * from links. Positions are in the artwork's own 2042 x 770 pixels.
 */
(() => {
  'use strict';
  const qs = (sel, el = document) => el.querySelector(sel);
  const root = document.documentElement;
  const cover = qs('.tide-cover'), sea = qs('.water'), canvas = qs('.plankton'), art = qs('.cover-art');
  const ctx = cover && canvas && canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const gentle = root.dataset.motion === 'gentle', pace = gentle ? .5 : 1;
  const printed = !cover.classList.contains('custom-art');
  const {sin,cos,PI,min,max,abs,hypot,floor} = Math, TAU = PI*2;
  const rand = (a,b) => a + Math.random()*(b-a);
  const clamp = (v,a=0,b=1) => min(b,max(a,v));
  const step = (a,b,v) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const mouse = {x:-500,y:-500,at:-1e5,lean:0};
  const bursts = [];
  let w = 0, h = 0, ratio = 1, elapsed = 0, frame = 0, prev = 0, visible = true, running = false, world = null;
  let place = {x:0,y:0,sx:1,sy:1};
  const toArt = (x,y) => [(x-place.x)/place.sx,(y-place.y)/place.sy];
  const toSea = (x,y) => [place.x+x*place.sx,place.y+y*place.sy];
  const near = () => performance.now()-mouse.at<5000 && mouse.x>w*(w>760?.4:0) && mouse.y>0 && mouse.y<h;

  function splash(x,y,n=13) {
    if (!running || gentle) return;
    for (let i=0;i<n;i++) {
      const angle=rand(0,TAU), speed=rand(15,110);
      bursts.push({x,y,vx:cos(angle)*speed,vy:sin(angle)*speed,r:rand(2,8),life:rand(.7,1.55)});
    }
    if (bursts.length>130) bursts.splice(0,bursts.length-130);
  }

  /* ---- Paths ---- */
  const curve = (pts,u) => {
    const n=pts.length-1, i=min(n-1,max(0,floor(u))), f=u-i, at=k=>pts[max(0,min(n,k))];
    return [0,1].map(k=>{
      const a=at(i-1)[k],b=at(i)[k],c=at(i+1)[k],d=at(i+2)[k];
      return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);
    });
  };
  const pace1 = (pts,u,v) => {const p=curve(pts,u),q=curve(pts,min(pts.length-1,u+.02));return v*.02/max(1,hypot(q[0]-p[0],q[1]-p[1]));};
  const OUTLINE = '840,311 849,283 874,255 915,230 979,211 1055,200 1106,198 1176,204 1265,216 1360,233 1474,256 1493,246 1532,208 1576,180 1614,163 1640,157 1650,162 1646,183 1636,224 1634,261 1643,289 1662,312 1709,329 1741,335 1765,335 1786,318 1803,308 1809,311 1811,324 1824,332 1849,329 1868,314 1894,264 1925,221 1964,186 2002,164 2029,154 2032,158 2008,199 1983,242 1965,286 1964,324 1976,361 1999,396 2023,418 2018,421 1976,414 1932,392 1894,364 1881,361 1856,371 1833,386 1823,405 1819,418 1805,419 1771,405 1723,425 1709,442 1704,464 1707,480 1754,518 1789,555 1802,579 1795,588 1760,585 1665,555 1538,512 1468,492 1411,502 1328,513 1258,518 1176,512 1106,500 1107,516 1030,552 947,596 899,626 890,621 896,592 922,549 960,505 995,473 1004,472 979,455 941,430 903,399 874,374 852,342'.split(' ').map(p=>p.split(',').map(Number));
  const inside = (x,y) => {
    let hit=false;
    for (let i=0,j=OUTLINE.length-1;i<OUTLINE.length;j=i++) {
      const [ax,ay]=OUTLINE[i],[bx,by]=OUTLINE[j];
      if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) hit=!hit;
    }
    return hit;
  };

  /* ---- The whale shark: the printed one, bent like cloth over a swimming body ---- */
  const shark = {x:0,y:0,tilt:0,beat:0,kick:0,gulp:0,next:5,breath:0};
  function bend(x,y) {
    const b=shark.beat, power=1+shark.kick*.9;
    let X=x, Y=y;
    // Tail: the sweep comes toward you and away again, so it also grows and shrinks.
    const t=step(1230,2010,x), axis=345-t*12, side=sin(b-t*1.9)*power;
    Y=axis+(y-axis)*(1+.15*t*t*side); X-=t*t*(34*(1-cos(b-t*1.9+.6))*power-20);
    Y+=t*t*24*sin(b-t*2.5)*power;
    // Head answers the tail with a small yaw.
    const f=1-step(840,1330,x); X+=f*7*sin(b+.4)*power; Y+=(y-330)*f*.018*sin(b);
    // Near pectoral fin.
    const along=clamp(((x-1430)*.928+(y-450)*.371)/395), off=abs((y-450)*.928-(x-1430)*.371), n=along*along*(1-step(62,120,off));
    const flap=sin(shark.beat*.5+.5); Y+=n*(30*flap-9); X-=n*(12*(1-flap));
    // Far pectoral fin, seen below the chin.
    if (x<1120 && y>468) {const d=step(0,150,(y-478)+(1100-x)*.12), g=sin(shark.beat*.5+1.5); X+=d*18*g; Y-=d*13*g;}
    // Mouth and throat.
    const g=shark.gulp, jaw=(1-step(960,1210,x));
    if (g>.001) {Y+=g*jaw*(34*step(312,352,y)*(1-.45*step(380,520,y))-7*(1-step(285,318,y)));}
    // Gills.
    const gill=Math.exp(-(((x-1335)/75)**2)-(((y-405)/70)**2)); X+=gill*(6*sin(shark.breath)+10*g);
    // The whole animal drifts and leans.
    const c=cos(shark.tilt), s=sin(shark.tilt), dx=X-1380, dy=Y-360;
    return [1380+dx*c-dy*s+shark.x,360+dx*s+dy*c+shark.y];
  }
  function gulp() {if (shark.gulpAt===undefined || elapsed-shark.gulpAt>2.6) shark.gulpAt=elapsed;}
  function moveShark(dt) {
    shark.kick=max(0,shark.kick-dt*.42);
    shark.beat+=dt*pace*(1.35+shark.kick*4.2); shark.breath+=dt*pace*1.9;
    const lean=printed?mouse.lean:0;
    const go=-44*step(0,1,min(1,shark.kick*1.6)); shark.surge=(shark.surge||0)+(go-(shark.surge||0))*min(1,dt*1.7);
    shark.x=17*sin(elapsed*.21)*pace+shark.surge-lean*9; shark.y=11*sin(elapsed*.33+.8)*pace-4*sin(shark.beat);
    shark.tilt=.014*sin(elapsed*.27+2)*pace+.006*sin(shark.beat);
    if (elapsed>shark.next) {shark.next=elapsed+rand(11,18);gulp();}
    const t=(elapsed-(shark.gulpAt??-9))/2.5; shark.gulp=t>0&&t<1?step(0,.32,t)*(1-step(.6,1,t)):0;
  }

  /* ---- Steve and the turtle: models with a heading, a place and a mood ---- */
  const LAPS = [[2230,190],[1900,205],[1640,215],[1400,205],[1180,160],[960,165],[800,285],[858,520],[1130,600],[1420,585],[1700,600],[1960,450],[2230,400]];
  const BACK = 6; // The first legs of the lap pass behind the shark.
  const steve = {x:1275,y:596,vx:0,vy:0,leg:8.5,face:-1,want:-1,front:true,size:1,beat:0,pitch:0,roll:0,turn:0,drift:0,look:0,fin:0};
  const VISITS = [
    {front:true, path:[[2290,330],[2010,450],[1690,555],[1370,600],[1090,650],[840,900]]},
    {front:false,path:[[1010,930],[1210,690],[1460,560],[1700,420],[1880,250],[2050,70],[2230,-90]]}
  ];
  const turtle = {x:2290,y:330,u:0,trip:0,wait:.9,face:1,pitch:0,roll:0,beat:0,here:false,front:true};
  const width = () => w>760 ? clamp(w*.128,128,250) : w*.29;
  const awake = () => !steve.gone;
  function swimSteve(dt) {
    const p=steve; if (p.gone) return;
    if (p.leaving) {p.want=-1;p.face+=clamp(-1-p.face,-3*dt,3*dt);p.vx+=(1500-p.vx)*min(1,dt*2);p.x+=p.vx*dt;p.y+=p.vy*dt*.5;p.beat+=dt*17;p.fin+=dt*9;if (p.x>2300) {p.gone=true;p.leaving=false;}return;}
    const m=toArt(mouse.x,mouse.y), curious=near() && p.front;
    const friend=turtle.here && turtle.front && p.front && !curious && turtle.x>1010 && turtle.x<1930;
    let goal, speed;
    if (curious) {
      // Stop a nose length short of the pointer and watch it.
      const gap=.62*width()/place.sx, side=p.x<m[0]?-1:1;
      goal=[m[0]+side*gap,m[1]+sin(elapsed*1.7)*7]; speed=440;
      if (abs(m[0]-p.x)>gap*.35) p.want=side;
      p.look=1;
    } else if (friend) {
      const W=width()/place.sx; goal=[turtle.x+W*(.8+.13*sin(elapsed*1.3)),turtle.y-W*(.38-.1*sin(elapsed*2.1))]; speed=300; p.look=1;
      if (abs(goal[0]-p.x)>60) p.want=goal[0]<p.x?1:-1; else p.want=1;
    } else {
      if (p.look) { // Rejoin the lap at the nearest point in front.
        p.look=0; let best=1e9;
        for (let u=BACK+1.6;u<LAPS.length-1.6;u+=.1) {const q=curve(LAPS,u),d=hypot(q[0]-p.x,q[1]-p.y);if(d<best){best=d;p.leg=u;}}
      }
      const here=curve(LAPS,p.leg);
      if (hypot(here[0]-p.x,here[1]-p.y)<150) p.leg+=pace1(LAPS,p.leg,(near()?250:120+48*sin(elapsed*.43))*pace)*dt;
      if (p.leg>=LAPS.length-1) {p.leg=0;[p.x,p.y]=LAPS[0];p.vx=p.vy=0;p.drift=rand(-16,16);}
      goal=curve(LAPS,p.leg); goal[1]+=p.drift+sin(elapsed*.9)*8; speed=300;
      const going=curve(LAPS,min(LAPS.length-1.001,p.leg+.35))[0]-curve(LAPS,p.leg)[0];
      if (abs(going)>9) p.want=going<0?1:-1;
    }
    if (p.look) goal[0]=min(goal[0],2042-.42*width()/place.sx); // Stay in the picture.
    // A soft spring, capped so he never outruns a real fish.
    p.vx+=((goal[0]-p.x)*7-p.vx*4.6)*dt; p.vy+=((goal[1]-p.y)*7-p.vy*4.6)*dt;
    const fast=hypot(p.vx,p.vy), cap=speed*pace; if (fast>cap) {p.vx*=cap/fast;p.vy*=cap/fast;}
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    const before=p.face; p.face+=clamp(p.want-p.face,-2.7*dt,2.7*dt); p.turn+=((p.face-before)/max(dt,.001)*.5-p.turn)*min(1,dt*7);
    p.pitch+=(clamp(-p.vy/300,-.5,.5)-p.pitch)*min(1,dt*4);
    p.beat+=dt*(5+min(1,fast/260)*11)*(gentle?.6:1); p.fin+=dt*9; p.effort=.45+min(1,fast/230)*.75;
    if (p.roll>0) p.roll=max(0,p.roll-dt*.95);
    // Change sides of the shark only in open water, so he never pops through it.
    const wish=p.leg>=BACK || curious || friend;
    if (wish!==p.front) {
      const hw=.5*width()*p.size/place.sx*max(.3,abs(p.face)), hh=.2*width()*p.size/place.sy;
      let clear=true; if (printed) for (let i=-4;i<=4;i++) for (let j=-1;j<=1;j++) if (inside(p.x+i/4*hw-shark.x,p.y+j*hh-shark.y)) clear=false;
      if (clear) p.front=wish;
    }
    p.size+=((p.front?1:.8)-p.size)*min(1,dt*1.6);
  }
  function swimTurtle(dt) {
    const p=turtle;
    if (!p.here) {
      p.wait-=dt; if (p.wait>0) return;
      const v=VISITS[p.trip++%VISITS.length]; p.here=true; p.u=0; p.path=v.path; p.front=v.front; [p.x,p.y]=v.path[0];
      p.face=v.path[3][0]<v.path[0][0]?1:-1;
    }
    // Stroke, stroke, glide: he surges on each downbeat.
    const cycle=(elapsed*.36*pace)%3, stroke=cycle<2?1:.25; p.power=(p.power||1)+(stroke-(p.power||1))*min(1,dt*3);
    p.beat+=dt*pace*(2.1+1.5*p.power);
    const v=(66+58*p.power*max(0,sin(p.beat+.6)))*pace; p.v=(p.v||80)+(v-(p.v||80))*min(1,dt*3);
    const a=curve(p.path,p.u); p.u+=pace1(p.path,p.u,p.v)*dt; const b=curve(p.path,min(p.path.length-1,p.u+.12));
    [p.x,p.y]=a; p.y+=5*sin(p.beat);
    p.pitch+=(clamp(Math.atan2(a[1]-b[1],abs(b[0]-a[0])+20),-.75,.75)-p.pitch)*min(1,dt*2);
    if (p.roll>0) p.roll=max(0,p.roll-dt*.5);
    if (p.u>=p.path.length-1) {p.here=false;p.wait=rand(9,16);}
  }

  /* ---- Painting ---- */
  const ink = {mint:[.486,.882,.631],teal:[.004,.463,.604],navy:[.004,.137,.235],cream:[1,.933,.773]};
  const RAYS = [[[1481,110],[789,472]],[[1582,110],[1019,488]],[[1655,110],[891,801]],[[1707,110],[1043,801]],[[1746,110],[1361,801]],[[1790,110],[1467,801]],[[1829,110],[1829,801]],[[1868,110],[1996,801]],[[1909,110],[2173,801]],[[1950,110],[2338,801]],[[1991,110],[2578,801]],[[2060,110],[2837,801]]];
  const NIGHT = [[0,-20],[1400,-20],[1324,110],[957,228],[1201,520],[891,801],[0,801]];
  const FISH = [[[[1458,565],[1438,559],[1420,559],[1404,563],[1388,571],[1360,593],[1352,593],[1340,590],[1331,592],[1343,601],[1346,605],[1346,613],[1343,621],[1351,616],[1361,604],[1369,601],[1377,601],[1380,603],[1396,601],[1420,594],[1422,597],[1422,602],[1430,596],[1435,588],[1451,577],[1457,569]],[0,25,24,0,24,23,23,22,21,23,21,20,0,23,20,0,20,19,0,19,18,0,18,17,0,17,16,0,16,15,0,15,14,14,13,12,14,12,11,14,11,10,0,14,10,0,10,9,9,8,7,9,7,6,9,6,5,0,9,5,0,5,4,0,4,3,0,3,2,2,1,0]],[[[1324,633],[1322,630],[1318,628],[1306,625],[1294,625],[1286,627],[1274,633],[1262,642],[1258,643],[1242,638],[1250,649],[1247,659],[1263,648],[1271,650],[1287,650],[1295,648],[1298,649],[1298,651],[1313,642]],[0,18,17,0,17,16,0,16,15,0,15,14,0,14,13,0,13,12,12,11,10,0,12,10,10,9,8,0,10,8,0,8,7,0,7,6,0,6,5,0,5,4,0,4,3,0,3,2,2,1,0]]];
  const FLAT_V = `#version 300 es
in vec2 p;in vec2 t;uniform vec4 pl;uniform vec2 vp;out vec2 u;out vec2 q;void main(){u=t;q=p;vec2 s=(pl.xy+p*pl.zw)/vp;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}`;
  const FLAT_F = `#version 300 es
precision highp float;in vec2 u;in vec2 q;uniform vec4 c;uniform sampler2D m;uniform float kind,now;uniform vec2 at;out vec4 o;
void main(){if(kind<.5){o=c;return;}vec4 k=texture(m,u);if(kind>1.5&&k.a>.5){
 // Sunlight ripples across his back in flat patches.
 vec2 r=q*vec2(.0125,.021);float a=sin(r.x*2.1+now*.55+sin(r.y*2.3-now*.4)*1.3)+sin(r.y*2.7-now*.5+sin(r.x*1.7+now*.35)*1.6)+.55*sin((r.x+r.y)*3.1+now*.7);
 float e=fwidth(a),l=smoothstep(.17+e,.17-e,abs(a-.25))*smoothstep(345.,235.,at.y+(q.y-at.y)-(q.x-1380.)*.03);k.rgb=mix(k.rgb,min(vec3(1.),k.rgb*1.35+vec3(0.,.055,.075))*k.a,l*.8);}
 o=k;}`;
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
 gl_Position=vec4(g.x/vp.x*2.-1.,1.-g.y/vp.y*2.,-v.z*.8,1.);}`;
  const LIFE_F = `#version 300 es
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

  function makeWorld(gl,view,files) {
    const program = (v,f) => {
      const p=gl.createProgram();
      for (const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]) {const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s);}
      gl.linkProgram(p); if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)||'shader');
      const u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for (let i=0;i<n;i++) {const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q);}
      return {p,u,a:q=>gl.getAttribLocation(p,q)};
    };
    const texture = (img,flip) => {
      const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!!flip);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return t;
    };
    const buffer = (data,type=gl.ARRAY_BUFFER,use=gl.STATIC_DRAW) => {const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,data,use);return b;};
    const flat=program(FLAT_V,FLAT_F), life=program(LIFE_V,LIFE_F);

    // Flat shapes and pictures share one stream of x, y, u, v.
    const quad=gl.createVertexArray(); gl.bindVertexArray(quad); const stream=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,stream);
    for (const [name,at] of [['p',0],['t',8]]) {const a=flat.a(name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,16,at);}
    const pictures=printed?{shark:texture(files.shark),front:texture(files.front)}:{};
    const poly = (pts,tris,color) => {
      const d=new Float32Array(tris.length*4); tris.forEach((k,i)=>{d[i*4]=pts[k][0];d[i*4+1]=pts[k][1];});
      gl.uniform1f(flat.u.kind,0); gl.uniform4f(flat.u.c,...color,1); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES,0,tris.length);
    };
    const fan = n => Array.from({length:(n-2)*3},(_,i)=>i%3?floor(i/3)+i%3:0);
    const disc = (x,y,rx,ry,color) => {const n=28;poly(Array.from({length:n},(_,i)=>[x+rx*cos(i/n*TAU),y+ry*sin(i/n*TAU)]),fan(n),color);};
    // The shark's cloth: art pixels 820-2030 by 140-640.
    const NX=66, NY=28, net=new Float32Array((NX+1)*(NY+1)*4), weave=new Uint16Array(NX*NY*6);
    for (let j=0,k=0;j<NY;j++) for (let i=0;i<NX;i++) {const a=j*(NX+1)+i,b=a+NX+1;weave.set([a,b,a+1,a+1,b,b+1],k);k+=6;}
    const cloth=gl.createVertexArray(); gl.bindVertexArray(cloth); const clothData=buffer(net,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW); buffer(weave,gl.ELEMENT_ARRAY_BUFFER);
    for (const [name,at] of [['p',0],['t',8]]) {const a=flat.a(name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,16,at);}

    const bytes = (s,T) => new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
    const animal = (j,img) => {
      const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
      const attr=(name,data,size,type,norm)=>{const a=life.a(name);buffer(data);if(a<0)return;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,type,norm,0,0);};
      const q=bytes(j.pos,Int16Array), pos=new Float32Array(j.n*3), nor=new Float32Array(j.n*3), m=bytes(j.nor,Int8Array);
      for (let i=0;i<pos.length;i++) {pos[i]=q[i]/32767*j.s;nor[i]=m[i]/127;}
      // Rounder normals give clean, cut-paper bands of light.
      for (let i=0;i<j.n;i++) {const x=pos[i*3]*.4,y=pos[i*3+1]*1.6,z=pos[i*3+2]*3.2,l=hypot(x,y,z)||1;nor[i*3]=nor[i*3]*.45+.55*x/l;nor[i*3+1]=nor[i*3+1]*.45+.55*y/l;nor[i*3+2]=nor[i*3+2]*.45+.55*z/l;}
      attr('position',pos,3,gl.FLOAT,false); attr('normal',nor,3,gl.FLOAT,false); attr('uv',bytes(j.uv,Uint16Array),2,gl.UNSIGNED_SHORT,true); attr('wt',bytes(j.w,Uint8Array),4,gl.UNSIGNED_BYTE,true);
      const idx=bytes(j.idx,Uint16Array); buffer(idx,gl.ELEMENT_ARRAY_BUFFER);
      return {vao,n:idx.length,map:texture(img,true)};
    };
    const cast={steve:animal(files.life.steve,files.steve),turtle:animal(files.life.turtle,files.turtle)};
    const turnTo = (yaw,pitch,roll) => {
      // Roll about the body, then pitch, then heading. Column by column for WebGL.
      const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
      return [a*c,d,-b*c, -a*d*e+b*f,c*e,b*d*e+a*f, a*d*f+b*e,-c*f,-b*d*f+a*e];
    };
    function drawLife(who,o) {
      const g=cast[who], u=life.u, [x,y]=toSea(o.x,o.y), line=clamp(o.size*.0125,1.5,3.4);
      gl.useProgram(life.p); gl.bindVertexArray(g.vao); gl.bindTexture(gl.TEXTURE_2D,g.map);
      gl.uniform2f(u.vp,w,h); gl.uniform4f(u.at,x,y,o.size,0); gl.uniformMatrix3fv(u.rot,false,o.rot);
      gl.uniform3f(u.cW,...o.wave); gl.uniform3f(u.cF,...o.fins,0); gl.uniform4f(u.ia,...o.body,0); gl.uniform4f(u.ib,...o.paddle,who==='turtle'?1:0,0);
      gl.uniform4f(u.eye,...(o.eye||[0,0,0]),0); gl.uniform3f(u.look,...(o.look||[0,0,1])); gl.uniform1f(u.shell,who==='turtle'?1:0);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
      gl.uniform4f(u.c,.004,.114,.192,1);
      const n=w>760?12:8; for (let i=0;i<n;i++) {gl.uniform2f(u.out1,line*cos(i/n*TAU),line*sin(i/n*TAU));gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);}
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u.out1,0,0); gl.uniform4f(u.c,0,0,0,0); gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);
      gl.disable(gl.DEPTH_TEST);
    }
    // face runs from 1 (heading left) through 0 (toward you) to -1 (heading right).
    const drawSteve = () => {
      const p=steve, ease=step(0,1,p.roll), yaw=PI/2+p.face*PI/2*.94, eyeAt=toSea(p.x,p.y);
      const aim=near()?Math.atan2(eyeAt[1]-mouse.y,mouse.x-eyeAt[0]):.9, left=p.face>0?-1:1;
      drawLife('steve',{x:p.x,y:p.y,size:width()*p.size,rot:turnTo(yaw,p.pitch+ease*TAU,-.10*left),wave:[.24,.085,4.4],fins:[.055,.012],
        body:[p.beat,p.effort||.6,p.turn*1.1],paddle:[p.fin,1],eye:[.409,.055,.056],look:[cos(aim)*left,sin(aim),elapsed%5.3<.13?.1:1]});
    };
    const drawTurtle = () => {
      const p=turtle, ease=step(0,1,p.roll), left=p.face>0?-1:1;
      drawLife('turtle',{x:p.x,y:p.y,size:width()*1.55,rot:turnTo(PI/2+p.face*PI/2*.80,p.pitch,.42*left+ease*TAU),wave:[.5,.01,3],fins:[.62,.006],
        body:[p.beat,1,0],paddle:[p.beat,.35+.65*(p.power||1)],left});
    };
    return {
      size() {view.width=Math.ceil(w*ratio);view.height=Math.ceil(h*ratio);},
      draw() {
        gl.viewport(0,0,view.width,view.height); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(...(printed?[...ink.mint,1]:[0,0,0,0])); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        const paint=()=>{gl.useProgram(flat.p);gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,stream);gl.uniform4f(flat.u.pl,place.x,place.y,place.sx,place.sy);gl.uniform2f(flat.u.vp,w,h);};
        const picture=(t,x,y,X,Y)=>{gl.uniform1f(flat.u.kind,1);gl.bindTexture(gl.TEXTURE_2D,t);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([x,y,0,0,X,y,1,0,x,Y,0,1,x,Y,0,1,X,y,1,0,X,Y,1,1]),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6);};
        if (printed) {
          paint();
          for (let i=0;i<RAYS.length;i+=2) {
            // Beams hang from the surface and sway at the bottom.
            const s=pace*(26*sin(elapsed*.24+i*.7)+mouse.lean*22), v=pace*9*sin(elapsed*.41+i*1.3), [a,b]=RAYS[i], [c,d]=RAYS[i+1];
            poly([a,c,[d[0]+s+v,d[1]],[b[0]+s-v,b[1]]],[0,1,2,0,2,3],ink.teal);
          }
          poly(NIGHT,[0,1,2,0,2,3,0,3,6,3,4,5,3,5,6],ink.navy);
          FISH.forEach(([pts,tris],i)=>{
            // Two shadows cross the deep blue, then circle back unseen.
            const span=1230, cx=pts===FISH[0][0]?1394:1283, go=((elapsed*(15-i*2)*pace+cx-1010)%span)-(cx-1010), y=8*sin(elapsed*.5+i*2);
            poly(pts.map(p=>{const t=clamp((cx+66-p[0])/130);return [p[0]+go,p[1]+y+t*t*9*sin(elapsed*4.2*pace-t*2+i)];}),tris,ink.navy);
          });
        }
        if (turtle.here && !turtle.front) drawTurtle();
        if (!steve.front && awake()) drawSteve();
        if (printed) {
          for (let j=0,k=0;j<=NY;j++) for (let i=0;i<=NX;i++) {const s=i/NX,t=j/NY,q=bend(820+1210*s,140+500*t);net[k++]=q[0];net[k++]=q[1];net[k++]=s;net[k++]=t;}
          paint(); gl.bindVertexArray(cloth); gl.bindBuffer(gl.ARRAY_BUFFER,clothData); gl.bufferSubData(gl.ARRAY_BUFFER,0,net);
          gl.uniform1f(flat.u.kind,2); gl.uniform1f(flat.u.now,elapsed); gl.uniform2f(flat.u.at,shark.x,shark.y); gl.bindTexture(gl.TEXTURE_2D,pictures.shark);
          gl.drawElements(gl.TRIANGLES,weave.length,gl.UNSIGNED_SHORT,0);
          // His eye follows whoever is most interesting.
          paint(); const e=bend(1200,311), m=near()?toArt(mouse.x,mouse.y):turtle.here&&turtle.front?[turtle.x,turtle.y]:!steve.gone?[steve.x,steve.y]:[600,330];
          const a=Math.atan2(m[1]-e[1],m[0]-e[0]), lid=elapsed%7.7<.2?.12:1;
          disc(e[0],e[1],15,15*lid,ink.cream); if (lid===1) {disc(e[0]+6*cos(a),e[1]+6*sin(a),8.6,8.6,ink.navy);disc(e[0]+6*cos(a)-2.6,e[1]+6*sin(a)-3,2.5,2.5,ink.cream);}
          picture(pictures.front,1040,0,2042,770);
        }
        if (turtle.here && turtle.front) drawTurtle();
        if (steve.front && awake()) drawSteve();
      }
    };
  }

  /* ---- The loose, light things: shoal, plankton, bubbles ---- */
  const bubbles = Array.from({length:34},()=>({x:rand(0,1),y:rand(0,1),r:rand(.85,4.4),speed:rand(5,18),phase:rand(0,6.28)}));
  const school = Array.from({length:8},(_,i)=>({x:i*32,y:rand(-26,26),scale:rand(.4,.82),dx:0,dy:0,vx:0,vy:0}));
  const krill = Array.from({length:26},()=>({x:rand(430,900),y:rand(180,520),r:rand(1.2,2.7),phase:rand(0,TAU),fade:0}));
  const fish = new Path2D('M-21 0Q-10-11 4-6L8-9 7-5 14-1Q18-2 22-6L20 0 22 6 14 1Q6 7-1 6L-6 9-5 5Q-16 5-21 0Z');
  function pearl(x,y,r,alpha) {
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.globalAlpha=alpha;
    if (r<2) {ctx.fill();return;}
    ctx.stroke();
    ctx.beginPath();ctx.arc(x-r*.3,y-r*.35,r*.2,0,TAU);ctx.fill();
  }
  function drawLight(dt) {
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle=ctx.fillStyle='#bcfff3'; ctx.lineWidth=1;
    for (const b of bubbles) {
      b.y-=b.speed*dt*(gentle?.25:1)/max(1,h);
      if (b.y < -.05) b.y=1.04;
      const x=b.x*w + 12*sin(elapsed*.7+b.phase);
      if ((w>760 && x<w*.33) || (x>w*.47 && x<w*.94 && b.y>.26 && b.y<.64)) continue;
      pearl(x,b.y*h,b.r,.17+.11*sin(elapsed+b.phase));
    }
    if (world && printed) {
      // Plankton drifts past his nose. When he opens up, it streams in.
      const [mx,my]=bend(930,338); ctx.fillStyle='#ffeab8';
      for (const k of krill) {
        const dx=mx-k.x, dy=my-k.y, d=max(1,hypot(dx,dy)), pull=shark.gulp*clamp(1-d/430)*620;
        k.x+=((9+5*sin(k.phase))*pace+dx/d*pull)*dt; k.y+=(5*sin(elapsed*.8+k.phase)*pace+dy/d*pull)*dt;
        k.fade=min(1,k.fade+dt*.5);
        if (d<34 && pull>0 || k.x>880 && k.y>225) {k.x=rand(430,790);k.y=rand(180,520);k.fade=-rand(0,2);}
        if (k.fade<=0 || w>760 && k.x*place.sx+place.x<w*.375) continue;
        const [x,y]=toSea(k.x,k.y); ctx.globalAlpha=k.fade*(.42+.25*sin(elapsed*1.7+k.phase)); ctx.beginPath(); ctx.arc(x,y,k.r*max(.75,min(1.1,w/1300)),0,TAU); ctx.fill();
      }
      ctx.fillStyle='#bcfff3';
    }
    for (let i=bursts.length-1; i>=0; i--) {
      const b=bursts[i];
      b.vy-=80*dt;b.vx*=Math.pow(.18,dt);
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      if (b.life<0) bursts.splice(i,1);
      else pearl(b.x,b.y,b.r,min(b.life,.8));
    }
    if (!gentle && w>760) {
      // Independent spring returns keep the shoal coherent after a pointer passes.
      const s = min(1.3,w/1180+.22);
      const lead = w*.7-((elapsed*36+w*.26)%(w*.42+250*s));
      ctx.fillStyle='#91e5c4';
      for (const [i,f] of school.entries()) {
        const x=lead+f.x*s;
        const y=.13*h+f.y*s+sin(elapsed*1.5+i)*4;
        const ax=x-mouse.x, ay=y-mouse.y;
        const d=max(1,hypot(ax,ay)), force=max(0,135-d)*12;
        f.vx+=(ax*force/d-f.dx*18-f.vx*7)*dt;
        f.vy+=(ay*force/d-f.dy*18-f.vy*7)*dt;
        f.dx+=f.vx*dt; f.dy+=f.vy*dt;
        const fade = min(1,(x-w*.34)/65,(w*.59-x)/50);
        if(fade<=0)continue;
        ctx.save();ctx.translate(x+f.dx,y+f.dy);ctx.rotate(-.12+sin(elapsed*2+i)*.08);
        ctx.scale(f.scale*s*(1+cos(elapsed*5+i)*.07),f.scale*s);
        ctx.globalAlpha=fade*.58;ctx.fill(fish);ctx.restore();
      }
    }
    ctx.globalAlpha=1;
  }

  /* ---- Pointer: look, tap, play ---- */
  const over = (p,wide,tall) => {const [x,y]=toSea(p.x,p.y);return abs(mouse.x-x)<wide && abs(mouse.y-y)<tall;};
  const under = () => {
    if (!world) return '';
    if (awake() && over(steve,width()*.55,width()*.3)) return 'steve';
    if (turtle.here && over(turtle,width()*.75,width()*.45)) return 'turtle';
    const a=toArt(mouse.x,mouse.y); return printed && inside(a[0]-shark.x,a[1]-shark.y) ? 'shark' : '';
  };
  const point = e => {const r=sea.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;mouse.at=performance.now();};
  cover.addEventListener('pointermove',e=>{
    point(e); if (e.pointerType==='mouse') cover.style.cursor=running && !e.target.closest('a,button') && under() ? 'pointer' : '';
  },{passive:true});
  cover.addEventListener('pointerleave',e=>{if (e.pointerType==='mouse') mouse.x=mouse.y=-500;});
  cover.addEventListener('pointerdown',e=>{
    if (e.target.closest('a,button') || !running) return;
    point(e); splash(mouse.x,mouse.y);
    const who=under();
    if (who==='steve') dispatchEvent(new CustomEvent('dffl:tap',{detail:{x:e.clientX,y:e.clientY}}));
    if (who && who!=='steve') dispatchEvent(new CustomEvent('dffl:met',{detail:who}));
    if (who==='steve' && !steve.roll) steve.roll=1;
    else if (who==='turtle' && !turtle.roll) turtle.roll=1;
    else if (who==='shark') {gulp();shark.kick=1;for (let i=0;i<4;i++) splash(...toSea(...bend(1290+i*32,390+i*6)),5);}
  },{passive:true});

  /* ---- Clock ---- */
  const resize = () => {
    w=sea.clientWidth; h=sea.clientHeight;
    ratio=min(window.devicePixelRatio||1,world&&world.slow?1:2);
    canvas.width=Math.ceil(w*ratio); canvas.height=Math.ceil(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    place=printed ? {x:art.offsetLeft,y:art.offsetTop,sx:art.offsetWidth/2042,sy:art.offsetHeight/770} : {x:0,y:0,sx:w/2042,sy:h/770};
    if (world) {world.size();if (!running) world.draw();}
    if (!running && frame) drawLight(0);
  };
  let slow=0, frames=0;
  function tick(t) {
    const raw=t-prev, dt=min(.04,raw/1000);
    prev=t; elapsed+=dt*(gentle?.45:1);
    if (world) {
      mouse.lean+=((near()?mouse.x/max(1,w)*2-1:0)-mouse.lean)*min(1,dt*1.6);
      moveShark(dt); swimTurtle(dt); swimSteve(dt); world.draw();
      // A computer that can't keep up gets a coarser picture, then the still one.
      if (raw<400) {slow+=raw;frames++;}
      if (frames===90) {if (slow/90>42) {if (world.slow || ratio===1) world.leave(); else {world.slow=true;resize();}} slow=frames=0;}
    }
    drawLight(dt);
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    const stopped = root.dataset.paused==='true';
    const go = !stopped && !document.hidden && visible && !reduce.matches;
    if (visible) load();
    running=go; cancelAnimationFrame(frame);
    if (go) {prev=performance.now();slow=frames=0;frame=requestAnimationFrame(tick);}
  }
  addEventListener('dffl:motion',sync);

  /* ---- Steve belongs to the whole site: he leaves here for the page and comes back ---- */
  let gave=false;
  function lost() {gave=true;dispatchEvent(new Event('dffl:cover'));}
  const sent = () => {try {return localStorage.getItem('dffl-steve')==='away';} catch {return false;}};
  steve.gone=!!document.querySelector('.steve') && sent();
  const shared=window.dffl=window.dffl||{};
  shared.cover={
    here:()=>!gave,
    share() {const r=sea.getBoundingClientRect();return clamp((min(r.bottom,innerHeight)-max(r.top,0))/max(1,min(r.height,innerHeight)));},
    size:width,
    spot() {const r=sea.getBoundingClientRect(),q=toSea(1330,600);return gave||!world?null:[r.left+q[0],r.top+q[1]];},
    give() {
      if (!world || steve.gone) return null;
      const p=steve,r=sea.getBoundingClientRect(),q=toSea(p.x,p.y); p.gone=true; p.leaving=false;
      // Behind the shark nobody sees him go, so he comes in from the side instead.
      return p.front && r.top+q[1]>-width() ? {x:r.left+q[0],y:r.top+q[1],face:p.face,pitch:p.pitch,W:width()*p.size,beat:p.beat} : null;
    },
    take(o) {
      if (!world) return false;
      const r=sea.getBoundingClientRect(); [steve.x,steve.y]=toArt(o.x-r.left,o.y-r.top);
      Object.assign(steve,{gone:false,leaving:false,front:true,size:1,vx:o.vx/place.sx*.4,vy:0,face:o.face,want:o.want,pitch:o.pitch,beat:o.beat,look:1}); return true;
    }
  };
  addEventListener('dffl:steve',e=>{
    if (e.detail.away) {if (!steve.gone) {steve.leaving=true;steve.vx=0;}}
    else if (shared.cover.share()>=.45) {Object.assign(steve,{gone:false,leaving:false,front:false,leg:0,vx:0,vy:0,look:0});[steve.x,steve.y]=LAPS[0];}
  });

  // Fetch the layers only when they will be used, after the page itself is ready.
  // With motion off or paused, the same animals hold one good pose.
  function pose() {
    const p=turtle; p.here=true; p.front=true; p.path=VISITS[0].path; p.trip=1; p.u=2.1; elapsed=1; [p.x,p.y]=curve(p.path,p.u); p.beat=3.6; p.pitch=-.12;
    const W=width()/place.sx; steve.x=p.x+W*.85; steve.y=p.y-W*.42; steve.face=steve.want=1; steve.pitch=-.08;
  }
  let asked=false;
  function load() {
    if (asked) return; if (navigator.connection?.saveData) {lost();return;}
    asked=true;
    const go=async()=>{
      const view=document.createElement('canvas'); view.className='sea-life';
      const gl=view.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true});
      if (!gl) {lost();return;}
      const base=sea.dataset.assets, v='?ver='+sea.dataset.ver;
      const picture=async n=>{const i=new Image();i.src=base+'images/'+n+'.webp'+v;await i.decode();return i;};
      const names=printed?['steve','turtle','shark','front']:['steve','turtle'];
      const [life,...pics]=await Promise.all([Promise.all(['steve','turtle'].map(n=>fetch(base+'models/'+n+'.json'+v).then(r=>r.json()))),...names.map(picture)]);
      const files={life:{steve:life[0],turtle:life[1]}}; names.forEach((n,i)=>{files[n]=pics[i];});
      const made=makeWorld(gl,view,files);
      made.leave=()=>{world=null;view.remove();lost();};
      view.addEventListener('webglcontextlost',made.leave);
      world=made; canvas.before(view); resize(); if (!running) pose(); world.draw();
      requestAnimationFrame(()=>view.classList.add('here'));
    };
    const start=()=>go().catch(()=>{world=null;lost();});
    if (document.readyState==='complete') start(); else window.addEventListener('load',start,{once:true});
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(sea);
  else window.addEventListener('resize',resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(cover);
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
