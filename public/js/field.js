// Elah's field: one set of points that becomes each scene. A plain function of its inputs, so any moment can be drawn on its own.
const FIELD = (() => {
const TAU = Math.PI * 2, GA = Math.PI * (3 - Math.sqrt(5)), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 4;
let N = 0, P = [];
const make = n => { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; N = n; P = Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * GA; return { x: Math.cos(a) * q, y, z: Math.sin(a) * q, a: r(), b: r(), c: r(), red: r() < .13, ox: 0, oy: 0 }; }); };
/* Each shape answers: where is point p, how big, how bright. u is time in seconds */
const o = [0, 0, 0, 0, 1], set = (x, y, s, l, z = 1) => { o[0] = x; o[1] = y; o[2] = s; o[3] = l; o[4] = z; };
const SHAPES = {
  /* a cloud of points around the stone: near ones large, far ones fine. Some ride wide, slow rings */
  orb(p, S, u) {
    const ring = p.c > .72, t = u * (ring ? .11 + p.b * .1 : .16) + S.turn, ct = Math.cos(t), st = Math.sin(t); let X = p.x, Y = p.y, Z = p.z, R = S.r * (ring ? 1 : .84 + p.b * .34) * (1 + .02 * Math.sin(u * .9 + p.a * 6));
    if (ring) { const a = p.a * TAU, e = 1.1 + p.b * .42; X = Math.cos(a) * e; Y = (p.y * .13 * p.a) + Math.sin(a * 2 + 1) * .05; Z = Math.sin(a) * e; }
    const x = X * ct + Z * st, z = -X * st + Z * ct, k = S.tip, y = Y * Math.cos(k) - z * Math.sin(k), zz = Y * Math.sin(k) + z * Math.cos(k), q = clamp((zz + 1.3) / 2.6); let g = 1; for (const w of S.waves || []) { const d = Math.abs((1 - y) * .5 - w); if (d < .16) g += (1 + Math.cos(d / .16 * Math.PI)) * .05; }
    const f = 1 + zz * .16; set(S.x + x * R * g * f, S.y + y * R * g * f, mix(.5, 2.3, q * q) * S.k, mix(.10, 1, q ** 1.8) * (S.clear && !ring && zz > 0 ? .22 : 1), zz);
  },
  line(p, S, u, i) { const x = mix(-.04, 1.04, p.a) * S.w; set(x, S.y - 3 - p.b ** 3 * 46 * (1 + .5 * Math.sin(u * .8 + p.a * 14)), mix(.8, 2, p.c), mix(.95, .15, p.b)); },
  frame(p, S, u) { const L = 2 * (S.fw + S.fh); let d = ((p.a + u * .006) % 1) * L; const off = 8 + p.b ** 3 * 70; let x, y, nx = 0, ny = 0; if (d < S.fw) { x = d; y = 0; ny = -1; } else if ((d -= S.fw) < S.fh) { x = S.fw; y = d; nx = 1; } else if ((d -= S.fh) < S.fw) { x = S.fw - d; y = S.fh; ny = 1; } else { x = 0; y = S.fh - (d - S.fw); nx = -1; } set(S.x + x + nx * off, S.y + y + ny * off, mix(.8, 2.1, p.c), mix(.9, .1, p.b)); },
  grid(p, S, u, i) { const g = S.g, cols = Math.ceil(S.w / g) + 1, rows = Math.ceil(S.h / g) + 2, m = i % (cols * rows); set((m % cols) * g, Math.floor(m / cols) * g + ((S.y % g) + g) % g - g, 1.1, i < cols * rows ? .34 : 0); },
  sea(p, S, u) { const z = p.b, k = 1 / (.32 + z * 1.7), x = S.w / 2 + (p.a - .5) * S.w * 1.5 * k, h = Math.sin(p.a * 15 + u * .7) * Math.cos(z * 9 - u * .5); set(x, S.y + (S.h * .3 + h * 24) * k * .62, mix(.6, 2.3, 1 - z), mix(.5, .05, z)); },
  wall(p, S, u) { const side = p.c > .62, t = (p.b + u * .05 * (side ? 1 : 0)) % 1; side ? set(S.x + 8 + t * t * S.sp, mix(S.y, S.y + S.fh, p.a) + t * t * 60 * (p.z), 1.3, .34 * (1 - t)) : set(S.x + (p.b - .5) * 7, mix(S.y, S.y + S.fh, p.a), mix(.8, 1.8, p.c), .5); },
  /* a wide valley: low in the middle, rising at both sides, with the light far away */
  valley(p, S, u) { const z = p.b, k = 1 / (.3 + z * 1.6), X = (p.a - .5) * 2, hill = Math.abs(X) ** 1.7 * S.h * .62, h = Math.sin(p.a * 13 + u * .35 + z * 5) * 9 + Math.cos(z * 11 - u * .3) * 6; set(S.w / 2 + X * S.w * .62 * k, S.h * .42 + (S.h * .30 - hill * (.35 + z * .65) + h) * k * .62, mix(.6, 2.2, (1 - z) ** 1.6), mix(.95, .12, z), -1); },
  /* a slow grid that leans toward the pointer */
  mesh(p, S, u, i) { const g = S.g, cols = Math.ceil(S.w / g) + 2, rows = Math.ceil(S.h / g) + 2, m = i % (cols * rows); if (i >= cols * rows) return set(-99, -99, 0, 0); const x0 = (m % cols - .5) * g, y0 = (Math.floor(m / cols) - .5) * g, dx = S.mx - x0, dy = S.my - y0, f = Math.exp(-(dx * dx + dy * dy) / 26000), w = Math.sin(x0 * .012 + u * .6) * Math.cos(y0 * .014 - u * .45); set(x0 + dx * f * .34 + w * 3, y0 + dy * f * .34 + w * 5, .9 + f * 1.5, .22 + f * .75 + w * .08, -1); },
  /* a small orb with a loose horizon under it */
  duo(p, S, u) { if (p.c < .6) return SHAPES.orb(p, S, u); const v = p.b * 2 - 1; set(p.a * S.w, S.hy + S.hh * (.03 * Math.sin(p.a * 7 + u * .5) + .44 * Math.sign(v) * Math.abs(v) ** 2.6) + Math.sin(u * .7 + p.a * 20) * 3, mix(.6, 1.6, p.y * .5 + .5), mix(.2, .8, 1 - Math.abs(v))); },
  /* the outline and the insides of one of her screens: where the light goes just before the real picture fills in */
  glass(p, S, u, i) { const n = S.pts.length / 2, j = (Math.sin(u * 1.3 + p.a * 40) * .8); if (p.c < .74 && n) { const k = i % n; set(S.x + S.pts[k * 2] * S.fw + j, S.y + S.pts[k * 2 + 1] * S.fh + j * .6, mix(.8, 1.9, p.a), mix(.45, 1, p.b)); } else if (p.c < .9) { const L = 2 * (S.fw + S.fh); let d = p.a * L, x, y; if (d < S.fw) { x = d; y = 0; } else if ((d -= S.fw) < S.fh) { x = S.fw; y = d; } else if ((d -= S.fh) < S.fw) { x = S.fw - d; y = S.fh; } else { x = 0; y = S.fh - (d - S.fw); } set(S.x + x, S.y + y, 1.7, .95); } else { const a = p.a * TAU + u * .06, r = 1.08 + p.b * .34; set(S.x + S.fw / 2 + Math.cos(a) * S.fw * .5 * r, S.y + S.fh / 2 + Math.sin(a) * S.fh * .56 * r, mix(.6, 1.6, p.b), .4 * (1 - p.b) + .1); } },
  /* loose on the left, settled flat on the right; S.k is how settled the whole line is */
  settle(p, S, u) { const x = p.a, v = p.b * 2 - 1, loose = (1 - x) ** 1.6 * (1 - S.k); set(x * S.w, S.y + S.hh * (Math.sign(v) * v * v * (.03 + .46 * loose)) + Math.sin(u * .9 + x * 18) * 6 * loose, mix(.6, 1.9, p.c), mix(.95, .3, Math.abs(v))); },
  stone(p, S, u) { const near = p.c < .74, t = u * mix(.5, .16, p.b) + p.a * TAU, r = near ? S.r * (.25 + .75 * Math.cbrt(p.b)) : S.r * mix(2.2, 6.5, p.b); near ? set(S.x + p.x * r, S.y + p.y * r, 1.5, .85) : set(S.x + Math.cos(t) * r, S.y + Math.sin(t) * r * .3, mix(.7, 1.7, p.a), mix(.55, .12, p.b)); }
};
const RED = '#E0332A';
/* Points close to the eye are out of focus: a soft disc, drawn once and reused */
let blur = null; const soften = () => { if (blur) return blur; blur = ['255,255,255', '224,51,42'].map(c => { const v = document.createElement('canvas'); v.width = v.height = 48; const x = v.getContext?.('2d'); if (!x) return null; const g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, `rgba(${c},.95)`); g.addColorStop(.3, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return v; }); return blur; };
/* from and to are [shape name, its settings]; t is 0 to 1 between them; birth runs 0 to 1 on load; middle() is drawn between the far points and the near ones */
const draw = (c, W, H, from, to, t, u, { birth = 1, gather = 0, count = N, middle, fade = 1 } = {}) => {
  c.clearRect(0, 0, W, H); const fa = SHAPES[from[0]], fb = SHAPES[to[0]], A = from[1], B = to[1], sets = [0, 1].map(() => ({ w: [[], [], [], []], r: [[], []], s: [[], []] }));
  for (let i = 0; i < Math.min(count, N); i++) {
    const p = P[i]; let x, y, s, l, z;
    if (t <= 0) { fa(p, A, u, i); [x, y, s, l, z] = o; } else if (t >= 1) { fb(p, B, u, i); [x, y, s, l, z] = o; }
    else { fa(p, A, u, i); const ax = o[0], ay = o[1], as = o[2], al = o[3], az = o[4]; fb(p, B, u, i); const k = soft(clamp(t * 1.5 - p.c * .5)), arc = Math.sin(k * Math.PI); x = mix(ax, o[0], k) + arc * (p.a - .5) * W * .12; y = mix(ay, o[1], k) + arc * (p.b - .5) * H * .2; s = mix(as, o[2], k); l = mix(al, o[3], k); z = mix(az, o[4], k); }
    if (birth < 1) { const k = out(clamp(birth * 1.7 - p.c * .7)), far = 1 + (1 - k) * (1.6 + p.a * 2); x = (x - W / 2) * far + W / 2; y = (y - H / 2) * far + H / 2; l *= k; }
    if (gather > 0) { const k = soft(clamp(gather * 1.4 - p.b * .4)); x = mix(x, W / 2, k * .82); y = mix(y, H / 2, k * .82); }
    l *= fade; if (l < .03 || y < -14 || y > H + 14 || x < -14 || x > W + 14) continue;
    const set = sets[z >= 0 ? 1 : 0]; if (s > 1.95) set.s[p.red ? 1 : 0].push(x, y, s, l); else p.red ? set.r[l > .5 ? 1 : 0].push(x, y, s * 1.1) : set.w[l > .7 ? 3 : l > .4 ? 2 : l > .18 ? 1 : 0].push(x, y, s);
  }
  const dots = (a, col, al) => { if (!a.length) return; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); for (let i = 0; i < a.length; i += 3) { const s = a[i + 2]; if (s < .8) c.rect(a[i] - s * .85, a[i + 1] - s * .85, s * 1.7, s * 1.7); else { c.moveTo(a[i] + s, a[i + 1]); c.arc(a[i], a[i + 1], s, 0, TAU); } } c.fill(); };
  const side = q => { dots(q.w[0], '#fff', .13); dots(q.w[1], '#fff', .32); dots(q.w[2], '#fff', .6); dots(q.w[3], '#fff', .95); dots(q.r[0], RED, .45); dots(q.r[1], RED, 1); const b = soften(); q.s.forEach((a, k) => { if (!b[k]) return; for (let i = 0; i < a.length; i += 4) { const s = a[i + 2] * 2.7; c.globalAlpha = a[i + 3] * .85; c.drawImage(b[k], a[i] - s, a[i + 1] - s, s * 2, s * 2); } }); c.globalAlpha = 1; };
  side(sets[0]); middle?.(c); side(sets[1]);
};
const glow = (c, x, y, r, a) => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(215,38,30,${.75 * a})`); g.addColorStop(.35, `rgba(215,38,30,${.2 * a})`); g.addColorStop(1, 'rgba(215,38,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = a; c.fillStyle = '#D7261E'; c.beginPath(); c.arc(x, y, r * .16, 0, TAU); c.fill(); c.globalAlpha = 1; };
return { make, draw, glow, clamp, mix, soft, get count() { return N; } };
})();
