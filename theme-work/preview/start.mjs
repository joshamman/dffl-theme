// A private WordPress on this computer with the public articles of dffl.com in it. It never changes dffl.com.
// Usage: npm run preview, then open http://127.0.0.1:8931. Control+C stops it.
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url)), theme=fileURLToPath(new URL('../../dffl',import.meta.url)), cache=here+'.cache', port=process.env.PORT||'8931', site='https://dffl.com'
mkdirSync(cache+'/art',{recursive:true})
if (!existsSync(cache+'/posts.json')) {
 const get=async u=>{const r=await fetch(u);if(!r.ok) throw new Error(r.status+' '+u);return r}
 const posts=await (await get(site+'/wp-json/wp/v2/posts?per_page=50&_embed=wp:featuredmedia,wp:term')).json(), out=[]
 for (const p of posts) {
  const media=p._embedded?.['wp:featuredmedia']?.[0]?.source_url, art=media&&p.id+'.'+media.split('.').pop()
  if (art) writeFileSync(cache+'/art/'+art,Buffer.from(await (await get(media)).arrayBuffer()))
  out.push({id:p.id,slug:p.slug,date:p.date,title:p.title.rendered,content:p.content.rendered,excerpt:p.excerpt.rendered,terms:(p._embedded?.['wp:term']||[]).flat().map(t=>({name:t.name,slug:t.slug,tax:t.taxonomy})),art})
 }
 writeFileSync(cache+'/posts.json',JSON.stringify(out)); console.log(out.length,'public articles copied')
}
const blueprint={login:false,steps:[{step:'activateTheme',themeFolderName:'dffl'},{step:'runPHP',code:"<?php require '/preview/import.php';"},
 // ASK=1 shows Ask Steve with made-up keys, to try his button. It cannot answer.
 ...(process.env.ASK?[{step:'runPHP',code:"<?php require '/wordpress/wp-load.php'; update_option('dffl_ask',array('account'=>str_repeat('0',32),'token'=>'preview-only','show'=>'all'));"}]:[]),
 // COUNT=1 adds a stand-in for the Analytics plugin.
 ...(process.env.COUNT?[{step:'runPHP',code:"<?php require '/preview/analytics.php';"}]:[]),
 // PACK=1 puts a stand-in for the packing list at /pack.
 ...(process.env.PACK?[{step:'runPHP',code:"<?php @mkdir('/wordpress/pack'); file_put_contents('/wordpress/pack/index.html','<h1>Packing list</h1>');"}]:[]),
 // ADS=1 fills the ad places with made-up ads.
 ...(process.env.ADS?[{step:'runPHP',code:"<?php require '/preview/ads.php';"}]:[])]}
writeFileSync(cache+'/blueprint-'+port+'.json',JSON.stringify(blueprint))
const run=spawn(process.execPath,[fileURLToPath(new URL('../node_modules/@wp-playground/cli/wp-playground.js',import.meta.url)),'server','--port='+port,'--site-url=http://127.0.0.1:'+port,'--mount='+theme+':/wordpress/wp-content/themes/dffl','--mount='+here+':/preview','--mount='+fileURLToPath(new URL('..',import.meta.url))+'story:/work/story','--mount='+fileURLToPath(new URL('..',import.meta.url))+'compare:/work/compare','--blueprint='+cache+'/blueprint-'+port+'.json',
 // WP=<folder with WordPress> is for a computer that can't reach wordpress.org. The folder is written to.
 ...(process.env.WP?['--mount-before-install='+process.env.WP+':/wordpress','--wordpress-install-mode=install-from-existing-files-if-needed']:[])],{stdio:'inherit'})
for (const s of ['SIGINT','SIGTERM']) process.on(s,()=>run.kill(s))
run.on('exit',c=>process.exit(c||0))
