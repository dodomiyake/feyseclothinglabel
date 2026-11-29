// BIGGER THAN WHAT PEOPLE SAY · Metheues — watercolor & light worship video, painted in code · 1920×1080 · window.render(t) is deterministic
'use strict';
(() => {
const W = 1920, H = 1080, WW = 4800;
const cv = document.getElementById('c'), c = cv.getContext('2d');
const mk = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, d) => clamp((t - a) / d), eout = k => 1 - Math.pow(1 - k, 3), eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, ss = k => k * k * (3 - 2 * k);
const rng = C80.rng;
const INK = '#3A2A20', INK2 = '#6B5443', GOLD = '#C9922E', GOLD2 = '#E8B54A', BLUE = '#4F7FB0', PAPER = '#F2EADA';
let TM, PLAN;

// ---------------- paper ----------------
let PAPERC, GRAIN;
function vnoise(R, n) { const a = Array.from({ length: n + 2 }, R); return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(a[i % (n + 1)], a[(i + 1) % (n + 1)], u); }; }
function makePaper() {
  PAPERC = mk(W, H); const g = PAPERC.getContext('2d'), R = rng(5);
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  for (let o = 0; o < 3; o++) { const s = [220, 90, 30][o]; for (let i = 0; i < (W / s) * (H / s) * 2; i++) { g.fillStyle = R() < 0.5 ? `rgba(120,90,50,${0.012 + o * 0.006})` : `rgba(255,252,240,${0.03})`; g.beginPath(); g.arc(R() * W, R() * H, s * (0.4 + R() * 0.6), 0, 7); g.fill(); } }
  g.lineWidth = 0.7; for (let i = 0; i < 3500; i++) { const x = R() * W, y = R() * H, a = R() * 6.28, l = 4 + R() * 14; g.strokeStyle = `rgba(110,80,50,${0.05 + R() * 0.06})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + 3, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.1); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,60,30,0.16)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  GRAIN = mk(512, 512); const gg = GRAIN.getContext('2d'), im = gg.createImageData(512, 512); for (let i = 0; i < im.data.length; i += 4) { const n = 128 + (R() - .5) * 60; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0);
}

// ---------------- brush: ribbon strokes with flying-white bristles, and pooled washes ----------------
function ribbon(g, pts, w, col, a, seed, prof = 'brush', p = 1) {
  const R = rng(seed), n = pts.length; if (n < 2 || p <= 0) return; const m = Math.max(2, Math.floor(n * p));
  const nz = vnoise(R, 40), L = [], Rr = [];
  for (let i = 0; i < m; i++) { const [x, y] = pts[i], [x2, y2] = pts[Math.min(n - 1, i + 1)], [x0, y0] = pts[Math.max(0, i - 1)], dx = x2 - x0, dy = y2 - y0, d = Math.hypot(dx, dy) || 1, k = i / (n - 1);
    const pf = prof === 'tip' ? Math.sin(Math.PI * k) : prof === 'even' ? 1 : prof === 'leaf' ? Math.sin(Math.PI * k) ** 0.6 : Math.min(1, k * 6) * (1 - 0.6 * k * k);
    const ww = w * pf * (0.78 + 0.44 * nz(k * 30)); L.push([x - dy / d * ww / 2, y + dx / d * ww / 2]); Rr.push([x + dy / d * ww / 2, y - dx / d * ww / 2]); }
  g.save(); g.globalAlpha = a * 0.58; g.fillStyle = col; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill();
  const nb = 3 + Math.floor(R() * 6); g.strokeStyle = col; g.lineCap = 'round';
  for (let b = 0; b < nb; b++) { const off = (R() - .5) * 0.9, end = 0.6 + R() * 0.4; g.globalAlpha = a * (0.3 + R() * 0.55); g.lineWidth = 1 + R() * w * 0.08; g.setLineDash([4 + R() * 30, 2 + R() * 10]);
    g.beginPath(); for (let i = 0; i < Math.floor(m * end); i++) { const x = lerp(L[i][0], Rr[i][0], 0.5 + off), y = lerp(L[i][1], Rr[i][1], 0.5 + off); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.restore(); }
function wash(g, poly, col, a, seed, jit = 6) { const R = rng(seed); g.save(); g.fillStyle = col;
  for (let pass = 0; pass < 3; pass++) { g.globalAlpha = a / 3 + 0.02; g.beginPath(); poly.forEach(([x, y], i) => { const jx = x + (R() - .5) * jit * 2, jy = y + (R() - .5) * jit * 2; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); g.closePath(); g.fill(); }
  g.restore(); }
function ridge(R, x0, x1, base, amp, step = 40, rough = 0.5) { const pts = [], nz = vnoise(R, 60), nz2 = vnoise(R, 200); for (let x = x0; x <= x1; x += step) { const k = (x - x0) / (x1 - x0); pts.push([x, base - amp * (0.55 * nz(k * 8) + rough * 0.45 * nz2(k * 40))]); } return pts; }
function hband(g, y0, y1, col, a, seed) { const R = rng(seed); for (let y = y0; y < y1; y += 36) { const pts = []; for (let x = -60; x <= g.canvas.width + 60; x += 80) pts.push([x, y + (R() - .5) * 10]); ribbon(g, pts, 70, col, a, seed + y, 'even'); } }

// ---------------- painted world (sprites painted once; revealed and panned live) ----------------
const SP = {};
function sprite(name, w, h, paint) { const k = mk(w, h); paint(k.getContext('2d'), w, h); SP[name] = k; }
function skyBands(g, w, h, cols, seed) { const n = cols.length; cols.forEach((col, i) => hband(g, (i / n) * h * 0.9 - 30, ((i + 1) / n) * h * 0.9 + 40, col, 0.55, seed + i * 7)); }
function cloudsW(g, w, y0, n, seed, col, edge) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * w, y = y0 + R() * 140, s = 120 + R() * 220, poly = [];
  for (let a = 0; a < 6.3; a += 0.3) poly.push([x + Math.cos(a) * s * (1 + 0.25 * Math.sin(a * 3 + i)), y + Math.sin(a) * s * 0.28 * (1 + 0.3 * Math.cos(a * 2 + i))]);
  wash(g, poly, col, 0.5, seed + i, 10); const top = poly.filter(p => p[1] < y).sort((a, b) => a[0] - b[0]); ribbon(g, top, 8, edge, 0.35, seed + i + 99, 'tip'); } }
function paintWorld() {
  sprite('skyDawn', WW, H, (g, w, h) => { skyBands(g, w, h, ['#B9CBDC', '#D8DCDA', '#F0DDBE', '#F1C99A', '#EDB088'], 11); cloudsW(g, w, 180, 22, 13, '#E7BFA8', '#C99A88'); });
  sprite('skyGold', WW, H, (g, w, h) => { skyBands(g, w, h, ['#E9D7AE', '#F3D592', '#F2C06A', '#EFA25C', '#E98F5E'], 17); cloudsW(g, w, 150, 22, 19, '#F6D9A2', '#D9A15A'); });
  sprite('skyDusk', WW, H, (g, w, h) => { skyBands(g, w, h, ['#33406A', '#4B4F7E', '#7A6694', '#B88698', '#E3A889'], 23); const R = rng(29);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,248,230,${0.4 + R() * 0.6})`; g.beginPath(); g.arc(R() * w, R() * h * 0.55, 0.8 + R() * 1.6, 0, 7); g.fill(); } cloudsW(g, w, 380, 14, 31, '#8C6E92', '#5E4C76'); });
  const R = rng(41);
  sprite('far', WW, H, (g, w, h) => { const p = ridge(R, -100, w + 100, 640, 260, 40, 0.6); wash(g, [...p, [w + 100, h], [-100, h]], '#A9BCCB', 0.55, 43, 5); ribbon(g, p, 10, '#7F95AA', 0.35, 44, 'even'); hband(g, 620, 700, PAPER, 0.5, 45); });
  sprite('mid', WW, H, (g, w, h) => { const p = ridge(R, -100, w + 100, 760, 300, 40, 0.5); wash(g, [...p, [w + 100, h], [-100, h]], '#7F94A8', 0.6, 47, 6); ribbon(g, p, 12, '#5F7486', 0.4, 48, 'even');
    // the mountain the singer climbs: a tall peak at x≈2400
    const pk = []; for (let x = 1900; x <= 2900; x += 25) { const k = (x - 1900) / 1000; pk.push([x, 760 - 520 * Math.sin(Math.PI * k) ** 1.4 + (R() - .5) * 14]); } wash(g, [...pk, [2900, h], [1900, h]], '#6E8398', 0.65, 49, 6); ribbon(g, pk, 12, '#4D6074', 0.45, 50, 'even');
    hband(g, 740, 820, PAPER, 0.45, 51); });
  sprite('near', WW, H, (g, w, h) => { const p = ridge(R, -100, w + 100, 900, 120, 60, 0.3); wash(g, [...p, [w + 100, h], [-100, h]], '#9DB07A', 0.7, 53, 8); wash(g, [...p.map(([x, y]) => [x, y + 60]), [w + 100, h], [-100, h]], '#6E8E52', 0.5, 54, 8);
    // lake under the dawn
    wash(g, [[300, 905], [1500, 895], [1600, 960], [250, 975]], '#9FB4C4', 0.6, 55, 6); for (let y = 910; y < 970; y += 12) ribbon(g, [[340, y], [1520, y + 4]], 6, '#7E98AC', 0.35, 56 + y, 'even');
    for (let i = 0; i < 520; i++) { const x = R() * w, y = 900 + R() * 170, l = 18 + R() * 40; ribbon(g, [[x, y], [x + (R() - .5) * 14, y - l]], 4, R() < 0.5 ? '#5E7E44' : '#4E6E3C', 0.5, 600 + i, 'tip'); } });
  sprite('flowers', WW, H, (g, w, h) => { const R2 = rng(61); for (let i = 0; i < 900; i++) { const x = R2() * w, y = 920 + R2() * 160, s = 5 + R2() * 9, col = R2() < 0.55 ? '#E8B54A' : R2() < 0.6 ? '#D9632E' : '#EFE3C8'; for (let k = 0; k < 5; k++) { const a = k * 1.26 + R2(); wash(g, [[x, y], [x + Math.cos(a) * s, y + Math.sin(a) * s * 0.7], [x + Math.cos(a + 0.6) * s, y + Math.sin(a + 0.6) * s * 0.7]], col, 0.55, 700 + i * 5 + k, 1); } } });
  sprite('valley', W + 400, H, (g, w, h) => { const R3 = rng(71); wash(g, [[-50, 80], [700, 760], [w / 2, 900], [w / 2 - 300, h], [-50, h]], '#6E8398', 0.6, 72, 8); wash(g, [[w + 50, 60], [w - 700, 760], [w / 2, 900], [w / 2 + 300, h], [w + 50, h]], '#5F7486', 0.6, 73, 8);
    for (let i = 0; i < 6; i++) hband(g, 640 + i * 60, 700 + i * 60, PAPER, 0.25, 74 + i); ribbon(g, [[w / 2 - 40, 1080], [w / 2 + 30, 940], [w / 2 - 20, 860]], 90, '#9FB4C4', 0.5, 80, 'leaf'); });
}
// camera over the world: cx = position along the world, z = zoom, cy = vertical offset
function world(sky, cx, z = 1, cy = 0, layers = ['far', 'mid', 'near'], par = { far: 0.3, mid: 0.6, near: 1, flowers: 1 }) {
  const lay = (img, f, sy = 0) => { c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2 + cy * f + sy); const x = clamp(cx * f, 0, img.width - W); c.drawImage(img, -x, 0); c.restore(); };
  lay(SP[sky], 0.12, 0); for (const l of layers) lay(SP[l], par[l] ?? 1);
}
function mist(k, dir = 1, col = PAPER) { // a paper-coloured mist band with a wavy edge sweeping across: k 0→1
  if (k <= 0 || k >= 1) return; const x = lerp(-W * 0.4, W * 1.4, k), R = rng(9); c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = col; c.globalAlpha = 0.97; c.beginPath();
  c.moveTo(dir > 0 ? x : W - x, -20); for (let y = 0; y <= H + 40; y += 40) c.lineTo((dir > 0 ? x : W - x) + Math.sin(y * 0.013 + 1) * 70 + (R() - .5) * 30, y); c.lineTo(dir > 0 ? -W : 2 * W, H + 40); c.lineTo(dir > 0 ? -W : 2 * W, -20); c.fill(); c.restore();
  const g = c.createLinearGradient(x - 300, 0, x + 300, 0); g.addColorStop(0, 'rgba(242,234,218,0)'); g.addColorStop(0.5, 'rgba(242,234,218,0.9)'); g.addColorStop(1, 'rgba(242,234,218,0)'); c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function revealWipe(k, draw, seed = 3) { // brush-edge reveal from left to right
  if (k <= 0) return; if (k >= 1) return draw(); const R = rng(seed), x = lerp(-200, W + 200, k); c.save(); c.beginPath(); c.moveTo(-10, -10);
  for (let y = -10; y <= H + 40; y += 30) c.lineTo(x + Math.sin(y * 0.02 + seed) * 60 + (R() - .5) * 40, y); c.lineTo(-10, H + 40); c.closePath(); c.clip(); c.save(); c.globalCompositeOperation = 'source-over'; c.drawImage(PAPERC, 0, 0); c.restore(); draw(); c.restore(); }

// ---------------- light ----------------
function sun(x, y, r, a = 1, rays = 1, t = 0) { c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, `rgba(255,240,200,${0.95 * a})`); g.addColorStop(0.25, `rgba(250,210,130,${0.55 * a})`); g.addColorStop(1, 'rgba(250,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (rays > 0) { const R = rng(7); for (let i = 0; i < 18; i++) { const an = i * Math.PI / 9 + t * 0.03 + R() * 0.1, wdt = 0.04 + R() * 0.05, len = 2200; c.globalAlpha = 0.14 * a * rays;
    c.fillStyle = '#FFE7B0'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an - wdt) * len, y + Math.sin(an - wdt) * len); c.lineTo(x + Math.cos(an + wdt) * len, y + Math.sin(an + wdt) * len); c.fill(); } }
  c.globalAlpha = a; c.fillStyle = '#FFF6DC'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
