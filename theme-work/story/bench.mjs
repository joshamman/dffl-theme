// How smoothly a post scrolls and how fast it loads on a slowed-down phone: node story/bench.mjs <address> [smooth|load] [phone|pad]
// No graphics card here, so frame times are far worse than on a phone. Compare runs with each other, not with a phone.
import {chromium} from 'playwright';
const [url, what = 'smooth', dev = 'phone'] = process.argv.slice(2), pad = dev === 'pad';
const b = await chromium.launch({channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--proxy-bypass-list=127.0.0.1']});
const c = await b.newContext({viewport: pad ? {width: 820, height: 1106} : {width: 393, height: 760}, deviceScaleFactor: pad ? 2 : 3, isMobile: true, hasTouch: true});
await c.addInitScript(({facts}) => {
  localStorage.setItem('dffl-count', 'no'); localStorage.setItem('dffl-facts', facts);
  const B = window.__b = {long: [], js: [], gaps: [], lcp: 0, cls: 0, prog: 0, last: 0};
  new PerformanceObserver(l => l.getEntries().forEach(e => B.long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({type: 'longtask', buffered: true});
  new PerformanceObserver(l => l.getEntries().forEach(e => { B.lcp = Math.round(e.startTime); B.what = (e.url || e.element?.className || e.element?.tagName || '').slice(-50); })).observe({type: 'largest-contentful-paint', buffered: true});
  new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) B.cls += e.value; })).observe({type: 'layout-shift', buffered: true});
  const raf = requestAnimationFrame; window.requestAnimationFrame = f => raf(t => { const a = performance.now(); f(t); B.js.push(performance.now() - a); });
  const P = WebGL2RenderingContext.prototype, lk = P.linkProgram; P.linkProgram = function (p) { B.prog++; (B.progAt ||= []).push(Math.round(scrollY)); return lk.call(this, p); };
  const tick = t => { if (B.on && B.last) B.gaps.push([t - B.last, Math.round(scrollY)]); B.last = t; raf(tick); }; raf(tick);
}, {facts: what === 'plain' ? 'yes' : 'no'});
const p = await c.newPage(), cdp = await c.newCDPSession(p);
let bytes = 0; const big = []; await cdp.send('Network.enable'); const names = {}; cdp.on('Network.responseReceived', e => names[e.requestId] = e.response.url); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; big.push([Math.round(e.encodedDataLength / 1024), (names[e.requestId] || '').split('/').pop().split('?')[0].slice(0, 40)]); });
if (what !== 'smooth') await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 75e4 / 8});
await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
const t0 = Date.now(); await p.goto(url, {waitUntil: 'load', timeout: 60000}); const load = Date.now() - t0;
if (what !== 'smooth') {
  await p.waitForTimeout(6000); const r = await p.evaluate(() => ({lcp: __b.lcp, what: __b.what, cls: +__b.cls.toFixed(3), blocked: __b.long.reduce((a, [, d]) => a + d - 50, 0), worst: Math.max(0, ...__b.long.map(l => l[1]))}));
  console.log(what, {load, KB: Math.round(bytes / 1024), ...r}); console.log(big.sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x.join(' ')).join(' | ')); await b.close(); process.exit();
}
await p.waitForTimeout(4000);
const r = await p.evaluate(async () => {
  const B = window.__b, t0 = performance.now(), wall = 20000, end = document.querySelector('.s-facts').getBoundingClientRect().top + scrollY - innerHeight; B.js = []; B.on = 1; B.progAt = []; const n0 = B.long.length;
  await new Promise(done => { const go = setInterval(() => { const q = Math.min(1, (performance.now() - t0) / wall); scrollTo({top: end * q, behavior: 'instant'}); if (q === 1) { clearInterval(go); done(); } }, 8); });
  B.on = 0; const g = B.gaps.map(x => x[0]).sort((a, b) => a - b), at = q => Math.round(g[Math.floor(g.length * q)]), js = B.js.sort((a, b) => a - b);
  return {frames: g.length, half: at(.5), p95: at(.95), worst: B.gaps.sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => Math.round(x[0]) + 'ms@' + x[1]).join(' '), js50: +js[js.length >> 1].toFixed(1), js95: +js[Math.floor(js.length * .95)].toFixed(1), long: B.long.slice(n0).length, longMs: B.long.slice(n0).reduce((a, l) => a + l[1], 0), programsWhileScrolling: B.progAt.length, canvas: [...document.querySelectorAll('.s-stage canvas')].map(c => c.width + 'x' + c.height).join()};
});
console.log(dev, r); await b.close();
