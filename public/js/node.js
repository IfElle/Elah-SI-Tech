/* Node: the light sketches each of her screens, then the real picture fills in. Below it, a memory you can edit */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { esc, on, say } = window.SITE, M = window.MOTION, F = FIELD, { clamp } = F;

/* Her five screens on one stage. The points leave the last screen, draw the outline of the next, and the picture comes up under them.
   It moves on by itself until you choose one. */
const items = $$('#rows li'), pics = $$('#stage5 img'), names = pics.map(p => p.dataset.k), box = $('#stage5'), cv = $('#sketch'), c = cv.getContext?.('2d'), hold = $('#hold5'), raw = {};
names.forEach(k => { const [w, h, b] = SCREENS[k], s = atob(b), n = s.length / 2, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = (s.charCodeAt(i * 2) + s.charCodeAt(i * 2 + 1) * 256) / 65535; raw[k] = { w, h, a }; });
let W = 0, H = 0, now = 0, was = 0, t = 1, raf = 0, prev = 0, u = 0, auto = on, timer = 0, seen = false;
/* Points are kept as fractions of the picture, and cropped the same way the picture is */
const glass = k => { const { w, h, a } = raw[k], z = Math.max(W / w, H / h), ox = (W - w * z) * (k === 'plan' || k === 'build' ? 0 : .5), oy = (H - h * z) * (k === 'plan' || k === 'build' ? 0 : .5), pts = []; for (let j = 0; j < a.length; j += 2) { const x = (a[j] * w * z + ox) / W, y = (a[j + 1] * h * z + oy) / H; if (x > .01 && x < .99 && y > .01 && y < .99) pts.push(x, y); } return { x: 0, y: 0, fw: W, fh: H, pts }; };
let A = null, B = null; const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * d); cv.height = Math.round(H * d); c?.setTransform(d, 0, 0, d, 0, 0); A = glass(names[was]); B = glass(names[now]); };
const paint = () => { if (!c || !W) return; const go = clamp(t / .52), out = 1 - clamp((t - .55) / .35); if (out <= 0) { c.clearRect(0, 0, W, H); return; } F.draw(c, W, H, ['glass', A], ['glass', B], go, u, { fade: out, count: Math.min(F.count, 1100) }); };
const run = q => { raf = 0; const gone = clamp((q - prev) / 1000, 0, 1); prev = q; u += Math.min(gone, .05); t = Math.min(1, t + gone / 1.9); paint(); if (t < 1) raf = requestAnimationFrame(run); };
const turn = (i, quiet) => {
  clearTimeout(timer); if (i !== now || !seen) { was = now; now = i; fit(); A = W ? glass(names[was]) : null; B = W ? glass(names[now]) : null; t = on ? 0 : 1; prev = performance.now(); if (!raf && on) raf = requestAnimationFrame(run);
    pics.forEach((p, k) => { p.loading = 'eager'; p.classList.toggle('on', k === i); p.setAttribute('aria-hidden', k !== i); }); }
  items.forEach((e, k) => { e.classList.toggle('now', k === i); e.querySelector('button').setAttribute('aria-pressed', k === i); }); $('#rows').style.setProperty('--i', i); seen = true;
  if (!quiet) { const r = $('#rows'), e = items[i]; if (r.scrollWidth > r.clientWidth) r.scrollTo?.({ left: e.offsetLeft - 20, behavior: on ? 'smooth' : 'auto' }); }
  if (auto) timer = setTimeout(() => { if (inside && !document.hidden) turn((now + 1) % 5); else turn(now, true); }, 5200);
};
const hush = v => { auto = v; hold.hidden = !on; hold.classList.toggle('held', !v); hold.setAttribute('aria-label', v ? 'Pause the changing screens' : 'Play the changing screens'); clearTimeout(timer); if (v) turn((now + 1) % 5); };
let inside = false; M.when(box, v => { inside = v; if (v && !seen) turn(0, true); }, { threshold: .3 });
items.forEach((e, i) => e.querySelector('button').addEventListener('click', () => { if (auto) hush(false); turn(i); })); hold.addEventListener('click', () => hush(!auto)); hold.hidden = !on;
{ let x = 0, y = 0; box.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; }); box.addEventListener('pointerup', e => { const d = e.clientX - x; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - y) * 1.4) { if (auto) hush(false); turn((now + (d < 0 ? 1 : 4)) % 5); } }); }
addEventListener('resize', () => { fit(); paint(); });