function goldWord(s, x, y, size, k, opt = {}) { // painted gold title: revealed left to right like a brush, with a soft bloom
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'source-over'; c.font = `${opt.italic === false ? '' : 'italic '}600 ${size}px 'Cormorant Garamond'`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (size * 0.03) + 'px';
  const tw = c.measureText(s).width, rk = eout(clamp(k / (opt.dur || 1.2))); c.beginPath(); c.rect(x - tw / 2 - 40, y - size, (tw + 80) * rk, size * 2); c.clip();
  c.shadowColor = 'rgba(255,200,90,0.85)'; c.shadowBlur = size * 0.35; c.fillStyle = GOLD2; c.globalAlpha = opt.a ?? 1; c.fillText(s, x, y); c.shadowBlur = 0;
  const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#F6D27A'); g.addColorStop(0.5, '#C9922E'); g.addColorStop(1, '#9A6A1E'); c.fillStyle = g; c.fillText(s, x, y);
  c.restore(); }
function note(s, x, y, size, k, opt = {}) { // handwritten ink note with a growing leader line
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = opt.a ?? 1; c.font = `500 ${size}px Caveat`; c.textAlign = opt.align || 'center'; c.textBaseline = 'middle';
  const tw = c.measureText(s).width, x0 = opt.align === 'left' ? x : x - tw / 2, rk = clamp(k / (0.06 * s.length + 0.3));
  if (opt.to) { const [tx, ty] = opt.to, lk = clamp(k / 0.5); c.strokeStyle = INK2; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + tw / 2, y + size * 0.45); c.lineTo(lerp(x0 + tw / 2, tx, lk), lerp(y + size * 0.45, ty, lk)); c.stroke(); }
  c.beginPath(); c.rect(x0 - 10, y - size, tw * rk + 20, size * 2); c.clip();
  c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = 'rgba(242,234,218,0.85)'; c.strokeText(s, x, y); c.fillStyle = opt.col || INK; c.fillText(s, x, y); c.restore(); }

