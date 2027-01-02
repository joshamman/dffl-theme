/* The Story post template: the choice between the full-screen story and a plain post, the words that come up, and the photo behind each part.
 * A story with a 3D scene loads it from here, and only when somebody reads the full-screen version. */
(() => {
  'use strict';
  const root = document.documentElement, story = document.querySelector(':is(.story,.compare) > article'), choice = document.getElementById('facts');
  if (!story || !choice) return;
  const live = () => root.classList.contains('story-live'), label = choice.querySelector('span'), off = label.textContent, url = window.dfflStory?.stage;
  const still = () => root.dataset.motion !== 'full' || root.dataset.paused === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tell = () => dispatchEvent(new Event('dffl:story'));
  const parts = [...story.querySelectorAll('[data-st],[data-photo]')], after = story.querySelector('.s-facts'), stage = story.querySelector('.s-stage');

  function show() {
    choice.setAttribute('aria-pressed', String(!live()));
    label.textContent = live() ? off : choice.dataset.on;
    if (live() && url && !show.asked) {
      show.asked = true;
      const s = document.createElement('script'); s.src = url; s.onerror = plain; document.head.append(s);
    }
    tell(); scroll();
  }
  // No 3D, or the file didn't arrive: the post is still all there.
  function plain() { root.classList.remove('story-live'); choice.hidden = true; tell(); }
  addEventListener('dffl:story-flat', plain);
  choice.addEventListener('click', () => {
    root.classList.toggle('story-live');
    try { localStorage.setItem('dffl-facts', live() ? 'no' : 'yes'); } catch {}
    show(); scrollTo(0, 0); choice.focus({preventScroll: true});
  });

  // Stories without a 3D scene put a photo behind a part with data-photo.
  const photos = new Map();
  function photo(src) {
    if (!photos.has(src)) { const i = document.createElement('i'); i.style.backgroundImage = `url("${encodeURI(decodeURI(src))}")`; stage.append(i); photos.set(src, i); }
    return photos.get(src);
  }
  function scroll() {
    if (!live()) { root.classList.remove('story-done'); return; }
    root.classList.toggle('story-done', after.getBoundingClientRect().top < 80);
    let now = -1;
    parts.forEach((p, n) => { if (p.dataset.photo && p.getBoundingClientRect().top < innerHeight * .6) now = n; });
    if (now < 0) now = parts.findIndex(p => p.dataset.photo);
    if (now < 0) return;
    const on = photo(parts[now].dataset.photo), next = parts.slice(now + 1).find(p => p.dataset.photo);
    photos.forEach(i => i.classList.toggle('is-on', i === on));
    if (next) photo(next.dataset.photo);
  }
  addEventListener('scroll', scroll, {passive: true}); addEventListener('resize', scroll);

  // Words come up once. Whatever is on screen or above it is there already.
  const words = [...story.querySelectorAll('.s-in')];
  if (words.length && !still()) {
    const seen = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), {rootMargin: '0px 0px -6% 0px'});
    words.forEach(w => seen.observe(w)); root.classList.add('story-moves');
  }
  show();
})();
