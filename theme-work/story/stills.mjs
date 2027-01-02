// Draws the finished pictures of the GoPro post: node story/stills.mjs <folder> [names]. wide is 2:1, tall is 4:5. Prints where each part of the rig is, in percent, for the labels.
import {chromium} from 'playwright'
import {buildSync} from 'esbuild'
import {readFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const [,,out,...only]=process.argv,here=fileURLToPath(new URL('.',import.meta.url)),img=here+'art/';mkdirSync(out,{recursive:true})
const js=buildSync({entryPoints:[here+'stills.src.js'],bundle:true,write:false,format:'iife'}).outputFiles[0].text
const b=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
for(const [k,w,h] of [['wide',1800,900],['tall',1000,1260]].filter(s=>!process.env.SIZE||s[0]===process.env.SIZE)){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(e.message))
 await p.route('**/*',r=>{const u=new URL(r.request().url()).pathname;r.fulfill(u.startsWith('/img/')?{body:readFileSync(img+u.slice(5)),contentType:'image/webp'}:{contentType:'text/html',body:'<body style="margin:0"><div style="position:fixed;inset:0"><canvas style="width:100%;height:100%;display:block"></canvas></div>'})})
 await p.goto('http://stills.test/');await p.addScriptTag({content:js});await p.waitForFunction('window.ready',{timeout:90000});await p.waitForTimeout(1500)
 for(const n of only.length?only:await p.evaluate('Object.keys(SHOTS)')){const at=await p.evaluate(n=>shoot(n),n);await p.screenshot({path:`${out}/${n}-${k}.png`});if(only.length||/hold|turn|b5|low/.test(n))console.log(n,k,JSON.stringify(at))}await p.close()}
await b.close()
