// Packs one page of the running preview into a folder that works without WordPress.
// Usage: node preview/export.mjs http://127.0.0.1:8931/about/ <folder>
import {mkdirSync,writeFileSync,cpSync,rmSync,existsSync,readFileSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname} from 'node:path'
import {chromium} from 'playwright'
const [,,url,out]=process.argv, home=new URL(url).origin, theme=fileURLToPath(new URL('../../dffl/',import.meta.url)), base='/wp-content/themes/dffl/'
rmSync(out,{recursive:true,force:true}); mkdirSync(out,{recursive:true})
// Walk through the page once and note every theme file it asks for.
const need=new Set(), b=await chromium.launch({channel:'chrome'}), p=await b.newPage({viewport:{width:1280,height:900}})
p.on('request',r=>{const u=new URL(r.url());if (u.pathname.startsWith(base)) need.add(decodeURIComponent(u.pathname.slice(base.length)));})
await p.goto(url); const h=await p.evaluate(()=>document.body.scrollHeight); for (let y=0;y<h+3000;y+=500) {await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(150);} await b.close()
let html=await (await fetch(url)).text(); for (const m of html.replaceAll('\\/','/').matchAll(/themes\/dffl\/([\w./-]+\.\w+)/g)) need.add(m[1])
for (const d of ['assets/models','assets/js','assets/css','assets/fonts','assets/images/about']) if (existsSync(theme+d)) for (const f of (await import('node:fs')).readdirSync(theme+d)) if (/\.(json|js|css|woff2|webp|png)$/.test(f)&&!/customizer|editor|guide/.test(f)) need.add(d+'/'+f)
let size=0; for (const f of need) if (existsSync(theme+f)&&statSync(theme+f).isFile()) {mkdirSync(dirname(out+'/'+f),{recursive:true});cpSync(theme+f,out+'/'+f);size+=statSync(theme+f).size;}
html=html.replaceAll(home+base,'./').replaceAll(home.replaceAll('/','\\/')+base.replaceAll('/','\\/'),'./')
 .replace(/<link rel=["'](dns-prefetch|https:\/\/api\.w\.org\/|EditURI|alternate|canonical|shortlink)["'][^>]*>\s*/g,'').replace(/<script[^>]*src=["'][^"']*wp-includes[^>]*><\/script>/g,'').replace(/<link[^>]*wp-includes[^>]*>/g,'').replace(/<script type="speculationrules">.*?<\/script>/gs,'').replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*<\/script>/g,m=>/wp-emoji/.test(m)?'':m).replace(/\/\*# sourceURL=[^*]*\*\//g,'')
 .replaceAll(home,'https://dffl.com').replace(/<a (?![^>]*target=)([^>]*href="https:\/\/dffl)/g,'<a target="_blank" rel="noopener" $1')
 .replace(/<title>.*?<\/title>/s,'<title>'+(process.env.TITLE||'DFFL preview')+'</title>\n<meta name="claude:search" content="'+(process.env.ABOUT||'A preview page of the DFFL dive site.')+'">')
writeFileSync(out+'/index.html',html); console.log(need.size,'files',Math.round(size/1024),'KB'); for (const m of html.matchAll(/(?:127\.0\.0\.1|wp-includes)[^"' ]*/g)) console.log('left over:',m[0])