/* Her memory. The same facts feed the map, the window beside it and the list */
const TOPICS = { Ideas: [330, 448, '#8A5514'], 'About you': [475, 448, '#FF5F3C'], People: [565, 548, '#1A94FF'], 'Work and projects': [561, 672, '#12951A'], Places: [475, 762, '#C75A08'], Goals: [352, 770, '#D05FFF'], Routines: [250, 683, '#0A74AD'], 'How I work with you': [240, 548, '#FF6A8E'] };
const FIRST = [['Loves loud, bold design', 'Ideas', 283, 346, 'end'], ['Hates cilantro', 'About you', 523, 346, 'start'], ['Gym on Tuesdays', 'Routines', 150, 734, 'middle']];
let mem = FIRST.map(f => ({ t: f[0], gone: false })), edit = -1, last = -1; const map = $('#memmap');
if (!map.children.length) map.innerHTML = `<defs><radialGradient id="mem-c" cx=".36" cy=".34"><stop offset="0" stop-color="#3A1B00"/><stop offset=".45" stop-color="#C8500A"/><stop offset="1" stop-color="#F03DB4"/></radialGradient><radialGradient id="mem-g"><stop offset="0" stop-color="#F03DB4" stop-opacity=".5"/><stop offset="1" stop-color="#F03DB4" stop-opacity="0"/></radialGradient></defs>` +
  FIRST.map(([, t, x, y, anchor], i) => { const [a, b, c] = TOPICS[t]; return `<g class="mf" id="mf-${i}" style="--c:${c}"><path pathLength="1" d="M${a} ${b}L${x} ${y}"/><circle cx="${x}" cy="${y}" r="5"/><text x="${anchor === 'end' ? x - 12 : anchor === 'start' ? x + 12 : x + 10}" y="${anchor === 'middle' ? y + 28 : y + 5}" text-anchor="${anchor}"></text></g>`; }).join('') +
  Object.entries(TOPICS).map(([n, [x, y, c]], i) => `<g class="mt" style="--c:${c};--n:${i}"><path d="M403 605L${x} ${y}"/><path class="spark" pathLength="1" d="M403 605L${x} ${y}"/><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 33}" text-anchor="middle">${n}</text></g>`).join('') + '<circle cx="403" cy="605" r="70" fill="url(#mem-g)"/><circle class="core" cx="403" cy="605" r="34" fill="url(#mem-c)"/><text class="her" x="403" y="664" text-anchor="middle">Samantha</text>';
const show = focus => {
  mem.forEach((m, i) => { const g = $('#mf-' + i); g.classList.toggle('gone', m.gone); g.querySelector('text').textContent = m.t; g.classList.toggle('lit', edit === i); });
  const live = mem.filter(m => !m.gone).length; $('#mw-n').textContent = `${live || 'No'} ${live === 1 ? 'memory' : 'memories'}`; $('#mw-list').innerHTML = mem.map((m, i) => m.gone ? '' : `<li style="--c:${TOPICS[FIRST[i][1]][2]}">${esc(m.t)}</li>`).join('') || '<li class="none">Nothing yet.</li>';
  $('#memfacts').innerHTML = mem.map((m, i) => m.gone ? '' : i === edit ? `<li><label class="sr" for="mem-edit">Change this fact</label><input type="text" id="mem-edit" maxlength="34" value="${esc(m.t)}"><button type="button" data-ok="${i}">Save</button></li>` : `<li><span dir="auto">${esc(m.t)}</span><button type="button" data-ed="${i}" aria-label="Edit: ${esc(m.t)}">Edit</button><button type="button" data-rm="${i}" aria-label="Delete: ${esc(m.t)}">Delete</button></li>`).join('') || '<li class="tiny">She has forgotten all three.</li>';
  const u = $('#memundo'); u.hidden = last < 0; if (last >= 0) u.textContent = `Bring back “${mem[last].t}”`; if (focus) $(focus)?.focus();
};
const keepEdit = () => { const v = $('#mem-edit').value.trim().replace(/\s+/g, ' '), i = edit; edit = -1; if (v) mem[i].t = v; show(`[data-ed="${i}"]`); pulse(i); };
const pulse = i => { const g = $('#mf-' + i); if (!on) return; g.classList.remove('ping'); g.getBoundingClientRect(); g.classList.add('ping');  };
$('.mi-facts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ed) { edit = +b.dataset.ed; show('#mem-edit'); } else if (b.dataset.ok) keepEdit();
  else if (b.dataset.rm) { const i = +b.dataset.rm, li = b.closest('li'); li.classList.add('leaving'); $('#mf-' + i).classList.add('gone');  setTimeout(() => { mem[i].gone = true; last = i; edit = -1; show('#memundo'); }, on ? 340 : 0); }
  else if (b.id === 'memundo') { const i = last; mem[i].gone = false; last = mem.findIndex(m => m.gone); show(`[data-ed="${i}"]`); pulse(i); }
});
$('#memfacts').addEventListener('keydown', e => { if (e.target.id !== 'mem-edit') return; if (e.key === 'Enter') { e.preventDefault(); keepEdit(); } if (e.key === 'Escape') { const i = edit; edit = -1; show(`[data-ed="${i}"]`); } });
$('#memfacts').addEventListener('pointerover', e => { const i = e.target.closest('li')?.querySelector('[data-ed]')?.dataset.ed; $$('.mf').forEach((g, k) => g.classList.toggle('lit', String(k) === i || k === edit)); }); $('#memfacts').addEventListener('pointerleave', () => $$('.mf').forEach((g, k) => g.classList.toggle('lit', k === edit)));
show();

/* Cloud AI against Node: a table on a wide screen, a switch on a phone */
$$('.flip button').forEach(b => b.addEventListener('click', () => { $('#vs').dataset.side = b.dataset.side; $$('.flip button').forEach(x => x.setAttribute('aria-pressed', x === b));  }));
$$('.qs details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.qs details').forEach(o => { if (o !== d) o.open = false; }); }));

}
