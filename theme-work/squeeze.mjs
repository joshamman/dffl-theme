// Smaller copy of a WebP in place: node squeeze.mjs <file> <quality 0-1> [widest]
import {chromium} from 'playwright'
import {readFileSync,writeFileSync} from 'node:fs'
const [f,q,w]=process.argv.slice(2), b=await chromium.launch({channel:'chrome'}), p=await b.newPage(), old=readFileSync(f)
const d=await p.evaluate(async ([d,q,w])=>{const i=await createImageBitmap(await (await fetch('data:image/webp;base64,'+d)).blob()),k=Math.min(1,(w||i.width)/i.width),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/webp',q).split(',')[1]},[old.toString('base64'),+q,+w||0])
const now=Buffer.from(d,'base64'); if (now.length<old.length) writeFileSync(f,now); console.log(f.split('/').pop(),old.length,'to',now.length); await b.close()
