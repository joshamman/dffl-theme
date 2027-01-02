/* The Story post template: the choice between the full-screen story and a plain post, the words that come up, and the photo behind each part.
 * A story with a 3D scene loads it from here, and only when somebody reads the full-screen version. */
(() => {
  'use strict';
  const root = document.documentElement, story = document.querySelector(':is(.story,.compare) > article'), choice = document.getElementById('facts');
  if (!story || !choice) return;
  const live = () => root.classList.contains('story-live'), label = choice.querySelector('span'), off = label.textContent, url = window.dfflStory?.stage;
  const still = () => root.dataset.motion !== 'full' || root.dataset.paused === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tell = () => dispatchEvent(new Event('dffl:story'));
  const scout = window.dfflScout, tops = new Map(), top = e => tops.get(e) ?? 0;
  // Where everything is, measured once. Scrolling then only compares numbers.
  function measure() { const y = scrollY; for (const e of [...parts, after]) tops.set(e, e.getBoundingClientRect().top + y); }
  const parts = [...story.querySelectorAll('[data-st],[data-photo]:not(.window)')], after = story.querySelector('.s-facts'), stage = story.querySelector('.s-stage');

  function show() {
    choice.setAttribute('aria-pressed', String(!live()));
    label.textContent = live() ? off : choice.dataset.on;
    scout?.turn(live());
    if (live() && url && !show.asked) {
      show.asked = true;
      scout?.add(story.querySelector('.s-hero'), () => new Promise(done => { addEventListener('dffl:story-ready', done, {once: true}); const s = document.createElement('script'); s.src = url; s.onerror = () => { plain(); done(); }; document.head.append(s); }), 420, stage);
    }
    tell(); measure(); scroll();
  }
  // No 3D, or the file didn't arrive: the post is still all there.
  function plain() { root.classList.remove('story-live'); choice.hidden = true; tell(); }
  addEventListener('dffl:story-flat', plain);
  choice.addEventListener('click', () => {
    root.classList.toggle('story-live');
    try { localStorage.setItem('dffl-facts', live() ? 'no' : 'yes'); } catch {}
    // The reef at the top of the lights guide only starts with the page.
    if (live() && story.querySelector('.lab') && !root.classList.contains('has-water')) { location.reload(); return; }
    show(); scrollTo(0, 0); choice.focus({preventScroll: true});
  });

  // Stories without a 3D scene put a photo behind a part with data-photo.
  const photos = new Map();
  function photo(src) {
    if (!photos.has(src)) { const i = document.createElement('i'); i.style.backgroundImage = `url("${encodeURI(decodeURI(src))}")`; stage.append(i); photos.set(src, i); }
    return photos.get(src);
  }
  function scroll() {
    asked = false;
    if (!live()) { root.classList.remove('story-done'); return; }
    const done = top(after) - scrollY < 80; if (done !== root.classList.contains('story-done')) { root.classList.toggle('story-done', done); tell(); }
    let now = -1;
    parts.forEach((p, n) => { if (p.dataset.photo && top(p) - scrollY < innerHeight * .6) now = n; });
    if (now < 0) now = parts.findIndex(p => p.dataset.photo);
    if (now < 0) return;
    const on = photo(parts[now].dataset.photo);
    photos.forEach(i => i.classList.toggle('is-on', i === on));
  }
  // Every picture of the big version goes to the scout, who has it unpacked before it scrolls in.
  if (scout) {
    story.querySelectorAll('.dffl-prose img[loading=lazy]').forEach(i => { if (!i.closest('.s-still')) scout.picture(i); });
    parts.forEach(p => { if (p.dataset.photo) scout.add(p, () => { const i = new Image(); i.src = encodeURI(decodeURI(p.dataset.photo)); return i.decode().then(() => photo(p.dataset.photo)); }, 200, stage); });
  }
  let asked = false; const soon = () => { if (!asked) { asked = true; requestAnimationFrame(scroll); } };
  addEventListener('scroll', soon, {passive: true}); new ResizeObserver(() => { measure(); soon(); }).observe(story); addEventListener('resize', soon);

  // Words come up once. Whatever is on screen or above it is there already.
  const words = [...story.querySelectorAll('.s-in')];
  if (words.length && !still()) {
    const seen = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), {rootMargin: '0px 0px -6% 0px'});
    words.forEach(w => seen.observe(w)); root.classList.add('story-moves');
  }
  show();
})();
