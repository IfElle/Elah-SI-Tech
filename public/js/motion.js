/* Elah's motion. One red stone, and points of light that belong to it.
   Each scene draws in its own place on the page, runs only while you can see it, and rests when you can't. Nothing sticks to the screen. */
window.MOTION = (() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, on = root.classList.contains('motion');
const F = FIELD, { clamp, mix, soft } = F, TAU = Math.PI * 2, sees = window.IntersectionObserver, phone = () => innerWidth < 1000;
const when = (el, f, o = { threshold: .3 }) => { if (!el) return; if (!sees) return f(true); new IntersectionObserver(es => es.forEach(e => f(e.isIntersecting))  , o).observe(el); };
const once = (el, f, o) => { let done = false; when(el, v => { if (v && !done) { done = true; f(); } }, o); };
F.make(phone() ? 1300 : 2100);

/* The stone: 36 pictures of one slow turn. Two neighbours are mixed, so it never steps */
const N = 36, stones = []; let asked = false; const askStone = f => { if (asked) return; asked = true; for (let i = 0; i < N; i++) { const im = new Image(); im.decoding = 'async'; im.onload = () => { stones[i] = im; f?.(); redraw(); }; im.src = `/pic/stone-${String(i).padStart(2, '0')}.webp`; } };
const near = i => { for (let d = 0; d < N; d++) { const a = stones[(i - d + N) % N], b = stones[(i + d) % N]; if (a) return a; if (b) return b; } };
const putStone = (c, x, y, r, turn, alpha = 1, heat = 0) => {
  const q = ((turn / TAU) % 1 + 1) % 1 * N, i = Math.floor(q) % N, k = q - Math.floor(q), a = near(i), b = stones[(i + 1) % N]; if (!a || alpha <= 0) return; const w = r * 2.86, h = w * 600 / 640;
  const g = c.createRadialGradient(x, y, r * .4, x, y, r * 2.3); g.addColorStop(0, `rgba(196,30,22,${(.34 + heat * .4) * alpha})`); g.addColorStop(.45, `rgba(150,20,14,${(.12 + heat * .2) * alpha})`); g.addColorStop(1, 'rgba(120,14,10,0)'); c.fillStyle = g; c.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6);
  c.globalAlpha = alpha; c.drawImage(a, x - w / 2, y - h / 2, w, h); if (k > .02 && b && stones[i]) { c.globalAlpha = alpha * k; c.drawImage(b, x - w / 2, y - h / 2, w, h); } c.globalAlpha = 1;
};

