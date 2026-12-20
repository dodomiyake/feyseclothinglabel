// JINGLE BELLS · Metheues — claymation Christmas music video. Deterministic render(t).
(() => {
'use strict';
const W = 1920, H = 1080;
const TM = window.TIMING, DUR = TM.dur, BP = 60 / TM.bpm, PH0 = TM.beats[0];
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const back = k => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const on2 = t => Math.floor(t * 12) / 12;                 // stop-motion: animate on twos (12 poses a second)
const beatI = t => Math.floor((t - PH0) / BP);
const pulse = t => Math.exp(-((((t - PH0) % BP) + BP) % BP) * 8);
let FR = 0;                                              // current stop-motion frame, for clay "boil"

const C = { red: '#C8322E', red2: '#9E2422', green: '#2E8A4E', green2: '#1F6438', gold: '#E9B83A', snow: '#F4F1EA', snow2: '#D9DCE6', sky: '#7DB3E0', sky2: '#CFE3F1',
  dusk1: '#3C3570', dusk2: '#E89A6B', night: '#16204A', night2: '#3A4C86', wood: '#8A5530', wood2: '#5E3A20', brown: '#7B4A2C', bay: '#8E4A26', cream: '#F3E3C3',
  ink: '#2A1D18', blue: '#3D6FB6', pink: '#E87A97', purple: '#6E4C9E', window: '#FFD27A', skin: '#7A4A2E', skin2: '#C98E64', hat: '#2F2A35' };

// ---------------- clay texture ----------------
const FING = mk(256, 256); { const g = FING.getContext('2d'), im = g.createImageData(256, 256), R = rng(3);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4, cx = x - 128, cy = y - 128, r = Math.hypot(cx, cy);
    const v = 128 + Math.sin(r * 0.55 + Math.atan2(cy, cx) * 0.3) * 14 + (R() - .5) * 40; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
const FINGP = ctx.createPattern(FING, 'repeat');
// the same texture as light/dark specks with transparency, safe to paint 'source-atop' on cut-out drawings
const FINGA = mk(256, 256); { const s0 = FING.getContext('2d').getImageData(0, 0, 256, 256), g = FINGA.getContext('2d'), im = g.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const v = s0.data[i] - 128, c = v > 0 ? 255 : 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = c; im.data[i + 3] = Math.min(255, Math.abs(v) * 3.2); } g.putImageData(im, 0, 0); }
const FINGAP = ctx.createPattern(FINGA, 'repeat');
const LET = mk(400, 400), lg = LET.getContext('2d');
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; } return `rgb(${r | 0},${g | 0},${b | 0})`; };
// a lump of clay: soft cast shadow, rounded light from the top-left, a darker rim and fingerprint texture
function clay(g, path, col, o = {}) {
  const b = o.bbox || [0, 0, W, H], [x, y, w, h] = b, j = o.still ? 0 : 1.4, R = rng(FR * 131 + (x | 0) * 7 + (y | 0));
  g.save(); g.translate((R() - .5) * j, (R() - .5) * j);
  g.beginPath(); path(g);
  if (o.shadow !== false) { g.shadowColor = 'rgba(40,25,30,.35)'; g.shadowBlur = o.sb ?? 22; g.shadowOffsetX = 6; g.shadowOffsetY = o.sy ?? 12; }
  const gr = g.createRadialGradient(x + w * .3, y + h * .25, 2, x + w * .45, y + h * .5, Math.max(w, h) * .85);
  gr.addColorStop(0, shade(col, .28)); gr.addColorStop(.55, col); gr.addColorStop(1, shade(col, -.28)); g.fillStyle = gr; g.fill();
  g.shadowColor = 'transparent';
  g.save(); g.clip(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .28; g.fillStyle = FINGP; g.fillRect(x - 20, y - 20, w + 40, h + 40); g.restore();
  if (o.rim !== false) { g.lineWidth = 3; g.strokeStyle = shade(col, -.35); g.globalAlpha = .55; g.stroke(); }
  g.restore();
}
const P = {
  rect: (x, y, w, h, r = 18) => g => g.roundRect(x, y, w, h, r),
  ell: (x, y, rx, ry, a = 0) => g => g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2),
  poly: pts => g => { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); },
  blob: (cx, cy, r, seed, n = 12, wob = .1) => g => { const R = rng(seed), pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; pts.push([cx + Math.cos(a) * r * (1 + (R() - .5) * wob), cy + Math.sin(a) * r * (1 + (R() - .5) * wob)]); }
    g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } },
};
const cl = (g, kind, args, col, o = {}) => { const bb = kind === 'ell' ? [args[0] - args[2], args[1] - args[3], args[2] * 2, args[3] * 2] : kind === 'blob' ? [args[0] - args[2], args[1] - args[2], args[2] * 2, args[2] * 2] : args.slice(0, 4);
  clay(g, P[kind](...args), col, { bbox: bb, ...o }); };

