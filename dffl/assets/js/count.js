/* DFFL: may we count your visit? The same file runs on dffl.com (theme) and dffl.com/dives (src/count.js there).
 * Google Analytics loads from the address in data-src, and only when one of these is true:
 *   - the visitor said yes, or
 *   - the visitor hasn't answered and the device's clock is set to a place outside Europe.
 * A device that won't say where it is gets asked. A browser that asks sites not to track (Global Privacy Control) is never counted.
 * The answer stays in this browser as localStorage 'dffl-count': 'yes' or 'no'. /log reads the same one.
 * Any button with data-count-ask opens the question again. Its value, if any, is the selector of what gets the focus back.
 * A hidden one is shown once this file runs. */
(() => {
  const me = document.currentScript, src = me?.dataset.src || '', privacy = me?.dataset.privacy || '', KEY = 'dffl-count', SINCE = 'dffl-count-day', YEAR = 365 * 864e5;
  const read = k => {try {return localStorage.getItem(k);} catch {return null;}}, keep = (k, v) => {try {v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);} catch {}};
  const id = (src.match(/[?&]id=([\w-]+)/) || [])[1], signal = navigator.globalPrivacyControl === true;
  let said = null, on = false, box = null, from = null;

  // An answer lasts a year. Then we ask again.
  const answer = () => {
    const a = read(KEY); if (a !== 'yes' && a !== 'no') return said;
    const day = +read(SINCE); if (!day) keep(SINCE, String(Date.now())); else if (Date.now() - day > YEAR) {keep(KEY, null); keep(SINCE, null); return said;}
    return a;
  };
  const tell = v => {said = v; keep(KEY, v); keep(SINCE, String(Date.now()));};

  // The clock's time zone, so nobody has to be looked up. The EU, the rest of the EEA, the UK, Switzerland and their neighbors, and the islands that follow EU law.
  const askFirst = () => {
    let z = ''; try {z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';} catch {}
    if (!z.includes('/') || /^Etc\//.test(z)) return !/^(US|EST|EST5EDT|CST6CDT|MST|MST7MDT|PST8PDT|HST)$/.test(z);
    return /^(Europe\/(?!(Moscow|Minsk|Istanbul|Samara|Saratov|Volgograd|Ulyanovsk|Astrakhan|Kirov|Kaliningrad)$)|Arctic\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe|Jan_Mayen)$|Asia\/(Nicosia|Famagusta)$|Africa\/Ceuta$|America\/(Martinique|Guadeloupe|Cayenne|St_Barthelemy|Marigot)$|Indian\/(Reunion|Mayotte)$)/.test(z);
  };
  const counted = () => !signal && (answer() === 'yes' || answer() !== 'no' && !askFirst());

  function load() {
    if (on || !src || window.mi_track_user === false) return; on = true;
    window['ga-disable-' + id] = false; const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s);
  }
  // Takes effect at once: Analytics goes quiet and its cookies go.
  function stop() {
    window['ga-disable-' + id] = true; if (!on && Array.isArray(window.dataLayer)) window.dataLayer.length = 0;
    const host = location.hostname.split('.');
    for (const c of document.cookie.split(';')) {
      const name = c.split('=')[0].trim(); if (!/^_(ga|gid|gat)/.test(name)) continue;
      for (const d of ['', ...host.slice(0, -1).map((_, i) => '; domain=.' + host.slice(i).join('.'))]) document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${d}`;
    }
  }

  const make = (tag, text, props) => {const e = Object.assign(document.createElement(tag), props); if (text) e.textContent = text; return e;};
  const CSS = `.dffl-cookies{all:initial;display:block;box-sizing:border-box;position:fixed;left:16px;bottom:16px;z-index:1002;width:min(25rem,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;padding:18px 20px 20px;background:#fff0c2;color:#071f30;border-top:6px solid #e85d18;box-shadow:0 12px 40px #0007;font:500 16px/1.45 Inter,var(--dffl-body,system-ui),system-ui,sans-serif}
.dffl-cookies[hidden]{display:none}.dffl-cookies *{box-sizing:border-box}.dffl-cookies p{margin:0 0 12px;color:inherit;font:inherit;text-wrap:pretty}.dffl-cookies p.t{font-weight:800;font-size:19px;line-height:1.25}
.dffl-cookies a{color:inherit;font:inherit;text-decoration:underline;text-underline-offset:.2em}.dffl-cookies .b{display:flex;gap:10px;margin:0}
.dffl-cookies button{flex:1;min-height:46px;margin:0;padding:8px 12px;border:2px solid #071f30;border-radius:0;background:#071f30;color:#fff;font:700 16px/1.2 Inter,system-ui,sans-serif;text-transform:none;letter-spacing:0;cursor:pointer}
.dffl-cookies button:hover{background:#fff0c2;color:#071f30}.dffl-cookies :focus-visible{outline:3px solid #071f30;outline-offset:3px}.dffl-cookies:focus{outline:none}
@media (max-width:480px){.dffl-cookies{left:0;right:0;bottom:0;width:auto;max-height:70vh;padding-bottom:calc(20px + env(safe-area-inset-bottom))}}
@media (max-height:430px){.dffl-cookies{padding:10px 16px 14px;font-size:15px}.dffl-cookies p{margin-bottom:8px}}@media print{.dffl-cookies{display:none}}`;

  function shut() {box.hidden = true; const back = from?.dataset.countAsk; (back ? document.querySelector(back) : from)?.focus(); from = null;}
  function ask(opener) {
    from = opener || null;
    if (!box) {
      document.head.append(make('style', CSS)); box = make('section', '', {className: 'dffl-cookies', tabIndex: -1}); box.setAttribute('aria-label', 'Counting visits');
      box.addEventListener('keydown', e => {if (e.key === 'Escape' && from) {e.stopPropagation(); shut();}}); document.body.prepend(box);
    }
    const row = make('div', '', {className: 'b'}), yes = make('button', 'Yes', {type: 'button'}), no = make('button', 'No thanks', {type: 'button'}), ok = make('button', 'Close', {type: 'button'});
    yes.onclick = () => {tell('yes'); load(); window['ga-disable-' + id] = false; shut();}; no.onclick = () => {tell('no'); stop(); shut();}; ok.onclick = shut;
    const say = signal ? ['We don’t count your visits', 'Your browser asks sites not to track you, so Google Analytics stays off here.'] : ['May we count your visit?', 'Google Analytics shows us which pages people read. It sets cookies in your browser and sends Google details of your visit.'];
    const p = make('p', say[1]); if (privacy) p.append(' ', make('a', 'How we treat your data', {href: privacy}));
    row.append(...signal ? [ok] : [yes, no]); box.replaceChildren(make('p', say[0], {className: 't'}), p);
    if (opener && !signal) box.append(make('p', counted() ? 'Right now, your visits are counted.' : 'Right now, your visits are not counted.'));
    box.append(row); box.hidden = false; if (opener) box.focus();
  }

  document.addEventListener('click', e => {const b = e.target.closest?.('[data-count-ask]'); if (b) {e.preventDefault(); ask(b);}});
  const start = () => {for (const b of document.querySelectorAll('[data-count-ask][hidden]')) b.hidden = false; if (!src || window.mi_track_user === false) return; if (signal || answer() === 'no') stop(); else if (counted()) load(); else ask();};
  const ready = () => document.body ? start() : addEventListener('DOMContentLoaded', start);
  document.prerendering ? document.addEventListener('prerenderingchange', ready, {once: true}) : ready(); // A page made ready ahead of time (site-menu.js) is not a visit until somebody opens it.
})();
