/* The one menu of dffl.com. Built by site-menu/build.py in joshamman/scuba: change it there. The links work without this file. */
(() => {
  const menu = document.querySelector('.dm'), more = menu?.querySelector('.dm-more'), sheet = menu?.querySelector('.dm-sheet'); if (!more || !sheet) return;
  const say = open => more.setAttribute('aria-expanded', String(open)), hidden = menu.querySelector('.dm-nav li:not(.dm-first) a[aria-current]'); say(false);
  more.toggleAttribute('data-here', !!hidden); // On a phone this page's own link is inside Menu, so Menu gets the line.
  if (hidden) more.style.setProperty('--at', getComputedStyle(hidden).getPropertyValue('--at'));
  if ('popover' in sheet) sheet.addEventListener('toggle', e => say(e.newState === 'open'));
  else { // Browsers from before 2024.
    sheet.dataset.old = '';
    const show = open => { sheet.hidden = !open; say(open); }; show(false);
    more.addEventListener('click', () => show(sheet.hidden));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { show(false); more.focus(); } });
    addEventListener('click', e => { if (!menu.contains(e.target)) show(false); });
  }
  const shut = () => 'popover' in sheet ? sheet.matches(':popover-open') && sheet.hidePopover() : (sheet.hidden = true, say(false));
  sheet.addEventListener('click', e => { if (e.target.closest('a,button')) shut(); });
  matchMedia('(min-width:701px)').addEventListener('change', shut);
})();
/* The next page, ready before it opens. Every page of dffl.com runs this: it is the second half of site-menu.js.
 *
 * It guesses where a visitor goes next from what is on the screen, where the mouse is heading, what this browser has read and liked
 * (localStorage 'dffl-log', see memory.js in the theme), and how far down an article they are. Nothing it works out is sent anywhere.
 *   a guess        the three likeliest pages are fetched, without scripts running
 *   nearly sure    (a resting or aiming mouse, a card that stays in the middle of a phone) the page is built out of sight where the browser can, in Chrome and Edge
 *   certain        (a finger or mouse button going down, keyboard focus) the same, at once
 * Only Chromium gets speculation rules. Safari 27.3 reads them too, and can show a blank page on iPhone and iPad. There, and in Firefox,
 * we fetch the page and its first files, and the browser's own short store hands them back.
 * Rules to keep: nothing on data saver or 2G; never the 3D of /dives or the front page on a guess; nothing kept longer than FRESH, so an old page
 * never shows after a publish; a page that is not on screen yet doesn't count a visit, load an ad or remember a post as read
 * (count.js, memory.js and app.js of /log wait for 'prerenderingchange').
 * If the next page still takes more than a moment, Steve says so. */
