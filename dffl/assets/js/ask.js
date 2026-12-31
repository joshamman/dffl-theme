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
        for (const item of answer.found) parts.push(make('a', {className: 'ask-hit', href: item.url}, make('small', {textContent: item.title}), make('span', {textContent: item.text})));
      } else parts.push(make('p', {className: 'ask-say', textContent: answer ? say.none : say.lost}));
      out.replaceChildren(...parts, make('p', {}, every));
      out.removeAttribute('aria-busy');
    };
    form.addEventListener('submit', e => { e.preventDefault(); ask(field.value); });
    box.querySelectorAll('.ask-examples button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
    out.addEventListener('click', e => { if (e.target.closest('.ask-hit')) search.close(); });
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
