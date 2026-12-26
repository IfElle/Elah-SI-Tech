/* Home: the film, three small demos and a day with Node */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { on, esc, say, goTo, note } = window.SITE;
/* The film */
const movie = $('#movie'), loop = $('#loop'), screen = $('#screen'), big = $('.playbig');
const watch = () => {
  if (!movie.src) { movie.src = window.SITE.film(); movie.poster = '/film/samantha-poster.jpg'; }
  goTo($('#film')); movie.hidden = false; big.hidden = true; loop.pause?.(); screen.classList.add('playing');
  const p = movie.play?.(); p?.catch?.(() => { say('Press play on the film to start it.'); }); movie.focus({ preventScroll: true }); note('film_play', { from: 'home' });
};
$$('[data-film]').forEach(b => b.addEventListener('click', watch));
movie.addEventListener('ended', () => { note('film_complete'); movie.hidden = true; big.hidden = false; screen.classList.remove('playing'); big.focus({ preventScroll: true }); if (on) loop.play?.()?.catch?.(() => {}); });

/* Three small demos */
const meterBtn = $('#meterbtn'), meter = $('#meter');
meterBtn.addEventListener('click', () => { const off = meterBtn.getAttribute('aria-pressed') !== 'true'; meterBtn.setAttribute('aria-pressed', off); meterBtn.querySelector('span').textContent = off ? 'Meter off' : 'Meter on'; window.MOTION?.meter(off); });
let facts = ['Works best before noon', 'Prefers long reports', 'Old project: Atlas'], gone = null, editing = -1;
const list = $('#factlist'), undo = $('#undo');
const showFacts = focus => {
  list.innerHTML = facts.map((f, i) => i === editing ? `<li class="fact"><label class="sr" for="fact-edit">Edit this fact</label><input id="fact-edit" type="text" maxlength="40" value="${esc(f)}"><button type="button" data-save="${i}">Save</button></li>`
    : `<li class="fact"><button type="button" data-edit="${i}" aria-label="Edit: ${esc(f)}">${esc(f)}</button><button type="button" data-del="${i}" aria-label="Delete: ${esc(f)}"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg></button></li>`).join('') || '<li class="tiny">She knows nothing now.</li>';
  undo.hidden = !gone; if (focus) $(focus)?.focus();
};
const saveFact = () => { const v = $('#fact-edit').value.trim(), i = editing; editing = -1; if (v) facts[i] = v; showFacts(`[data-edit="${i}"]`); };
$('#facts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.edit) { editing = +b.dataset.edit; showFacts('#fact-edit'); }
  else if (b.dataset.save) saveFact();
  else if (b.dataset.del) { const i = +b.dataset.del, li = b.closest('li'); li.classList.add('leaving'); setTimeout(() => { gone = [i, facts[i]]; facts.splice(i, 1); editing = -1; showFacts('#undo'); }, on ? 320 : 0); window.MOTION?.ripple(); }
  else if (b === undo && gone) { facts.splice(gone[0], 0, gone[1]); const i = gone[0]; gone = null; showFacts(`[data-edit="${i}"]`); }
});
list.addEventListener('keydown', e => { if (e.target.id !== 'fact-edit') return; if (e.key === 'Enter') { e.preventDefault(); saveFact(); } if (e.key === 'Escape') { const i = editing; editing = -1; showFacts(`[data-edit="${i}"]`); } });

/* A day with Node: tabs on desktop, cards that open on a phone */
const box = $('#moments');
let day = 0; const wide = () => matchMedia('(min-width:1000px)').matches;
const pick = (i, focus) => {
  day = i; [0, 1, 2].forEach(k => { const s = k === i; $('#moment-' + k).hidden = !s; $('#tab-' + k).setAttribute('aria-selected', s); $('#tab-' + k).tabIndex = s ? 0 : -1; $('#open-' + k).setAttribute('aria-expanded', s); });
  $('.tabs').style.setProperty('--i', Math.max(0, i)); if (focus) $('#tab-' + i).focus(); if (i >= 0) window.MOTION?.moment(i);
};
box.addEventListener('click', e => { const t = e.target.closest('[role=tab],.opener'); if (!t) return; const i = +t.id.split('-')[1]; pick(t.classList.contains('opener') && i === day ? -1 : i); });
$('.tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; const to = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : d ? (day + d + 3) % 3 : -1; if (to >= 0) { e.preventDefault(); pick(to, true); } });
matchMedia('(min-width:1000px)').addEventListener?.('change', () => { if (wide() && day < 0) pick(0); });

pick(0);
}
