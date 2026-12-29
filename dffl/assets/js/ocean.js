/**
 * The sea lives on one transparent canvas. Particles and fish are independent of
 * the printed cover and never intercept clicks. No network, storage or JS needed
 * for reading. #35, #52 and the trip links are public dive-app permalinks.
 */
(() => {
  'use strict';
  const qs = (sel, el = document) => el.querySelector(sel);
  const root = document.documentElement;
  const cover = qs('.tide-cover');
  const sea = qs('.water');
  const game = qs('#reef-game');
  const start = qs('.find-steve');
  const pause = qs('.pause-sea');
  const canvas = qs('.plankton');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const gentle = root.dataset.motion === 'gentle';
  const rand = (a,b) => a + Math.random()*(b-a);
  const mouse = {x:-500,y:-500,at:-1e5};
  const bursts = [];
  let count = 0;
  let running = false;
  let found = false;
  let w = 0, h = 0;

  function splash(x,y) {
    if (!running || gentle) return;
    for (let i=0; i<13; i++) {
      const angle = rand(0, Math.PI*2), speed = rand(15,110);
      bursts.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:rand(2,8),life:rand(.7,1.55)});
    }
    if (bursts.length>130) bursts.splice(0,bursts.length-130);
  }


  // Steve, in the same flat ink as the cover. One set of shapes draws both the
  // swimmer on the canvas and the still one in the game. Nose at x 0, tail at 204.
  const STEVE = {
    fins:['M150-3C165-12 182-30 204-40 196-23 186-9 181 0 186 9 196 23 204 40 182 30 165 12 150 3Z','M116-23C122-44 136-59 152-65 150-46 148-30 141-10Z','M110 22C119 40 132 48 147 50 145 36 143 22 139 9Z','M62 29C68 46 80 55 94 58 93 45 89 35 82 27Z'],
    crest:'M46-29 53-50 62-36 69-57 77-39 84-58 91-39 98-54 105-34 111-45 119-22 80-20Z',
    body:'M0 3C13-17 36-34 67-34 101-34 129-19 157-6L157 6C129 20 101 32 67 32 38 32 14 23 0 11-3 8-3 6 0 3Z',
    cream:['M9 16C38 23 102 20 156 4 128 20 101 32 67 32 42 32 21 25 9 16Z','M56-22C86-26 122-14 146-4 120-10 88-19 56-18Z','M59-11C90-14 124-7 149-1 122-3 90-7 59-7Z','M59 1C90-1 124 0 149 2 122 5 90 6 59 5Z','M43-25C55-10 55 9 46 23 49 8 49-10 43-25Z'],
    mouth:'M-1 9C5 12 11 12 17 9 12 15 4 15-1 9Z',
    paddle:'M52 7C62 2 80 8 90 22 76 25 59 21 52 13Z',
    ink:{fin:'#ff7500',body:'#e85d18',cream:'#ffeab8',navy:'#001d31'}
  };
  const portrait = game && qs('.squirrelfish svg');
  if (portrait) {
    const c = STEVE.ink, all = [...STEVE.fins,STEVE.crest,STEVE.body].join('');
    portrait.innerHTML = '<path fill="'+c.cream+'" stroke="'+c.cream+'" stroke-width="7" stroke-linejoin="round" d="'+all+'"/>'+
      '<path fill="'+c.fin+'" d="'+STEVE.fins.join('')+STEVE.crest+'"/><path fill="'+c.body+'" d="'+STEVE.body+'"/>'+
      '<path fill="'+c.cream+'" d="'+STEVE.cream.join('')+'"/><path fill="'+c.navy+'" d="'+STEVE.mouth+'"/>'+
      '<path fill="'+c.fin+'" stroke="'+c.cream+'" stroke-width="2.5" d="'+STEVE.paddle+'"/>'+
      '<circle cx="25" cy="-7" r="13" fill="'+c.navy+'" stroke="'+c.cream+'" stroke-width="3.5"/><circle cx="21" cy="-11" r="4" fill="#fff"/>';
  }

  // A repeatable keyboard-friendly game. The target stays put until selected.
  if (game) {
    const hint = qs('.reef-hint');
    const steve = qs('.squirrelfish');
    const reward = qs('.reef-reward');
    const again = qs('[data-repeat]');
    let last = 0;
    function place() {
      const x = (last + rand(.32,.67)) % 1;
      last = x;
      const y = rand(.35,1.2);
      steve.style.left = (12+x*76)+'%';
      steve.style.top = (34+y*21)+'%';
      steve.style.transform = x>.5 ? 'scaleX(-1)' : '';
      steve.classList.remove('lit');
      hint.textContent = hint.dataset.task + '  ·  ' + count + ' / 3';
    }
    function toggle(open) {
      cover.classList.toggle('hunting',open);
      start.setAttribute('aria-expanded',String(open));
      qs('span',start).textContent = open ? start.dataset.end : start.dataset.start;
      game.hidden = !open;
      if (!open) { start.focus({preventScroll:true}); return; }
      reward.hidden = true;
      steve.hidden = hint.hidden = found = false;
      count = 0;
      place();
      if (start.matches(':focus-visible')) steve.focus({preventScroll:true});
    }
    start.addEventListener('click',()=>toggle(game.hidden));
    again.addEventListener('click',()=>toggle(true));
    document.addEventListener('keydown',e=>{
      if (!game.hidden && e.key==='Escape' && !qs('dialog[open]')) toggle(false);
    });
    steve.addEventListener('click',()=>{
      const r = steve.getBoundingClientRect(), s = sea.getBoundingClientRect();
      splash(r.left-s.left+r.width/2,r.top-s.top+r.height/2);
      if (++count<3) { place(); return; }
      steve.hidden = hint.hidden = found = true;
      reward.hidden = false;
      qs('a',reward).focus({preventScroll:true});
    });
    game.addEventListener('pointermove',e=>{
      if (found) return;
      const r = steve.getBoundingClientRect();
      steve.classList.toggle('lit',Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<105);
    });
  }
  if (cover) {
    cover.addEventListener('pointermove',e=>{
      const r = sea.getBoundingClientRect();
      mouse.x = e.clientX-r.left;
      mouse.y = e.clientY-r.top;
      mouse.at = performance.now();
      if (game && !game.hidden && !found) {
        sea.style.setProperty('--x',mouse.x+'px');
        sea.style.setProperty('--y',mouse.y+'px');
      }
    },{passive:true});
    cover.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')mouse.x=mouse.y=-500;});
    cover.addEventListener('pointerdown',e=>{
      if (e.target.closest('a,button') || !running) return;
      const r = sea.getBoundingClientRect();
      mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; mouse.at=performance.now();
      splash(mouse.x,mouse.y);
    },{passive:true});
  }

  if (canvas && canvas.getContext('2d')) {
    const ctx = canvas.getContext('2d');
    const bubbles = Array.from({length:34},()=>({
      x:rand(0,1),y:rand(0,1),r:rand(.85,4.4),speed:rand(5,18),phase:rand(0,6.28)
    }));
    const school = Array.from({length:8},(_,i)=>({
      x:i*32, y:rand(-26,26),scale:rand(.4,.82),dx:0,dy:0,vx:0,vy:0
    }));
    const fish = new Path2D('M-21 0Q-10-11 4-6L8-9 7-5 14-1Q18-2 22-6L20 0 22 6 14 1Q6 7-1 6L-6 9-5 5Q-16 5-21 0Z');

    /* Steve swims laps around the whale shark: behind its back one way, under its
       chin the other. He comes over to look at a resting pointer, and does a loop
       when tapped. Positions are in the cover art's own 2042 x 770 pixels. */
    const SHARK = '840,311 849,283 874,255 915,230 979,211 1055,200 1106,198 1176,204 1265,216 1360,233 1474,256 1493,246 1532,208 1576,180 1614,163 1640,157 1650,162 1646,183 1636,224 1634,261 1643,289 1662,312 1709,329 1741,335 1765,335 1786,318 1803,308 1809,311 1811,324 1824,332 1849,329 1868,314 1894,264 1925,221 1964,186 2002,164 2029,154 2032,158 2008,199 1983,242 1965,286 1964,324 1976,361 1999,396 2023,418 2018,421 1976,414 1932,392 1894,364 1881,361 1856,371 1833,386 1823,405 1819,418 1805,419 1771,405 1723,425 1709,442 1704,464 1707,480 1754,518 1789,555 1802,579 1795,588 1760,585 1665,555 1538,512 1468,492 1411,502 1328,513 1258,518 1176,512 1106,500 1107,516 1030,552 947,596 899,626 890,621 896,592 922,549 960,505 995,473 1004,472 979,455 941,430 903,399 874,374 852,342'.split(' ').map(p=>p.split(',').map(Number));
    const LAPS = [[2230,190],[1900,205],[1640,215],[1400,205],[1180,160],[960,165],[812,285],[858,520],[1130,585],[1420,560],[1700,590],[1960,440],[2230,400]];
    const BACK = 6; // The first legs of the lap pass behind the shark.
    const art = qs('.cover-art'), drawn = !cover.classList.contains('custom-art');
    const flat = d => {
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);
      const len = path.getTotalLength(), n = Math.ceil(len/3);
      return Array.from({length:n},(_,i)=>{const p=path.getPointAtLength(i/n*len);return [p.x,p.y];});
    };
    const skin = {fins:STEVE.fins.map(flat),crest:flat(STEVE.crest),body:flat(STEVE.body),cream:STEVE.cream.map(flat),mouth:flat(STEVE.mouth),paddle:flat(STEVE.paddle)};
    const pal = {x:1500,y:575,vx:0,vy:0,leg:9.4,face:1,want:1,front:true,size:1,beat:0,tilt:0,loop:0,drift:0,look:0,box:null};
    let place = {x:0,y:0,sx:1,sy:1};
    const locate = () => {
      place = drawn ? {x:art.offsetLeft,y:art.offsetTop,sx:art.offsetWidth/2042,sy:art.offsetHeight/770} : {x:0,y:0,sx:w/2042,sy:h/770};
    };
    const spot = u => {
      const i=Math.min(LAPS.length-2,Math.floor(u)), f=u-i, at=k=>LAPS[Math.max(0,Math.min(LAPS.length-1,k))];
      return [0,1].map(k=>{
        const a=at(i-1)[k],b=at(i)[k],c=at(i+1)[k],d=at(i+2)[k];
        return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);
      });
    };
    const inShark = (x,y) => {
      let hit=false;
      for (let i=0,j=SHARK.length-1;i<SHARK.length;j=i++) {
        const [ax,ay]=SHARK[i],[bx,by]=SHARK[j];
        if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) hit=!hit;
      }
      return hit;
    };
    const near = () => performance.now()-mouse.at<5000 && mouse.x>w*(w>760?.4:0) && mouse.y>0 && mouse.y<h && !(game&&!game.hidden);
    const reach = () => (w>760 ? Math.max(96,Math.min(190,w*.098)) : w*.23)/204;
    function swim(dt) {
      const pace = gentle?.5:1, m=[(mouse.x-place.x)/place.sx,(mouse.y-place.y)/place.sy];
      const curious = near() && pal.front;
      let goal, speed;
      if (curious) {
        // Stop a nose length short of the pointer and watch it.
        const gap = 118*reach()/place.sx, side = pal.x<m[0]?-1:1;
        goal=[m[0]+side*gap,m[1]+Math.sin(elapsed*1.7)*7]; speed=430;
        if (Math.abs(m[0]-pal.x)>gap*.35) pal.want=side;
        pal.look=1;
      } else {
        if (pal.look) { // Rejoin the lap at the nearest point in front.
          pal.look=0; let best=1e9;
          for (let u=BACK+1.6;u<LAPS.length-1.6;u+=.1) {const p=spot(u),d=Math.hypot(p[0]-pal.x,p[1]-pal.y);if(d<best){best=d;pal.leg=u;}}
        }
        const here=spot(pal.leg), lag=Math.hypot(here[0]-pal.x,here[1]-pal.y), i=Math.floor(pal.leg), a=LAPS[i], b=LAPS[Math.min(i+1,LAPS.length-1)];
        const v = (near()?250:118+46*Math.sin(elapsed*.43))*pace;
        if (lag<150) pal.leg += v*dt/Math.max(90,Math.hypot(b[0]-a[0],b[1]-a[1]));
        if (pal.leg>=LAPS.length-1) {pal.leg=0;pal.x=LAPS[0][0];pal.y=LAPS[0][1];pal.vx=pal.vy=0;pal.drift=rand(-16,16);}
        goal=spot(pal.leg); goal[1]+=pal.drift+Math.sin(elapsed*.9)*8; speed=300;
        const going=spot(Math.min(LAPS.length-1.001,pal.leg+.35))[0]-spot(pal.leg)[0];
        if (Math.abs(going)>9) pal.want = going<0?1:-1;
      }
      // A soft spring, capped so he never outruns a real fish.
      pal.vx+=((goal[0]-pal.x)*7-pal.vx*4.6)*dt; pal.vy+=((goal[1]-pal.y)*7-pal.vy*4.6)*dt;
      const fast=Math.hypot(pal.vx,pal.vy), cap=speed*pace; if (fast>cap) {pal.vx*=cap/fast;pal.vy*=cap/fast;}
      pal.x+=pal.vx*dt; pal.y+=pal.vy*dt;
      pal.face+=Math.max(-3.4*dt,Math.min(3.4*dt,pal.want-pal.face));
      pal.tilt+=(Math.max(-.42,Math.min(.42,pal.vy/260))-pal.tilt)*Math.min(1,dt*4);
      pal.beat+=dt*(4.2+Math.min(1,fast/260)*9)*(gentle?.6:1);
      if (pal.loop>0) pal.loop=Math.max(0,pal.loop-dt*1.15);
      // Change sides of the shark only in open water, so he never pops through it.
      const wish = pal.leg>=BACK || curious;
      if (wish!==pal.front && (!drawn || !pal.box || !pal.box.some(p=>inShark(p[0],p[1])))) pal.front=wish;
      pal.size+=((pal.front?1:.8)-pal.size)*Math.min(1,dt*1.6);
    }
    function steve() {
      const size=reach()*pal.size, X=place.x+pal.x*place.sx, Y=place.y+pal.y*place.sy;
      const turn=pal.face<0?-1:1, wide=Math.max(.16,Math.sin(Math.min(1,Math.abs(pal.face))*Math.PI/2));
      const ease=pal.loop*pal.loop*(3-2*pal.loop), spin=(pal.tilt*-1+ease*Math.PI*2)*turn, c=Math.cos(spin), s=Math.sin(spin);
      const sweep=.8+.2*Math.cos(pal.beat);
      const warp = (px,py) => {
        // The wave grows toward the tail, which also swings away from the viewer.
        const t=Math.max(0,(px-30)/174), bx=(px>142?142+(px-142)*sweep:px)-96, by=py+Math.sin(pal.beat-t*3.1)*11*t*t+Math.sin(pal.beat)*1.1;
        const fx=bx*wide*turn*size, fy=by*size;
        return [X+fx*c-fy*s,Y+fx*s+fy*c];
      };
      const trace = (pts,bend) => {
        pts.forEach((p,i)=>{const q=bend?warp(...bend(p[0],p[1])):warp(p[0],p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});
        ctx.closePath();
      };
      const fill = (color,...shapes) => {ctx.beginPath();shapes.forEach(p=>trace(p));ctx.fillStyle=color;ctx.fill();};
      pal.box=skin.body.filter((_,i)=>i%6===0).concat([[204,-40],[204,40],[84,-58]]).map(p=>warp(p[0],p[1])).map(p=>[(p[0]-place.x)/place.sx,(p[1]-place.y)/place.sy]);
      ctx.save(); ctx.globalAlpha=1;
      if (drawn && !pal.front) {
        ctx.beginPath(); ctx.rect(0,0,w,h);
        SHARK.forEach(([x,y],i)=>{const q=[place.x+x*place.sx,place.y+y*place.sy];i?ctx.lineTo(...q):ctx.moveTo(...q);});
        ctx.closePath(); ctx.clip('evenodd');
      }
      const k=STEVE.ink;
      ctx.lineJoin='round';
      ctx.beginPath(); [...skin.fins,skin.crest,skin.body].forEach(p=>trace(p));
      ctx.strokeStyle=k.cream; ctx.lineWidth=Math.max(3,7*size); ctx.stroke();
      fill(k.fin,...skin.fins,skin.crest); fill(k.body,skin.body); fill(k.cream,...skin.cream); fill(k.navy,skin.mouth);
      const flap=.35+.5*Math.sin(pal.beat*.62);
      ctx.beginPath();
      trace(skin.paddle,(x,y)=>{const a=x-52,b=y-9;return [52+a*Math.cos(flap)-b*Math.sin(flap),9+a*Math.sin(flap)+b*Math.cos(flap)];});
      ctx.fillStyle=k.fin; ctx.fill(); ctx.lineWidth=Math.max(1,2.4*size); ctx.stroke();
      // One big nocturnal eye. The glint follows the pointer.
      const eye=warp(25,-7), aim=near()?Math.atan2(mouse.y-eye[1],mouse.x-eye[0]):Math.atan2(-.6,-turn);
      const blink=elapsed%5.3<.13?.12:1;
      ctx.translate(eye[0],eye[1]); ctx.rotate(spin); ctx.scale(Math.max(.4,wide),1);
      ctx.beginPath(); ctx.arc(0,0,14.5*size,0,Math.PI*2); ctx.fillStyle=k.cream; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0,0,12*size,12*size*blink,0,0,Math.PI*2); ctx.fillStyle=k.navy; ctx.fill();
      if (blink===1) {ctx.beginPath(); ctx.arc(Math.cos(aim-spin)*5.6*size,Math.sin(aim-spin)*5.6*size,3.9*size,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();}
      ctx.restore();
    }
    const away = () => game && !game.hidden; // During the game he is the one hiding.
    cover.addEventListener('pointerdown',e=>{
      if (!running || away() || e.target.closest('a,button')) return;
      const r=sea.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      const dx=x-(place.x+pal.x*place.sx), dy=y-(place.y+pal.y*place.sy);
      if (Math.abs(dx)<115*reach() && Math.abs(dy)<62*reach() && !pal.loop) {pal.loop=1;splash(x,y);}
    },{passive:true});
    let elapsed = 0, frame = 0, prev = 0, visible = true;
    const pauseLabel = pause.title;
    const resize = () => {
      w = sea.clientWidth; h = sea.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1,2);
      canvas.width = Math.ceil(w*ratio); canvas.height = Math.ceil(h*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      locate();
      if (!running) still();
    };
    function pearl(x,y,r,alpha) {
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.globalAlpha=alpha;
      if (r<2) {ctx.fill();return;}
      ctx.stroke();
      ctx.beginPath();ctx.arc(x-r*.3,y-r*.35,r*.2,0,Math.PI*2);ctx.fill();
    }
    function draw(t) {
      const dt = Math.min(.04, (t-prev)/1000);
      prev = t; elapsed += dt*(gentle?.45:1);
      ctx.clearRect(0,0,w,h);
      ctx.strokeStyle=ctx.fillStyle='#bcfff3'; ctx.lineWidth=1;
      for (const b of bubbles) {
        b.y-=b.speed*dt*(gentle?.25:1)/Math.max(1,h);
        if (b.y < -.05) b.y=1.04;
        const x=b.x*w + 12*Math.sin(elapsed*.7+b.phase);
        if ((w>760 && x<w*.33) || (x>w*.47 && x<w*.94 && b.y>.26 && b.y<.64)) continue;
        pearl(x,b.y*h,b.r,.17+.11*Math.sin(elapsed+b.phase));
      }
      for (let i=bursts.length-1; i>=0; i--) {
        const b=bursts[i];
        b.vy-=80*dt;b.vx*=Math.pow(.18,dt);
        b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
        if (b.life<0) bursts.splice(i,1);
        else pearl(b.x,b.y,b.r,Math.min(b.life,.8));
      }
      if (!gentle && w>760) {
        // Independent spring returns keep the shoal coherent after a pointer passes.
        const s = Math.min(1.3,w/1180+.22);
        const lead = w*.7-((elapsed*36+w*.26)%(w*.42+250*s));
        ctx.fillStyle='#91e5c4';
        for (const [i,f] of school.entries()) {
          const x=lead+f.x*s;
          const y=.13*h+f.y*s+Math.sin(elapsed*1.5+i)*4;
          const ax=x-mouse.x, ay=y-mouse.y;
          const d=Math.max(1,Math.hypot(ax,ay)), force=Math.max(0,135-d)*12;
          f.vx+=(ax*force/d-f.dx*18-f.vx*7)*dt;
          f.vy+=(ay*force/d-f.dy*18-f.vy*7)*dt;
          f.dx+=f.vx*dt; f.dy+=f.vy*dt;
          const fade = Math.min(1,(x-w*.34)/65,(w*.59-x)/50);
          if(fade<=0)continue;
          ctx.save();ctx.translate(x+f.dx,y+f.dy);ctx.rotate(-.12+Math.sin(elapsed*2+i)*.08);
          ctx.scale(f.scale*s*(1+Math.cos(elapsed*5+i)*.07),f.scale*s);
          ctx.globalAlpha=fade*.58;ctx.fill(fish);ctx.restore();
        }
      }
      ctx.globalAlpha=1;
      if (!away()) {swim(dt);steve();}
      frame=requestAnimationFrame(draw);
    }
    // Reduced motion gets one calm drawing of Steve and no animation.
    function still() {
      if (!reduce.matches && !frame) return;
      ctx.clearRect(0,0,w,h); steve();
    }
    function sync() {
      const stopped = root.dataset.paused==='true';
      pause.setAttribute('aria-pressed',String(stopped));
      pause.title=stopped ? pause.dataset.resume : pauseLabel;
      running = !stopped && !document.hidden && visible && !reduce.matches;
      cancelAnimationFrame(frame);
      if (running) {prev=performance.now();frame=requestAnimationFrame(draw);}
      else if (reduce.matches) still();
    }
    pause.addEventListener('click',()=>{
      const stopped=root.dataset.paused!=='true';
      root.dataset.paused=String(stopped);
      try { localStorage.setItem('dffl-still',stopped?'yes':'no'); } catch {}
      sync();
    });
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(sea);
    else window.addEventListener('resize',resize);
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(cover);
    reduce.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
  }

  // Read only public records, on demand, from the configured same-origin journal.
  const strip = qs('.dive-strip');
  if (!strip) return;
  const rootURL = new URL(strip.dataset.base,location.href);
  let dives = [
    {"id":"52","t":"Hello, turtle!","s":"L'Abym, Soufrière Bay","ft":87,"min":56,"f":80,"prof":[[0,0],[0,0],[1,8],[3,11],[5,5],[7,7],[9,16],[11,41],[13,39],[15,61],[17,77],[19,84],[21,64],[23,53],[25,52],[27,47],[29,27],[31,28],[33,24],[35,20],[37,19],[39,18],[41,13],[43,11],[45,8],[47,12],[49,12],[51,1],[53,1],[55,1],[56,0],[56.3,0]]},
    {"id":"11","t":"South shore, round two","s":"South shore, Roatán","ft":73,"min":59,"f":81,"prof":[[0,0],[0,0],[1,11],[3,19],[5,22],[7,45],[9,63],[11,69],[13,72],[15,60],[17,47],[19,32],[21,29],[23,42],[25,16],[27,8],[29,6],[31,8],[33,2],[35,18],[37,32],[39,33],[41,38],[43,37],[45,35],[47,23],[49,27],[51,11],[53,15],[55,3],[57,2],[59,0],[59.3,0]]},
    {"id":"28","t":"Tube sponge country","s":"Aquarium, Catalina Island","ft":38,"min":61,"f":81,"prof":[[0,0],[0,0],[1,19],[3,28],[5,23],[7,19],[9,19],[11,19],[13,20],[15,21],[17,21],[19,25],[21,29],[23,32],[25,31],[27,35],[29,34],[31,36],[33,29],[35,32],[37,31],[39,28],[41,26],[43,24],[45,26],[47,21],[49,23],[51,12],[53,13],[55,12],[57,1],[58,0],[59,0],[61,1],[61.3,0]]},
    {"id":"35","t":"Squirrelfish! And a lionfish!","s":"Dominicus Reef, Bayahibe","ft":40,"min":55,"f":80,"prof":[[0,0],[0,0],[0.8,24],[2.2,33],[3.8,35],[5.2,35],[6.8,34],[8.2,36],[9.8,35],[11.2,34],[12.8,34],[14.2,36],[15.8,36],[17.2,36],[18.8,34],[20.2,32],[21.8,35],[23.2,35],[24.8,33],[26.2,35],[27.8,34],[29.2,35],[30.8,36],[32.2,37],[33.8,33],[35.2,37],[36.8,34],[38.2,33],[39.8,31],[41.2,32],[42.8,33],[44.2,35],[45.8,30],[47.2,18],[48.8,16],[50.2,5],[51,0],[51.8,1],[53.2,1],[54,0],[54.8,0],[55.5,0],[55.8,0]]}
  ];
  let last = '52',loaded = false;
  function getLog() {
    if (loaded || strip.dataset.live!=='yes' || rootURL.origin!==location.origin) return;
    loaded=true;
    fetch(new URL('dives.json',rootURL),{credentials:'omit'}).then(r=>r.ok?r.json():[]).then(records=>{
      if (!Array.isArray(records)) return;
      const valid = records.filter(d=>d && /^[a-z0-9-]+$/i.test(String(d.id||'')) &&
        typeof d.t==='string' && typeof d.s==='string' && Number.isFinite(d.ft) && Number.isFinite(d.min));
      if (valid.length>1) {
        dives=valid;
        const active=dives.find(d=>String(d.id)===last);
        if (active) updateDive(active);
      }
    }).catch(()=>{}); // Bundled log samples are always usable.
  }
  const shuffle=qs('[data-shuffle]');
  shuffle.addEventListener('pointerenter',getLog);
  shuffle.addEventListener('focus',getLog);
  shuffle.addEventListener('click',()=>{
    getLog();
    const available=dives.filter(d=>String(d.id)!==last);
    const entry=available[Math.floor(rand(0,available.length))];
    if(!entry) return;
    updateDive(entry);
  });
  function updateDive(entry) {
    last=String(entry.id);
    strip.querySelectorAll('[data-key]').forEach(el=>{
      const k=el.dataset.key;
      el.textContent=k==='id'?'#'+last:entry[k]??'—';
      if(k==='f') el.parentElement.hidden=!Number.isFinite(entry.f);
    });
    qs('[data-replay]').href=new URL('#dive/'+encodeURIComponent(last),rootURL).href;
    drawProfile(entry);
  }

  // Each slider step is a recorded sample. Preserve its elapsed time and depth,
  // including profiles with gaps. No synthetic readings between data points.
  const profile = qs('.dive-trace',strip);
  const slider = qs('#dive-sample',strip);
  const marker = qs('.trace-marker',strip);
  const readout = qs('output',strip);
  let points = [], endMinute=0, maxFt=0;
  function mark(index) {
    if (!points.length) return;
    const [minute,depth]=points[index];
    const label=minute+' min  ·  '+depth+' ft';
    slider.value=index;
    slider.setAttribute('aria-valuetext',label);
    readout.textContent=label;
    marker.style.left=minute/endMinute*100+'%';
    marker.style.top=depth/maxFt*100+'%';
  }
  function drawProfile(entry) {
    if (!profile) return;
    const data=Array.isArray(entry.prof)?entry.prof:[];
    points=data.filter(p=>Array.isArray(p) && p.length>=2 && p.slice(0,2).every(v=>Number.isFinite(v)&&v>=0));
    endMinute=points.at(-1)?.[0] || 0;
    maxFt=Math.max(entry.ft,...points.map(p=>p[1]));
    profile.hidden=!(endMinute && maxFt>0 && points.length>1);
    if (profile.hidden) return;
    const coords=points.map(([m,d])=>[Math.round(m/endMinute*1000),Math.round(d/maxFt*100)].join(',')).join(' ');
    qs('.trace-line',profile).setAttribute('points',coords);
    qs('.trace-fill',profile).setAttribute('points','0,0 '+coords+' 1000,0');
    slider.max=points.length-1;
    mark(points.findIndex(p=>p[1]===Math.max(...points.map(item=>item[1]))));
  }
  if (profile) {
    slider.addEventListener('input',()=>mark(+slider.value));
    const trace=qs('.trace-surface',profile);
    function scrub(e) {
      const box=trace.getBoundingClientRect();
      const minute=(e.clientX-box.left)*endMinute/box.width;
      const nearest=points.reduce((n,p,i)=>Math.abs(minute-p[0])<Math.abs(minute-points[n][0])?i:n,0);
      mark(nearest);
    }
    trace.addEventListener('pointerdown',e=>{
      trace.setPointerCapture(e.pointerId);
      slider.focus({preventScroll:true});
      scrub(e);
    });
    trace.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||trace.hasPointerCapture(e.pointerId))scrub(e);});
    drawProfile(dives[0]);
    if ('IntersectionObserver' in window) {
      const inView=new IntersectionObserver(([e])=>{if(e.isIntersecting){getLog();inView.disconnect();}});
      inView.observe(strip);
    }
  }
})();
