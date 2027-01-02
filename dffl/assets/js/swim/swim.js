/* The swim: the front page, the Roatán story and the lights guide move through real photos. GSAP does the motion.
   Every button and link works without it. Without 3D, or with motion off, the photos stand still. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const sea = $('#swim-sea'); if (!sea || !window.gsap || !window.dffl?.log) return;
const {min, max, abs, sin, PI, tan} = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = t => t * t * (3 - 2 * t);
gsap.registerPlugin(ScrollTrigger); if (window.Draggable) gsap.registerPlugin(Draggable);
const calmMQ = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches, small = innerWidth < 820, base = sea.dataset.base;
const el = (t, a = {}, ...kids) => {const e = document.createElement(t); for (const k in a) k === 'text' ? e.textContent = a[k] : k in e && k !== 'list' ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...kids); return e;};
const noLonely = t => t.replace(/ (\S+)$/, '\u00a0$1');
const memory = dffl.log, {like, save, find, still} = memory, facts = () => root.classList.contains('facts') || !!$('.compare') && !root.classList.contains('story-live');
const route = $('.flight') ? 'home' : $('.lab') ? 'lights' : 'roatan';
const move = (t, v, o) => still() ? gsap.set(t, {...v, duration: 0, delay: 0, stagger: 0}) : gsap.to(t, {...v, ...o});
const swapText = b => {b.dataset.off ??= b.textContent; const on = b.getAttribute('aria-pressed') === 'true'; b.textContent = on ? b.dataset.on : b.dataset.off;};
if (route === 'home') {try {if (localStorage.getItem('dffl-facts') === 'yes') root.classList.add('facts');} catch {}}

/* ---- The water ---- */
let R = null; const flat = () => {root.classList.remove('has-water'); root.classList.add('no-water'); R = null;};
const plain = $('.compare') && !root.classList.contains('story-live');
if (!plain && root.dataset.motion !== 'off' && !new URLSearchParams(location.search).has('flat')) try {R = Reef(sea, SCENES, {small, base, models: sea.dataset.models, fixed: window.FIXED, lost: flat});} catch (e) {console.info('The reef photos stand still here.', e.message);}
if (R) root.classList.add('has-water'); else flat();
try {JSON.parse(sea.dataset.lines).forEach((t, i) => {if (t) SCENES[7847].words[i].t = t;});} catch {}
const flight = $('.flight'), stops = $$('.stop'), ORDER = stops.map(s => s.dataset.photo), spots = $$('.window,.profile'); let tops = [];
const measure = () => {tops = stops.map(s => s.getBoundingClientRect().top + scrollY - sea.offsetTop);}; measure(); addEventListener('resize', measure);
const here = () => {if (route !== 'home') return spots[0].dataset.photo; let i = 0; while (i < tops.length - 1 && scrollY >= tops[i + 1]) i++; return ORDER[i];};

if ($('.compare')) addEventListener('dffl:story', () => R?.run(!facts()));

