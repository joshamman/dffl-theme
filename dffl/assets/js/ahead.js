/* The next post, ready before it opens. When somebody is about to open a post (a finger down, a mouse resting on it), or stops at a card,
 * this fetches that page and the first pictures on it. Never on data saver or a slow connection, and never more than three in a visit. */
(() => {
  'use strict';
  const net = navigator.connection || {}; if (net.saveData || /2g|3g/.test(net.effectiveType || '')) return;
  const done = new Set(); let wait;
  const post = e => { const a = e.target.closest?.('a[href]'); return a && a.origin === location.origin && a.pathname !== location.pathname && !a.hash && a.closest('article,.dffl-related,.dffl-adjacent') ? a : null; };
  async function ahead(url) {
    if (done.has(url) || done.size > 2) return; done.add(url);
    try {
      const r = await fetch(url, {priority: 'low', credentials: 'same-origin'}); if (!r.ok || !/html/.test(r.headers.get('content-type'))) return;
      const page = new DOMParser().parseFromString(await r.text(), 'text/html'), add = (as, href) => { const l = document.createElement('link'); l.rel = 'prefetch'; l.as = as; l.href = href; document.head.append(l); };
      let plain = false; try { plain = localStorage.getItem('dffl-facts') === 'yes'; } catch {}
      const css = page.querySelector('link[id^="dffl-story"][rel=stylesheet]'); if (css) add('style', css.getAttribute('href'));
      const first = page.querySelector('meta[name=dffl-first]'); if (first && !plain) first.content.split(' ').forEach(u => add(/\.js/.test(u) ? 'script' : 'image', u));
      const img = page.querySelector('.s-hero img, .poster img'); if (img) { const i = new Image(); if (img.srcset) { i.sizes = img.sizes; i.srcset = img.srcset; } else i.src = img.getAttribute('src'); }
    } catch {}
  }
  addEventListener('pointerover', e => { const a = post(e); clearTimeout(wait); if (a && e.pointerType === 'mouse') wait = setTimeout(ahead, 90, a.href); }, {passive: true});
  addEventListener('pointerdown', e => { const a = post(e); if (a) ahead(a.href); }, {passive: true});
  addEventListener('focusin', e => { const a = post(e); if (a) ahead(a.href); });
  // On a touch screen there is no hover: a card that stays in the middle of the screen counts.
  if (matchMedia('(hover:none)').matches && window.IntersectionObserver) {
    const io = new IntersectionObserver(all => all.forEach(e => { clearTimeout(e.target.ahead); if (e.isIntersecting) e.target.ahead = setTimeout(ahead, 1200, e.target.href); }), {rootMargin: '-30% 0px -30% 0px'});
    document.querySelectorAll('.dffl-related a[href], main article h2 a[href], main article h3 a[href]').forEach(a => post({target: a}) && io.observe(a));
  }
})();
