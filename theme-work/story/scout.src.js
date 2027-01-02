/* Steve the scout: fetches the next pictures and 3D before the reader gets there.
 * It learns two things during the visit, how fast this person reads and how fast this connection is, and from those works out
 * when each thing has to start so that it is ready in time. Everything heavy happens in small pieces while the page stands still.
 *   dfflScout.add(element, load, KB)  load() returns a promise; it runs before the reader reaches the element
 *   dfflScout.later(steps)            a generator: one step at a time, in quiet moments
 *   dfflScout.busy()                  is the page being scrolled right now? */
window.dfflScout = (() => {
  'use strict';
  const net = navigator.connection || {}, thrifty = () => !!net.saveData || /2g/.test(net.effectiveType || '');
  const list = [], jobs = [], root = document.documentElement;
  let y = scrollY, at = performance.now(), speed = 0, pace = .25, moved = -1e9, rate = Math.min(1200, (net.downlink || 4) * 110), loading = 0, asked = false, on = true;

  // How fast files really arrive here, in KB a second (numbers are the browser's own, for files of a useful size).
  const clock = () => { for (const e of performance.getEntriesByType('resource').slice(-25)) { const ms = e.responseEnd - e.responseStart; if (e.transferSize > 2e4 && ms > 4) rate = rate * .8 + Math.min(6000, e.transferSize / 1.024 / ms) * .2; } };
  const busy = () => performance.now() - moved < 140;

  function measure() { for (const i of list) if (i.state < 2) { const r = i.el.getBoundingClientRect(); i.top = r.top + scrollY; i.end = i.last ? i.last.getBoundingClientRect().bottom + scrollY : i.top + r.height; } }
  // Milliseconds until the reader sees it, at the speed of this moment or at their usual pace, whichever gets there first.
  const until = i => { const gap = speed < -.05 ? y - i.end : i.top - (y + innerHeight); return gap <= 0 && i.end > y ? 0 : gap <= 0 ? 1e9 : gap / Math.max(pace, Math.abs(speed)); };

  function fetchIt(i) {
    i.state = 1; loading++; const began = performance.now();
    Promise.resolve().then(i.load).catch(() => {}).then(() => { i.state = 2; loading--; i.took = performance.now() - began; clock(); hide(i); plan(); });
  }
  function plan() {
    if (!on) return;
    const open = list.filter(i => !i.state).map(i => [until(i), i]).sort((a, b) => a[0] - b[0]);
    for (const [ms, i] of open) {
      const need = i.kb / rate * 1000 + 250;
      // In time, with room to spare. With nothing else to do, the next one ahead; on a thin connection only what is close.
      if (ms < need * 2 + 1500 || (loading < 1 && !busy() && ms < 1e9 && !thrifty())) { if (loading < 2 || ms < need) fetchIt(i); }
    }
    for (const i of list) if (i.state < 2 && !i.steve && i.end > y && i.top < y + innerHeight * .9) i.steve = setTimeout(show, 350, i);
  }
  // Steve only turns up when the reader got somewhere first.
  function show(i) { if (i.state > 1 || !on) return; const s = i.sign = document.createElement('span'); s.className = 's-steve'; s.setAttribute('aria-hidden', 'true'); (i.spot || document.body).append(s); }
  function hide(i) { clearTimeout(i.steve); if (i.sign) { i.sign.classList.add('is-off'); setTimeout(() => i.sign.remove(), 400); } }

  function look() {
    asked = false; const now = performance.now(), dt = now - at; if (dt < 8) return;
    const v = (scrollY - y) / dt; speed = dt > 400 ? 0 : speed * .7 + v * .3; if (v > .02 && v < 3) pace = pace * .98 + Math.min(1.2, v) * .02;
    y = scrollY; at = now; plan();
  }
  addEventListener('scroll', () => { moved = performance.now(); if (!asked) { asked = true; requestAnimationFrame(look); } }, {passive: true});
  setInterval(() => { if (document.hidden) return; if (!busy()) speed = 0; if (list.some(i => i.state < 2)) { measure(); plan(); } }, 700);

  // Quiet work. Each step gets a gap between two frames. During a scroll it goes slower, one small step at a time, so that a reader who never stops still finds everything ready.
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout: 100}) : f => setTimeout(() => requestAnimationFrame(() => setTimeout(f, 0)), 24);
  let working = false;
  async function work() {
    if (working) return; working = true;
    let stood = 0;
    while (jobs.length) {
      await new Promise(idle); const j = jobs[0];
      if (busy() && !j.hurry && stood < 1) { stood++; await new Promise(r => setTimeout(r, 90)); continue; } stood = 0;
      try { const s = j.steps.next(); if (s.value?.then) await s.value; if (s.done) { jobs.shift(); j.done(); } } catch (e) { jobs.shift(); j.done(); console.error(e); }
    }
    working = false;
  }
  const later = steps => { const j = {steps}; j.ready = new Promise(r => j.done = r); jobs.push(j); work(); return j; };
  const add = (el, load, kb = 60, spot, last) => { list.push({el, load, kb, spot, last, state: 0, top: 1e9, end: 1e9}); if (!add.t) add.t = setTimeout(() => { add.t = 0; measure(); plan(); }, 0); };

  /* A picture in the post: fetched and unpacked before it scrolls in, so that showing it costs nothing. */
  const picture = (img, spot) => add(img, () => { img.loading = 'eager'; img.decoding = 'async'; return img.decode(); }, 70, spot);
  return {add, later, busy, picture, thrifty, turn(v) { on = v; if (v) { measure(); plan(); } }, get rate() { return Math.round(rate); }, list};
})();