// ---------------- clay letters ----------------
function clayWord(g, text, x, y, size, cols, t, t0, o = {}) {
  if (t < t0) return; g.save(); g.font = `700 ${size}px Fredoka`; g.textBaseline = 'alphabetic';
  const ws = [...text].map(ch => g.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0) + (text.length - 1) * size * .02; let cx = x - tw / 2;
  [...text].forEach((ch, i) => { const k = clamp((t - t0 - i * (o.stag ?? .05)) / .45); if (k <= 0 || ch === ' ') { cx += ws[i] + size * .02; return; }
    const col = Array.isArray(cols) ? cols[i % cols.length] : cols, R = rng(FR * 17 + i + (x | 0)), j = 1.2, bob = o.bounce ? Math.sin((t - PH0) / BP * Math.PI + i * .6) * size * .04 : 0;
    const dy = (1 - back(k)) * -size * .9, rot = (o.tilt ?? .06) * Math.sin(i * 1.7 + (o.seed || 0));
    // build the letter on a small offscreen card so the texture only lands on the clay
    const L = Math.min(400, Math.ceil(size * 1.5)); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.clearRect(0, 0, L, L);
    lg.font = `700 ${size}px Fredoka`; lg.textBaseline = 'alphabetic'; const ox = (L - ws[i]) / 2, oy = L * .78;
    lg.fillStyle = shade(col, -.32); lg.fillText(ch, ox + 3, oy + 5);
    const gr = lg.createLinearGradient(0, oy - size * .8, 0, oy); gr.addColorStop(0, shade(col, .3)); gr.addColorStop(1, col); lg.fillStyle = gr; lg.fillText(ch, ox, oy);
    lg.globalCompositeOperation = 'source-atop'; lg.globalAlpha = .35; lg.fillStyle = FINGAP; lg.fillRect(0, 0, L, L);
    g.save(); g.translate(cx + ws[i] / 2 + (R() - .5) * j, y + dy + bob + (R() - .5) * j); g.rotate(rot);
    g.shadowColor = 'rgba(40,25,30,.4)'; g.shadowBlur = 18; g.shadowOffsetX = 5; g.shadowOffsetY = 10;
    g.drawImage(LET, 0, 0, L, L, -L / 2, -oy, L, L);
    g.restore(); cx += ws[i] + size * .02; });
  g.restore();
}

// ---------------- sets ----------------
function sky(g, a, b) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
const SETS = {
  day: { sky: [C.sky, C.sky2], hill: '#E9EEF6', hill2: '#DCE4F0', light: 0 },
  dusk: { sky: [C.dusk1, C.dusk2], hill: '#E8D9E3', hill2: '#CDBCD6', light: .25 },
  night: { sky: [C.night, C.night2], hill: '#B9C3E0', hill2: '#9AA6CC', light: .55 },
};
// a felt-and-clay backdrop: sky, painted card stars/moon, rolling snow hills, pines
function backdrop(g, t, set, o = {}) {
  const S = SETS[set]; sky(g, ...S.sky); const tt = on2(t), sp = o.speed ?? 0;
  if (set !== 'day') { const R = rng(4); g.fillStyle = 'rgba(255,245,210,.9)'; for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * 520, r = 1.5 + R() * 3; g.beginPath(); g.arc(x, y, r * (0.7 + 0.3 * Math.sin(tt * 3 + i)), 0, 6.283); g.fill(); } }
  if (set === 'night') cl(g, 'ell', [1560, 170, 70, 70], '#F6EFC8', { still: 1, sb: 40, sy: 0 });
  if (set === 'day') { cl(g, 'ell', [1600, 160, 80, 80], '#FFE08A', { still: 1, sy: 0, sb: 50 }); [[300, 150, 1], [900, 110, .8], [1300, 220, .9]].forEach(([x, y, s], i) => { const xx = ((x - tt * 12 * (i + 1)) % (W + 400) + W + 400) % (W + 400) - 200; cl(g, 'blob', [xx, y, 70 * s, 50 + i], '#FFFFFF', { sy: 4 }); cl(g, 'blob', [xx + 70 * s, y + 10, 55 * s, 60 + i], '#FFFFFF', { sy: 4 }); }); }
  // far hills
  hills(g, tt * sp * .15, 640, 70, S.hill2, 11); pines(g, tt * sp * .3, 680, .7, S.light, 21);
  if (o.village) village(g, tt * sp * .3, o.village, S.light);
  hills(g, tt * sp * .55, 780, 50, S.hill, 13);
  if (o.trees !== false) pines(g, tt * sp * .8, 860, 1.1, S.light, 31, 5);
}
function hills(g, off, y, amp, col, seed) {
  const R = rng(seed), ph = [R() * 6, R() * 6], L = 2400, x0 = -((off % L) + L) % L;
  clay(g, q => { q.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 40) { const u = (x - x0) / L * 6.283; q.lineTo(x, y + Math.sin(u * 2 + ph[0]) * amp + Math.sin(u * 5 + ph[1]) * amp * .35); } q.lineTo(W + 20, H + 20); q.closePath(); }, col, { bbox: [0, y - amp, W, H - y + amp], still: 1, sb: 30, sy: -6 });
}
function pine(g, x, y, s, light) {
  cl(g, 'rect', [x - 10 * s, y - 20 * s, 20 * s, 40 * s, 6], C.wood2);
  for (let i = 0; i < 3; i++) { const w = (90 - i * 22) * s, yy = y - 30 * s - i * 46 * s; clay(g, P.poly([[x - w, yy], [x, yy - 80 * s], [x + w, yy]]), C.green, { bbox: [x - w, yy - 80 * s, w * 2, 80 * s] });
    clay(g, P.poly([[x - w * .6, yy - 28 * s], [x, yy - 80 * s], [x + w * .6, yy - 28 * s]]), C.snow, { bbox: [x - w * .6, yy - 80 * s, w * 1.2, 52 * s], shadow: false }); }
}
function pines(g, off, y, s, light, seed, n = 9) { const R = rng(seed), L = 2400;
  for (let i = 0; i < n * 2; i++) { const bx = R() * L; let x = ((bx - off) % L + L) % L - 200; if (x > W + 200) continue; pine(g, x, y + R() * 20, s * (.8 + R() * .4), light); } }
function house(g, x, y, s, col, light, seed) {
  cl(g, 'rect', [x - 90 * s, y - 120 * s, 180 * s, 120 * s, 10], col);
  clay(g, P.poly([[x - 115 * s, y - 112 * s], [x, y - 210 * s], [x + 115 * s, y - 112 * s]]), C.red2, { bbox: [x - 115 * s, y - 210 * s, 230 * s, 100 * s] });
  clay(g, P.poly([[x - 118 * s, y - 108 * s], [x, y - 214 * s], [x + 118 * s, y - 108 * s], [x + 100 * s, y - 100 * s], [x, y - 190 * s], [x - 100 * s, y - 100 * s]]), C.snow, { bbox: [x - 118 * s, y - 214 * s, 236 * s, 110 * s], shadow: false });
  for (const wx of [-48, 48]) { cl(g, 'rect', [x + (wx - 22) * s, y - 92 * s, 44 * s, 44 * s, 6], light > .1 ? C.window : '#BFD6E8', { sb: light > .1 ? 30 : 10 }); }
  cl(g, 'rect', [x - 18 * s, y - 50 * s, 36 * s, 50 * s, 8], C.wood);
}
function village(g, off, n, light) { const cols = ['#D9A56B', '#B9765A', '#8FA6C9', '#C98E9A', '#9DBA8A'], L = 2400;
  for (let i = 0; i < n; i++) { let x = ((i * 520 + 160 - off) % L + L) % L - 200; if (x > W + 200) continue; house(g, x, 700, .95, cols[i % 5], light, i); } }
