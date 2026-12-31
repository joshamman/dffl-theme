// Packs the running preview, every page that the front page links to, into one folder that works without WordPress.
// Usage: TITLE="..." node preview/export-site.mjs http://127.0.0.1:8931 <folder>
import {readFileSync,mkdirSync,writeFileSync,readdirSync,statSync,existsSync,cpSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname} from 'node:path'
const [,,home,out]=process.argv, theme=fileURLToPath(new URL('../../dffl/',import.meta.url)), base=home+'/wp-content/themes/dffl/', esc=s=>s.replaceAll('/','\\/')
rmSync(out,{recursive:true,force:true}); mkdirSync(out+'/art',{recursive:true})
const files=new Map([['/','index.html']]), pages=new Map(), get=async u=>(await fetch(u)).text(), name=p=>p==='/'?'index.html':p.replace(/^\/|\/$/g,'').replaceAll('/','-').slice(0,48).replace(/-$/,'')+'.html'
for (let i=0;i<files.size;i++) {const path=[...files.keys()][i], h=await get(home+path); pages.set(path,h); for (const m of h.matchAll(/<a\b[^>]*href="([^"#?]+)/g)) {if (!m[1].startsWith(home+'/')) continue; const p=m[1].slice(home.length); if (!/^\/(dives|wp-|feed|comments|author|page)|\.\w+$/.test(p)&&!files.has(p)) files.set(p,name(p));}}
const art=new Set()
for (const [path,raw] of pages) {
 let h=raw.replace(/<link rel=["'](dns-prefetch|https:\/\/api\.w\.org\/|EditURI|alternate|canonical|shortlink)["'][^>]*>\s*/g,'').replace(/<script[^>]*src=["'][^"']*wp-includes[^>]*><\/script>/g,'').replace(/<link[^>]*wp-includes[^>]*>/g,'').replace(/<script type="speculationrules">.*?<\/script>/gs,'').replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*<\/script>/g,m=>/wp-emoji/.test(m)?'':m).replace(/\/\*# sourceURL=[^*]*\*\//g,'')
 h=h.replace(/href="([^"]*)"/g,(m,u)=>{if (!u.startsWith(home+'/')) return m; const [p,hash]=u.slice(home.length).split('#'); return files.has(p)?`href="${path===p&&hash?'':files.get(p)}${hash?'#'+hash:''}"`:m;})
 h=h.replaceAll(base,'./').replaceAll(esc(base),'./').replace(new RegExp('https?://[^"\'\\s,)]*/wp-content/(uploads|art)/[^"\'\\s,)]+','g'),u=>{art.add(u);return './art/'+u.split('?')[0].split('/').pop();}).replaceAll(home,'https://dffl.com').replaceAll(esc(home),'https:\\/\\/dffl.com')
 h=h.replace(/url\((['"]?|&#0?39;|&quot;)\.\/assets\/images\//g,'url($1../images/').replace(/src="(https:\/\/dffl\.com\/dives\/[^"]+\.(?:jpg|webp|png))"/g,(m,u)=>{art.add(u);return `src="./art/${u.split('/').pop()}"`;})
 h=h.replace(/<a (?![^>]*target=)([^>]*href="https:\/\/dffl)/g,'<a target="_blank" rel="noopener" $1')
 if (path==='/') h=h.replace(/<title>.*?<\/title>/s,'<title>'+(process.env.TITLE||'DFFL preview')+'</title>\n<meta name="claude:search" content="'+(process.env.ABOUT||'A preview of the DFFL dive site.')+'">')
 writeFileSync(out+'/'+files.get(path),h); for (const m of h.matchAll(/(?:127\.0\.0\.1|wp-includes)[^"' ]*/g)) console.log('left over in',path,m[0])
}
// OFFLINE="<site folder of the dive site>:<folder with other pictures>" keeps this away from dffl.com.
const local=(process.env.OFFLINE||'').split(':').filter(Boolean), take=async u=>{if (!local.length||!/^https:\/\/(www\.)?dffl\.com/.test(u)) return fetch(u); const f=[local[0]+'/'+u.split('/dives/')[1],local[1]+'/'+u.split('/').pop()].find(existsSync); return {ok:!!f,arrayBuffer:()=>readFileSync(f)};};
for (const u of art) {const r=await take(u); if (r.ok) writeFileSync(out+'/art/'+u.split('?')[0].split('/').pop(),Buffer.from(await r.arrayBuffer())); else console.log('missing',u);}
const all=pages.size&&[...pages.values()].join(''), walk=d=>readdirSync(theme+d).flatMap(f=>statSync(theme+d+'/'+f).isDirectory()?walk(d+'/'+f):[d+'/'+f])
let size=0,n=0; for (const f of walk('assets')) if (!/customizer|editor/.test(f)&&(/\.(json|js|css|woff2|webp|png|svg|jpg)$/.test(f))&&(!f.startsWith('assets/icons')||all.replaceAll('\\/','/').includes(f))) {mkdirSync(dirname(out+'/'+f),{recursive:true});cpSync(theme+f,out+'/'+f);size+=statSync(theme+f).size;n++;}
console.log(files.size,'pages',n,'theme files',art.size,'pictures',Math.round(size/1024),'KB'); console.log([...files.values()].join('\n'))
