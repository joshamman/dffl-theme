// Every press has one plain name in Google Analytics, and nothing anybody typed is in it.
// COUNT=1 preview and the dive site's server: node --import ./offline.mjs press-check.mjs <theme address> <dive address> [file for the list of names]. Nothing reaches Google.
import {chromium} from 'playwright'; import {writeFileSync} from 'node:fs'
const [,,T,D,out]=process.argv, MARK='zebracorn', bad=[], all={}; let n=0
const ok=(t,name)=>{n++;if(!t){bad.push(name);console.log('NO  '+name)}}, wait=ms=>new Promise(r=>setTimeout(r,ms))
const b=await chromium.launch({channel:'chrome',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
async function open(url,{zone='America/Detroit',pal,w=1280,gpc}={}) {
 const c=await b.newContext({viewport:{width:w,height:900},timezoneId:zone,reducedMotion:'reduce'})
 await c.addInitScript(([pal,gpc])=>{if(pal)localStorage.setItem('dive-pal',JSON.stringify({n:pal,k:'squirrel_a',d:1}));if(gpc)Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true});
  addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!a.getAttribute('href').startsWith('#'))e.preventDefault()},false)
  addEventListener('hashchange',e=>e.stopImmediatePropagation(),true); // The screen stays as it is while everything on it is pressed.
  addEventListener('submit',e=>e.preventDefault(),false);window.open=()=>null},[pal,gpc])
 await c.route(/google/,r=>r.fulfill({contentType:'text/javascript',body:''}))
 if (D) await c.route(/^http:\/\/dffl\.com\/dives\//,async r=>{try{const f=await fetch(D+'/'+r.request().url().replace(/^http:\/\/dffl\.com\/dives\//,''));await r.fulfill({status:f.status,contentType:f.headers.get('content-type')||undefined,body:Buffer.from(await f.arrayBuffer())})}catch{await r.abort()}})
 let there=false; await c.route(/^http/,r=>{if(!r.request().isNavigationRequest()||r.request().frame().parentFrame())return r.fallback();if(there)return r.fulfill({status:204,body:''});there=true;return r.fallback()}) // Links stay on the page.
 const p=await c.newPage(), err=[]; p.on('pageerror',e=>err.push(e.message)); await p.goto(url); await wait(/dives\/#/.test(url)?12000:/dives/.test(url)?3500:1500); return {c,p,err}
}
const sent=p=>p.evaluate(()=>[...(window.dataLayer||[])].filter(a=>a[0]==='event'&&a[1]!=='page_view').map(a=>[a[1],JSON.stringify(a[2]||{})]))
const sound=(names,where)=>{for(const [x,more] of names){ok(/^[a-z][a-z0-9_]{2,39}$/.test(x)&&!/__|_$/.test(x),`${where}: ${x} is a proper name`);ok(!(x+more).toLowerCase().includes(MARK),`${where}: ${x} holds something typed`)}}
// Press everything that can be pressed, one at a time, straight at the element so covered ones count too.
async function press(url,where,o={}) {
 const s=await open(url,o); if(o.need)await s.p.waitForFunction(k=>document.querySelectorAll(k).length>2,o.need,{timeout:15000}); const r=await s.p.evaluate(async()=>{
  const q=()=>[...dataLayer].filter(a=>a[0]==='event'&&a[1]!=='page_view').map(a=>a[1]), list=[...document.querySelectorAll('button,a[href],summary,[role=button]')].sort((a,b)=>!!b.closest('#page')-!!a.closest('#page')), got=[]
  for (const e of list) {
   if(!e.isConnected||e.closest('.dffl-cookies,.dffl-comments,[hidden]'))continue
   const was=q().length, label=(e.getAttribute('aria-label')||e.textContent).replace(/\s+/g,' ').trim().slice(0,50)||e.id||e.className, want=dfflPress.name(e); const u=location.href
   e.click(); await new Promise(r=>setTimeout(r,12)); got.push([label,q().slice(was),want]); if(location.href!==u)history.replaceState(null,'',u)
  }
  return got})
 for (const [label,got,want] of r) ok(want===null?got.length<=1:got.filter(x=>!/^(home|privacy)_see_|^post_read_to|_slider_/.test(x)).length===1,`${where}: "${label}" sent ${JSON.stringify(got)}, wanted ${want}`)
 all[where]=r.map(([l,g])=>[l,g.join(' + ')||'(not counted)']); ok(r.length>15,where+': only '+r.length+' pressed'); sound(await sent(s.p),where); const err=s.err.filter(x=>!/^Creatures is not defined/.test(x)); ok(!err.length,where+' errors '+err); // The light version hides the cave, and this presses it anyway.
  await s.c.close()
}
const jobs=[['/','home'],['/about/','about'],['/my-favorite-dive-mask-leaks/','post'],['/my-gopro-now-has-headlights/','post lights'],['/bayahibe-shipwreck-twice/','post wreck'],['/roatan-fish-and-luna/','post puppies'],['/masters-of-the-deep/','post masters'],['/category/gear/','gear'],['/category/trip-stories/','trips'],['/?s='+MARK,'search'],['/nope/','missing'],['/privacy-policy/','privacy']].map(([u,w])=>()=>press(T+u,w))
if (D) for (const [u,w] of [['?lite','dives front'],['?lite#map','dives map'],['?lite#map/dominica','dives map dominica'],['?lite#log','dives logbook'],['?lite#wild','dives wildlife'],['?lite#story/roatan','dives trip'],['?lite#story','dives trips'],['?lite#dive/38','dives dive'],['#dive/8','dives 3D dive'],['#cave','dives 3D cave'],['places/roatan/','place'],['places/wildlife/','place wildlife']]) jobs.push(()=>press('http://dffl.com/dives/'+u,w,{pal:MARK,need:/^\?lite#(log|wild|story)/.test(u)?'#page button':''}))
// What is typed stays here: search, find, comments, the fish's name.
jobs.push(async()=>{const {c,p}=await open(T+'/'); await p.evaluate(m=>{const s=document.querySelector('#tide-search'),i=s.querySelector('input[type=search],input[name=s]');s.showModal?.();i.value=m;i.form.requestSubmit();const f=document.querySelector('#find-post');if(f){f.value=m;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('input',{bubbles:true}))}},MARK); await wait(300)
 const g=await sent(p); sound(g,'typing'); ok(g.filter(x=>x[0]==='site_search_sent').length===1,'a search is one site_search_sent: '+g.map(x=>x[0])); ok(g.filter(x=>x[0]==='home_show_find_used'||x[0]==='home_find_used').length===1,'finding counts once: '+g.map(x=>x[0])); await c.close()})
if (D) jobs.push(async()=>{const {c,p}=await open('http://dffl.com/dives/?lite#log',{pal:MARK}); await p.evaluate(m=>{const i=document.querySelector('#pname');i.value=m;document.querySelector('#pal').requestSubmit();track('squirrelfish_found',{dive:'El Aguila',total:7})},MARK); await wait(400); const g=await sent(p); sound(g,'naming'); ok(g.some(x=>x[0]==='dives_found_a_squirrelfish'&&!/total|7/.test(x[1])),'no fish total is sent: '+JSON.stringify(g)); await c.close()})
// Nothing before a yes, nothing after a no, and no replay.
for (const [where,url] of [['theme',T+'/'],...D?[['dives','http://dffl.com/dives/?lite'],['place','http://dffl.com/dives/places/roatan/']]:[]]) {
 const click=p=>p.evaluate(()=>{const a=document.querySelector('footer a[href],.dm-sheet a[href]');a.click()}), count=async p=>(await sent(p)).length
 jobs.push(async()=>{const {c,p}=await open(url,{zone:'Europe/Paris'}); await click(p); await wait(100); ok(await count(p)===0,where+': nothing before a yes'); await p.click('.dffl-cookies button:text("Yes")'); await wait(300); ok(await count(p)===0,where+': the press before the yes is not sent after it'); await click(p); await wait(100); ok(await count(p)===1,where+': counted after a yes'); await c.close()})
 jobs.push(async()=>{const {c,p}=await open(url,{zone:'Europe/Paris'}); await p.click('.dffl-cookies button:text("No thanks")'); await click(p); await wait(100); ok(await count(p)===0,where+': nothing after a no'); await c.close()})
 jobs.push(async()=>{const {c,p}=await open(url,{gpc:true}); await click(p); await wait(100); ok(await count(p)===0,where+': nothing with GPC'); await c.close()})
}
jobs.push(async()=>{const {c,p}=await open(T+'/privacy-policy/'); await p.evaluate(()=>{document.querySelectorAll('.steve-play,[data-poke]').forEach(e=>e.click());dispatchEvent(new CustomEvent('dffl:tap',{detail:{x:1,y:1}}))}); await wait(200); ok(!(await sent(p)).some(x=>/poke$|play/.test(x[0])),'pokes at Steve are not sent: '+(await sent(p)).map(x=>x[0])); await c.close()})
await Promise.all(Array.from({length:4},async()=>{for(let j;j=jobs.shift();)await j().catch(e=>ok(false,'stopped: '+String(j).slice(0,60)+e.message.slice(0,200)))}))
if (out) writeFileSync(out,JSON.stringify(all,null,1)); console.log(n+' checks, '+bad.length+' problems'); await b.close(); process.exit(bad.length?1:0)