function snowfall(g, t, n = 90, sp = 1) { const tt = on2(t), R = rng(8); g.fillStyle = '#FFFFFF';
  for (let i = 0; i < n; i++) { const x0 = R() * W, s = 3 + R() * 6, v = (40 + R() * 60) * sp, y = ((R() * H + tt * v) % (H + 40)) - 20, x = x0 + Math.sin(tt * .8 + i) * 20;
    g.globalAlpha = .85; g.beginPath(); g.arc(x, y, s, 0, 6.283); g.fill(); } g.globalAlpha = 1; }
function ground(g, y, col = C.snow) { clay(g, q => q.rect(-20, y, W + 40, H - y + 20), col, { bbox: [0, y, W, H - y], still: 1, shadow: false }); }

// ---------------- horse, sleigh, clay people ----------------
function horse(g, x, y, s, t, o = {}) {
  const tt = on2(t), gal = o.still ? 0 : tt * (o.gait ?? 9), col = o.col || C.bay, thin = o.thin ? .72 : 1;
  g.save(); g.translate(x, y + (o.still ? 0 : Math.abs(Math.sin(gal)) * -10 * s)); g.scale(s * (o.flip ? -1 : 1), s);
  // legs (behind body)
  const leg = (lx, ph) => { const a = o.still ? 0 : Math.sin(gal + ph) * .5; g.save(); g.translate(lx, 20); g.rotate(a); cl(g, 'rect', [-11, 0, 22 * thin, 110, 10], shade(col, -.12)); cl(g, 'rect', [-13, 100, 26, 16, 6], C.ink); g.restore(); };
  leg(-80, 0); leg(-50, 2.2); leg(70, 1.1); leg(100, 3.3);
  cl(g, 'ell', [10, 0, 130, 62 * thin], col);
  // tail with bells (bobtail)
  const tw = o.still ? 0 : Math.sin(tt * 10) * .35; g.save(); g.translate(-128, -20); g.rotate(-.5 + tw); cl(g, 'ell', [-30, 0, 38, 16], C.ink); g.restore();
  if (o.bells !== false) for (let i = 0; i < 5; i++) { const bx = -100 + i * 55, by = -30 + Math.abs(i - 2) * 6; cl(g, 'ell', [bx, by + 46 * thin, 11, 11], C.gold, { sb: 6, sy: 3 }); }
  cl(g, 'rect', [-100, -10, 220, 16, 6], C.red2, { sb: 4, sy: 3 });           // harness strap
  // neck + head
  g.save(); g.translate(110, -20); g.rotate(.6 + (o.still ? 0 : Math.sin(gal) * .08));
  cl(g, 'rect', [-26, -120, 60, 130, 26], col);
  cl(g, 'rect', [-44, -128, 26, 118, 12], C.ink);                              // mane
  g.restore();
  g.save(); g.translate(170, -120); g.rotate(.35 + (o.sad ? .35 : 0));
  cl(g, 'ell', [20, 0, 62, 34], col); cl(g, 'ell', [62, 8, 24, 22], shade(col, .15));
  cl(g, 'ell', [-8, -36, 10, 20], col); cl(g, 'ell', [10, -8, 7, 7], C.ink, { shadow: false }); g.fillStyle = '#fff'; g.beginPath(); g.arc(12, -10, 2.4, 0, 6.283); g.fill();
  g.restore();
  g.restore();
}
function sleigh(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  // runners
  g.lineCap = 'round'; g.strokeStyle = shade(C.gold, -.2); g.lineWidth = 12; g.beginPath(); g.moveTo(-190, 60); g.lineTo(170, 60); g.quadraticCurveTo(240, 60, 230, 0); g.stroke();
  for (const sx of [-130, 90]) cl(g, 'rect', [sx - 6, 20, 12, 40, 4], shade(C.gold, -.2), { sb: 4 });
  // back panel + body
  clay(g, q => { q.moveTo(-200, 30); q.lineTo(-200, -120); q.quadraticCurveTo(-200, -170, -150, -165); q.lineTo(-120, -160); q.lineTo(-110, -40); q.lineTo(120, -40); q.quadraticCurveTo(210, -60, 200, -130); q.quadraticCurveTo(250, -60, 200, 30); q.closePath(); }, o.col || C.red, { bbox: [-200, -170, 450, 200] });
  cl(g, 'rect', [-190, -12, 380, 14, 6], C.gold, { sb: 4, sy: 3 });
  g.restore();
}
// generic clay doll (passengers, villagers, the gent, the girls)
function doll(g, x, y, s, t, o = {}) {
  const tt = on2(t), hop = o.hop ? Math.abs(Math.sin((t - PH0) / BP * Math.PI + (o.ph || 0))) * 18 : 0;
  g.save(); g.translate(x, y - hop); g.scale(s * (o.flip ? -1 : 1), s); g.rotate(o.rot || 0);
  const coat = o.coat || C.blue, arm = o.arms ?? (o.wave ? -2.2 + Math.sin(tt * 8) * .4 : .3);
  if (!o.bust) { cl(g, 'rect', [-34, 60, 26, 80, 10], C.hat); cl(g, 'rect', [8, 60, 26, 80, 10], C.hat); }
  for (const [sx, a] of [[-48, -arm], [48, o.wave ? arm : arm]]) { g.save(); g.translate(sx, -40); g.rotate(sx < 0 ? -a : a); cl(g, 'rect', [-13, 0, 26, 90, 12], shade(coat, -.1)); cl(g, 'ell', [0, 92, 14, 14], o.skin || C.skin2); g.restore(); }
  clay(g, P.poly([[-55, -60], [55, -60], [70, 80], [-70, 80]]), coat, { bbox: [-70, -60, 140, 140] });
  cl(g, 'rect', [-58, -70, 116, 26, 12], o.scarf || C.red);
  cl(g, 'ell', [0, -118, 48, 52], o.skin || C.skin2);
  g.fillStyle = C.ink; for (const ex of [-17, 17]) { g.beginPath(); g.ellipse(ex, -124, 6, o.laugh ? 2.5 : 7, 0, 0, 6.283); g.fill(); }
  g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); if (o.laugh || o.open) { g.fillStyle = '#5A1E1E'; g.ellipse(0, -96, 16, 11 + (o.laugh ? Math.abs(Math.sin(tt * 14)) * 5 : 0), 0, 0, 6.283); g.fill(); } else { g.arc(0, -104, 14, .3, Math.PI - .3); g.stroke(); }
  cl(g, 'ell', [-24, -108, 9, 6], C.pink, { shadow: false, rim: false }); cl(g, 'ell', [24, -108, 9, 6], C.pink, { shadow: false, rim: false });
  if (o.tophat) { cl(g, 'rect', [-52, -170, 104, 16, 6], C.hat); cl(g, 'rect', [-34, -250, 68, 86, 8], C.hat); cl(g, 'rect', [-34, -186, 68, 12, 3], C.red2, { shadow: false }); }
  else if (o.bonnet) { clay(g, q => q.arc(0, -126, 58, Math.PI * 1.02, Math.PI * 1.98), o.bonnet, { bbox: [-58, -184, 116, 60] }); cl(g, 'ell', [44, -150, 14, 14], C.snow); }
  else { clay(g, q => q.arc(0, -128, 52, Math.PI, 0), o.cap || C.green, { bbox: [-52, -180, 104, 52] }); cl(g, 'ell', [0, -182, 16, 16], C.snow); }
  g.restore();
}

