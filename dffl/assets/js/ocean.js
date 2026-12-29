/**
 * The dive strip. #35, #52 and the trip links are public dive-app permalinks.
 */
(() => {
  'use strict';
  const qs = (sel, el = document) => el.querySelector(sel);
  const rand = (a,b) => a + Math.random()*(b-a);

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
