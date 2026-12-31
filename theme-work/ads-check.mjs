// Ads, full and empty. Start two previews: ADS=1 PORT=8941 npm run preview, and PORT=8942 npm run preview.
// Usage: node ads-check.mjs http://127.0.0.1:8941 http://127.0.0.1:8942 [folder for pictures]. It never opens dffl.com.
import {chromium} from 'playwright'; import {createRequire} from 'node:module'
const [,,full,empty,out]=process.argv, axeFile=createRequire(import.meta.url).resolve('axe-core/axe.min.js'), bad=[]; let n=0
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--host-resolver-rules=MAP dffl.com ~NOTFOUND, MAP www.dffl.com ~NOTFOUND']})
const ok=(t,m)=>{n++;if(!t){bad.push(m);console.log('NO ',m)}}, wait=ms=>new Promise(r=>setTimeout(r,ms))
const P={front:['/','front'],gear:['/category/gear/','list'],search:['/?s=mask','list'],post:['/my-favorite-dive-mask-leaks/','article'],roatan:['/roatan-fish-and-luna/','article'],lights:['/the-divers-guide-to-high-lumen-illumination-a-comprehensive-analysis-of-premium-handheld-dive-lights/','article'],about:['/about/',''],lost:['/nothing-here-x/','']}
const jobs=Object.entries(P).flatMap(([k,v])=>[[1440,900,'dark'],[1440,900,'light'],[768,1000,'dark'],[390,844,'dark'],[390,844,'light'],[320,640,'dark']].map(s=>[k,...v,...s]))
const one=async([k,url,place,width,height,skin])=>{
 const at=`${k} ${width} ${skin}`, c=await b.newContext({viewport:{width,height}}), p=await c.newPage(); p.on('pageerror',e=>ok(false,at+' error '+e.message))
 await c.addInitScript(s=>{localStorage.setItem('dffl-skin',s);window.shift=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(e.sources.some(s=>s.node?.closest?.('.dffl-ad')||s.node?.querySelector?.('.dffl-ad')))window.shift+=e.value})).observe({type:'layout-shift',buffered:true});window.sent=[];window.gtag=(...a)=>sent.push(a)},skin)
 await p.goto(full+url); await wait(900); const ads=p.locator('.dffl-ad'); ok(await ads.count()===(place?1:0),at+' count '+await ads.count())
 if (place) {
  const before=await ads.evaluate(e=>e.getBoundingClientRect().height); await ads.evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight/3,behavior:'instant'})); await wait(2300)
  const r=await ads.evaluate(e=>{const a=e.querySelector('a'),i=e.querySelector('img'),q=e.getBoundingClientRect(),z=i.getBoundingClientRect(),s=document.querySelector('.steve-play')?.getBoundingClientRect(),m=document.elementFromPoint(z.x+z.width/2,z.y+z.height/2);return{place:e.dataset.ad,label:e.querySelector('p').textContent,rel:a.rel,h:q.height,w:z.width,ratio:z.width*i.naturalHeight/i.naturalWidth-z.height,done:i.naturalWidth>0,top:!!m?.closest('.dffl-ad'),over:document.documentElement.scrollWidth-innerWidth,steve:s&&s.width>9&&s.right>z.left+8&&s.left<z.right-8&&s.bottom>z.top+8&&s.top<z.bottom-8,shift}})
  ok(r.place===place,at+' place'); ok(r.done&&Math.abs(r.ratio)<2.1,at+' picture '+r.ratio); ok(Math.abs(r.h-before)<2,at+' height '+before+' to '+r.h); ok(r.shift<.01,at+' jump '+r.shift); ok(r.over<=0,at+' too wide '+r.over); ok(r.top,at+' covered'); if (r.steve) {await wait(2500);r.steve=await ads.evaluate(e=>{const z=e.querySelector('img').getBoundingClientRect(),s=document.querySelector('.steve-play').getBoundingClientRect();return s.right>z.left+8&&s.left<z.right-8&&s.bottom>z.top+8&&s.top<z.bottom-8})} ok(!r.steve,at+' Steve stays on the ad'); ok(r.w<=970.5&&r.w>240,at+' width '+r.w)
  ok(place==='list'?r.rel==='noopener'&&r.label!=='Ad':r.rel==='sponsored noopener'&&r.label==='Ad',at+' label '+r.label+' '+r.rel)
  if (out) await p.screenshot({path:`${out}/ad-${k}-${width}-${skin}.png`})
  if (width!==768) {await p.addScriptTag({path:axeFile});const v=await p.evaluate(async()=>(await axe.run('.dffl-ad',{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id+' '+v.nodes.map(n=>n.target)));ok(!v.length,at+' '+v)}
  if (width===1440&&skin==='dark') {await p.evaluate(()=>document.querySelector('.dffl-ad a').addEventListener('click',e=>e.preventDefault()));await ads.locator('a').click();const s=await p.evaluate(()=>sent.filter(a=>a[1]==='ad_click'));ok(s.length===1&&s[0][2].ad_place===place,at+' click counted '+JSON.stringify(s))}
 }
 if (width===1440&&skin==='dark') {await p.goto(empty+url);ok(await p.locator('.dffl-ad,.dffl-ad-label').count()===0,at+' empty prints something')}
 await c.close()
}
await Promise.all([0,1,2,3,4].map(async()=>{for(let j;j=jobs.shift();) await one(j)}))
// The settings page: fill in code for the article, check its room, then empty it again.
const c=await b.newContext({viewport:{width:1200,height:1000}}), p=await c.newPage(), site=async u=>{const q=await b.newPage();await q.goto(empty+u);return q}
await p.goto(empty+'/wp-login.php'); await p.fill('#user_login','admin'); await p.fill('#user_pass','password'); await p.click('#wp-submit'); await p.goto(empty+'/wp-admin/themes.php?page=dffl-ads')
ok(await p.locator('[data-place]').count()===4,'settings: four places'); ok(await p.locator('[data-for]:visible').count()===0,'settings: closed while nothing is picked'); ok(await p.locator('[name="ad[log][use]"][value=code]').count()===0,'settings: no code on the log page')
if (out) await p.screenshot({path:out+'/ad-settings-empty.png'})
await p.check('[name="ad[article][use]"][value=code]'); await p.fill('#ad-article-code','<div id="made-up" style="height:20px">x</div><script>window.ran=1</'+'script>'); await p.selectOption('#ad-article-size','big'); await p.check('[name="ad[front][use]"][value=picture]'); await p.fill('#ad-front-link','javascript:alert(1)')
await p.click('#submit'); await p.waitForLoadState(); ok(await p.locator('.notice-success').count()===1,'settings: saved'); ok(await p.locator('.notice-warning').count()===1,'settings: says the picture is missing'); ok(!/^javascript/i.test(await p.inputValue('#ad-front-link')),'settings: bad link kept')
const q=await site('/my-favorite-dive-mask-leaks/'); ok(await q.evaluate(()=>window.ran===1&&document.querySelector('.dffl-ad-code').offsetHeight===250),'code: runs and keeps its room'); const f=await site('/'); ok(await f.locator('.dffl-ad').count()===0,'a picture without a picture stays hidden')
ok((await (await fetch(full+'/wp-json/dffl/v1/ad')).json()).rel==='sponsored noopener','log: has the ad'); ok(JSON.stringify(await (await fetch(empty+'/wp-json/dffl/v1/ad')).json())==='{}','log: empty is {}')
for (const s of ['article','front']) await p.check(`[name="ad[${s}][use]"][value=off]`); await p.click('#submit'); await p.waitForLoadState(); const z=await site('/my-favorite-dive-mask-leaks/'); ok(await z.locator('.dffl-ad').count()===0,'off again')
if (out) {await p.goto(full+'/wp-login.php'); await p.fill('#user_login','admin'); await p.fill('#user_pass','password'); await p.click('#wp-submit'); await p.goto(full+'/wp-admin/themes.php?page=dffl-ads'); await p.locator('[data-place]').first().scrollIntoViewIfNeeded(); await p.screenshot({path:out+'/ad-settings.png'})}
await b.close(); console.log(n+' checks, '+bad.length+' problems'); process.exit(bad.length?1:0)