// ---------------- the hero in clay ----------------
const CHC = mk(1400, 1800), chg = CHC.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, point: { lsh: 0.22, lel: -0.25, rsh: 2.75, rel: 0.15 },
  open: { lsh: -1.6, lel: -0.2, rsh: 1.6, rel: 0.2 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 }, shrug: { lsh: -1.1, lel: 1.3, rsh: 1.1, rel: -1.3 },
  D: [{ lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, { lsh: -1.2, lel: -1.2, rsh: 2.4, rel: 0.6 }, { lsh: -2.4, lel: -0.6, rsh: 1.2, rel: 1.2 }, { lsh: -0.6, lel: -1.4, rsh: 0.6, rel: 1.4 }],
};
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.t1 && l.sec !== 'intro' && l.sec !== 'outro');
function hero(g, x, feetY, height, t, o = {}) {
  const tt = on2(t);
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.2;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(tt * 6) % 4] : 0, blink = o.blink ?? ((tt % 3.7) > 3.55 ? 1 : 0);
  const ho = { set: 'day', turn: o.turn ?? 0.15, expr: o.expr || (sing ? 'grin' : 'smile'), mouth, blink, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 980 });
  else {
    let pose = o.pose || POSE.stand;
    if (pose === 'dance') { const b = beatI(t); pose = { ...POSE.D[((b % 4) + 4) % 4], lhip: -0.18, lkn: 0.22 * (b % 2), rhip: 0.18, rkn: -0.22 * ((b + 1) % 2), bob: (b % 2) * 14 }; }
    if (pose === 'walk') { const ph = tt * 5; pose = { lsh: 0.35 * Math.sin(ph), lel: -0.4, rsh: -0.35 * Math.sin(ph), rel: 0.4, lhip: 0.3 * Math.sin(ph), lkn: -0.2, rhip: -0.3 * Math.sin(ph), rkn: -0.2, bob: Math.abs(Math.sin(ph)) * -8 }; }
    C80.body(chg, pose, ho);
  }
  API_LW.v = 1; chg.restore();
  // clay finish on the drawing: soft top-left light, rounded shade, fingerprint texture
  chg.save(); chg.globalCompositeOperation = 'source-atop';
  const gr = chg.createRadialGradient(520, 300, 40, 700, 900, 1100); gr.addColorStop(0, 'rgba(255,240,220,.22)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,20,20,.28)');
  chg.fillStyle = gr; chg.fillRect(0, 0, 1400, 1800); chg.globalAlpha = .3; chg.fillStyle = chg.createPattern(FINGA, 'repeat'); chg.fillRect(0, 0, 1400, 1800); chg.restore();
  const s = height / 1280, R = rng(FR * 7 + (x | 0)); g.save(); g.translate(x + (R() - .5) * 1.5, feetY + (R() - .5) * 1.5); if (o.flip) g.scale(-1, 1); g.rotate(o.rot || 0); g.scale(s, s); g.translate(-700, -1600);
  g.save(); g.shadowColor = 'rgba(40,25,30,.4)'; g.shadowBlur = 40; g.shadowOffsetX = 14; g.shadowOffsetY = 26; g.drawImage(CHC, 0, 0); g.restore();
  g.drawImage(CHC, 0, 0); g.restore();
}
// hero (+ passengers) riding the sleigh pulled by the horse; x is the sleigh centre
function ride(g, x, y, s, t, o = {}) {
  horse(g, x + 640 * s, y - 146 * s, s * 1.5, t, { thin: o.thin, sad: o.sad, gait: o.gait });
  g.save(); g.strokeStyle = C.wood2; g.lineWidth = 9 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 200 * s, y - 30 * s); g.lineTo(x + 500 * s, y - 150 * s); g.stroke(); g.restore();
  // passengers sit behind the sleigh front
  if (o.lady) doll(g, x - 80 * s, y - 70 * s, s * .8, t, { coat: C.purple, bonnet: C.pink, scarf: C.gold, wave: o.ladyWave, bust: 1, laugh: o.laugh });
  if (o.girls) { doll(g, x - 150 * s, y - 70 * s, s * .75, t, { coat: C.pink, bonnet: C.purple, scarf: C.gold, bust: 1, open: 1 }); doll(g, x + 160 * s, y - 70 * s, s * .75, t, { coat: C.green, bonnet: C.red, scarf: C.snow, bust: 1, open: 1 }); }
  if (o.gent) doll(g, x + 10 * s, y - 70 * s, s * .85, t, { coat: C.hat, tophat: 1, scarf: C.red, bust: 1, laugh: o.gentLaugh, arms: -1.4 });
  else hero(g, x + (o.lady ? 70 : 10) * s, y + 130 * s, 760 * s, t, { mode: 'bust', expr: o.expr, turn: .3 });
  sleigh(g, x, y, s, t, { col: o.sleighCol });
}

