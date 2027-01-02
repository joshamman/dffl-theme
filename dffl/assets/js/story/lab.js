/* The top of the lights guide, in the Gear comparison template: pick a light and see it on the reef, or put two next to each other.
 * Every beam is a finished picture (theme-work/compare/beams.mjs draws them). Nothing is worked out while the page scrolls. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), lab = $('.lab'), box = $('#lamps'), read = $('#readout'), water = $('#water'); if (!lab || !box) return;
  const base = window.dfflLab.base, log = window.dffl?.log, half = [$('#sel-a'), $('#sel-b')], now = {a: 1, b: 6, two: false, murk: false}, tried = new Set();
  const LIGHTS = [
    ['Two Hydra 10,000s', '20,000', '120° flood', 'See maker', 'Josh’s rig', 'https://krakensports.ca/product/hydra-10000-wrgbu/', true],
    ['Dive Rite CX3+', '1,900', '8° spot', '3 hours', '$179', 'https://diverite.com/products/lights/cx3-handheld-light/'],
    ['Dive Rite BX2', '1,000', '6° spot', 'About 1 hour', '$119', 'https://diverite.com/products/lights/bx2-handheld-light/'],
    ['OrcaTorch DC710', '1,700', '6° spot', '1 hour 40 min', '$129.95', 'https://orcatorch.com/product/dc710.html'],
    ['OrcaTorch D920', '2,400', '9° spot', '4 hours 25 min', '$399.95', 'https://www.orcatorch.com/product/D920.html'],
    ['Tovatec T3500S', '3,500', '13° spot', '1 hour 15 min', '$274.95', 'https://tovatec.com/products/tovatec-3500-lumen-spot-light'],
    ['Bigblue VTL4200P', '4,200', '120° flood', '1.5 hours', '$549.99', 'https://bigbluedivelights.com/products/4200-lumen-dual-beam-light-wide-narrow/', true],
    ['Kraken Hydra 6000 V2', '6,000', '100° flood', '1 hour', '$499', 'https://krakensports.ca/product/hydra-6000-v2/', true]];
  const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const k in a) k === 'text' ? e.textContent = a[k] : e.setAttribute(k, a[k]); e.append(...kids); return e; };
  const pics = el('div', {class: 'lab-pics', 'aria-hidden': 'true'}), sides = [el('div'), el('div')]; pics.append(...sides); lab.prepend(pics);
  const file = i => `${base}${i}${now.murk ? 'm' : ''}.webp`;

  // The next picture is unpacked first, then fades in over the one before.
  async function put(side, i) {
    const src = file(i); if (side.dataset.now === src) return; side.dataset.now = src;
    const pic = new Image(); pic.alt = ''; pic.src = src; try { await pic.decode(); } catch {} if (side.dataset.now !== src) return;
    side.append(pic); pic.getBoundingClientRect(); pic.className = 'is-on'; setTimeout(() => { while (side.firstChild !== pic && side.contains(pic)) side.firstChild.remove(); }, 700);
  }
  function show(by) {
    const L = now.two ? [LIGHTS[now.a], LIGHTS[now.b]] : [LIGHTS[now.a]];
    lab.classList.toggle('is-two', now.two); put(sides[0], now.a); if (now.two) put(sides[1], now.b);
    [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === now.a)); [...water.children].forEach((b, k) => b.setAttribute('aria-pressed', !!k === now.murk));
    const two = $('#two'); two.dataset.off ??= two.textContent; two.setAttribute('aria-pressed', now.two); two.textContent = now.two ? two.dataset.on : two.dataset.off;
    half[0].value = now.a; half[1].value = now.b; box.hidden = now.two; $('#versus').hidden = $('#halves').hidden = !now.two; document.querySelectorAll('#halves b').forEach((b, k) => b.textContent = (L[k] || [''])[0]);
    const say = $('#lab-say'); say.textContent = now.two ? 'Same reef, two\u00a0lights.' : 'Pick one and see it on the\u00a0reef.';
    const row = (t, f) => el('tr', {}, el('th', {scope: 'row', text: t}), ...L.map(l => el('td', {}, f(l)))), t = el('table');
    if (now.two) { t.className = 'duo'; t.append(el('tr', {}, el('td'), ...L.map(l => el('th', {scope: 'col', text: l[0]})))); }
    t.append(row('Lumens', l => l[1]), row('Beam', l => l[2]), row('Lasts', l => l[3]), row('Price', l => l[4]), row('Good for', l => l[6] ? 'Video and photos' : 'Murky water, wrecks, under ledges'), row('Buy', l => el('a', {href: l[5], text: 'See it at the maker', target: '_blank', rel: 'noopener'})));
    read.replaceChildren(t);
    if (by && log) { tried.add(now.a + '-' + now.two + now.murk); log.like('dark', 2); log.like('gear', 1); log.save(); if (tried.size === 3) log.find('lights'); }
  }
  const set = o => { Object.assign(now, o); show(true); };
  LIGHTS.forEach((l, i) => { const b = el('button', {type: 'button', text: l[0]}); b.addEventListener('click', () => set({a: i})); box.append(b); half.forEach(s => s.append(el('option', {value: i, text: l[0]}))); });
  ['Clear', 'Murky'].forEach((t, k) => { const b = el('button', {type: 'button', text: t}); b.addEventListener('click', () => set({murk: !!k})); water.append(b); });
  half[0].addEventListener('change', () => set({a: +half[0].value})); half[1].addEventListener('change', () => set({b: +half[1].value}));
  $('#two').addEventListener('click', () => set({two: !now.two, b: now.b === now.a ? (now.a === 6 ? 1 : 6) : now.b}));
  // The guide can work it too: "go narrow" shows you why.
  document.querySelectorAll('.dffl-prose p').forEach(p => {
    const t = p.textContent.trim(), o = /^Go narrow/.test(t) ? {a: 2, b: 6, two: true, murk: true} : /^Go wide/.test(t) ? {a: 1, b: 7, two: true, murk: false} : null; if (!o) return;
    const b = el('button', {type: 'button', class: 'go show', text: o.murk ? 'See it in murky water' : 'See it in clear water'}); b.addEventListener('click', () => { set(o); lab.scrollIntoView(); }); p.after(b);
  });
  show();
  // The other clear pictures, one after the other, once the page is there. Then every press answers at once.
  const rest = async () => { if (navigator.connection?.saveData || !document.documentElement.classList.contains('story-live')) return; for (let i = 0; i < LIGHTS.length; i++) { const p = new Image(); p.src = file(i); await p.decode().catch(() => {}); } };
  if (document.readyState === 'complete') rest(); else addEventListener('load', rest);
})();
