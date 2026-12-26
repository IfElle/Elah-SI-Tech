/* The light on each inner page. Every scene draws in its own box, runs only while you can see it and rests when you can't. */
{
const M = window.MOTION, { F, clamp, mix, soft, putStone } = M, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], TAU = Math.PI * 2, still = !M.on;

/* Pilots: papers leave the desk for the cloud, meet a wall of light, and come home */
const SHEETS = 5, TRIP = 13;
const paper = (c, x, y, s, a, al) => {
  const w = s * .74, h = s; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = al; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = s * .2; c.fillStyle = '#EEF0F2'; c.beginPath(); c.roundRect ? c.roundRect(-w / 2, -h / 2, w, h, s * .05) : c.rect(-w / 2, -h / 2, w, h); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#14161A'; c.fillRect(-w * .36, -h * .36, w * .36, s * .045); c.fillStyle = '#AEB5BC'; for (let i = 0; i < 6; i++) c.fillRect(-w * .36, -h * .22 + i * h * .095, w * (i === 5 ? .4 : .72), s * .022); c.restore();
};
const wayOut = (k, W, H, i) => { const d = (i * 37 % 11) / 11 - .5; return [mix(W * .2, W * .575, k), H * .8 - Math.sin(k * Math.PI * .5) * H * (.42 + d * .22) - k * H * .04, mix(-.02, .22 + d * .5, k)]; };
M.light('#sc-sheets', (c, S) => {
  const { W, H } = S, s = Math.min(W * .17, H * .25), wx = W * .66, u = still ? 9.4 : S.u; let hit = 0; const list = [];
  for (let i = 0; i < SHEETS; i++) {
    const q = ((u / TRIP + i / SHEETS) % 1 + 1) % 1; let p;
    if (q < .34) p = [...wayOut(soft(q / .34), W, H, i), clamp(q / .04)];
    else if (q < .66) { const k = (q - .34) / .32, b = soft(k), a = wayOut(1, W, H, i); hit = Math.max(hit, 1 - k * 5); p = [mix(a[0], W * .2 + (i - 2) * 3, b), mix(a[1], H * .8 - i * 2, b * b) - Math.sin(k * Math.PI) * H * .05, mix(a[2], (i - 2) * .035, b) + Math.sin(k * Math.PI * 2) * .3 * (1 - k), 1]; }
    else p = [W * .2 + (i - 2) * 3, H * .8 - i * 2, (i - 2) * .035, 1 - clamp((q - .94) / .05)];
    list.push(p);
  }
  F.draw(c, W, H, ['wall', { x: wx, y: H * .07, fh: H * .84, sp: W * .32 }], ['wall', { x: wx, y: H * .07, fh: H * .84, sp: W * .32 }], 0, S.u, { birth: S.birth, count: Math.min(F.count, 1200) });
  const g = c.createLinearGradient(wx - W * .12, 0, wx + W * .03, 0); g.addColorStop(0, 'rgba(215,38,30,0)'); g.addColorStop(.86, `rgba(215,38,30,${.13 + Math.max(0, hit) * .5})`); g.addColorStop(1, 'rgba(215,38,30,0)'); c.fillStyle = g; c.fillRect(wx - W * .12, H * .05, W * .15, H * .88);
  /* the cloud, far side, only an outline */
  const x = W * .84, y = H * .3 + Math.sin(S.u * .5) * 4, r = Math.min(W, H) * .1; c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x - r * .95, y + r * .3, r * .62, TAU * .27, TAU * .74); c.arc(x - r * .1, y - r * .25, r * .95, TAU * .56, TAU * .93); c.arc(x + r * .98, y + r * .22, r * .7, TAU * .72, TAU * 1.23); c.closePath(); c.stroke();
  /* the desk */
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * .05, H * .8 + s * .56); c.lineTo(W * .4, H * .8 + s * .56); c.stroke();
  list.sort((a, b) => a[0] - b[0]).forEach(p => paper(c, p[0], p[1], s, p[2], p[3] * S.birth));
});

/* Company: the valley */
M.light('#sc-valley', (c, S) => { const { W, H } = S, v = ['valley', { w: W + S.x * 30, h: H }]; F.draw(c, W, H, v, v, 0, S.u, { birth: S.birth }); });

/* Careers: a grid that leans toward the pointer, or toward a slow drift on a phone */
M.light('#sc-mesh', (c, S) => { const { W, H } = S, idle = !S.tx && !S.ty, mx = idle ? W * (.62 + .26 * Math.sin(S.u * .33)) : W / 2 + S.x * W / 2, my = idle ? H * (.42 + .2 * Math.cos(S.u * .41)) : H / 2 + S.y * H / 2; S.mx = S.mx === undefined ? mx : mix(S.mx, mx, .08); S.my = S.my === undefined ? my : mix(S.my, my, .08); const g = ['mesh', { w: W, h: H, g: Math.max(27, Math.sqrt(W * H / (F.count * .82))), mx: S.mx, my: S.my }]; F.draw(c, W, H, g, g, 0, S.u, { birth: 1 }); });

/* Not found: the stone flies past the words, bounces and rolls away. Tap to throw it again */
{ let t0 = null; const miss = M.light('#sc-miss', (c, S) => {
  const { W, H } = S, r = Math.min(W * .1, 58), floor = H - r * .8; if (t0 === null && M.stones.length) t0 = S.u; const t = still ? 9 : t0 === null ? -1 : S.u - t0; c.clearRect(0, 0, W, H); if (t < 0) return;
  const far = W - r * 2.1, B = [[0, 1.15, .1, .62, .9], [1.15, 1.95, .62, .78, .26], [1.95, 2.45, .78, .85, .09]]; let x, y, turn, b = B.find(q => t < q[1]);
  if (b) { const k = (t - b[0]) / (b[1] - b[0]); x = mix(b[0] ? b[2] * W : -r * 2, b[3] * W, k); y = b[0] ? floor - Math.sin(k * Math.PI) * H * b[4] : mix(H * .2, floor, k * k); turn = t * 7; }
  else { const k = 1 - Math.exp(-(t - 2.45) * 1.25); x = mix(.85 * W, far, k); y = floor; turn = 17.15 + (x - .85 * W) / r; }
  putStone(c, Math.min(x, W + r * 3), y, r, turn, 1, b ? .35 : 0);
}); miss?.box.addEventListener('click', () => { t0 = miss.u; miss.wake(); }); }

/* Pilots: each question types itself once, then the example answer arrives */
$$('.ask-card').forEach(card => {
  const b = card.querySelector('.bubble'), text = b.textContent; let id = 0;
  const type = () => { clearInterval(id); if (still) return; b.style.minHeight = `${b.offsetHeight}px`; card.classList.remove('answered'); card.classList.add('typing'); b.setAttribute('aria-label', text); let n = 0; b.textContent = ''; id = setInterval(() => { b.textContent = text.slice(0, ++n); if (n >= text.length) { clearInterval(id); setTimeout(() => { card.classList.remove('typing'); card.classList.add('answered'); }, 520); } }, 34); };
  M.once(card.querySelector('.win'), type, { threshold: .55 }); card.querySelector('.again')?.addEventListener('click', type);
});

/* Careers: lines light as you read */
if (!still && window.IntersectionObserver) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -28% 0px' }); $$('.job li').forEach(e => io.observe(e)); }

/* Progress: the page slides off the stack once and lies flat */
M.once($('#stackp'), () => $('#stackp').classList.add('open'), { threshold: .12 });
}