// ---------------- the singer, painted: the cel drawing is rendered offscreen, then laid down as watercolor ----------------
const CHAR = mk(1400, 1600), cc = CHAR.getContext('2d');
function painted(draw, x, y, s, reveal = 1, seed = 1) {
  cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, 1400, 1600); cc.save(); cc.translate(700, 560); draw(cc); cc.restore();
  const put = () => { c.save(); c.translate(x, y); c.scale(s, s); c.translate(-700, -560);
    c.globalAlpha = 0.35; c.filter = 'blur(3px) saturate(0.85)'; c.drawImage(CHAR, 0, 0);            // bleed
    c.globalAlpha = 0.94; c.globalCompositeOperation = 'source-over'; c.filter = 'saturate(0.85) contrast(0.95) brightness(1.08)'; c.drawImage(CHAR, 0, 0);
    c.globalAlpha = 0.25; c.globalCompositeOperation = 'multiply'; c.filter = 'blur(1.5px) brightness(0.55)'; c.drawImage(CHAR, 1.5, 1.5); // pooled darker edges
    c.restore(); };
  if (reveal >= 1) return put();
  const R = rng(seed); c.save(); c.beginPath(); const yy = y + lerp(700, -700, reveal) * s; c.moveTo(-10, H + 10); // paints in from the feet up
  for (let xx = -10; xx <= W + 40; xx += 30) c.lineTo(xx, yy + Math.sin(xx * 0.02 + seed) * 50 * s + (R() - .5) * 30); c.lineTo(W + 40, H + 10); c.closePath(); c.clip(); put(); c.restore();
}
function singing(t) { // mouth shape while a line is being sung
  const L = TM.lines.find(l => t >= l.t0 && t <= l.t1 + 0.1); if (!L || L.sec === 'intro' || L.sec === 'outro') return 0; const f = Math.floor(t * 7); return [1, 2, 1, 3, 2, 1][f % 6]; }
