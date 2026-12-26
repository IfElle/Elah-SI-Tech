/* Elah: what every page shares. The phone menu, the small message, and moving to a part of the page. */
window.SITE = (() => {
const $ = s => document.querySelector(s);
const on = document.documentElement.classList.contains('motion'), touch = matchMedia('(pointer:coarse)').matches;
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = $('#toast'); let toastTimer;
const say = text => { toast.textContent = text; toast.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('on'), 4200); };
const note = (name, data) => { try { window.va?.('event', { name, data }); } catch {} };
/* On a phone the field is left alone, so the keyboard only opens when you tap it */
const goTo = (el, focus) => { if (!el) return; el.scrollIntoView({ behavior: on ? 'smooth' : 'auto', block: 'start' }); if (focus && !touch) setTimeout(() => focus.focus({ preventScroll: true }), on ? 900 : 0); };
/* A lighter film for phones and slow lines */
const film = () => innerWidth <= 900 || navigator.connection?.saveData ? '/film/meet-samantha-720.mp4' : '/film/meet-samantha-1080.mp4';

const menu = $('#menu'), menuBtn = $('#menubtn'), behind = [$('main'), $('.foot')];
const setMenu = open => {
  menu.hidden = !open; menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.documentElement.classList.toggle('locked', open); behind.forEach(e => { e.inert = open; }); if (open) menu.querySelector('a').focus();
};
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
matchMedia('(min-width:1000px)').addEventListener?.('change', e => { if (e.matches) setMenu(false); });
addEventListener('pageshow', () => { if (!menu.hidden) setMenu(false); });
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; const href = a.getAttribute('href') || '';
  /* "Get early access" goes to the form at the end of this page when there is one, and to its own page when there isn't */
  if ('join' in a.dataset && $('#join')) { e.preventDefault(); if (!menu.hidden) setMenu(false); goTo($('#join'), $('#join input[type=email]')); return; }
  if (!href.startsWith('#')) return; const to = document.getElementById(href.slice(1)); if (!to) return;
  e.preventDefault(); if (!menu.hidden) setMenu(false); if (a.classList.contains('skip')) { to.focus(); return; }
  goTo(to, to.querySelector('input:not([type=radio],[type=checkbox])')); try { history.replaceState(null, '', href); } catch {}
});
return { on, touch, esc, say, note, goTo, film };
})();
