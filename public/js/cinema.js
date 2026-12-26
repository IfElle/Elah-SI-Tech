{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { say, note } = window.SITE;
/* The film, over the page */
const cin = $('#cinema'), film = $('#film2'); let opener = null; const rest = () => [...document.querySelectorAll('main,.top,.foot,.previewbar')];
const shut = () => { if (cin.hidden) return; film.pause?.(); cin.hidden = true; rest().forEach(e => { e.inert = false; }); document.documentElement.classList.remove('locked'); opener?.focus(); };
$$('[data-cinema]').forEach(b => b.addEventListener('click', () => { opener = b; if (!film.src) film.src = window.SITE.film(); cin.hidden = false; rest().forEach(e => { e.inert = true; }); document.documentElement.classList.add('locked'); film.play?.()?.catch?.(() => say('Press play on the film to start it.')); $('#cinema-x').focus(); note('film_play', { from: 'node' }); }));
$('#cinema-x').addEventListener('click', shut); film.addEventListener('ended', shut); document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

}