// ---------------- scenes ----------------
const S = {};
const Y = C.gold, R_ = C.red, G_ = C.green;
S.title = (g, t) => {
  backdrop(g, t, 'dusk', { village: 4 }); ground(g, 930);
  clayWord(g, 'JINGLE', 960, 300, 200, [R_, G_, Y], t, 1.0, { stag: .09, seed: 1, bounce: 1 });
  clayWord(g, 'BELLS', 960, 500, 220, [G_, Y, R_], t, 2.4, { stag: .09, seed: 2, bounce: 1 });
  bells(g, 470, 300, 1, t, 3.4); bells(g, 1450, 300, 1, t, 3.6);
  g.save(); g.globalAlpha = 1 - clamp((t - 17.6) / 1.2);
  if (t > 8.5) clayWord(g, 'VIBES AND BELLS', 960, 640, 70, C.cream, t, 8.66, { stag: .03 });
  if (t > 12.6) clayWord(g, 'METHEUES', 960, 750, 90, [C.blue, C.purple], t, 12.82, { stag: .05 });
  g.restore();
  if (t > 14.6 && t < 19) clayWord(g, 'GIDDEM!', 1500, 820, 110, R_, t, 14.74, { stag: .04, tilt: .15 });
  if (t > 18) { const k = eio(pr(t, 18, 11)); ride(g, -700 + k * 1700, 960, .62, t, { expr: 'smile' }); }
  snowfall(g, t, 80);
};
function bells(g, x, y, s, t, t0) { if (t < t0) return; const k = back(pr(t, t0, .5)), sw = Math.sin((t - PH0) / BP * Math.PI) * .35; g.save(); g.translate(x, y - 160 * (1 - k)); g.scale(s, s);
  cl(g, 'rect', [-60, -120, 120, 26, 10], R_); for (const [bx, a] of [[-40, sw], [40, -sw]]) { g.save(); g.translate(bx, -100); g.rotate(a);
    clay(g, q => { q.moveTo(-40, 90); q.quadraticCurveTo(-38, 10, 0, 6); q.quadraticCurveTo(38, 10, 40, 90); q.quadraticCurveTo(0, 104, -40, 90); q.closePath(); }, Y, { bbox: [-40, 6, 80, 98] }); cl(g, 'ell', [0, 98, 12, 12], shade(Y, -.25)); g.restore(); }
  cl(g, 'ell', [-26, -112, 30, 18, -.4], G_); cl(g, 'ell', [26, -112, 30, 18, .4], G_); cl(g, 'ell', [0, -110, 12, 12], R_); g.restore(); }
// generic riding shot through the landscape
S.ride = (g, t, k, a) => {
  backdrop(g, t, a.set || 'day', { speed: a.speed ?? 220, village: a.village, trees: a.trees }); ground(g, a.gy ?? 960);
  const s = a.s ?? .75, x = a.x ?? 760 + (a.drift ? (t - a.t0) * a.drift : 0);
  ride(g, x, a.y ?? 950, s, t, a);
  if (a.notes) notes(g, t, a.t0, x + 100, 420);
  if (a.word) clayWord(g, a.word, a.wx ?? 960, a.wy ?? 230, a.ws ?? 130, a.wc || [R_, G_, Y], t, a.t0 + (a.wd ?? .2), { stag: .05, bounce: 1 });
  // snow spray behind the runners
  const R = rng(FR); g.fillStyle = '#fff'; for (let i = 0; i < 18; i++) { g.globalAlpha = .7; g.beginPath(); g.arc(x - 200 * s - R() * 180, (a.y ?? 950) + 40 * s - R() * 60, 4 + R() * 8, 0, 6.283); g.fill(); } g.globalAlpha = 1;
  snowfall(g, t, a.snow ?? 70, 1.4);
};
function notes(g, t, t0, x, y) { for (let i = 0; i < 5; i++) { const k = ((t - t0) * .5 + i / 5) % 1, nx = x + Math.sin(k * 9 + i) * 80 + i * 40 - 80, ny = y - k * 300;
  g.save(); g.globalAlpha = 1 - k; g.translate(nx, ny); cl(g, 'ell', [0, 0, 18, 14, -.4], [R_, G_, Y, C.blue][i % 4], { sb: 8 }); cl(g, 'rect', [12, -70, 8, 70, 3], [R_, G_, Y, C.blue][i % 4], { sb: 6 }); g.restore(); } }
