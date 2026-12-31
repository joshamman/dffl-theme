// Ask Steve, with a stand-in for Cloudflare. Needs a private WordPress that sends api.cloudflare.com
// to a must-use plugin reading $FAKE. Usage: FAKE=/tmp/cf.json node ask-check.mjs [base] [folder for pictures]
import {chromium} from 'playwright'
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
const base=process.argv[2]||'http://127.0.0.1:8931', out=process.argv[3], user=process.env.WPUSER, pass=process.env.WPPASS
const fake=o=>writeFileSync(process.env.FAKE,JSON.stringify(o)), bad=[], ok=(t,n)=>{console.log(t?'ok  ':'FAIL',n);if(!t)bad.push(n)}
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']}), wait=ms=>new Promise(r=>setTimeout(r,ms))
const open=async(o={})=>{const c=await b.newContext({viewport:{width:1440,height:900},...o}),p=await c.newPage();p.on('pageerror',e=>bad.push(e.message));return p}
const shot=(p,n)=>out?p.screenshot({path:`${out}/${n}.png`}):0
const axe=async(p,n)=>{await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')});const v=await p.evaluate(async()=>(await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(r=>r.id+' '+r.nodes.map(n=>n.target)));ok(!v.length,'accessible: '+n+' '+v)}
const key='a'.repeat(8)+'_Test-'+'b'.repeat(26), account='0123456789abcdef'.repeat(2)
const admin=await open(); await admin.goto(base+'/wp-login.php'); await wait(400); await admin.fill('#user_login',user); await admin.fill('#user_pass',pass); await admin.click('#wp-submit'); await admin.waitForLoadState()
const save=async(show,token,acc)=>{await admin.goto(base+'/wp-admin/themes.php?page=dffl-ask');if(acc)await admin.fill('#ask-account',acc);if(token)await admin.fill('#ask-token',token);await admin.check(`[name=show][value=${show}]`);await admin.click('#submit');await admin.waitForLoadState();return admin.locator('.notice.inline').innerText()}
fake({code:401,text:'Authentication error'})
ok(/doesn’t look like/.test(await save('me','not a key!',account)),'a wrong paste is not saved')
ok(/Cloudflare said: 401 Authentication error/.test(await save('me',key,`https://dash.cloudflare.com/${account}/home`)),'a bad key shows what Cloudflare said')
fake({match:'murky'})
ok(/key works.*murky/i.test(await save('me')),'a good key passes the test'); await shot(admin,'ask-settings')
ok(!(await admin.content()).includes(key),'the key is never shown again')
const p=await open(); await p.goto(base+'/'); ok(await p.locator('.ask').count()===0,'visitors see nothing in "only me"')
await admin.goto(base+'/'); ok(await admin.locator('.ask').count()===1,'the owner sees it')
await save('all'); fake({match:'colder'})
for (const [name,o] of [['wide',{}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['small',{viewport:{width:320,height:640},isMobile:true,hasTouch:true}]]) {
 const p=await open(o); await p.goto(base+'/'); ok(!(await p.content()).includes(key),'no key in the page')
 await p.locator('[data-search-open]').click(); await wait(500); await shot(p,'ask-open-'+name)
 await p.locator('.ask-examples button').nth(1).click(); await p.locator('.ask-hit').first().waitFor(); await wait(700); await shot(p,'ask-found-'+name)
 ok(await p.evaluate(()=>{const d=document.getElementById('tide-search');return d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth}),'fits '+name)
 await axe(p,'answers '+name)
 await p.locator('.ask-hit').first().click(); await p.waitForURL(/#find=/); await p.locator('.ask-lit').waitFor(); await wait(6000); await shot(p,'ask-lit-'+name)
 const r=await p.evaluate(()=>{const r=document.querySelector('.ask-lit').getBoundingClientRect();return [r.top,r.bottom,innerHeight,dffl.steve?.where(),r.right,document.activeElement===document.querySelector('.ask-lit')]}); ok(r[0]>0&&r[0]<r[2],'the paragraph is in view '+name+' '+JSON.stringify(r))
 await axe(p,'lit '+name); await p.context().close()
}
for (const [name,o] of [['wide',{}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]) {
 const p=await open(o); await p.goto(base+'/?p=534'); await p.waitForFunction(()=>dffl.steve?.where()); await wait(2500)
 ok(await p.locator('.steve-ask').isHidden(),'no button before a tap '+name)
 await p.locator('.steve-play').evaluate(e=>e.click()); ok(await p.evaluate(()=>!!dffl.steve.state.trick),'a tap still starts a trick '+name); await wait(600); await shot(p,'ask-tap-'+name)
 const r=await p.locator('.steve-ask').evaluate(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth,innerHeight]}); ok(r[0]>=0&&r[1]>=0&&r[2]<=r[4]&&r[3]<=r[5],'the button fits '+name)
 await p.evaluate(()=>{dffl.steve.state.trick='';dffl.steve.play('dash');document.querySelector('.steve-play').click()}); await wait(5500)
 const gap=await p.evaluate(()=>{const r=document.querySelector('.steve-ask').getBoundingClientRect(),w=dffl.steve.where();return r.width?Math.hypot(r.left+r.width/2-w[0],r.top-w[1]):-1}); ok(gap>=0&&gap<260,'it catches up after a dash '+name+' '+Math.round(gap)); await shot(p,'ask-dash-'+name)
 await axe(p,'button '+name); await p.locator('.steve-ask').click(); await wait(300); ok(await p.locator('#tide-search input[type=search]:focus').count()===1,'it opens the question box '+name)
 await p.keyboard.press('Escape'); await p.goto(base+'/'); await wait(3500); await p.evaluate(()=>dispatchEvent(new CustomEvent('dffl:tap',{detail:{x:innerWidth*.6,y:400}}))); await wait(500); await shot(p,'ask-tap-home-'+name)
 ok(await p.locator('.steve-ask').isVisible(),'also on the homepage '+name); await p.evaluate(()=>scrollTo(0,400)); await wait(300); ok(await p.locator('.steve-ask').isHidden(),'scrolling puts it away '+name); await p.context().close()
}
const ask=q=>p.evaluate(async([u,q])=>(await fetch(u+'/wp-json/dffl/v1/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q})})).json(),[base,q])
let r=await ask('my ears hurt when I descend'); ok(r.kind==='ask'&&r.by==='guard','ears stop before the model')
fake({text:'{"ids":[],"kind":"none"}'}); r=await ask('what bcd should i buy <script>'); ok(r.kind==='none'&&r.by==='model','nothing found')
await admin.goto(base+'/wp-admin/themes.php?page=dffl-ask'); ok((await admin.locator('.ul-disc').innerText()).includes('bcd'),'it lands on the list of posts to write'); await shot(admin,'ask-list')
fake({code:429,text:'you have used up your daily free allocation'}); r=await ask('what light do i need to see fish in murky water'); ok(r.kind==='found'&&r.by==='words','out of questions: the word match answers')
fake({text:'I think you should breathe deeply!'}); await save('all'); r=await ask('cheap light for a night dive'); ok(r.by==='words','a chatty model is ignored')
await p.goto(base+'/'); await p.evaluate(()=>0); await p.locator('[data-search-open]').click(); await p.fill('#tide-search input[type=search]','can I fly after diving'); await p.keyboard.press('Enter'); await p.locator('.ask-care-title').waitFor(); await wait(300); await shot(p,'ask-care'); await axe(p,'care')
ok((await p.locator('.ask-out .text-link').getAttribute('href')).endsWith('?s=can+I+fly+after+diving'),'the normal search is one tap away')
fake({match:'spot'}); for (const q of ['is the CX3 worth the extra money over the BX2']) {r=await ask(q);await p.goto(r.found[0].url);await p.locator('.ask-lit').waitFor();ok(true,'deep link opens '+r.found[0].text.slice(0,50))}
fake({match:'traded masks'}); r=await ask('Which dive did Josh swap masks on?'); ok(r.found[0]?.url.endsWith('/dives/#dive/30')&&/traded masks/.test(r.found[0].text)&&r.found[0].map.endsWith('#map/bayahibe/30'),'the mask swap opens dive 30')
fake({code:429,text:'no'}); for(const [q,go] of [['Where did you see a turtle?','#dive/52'],['have you seen an octopus?','octopus'],['what was your deepest dive','#dive/50']]){r=await ask(q);ok(r.by==='words'&&r.found[0]?.url.includes(go),'words alone: '+q+' '+r.found[0]?.url)}
await save('all'); fake({text:'{"ids":[],"kind":"ask"}'}); r=await ask('what should I do if my mask leaks'); ok(r.kind==='ask','a leaking mask is not for a fish')
fake({match:'The weight we wear'}); r=await ask('how much weight do you wear'); ok(/different for every diver/.test(r.found[0]?.text)&&r.found[0].url.endsWith('#log'),'weights come with the reminder')
fake({match:'Hello, turtle'}); for (const [name,o] of [['wide',{}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['small',{viewport:{width:320,height:640},isMobile:true,hasTouch:true}]]) {
 const p=await open(o); await p.goto(base+'/'); await p.locator('[data-search-open]').click(); await wait(400); await p.fill('#tide-search input[type=search]','Where did you see the turtle '+name); await p.keyboard.press('Enter'); await p.locator('.ask-hit img').first().waitFor(); await wait(900); await shot(p,'ask-dive-'+name)
 ok(await p.locator('.ask-map').count()===1,'one map link '+name); ok(await p.evaluate(()=>{const d=document.getElementById('tide-search');return d.scrollWidth<=d.clientWidth+1}),'dives fit '+name); await axe(p,'dives '+name); await p.context().close()
}
await admin.goto(base+'/wp-admin/themes.php?page=dffl-ask'); ok(/58 dives and 72 animals/.test(await admin.content()),'the settings page counts them')
await p.goto('about:blank');await p.goto(base+'/?p=534#find='+encodeURIComponent('Dive Rite CX3+')); await wait(3000); await shot(p,'ask-row'); ok(await p.locator('tr.ask-lit').count()===1,'a table row lights up'); await axe(p,'lit row')
await save('off'); await p.goto(base+'/?a'); ok(await p.locator('.ask').count()===0,'off means off')
console.log(bad.length?bad:'all good'); await b.close(); process.exit(bad.length?1:0)
