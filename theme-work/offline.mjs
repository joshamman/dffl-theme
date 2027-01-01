// Keeps the checks away from dffl.com and Google Analytics: node --import ./offline.mjs swim-check.mjs <address>. DIVES=<path to dives.json> stands in for the live log.
import {readFileSync} from 'node:fs'; import {chromium} from 'playwright'
const real=globalThis.fetch, launch=chromium.launch.bind(chromium)
globalThis.fetch=(u,o)=>/^https?:\/\/(www\.)?dffl\.com/.test(String(u?.url||u))?(/dives\.json/.test(String(u?.url||u))?Promise.resolve(new Response(readFileSync(process.env.DIVES))):Promise.reject(new Error('offline: '+u))):real(u,o)
chromium.launch=(o={})=>launch({...o,args:[...(o.args||[]),'--host-resolver-rules=MAP dffl.com ~NOTFOUND, MAP www.dffl.com ~NOTFOUND, MAP *.googletagmanager.com ~NOTFOUND, MAP *.google-analytics.com ~NOTFOUND, MAP *.analytics.google.com ~NOTFOUND']})