// hero on foot in the snow, plus optional props
S.foot = (g, t, k, a) => {
  backdrop(g, t, a.set || 'day', { village: a.village, speed: a.speed ?? 0 }); ground(g, 930);
  if (a.fx) a.fx(g, t, a);
  if (a.hero !== false) hero(g, a.hx ?? 960, a.hy ?? 960, a.hh ?? 640, t, { pose: a.pose || POSE.stand, mode: a.mode, expr: a.expr, rot: a.rot, flip: a.flip });
  if (a.fx2) a.fx2(g, t, a);
  if (a.word) clayWord(g, a.word, a.wx ?? 960, a.wy ?? 230, a.ws ?? 130, a.wc || [R_, G_, Y], t, a.t0 + (a.wd ?? .2), { stag: .05, bounce: 1 });
  snowfall(g, t, a.snow ?? 70);
};
// close-up of the hero (bust), laughing / telling the story
S.close = (g, t, k, a) => {
  if (a.fire) { sky(g, '#4A2A22', '#2A1814'); cl(g, 'rect', [120, 300, 600, 640, 20], '#8A7B70', { still: 1 }); cl(g, 'rect', [200, 560, 440, 380, 30], '#1E120E', { still: 1 });
    const tt = on2(t); for (let i = 0; i < 5; i++) cl(g, 'blob', [320 + i * 50, 840 - Math.abs(Math.sin(tt * 6 + i)) * 50, 46 - Math.abs(i - 2) * 8, i + FR % 3, 9, .35], i % 2 ? '#F7A23A' : '#E8532E', { sb: 40, sy: 0 });
    cl(g, 'rect', [0, 930, W, 160, 0], C.wood2, { still: 1, shadow: false }); }
  else { backdrop(g, t, a.set || 'day', { village: a.village }); ground(g, 930); }
  hero(g, a.hx ?? 1160, H + 60, 1000, t, { mode: 'bust', expr: a.expr, turn: a.turn ?? .2 });
  if (a.word) clayWord(g, a.word, a.wx ?? 560, a.wy ?? 300, a.ws ?? 120, a.wc || [R_, G_, Y], t, a.t0 + (a.wd ?? .3), { stag: .05, bounce: 1 });
  snowfall(g, t, a.fire ? 0 : 50);
};
// chorus stage: big clay JINGLE BELLS, dancing hero and villagers, a Christmas tree
S.party = (g, t, k, a) => {
  backdrop(g, t, a.set || 'night', { village: 4 }); ground(g, 930);
  tree(g, a.treeX ?? 1560, 930, 1, t);
  for (let i = 0; i < 4; i++) doll(g, 260 + i * 260 + (i > 1 ? 560 : 0), 940, .8, t, { hop: 1, ph: i, coat: [C.blue, C.purple, C.green, C.red][i], cap: [C.red, C.green, C.gold, C.blue][i], wave: i % 2, arms: i % 2 ? undefined : -2.4 });
  hero(g, 960, 960, 600, t, { pose: 'dance' });
  clayWord(g, a.word || 'JINGLE BELLS', 960, 230, a.ws ?? 150, [R_, G_, Y], t, a.t0 + .05, { stag: .05, bounce: 1 });
  bells(g, 260, 320, .9, t, a.t0 + .3);
  snowfall(g, t, 60);
};
function tree(g, x, y, s, t) { cl(g, 'rect', [x - 26 * s, y - 70 * s, 52 * s, 80 * s, 10], C.wood2);
  for (let i = 0; i < 4; i++) { const w = (220 - i * 45) * s, yy = y - 60 * s - i * 110 * s; clay(g, P.poly([[x - w, yy], [x, yy - 170 * s], [x + w, yy]]), i % 2 ? C.green : C.green2, { bbox: [x - w, yy - 170 * s, w * 2, 170 * s] }); }
  const tt = on2(t), R = rng(5); for (let i = 0; i < 18; i++) { const lv = Math.floor(R() * 4), w = (220 - lv * 45) * s * .8, bx = x + (R() - .5) * 2 * w * (1 - R() * .4), by = y - 80 * s - lv * 110 * s - R() * 60 * s;
    const on = (Math.floor(tt * 3) + i) % 3 !== 0; cl(g, 'ell', [bx, by, 13 * s, 13 * s], [R_, Y, C.blue, C.pink][i % 4], { sb: on ? 26 : 6, sy: 0 }); }
  clay(g, P.poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 28 : 64, an = -Math.PI / 2 + i * Math.PI / 5; return [x + Math.cos(an) * r * s, y - 520 * s + Math.sin(an) * r * s]; })), Y, { bbox: [x - 64 * s, y - 584 * s, 128 * s, 128 * s], sb: 40 });
}
// the outro wall of titles
S.credits = (g, t, k, a) => {
  backdrop(g, t, 'night', { village: 4 }); ground(g, 930); tree(g, 1720, 930, .95, t);
  clayWord(g, 'VIBES AND BELLS', 700, 220, 100, [R_, G_, Y], t, 226.68, { stag: .04, bounce: 1 });
  clayWord(g, 'METHEUES', 700, 400, 170, [C.blue, C.purple, C.pink], t, 230.36, { stag: .06, bounce: 1 });
  clayWord(g, 'PON DI RIDDIM', 700, 520, 80, C.cream, t, 231.0, { stag: .04 });
  clayWord(g, 'METHEUES MUSIC', 700, 680, 110, [Y, R_], t, 234.14, { stag: .05, bounce: 1 });
  if (t > 240) clayWord(g, 'GIDDEM!!!', 700, 840, 130, R_, t, 240.2, { stag: .05, tilt: .14 });
  hero(g, 1390, 960, 560, t, { pose: t > 240 ? POSE.up : POSE.wave, mouth: false });
  snowfall(g, t, 90);
};

