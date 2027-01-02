// The next page, ready before it opens (assets/menu/site-menu.js). Is it really ready, and does a page nobody opened stay uncounted?
// COUNT=1 npm run preview, then: node ahead-check.mjs [address] [other pages to go to, such as /log/]
// It steers Chrome by hand: Playwright turns off building pages ahead of time.
import {spawn} from 'node:child_process'; import {mkdtempSync,rmSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {createRequire} from 'node:module'
const B=process.argv[2]||'http://127.0.0.1:8931', bad=[], wait=m=>new Promise(r=>setTimeout(r,m)); let n=0
const {chromium}=createRequire(import.meta.url)('playwright'), ok=(t,s)=>{n++; console.log(t?'ok ':'NO ',s); if(!t) bad.push(s)}
const dir=mkdtempSync(tmpdir()+'/ahead-'), run=spawn(process.env.CHROME||chromium.executablePath(),['--headless=new','--no-sandbox','--remote-debugging-port=9333','--user-data-dir='+dir,'--window-size=1280,900','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','about:blank'],{env:{...process.env,TZ:'America/Detroit'},stdio:'ignore'})
try {
 let at; for(let i=0;i<60&&!at;i++){await wait(250);at=await fetch('http://127.0.0.1:9333/json/version').then(r=>r.json()).catch(()=>0)}
 const ws=new WebSocket(at.webSocketDebuggerUrl), answers={}, open={}; let id=0; await new Promise(r=>ws.onopen=r)
 ws.onmessage=m=>{const d=JSON.parse(m.data), p=d.params; if(d.id) return answers[d.id](d.result||{error:d.error}); if(d.method==='Target.attachedToTarget') open[p.sessionId]=p.targetInfo.subtype||'page'; if(d.method==='Target.detachedFromTarget') delete open[p.sessionId]}
 const call=(method,params={},sessionId)=>new Promise(r=>{answers[++id]=r;ws.send(JSON.stringify({id,method,params,sessionId}))})
 // The whole tab, not one page in it: with one page Chrome builds nothing ahead.
 const tab=(await call('Target.getTargets',{filter:[{type:'tab'}]})).targetInfos[0], T=(await call('Target.attachToTarget',{targetId:tab.targetId,flatten:true})).sessionId
 await call('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true},T); await wait(800)
 const page=()=>{const all=Object.entries(open).filter(([s])=>s!==T); return (all.find(([,k])=>k==='page')||all[0])[0]}, js=async x=>{const r=await call('Runtime.evaluate',{expression:`JSON.stringify((${x}))`,returnByValue:true},page()); return JSON.parse(r.result?.value??'null')}
 const visit=async(from,sel,rest)=>{
  await js(`(location.href=${JSON.stringify(B+from)},1)`); await wait(3500); await js('(localStorage.clear(),sessionStorage.clear(),1)')
  const [x,y,href]=await js(`(()=>{const a=[...document.querySelectorAll(${JSON.stringify(sel)})].find(a=>a.getClientRects().length); a.scrollIntoView({block:'center',behavior:'instant'}); const r=a.getClientRects()[0]; return [r.x+r.width/2,r.y+Math.min(12,r.height/2),a.href]})()`)
  await wait(300); await call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y},page()); await wait(rest)
  const before=await js(`[Object.keys(JSON.parse(localStorage['dffl-log']||'{}').seen||{}).length,[...document.querySelectorAll('script[type=speculationrules]')].map(s=>s.textContent).join()]`), now=page(), built=Object.entries(open).some(([s,k])=>k==='prerender'&&s!==now)
  for(const type of ['mousePressed','mouseReleased']) await call('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1},page()); await wait(1800)
  const after=await js(`(()=>{const e=performance.getEntriesByType('navigation')[0], a=e.activationStart||0, f=performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0, g=performance.getEntriesByType('resource').filter(r=>/googletagmanager/.test(r.name)).map(r=>r.startTime-a); return {at:location.href, hidden:a>0, paint:Math.round(Math.max(0,f-a)), count:document.querySelectorAll('script[src*="googletagmanager.com/gtag/js?"]').length, first:g[0]??null, seen:Object.keys(JSON.parse(localStorage['dffl-log']||'{}').seen||{}).length}})()`)
  return {href,before,built,after}
 }
 const first='main article h2 a, main article h3 a'
 let r=await visit('/category/gear/',first,2500); const a=r.after
 ok(r.built&&a.hidden&&a.at===r.href,'a post the mouse rests on is built before the press, and that copy opens ('+a.paint+' ms to show)')
 ok(r.before[0]===0,'nobody opened it, so it is not marked as read'); ok(a.seen===1,'it is marked once it opens')
 ok(a.count===1&&(a.first===null||a.first>=0),'Analytics starts once, after it opens')
 r=await visit('/about/','.dm-logo',1500); ok(/prefetch/.test(r.before[1])&&!/prerender/.test(r.before[1])&&!r.built,'the front page is fetched, never built: it is heavy')
 for(const u of process.argv.slice(3)){r=await visit('/about/',`.dm-nav a[href$="${u}"]`,3000); ok(r.after.hidden&&r.after.at.endsWith(u),u+' is built before the press ('+r.after.paint+' ms to show)')}
} finally {run.kill(); await wait(300); rmSync(dir,{recursive:true,force:true})}
const head=(p,h={})=>fetch(B+p,{headers:h,redirect:'manual'}).then(r=>[r.status,r.headers.get('cache-control')||''])
ok((await head('/about/',{cookie:'playground_auto_login_already_happened=1'}))[1]==='private, max-age=120','a visitor’s browser keeps a page for two minutes')
ok(!/max-age=120/.test((await head('/about/',{cookie:'comment_author_x=1'}))[1]),'not for somebody who left a comment'); ok(!/max-age=120/.test((await head('/no-such-page/'))[1]),'not a missing page')
console.log(n+' checks, '+bad.length+' problems'); process.exit(bad.length?1:0)
