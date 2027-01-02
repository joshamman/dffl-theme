/* What this browser remembers: posts you read, what you like, and the animals you found. Nothing is sent anywhere. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, shared = window.dffl = window.dffl || {};
  const still = () => root.dataset.motion !== 'full' || root.dataset.paused === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const KEY = 'dffl-log', fresh = () => ({visits: 0, seen: {}, like: {}, found: {}, last: ''});
  const kept = () => { try { return {...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch { return fresh(); } };
  let log = kept();
  // Chrome can build this page before anybody opens it (site-menu.js). Nothing counts as read, and no clock starts, until it is on the screen.
  const opened = f => document.prerendering ? document.addEventListener('prerenderingchange', f, {once: true}) : f();
  opened(() => Object.assign(log, kept())); // The page before this one may have added to it since.
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch {} };
  const like = (tag, n = 1) => { log.like[tag] = Math.min(60, (log.like[tag] || 0) + n); };
  const back = log.visits > 0 && Object.keys(log.seen).length > 0;
  // A new visit starts when the tab does, not on every page.
  opened(() => { try { if (!sessionStorage.getItem('dffl-here')) { sessionStorage.setItem('dffl-here', '1'); log.visits++; save(); } } catch { log.visits++; } });

  const note = text => {
    let n = $('.steve-note');
    if (!n) { n = el('p', {className: 'steve-note'}); n.setAttribute('role', 'status'); document.body.append(n); }
    n.textContent = text; n.classList.add('show'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('show'), 4600);
  };

  /* The reef at the bottom fills up: real animals, cut from the photos, one for each thing you do. */
  const ANIMALS = {
    roatan: ['tang2', 150, 'a blue tang', 'Read the Roatán story'], lights: ['lion', 210, 'a lionfish', 'Try three lights'],
    canyon: ['diver', 330, 'a diver', 'Swim the canyon'], hold: ['sponge', 300, 'a heart-shaped sponge', 'Bring the reef back'],
    gear: ['tang', 130, 'a shy tang', 'Look through the gear posts'], school: ['tang3', 120, 'a purple tang', 'Swim with the tangs'],
  };
  const reef = $('.reef'), list = $('#found-list');
  let where = {}; try { where = JSON.parse(list?.textContent || '{}'); } catch {}
  const all = Object.keys(ANIMALS).filter(k => where[k]);
  function tank() {
    if (!reef || !list) return;
    const got = all.filter(k => log.found[k]), size = Math.max(.5, Math.min(1.1, reef.clientWidth / 1300));
    $$('.found', reef).forEach(e => { if (!log.found[e.dataset.a]) e.remove(); });
    got.forEach((k, i) => {
      if ($(`.found[data-a="${k}"]`, reef)) return;
      const [file, w] = ANIMALS[k], box = el('span', {className: 'found' + (k === 'hold' ? ' is-rooted' : k === 'gear' ? ' goes-right' : '')}, el('img', {src: `${reef.dataset.found}c-${file}.webp`, alt: '', loading: 'lazy'}));
      box.dataset.a = k;
      box.style.cssText = `--w:${Math.round(w * size)}px;--y:${[12, 50, 30, 6, 40, 60][i % 6]}%;--d:${26 + i * 7}s;--at:${(.2 + i * .13).toFixed(2)};--bob:${(2.2 + i * .3).toFixed(1)}s;--i:${i}`;
      reef.append(box);
    });
    const next = all.find(k => !log.found[k]), how = $('#found-how');
    $('#found-title').textContent = !got.length ? 'Fill this reef' : next ? `Your reef: ${got.length} of ${all.length}` : 'Your reef is full';
    how.replaceChildren(...(next ? [el('a', {href: where[next], textContent: ANIMALS[next][3]}), ' and something new moves in. '] : ['You found everything. ']), 'This browser remembers it, and nobody else can see\u00a0it.');
    $('#forget').hidden = !got.length && !log.pokes && !Object.keys(log.seen).length;
  }
  const find = k => {
    if (log.found[k] || !ANIMALS[k]) return;
    log.found[k] = 1; save(); tank();
    note(`You found ${ANIMALS[k][2]}. It lives at the bottom of the page now.`);
    shared.steve?.play?.('loop');
  };
  $('#forget')?.addEventListener('click', () => { log = shared.log.data = fresh(); log.visits = 1; try { localStorage.removeItem(KEY); } catch {} tank(); picks(); marks(); pokes(); note('Done. This browser has forgotten your visit.'); });

  /* Pokes at Steve, on the page and on the cover. The privacy page shows the number. It never leaves this browser. */
  function pokes() { $$('[data-pokes]').forEach(e => { e.textContent = (log.pokes || 0).toLocaleString('en-US'); }); }
  const poke = () => { log.pokes = (log.pokes || 0) + 1; save(); pokes(); $('#forget') && ($('#forget').hidden = false); };
  document.addEventListener('click', e => { if (e.target.closest?.('.steve-play')) poke(); else if (e.target.closest?.('[data-poke]')) { poke(); shared.steve?.play?.(); } });
  addEventListener('dffl:tap', poke); pokes();

  /* Reading counts. So does time spent. */
  const article = $('[data-read]');
  if (article) {
    const tags = article.dataset.likes.split(' ').filter(Boolean), slug = article.dataset.read;
    opened(() => {
      log.seen[slug] = Date.now(); log.last = article.dataset.name; tags.forEach(t => like(t, 4)); save();
      setInterval(() => { if (!document.hidden) { tags.forEach(t => like(t, .25)); save(); } }, 5000);
      if (slug === 'roatan-fish-and-luna') setTimeout(() => find('roatan'), 6000);
    });
  }
  if (document.body.classList.contains('category-gear')) opened(() => setTimeout(() => find('gear'), 6000));

  /* Start here: unread first, closest to what you like. */
  const box = $('#picks'), stock = $$('.tide-feed .tide-card');
  const WHY = {gear: 'You keep looking at the gear', dark: 'You like the lights', trips: 'You like the trips', reef: 'You spent time on the reef', dogs: 'You stopped for the puppies', cold: 'You looked at the cold-water gear', wrecks: 'You like wrecks'};
  const first = box ? [...box.children] : [];
  function suggest() {
    const tagsOf = c => c.dataset.likes.split(' ').filter(Boolean);
    const score = c => tagsOf(c).reduce((n, t) => n + (log.like[t] || 0), 0) / (tagsOf(c).length || 1) - (log.seen[c.dataset.slug] ? 100 : 0) - stock.indexOf(c) * .1;
    const top = Object.entries(log.like).sort((a, b) => b[1] - a[1]).find(([t, n]) => n >= 3 && WHY[t]);
    const three = [...stock].sort((a, b) => score(b) - score(a)).slice(0, 3);
    return {three, why: top && three.some(c => tagsOf(c).includes(top[0]) && !log.seen[c.dataset.slug]) ? WHY[top[0]] + ', so these come first.' : 'You haven’t read these yet.'};
  }
  function picks() {
    if (!box || !stock.length) return;
    const known = Object.keys(log.seen).length || Object.values(log.like).some(n => n >= 3), why = $('#picks-why');
    if (!known) { box.replaceChildren(...first); why.textContent = 'Three good ones. This changes as you look\u00a0around.'; return; }
    const s = suggest();
    box.replaceChildren(...s.three.map(c => { const copy = c.cloneNode(true); copy.hidden = false; copy.removeAttribute('id'); copy.querySelector('.is-read')?.remove(); return copy; }));
    why.textContent = s.why;
  }
  function marks() {
    $$('.tide-card').forEach(c => {
      const meta = $('.tide-meta', c), old = $('.is-read', c);
      if (log.seen[c.dataset.slug] && !old) meta?.append(el('span', {className: 'is-read', textContent: 'You read this'}));
      else if (!log.seen[c.dataset.slug]) old?.remove();
    });
  }
  // After an article: the ones you haven't read come first.
  const more = $('.dffl-related .dffl-grid');
  if (more) [...more.children].filter(c => log.seen[c.dataset.slug]).forEach(c => more.append(c));
  shared.log = {data: log, save, like, find, back, suggest, still, note};
  picks(); marks(); tank(); if (document.prerendering) opened(() => { picks(); marks(); tank(); pokes(); });
})();