/* One place on the page where the light lives */
const lights = []; let redraw = () => lights.forEach(l => l.live && l.wake());
const light = (sel, look) => {
  const box = $(sel); if (!box) return null; const cv = document.createElement('canvas'), c = cv.getContext?.('2d'); box.append(cv); const S = { box, cv, live: false, u: 4, birth: on ? 0 : 1, turn: 0, spin: 0, held: false, waves: [], pulse: 0, pulsing: false, tx: 0, ty: 0, x: 0, y: 0, W: 0, H: 0 }; let raf = 0, last = 0;
  const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || (w === S.W && h === S.H)) return; S.W = w; S.H = h; const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * d); cv.height = Math.round(h * d); c?.setTransform(d, 0, 0, d, 0, 0); };
  S.paint = () => { fit(); if (c && S.W) look(c, S); };
  const step = t => { raf = 0; const gone = clamp((t - last) / 1000, 0, 1), dt = Math.min(gone, .05), ease = 1 - Math.exp(-gone * 3); last = t; S.u += dt; S.birth = Math.min(1, S.birth + gone / 2.2); if (!S.held) { S.spin = mix(S.spin, .22, 1 - Math.exp(-dt * 1.6)); S.turn += S.spin * dt; } S.x += (S.tx - S.x) * ease; S.y += (S.ty - S.y) * ease;
    for (let k = S.waves.length - 1; k >= 0; k--) { S.waves[k] += dt * .9; if (S.waves[k] > 1.2) S.waves.splice(k, 1); } if (S.pulsing) { S.pulse += dt / 1.5; if (S.pulse >= 1) { S.pulse = 0; S.pulsing = false; } } S.paint(); if (S.live && on) S.wake(); };
  S.wake = () => { if (!raf) { if (!last || performance.now() - last > 120) last = performance.now(); raf = requestAnimationFrame(step); } };
  when(box, v => { S.live = v; if (v) { on ? S.wake() : S.paint(); } }, { threshold: 0, rootMargin: '80px 0px' });
  let px = 0; box.addEventListener('pointerdown', e => { if (e.button) return; S.held = true; px = e.clientX; box.setPointerCapture?.(e.pointerId); }); box.addEventListener('pointermove', e => { if (!S.held) return; const d = (e.clientX - px) * .011; S.turn += d; S.spin = d * 45; px = e.clientX; if (!on) S.paint(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => box.addEventListener(n, () => { S.held = false; }));
  if (window.ResizeObserver) new ResizeObserver(() => S.paint()).observe(box); lights.push(S); return S;
};
/* Around the stone */
const around = (size, k = 1) => (c, S) => {
  const { W, H } = S, r = Math.min(W, H) * size, p = S.pulsing ? Math.sin(S.pulse * Math.PI) : 0, x = W / 2 + S.x * 10, y = H / 2 + S.y * 8, b = soft(clamp(S.birth * 1.5 - .1));
  F.draw(c, W, H, ['orb', { x, y, r: r * 1.62, turn: S.turn * .8 + S.x * .5, tip: -.32 + S.y * .2 + Math.sin(S.u * .25) * .06, k, clear: 1, waves: S.waves }], ['orb', { x, y, r, turn: 0, tip: 0, k, waves: S.waves }], 0, S.u, { birth: S.birth, gather: p, middle: q => putStone(q, x, y + Math.sin(S.u * .8) * r * .025, r * (.9 + .1 * b) * (1 + p * .10), S.turn, b, p) });
};
if ($('#orbspot,#stonespot,#sc-miss')) askStone();
const hero = light('#orbspot', around(.27)), end = light('#stonespot', around(.27, .8));
/* Node's own light: Samantha has no body, so there is no stone in it */
light('#nd-orb', (c, S) => { const { W, H } = S, r = Math.min(W, H) * .33; F.draw(c, W, H, ['orb', { x: W / 2 + S.x * 10, y: H / 2, r, turn: S.turn + S.x * .5, tip: -.25, k: phone() ? .95 : 1.1, waves: S.waves }], ['orb', { x: 0, y: 0, r, turn: 0, tip: 0, k: 1 }], 0, S.u, { birth: S.birth }); });
/* Progress: loose on the left, settled on the right */
light('#pg-settle', (c, S) => { const { W, H } = S; F.draw(c, W, H, ['settle', { w: W, y: H / 2, hh: H * 1.05, k: 0 }], ['settle', { w: W, y: H / 2, hh: H, k: 1 }], 0, S.u, { birth: S.birth }); });
if (on && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  addEventListener('pointermove', e => { const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1; lights.forEach(l => { l.tx = x; l.ty = y; }); }, { passive: true });
  $$('.door').forEach(b => b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--gx', `${e.clientX - r.left}px`); b.style.setProperty('--gy', `${e.clientY - r.top}px`); }));
}
document.addEventListener('visibilitychange', redraw);
const ripple = () => lights.forEach(l => { if (l.live && l.waves.length < 5) l.waves.push(0); });
const shake = el => { if (!on) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
/* Joining: every point falls into the stone, and it glows */
const gather = () => lights.forEach(l => { if (l.live) { l.pulse = 0; l.pulsing = true; l.wake(); } });

/* The film plays quietly behind its button while you can see it */
const loop = $('#loop'); when(loop && $('#screen'), v => { if (!on || !$('#movie').hidden) return; if (v) { if (!loop.src) loop.src = '/film/samantha-loop.mp4'; loop.play?.()?.catch?.(() => {}); } else if (!loop.paused) loop.pause?.(); }, { threshold: .25 });

/* The word meter: runs up, then is struck out */
const digits = $('#meternum span'), total = 1208940; let mT = 0;
const meter = off => { const box = $('#meter'); box.classList.remove('struck'); if (!on) { digits.textContent = total.toLocaleString('en-US'); box.classList.toggle('struck', off); return; } cancelAnimationFrame(mT); let t0 = 0; const run = t => { t0 = t0 || t; const k = clamp((t - t0) / 1500); digits.textContent = Math.round(total * (1 - (1 - k) ** 3)).toLocaleString('en-US'); if (k < 1) mT = requestAnimationFrame(run); else if (off) box.classList.add('struck'); }; mT = requestAnimationFrame(run); };

/* A moment in the day plays out: the question, the answer on one side, the wall on the other */
let stand = 0; const inView = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const moment = i => {
  const el = $('#moment-' + i); if (!el) return; cancelAnimationFrame(stand); if (on) { el.classList.remove('play'); void el.offsetWidth; el.classList.add('play');
    el.querySelectorAll('[data-n]').forEach(n => { const v = +n.dataset.n, t0 = performance.now() + 700; const run = t => { const k = clamp((t - t0) / 900); n.textContent = Math.round(v * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }); }
  const cv = el.querySelector('.stand'), x = cv?.getContext?.('2d'); if (x) { const spin = t => { model(x, on ? t : 900); if (on && !el.hidden && inView(cv)) stand = requestAnimationFrame(spin); else if (on && !el.hidden) setTimeout(() => { stand = requestAnimationFrame(spin); }, 400); }; spin(900); }
};
const model = (x, t) => { const S = 360, a = t * .0006, prof = [[.55, -.9], [.62, -.75], [.28, -.55], [.22, .3], [.5, .55], [.7, .75], [.7, .9]], Q = (r, yy, k) => { const h = k / 18 * TAU + a, X = Math.cos(h) * r, Z = Math.sin(h) * r; return [S / 2 + X * 160, S / 2 + (yy * .9 - Z * .43) * 160, Z]; }; x.clearRect(0, 0, S, S); x.lineWidth = 1.4; prof.forEach(([r, yy], j) => { for (let k = 0; k < 18; k++) { const p = Q(r, yy, k), q = Q(r, yy, k + 1); x.strokeStyle = `rgba(255,255,255,${.28 + (p[2] + 1) * .28})`; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); if (prof[j + 1]) { const s = Q(...prof[j + 1], k); x.strokeStyle = `rgba(224,51,42,${.3 + (p[2] + 1) * .25})`; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(s[0], s[1]); x.stroke(); } } }); };

/* Parts below the first screen settle as they arrive. They are never invisible. */
if (on && sees) {
  $$('main h2').forEach(h => { if (h.closest('.leaf')) return; h.classList.add('rise'); h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="w" style="--n:${i}">${w}</span>`).join(' '); });
  $$('.states,.screen,.memwin,.mi-facts,.vs,.sheet,.qs details,.dunno li,.three article,.moments,.door,.trio>*,.ask-card,.chipart,.form,.poster').forEach(e => e.classList.add('soft'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); }), { rootMargin: '0px 0px -6% 0px' }); $$('.rise,.soft,.dunno li,.run,.flymark,.landed').forEach(e => io.observe(e));
  once($('#meter'), () => meter(true), { threshold: .6 }); once($('#moments'), () => moment(0), { threshold: .15 });
} else { $('#meter')?.classList.add('struck'); setTimeout(() => moment(2), 0); }
/* The header gets its own ground once the page has moved */
const top_ = () => root.classList.toggle('scrolled', scrollY > 24); addEventListener('scroll', top_, { passive: true }); top_();

return { on, phone, when, once, ripple, shake, gather, meter, moment, lights, hero, end, light, around, putStone, clamp, mix, soft, F, stones };
})();
/* Temporary: /#frames shows how the scenes are running, in the page title */
if (location.hash === '#frames') { let n = 0, er = ''; const tick = () => { n++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); addEventListener('error', e => { er = e.message; }); const t0 = performance.now(); setInterval(() => { document.title = [Math.round((performance.now() - t0) / 100) / 10 + 's', n + 'f', document.visibilityState, ...MOTION.lights.map(l => `${l.box.id} live ${l.live} birth ${l.birth.toFixed(2)} u ${l.u.toFixed(2)} ${l.W}x${l.H}`), er].join(' | '); }, 500); }
