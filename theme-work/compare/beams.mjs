// Draws the finished pictures for the top of the lights guide: each light on the same reef, in clear and in murky water.
// node compare/beams.mjs <preview address> <folder>
// The preview has to show the guide in the normal template, which still has the live reef: take 534 out of preview/import.php for a moment.
// Slow without a graphics card. Run it again and it goes on where it stopped.
import {chromium} from 'playwright'
import {mkdirSync,existsSync} from 'node:fs'
const [,,url,out]=process.argv;mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--proxy-bypass-list=127.0.0.1']})
await Promise.all([0,1].map(async murk=>{const p=await b.newPage({viewport:{width:1600,height:900}});await p.goto(url);await p.waitForFunction('window.DFFL&&DFFL.R',{timeout:30000})
 await p.addStyleTag({content:'body *{visibility:hidden!important}#swim-sea{visibility:visible!important}#swim-sea{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important}'});await p.waitForTimeout(2500)
 for(let i=0;i<8;i++){if(existsSync(`${out}/${i}${murk?'m':''}.png`))continue;await p.evaluate(([i,m])=>{document.querySelectorAll('#water button')[m?2:0].click();document.querySelectorAll('#lamps button')[i].click();Object.assign(DFFL.lamp,{x:.54,y:.46})},[i,murk]);await p.waitForTimeout(300);await p.mouse.move(840+i,350);await p.evaluate(()=>{[DFFL.lamp,DFFL.R.fx].forEach(o=>gsap.getTweensOf(o).forEach(t=>t.progress(1)));DFFL.R.wake()});await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${i}${murk?'m':''}.png`})}}))
await b.close()