const blink = t => (t % 4.3) > 4.18 ? 1 : 0;
function bust(t, o = {}) { return g => C80.bust(g, { set: 'dawn', turn: 0.25, bottom: 820, expr: 'cool', mouth: o.closedEyes ? Math.min(singing(t), 2) : singing(t), blink: o.closedEyes ? 1 : blink(t), ...o }); }
const WORSHIP = { lsh: -2.55, lel: -0.35, rsh: 2.55, rel: 0.35, lhip: -0.08, lkn: 0.02, rhip: 0.08, rkn: -0.02 };
const OPEN = { lsh: -1.0, lel: -0.9, rsh: 1.0, rel: 0.9, lhip: -0.08, lkn: 0, rhip: 0.08, rkn: 0 };
function body(t, pose, o = {}) { const sway = Math.sin(t * Math.PI * 2 * (TM.bpm / 60) / 4) * 0.025; return g => C80.body(g, { ...pose, lean: sway, lsh: pose.lsh + sway * 2, rsh: pose.rsh + sway * 2 }, { set: 'dawn', turn: 0.15, expr: 'cool', mouth: Math.min(singing(t), 2), blink: o.closedEyes ? 1 : blink(t), ...o }); }
function backFig(t) { return g => { const P = C80.pal('dawn'), L = C80.L;
  const jk = () => L(g, [[-70, 200], [-210, 230, -270, 330], [-250, 720], [250, 720], [270, 330, 210, 230], [70, 200]]); C80.cel(g, jk, P.jk, P.jkS, P.jkH, P.jkL, P, { d: 40 });
  const legs = () => { g.rect(-150, 700, 120, 380); g.rect(30, 700, 120, 380); }; C80.cel(g, legs, P.jeans, P.jeansS, null, P.jkL, P, { d: 20 });
  const nk = () => L(g, [[-60, 120], [-64, 230], [64, 230], [60, 120]]); C80.cel(g, nk, P.skin, P.skinS, null, P.skinL, P, { d: 20 });
  const hd = () => { g.ellipse(0, 0, 122, 140, 0, 0, 7); }; C80.cel(g, hd, P.hair, P.hairL, P.hairH, P.hairL, P, { d: 12 });
  const R = rng(5); g.save(); g.beginPath(); g.ellipse(0, 0, 122, 140, 0, 0, 7); g.clip(); for (let i = 0; i < 260; i++) { const xx = (R() - .5) * 250, yy = (R() - .5) * 280, r = 3 + R() * 3, a0 = R() * 6.28; g.strokeStyle = R() < clamp((Math.abs(xx) - 70) / 50) * 0.8 ? P.grey : P.hairH; g.lineWidth = 2; g.beginPath(); g.arc(xx, yy, r, a0, a0 + 3.4); g.stroke(); } g.restore();
  for (const sd of [-1, 1]) { const ear = () => { g.ellipse(sd * 120, 10, 16, 30, 0, 0, 7); }; C80.cel(g, ear, P.skin, P.skinS, null, P.skinL, P, { d: 8 }); } }; }