// ---------------- the plan ----------------
const gentSleigh = (g, t, a, x, laugh) => { horse(g, x + 330, 870, .6, t, { col: '#3A2A24' }); doll(g, x + 30, 860, .62, t, { coat: C.hat, tophat: 1, scarf: C.red, bust: 1, laugh, arms: -1.4 }); sleigh(g, x, 900, .62, t, { col: C.blue }); };
const PLAN = {
  verse1: [
    { sc: 'ride', set: 'day', s: .62, y: 940, x: 700, village: 3 },
    { sc: 'ride', set: 'day', s: 1.0, y: 1000, x: 640, word: 'ONE-HORSE OPEN SLEIGH', wy: 200, ws: 90 },
    { sc: 'ride', set: 'day', s: .42, y: 900, drift: 120, x: 300, trees: false, speed: 120 },
    { sc: 'close', set: 'day', expr: 'grin', word: 'HA HA HA!', wc: [R_, G_] },
    { sc: 'foot', set: 'day', hero: false, fx: (g, t, a) => horse(g, 1060, 700, 2.4, t, { still: 0, gait: 3 }), word: 'RING-A-LING!', wy: 200 },
    { sc: 'foot', set: 'dusk', village: 4, pose: POSE.open, hx: 960, word: 'SPIRITS BRIGHT', wc: Y },
    { sc: 'ride', set: 'dusk', notes: 1, s: .8, x: 700, word: 'RIDE AND SING!', wy: 220 },
    { sc: 'ride', set: 'night', s: .7, x: 760, village: 4, notes: 1 },
  ],
  chorus: (set, n) => [
    { sc: 'party', set, word: 'JINGLE BELLS' },
    { sc: 'ride', set, s: .8, x: 760, word: 'ALL THE WAY!', wy: 210, speed: 360 },
    { sc: 'ride', set, s: 1.05, x: 620, y: 1010, notes: 1, speed: 420 },
    { sc: 'ride', set, s: .7, x: 760, word: 'HEY!', ws: 200, wy: 260, wc: R_, speed: 300, lady: n === 2, girls: n === 4 },
    { sc: 'party', set, word: 'JINGLE BELLS', treeX: 1640 },
    { sc: 'ride', set, s: .55, y: 930, drift: 140, x: 360, word: 'ALL THE WAY!', wy: 210, speed: 200 },
    { sc: 'party', set, word: 'WHAT FUN!', ws: 160 },
    { sc: 'ride', set, s: .8, x: 760, speed: 380, notes: 1, lady: n === 2, girls: n === 4 },
  ],
  verse2: [
    { sc: 'foot', set: 'day', village: 4, pose: 'walk', hx: 700, word: 'A DAY OR TWO AGO', wy: 200, ws: 100 },
    { sc: 'foot', set: 'day', pose: POSE.point, hx: 520, fx2: (g, t) => { horse(g, 1250, 800, .8, t, { still: 1 }); sleigh(g, 1050 - 300, 880, .7, t); }, word: 'TAKE A RIDE?', wx: 1100, wy: 230 },
    { sc: 'foot', set: 'day', village: 3, pose: POSE.wave, hx: 620, fx2: (g, t) => doll(g, 1300, 930, 1.6, t, { coat: C.purple, bonnet: C.pink, scarf: C.gold, wave: 1 }), word: 'MS FANNY BRIGHT', wy: 200, ws: 100, wc: [C.pink, C.purple] },
    { sc: 'ride', set: 'day', s: .9, x: 700, lady: 1, ladyWave: 1, word: 'BY MY SIDE', wy: 210 },
    { sc: 'foot', set: 'day', hero: false, fx: (g, t) => horse(g, 960, 720, 2.2, t, { still: 1, thin: 1, sad: 1 }), word: 'LEAN AND LANK', wy: 200, wc: C.brown },
    { sc: 'foot', set: 'day', hero: false, fx: (g, t) => { horse(g, 960, 760, 1.8, t, { still: 1, thin: 1, sad: 1 }); cl(g, 'blob', [1180, 260, 120, 3], '#8A8F9E'); cl(g, 'blob', [1060, 280, 90, 4], '#8A8F9E');
        const R = rng(FR); g.fillStyle = '#7FA7D8'; for (let i = 0; i < 16; i++) g.fillRect(980 + R() * 300, 340 + R() * 200, 5, 22); }, word: 'MISFORTUNE', wy: 200, wc: C.purple },
    { sc: 'ride', set: 'day', s: .85, x: 700, lady: 1, gait: 4, word: 'UH-OH!', ws: 160, wc: R_, fx2: null },
    { sc: 'foot', set: 'day', hx: 720, hy: 990, rot: -1.45, pose: POSE.open, expr: 'shout', fx: (g, t) => { cl(g, 'blob', [960, 960, 260, 6, 14, .3], C.snow); clay(g, q => { q.save(); q.translate(1300, 860); q.rotate(.9); q.roundRect(-160, -60, 320, 120, 30); q.restore(); }, C.red, { bbox: [1140, 760, 320, 200] }); },
      fx2: (g, t) => { doll(g, 1180, 1000, .9, t, { coat: C.purple, bonnet: C.pink, scarf: C.gold, rot: 1.3, laugh: 1 }); }, word: 'UPSOT!', ws: 180, wc: [R_, Y] },
  ],
  verse3: [
    { sc: 'foot', set: 'dusk', village: 4, pose: 'walk', hx: 700, word: 'A DAY OR TWO AGO', wy: 200, ws: 100 },
    { sc: 'close', fire: 1, expr: 'smile', hx: 1240, word: 'STORY TIME', wx: 560, wy: 220, wc: Y },
    { sc: 'foot', set: 'dusk', pose: 'walk', hx: 960, trees: 1 },
    { sc: 'foot', set: 'dusk', hx: 900, hy: 960, rot: -1.5, pose: POSE.open, expr: 'shout', word: 'OOF!', ws: 200, wc: R_, fx: (g, t) => cl(g, 'blob', [900, 960, 300, 9, 14, .3], C.snow) },
    { sc: 'foot', set: 'dusk', hero: false, fx: (g, t, a) => gentSleigh(g, t, a, 1500 - (t - a.t0) * 260, 0), word: 'A GENT RIDING BY', wy: 200, ws: 100 },
    { sc: 'foot', set: 'dusk', hero: false, fx: (g, t, a) => { horse(g, 1350, 760, 1.2, t, { col: '#3A2A24' }); doll(g, 760, 770, 1.3, t, { coat: C.hat, tophat: 1, scarf: C.red, bust: 1, arms: -1.4 }); sleigh(g, 760, 860, 1.25, t, { col: C.blue }); } },
    { sc: 'foot', set: 'dusk', hx: 840, hy: 990, rot: -1.5, pose: POSE.shrug, expr: 'cool', fx2: (g, t, a) => gentSleigh(g, t, a, 1200, 1), word: 'HA HA HA!', wx: 1260, wy: 240, wc: [C.blue, C.purple] },
    { sc: 'foot', set: 'dusk', hx: 840, hy: 990, rot: -1.5, pose: POSE.shrug, fx2: (g, t, a) => gentSleigh(g, t, a, 1200 + Math.pow(t - a.t0, 2) * 260, 1), word: 'ZOOM!', wx: 1300, ws: 160, wc: C.blue },
  ],
  verse4: [
    { sc: 'ride', set: 'day', s: .45, y: 900, x: 960, speed: 160, trees: false, word: 'THE GROUND IS WHITE', wy: 200, ws: 100, wc: [R_, G_] },
    { sc: 'foot', set: 'day', pose: 'dance', hx: 960, word: "WHILE YOU'RE YOUNG!", wy: 210, ws: 100 },
    { sc: 'ride', set: 'night', s: .85, x: 760, village: 4, girls: 1, word: 'TAKE THE GIRLS', wy: 210, ws: 110, wc: [C.pink, Y] },
    { sc: 'ride', set: 'night', s: .85, x: 760, girls: 1, notes: 1 },
    { sc: 'foot', set: 'day', hero: false, fx: (g, t) => horse(g, 960, 720, 2.2, t, { still: 1, col: C.bay }), word: 'A BOBTAILED BAY', wy: 200, ws: 110 },
    { sc: 'foot', set: 'day', hero: false, speed: 600, fx: (g, t) => { horse(g, 960, 760, 1.6, t, { gait: 16 }); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 8; for (let i = 0; i < 8; i++) { const y = 560 + i * 34, x = W - ((on2(t) * 2600 + i * 400) % (W + 600)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 240, y); g.stroke(); } },
      word: 'TWO FORTY!', ws: 170, wc: R_ },
    { sc: 'foot', set: 'day', pose: POSE.point, hx: 480, fx2: (g, t) => { horse(g, 1300, 800, .8, t, { still: 1 }); sleigh(g, 820, 880, .7, t); }, word: 'HITCH HIM UP', wx: 1100, wy: 220 },
    { sc: 'foot', set: 'day', hero: false, speed: 500, fx: (g, t, a) => { const k = eio(pr(t, a.t0, 1.6)); gentSleigh(g, t, a, 900 - k * 200, 0); ride(g, 300 + k * 900, 1010, .7, t, { gait: 14, expr: 'grin' }); },
      word: 'CRACK!', ws: 200, wc: [R_, Y], wd: .1 },
  ],
};
const BREAK = (set, word) => ({ sc: 'party', set, word });
const SHOTS = [{ t0: 0, sc: 'title', a: { t0: 0 } }];
const CHSET = { chorus1: 'day', chorus2: 'dusk', chorus3: 'night', chorus4: 'night' }, CHN = { chorus1: 1, chorus2: 2, chorus3: 3, chorus4: 4 };
for (const l of TM.lines) {
  let spec = null;
  if (PLAN[l.sec]) spec = PLAN[l.sec][l.i];
  else if (CHSET[l.sec]) spec = PLAN.chorus(CHSET[l.sec], CHN[l.sec])[l.i];
  else if (l.sec === 'outro' && l.i === 0) spec = { sc: 'credits' };
  if (spec) SHOTS.push({ t0: Math.max(0, l.t0 - 0.12), sc: spec.sc, a: { ...spec, t0: l.t0 } });
}
// instrumental gaps -> village dance parties
SHOTS.push({ t0: 75.6, sc: 'party', a: { ...BREAK('day', 'MERRY CHRISTMAS!'), ws: 120, t0: 75.6 } });
SHOTS.push({ t0: 128.3, sc: 'party', a: { ...BREAK('dusk', 'GIDDEM!'), t0: 128.3 } });
SHOTS.sort((a, b) => a.t0 - b.t0);
SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); S[sh.sc](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyrics on a clay plaque ----------------
function lyric(g, t) {
  const l = TM.lines.find(l => t >= l.t0 - 0.1 && t < l.t1); if (!l || l.sec === 'intro' || (l.sec === 'outro')) return;
  const a = Math.min(pr(t, l.t0 - 0.1, 0.15), 1 - pr(t, l.t1 - 0.15, 0.15)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `900 44px Nunito`; const tw = g.measureText(l.text).width;
  clay(g, P.rect(W / 2 - tw / 2 - 44, 968, tw + 88, 74, 37), C.cream, { bbox: [W / 2 - tw / 2 - 44, 968, tw + 88, 74], still: 1, sb: 16, sy: 8 });
  g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, W / 2, 1007); g.restore();
}

function render(t) {
  FR = Math.floor(t * 12);
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], wipe = 0.4, k = (t - sh.t0) / wipe;
  g.save(); const z = 1 + 0.006 * pulse(t); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  if (i > 0 && k < 1) {
    // snowball iris: the new shot grows out of a round clay hole
    pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); g.drawImage(PREV, 0, 0);
    const r = eio(k) * 1200, R = rng(i); const cx = 960 + (R() - .5) * 400, cy = 500;
    g.save(); g.beginPath(); P.blob(cx, cy, Math.max(1, r), i, 14, .12)(g); g.clip(); drawShot(g, sh, t); g.restore();
    g.save(); g.beginPath(); P.blob(cx, cy, Math.max(1, r), i, 14, .12)(g); g.lineWidth = 26; g.strokeStyle = C.snow; g.shadowColor = 'rgba(40,25,30,.4)'; g.shadowBlur = 20; g.stroke(); g.restore();
  } else drawShot(g, sh, t);
  g.restore();
  lyric(g, t);
  // soft studio light: warm top light, gentle vignette, a hint of shallow focus at the edges
  const vg = g.createRadialGradient(W / 2, H * .42, H * .35, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(255,230,190,.06)'); vg.addColorStop(1, 'rgba(30,15,25,.4)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const f = Math.min(pr(t, 0, 1.0), 1 - pr(t, DUR - 4, 3.9)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.NOTES = TM.lines.map(l => ({ t0: l.t0, t1: l.t1, s: l.text }));
window.SHOTS = SHOTS;
Promise.all(['700 100px Fredoka', '900 40px Nunito'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
