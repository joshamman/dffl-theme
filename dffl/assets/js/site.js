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
  skin?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    skin.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    try { localStorage.setItem('dffl-skin',root.dataset.theme); } catch {}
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
  const feed = document.getElementById('articles');
  const filters = feed?.querySelectorAll('.tide-filters [data-topic]');
  filters?.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const topic = button.dataset.topic;
    let count = 0;
    feed.querySelectorAll('[data-topics]').forEach(card => {
      card.hidden = !!topic && !card.dataset.topics.split(' ').includes(topic);
      if (!card.hidden) count++;
    });
    const label = feed.querySelector('[data-count]');
    label.textContent = label.dataset.count + ' · ' + count;
  }));
})();
