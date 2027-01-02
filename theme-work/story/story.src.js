/* The Story and Gear comparison templates: the choice between the big version and a plain post, and the few moments that move.
 * Nothing here follows the scroll. A moment (s-play) plays once, by itself, when it comes into view and its pictures are ready. */
(() => {
  'use strict';
  const root = document.documentElement, story = document.querySelector(':is(.story,.compare) > article'), choice = document.getElementById('facts');
  if (!story || !choice) return;
  const live = () => root.classList.contains('story-live'), label = choice.querySelector('span'), off = label.textContent, scout = window.dfflScout;
  const still = () => root.dataset.motion !== 'full' || root.dataset.paused === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tell = () => dispatchEvent(new Event('dffl:story'));

  function show() {
    choice.setAttribute('aria-pressed', String(!live()));
    label.textContent = live() ? off : choice.dataset.on;
    scout?.turn(live()); tell();
  }
  choice.addEventListener('click', () => {
    root.classList.toggle('story-live');
    try { localStorage.setItem('dffl-facts', live() ? 'no' : 'yes'); } catch {}
    // The reef at the top of the lights guide only starts with the page.
    if (live() && story.querySelector('.lab') && !root.classList.contains('has-water')) { location.reload(); return; }
    show(); scrollTo(0, 0); choice.focus({preventScroll: true});
  });

  // Every picture of the big version is fetched and unpacked before it scrolls in.
  if (scout) story.querySelectorAll('.dffl-prose img[loading=lazy]').forEach(i => scout.picture(i));

  // Steve stays out of the way until the story is over.
  const end = story.querySelector('.s-facts');
  if (end) new IntersectionObserver(([e]) => { root.classList.toggle('story-done', live() && (e.isIntersecting || e.boundingClientRect.top < 0)); tell(); }).observe(end);

  // Chrome can open a page before anybody asks for it. Nothing plays until somebody looks.
  const seen = document.prerendering ? new Promise(r => document.addEventListener('prerenderingchange', r, {once: true})) : Promise.resolve();
  const ready = e => Promise.race([Promise.all([...e.querySelectorAll('img')].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 4000))]);
  const plays = [...story.querySelectorAll('.s-play')];
  if (plays.length && live() && !still()) {
    const watch = new IntersectionObserver(all => all.forEach(e => {
      if (!e.isIntersecting && e.boundingClientRect.top >= 0) return;
      watch.unobserve(e.target); seen.then(() => ready(e.target)).then(() => requestAnimationFrame(() => e.target.classList.add('is-in')));
    }), {threshold: .5});
    plays.forEach(p => watch.observe(p)); root.classList.add('story-moves');
  }

  // The lights at the top come on by themselves. The button turns them off and on again.
  const B = document.getElementById('remote'), lit = story.querySelector('.s-lit');
  if (B && lit) {
    let touched = false;
    const light = on => { B.setAttribute('aria-pressed', on); B.querySelector('span').textContent = on ? 'Turn the lights off' : 'Turn the lights on'; root.classList.toggle('is-lit', on); };
    B.addEventListener('click', () => { touched = true; light(!root.classList.contains('is-lit')); });
    if (still()) light(true); else seen.then(() => Promise.all([ready(lit), new Promise(r => setTimeout(r, 1300))])).then(() => { if (!touched) light(true); });
  }
  show();
})();