(() => {
  const here = document.currentScript?.src, net = navigator.connection || {}, slow = () => net.saveData || /(^|-)2g/.test(net.effectiveType || ''), root = document.documentElement;
  const read = k => {try {return localStorage.getItem(k);} catch {return null;}};
  const RULES = !!navigator.userAgentData && !!HTMLScriptElement.supports?.('speculationrules'), STRONG = RULES && (navigator.deviceMemory || 8) >= 4;
  const FRESH = 100e3, MOST = 12; // The server lets a browser keep a page for 2 minutes: inc/speed.php in the theme.
  const made = new Map(); let count = 0; // address: {at, how, tag}

  /* ---- Which links ---- */
  const HEAVY = /^\/(dives\/?(index\.html)?)?$/, BUILT = p => !HEAVY.test(p); // The front page and /dives are heavy: only ever fetched.
  const aim = a => {
    if (!a || a.origin !== location.origin || !/^https?:/.test(a.protocol) || a.target && a.target !== '_self' || a.hasAttribute('download') || a.search) return null;
    const p = a.pathname; if (p === location.pathname || /\.(?!html$)\w+$/.test(p) || /^\/(wp-|logs(\/|$)|feed|cart|checkout|my-account)|\/feed\/?$/.test(p)) return null;
    return a.origin + p;
  };
  const link = e => e.target?.closest?.('a[href]');

  /* ---- Getting a page ready ---- */
  const drop = url => {made.get(url)?.tag?.remove(); made.delete(url);};
  const tidy = () => {const now = Date.now(); for (const [u, m] of made) if (now - m.at > FRESH) drop(u);};
  function rules(url, how) {
    const s = document.createElement('script'); s.type = 'speculationrules'; s.textContent = JSON.stringify({[how]: [{urls: [url], eagerness: 'immediate'}]}); document.head.append(s); return s;
  }
  async function fetched(url, light) {
    try {
      const r = await fetch(url, {credentials: 'same-origin', priority: 'low'}); if (!r.ok || !/html/.test(r.headers.get('content-type') || '')) return;
      const page = new DOMParser().parseFromString(await r.text(), 'text/html'), full = u => new URL(u, url).href, have = new Set([...document.querySelectorAll('link[rel=stylesheet],script[src]')].map(e => e.href || e.src));
      if (light || HEAVY.test(new URL(url).pathname)) return;
      const warm = (as, u) => {if (have.has(u) || new URL(u).origin !== location.origin) return; have.add(u); const l = document.createElement('link'); l.rel = 'preload'; l.as = as; l.href = u; l.setAttribute('fetchpriority', 'low'); document.head.append(l); setTimeout(() => l.remove(), 2e4);};
      page.querySelectorAll('link[rel=stylesheet]').forEach(e => warm('style', full(e.getAttribute('href')))); page.querySelectorAll('script[src][defer]').forEach(e => e.getAttribute('src') && warm('script', full(e.getAttribute('src'))));
      // The picture at the top, in the size this screen will ask for. The story pages name theirs in a meta tag.
      const facts = read('dffl-facts') === 'yes', first = page.querySelector('meta[name=dffl-first]'); if (first && !facts) first.content.split(' ').filter(Boolean).forEach(u => warm(/\.js/.test(u) ? 'script' : 'image', full(u)));
      const img = page.querySelector('main img[fetchpriority=high], .poster img, main img'); if (img) {const i = new Image(); if (img.sizes) i.sizes = img.sizes; if (img.srcset) i.srcset = img.getAttribute('srcset').replace(/(^|,\s*)(\S+)/g, (_, a, u) => a + full(u)); i.src = full(img.getAttribute('src'));}
    } catch {}
  }
  function ready(url, sure, light) { // sure: 0 a guess, 1 nearly sure, 2 certain. light: the page only, none of its files
    if (!url || document.prerendering || slow() || sure < 1 && (/3g/.test(net.effectiveType || '') || document.hidden)) return; tidy();
    const how = STRONG && sure && BUILT(new URL(url).pathname) ? 'prerender' : 'prefetch', was = made.get(url); if (was && (was.how === how || was.how === 'prerender')) return;
    if (count >= MOST && sure < 2) return; if (!was) count++; was?.tag?.remove();
    if (how === 'prerender') {const old = [...made].filter(([, m]) => m.how === how); if (old.length > 1) drop(old[0][0]);} // Two at a time at most.
    made.set(url, {at: Date.now(), how, tag: RULES ? rules(url, how) : (was || fetched(url, light), null)});
  }
  // A button can change how the site looks (dark mode, no motion, Steve sent away). A page that is already built would not know, so it goes.
  addEventListener('click', e => {if (e.target.closest?.('button,[role=button],summary,input')) for (const [u, m] of [...made]) if (m.how === 'prerender') drop(u);}, true);
  setInterval(tidy, 2e4); document.addEventListener('visibilitychange', tidy);

  /* ---- Nearly sure: a mouse that rests on a link, or is on its way to one ---- */
  let rest, px = 0, py = 0, pt = 0, toward = '';
  addEventListener('pointerover', e => {const u = aim(link(e)); clearTimeout(rest); if (u && e.pointerType === 'mouse') rest = setTimeout(ready, 65, u, 1);}, {passive: true});
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; const dt = e.timeStamp - pt; if (dt < 40) return; const vx = (e.clientX - px) / dt, vy = (e.clientY - py) / dt; px = e.clientX; py = e.clientY; pt = e.timeStamp;
    const v = Math.hypot(vx, vy); if (dt > 200 || v < .15 || v > 1.6) {toward = ''; return;} // Too slow to be going anywhere, or too fast to be stopping.
    const u = aim(document.elementFromPoint(px + vx * 170, py + vy * 170)?.closest('a[href]')); if (u && u === toward) ready(u, 1); toward = u || '';
  }, {passive: true});
  if (RULES) addEventListener('pointerdown', e => {if (e.button === 0) ready(aim(link(e)), 2);}, {passive: true}); // Elsewhere the press itself asks for the page a moment later, and asking twice is slower.
  addEventListener('focusin', e => {const a = link(e); if (a?.matches(':focus-visible')) ready(aim(a), 1);});

  /* ---- A guess: the likeliest link right now ---- */
  const MAIN = 'main,#main,article'; let done = 0;
  function best() {
    let log = {}; try {log = JSON.parse(read('dffl-log') || '{}');} catch {} const like = log.like || {}, seen = log.seen || {}, H = innerHeight, all = [];
    const story = document.querySelector('[data-read]'), deep = (scrollY + H) / root.scrollHeight;
    for (const a of document.querySelectorAll(MAIN.split(',').map(s => s + ' a[href]').join(','))) {
      const url = aim(a); if (!url) continue; const r = a.getBoundingClientRect(), card = a.closest('[data-likes],.tide-card,article,.dffl-adjacent'), next = a.closest('.dffl-related,.dffl-adjacent,.picks,.s-next'), mid = (r.top + r.bottom) / 2, seenNow = r.width && mid > 0 && mid < H;
      if (!seenNow && !(next && story && deep > .5)) continue; // After half an article, the ones under it count before they show.
      const tags = (card?.dataset.likes || '').split(' ').filter(Boolean), slug = card?.dataset.slug;
      all.push([url, (seenNow ? 2 - Math.abs(mid / H - .5) * 2 : .6) + (card ? 1 : 0) + (next ? 1.5 : 0) + Math.min(2, tags.reduce((n, t) => n + (like[t] || 0), 0) / (tags.length || 1) / 8) - (slug && seen[slug] ? 3 : 0) + Math.min(.6, r.width * r.height / 2e5), seenNow && card && Math.abs(mid / H - .5) < .22]);
    }
    // The menu: a page people who like this go to. It counts for little beside a post on the screen, and for a lot on /log and /pack.
    for (const [at, t] of [['stories', 'trips'], ['gear', 'gear']]) {const url = aim(document.querySelector(`.dm-nav [data-at=${at}]`)); if (url) all.push([url, 1 + (t === 'trips' ? .2 : 0) + Math.min(1, (like[t] || 0) / 10), false]);}
    const met = new Set(); return all.sort((a, b) => b[1] - a[1]).filter(([u]) => !met.has(u) && met.add(u));
  }
  const touch = matchMedia('(hover:none)').matches; let quiet, stay, more;
  const think = () => {
    clearTimeout(stay); clearTimeout(more); const all = best(), b = all[0]; if (!b) return; const go = (i, n) => {const g = all[i]; if (!g || n > 2 || done > 6) return; if (!made.has(g[0])) {done++; ready(g[0], 0, i > 0);} more = setTimeout(go, 700, i + 1, n + 1);}; go(0, 0); // The three likeliest, one after the other. Only the first brings its files.
    if (touch && b[2]) stay = setTimeout(() => ready(b[0], 1), 900); // Still there: they are looking at it.
  };
  const begin = () => {addEventListener('scroll', () => {clearTimeout(quiet); clearTimeout(stay); clearTimeout(more); quiet = setTimeout(think, 450);}, {passive: true}); setTimeout(() => (window.requestIdleCallback || setTimeout)(think), 1800);};
  const shown = f => document.prerendering ? document.addEventListener('prerenderingchange', f, {once: true}) : f();
  shown(() => document.readyState === 'complete' ? begin() : addEventListener('load', begin, {once: true}));

  /* ---- Still waiting? Steve ---- */
  let box, late;
  const gone = () => {clearTimeout(late); box?.remove(); box = null;};
  function wait() {
    gone(); const home = read('dffl-steve') !== 'away', still = root.dataset.paused === 'true' || root.dataset.motion && root.dataset.motion !== 'full';
    box = document.createElement('div'); box.className = 'dm-wait' + (still ? ' is-still' : ''); box.setAttribute('role', 'status');
    if (home && here) {const s = document.createElement('i'); s.style.backgroundImage = `url("${new URL('steve-wait.webp', here).href}")`; box.append(s);}
    const t = document.createElement('span'); t.textContent = home ? 'Steve is getting your\u00a0page' : 'Getting your\u00a0page'; box.append(t); document.body.append(box); late = setTimeout(gone, 15e3);
  }
  addEventListener('click', e => {
    const a = link(e); if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a || a.target && a.target !== '_self' || a.hasAttribute('download') || a.origin !== location.origin || a.pathname === location.pathname || /\.(?!html$)\w+$/.test(a.pathname)) return;
    gone(); late = setTimeout(wait, 300);
  });
  addEventListener('pageshow', e => e.persisted && gone()); addEventListener('pagehide', () => clearTimeout(late));
  shown(() => setTimeout(() => {if (here && !slow() && read('dffl-steve') !== 'away') new Image().src = new URL('steve-wait.webp', here).href;}, 4000));
})();