/* The numbers on the last stop come from the live dive log when this page is on the same site. */
async function count() {
  const link = $('.stop.last .go'); if (!link || new URL(link.href).origin !== location.origin) return;
  const r = await fetch(new URL('dives.json', link.href), {credentials: 'omit'}).catch(() => null), list = r?.ok ? await r.json().catch(() => null) : null; if (!Array.isArray(list) || list.length < 20) return;
  const put = (k, v) => {const e = $(`[data-log=${k}]`); if (e && Number.isFinite(v)) e.textContent = v;}, num = (k, f) => f(...list.map(d => d[k]).filter(Number.isFinite));
  put('ft', num('ft', max)); put('f', num('f', min)); put('hours', Math.round(list.reduce((n, d) => n + (+d.min || 0), 0) / 60));
  const w = SCENES[7876].words[0], t = `${list.filter(d => d.kind !== 'snorkel').length} DIVES`; if (w.t !== t && shown !== '7876') {w.t = t; R?.write(t);}
}
if (R) document.fonts.load("900 60px 'Barlow Condensed'").then(async () => {
  Object.values(SCENES).forEach(s => s.words?.forEach(w => {R.write(w.t); w.show = 0;})); const first = here(); await R.load(first); R.view.a = first; sea.classList.add('is-ready'); if (still()) R.fx.gain = 1; else gsap.from(R.fx, {gain: 0, duration: 1});
  if (route === 'home') enter(first);
  if (route === 'home') {await R.load(ORDER[1]).catch(() => {}); if (scrollY < 40) await new Promise(go => ['scroll', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, go, {once: true, passive: true}))); for (const n of ORDER) await R.load(n).catch(() => {});}
}).catch(flat);
if (route === 'home') (window.requestIdleCallback || setTimeout)(count);
// Letters come up like something let go underwater.
let shown = '';
function enter(n) {
  if (!R || shown === n) return; if (shown) leave(shown); shown = n; const s = SCENES[n]; if (!s?.words) return;
  s.words.forEach((w, i) => {const L = R.letters(w.t); gsap.killTweensOf(L); gsap.killTweensOf(w); w.show = 1; if (still()) {L.forEach(l => Object.assign(l, {y: 0, r: 0, a: 1})); return;}
    gsap.fromTo(L, {y: s.air ? .9 : -1.5, r: () => gsap.utils.random(-.6, .6), a: 0}, {y: 0, r: 0, duration: 1.5, ease: 'elastic.out(1,.55)', stagger: .055, delay: i * .28}); gsap.to(L, {a: 1, duration: .3, stagger: .055, delay: i * .28});}); R.wake();
}
const leave = n => SCENES[n]?.words?.forEach(w => {gsap.killTweensOf(w); gsap.to(w, {show: 0, duration: still() ? 0 : .35});});