function backWorship(t) { return g => { // from behind with hands lifted
  const P = C80.pal('dawn'); for (const sd of [-1, 1]) { g.save(); g.strokeStyle = P.jkL; g.lineWidth = 76; g.lineCap = 'round'; g.beginPath(); g.moveTo(sd * 190, 290); g.lineTo(sd * 300, 60); g.lineTo(sd * 330, -160); g.stroke(); g.strokeStyle = P.jk; g.lineWidth = 64; g.stroke(); g.restore();
    const h = () => { g.ellipse(sd * 334, -200, 32, 40, 0, 0, 7); }; C80.cel(g, h, P.skin, P.skinS, P.skinH, P.skinL, P, { d: 8 }); }
  backFig(t)(g); }; }
function choir(t, n, seed, col = '#6E8398', y0 = H) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = (i + 0.5 + (R() - .5) * 0.5) * W / n, s = 0.6 + R() * 0.4, up = 0.6 + 0.4 * Math.sin(t * 0.9 + i), y = y0 - 10 - R() * 40;
  wash(c, [[x - 60 * s, y], [x - 46 * s, y - 230 * s], [x, y - 260 * s], [x + 46 * s, y - 230 * s], [x + 60 * s, y]], col, 0.5, seed + i, 3);
  c.save(); c.fillStyle = col; c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y - 300 * s, 40 * s, 0, 7); c.fill(); c.restore();
  if (R() < 0.75) for (const sd of [-1, 1]) ribbon(c, [[x + sd * 40 * s, y - 220 * s], [x + sd * (70 + 20 * up) * s, y - (330 + 90 * up) * s]], 26 * s, col, 0.55, seed + i * 3 + sd, 'even'); } }
function birds(t, n, seed) { const R = rng(seed); c.save(); c.strokeStyle = INK2; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = (R() * W + t * (40 + R() * 40)) % (W + 200) - 100, y = 160 + R() * 300 + Math.sin(t * 1.3 + i) * 10, f = Math.sin(t * 7 + i * 2) * 8, s = 10 + R() * 10;
    c.beginPath(); c.moveTo(x - s, y - f); c.quadraticCurveTo(x - s / 2, y - s / 2 - f, x, y); c.quadraticCurveTo(x + s / 2, y - s / 2 - f, x + s, y - f); c.stroke(); } c.restore(); }
function drops(t, n, seed) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * W, y = (R() * H + t * (300 + R() * 200)) % (H + 40) - 20; wash(c, [[x, y - 14], [x + 6, y + 4], [x, y + 10], [x - 6, y + 4]], BLUE, 0.6, seed + i + Math.floor(t * 3), 1); } }

