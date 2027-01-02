/* Names every press, so the Events report in Google Analytics can be read as it is:
 *   <page>_<part of the page>_<what was pressed>, such as site_menu_gear, home_trips_dives_roatan or dives_map_open_dominica.
 * The same file runs on dffl.com (theme, assets/js/press.js) and dffl.com/dives (src/press.js). /log has its own (names.js) with the same rules.
 * One press sends one name. Google allows 40 letters, so whole words come off the end.
 * Names come from our own buttons, files and addresses. What somebody types, what is in a comment, and a fish somebody named never go in.
 * Nothing is sent after a no, or to a browser that asks not to be tracked. Pokes at Steve are never counted: the privacy page says so. */
(() => {
  'use strict';
  const DIVES = document.currentScript?.dataset.site === 'dives', root = document.documentElement;
  const slug = s => String(s ?? '').replace(/½/g, ' half ').normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const short = s => {
    if (s.length <= 40) return s;
    const end = /_(on|off)$/.exec(s)?.[0] || ''; s = s.slice(0, s.length - end.length);
    while (s.length + end.length > 40 && s.includes('_')) s = s.slice(0, s.lastIndexOf('_'));
    return s.replace(/(_(and|or|the|a|to|of|at|for|in|you|it|with|my|our))+$/, '').slice(0, 40 - end.length) + end;
  };
  const join = (...words) => {
    const out = []; // "menu menu open" says it once.
    for (const w of words.map(slug).filter(Boolean)) { const last = out[out.length - 1]; out.push(last && (w === last || w.startsWith(last + '_')) ? w.slice(last.length + 1) : w); }
    return short(out.filter(Boolean).join('_'));
  };
  const saved = k => { try { return localStorage.getItem(k); } catch { return null; } };
  // Google's script is only on the page when this visit may be counted (count.js). A press before a yes is dropped, never sent later.
  const counted = () => { const s = document.querySelector('script[src*="googletagmanager.com/gtag/js?id="]'); return !!s && !window['ga-disable-' + s.src.split('id=')[1].split('&')[0]] && navigator.globalPrivacyControl !== true && saved('dffl-count') !== 'no'; };
  const send = (name, more) => {
    const to = window.gtag || window.__gtagTracker; if (!name || typeof to !== 'function') return;
    if (counted()) return void to('event', name, more || {});
    if (document.readyState !== 'complete' && !document.querySelector('.dffl-cookies:not([hidden])')) addEventListener('load', () => { if (counted()) to('event', name, more || {}); }, {once: true}); // count.js may still be on its way.
  };

  /* ---- Which page ---- */
  const has = c => document.body?.classList.contains(c), path = location.pathname.split('/').filter(Boolean);
  const page = () => DIVES ? 'dives' : has('error404') ? 'missing' : has('search') ? 'search' : has('home') || has('blog') ? 'home' : has('single-post') ? 'post'
    : has('category-gear') ? 'gear' : has('category-trip-stories') ? 'trips' : has('archive') ? 'topic' : has('privacy-policy') ? 'privacy' : /mask/.test(path[0]) ? 'masks' : slug(path[0]).split('_')[0] || 'page';
  const SCREEN = {map: 'map', story: 'trip', log: 'logbook', wild: 'wildlife', dive: 'dive', cave: 'cave'};
  const screen = () => path[1] === 'places' ? 'places ' + (path[2] || '') : SCREEN[location.hash.slice(1).split('/')[0]] || 'front';

  /* ---- Which part of it: [where, first word, part]. An empty first word is the page's own. ---- */
  const PARTS = DIVES ? [['.dm-sheet', 'site', 'menu'], ['#dive-row,.dm-row', 'dives', 'top'], ['.dm', 'site', 'menu'], ['#big', 'dives', 'photo'], ['#cave', 'dives', 'cave'], ['#pal', 'dives', 'name'], ['#done', 'dives', 'after dive'], ['#intro', 'dives', 'before dive'], ['#strip,#comp,#card', 'dives', 'dive'], ['#pins,#panel,#mapui,#sail,#mh', 'dives', 'map open'], ['footer', 'dives', 'footer']]
    : [['#tide-search', 'site', 'search'], ['.dm', 'site', 'menu'], ['.tide-footer', 'site', 'footer'], ['.steve', 'site', 'steve'],
      ['.picks', '', 'start here'], ['.tide-trips', '', 'trips'], ['.dive-strip', '', 'dive strip'], ['.tide-log', '', 'trips'], ['.tide-tabs', '', 'topic'], ['.tide-filters', '', 'show'], ['.dive-rows', '', 'found dive'], ['.pagination', '', 'more'], ['.s-hero', '', 'story'], ['.s-over', '', 'story label'], ['.c-picks,.c-ours', '', 'picks'], ['.c-board', '', 'table'], ['.dffl-grid', '', 'story'],
      ['#sections,.dffl-contents,[aria-controls="dffl-sections"],#dffl-sections', '', 'contents'], ['.lab,.torch,.torch-view', '', 'lights'], ['.pile', '', 'puppies'], ['.profile', '', 'canyon'], ['.about-log', '', 'dive log'], ['.dffl-table-tools', '', 'table'], ['#hello,.tide-cover', '', 'cover']];
  const area = e => { const p = PARTS.find(([s]) => e.closest(s)); return p ? [p[1] || page(), p[2]] : [page(), DIVES ? screen() : '']; };

  /* ---- What was pressed ---- */
  const on = e => e.getAttribute('aria-pressed') === 'true', open = e => e.getAttribute('aria-expanded') === 'true';
  // Buttons whose words change, or don't say enough. null is never counted.
  const WORDS = DIVES ? {
    '#brand': 'front', '#film': null, '#snd': e => 'sound ' + (on(e) ? 'off' : 'on'), '#visit': 'visit the cave', '#auto': e => 'drift ' + (on(e) ? 'off' : 'on'), '#up': 'surface',
    '#cname': 'change the name', '#again': 'hide again', '#pcave': 'see its cave', '#prev': 'back', '#yt': 'youtube', '#scrub': null,
    '.dm-more': e => open(e) ? null : '', '.dm-logo': 'logo',
  } : {
    '.dm-more': e => open(e) ? null : '', '.dm-logo': 'logo', '.dm [data-steve-call]': 'steve', // The same names on /log and /pack.
    '.steve-play,[data-poke]': null, '.steve-bye': 'send away', '.steve-ask': 'ask', '[data-search-open]': 'search open', '[data-skin]': () => root.dataset.theme === 'dark' ? 'light mode' : 'dark mode', '[data-menu]': e => open(e) ? 'menu close' : 'menu open',
    '[data-steve-call]': e => on(e) ? 'send steve away' : 'call steve back', '[data-pause]': e => on(e) ? 'resume motion' : 'pause motion', '.tide-brand,.colophon,.custom-logo-link': 'logo', '[data-shuffle]': 'random', '[data-replay]': 'replay', '#forget': 'forget this visit',
    '[data-copy]': 'copy link', '[data-share]': 'share', '#two': e => 'compare two ' + (on(e) ? 'off' : 'on'), '#remote': e => 'remote lights ' + (on(e) ? 'off' : 'on'), '#facts': e => 'just the facts ' + (on(e) ? 'off' : 'on'), '#hold': 'bring the reef back',
    '.ask-out button': 'answer',
  };
  // Links are named by where they go. Words somebody searched for are in the address, and are left out.
  const goes = a => {
    if (/^tel:/.test(a.href)) return 'call divers alert network'; if (/^mailto:/.test(a.href)) return 'email us';
    let u; try { u = new URL(a.href); } catch { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.replace(/^www\./, ''), here = location.hostname.replace(/^www\./, '');
    if (host !== here && host !== 'dffl.com') return 'to ' + host;
    const bits = u.pathname.split('/').filter(x => x && x !== 'index.html'), hash = decode(u.hash.slice(1)), same = u.pathname === location.pathname;
    if (same && hash && (!DIVES || path[1] === 'places')) return 'jump to ' + hash;
    if (u.searchParams.has('s')) return 'search every article';
    if (bits[0] === 'dives') return diving(bits.slice(1), hash);
    if (DIVES && host !== 'dffl.com') return diving(bits, hash);
    const pages = bits.indexOf('page'); if (pages >= 0) return 'page ' + bits[pages + 1];
    return bits[bits.length - 1] === 'feed' ? 'rss' : bits[bits.length - 1] || 'front page';
  };
  const decode = s => { try { return decodeURIComponent(s); } catch { return ''; } };
  const diving = (bits, hash) => bits[0] === 'places' ? 'place ' + [bits[1], hash].filter(Boolean).join(' ') : DIVES ? hash ? hash.replace('/', ' ') : 'our dives' : 'dives ' + hash.replace(/^(story|dive)\//, '$1 ');
  // A dive name, or the strongest words on a button with many.
  const text = e => { const t = e.getAttribute('aria-label') || (e.querySelector('b,strong,h3') || e).textContent, fish = pet(); return fish && `_${slug(t)}_`.includes(`_${fish}_`) ? 'own' : t.replace(/,? [A-Z][a-z]{2} \d{1,2}(\u2013\d{1,2})?, \d{4}.*$/, ''); }; // "The first real one, Jan 31, 2024, 70 ft" is the dive's name.
  const pet = () => { if (!DIVES) return ''; try { const n = slug(JSON.parse(saved('dive-pal')).n); return n === 'steve' ? '' : n; } catch { return ''; } };
  function name(e) {
    if (e.closest('.dffl-comments,.dffl-cookies,.dffl-ad')) return null; // Other people's words, the cookie question, and ads, which have their own count.
    if (e.matches('button,input') && e.type === 'submit' && e.form && !e.closest('#pal')) return null; // The form says it.
    const [first, part] = area(e);
    for (const s in WORDS) if (e.matches(s)) { const w = WORDS[s], said = typeof w === 'function' ? w(e) : w; return said === null ? null : join(first, part, said); }
    if (DIVES && e.tagName === 'BUTTON' && /^(play_|(watch_)?the_film$)/.test(slug(text(e)))) return null; // The film itself is counted when it starts.
    if (e.dataset.countAsk !== undefined) return join(first, part, 'cookie settings');
    if (e.dataset.at) return join(first, part, {map: 'map', story: 'trips', log: first === 'dives' ? 'every dive' : 'log', wild: 'wildlife'}[e.dataset.at] || e.dataset.at);
    if (e.dataset.go) return join(first, part, {story: 'trips', log: 'every dive', wild: 'wildlife'}[e.dataset.go] || e.dataset.go);
    if (e.dataset.g) return join(first, part, 'game', e.textContent);
    if (e.tagName === 'SUMMARY') return join(first, part, slug(text(e)) === slug(part) ? '' : text(e), e.parentElement.open ? 'close' : 'open');
    const w = e.tagName === 'A' && e.href ? goes(e) : text(e).replace(/\s+\d+\s*$/, ''); // "Gear 7" is Gear, with its number of posts.
    return w === null ? null : join(first, part, w || 'button');
  }

  /* ---- Listening ---- */
  let wait = null; // On /dives, a press that our own code names better (a photo, a sort) goes under that name only.
  const flush = () => { if (wait) { const n = wait; wait = null; send(n); } };
  addEventListener('click', e => {
    const b = e.target.closest?.('button,a[href],summary,[role=button]'); if (!b) return;
    const n = name(b); if (!n) return;
    if (b.tagName === 'A' && /^http/.test(b.href) && b.host !== location.host) return send(n, {link_url: b.href.split('?')[0], link_domain: b.hostname, outbound: true});
    if (!DIVES || b.tagName === 'A') return send(n);
    flush(); wait = n; setTimeout(flush, 0);
  }, true);
  addEventListener('submit', e => {
    const f = e.target, [first, part] = area(f);
    if (f.id === 'pal') return; if (f.closest('.dffl-comments,#commentform')) return send(join(page(), 'comment sent'));
    send(join(first, part || 'search', 'sent'));
  }, true);
  addEventListener('change', e => {
    const i = e.target; if (!i.matches?.('select,input[type=checkbox],input[type=radio]') || i.closest('.dffl-comments')) return;
    const [first, part] = area(i), label = i.closest('label')?.firstChild?.textContent || i.getAttribute('aria-label') || i.labels?.[0]?.textContent || '';
    send(join(first, part, label, i.tagName === 'SELECT' ? i.selectedOptions[0]?.textContent : i.checked ? 'on' : 'off'));
  }, true);
  // A slider, a search box that answers as you type, a film, a video from another site: counted once a visit to the page.
  const once = new Set(), first = n => { if (n && !once.has(n)) { once.add(n); send(n); } };
  addEventListener('input', e => {
    const i = e.target; if (!i.matches?.('input[type=range],#find-post')) return;
    const [f, part] = area(i); first(i.id === 'find-post' ? join(f, 'find used') : join(f, part, 'slider', i.getAttribute('aria-label') || i.labels?.[0]?.textContent));
  }, true);
  if (!DIVES) {
    addEventListener('play', e => { if (e.target.controls) first(join(page(), 'video play')); }, true);
    addEventListener('blur', () => setTimeout(() => { const f = document.activeElement; if (f?.tagName === 'IFRAME' && /youtube|vimeo/.test(f.src)) first(join(page(), 'video press')); }, 0));
    addEventListener('dffl:met', e => send(join(page(), 'cover tap', {turtle: 'turtle', shark: 'whale shark'}[e.detail])));
  }
  // Parts that came into view, and a post read to its end.
  const SEE = DIVES ? {} : {'.picks': 'start here', '.tide-feed': 'stories', '.tide-log': 'trips', '.priv-pokes': 'poke count'};
  const look = () => {
    if (!('IntersectionObserver' in window)) return;
    const eye = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); first(x.target.dataset.seen); } }), {rootMargin: '-25% 0px -25% 0px'});
    for (const s in SEE) { const e = document.querySelector(s); if (e && (page() === 'home' || s === '.priv-pokes')) { e.dataset.seen = join(page(), 'see', SEE[s]); eye.observe(e); } }
    const end = has('single-post') && document.querySelector('.dffl-prose > :last-child'); if (end) { end.dataset.seen = 'post_read_to_the_end'; eye.observe(end); }
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', look) : look();

  /* ---- What /dives counts itself: its own names, said in words ---- */
  const OURS = {
    dive_start: p => ['dive start', p.dive], dive_finish: p => ['dive finish', p.dive], squirrelfish_found: () => ['found a squirrelfish'], photo_open: p => [p.kind === 'clip' ? 'clip open' : 'photo open', p.photo], wild_open: p => ['wildlife', p.animal],
    squirrelfish_befriended: () => ['name given'], squirrelfish_renamed: () => ['name changed'], cave_game: p => ['cave game', {feed: 'shrimp', hide: 'hide and seek'}[p.game] || p.game], squirrelfish_trick: p => ['trick', p.trick], cave_found: () => ['cave game hide found'], sound: p => ['sound', p.sound],
    site_ready: p => ['ready', p.version], film_play: p => ['film play', p.film], logbook_sort: p => ['logbook sort', {num: 'number', where: 'place', ft: 'depth', min: 'time', f: 'temperature'}[p.column] || p.column], logbook_filter: p => ['logbook show', p.place], trip_sail: p => ['map sail', p.place],
    wild_sort: p => ['wildlife sort', p.value], wild_group: p => ['wildlife show', p.value], wild_place: p => ['wildlife show', p.value], light_version: p => ['light version', p.reason], try_3d: () => ['try 3d'],
  };
  // Coming up early has its own name (dives_dive_surface). Finish means all the way to the end.
  if (DIVES) window.track = (n, p = {}) => { const w = OURS[n]; if (!w) return; if (n === 'dive_finish' && wait) return; if (!/^(site_ready|light_version|film_play)$/.test(n)) wait = null; send(join('dives', ...w(p)), n === 'squirrelfish_found' ? {} : p); };
  window.dfflPress = {name, join}; // For press-check.mjs.
})();