/* ---- Which photo, and how far into it ---- */
let p = scrollY, swap = null, covered = false; const PINS = {photo: ''}, near = {dark: 0}, end = flight?.nextElementSibling;
function water(dt) {
  if (!R || swap) return; const v = R.view;
  if (route === 'home') {
    const target = scrollY; p += (target - p) * (still() ? 1 : min(1, dt * 7)); if (abs(target - p) > innerHeight * 4) p = target;
    const y = p, h = innerHeight; let i = 0; while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const L = ((tops[i + 1] ?? tops[i] + h * 9) - tops[i]) / h, x = (y - tops[i]) / h, start = max(.45, L - 1.18), t = i < tops.length - 1 ? clamp((x - start) / (L - start)) : 0;
    const b = ORDER[i + 1]; if (b && !R.loaded(b)) R.load(b).then(R.wake); if (!R.loaded(ORDER[i])) {R.load(ORDER[i]).then(R.wake); return;}
    Object.assign(v, {a: ORDER[i], b: t > 0 ? b : null, t, kind: SCENES[ORDER[i]].air ? 'dip' : 'fly', push: clamp(x / start) * .26, trip: y / h * 1.4}); const now = t > .72 && b ? b : t > .2 ? '' : ORDER[i];
    if (now) enter(now); else if (shown) {leave(shown); shown = '';}
    near.dark = +(ORDER[i] === '7869' ? 1 - ease(clamp((t - .1) / .5)) : b === '7869' ? ease(clamp((t - .15) / .5)) : 0); covered = end.getBoundingClientRect().top < -60;
  } else {
    let best = null, area = 0; for (const w of spots) {const r = w.getBoundingClientRect(), a = min(innerHeight, r.bottom) - max(0, r.top); if (a > area) {area = a; best = w;}}
    covered = !best; if (!best) return;
    const n = best.classList.contains('profile') && PINS.photo || best.dataset.photo, r = best.getBoundingClientRect(); if (!R.loaded(n)) {R.load(n).then(R.wake); return;}
    if (v.a !== n) Object.assign(v, {a: n, b: null, t: 0, kind: 'fly'}); if (best.dataset.school && !best.done) {best.done = 1; R.school(+best.dataset.school, 1); setTimeout(() => find('school'), 2500);}
    v.push = clamp(-r.top / r.height, -.25, 1) * .42; v.trip = scrollY / innerHeight; near.dark = +(n === '7869'); if (n === best.dataset.photo && !best.matches('.profile')) enter(n); else {if (shown) leave(shown); shown = '';}
  }
}
const lamp = {r: .17, i: 1.35, x: .54, y: .44, two: 0}, lamp2 = {r: 1, i: 1}, lab = {a: 1, b: 6, two: false, murk: 0}; let quiet = 0;
if (R) R.onframe((dt, time) => {
  water(dt); sea.classList.toggle('is-covered', covered); if (covered && !swap && !still()) {dffl.lure = null; R.run(false); return;}
  R.fx.dark['7869'] = near.dark; const f = R.fx.beam, roam = !R.look.on || !fine; const tx = lamp.two ? .52 : roam && !lamp.held ? .52 + .19 * sin(time * .55) : R.look.px, ty = lamp.two ? .46 : roam && !lamp.held ? (small && route === 'lights' ? .25 + .07 * sin(time * .83) : .42 + .13 * sin(time * .83)) : R.look.py;
  lamp.x += (tx - lamp.x) * min(1, dt * 6); lamp.y += (ty - lamp.y) * min(1, dt * 6);
  const duo = route === 'lights' && lab.two; R.fx.split = duo ? 1 : 0; Object.assign(f, {x: duo ? lamp.x * .5 : lamp.x, y: lamp.y, r: lamp.r, i: lamp.i}); Object.assign(R.fx.beam2, {x: .5 + lamp.x * .5, y: lamp.y, r: lamp2.r, i: lamp2.i}); if (route === 'lights' && !gsap.isTweening(R.fx)) R.fx.murk = lab.murk;
  // Steve goes after the light.
  dffl.lure = route === 'lights' && scrollY < innerHeight * .5 ? {x: (duo && lamp.x < .5 ? .5 + lamp.x * .5 : f.x) * innerWidth, y: sea.offsetTop + f.y * sea.offsetHeight, r: max(.12, duo && lamp.x < .5 ? lamp2.r : f.r) * sea.offsetHeight} : null;
});
addEventListener('scroll', () => {if (facts()) return; R?.run(true); R?.wake();}, {passive: true});
const point = e => {if (!R) return; const x = e.clientX / innerWidth, y = (e.clientY - sea.offsetTop) / sea.offsetHeight, k = R.look; k.px = x; k.py = y; k.on = true; lamp.held = true; if (e.pointerType === 'mouse' && !still()) {k.tx = (x - .5) * 2; k.ty = -(y - .5) * 2;} clearTimeout(quiet); if (e.pointerType !== 'mouse') quiet = setTimeout(() => {k.on = false; lamp.held = false;}, 1600);};
addEventListener('pointermove', point, {passive: true}); addEventListener('pointerdown', point, {passive: true}); document.addEventListener('pointerleave', () => {if (R) {R.look.on = false; R.look.tx = R.look.ty = 0;}});
// Tap a whale and it does something.
if (R && route === 'home') {const over = e => covered || facts() || e.target.closest?.('a,button,input,.say,.fresh,.steve,.tide-header') ? null : R.whaleAt(e.clientX / innerWidth, (e.clientY - sea.offsetTop) / sea.offsetHeight); addEventListener('click', e => {const g = over(e); if (g) R.trick(g);}); if (fine) addEventListener('pointermove', e => flight.classList.toggle('on-whale', !!over(e)), {passive: true});}
if (!fine && R) {let g0 = null; addEventListener('deviceorientation', e => {if (!R || e.gamma == null || still()) return; g0 ??= [e.gamma, e.beta]; R.look.tx = clamp((e.gamma - g0[0]) / 22, -1, 1); R.look.ty = clamp((e.beta - g0[1]) / 26, -1, 1);});
  gsap.to(R.look, {tx: .5, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: still()});}

