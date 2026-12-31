// Behaviour checks for Steve, the reef, the trip clips and the light reef. Usage: node check.mjs [base] [folder for pictures]
import {chromium} from 'playwright'
// A real graphics card. SOFT=1 checks a computer without one.
const browser=()=>chromium.launch({channel:'chrome',args:process.env.SOFT?['--disable-gpu','--disable-3d-apis']:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']})
const base=process.argv[2]||'http://127.0.0.1:8931', out=process.argv[3], b=await browser(), bad=[], ok=(t,n)=>{console.log(t?'ok  ':'FAIL',n);if(!t)bad.push(n)}
const wait=ms=>new Promise(r=>setTimeout(r,ms)), shot=(p,n)=>out?p.screenshot({path:`${out}/${n}.png`}):0
const state=p=>p.evaluate(()=>[document.documentElement.dataset.steve,dffl.steve?.where(),document.querySelector('.steve')?.hidden])
const open=async(o={})=>{const c=await b.newContext({viewport:{width:1440,height:900},...o}),p=await c.newPage();if(process.env.CLIPS)await p.route('**/dives/v/*',r=>r.fulfill({path:process.env.CLIPS+'/'+r.request().url().split('/').pop()}));p.on('pageerror',e=>bad.push(e.message));return p}
let p=await open(); await p.goto(base+'/'); await wait(2500)
const soft=!!process.env.SOFT;ok(soft||(await state(p))[0]==='page','Steve swims on the front page')
await p.mouse.move(700,500); await p.mouse.wheel(0,900); await wait(1800); let s=await state(p); ok(s[0]==='page'&&s[1],'he swims out into the page'); await shot(p,'c1')
await p.mouse.wheel(0,-900); await wait(4500); s=await state(p); ok(soft||s[0]==='page','he is still there back at the top'); await shot(p,'c2')
await p.mouse.wheel(0,900); await wait(1500)
const card=p.locator('.tide-card a').first(); const pre=await state(p); await card.click(); await p.waitForLoadState('load'); await wait(250); await shot(p,'c3'); for (let i=0;i<40&&(await state(p).catch(()=>[]))[0]!=='page';i++) await wait(250); await wait(800); s=await state(p); ok(s[0]==='page','he is on the article too')
await p.locator('.steve-play').evaluate(e=>e.click()); ok(await p.evaluate(()=>!!dffl.steve.state.trick),'a tap starts a trick'); await wait(500); await shot(p,'c4')
await p.locator('.steve-bye').evaluate(e=>e.click()); await wait(1800); s=await state(p); ok(s[0]==='away'&&s[2],'the cross sends him away'); await shot(p,'c5')
await p.goto(base+'/'); await wait(2500); s=await state(p); ok(s[0]==='away','gone on the homepage as well'); await shot(p,'c6')
await p.locator('.tide-header [data-steve-call]').click(); await wait(2500); ok((await state(p))[0]!=='away','the header fish calls him back'); await shot(p,'c7')
await p.locator('.tide-trips').scrollIntoViewIfNeeded(); await wait(700); await p.locator('.tide-trips a[data-clip]').first().hover(); await wait(2500); await shot(p,'c8'); console.log('clip',await p.evaluate(()=>[document.querySelector('.tide-trips a')?.className,document.querySelector('.tide-trips video')?.src]))
await p.evaluate(()=>scrollTo(0,1e6)); await wait(2500); await shot(p,'c9'); ok(await p.evaluate(()=>document.querySelector('.reef').classList.contains('is-live')),'the reef is alive')
await p.locator('.reef-controls [data-pause]').click(); await wait(700); ok(await p.evaluate(()=>document.documentElement.dataset.paused==='true'&&document.querySelector('.steve').hidden),'pause stops everything'); await shot(p,'c10')
p=await open({reducedMotion:'reduce'}); await p.goto(base+'/'); await wait(1500); ok(await p.evaluate(()=>!document.querySelector('.living[style*="opacity: 1"]')&&document.querySelector('.steve').getBoundingClientRect().width===0&&getComputedStyle(document.querySelector('.steve')).display==='none'),'motion off keeps everything still')
await p.evaluate(()=>scrollTo(0,1e6)); await wait(800); await shot(p,'c11')
p=await open(); await p.addInitScript(()=>localStorage.setItem('dffl-skin','dark')); await p.goto(base+'/?p=534'); await wait(2200); await shot(p,'c12')
for (const w of [2560,768,390,320]) for (const [q,n] of [['/','home'],['/?p=534','guide'],['/?p=578','trip'],['/about/','about'],['/nope/','lost']]) {
 const p=await open({viewport:{width:w,height:w>1000?1300:w===320?640:850},isMobile:w<500,hasTouch:w<500}); await p.goto(base+q); await wait(1300)
 const r=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.querySelectorAll('.about h2,.about .about-words p,.about-score h3,.about-score p,.about-ways p,.torch h3,.torch p,.torch small,.reef-controls span,.steve-note,.tide-card p,.is-lost p,.tide-feed p,.dive-strip p,.dive-strip small,.dive-strip span')].filter(e=>{const q=document.createRange();q.selectNodeContents(e);const L=[...q.getClientRects()];if(!L.length)return 0;const y=Math.max(...L.map(l=>l.top)),last=L.filter(l=>Math.abs(l.top-y)<4),x=Math.max(...last.map(l=>l.right))-Math.min(...last.map(l=>l.left));return L.some(l=>l.top<y-8)&&x<70}).map(e=>e.textContent.slice(-30))])
 ok(r[0]<=w,`${n} fits ${w}`); if(r[1].length) ok(false,`lonely word ${w} ${r[1]}`)
 if (n!=='trip'||w===390) await shot(p,`w${w}-${n}`); await p.context().close()
}
console.log(bad.length?bad:'all good'); await b.close(); process.exit(bad.length?1:0)
