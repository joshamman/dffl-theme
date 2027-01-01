/* The one menu of dffl.com. Built by site-menu/build.py in joshamman/scuba: change it there. The links work without this file. */
(() => {
  const menu = document.querySelector('.dm'), more = menu?.querySelector('.dm-more'), sheet = menu?.querySelector('.dm-sheet'); if (!more || !sheet) return;
  const say = open => more.setAttribute('aria-expanded', String(open)), hidden = menu.querySelector('.dm-nav li:not(.dm-first) a[aria-current]'); say(false);
  more.toggleAttribute('data-here', !!hidden); // On a phone this page's own link is inside Menu, so Menu gets the line.
  if (hidden) more.style.setProperty('--at', getComputedStyle(hidden).getPropertyValue('--at'));
  if ('popover' in sheet) sheet.addEventListener('toggle', e => say(e.newState === 'open'));
  else { // Browsers from before 2024.
    sheet.dataset.old = '';
    const show = open => { sheet.hidden = !open; say(open); }; show(false);
    more.addEventListener('click', () => show(sheet.hidden));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { show(false); more.focus(); } });
    addEventListener('click', e => { if (!menu.contains(e.target)) show(false); });
  }
  const shut = () => 'popover' in sheet ? sheet.matches(':popover-open') && sheet.hidePopover() : (sheet.hidden = true, say(false));
  sheet.addEventListener('click', e => { if (e.target.closest('a,button')) shut(); });
  matchMedia('(min-width:701px)').addEventListener('change', shut);
})();