/* ---- Cards spring in as you arrive ---- */
let ctx = null;
function motion() {
  ctx?.revert(); ctx = null; if (still() || facts()) return;
  ctx = gsap.context(() => $$('.stop .say, .window .say').forEach(c => {
    const kids = [...c.children].filter(k => !k.hidden), at = c.closest('.stop,.window'), head = at.matches('.first,.lab');
    gsap.from(kids, {y: 46, autoAlpha: 0, rotation: () => gsap.utils.random(-2, 2), duration: .95, ease: 'back.out(1.9)', stagger: .07, clearProps: 'transform,opacity,visibility', scrollTrigger: {trigger: at, start: head ? 'top bottom' : 'top 22%', toggleActions: 'play none none reset'}});
    if ($('.bits', c)) gsap.from($$('.bits li', c), {scale: 0, duration: .8, ease: 'elastic.out(1,.5)', stagger: .09, delay: .35, scrollTrigger: {trigger: at, start: 'top 22%', toggleActions: 'play none none reset'}});
  }));
  // Keyboard readers can reach a card before it has arrived. Then it is simply there.
  $$('.stop .say').forEach(c => c.addEventListener('focusin', () => gsap.set(c.children, {clearProps: 'all'})));
}
motion();
// Buttons lean toward the pointer and spring back.
if (fine) $$('.go').forEach(b => {const x = gsap.quickTo(b, 'x', {duration: .35, ease: 'power3'}), y = gsap.quickTo(b, 'y', {duration: .35, ease: 'power3'}); b.addEventListener('pointermove', e => {if (still()) return; const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .22); y((e.clientY - r.top - r.height / 2) * .3);}); b.addEventListener('pointerleave', () => gsap.to(b, {x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)'}));});

/* ---- Front page ---- */
if (route === 'home') {
  $('#under').addEventListener('click', () => scrollTo({top: tops[1] + 4, behavior: still() ? 'instant' : 'smooth'}));
  if (memory.back) {
    const next = memory.suggest().three[0]?.querySelector('a[href]'), last = memory.data.last; $('#hello .big').textContent = noLonely(`Welcome back.${last ? ` Last time you read “${last.replace(/[.?]$/, '')}.”` : ''} We saved you something new.`);
    if (next) {$('#under').before(el('a', {className: 'go', href: next.href, text: next.textContent.replace(/\.$/, '')})); $('#under').classList.add('quiet'); $('#hello .go.quiet[href="#articles"]')?.remove();}
  }
  const factsB = $('#facts'), showFacts = () => {const on = facts(); factsB.setAttribute('aria-pressed', on); swapText(factsB); R?.run(!on); measure(); p = scrollY; motion(); ScrollTrigger.refresh();};
  factsB.addEventListener('click', () => {root.classList.toggle('facts'); try {localStorage.setItem('dffl-facts', facts() ? 'yes' : 'no');} catch {} showFacts();}); if (facts()) showFacts();

  /* The remote: both lights on, both lights off. */
  const remote = $('#remote'); remote?.addEventListener('click', () => {const on = remote.getAttribute('aria-pressed') !== 'true'; remote.setAttribute('aria-pressed', on); swapText(remote); remote.closest('.stop').classList.toggle('is-lit', on); lamp.two = on; gsap.killTweensOf(lamp, 'r,i'); if (still()) Object.assign(lamp, on ? {r: 1.5, i: 1.3} : {r: .17, i: 1.35}); else on ? gsap.timeline().set(lamp, {r: 1.5}).fromTo(lamp, {i: 0}, {i: 2.6, duration: .12}).to(lamp, {i: .5, duration: .08}).to(lamp, {i: 1.3, duration: .7, ease: 'elastic.out(1,.4)'}) : gsap.to(lamp, {r: .17, i: 1.35, duration: .5, ease: 'back.out(2)'}); like('dark', 2); like('gear', 1); save(); R?.wake();});

  /* The reef fades as you arrive. Hold the button and it comes back. */
  const hold = $('#hold'), stop = $('#reef-stop'), fxB = {v: 0}; let life, saved = false; if (R) R.fx.bleachOn = '7891';
  const setB = () => {stop.style.setProperty('--pale', fxB.v); if (R) {R.fx.bleach = fxB.v; R.wake();}}, sink = (on, d) => {if (!R) return; const L = R.letters('ALIVE'); gsap.killTweensOf(L, 'y,r'); gsap.to(L, on ? {y: () => gsap.utils.random(-.42, -.18), r: () => gsap.utils.random(-.5, .5), duration: d, ease: 'bounce.out', stagger: .06} : {y: 0, r: 0, duration: 1.4, ease: 'elastic.out(1.1,.45)', stagger: .05});};
  new IntersectionObserver(([e]) => {if (saved || facts()) return; gsap.killTweensOf(fxB); if (e.isIntersecting) {gsap.to(fxB, {v: 1, duration: still() ? 0 : 3.4, delay: still() ? 0 : 1.6, ease: 'power1.inOut', onUpdate: setB, onComplete: setB}); if (!still()) gsap.delayedCall(2.6, () => !saved && shown === '7891' && sink(true, 1.5));} else {fxB.v = 0; setB();}}, {threshold: .55}).observe($('.hold', stop));
  const press = () => {if (saved) return; gsap.killTweensOf(fxB); life?.kill(); life = gsap.to(hold, {'--p': 1, duration: still() ? .1 : 2.2, ease: 'none', onComplete() {saved = true; hold.textContent = hold.dataset.on; $('.after p', stop).hidden = false; R?.school(small ? 9 : 18, 1); sink(false); like('reef', 4); save(); find('hold');}}); gsap.to(fxB, {v: 0, duration: still() ? .1 : 2.2, onUpdate: setB, onComplete: setB});};
  const lift = () => {if (saved || !life) return; life.kill(); life = null; gsap.to(hold, {'--p': 0, duration: .5}); gsap.killTweensOf(fxB); gsap.to(fxB, {v: 1, duration: 1.4, onUpdate: setB});};
  hold.addEventListener('pointerdown', press); addEventListener('pointerup', lift); addEventListener('pointercancel', lift); hold.addEventListener('keydown', e => {if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {e.preventDefault(); press();}}); hold.addEventListener('keyup', lift); hold.addEventListener('blur', lift); hold.addEventListener('contextmenu', e => e.preventDefault());
}

/* ---- The light simulator ---- */
if (route === 'lights') {
const LIGHTS = [['Two Hydra 10,000s', 20000, 120, 'See maker', 'Josh’s rig', 'https://krakensports.ca/product/hydra-10000-wrgbu/', '120° flood'], ['Dive Rite CX3+', 1900, 8, '3 hours', '$179', 'https://diverite.com/products/lights/cx3-handheld-light/', '8° spot'], ['Dive Rite BX2', 1000, 6, 'About 1 hour', '$119', 'https://diverite.com/products/lights/bx2-handheld-light/', '6° spot'], ['OrcaTorch DC710', 1700, 6, '1 hour 40 min', '$129.95', 'https://orcatorch.com/product/dc710.html', '6° spot'], ['OrcaTorch D920', 2400, 9, '4 hours 25 min', '$399.95', 'https://www.orcatorch.com/product/D920.html', '9° spot'], ['Tovatec T3500S', 3500, 13, '1 hour 15 min', '$274.95', 'https://tovatec.com/products/tovatec-3500-lumen-spot-light', '13° spot'], ['Bigblue VTL4200P', 4200, 120, '1.5 hours', '$549.99', 'https://bigbluedivelights.com/products/4200-lumen-dual-beam-light-wide-narrow/', '120° flood'], ['Kraken Hydra 6000 V2', 6000, 100, '1 hour', '$499', 'https://krakensports.ca/product/hydra-6000-v2/', '100° flood']];
const lampsBox = $('#lamps'), read = $('#readout'), tried = new Set(), pickB = $('#sel-b'), pickA = $('#sel-a'), MURK = [['Clear', 0], ['Hazy', .45], ['Murky', 1]];
LIGHTS.forEach((l, i) => {const b = el('button', {type: 'button', text: l[0]}); b.addEventListener('click', () => {lab.a = i; light(true);}); lampsBox.append(b); [pickA, pickB].forEach(s => s.append(el('option', {value: i, text: l[0]})));});
MURK.forEach(([t, v]) => {const b = el('button', {type: 'button', text: t}); b.addEventListener('click', () => {lab.murk = v; light(true);}); $('#water').append(b);});
pickA.addEventListener('change', () => {lab.a = +pickA.value; light(true);}); pickB.addEventListener('change', () => {lab.b = +pickB.value; light(true);});
$('#two').addEventListener('click', () => {lab.two = !lab.two; if (lab.two && lab.b === lab.a) lab.b = lab.a === 6 ? 1 : 6; light(true);});
const beamOf = i => {const [, lm, deg] = LIGHTS[i], half = deg / 2 * PI / 180, cd = lm / (2 * PI * (1 - Math.cos(half))); return {r: clamp(tan(half) * 1.75, .06, 1.6), i: min(1.6, .15 * Math.pow(cd, .22)) * (deg > 60 ? 1.25 : 1)};};
const goodFor = l => l[2] > 60 ? 'Video and photos' : 'Murky water, wrecks, under ledges', maker = l => el('a', {href: l[5], text: 'See it at the maker', target: '_blank', rel: 'noopener'});
function light(by) {
  const A = LIGHTS[lab.a], B = LIGHTS[lab.b], spring = {duration: .9, ease: 'elastic.out(1,.6)'}; lamp.two = 0; gsap.killTweensOf(lamp, 'r,i'); gsap.killTweensOf(lamp2); move(lamp, beamOf(lab.a), spring); move(lamp2, beamOf(lab.b), spring);
  if (R) {move(R.fx, {murk: lab.murk}, {duration: 1.1, ease: 'power2.out', onUpdate: R.wake}); R.wake();}
  [...lampsBox.children].forEach((b, k) => b.setAttribute('aria-pressed', k === lab.a)); [...$('#water').children].forEach((b, k) => b.setAttribute('aria-pressed', MURK[k][1] === lab.murk)); $('#two').setAttribute('aria-pressed', lab.two); swapText($('#two')); pickA.value = lab.a; pickB.value = lab.b;
  lampsBox.hidden = lab.two; $('#versus').hidden = $('#halves').hidden = !lab.two; $$('#halves b').forEach((b, k) => b.textContent = [A, B][k][0]); const say = $('#lab-say'); say.dataset.one ??= say.textContent; say.textContent = noLonely(lab.two ? say.dataset.two : say.dataset.one);
  const L = lab.two ? [A, B] : [A], line = (t, f) => el('tr', {}, el('th', {scope: 'row', text: t}), ...L.map(l => {const v = f(l); return el('td', {}, v);}));
  const t = el('table', {}); if (lab.two) t.append(el('tr', {}, el('td'), ...L.map(l => el('th', {scope: 'col', text: l[0]})))); t.append(line('Lumens', l => l[1].toLocaleString('en-US')), line('Beam', l => l[6]), line('Lasts', l => l[3]), line('Price', l => l[4]), line('Good for', l => goodFor(l)), line('Buy', maker)); t.className = lab.two ? 'duo' : ''; read.replaceChildren(t);
  if (!still() && by) gsap.from($$('td', t), {y: 14, autoAlpha: 0, duration: .5, ease: 'back.out(2)', stagger: .03});
  if (by) {tried.add(lab.a + '-' + lab.two + lab.murk); like('dark', 2); like('gear', 1); save(); if (tried.size === 3) find('lights');}
}
light();
// The guide can work the simulator: "go narrow" shows you why.
$$('.dffl-prose p').forEach(e => {
  const t = e.textContent.trim(), set = /^Go narrow/.test(t) ? {a: 2, b: 6, two: true, murk: 1} : /^Go wide/.test(t) ? {a: 1, b: 7, two: true, murk: 0} : null; if (!set) return;
  const b = el('button', {type: 'button', className: 'go show', text: set.murk ? 'See it in murky water' : 'See it in clear water'}); b.addEventListener('click', () => {Object.assign(lab, set); light(true); $('.lab').scrollIntoView({behavior: still() ? 'auto' : 'smooth'});}); e.after(b);
});
}

if (route === 'roatan') {
/* ---- The puppy pile: throw them ---- */
const pile = $('#pile'), cards = $$('button', pile);
let laid = false, top = 5; cards.forEach((c, i) => c.style.zIndex = i === 4 ? 1 : 2);
function lay() {
  if (facts()) return; const W = pile.clientWidth, H = pile.clientHeight, w = cards[0].offsetWidth || 250, n = innerWidth < 700 ? 2 : 3;
  cards.forEach((c, i) => {const x = (W - w) * (n === 2 ? [.06, .92, .08, .94, .5][i] : [.06, .92, .28, .72, .5][i]), y = 60 + (H - w * 1.2 - 60) * (n === 2 ? [0, .05, .46, .5, .97][i] : [.1, .16, .92, .95, 0][i]), r = [-8, 5, 9, 6, -7, -3][i];
    if (still() || laid) gsap.set(c, {x, y, rotation: r}); else gsap.fromTo(c, {x: W / 2 - w / 2, y: -w * 1.6, rotation: gsap.utils.random(-50, 50)}, {x, y, rotation: r, duration: 1.3, ease: 'bounce.out', delay: i * .11});}); laid = true;
}
new IntersectionObserver(([e], o) => {if (e.isIntersecting) {o.disconnect(); lay();}}, {threshold: .3}).observe(pile); addEventListener('resize', () => laid && lay());
// Tap one and it comes up close. Tap again and it goes back. Or throw it.
let near1 = null; function putBack() {const c = near1; near1 = null; if (!c) return; c.classList.remove('up'); gsap.killTweensOf(c); move(c, c.spot, {duration: .7, ease: 'back.out(1.5)'});}
function lift1(c) {if (near1 === c) return putBack(); putBack(); if (facts()) return; near1 = c; c.spot = {x: gsap.getProperty(c, 'x'), y: gsap.getProperty(c, 'y'), rotation: gsap.getProperty(c, 'rotation'), scale: 1}; const W = pile.clientWidth, H = pile.clientHeight, k = min((W - 24) / c.offsetWidth, (H - 24) / c.offsetHeight, 2.1); gsap.set(c, {zIndex: ++Draggable.zIndex}); c.classList.add('up'); gsap.killTweensOf(c); move(c, {x: (W - c.offsetWidth) / 2, y: (H - c.offsetHeight) / 2, rotation: 0, scale: k}, {duration: .8, ease: 'back.out(1.4)'}); like('dogs', 2); save();}
cards.forEach(c => {c.addEventListener('keydown', e => {if (e.key === 'Escape') putBack();}); let vx = 0, vy = 0, lx = 0, ly = 0, t = 0; Draggable.create(c, {type: 'x,y', zIndexBoost: true, onClick() {lift1(c);}, onPress() {if (near1 === c) return; gsap.killTweensOf(c); move(c, {scale: 1.09, rotation: '+=4'}, {duration: .3, ease: 'back.out(3)'}); lx = this.x; ly = this.y; t = Date.now(); vx = vy = 0;}, onDrag() {if (near1 === c) {near1 = null; c.classList.remove('up');} const n = Date.now(), d = max(8, n - t); vx = (this.x - lx) / d; vy = (this.y - ly) / d; lx = this.x; ly = this.y; t = n;},
  onRelease() {if (near1 === c) return; if (!this.isDragging && !vx && !vy) {move(c, {scale: 1}, {duration: .3}); return;} const W = pile.clientWidth - c.offsetWidth, H = pile.clientHeight - c.offsetHeight; move(c, {scale: 1, x: clamp(this.x + vx * 260, 0, W), y: clamp(this.y + vy * 260, 0, H), rotation: gsap.utils.random(-11, 11)}, {duration: 1, ease: 'elastic.out(1,.6)'}); like('dogs', 2); save();}});});

/* ---- The dive line ---- */
const SHOTS = [[1, 0, '7847', 'Backwards is the right way'], [12, 64, '7851', 'Josh, on the way in'], [21, 58, '7862', 'Amy in the canyon'], [27, 58, '7869', 'Lionfish'], [30, 58, '7870', 'Heart-shaped sponge'], [34, 40, '7876', 'Straight up'], [40, 40, '7880', 'Busy corner'], [50, 18, '7885', 'Gliding'], [55, 18, '7891', 'Tang traffic'], [64, 0, '7895', 'Back to the boat']], PROF = [[0, 0], [3.9, 35], [10.4, 64], [21, 58], [30, 58], [34, 40], [40, 40], [50, 18], [61, 15], [65, 0]];
const chart = $('#chart'), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), line = document.createElementNS(NS, 'path'), wet = document.createElementNS(NS, 'path'); svg.setAttribute('aria-hidden', 'true'); svg.append(wet, line); const dot = el('div', {className: 'dot'}), tag = el('div', {className: 'tag'}); chart.append(svg, dot, tag);
const at = m => {let i = 1; while (i < PROF.length - 1 && PROF[i][0] < m) i++; const [a, x] = PROF[i - 1], [b, y] = PROF[i], t = clamp((m - a) / (b - a)); return x + (y - x) * ease(t);};
const pins = SHOTS.map((s, i) => {const b = el('button', {type: 'button', className: 'pin'}, el('img', {src: `${base}${s[2]}b.webp`, alt: '', loading: 'lazy'})); b.setAttribute('aria-label', `Minute ${s[0]}, ${s[1]} feet: ${s[3]}`); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => {gsap.to(now, {m: s[0], duration: still() ? 0 : .7, ease: 'power2.inOut', onUpdate: mark}); shoot(i);}); chart.append(b); return b;});
const now = {m: 21}; let shot = -1;
function plot() {const W = chart.clientWidth, H = chart.clientHeight; if (!W) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); let d = ''; for (let m = 0; m <= 65; m += .5) d += `${m ? 'L' : 'M'}${(m / 65 * W).toFixed(1)} ${(H * .1 + at(m) / 70 * H * .8).toFixed(1)}`; line.setAttribute('d', d); line.setAttribute('style', 'fill:none;stroke:#fff0c2;stroke-width:4;stroke-linejoin:round'); wet.setAttribute('d', d + 'Z'); wet.setAttribute('style', 'fill:rgb(130 217 164/.12)');
  const up = innerWidth < 700 ? 40 : 62; pins.forEach((b, i) => {const [m, f] = SHOTS[i], y = H * .1 + f / 70 * H * .8, s = i % 2 ? -1 : 1; b.style.left = clamp(m / 65, .05, .95) * W + 'px'; b.style.top = (f ? y + s * up : y - up * .55) + 'px';}); mark();}
function mark() {const W = chart.clientWidth, H = chart.clientHeight, x = now.m / 65 * W, f = at(now.m), y = H * .1 + f / 70 * H * .8; dot.style.transform = `translate(${x}px,${y}px)`; tag.textContent = `${Math.round(f)} ft, minute ${Math.round(now.m)}`; tag.style.transform = `translate(${clamp(x - 70, 0, max(0, W - 170))}px,${y + 24}px)`;}
async function shoot(i) {
  if (i === shot) return; shot = i; pins.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (!still()) gsap.fromTo(pins[i], {scale: 1.3}, {scale: 1, duration: .8, ease: 'elastic.out(1,.4)'}); like('trips', 1); save(); const n = SHOTS[i][2]; if (!R || swap) {PINS.photo = n; return;}
  const v = R.view, a = v.a; if (a === n) {PINS.photo = n; return;} swap = {}; await R.load(n); Object.assign(v, {b: n, t: 0, kind: SCENES[a].air && !SCENES[n].air ? 'dip' : 'fly'}); if (shown) {leave(shown); shown = '';} near.dark = 0; R.run(true); await gsap.to(v, {t: 1, duration: still() ? 0 : 1.1, ease: 'power2.inOut'}); PINS.photo = n; Object.assign(v, {a: n, b: null, t: 0, push: 0}); swap = null; if (shot !== i) {const k = shot; shot = -1; shoot(k);} if (++shots === 4) find('canyon');
}
let shots = 0, drag = false; const slide = e => {const r = chart.getBoundingClientRect(); now.m = clamp((e.clientX - r.left) / r.width) * 65; mark(); let b = 0; SHOTS.forEach((s, i) => {if (abs(s[0] - now.m) < abs(SHOTS[b][0] - now.m)) b = i;}); if (abs(SHOTS[b][0] - now.m) < 3.2) shoot(b);};
chart.addEventListener('pointerdown', e => {if (e.target.closest('.pin')) return; drag = true; chart.setPointerCapture(e.pointerId); slide(e);}); chart.addEventListener('pointermove', e => drag && slide(e)); ['pointerup', 'pointercancel'].forEach(t => chart.addEventListener(t, () => drag = false)); new ResizeObserver(plot).observe(chart);

}

/* ---- Pause, resize, late pictures ---- */
if (calmMQ.matches || root.dataset.paused === 'true') R?.pause(true);
addEventListener('dffl:motion', () => {R?.pause(still()); motion(); ScrollTrigger.refresh();});
addEventListener('load', () => {measure(); ScrollTrigger.refresh();}); new ResizeObserver(measure).observe(document.body);
window.DFFL = {get R() {return R;}, lamp, lab, near, get state() {return {route, shown, swap, covered};}};
})();
