/* Ask Steve. Shows our own paragraphs for a question, then lights them up in the article. */
(() => {
  'use strict';
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.paused === 'true';
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  /* ---- In the search box ---- */
  const search = document.getElementById('tide-search'), box = search?.querySelector('.ask');
  if (box) {
    const form = search.querySelector('.tide-form'), field = form.querySelector('input[type=search]'), out = box.querySelector('.ask-out'), say = box.dataset;
    field.placeholder = say.hint;
    let asking = 0;
    const ask = async question => {
      question = question.trim();
      if (question.length < 2) return;
      const mine = ++asking;
      field.value = question;
      search.classList.add('is-asked');
      out.setAttribute('aria-busy', 'true');
      out.replaceChildren(make('p', {className: 'ask-say', textContent: say.looking}));
      let answer = null;
      try {
        const reply = await fetch(say.ask, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({q: question.slice(0, 200)}), signal: AbortSignal.timeout?.(15000)});
        if (reply.ok) answer = await reply.json();
      } catch {}
      if (mine !== asking) return;
      const every = make('a', {className: 'text-link', href: form.action + (form.action.includes('?') ? '&' : '?') + new URLSearchParams({s: question}), textContent: say.search.replace('%s', () => question)});
      const parts = [];
      if (answer?.kind === 'ask') parts.push(box.querySelector('.ask-care').content.cloneNode(true));
      else if (answer?.found?.length) {
        parts.push(make('p', {className: 'ask-say', textContent: say.found}));
        let map = '';
        for (const item of answer.found) {
          const words = make('span', {className: 'ask-words'}, make('small', {textContent: item.title}));
          if (item.where) words.append(make('em', {textContent: item.where}));
          words.append(make('span', {textContent: item.text}));
          const hit = make('a', {className: 'ask-hit', href: item.url}, words);
          if (item.img) { const img = make('img', {src: item.img, alt: '', decoding: 'async'}); img.onerror = () => img.remove(); hit.prepend(img); }
          parts.push(hit);
          map ||= item.map || '';
        }
        // One link is enough: the best dive, on the map.
        if (map && answer.found[0].map) parts.push(make('p', {}, make('a', {className: 'text-link ask-map', href: map, textContent: say.map})));
      } else parts.push(make('p', {className: 'ask-say', textContent: answer ? say.none : say.lost}));
      out.replaceChildren(...parts, make('p', {}, every));
      out.removeAttribute('aria-busy');
    };
    form.addEventListener('submit', e => { e.preventDefault(); ask(field.value); });
    box.querySelectorAll('.ask-examples button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));

    /* Tap Steve: he does his trick, and a button to ask him pops up where he was. It never opens by itself. */
    const pop = make('button', {type: 'button', className: 'steve-ask', hidden: true, textContent: say.tap});
    const swimmer = document.querySelector('.steve');
    let timer = 0, from = 0;
    const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (pop.matches(':hover,:focus')) later(); else pop.hidden = true; }, 7000); };
    const offer = (x, y, drop) => {
      pop.hidden = false;
      const w = pop.offsetWidth, h = pop.offsetHeight, wide = document.documentElement.clientWidth, low = y + drop + h < innerHeight - 8;
      pop.style.left = Math.max(8, Math.min(wide - w - 8, x - w / 2)) + 'px';
      pop.style.top = (low ? y + drop : y - drop - h) + 'px';
      from = scrollY;
      later();
    };
    if (swimmer) {
      swimmer.after(pop);
      const play = swimmer.querySelector('.steve-play');
      const beside = () => { const r = play.getBoundingClientRect(); offer(r.left + r.width / 2, r.top + r.height / 2, r.height / 2 + 14); };
      let trick = 0;
      play.addEventListener('click', () => {
        beside();
        clearInterval(trick);
        // Some tricks end somewhere else. Then the button moves once, to where he stopped.
        trick = setInterval(() => {
          const steve = window.dffl?.steve, at = steve?.where();
          if (!pop.hidden && at && (steve.state.trick || Math.hypot(steve.state.vx, steve.state.vy) > 60)) return;
          clearInterval(trick);
          const r = pop.getBoundingClientRect();
          if (!pop.hidden && at && !pop.matches(':hover,:focus') && Math.hypot(r.left + r.width / 2 - at[0], r.top - at[1]) > 170) beside();
        }, 250);
      });
      addEventListener('dffl:tap', e => offer(e.detail.x, e.detail.y, 64));
      addEventListener('dffl:steve', () => { pop.hidden = true; });
      addEventListener('scroll', () => { if (!pop.hidden && Math.abs(scrollY - from) > 90) pop.hidden = true; }, {passive: true});
      pop.addEventListener('click', () => { pop.hidden = true; search.showModal(); field.focus(); });
    }
    out.addEventListener('click', e => { if (e.target.closest('.ask-hit,.ask-map')) search.close(); });
  }

  /* ---- In the article ---- */
  const bare = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  let lit = null;
  const shine = () => {
    const wanted = location.hash.startsWith('#find=') ? location.hash.slice(6) : '';
    if (!wanted) return;
    let start;
    try { start = bare(decodeURIComponent(wanted)); } catch { return; }
    if (start.length < 3) return;
    const hit = [...document.querySelectorAll('.dffl-prose :is(p,li,tr,figcaption)')].find(e => bare(e.textContent).startsWith(start));
    if (!hit) return;
    lit?.classList.remove('ask-lit');
    lit = hit;
    hit.classList.add('ask-lit');
    hit.tabIndex = -1;
    hit.focus({preventScroll: true});
    hit.scrollIntoView({block: 'center', behavior: still() ? 'auto' : 'smooth'});
    // Steve swims over once the page has stopped moving, if there is room beside the text.
    let tries = 0, last = null;
    const call = () => {
      const r = hit.getBoundingClientRect(), steve = window.dffl?.steve;
      if (++tries > 16 || lit !== hit) return;
      if (r.top !== last || !steve?.where()) { last = r.top; setTimeout(call, 300); return; }
      const wide = document.querySelector('.steve canvas')?.getBoundingClientRect().width / 2.6 || 110;
      if (innerWidth - r.right > wide * 1.2) steve.visit(r.right + wide * .7, r.top + r.height / 2);
    };
    setTimeout(call, 300);
  };
  if (document.readyState === 'complete') shine(); else addEventListener('load', shine, {once: true});
  addEventListener('hashchange', shine);
})();