// ---------------- shots ----------------
const at = (arr, t) => Math.max(0, arr.filter(x => t >= x - 0.15).length - 1);
function intro(t) { const P = PLAN;
  revealWipe(pr(t, 1.2, 5.5), () => world('skyDawn', 300 + t * 6, 1.04, 0, []), 1);
  revealWipe(pr(t, 5.5, 5), () => world('skyDawn', 300 + t * 6, 1.04, 0, ['far']), 2);
  revealWipe(pr(t, 9, 5), () => world('skyDawn', 300 + t * 6, 1.04, 0, ['far', 'mid', 'near']), 3);
  sun(W * 0.64, lerp(H * 0.78, H * 0.42, eio(pr(t, 8, 18))), 60, pr(t, 7, 4), pr(t, 13, 6), t);
  const tk = 1 - pr(t, 17, 2.5); c.save(); c.globalAlpha = tk; goldWord('Bigger Than What People Say', W / 2, H * 0.36, 104, t - 3.2, { dur: 2.2 }); c.restore();
  note('Metheues', W / 2, H * 0.5, 64, (t - P.name + 0.2) * (tk > 0 ? 1 : 0), { a: tk }); note('Metheues Music', W / 2, H * 0.58, 46, (t - P.music + 0.2) * (tk > 0 ? 1 : 0), { col: INK2, a: tk });
  if (t > 15) painted(backFig(t), W * 0.36, H * 0.66, 0.42, eout(pr(t, 15.5, 3)), 4);
}
function verse1(t) { const P = PLAN, v = P.v1, i = at(v, t), k = t - v[i];
  world('skyDawn', 700 + (t - 26) * 30, 1.06, 0); sun(W * 0.8, H * 0.32, 64, 1, 0.6, t);
  const zoom = i >= 6 ? lerp(0.95, 1.2, eio(pr(t, v[6], 6))) : 0.95;
  painted(bust(t, { closedEyes: i === 2 || i >= 6, look: -0.4 }), W * 0.32, H * 0.34 + (zoom - 0.95) * 200, zoom, eout(pr(t, 26.0, 1.6)), 5);
  if (i === 2 || i === 6) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(W * 0.32, H * 0.55, 50, W * 0.32, H * 0.55, 560); g.addColorStop(0, `rgba(255,220,150,${0.55 * eout(clamp(k / 1.2))})`); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  if (i === 0) { for (let j = 0; j < 4; j++) note('?', W * (0.6 + j * 0.08), H * (0.3 + (j % 2) * 0.12) - k * 14, 70, k - j * 0.3, { a: 1 - pr(k, 2.4, 1) }); }
  if (i === 1) note('words…', W * 0.68, H * 0.36, 64, k, { a: 1 - pr(k, 0.8, 1.2) });
  if (i === 3) { const NM = ['Provider', 'Healer', 'Saviour', 'King', 'Friend']; NM.forEach((s, j) => note(s, W * (0.56 + (j % 3) * 0.14), H * (0.22 + Math.floor(j / 3) * 0.18), 52, k - j * 0.2, { col: INK2, a: 1 - pr(k, 1.4, 0.8) })); goldWord('more than every name', W * 0.7, H * 0.46, 64, k - 0.3); }
  if (i === 4) note('“my Provider”', W * 0.7, H * 0.3, 70, k, { to: [W * 0.8, H * 0.38] });
  if (i === 5) note('“they say You always save”', W * 0.7, H * 0.3, 60, k);
  if (i === 7) { goldWord('closer', W * 0.72, H * 0.36, 110, k); }
  mist(pr(t, P.ch1[0][0] - 0.9, 1.0), 1, '#FFF4DE');
}
function chorusShot(t, blk, v, n) { // one chorus round: 7 (or 5) lines
  const k0 = t - blk[0], lines = TM.lines.filter(l => Math.abs(l.t0 - blk[0]) < 20 && l.t0 >= blk[0] - 0.05).slice(0, blk.length), li = at(blk, t), cur = lines[li]?.text || '';
  const sky = 'skyGold', cx = [1500, 2000, 1600, 2200, 1900][v % 5] + k0 * 18, wide = v === 4;
  world(sky, cx, wide ? 0.98 : 1.04, 0, v % 2 ? ['far', 'mid', 'near', 'flowers'] : ['far', 'mid', 'near']);
  sun(wide ? W * 0.5 : W * 0.76, H * (wide ? 0.4 : 0.2), wide ? 90 : 70, 1, 1, t);
  if (v === 3) choir(t, 9, 81, '#8A7A9A');
  if (wide) { painted(backWorship(t), W * 0.5, H * 0.7, 0.32, 1, 6); choir(t, 12, 83, '#9A8AA6'); }
  else if (li <= 2 || cur.includes('glorious')) painted(body(t, WORSHIP, { closedEyes: true }), W * 0.5, H * 0.42, 0.62, eout(clamp(k0 / 1.2)), 7);
  else painted(bust(t, { closedEyes: !cur.includes('wonderful'), look: -0.2 }), W * 0.5, H * 0.44, 0.86, 1, 8);
  const jl = lines.findIndex(l => l.text === 'Jehovah'); if (jl >= 0 && t >= blk[jl] - 0.2) goldWord('Jehovah', W * 0.5, H * (wide ? 0.16 : 0.1), wide ? 170 : 130, t - blk[jl] + 0.2, { dur: 0.9 });
  const gl = lines.findIndex(l => l.text === 'You are glorious'); if (gl >= 0 && t >= blk[gl] - 0.1) goldWord('glorious', W * 0.2, H * 0.34, 96, t - blk[gl] + 0.1, { dur: 0.8 });
  const wl = lines.findIndex(l => l.text === 'You are wonderful'); if (wl >= 0 && t >= blk[wl] - 0.1) goldWord('wonderful', W * 0.8, H * 0.34, 96, t - blk[wl] + 0.1, { dur: 0.8 });
  if (cur.includes('my God') || cur.includes('oh-oh')) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,225,160,${0.25 * Math.sin(Math.PI * clamp((t - blk[li]) / 2.2))})`; c.fillRect(0, 0, W, H); c.restore(); }
  revealWipe(1, () => {}, 1);
}
function gap1(t) { const P = PLAN, k = t - P.gap1[0]; world('skyDawn', 2600 + k * 40, 1.02, 0, ['far', 'mid', 'near']); revealWipe(eout(pr(k, 0.2, 2.5)), () => world('skyDawn', 2600 + k * 40, 1.02, 0, ['flowers']), 7);
  sun(W * 0.55, H * 0.3, 70, 1, 0.8, t); birds(t, 9, 3); painted(backFig(t), W * 0.5, H * 0.64, 0.44, 1, 9); mist(pr(t, P.gap1[1] - 0.9, 0.9), -1, '#FFF4DE'); }
function gap2(t) { const P = PLAN, k = t - P.gap2[0], dk = pr(k, 0.5, 6);
  world('skyGold', 2300 + k * 20, 1.0, 0, ['far', 'mid', 'near']); revealWipe(eio(dk), () => world('skyDusk', 2300 + k * 20, 1.0, 0, ['far', 'mid', 'near']), 11);
  sun(W * 0.5, lerp(H * 0.3, H * 0.82, eio(dk)), 66, 1 - dk * 0.7, 0.5 * (1 - dk), t); painted(backFig(t), W * 0.5, H * 0.64, 0.44, 1, 10); }
function verse2(t) { const P = PLAN, v = P.v2, i = at(v, t), k = t - v[i];
  if (i <= 4) { world('skyDusk', 2600 + (t - v[0]) * 22, 1.06, 0);
    if (i <= 1) { const S = ['story', 'whisper', 'they say…', 'have you heard', 'they said']; S.forEach((s, j) => note(s, ((j * 430 + (t - v[0]) * 70) % (W + 300)) - 150, H * (0.2 + (j % 3) * 0.14), 50, t - v[0] - j * 0.3, { col: '#F4E8D0' })); painted(bust(t, { look: 0.4, set: 'dusk' }), W * 0.5, H * 0.36, 0.9, 1, 12); }
    if (i === 2) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(W * 0.5, 0, W * 0.5, H); g.addColorStop(0, `rgba(255,215,140,${0.7 * eout(clamp(k / 1.5))})`); g.addColorStop(1, 'rgba(255,215,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(W * 0.42, 0); c.lineTo(W * 0.58, 0); c.lineTo(W * 0.7, H); c.lineTo(W * 0.3, H); c.fill(); c.restore();
      painted(body(t, OPEN, { closedEyes: true, set: 'dawn' }), W * 0.5, H * 0.44, 0.6, 1, 13); goldWord('grace', W * 0.5, H * 0.12, 110, k); }
    if (i === 3) { painted(bust(t, { look: 0.2 }), W * 0.34, H * 0.34, 0.9, 1, 14); note('“Almighty”', W * 0.72, H * 0.32, 80, k, { col: '#F4E8D0', to: [W * 0.8, H * 0.12] }); }
    if (i === 4) { drops(t, 40, 21); painted(g => C80.head(g, { set: 'dusk', turn: 0.2, expr: 'cool', blink: 1, mouth: Math.min(singing(t), 2) }), W * 0.5, H * 0.5, 1.5, 1, 15);
      const ty = H * 0.5 + 0 + eout(clamp(k / 1.6)) * 120; wash(c, [[W * 0.5 + 95, ty - 18], [W * 0.5 + 108, ty + 6], [W * 0.5 + 95, ty + 18], [W * 0.5 + 82, ty + 6]], BLUE, 0.85, 3, 1); } }
  else if (i <= 6) { const vk = pr(t, v[5], v[7] - v[5]); c.save(); c.translate(-200, lerp(-60, 0, vk)); c.drawImage(SP.valley, 0, 0); c.restore(); world('skyDusk', 2600, 1.0, lerp(380, 0, eio(vk)), []);
    if (i === 5) { c.drawImage(SP.valley, -200, 0); note('in the valley', W * 0.5, H * 0.2, 70, k, { col: INK }); painted(backFig(t), W * 0.5, H * 0.78, 0.3, 1, 16); }
    else { world('skyDusk', 2400, 1.0, 0, ['far', 'mid']); painted(backWorship(t), W * 0.5, 80, 0.15, eout(clamp(k / 1)), 17); note('on the mountain', W * 0.5, H * 0.86, 70, k, { col: '#F4E8D0' }); } }
  else { const dawnK = pr(t, v[9], 3); world('skyDusk', 2400 - 960, 0.95, 0, ['far', 'mid', 'near']); revealWipe(eout(dawnK), () => world('skyGold', 2400 - 960, 0.95, 0, ['far', 'mid', 'near']), 19); sun(W * 0.5, lerp(H * 0.8, H * 0.32, eio(dawnK)), 70, dawnK, dawnK, t);
    painted(bust(t, { closedEyes: i === 9, look: -0.3 }), W * 0.5, H * 0.38, 0.86, 1, 18);
    if (i === 7) ['phrase', 'title', 'name', 'word'].forEach((s, j) => note(s, W * (0.18 + j * 0.22), H * 0.2, 54, k - j * 0.15, { col: '#F4E8D0', a: 1 - pr(k, 1.2 + j * 0.15, 0.8) }));
    if (i === 8) ['King', 'Lord', 'Mighty', 'Holy', 'Rock', 'Shepherd'].forEach((s, j) => note(s, W * (0.12 + j * 0.15), H * (0.14 + (j % 2) * 0.06), 26, k - j * 0.1, { col: '#F4E8D0' }));
    if (i === 9) goldWord('the power of Your name', W * 0.5, H * 0.13, 92, k); }
}
function outro(t) { const P = PLAN, k = t - P.outro, dk = pr(k, 4, 18);
  world('skyGold', 1700 + k * 12, 1.04, 0, ['far', 'mid', 'near', 'flowers']); sun(W * 0.74, lerp(H * 0.36, H * 0.72, eio(dk)), 70, 1 - dk * 0.4, 0.8 - dk * 0.5, t);
  painted(backFig(t), W * 0.5, H * 0.68, 0.4, 1, 20); birds(t, 6, 9);
  goldWord('Bigger Than What People Say', W / 2, H * 0.24, 88, t - (P.outroName - 1.5), { dur: 2 });
  note('Metheues', W / 2, H * 0.38, 64, t - P.outroName + 0.2); note('Metheues Music', W / 2, H * 0.46, 44, t - P.outroMusic + 0.2, { col: INK2 });
  const fade = pr(t, P.end - 9, 7); if (fade > 0) { c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = eio(fade); c.drawImage(PAPERC, 0, 0); c.restore(); }
  if (t > P.end - 2.6) { c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = pr(t, P.end - 2.6, 0.8) * (1 - pr(t, P.end - 0.6, 0.6)); c.font = "italic 500 34px 'Cormorant Garamond'"; c.fillStyle = INK2; c.textAlign = 'center'; c.fillText('Metheues Music', W / 2, H / 2); c.restore(); }
}
function shot(t) { const P = PLAN;
  if (t < P.v1[0] - 0.4) return intro(t);
  if (t < P.ch1[0][0] - 0.1) return verse1(t);
  if (t < P.gap1[0]) return chorusShot(t, P.ch1[0], 0, 1);
  if (t < P.ch1[1][0] - 0.1) return gap1(t);
  if (t < P.gap2[0]) return chorusShot(t, P.ch1[1], 1, 1);
  if (t < P.v2[0] - 0.2) return gap2(t);
  if (t < P.ch2[0][0] - 0.1) return verse2(t);
  if (t < P.ch2[1][0] - 0.1) return chorusShot(t, P.ch2[0], 2, 2);
  if (t < P.ch2[2][0] - 0.1) return chorusShot(t, P.ch2[1], 3, 2);
  if (t < P.outro) return chorusShot(t, P.ch2[2], 4, 2);
  return outro(t);
}

// ---------------- subtitles on the paper ----------------
function subtitle(t) { const L = TM.lines; let cur = null;
  for (let i = 0; i < L.length; i++) { const end = Math.min((L[i + 1]?.t0 ?? 999) - 0.05, L[i].t1 + 1.0); if (t >= L[i].t0 - 0.15 && t < end) { cur = L[i]; break; } }
  if (!cur || cur.sec === 'intro' || cur.sec === 'outro') return;
  const a = clamp((t - cur.t0 + 0.15) / 0.3); c.save(); c.globalAlpha = a; c.font = "italic 600 54px 'Cormorant Garamond'"; c.textAlign = 'center'; c.lineJoin = 'round';
  c.lineWidth = 12; c.strokeStyle = 'rgba(242,234,218,0.85)'; c.strokeText(cur.text, W / 2, H - 70); c.fillStyle = 'rgba(58,42,32,0.9)'; c.fillText(cur.text, W / 2, H - 70); c.restore(); }

function render(t) {
  t = clamp(t, 0, TM.duration - 1e-3);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.drawImage(PAPERC, 0, 0);
  c.save(); c.globalCompositeOperation = 'multiply'; shot(t); c.restore();
  // paper grain through everything, then the lyrics on the paper
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.35; const p = c.createPattern(GRAIN, 'repeat'); c.fillStyle = p; c.fillRect(0, 0, W, H); c.restore();
  subtitle(t);
}
window.render = render;
fetch('timing.json').then(r => r.json()).then(j => { TM = j; PLAN = j.plan; window.DUR = j.duration; })
  .then(() => Promise.all(["italic 600 46px 'Cormorant Garamond'", "600 46px 'Cormorant Garamond'", "italic 500 34px 'Cormorant Garamond'", '500 50px Caveat'].map(f => document.fonts.load(f))))
  .then(() => document.fonts.ready).then(() => { makePaper(); paintWorld(); render(0); window.READY = true; });
})();
