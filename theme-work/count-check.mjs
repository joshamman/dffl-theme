// Google Analytics waits for a yes in Europe: on the theme (COUNT=1 node preview/start.mjs) and on the dive site (python3 -m http.server in its site folder).
// node count-check.mjs <theme address> <dive site address> [folder for pictures]. Nothing reaches Google or dffl.com.
import {chromium} from 'playwright'
import {createRequire} from 'node:module'
const [,,T='http://127.0.0.1:8931',D,out]=process.argv, axeFile=createRequire(import.meta.url).resolve('axe-core/axe.min.js'), bad=[]; let n=0
const ok=(t,name)=>{n++;if(!t){bad.push(name);console.log('NO  '+name)}}, wait=ms=>new Promise(r=>setTimeout(r,ms))
const b=await chromium.launch({channel:'chrome',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
async function open(zone,o={}) {
 const c=await b.newContext({viewport:{width:o.w||1280,height:o.h||800},timezoneId:zone,reducedMotion:'reduce'}), hits=[], err=[]
 if (o.said) await c.addInitScript(v=>{try{if(!localStorage.getItem('dffl-count'))localStorage.setItem('dffl-count',v)}catch{}},o.said)
 if (o.gpc) await c.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true}))
 if (o.zone!==undefined) await c.addInitScript(z=>{const R=Intl.DateTimeFormat.prototype.resolvedOptions;Intl.DateTimeFormat.prototype.resolvedOptions=function(){return {...R.call(this),timeZone:z}}},o.zone)
 await c.route(/google/,r=>{hits.push(r.request().url());r.fulfill({contentType:'text/javascript',body:"window.stub=(window.stub||0)+1;document.cookie='_ga=GA1.1.1; path=/';document.cookie='_ga_PX7CLK0E00=x; path=/'"})})
 if (D) await c.route(/^http:\/\/dffl\.com\/dives\//,async r=>{try{const f=await fetch(D+'/'+r.request().url().replace(/^http:\/\/dffl\.com\/dives\//,''));await r.fulfill({status:f.status,contentType:f.headers.get('content-type')||undefined,body:Buffer.from(await f.arrayBuffer())})}catch{await r.abort()}})
 const p=await c.newPage(); p.on('pageerror',e=>err.push(e.message)); return {c,p,hits,err}
}
const box='.dffl-cookies:not([hidden])', cookies=async c=>(await c.cookies()).filter(k=>/^_ga/.test(k.name)).length
const sites=[['theme',T+'/',T+'/category/gear/'],...D?[['places','http://dffl.com/dives/places/dominica/','http://dffl.com/dives/places/wildlife/'],['dives','http://dffl.com/dives/?lite','http://dffl.com/dives/?lite#log']]:[]]
for (const [name,url,next] of sites) {
 const settle=name==='dives'?3500:1200
 let s=await open('America/Detroit'); await s.p.goto(url); await wait(settle)
 ok(s.hits.length===1&&!await s.p.locator(box).count(),name+': Detroit is counted once and not asked, got '+s.hits.length)
 if (name!=='dives') {await s.p.locator('footer [data-count-ask]').click(); ok(/are counted/.test(await s.p.locator(box).innerText()),name+': settings say counted'); await s.p.click(box+' button:text("No thanks")'); ok(await cookies(s.c)===0,name+': no takes the cookies away'); ok(await s.p.evaluate(()=>window['ga-disable-G-PX7CLK0E00']===true&&document.activeElement.hasAttribute('data-count-ask')),name+': quiet, and the focus goes back'); await s.p.goto(next); await wait(settle); ok(s.hits.length===1,name+': no holds on the next page')}
 ok(!s.err.length,name+' errors '+s.err); await s.c.close()
 s=await open('Europe/Paris'); await s.p.goto(url); await wait(settle)
 ok(!s.hits.length&&await cookies(s.c)===0&&await s.p.locator(box).count()===1,name+': Paris is asked first'); await s.p.evaluate(()=>window.gtag?.('event','x',{}))
 await s.p.goto(next); await wait(settle); ok(!s.hits.length&&await s.p.locator(box).count()===1,name+': no answer, asked again, still nothing sent')
 await s.p.click(box+' button:text("Yes")'); await wait(400); ok(s.hits.length===1&&!await s.p.locator(box).count()&&await s.p.evaluate(()=>window.stub===1&&[...dataLayer].some(a=>a[0]==='config')),name+': yes loads it, with its settings')
 await s.p.goto(url); await wait(settle); ok(s.hits.length===2&&!await s.p.locator(box).count(),name+': yes holds'); ok(!s.err.length,name+' errors '+s.err); await s.c.close()
 for (const [what,zone,o,asked,sent] of [['said no','America/Detroit',{said:'no'},0,0],['GPC in Detroit','America/Detroit',{gpc:1},0,0],['GPC after a yes','Europe/Rome',{gpc:1,said:'yes'},0,0],['no zone','America/Detroit',{zone:''},1,0],['UTC','America/Detroit',{zone:'UTC'},1,0],['London','Europe/London',{},1,0],['Martinique','America/Martinique',{},1,0],['Istanbul','Europe/Istanbul',{},0,1]]) {s=await open(zone,o); await s.p.goto(url); await wait(settle/2+300); ok(await s.p.locator(box).count()===asked&&s.hits.length===sent,`${name}: ${what}, asked ${await s.p.locator(box).count()}, sent ${s.hits.length}`); await s.c.close()}
 for (const [w,h] of [[320,640],[390,844],[844,390],[768,1024],[1280,800]]) {
  s=await open('Europe/Berlin',{w,h}); await s.p.goto(url); await wait(settle)
  const r=await s.p.evaluate(()=>{const e=document.querySelector('.dffl-cookies'),r=e.getBoundingClientRect(),B=[...e.querySelectorAll('button')].map(b=>b.getBoundingClientRect());const lines=[...e.querySelectorAll('p')].map(p=>{const q=document.createRange(),t=[];const w=document.createTreeWalker(p,4);let x;while(x=w.nextNode())for(const m of x.data.matchAll(/\S+/g)){q.setStart(x,m.index);q.setEnd(x,m.index+m[0].length);t.push(Math.round(q.getBoundingClientRect().bottom))}const last=Math.max(...t);return t.length>3&&t.some(v=>v<last-9)&&t.filter(v=>Math.abs(v-last)<9).length===1});return {in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight+1,same:B[0].width===B[1].width,tall:B.every(b=>b.height>=44),side:document.documentElement.scrollWidth-innerWidth,lone:lines.includes(true),part:+(r.height/innerHeight).toFixed(2),top:document.elementFromPoint(B[0].left+9,B[0].top+9)?.textContent,scroll:e.scrollHeight-e.clientHeight}})
  ok(r.in&&r.same&&r.tall&&r.side<=0&&!r.lone&&r.top==='Yes'&&r.scroll<=1,`${name} ${w}: ${JSON.stringify(r)}`)
  await s.p.addScriptTag({path:axeFile}); const v=await s.p.evaluate(async()=>(await axe.run('.dffl-cookies',{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id)); ok(!v.length,`${name} ${w} axe ${v}`)
  if (out) await s.p.screenshot({path:`${out}/count-${name}-${w}.png`}); await s.c.close()
 }
}
if (D) {const s=await open('America/Detroit'); await s.p.goto('http://dffl.com/dives/?lite'); await wait(3500); await s.p.click('#hero [data-count-ask]'); ok(await s.p.locator(box).count()===1,'dives: settings open from the front page'); await s.p.keyboard.press('Escape'); await s.p.setViewportSize({width:390,height:844}); await s.p.click('.dm-more'); await s.p.click('.dm-sheet [data-count-ask]'); await wait(300); ok(await s.p.locator(box).count()===1&&await s.p.evaluate(()=>!document.querySelector('.dm-sheet').matches(':popover-open')),'dives: settings open from the menu'); await s.p.keyboard.press('Escape'); ok(!await s.p.locator(box).count()&&await s.p.evaluate(()=>document.activeElement.matches('.dm-more')),'dives: Escape closes it, focus on Menu'); if(out){await s.p.click('.dm-more');await wait(300);await s.p.screenshot({path:out+'/count-menu.png'})} await s.c.close()}
console.log(n+' checks, '+bad.length+' problems'); await b.close(); process.exit(bad.length?1:0)
