import {chromium} from 'playwright'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
const require=createRequire(import.meta.url)
const base=(process.argv[2]||'http://127.0.0.1:8931')+'/'
const b=await chromium.launch({channel:'chrome'})
// What the copied articles hold, and the public dive log, so the numbers follow the site.
const posts=JSON.parse(readFileSync(new URL('preview/.cache/posts.json',import.meta.url))), tagged=s=>posts.filter(p=>p.terms.some(t=>t.slug===s)), log=await (await fetch('https://dffl.com/dives/dives.json')).text()
const serveLog=p=>p.route('**/dives/dives.json',r=>r.fulfill({contentType:'application/json',body:log}))
const issues=[],results=[]
let checks=0
function check(test,context){checks++;if(!test)issues.push(context)}
async function axe(p,name) {
 if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 const v=await p.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(r=>[r.id,r.nodes.map(n=>[n.target,n.failureSummary])]))
 check(!v.length,[name,v]);results.push(name)
}
try {
 for (let width of [1440,390,320,760,768,900,1024,1280,1600,1920,2560]){
  const p=await b.newPage({viewport:{width,height:width===320?640:900}})
  await serveLog(p); p.setDefaultTimeout(4800)
  await p.addInitScript(()=>{if(!localStorage.getItem('dffl-skin'))localStorage.setItem('dffl-skin','light')})
  p.on('pageerror',e=>issues.push([width,e.message]))
  p.on('response',r=>{if(r.status()>=400)issues.push([width,r.status(),r.url().slice(-100)])})
  const logRequests=[];p.on('response',r=>{if(r.url().endsWith('/dives.json') && r.ok())logRequests.push(true)})
  await p.goto(base)
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))})
  const dims=await p.evaluate(()=>{
    const bounds=s=>document.querySelector(s)?.getBoundingClientRect();
    return [document.documentElement.scrollWidth,document.querySelectorAll('.stop').length,document.querySelectorAll('h1').length,Math.round(bounds('.fresh')?.bottom-innerHeight)]
  })
  console.log(width,dims)
  check(dims[0]<=width,'scroll overflow at '+width)
  check(dims[1]===7 && dims[2]===1,'seven stops and one title at '+width)
  if(width===1440 || width===390 || width===320) {
    await axe(p,width+' home')
    await p.click('.reef-controls [data-pause]')
    check((await p.locator('html').getAttribute('data-paused'))==='true','pause '+width)
    check(!await p.locator('.find-steve, #reef-game').count(),'no game '+width)
    if(width<701){await p.click('.dm-more');await p.click('.dm-also [data-skin]')}else await p.click('.dm-tools [data-skin]')
    await axe(p,width+' dark')
    await p.click('[data-search-open]')
    check(await p.locator('#tide-search :focus').count()===1,'focus search '+width)
    await axe(p,width+' search')
    await p.keyboard.press('Escape')
    if(width<701){
      await p.click('.dm-more')
      check(await p.locator('#dm-sheet').isVisible(),'nav '+width)
      await p.keyboard.press('Escape')
      check(await p.locator('#dm-sheet').isHidden(),'escape nav '+width)
    }
    await p.evaluate(()=>scrollTo(0,0)); await p.click('.flight [href="#articles"]')
    check(await p.locator('[data-topic]').count()>1,'category filters '+width)
    check(await p.locator('.tide-feed .tide-card[data-topics="gear"]:visible').count()===tagged('gear').length,'every gear post under Gear '+width)
    check(await p.locator(':is(.dm-nav,.dm-sheet,.tide-map) a[href$="/category/gear/"]').count()===3,'Gear in both menus '+width)
    check(!await p.locator('.tide-menu a[href*="/category/lights/"], .tide-menu a[href*="/category/dry-suits/"]').count(),'no equipment types in navigation '+width)
    check((await p.locator('#picks a').first().getAttribute('href')).includes('high-lumen-illumination'),'feature selection '+width)
    await p.locator('.dive-trace').scrollIntoViewIfNeeded()
    await p.waitForTimeout(450)
    await p.locator('#dive-sample').focus()
    await p.keyboard.press('Home')
    check(/0 min/.test(await p.locator('.trace-label output').innerText()),'profile surface '+width)
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('ArrowRight')
    check(/8 ft/.test(await p.locator('.trace-label output').innerText()),'profile depth '+width)
    await p.locator('.trace-surface').click()
    check(!/8 ft$/.test(await p.locator('.trace-label output').innerText()),'pointer scrub '+width)
    await axe(p,width+' profile')
    await p.click('[data-shuffle]')
    check(logRequests.length>=1,'Live data status')
    check(!/52$/.test(await p.locator('[data-replay]').getAttribute('href')),'shuffle '+width)
    await p.click('[data-shuffle]')
    check((await p.locator('[data-replay]').getAttribute('href')).endsWith((await p.locator('[data-key=id]').innerText()).replace('#','/')),'replay '+width)
    await p.reload()
    check(await p.locator('html').getAttribute('data-theme')==='dark','remember dark '+width)
    await p.emulateMedia({reducedMotion:'reduce'})
    check(await p.locator('.reef-controls').isHidden(),'reduced motion '+width)
  }
  await p.close()
 }
 const p=await b.newPage({viewport:{width:390,height:800},javaScriptEnabled:false})
 await p.goto(base)
 await p.click('.dm-more'); check(await p.locator('#dm-sheet').isVisible(),'no js nav'); await p.keyboard.press('Escape')
 check(await p.locator('body').evaluate(el=>el.scrollWidth<=390),'no js width')
 await p.close()
 const link=await b.newPage({viewport:{width:1280,height:880}})
 await link.goto(base)
 if (await link.locator('.ask').count()) await link.goto(base+'?s=lights'); else {
 await link.click('[data-search-open]')
  await link.fill('#tide-search input[type=search]','lights')
  await link.keyboard.press('Enter')
 }
 await link.waitForURL('**/*?s=lights')
 await axe(link,'Search results')
 check(await link.locator('.tide-card').count()>=2,'search results')
 for (const [slug,num] of [['category/gear/',tagged('gear').length],['category/trip-stories/',tagged('trip-stories').length],['tag/gopro/',tagged('gopro').length]]) {
   await link.goto(base+slug)
   await axe(link,slug)
   check(await link.locator('.tide-feed .tide-card').count()===num,'archive '+slug)
 }
 await link.goto(base+'my-gopro-now-has-headlights/')
 check(await link.locator('.dffl-opener a[href$="/category/gear/"]').count()===1,'gear link on article')
 check(await link.locator('.dffl-tags a[href$="/tag/gopro/"]').count()===1,'article tag')
 check(await link.locator('.dffl-related .tide-card').count()===3,'related gear stories')
 await link.goto(base+'about/'); await axe(link,'About')
 await link.goto(base+'dffl-unlisted-test/')
 await axe(link,'Missing page')
} catch(e) {issues.push(e.stack)}
finally {
 await b.close()
 console.log(checks,JSON.stringify(issues).slice(0,2100))
 process.exitCode=issues.length?1:0
}
