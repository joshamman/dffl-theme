/* DFFL navigation and current-page filters. Real links and the search form remain native. */
(() => {
  const root = document.documentElement;
  const menu = document.querySelector('.tide-actions [data-menu]');
  const nav = document.getElementById('tide-nav');
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu?.addEventListener('click', () => {
    toggleMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a')?.focus();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav?.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', e => {
    if (menu && !menu.contains(e.target) && (!nav.contains(e.target) || e.target.closest('a'))) toggleMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (menu && !menu.contains(e.target) && !nav.contains(e.target)) toggleMenu(false);
  });
  const sticky = document.querySelector('.tide-header.is-sticky');
  if (sticky && 'ResizeObserver' in window) {
    new ResizeObserver(() => root.style.setProperty('--dffl-header-height', sticky.offsetHeight + 'px')).observe(sticky);
  }
  const skin = document.querySelector('.tide-actions [data-skin]');
  skin?.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  const still = () => root.dataset.motion !== 'full' || root.dataset.paused === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  skin?.addEventListener('click', () => {
    // Saved first: the page itself may change a moment later, during the transition.
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('dffl-skin', next); } catch {}
    const change = () => {
      root.dataset.theme = next;
      skin.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    };
    // Night falls from the button outward.
    if (document.startViewTransition && !still()) {
      const box = skin.getBoundingClientRect();
      root.style.setProperty('--from', (box.left + box.width / 2) + 'px ' + (box.top + box.height / 2) + 'px');
      root.classList.add('is-changing-light');
      document.startViewTransition(change).finished.finally(() => root.classList.remove('is-changing-light'));
    } else change();
  });
  // A page kept open in another tab, or brought back with the Back button, takes over the newest choice.
  const keepSkin = () => {
    let saved = null;
    try { saved = localStorage.getItem('dffl-skin'); } catch {}
    if (!skin || (saved !== 'dark' && saved !== 'light')) return;
    root.dataset.theme = saved;
    skin.setAttribute('aria-pressed', String(saved === 'dark'));
  };
  addEventListener('pageshow', event => { if (event.persisted) keepSkin(); });
  addEventListener('storage', event => { if (event.key === 'dffl-skin') keepSkin(); });
  // Every pause button stops and starts all motion on the page.
  const pauses = document.querySelectorAll('[data-pause]');
  function showPause() {
    const stopped = root.dataset.paused === 'true';
    pauses.forEach(button => {
      const text = stopped ? button.dataset.resume : button.dataset.pauseLabel;
      const label = button.querySelector('span');
      button.setAttribute('aria-pressed', String(stopped));
      button.title = text;
      if (label) label.textContent = text;
    });
  }
  showPause();
  pauses.forEach(button => button.addEventListener('click', () => {
    const stopped = root.dataset.paused !== 'true';
    root.dataset.paused = String(stopped);
    try { localStorage.setItem('dffl-still', stopped ? 'yes' : 'no'); } catch {}
    showPause();
    dispatchEvent(new Event('dffl:motion'));
  }));
  // Between pages, the picture on a card becomes the picture on its article, and back.
  const plain = href => String(href || '').split('#')[0];
  function marry(href) {
    const link = [...document.querySelectorAll('.tide-card a[href]')].find(a => plain(a.href) === plain(href));
    const picture = link?.closest('.tide-card').querySelector('.tide-thumb');
    if (!picture) return null;
    document.querySelectorAll('.dffl-story-art').forEach(art => { art.style.viewTransitionName = 'none'; });
    picture.style.viewTransitionName = 'story';
    return picture;
  }
  // The browser may cancel a transition, for example on a slow connection. That is fine.
  const calm = t => { t.ready?.catch(() => {}); t.finished?.catch(() => {}); };
  addEventListener('pageswap', e => {
    if (!e.viewTransition) return;
    calm(e.viewTransition);
    if (still()) e.viewTransition.skipTransition();
    else marry(e.activation?.entry?.url);
  });
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    calm(e.viewTransition);
    if (still()) { e.viewTransition.skipTransition(); return; }
    if (document.querySelector('.dffl-story-art')) return;
    const picture = marry(window.navigation?.activation?.from?.url);
    e.viewTransition.finished.finally(() => { if (picture) picture.style.viewTransitionName = ''; }).catch(() => {});
  });
  const search = document.getElementById('tide-search');
  document.querySelector('.tide-actions [data-search-open]')?.addEventListener('click', () => {
    search.showModal();
    search.querySelector('input[type=search]')?.focus();
  });
  search?.addEventListener('click', e => {
    const rect = search.getBoundingClientRect();
    if (e.target === search && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) search.close();
  });
  // Topics and search work together on the posts in view. Enter searches every article.
  const feed = document.getElementById('articles');
  const filters = feed?.querySelectorAll('.tide-filters [data-topic]');
  const finder = feed?.querySelector('.find'), field = finder?.querySelector('input');
  const simple = text => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let topic = '', dives = null;
  function getDives() {
    if (dives || !finder.dataset.dives) return;
    dives = [];
    const base = new URL(finder.dataset.dives, location.href);
    if (base.origin !== location.origin) return;
    fetch(new URL('dives.json', base), {credentials: 'omit'}).then(r => r.ok ? r.json() : []).then(list => {
      if (!Array.isArray(list)) return;
      dives = list.filter(d => d && /^[a-z0-9-]+$/i.test(String(d.id || '')) && typeof d.t === 'string').map(d => ({
        href: new URL('#dive/' + d.id, base).href, t: d.t, facts: d.ft ? d.ft + ' ft, ' + d.min + ' min' : '',
        words: simple([d.t, d.s, d.line, d.amy?.note, ...(d.media || []).map(m => m.t)].join(' ')),
      }));
      show();
    }).catch(() => {});
  }
  function show() {
    const words = simple(field?.value).split(/\s+/).filter(Boolean), hit = text => words.every(w => text.includes(w));
    let count = 0;
    feed.querySelectorAll('.tide-card').forEach(card => {
      card.words ??= simple(card.textContent + ' ' + card.dataset.likes + ' ' + card.dataset.topics + ' ' + card.className.replace(/-/g, ' '));
      card.hidden = words.length ? !hit(card.words) : !!topic && !card.dataset.topics.split(' ').includes(topic);
      if (!card.hidden) count++;
    });
    const rows = feed.querySelector('.dive-rows'), found = words.length ? (dives || []).filter(d => hit(d.words)).slice(0, 12) : [];
    rows?.replaceChildren(...found.map(d => {
      const row = document.createElement('li'), link = document.createElement('a');
      link.href = d.href;
      [['i', rows.dataset.from], ['b', d.t], ['em', d.facts]].forEach(([tag, text]) => link.appendChild(document.createElement(tag)).textContent = text);
      row.append(link);
      return row;
    }));
    filters.forEach(item => item.setAttribute('aria-pressed', String(!words.length && item.dataset.topic === topic)));
    const label = feed.querySelector('[data-count]'), said = feed.querySelector('.find-count');
    if (label && !words.length) label.textContent = label.dataset.count + ' · ' + count;
    const some = (n, one, many) => n ? n + ' ' + (n === 1 ? one : many) : '';
    if (said) said.textContent = !words.length ? '' : count + found.length ? 'Found ' + [some(count, 'post', 'posts'), some(found.length, 'dive', 'dives')].filter(Boolean).join(' and ') + '.' : said.dataset.none;
  }
  filters?.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.topic;
    if (field) field.value = '';
    show();
  }));
  field?.addEventListener('focus', getDives);
  field?.addEventListener('input', () => { getDives(); show(); });
  // The last line of an article spells DFFL in a new way. The letters come first, then the words open.
  const end = document.querySelector('.dffl-prose > .dffl-signoff');
  const last = end?.lastChild;
  if (last?.nodeType === 3) {
    const wanted = [...'DFFL'];
    const line = document.createElement('span');
    last.textContent.trim().split(/\s+/).forEach((word, n) => {
      if (n) line.append(' ');
      if (word[0]?.toUpperCase() !== wanted[0]) { line.append(word); return; }
      wanted.shift();
      const box = document.createElement('span'), letter = document.createElement('b'), rest = document.createElement('i');
      box.className = 'word';
      letter.textContent = word[0];
      rest.textContent = word.slice(1);
      rest.style.setProperty('--late', n * .16 + 's');
      box.append(letter, rest);
      line.append(box);
    });
    if (!wanted.length) {
      last.replaceWith(line);
      // Shut, the words need fewer lines. Keep the open height, so nothing below moves.
      const shut = () => { if (!end.classList.contains('is-shut')) end.style.minHeight = Math.ceil(end.getBoundingClientRect().height) + 'px'; end.classList.add('is-shut'); };
      addEventListener('resize', () => { end.style.minHeight = ''; });
      const quiet = () => still() || document.documentElement.dataset.motion !== 'full';
      const open = () => {
        if (quiet()) return;
        shut();
        setTimeout(() => { end.classList.remove('is-shut'); window.dffl?.steve?.play?.('loop'); }, 750);
      };
      if (!quiet()) {
        shut();
        new IntersectionObserver((list, eye) => list.forEach(e => { if (e.isIntersecting) { eye.disconnect(); setTimeout(open, 1); } }), { threshold: .9 }).observe(end);
      }
      end.addEventListener('click', open);
    }
  }
})();

// A click on an ad goes to the analytics the site already has, if it has any. Nothing else is counted.
document.addEventListener('click', event => {
  const ad = event.target.closest?.('.dffl-ad a[href]')?.closest('.dffl-ad'), send = window.gtag || window.__gtagTracker;
  if (ad && typeof send === 'function') send('event', 'ad_click', { ad_place: ad.dataset.ad, ad_name: ad.dataset.adName });
});
// If the water never came up, the still photos take over.
addEventListener('load', () => { if (!document.documentElement.classList.contains('has-water')) document.documentElement.classList.add('no-water'); });
