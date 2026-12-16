// OYA GAGA · Metheues — Lagos street-graffiti music video. Deterministic render(t).
(() => {
'use strict';
const W = 1920, H = 1080;
const TM = window.TIMING, DUR = TM.dur, BP = 60 / TM.bpm, PH0 = TM.beats[0];
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const back = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const beatI = t => Math.floor((t - PH0) / BP);
const pulse = t => Math.exp(-((((t - PH0) % BP) + BP) % BP) * 9);

// neon spray palette
const C = { pink: '#FF2E88', lime: '#B6F22E', cyan: '#22D3F0', blue: '#2F5BFF', orange: '#FF7A1A', yellow: '#FFD524', purple: '#9B3BFF', red: '#F0302E',
  green: '#19C26B', white: '#F6F3EA', ink: '#0E0D12', brick: '#8E3B2C', brick2: '#A44A35', mortar: '#5B4A44', conc: '#7D7C80', conc2: '#96959A', asph: '#2A2A30',
  night: '#0F1230', danfo: '#F7C21A', tape: '#F4E9C8', skin: '#6B3E26' };
const NEON = [C.pink, C.lime, C.cyan, C.orange, C.yellow, C.purple];

// ---------------- grime / noise ----------------
const NOISE = mk(512, 512); { const g = NOISE.getContext('2d'), im = g.createImageData(512, 512), R = rng(11);
  for (let i = 0; i < im.data.length; i += 4) { const v = 120 + (R() - .5) * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
const NOISEP = ctx.createPattern(NOISE, 'repeat');

// ---------------- walls (pre-rendered) ----------------
function wallCanvas(kind, seed) {
  const c = mk(W + 400, H), g = c.getContext('2d'), R = rng(seed), w = W + 400;
  if (kind === 'brick') {
    g.fillStyle = C.mortar; g.fillRect(0, 0, w, H);
    const bh = 54, bw = 132;
    for (let r = 0, y = 0; y < H; r++, y += bh) for (let x = (r % 2) * -bw / 2; x < w; x += bw) {
      const v = R(); g.fillStyle = v < .33 ? C.brick : v < .66 ? C.brick2 : '#7A3326'; g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
      g.fillStyle = `rgba(0,0,0,${R() * .18})`; g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
    }
  } else if (kind === 'conc') {
    g.fillStyle = C.conc; g.fillRect(0, 0, w, H);
    for (let x = 0; x < w; x += 360) { g.fillStyle = `rgba(255,255,255,${.04 + R() * .06})`; g.fillRect(x, 0, 356, H); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 356, 0, 4, H); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 300, w, 4);
  } else { // corrugated zinc / shutter
    g.fillStyle = '#6E7480'; g.fillRect(0, 0, w, H);
    for (let x = 0; x < w; x += 28) { const gr = g.createLinearGradient(x, 0, x + 28, 0); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.5, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = gr; g.fillRect(x, 0, 28, H); }
  }
  // grime streaks + old faded tags
  for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * 300; g.fillStyle = `rgba(20,15,10,${.05 + R() * .08})`; g.fillRect(x, y, 6 + R() * 26, 200 + R() * 600); }
  g.globalAlpha = 0.16; g.font = "110px 'Sedgwick Ave Display'"; for (let i = 0; i < 7; i++) { g.fillStyle = NEON[Math.floor(R() * 6)]; g.save(); g.translate(R() * w, 160 + R() * 700); g.rotate((R() - .5) * .3); g.fillText(['LAGOS', 'GBAM', 'VIBES', 'OSHEY', 'EKO', 'JARA', 'WAKA'][i], 0, 0); g.restore(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.globalAlpha = .22; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.fillRect(0, 0, w, H);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  return c;
}
const WALLS = { brick: wallCanvas('brick', 3), conc: wallCanvas('conc', 7), zinc: wallCanvas('zinc', 9), brickB: wallCanvas('brick', 21) };
// sidewalk + light
function street(g, t, o = {}) {
  const y = o.y ?? 900; g.fillStyle = '#3A3A42'; g.fillRect(0, y, W, H - y); g.fillStyle = '#55555E'; g.fillRect(0, y, W, 14);
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = -((t * 40) % 220); x < W; x += 220) g.fillRect(x, y + 14, 6, H - y);
}
function wall(g, t, kind, o = {}) {
  const c = WALLS[kind], pan = ((t * (o.pan ?? 24)) % 400); g.drawImage(c, -pan, 0);
  if (o.night) { g.fillStyle = 'rgba(8,10,40,.62)'; g.fillRect(0, 0, W, H);
    const lx = o.lx ?? 1500, gr = g.createRadialGradient(lx, 120, 20, lx, 500, 900); gr.addColorStop(0, 'rgba(255,190,90,.55)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  else { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,220,160,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (o.street !== false) street(g, t, o);
}
function sky(g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// ---------------- spray primitives ----------------
// stroke a polyline with a soft spray halo + overspray dots, revealed 0..1 along its length
function spray(g, pts, col, w, k = 1, seed = 1, o = {}) {
  if (k <= 0 || pts.length < 2) return;
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const upto = L * k; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); g.moveTo(...pts[0]); let acc = 0; for (let i = 1; i < pts.length; i++) { if (acc + seg[i - 1] <= upto) { g.lineTo(...pts[i]); acc += seg[i - 1]; } else { const f = (upto - acc) / seg[i - 1]; g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); break; } } };
  if (o.outline !== false) { path(); g.strokeStyle = C.ink; g.lineWidth = w + 14; g.stroke(); }
  path(); g.shadowColor = col; g.shadowBlur = w * 1.1; g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.shadowBlur = 0;
  path(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(2, w * .18); g.stroke();
  // overspray
  const R = rng(seed); g.fillStyle = col; let acc = 0;
  for (let i = 1; i < pts.length && acc < upto; i++) { const n = Math.ceil(seg[i - 1] / 14); for (let j = 0; j < n; j++) { const f = j / n; if (acc + f * seg[i - 1] > upto) break;
    const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f, a = R() * 6.283, r = w * (.7 + R() * .9);
    g.globalAlpha = .5; g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.5, 2.5); } acc += seg[i - 1]; }
  g.restore();
}
// drips below a point, growing with time since d0
function drips(g, x0, x1, y, col, t, d0, seed, n = 5) {
  const R = rng(seed); g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), len = (20 + R() * 90) * eout(pr(t, d0 + R() * .5, 1.6)), w = 5 + R() * 6; if (len <= 1) continue;
    g.fillRect(x - w / 2, y, w, len); g.beginPath(); g.arc(x, y + len, w * .75, 0, 6.283); g.fill(); }
  g.restore();
}
// sprayed word: black outline, neon fill, highlight, revealed left-to-right; font: 'tag' | 'block' | 'marker'
const FONTS = { tag: "'Sedgwick Ave Display'", block: "Bungee", marker: "'Permanent Marker'" };
function tag(g, text, x, y, size, col, t, t0, o = {}) {
  const k = eout(pr(t, t0, o.dur ?? Math.min(0.9, 0.12 + text.length * 0.05))); if (k <= 0) return;
  const ff = FONTS[o.font || 'block']; g.save(); g.font = `${size}px ${ff}`; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic';
  const tw = g.measureText(text).width, xl = g.textAlign === 'center' ? x - tw / 2 : g.textAlign === 'right' ? x - tw : x;
  g.translate(x, y); g.rotate(o.rot ?? 0); g.translate(-x, -y);
  const bounce = o.pop ? 1 + 0.06 * pulse(t) : 1; g.translate(x, y); g.scale(bounce, bounce); g.translate(-x, -y);
  g.beginPath(); g.rect(xl - 60, y - size * 1.3, (tw + 120) * k, size * 2.2); g.clip();
  g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = size * .2; g.strokeText(text, x, y + size * .05);
  if (o.shadow !== false) { g.fillStyle = o.shade || C.ink; g.fillText(text, x + size * .06, y + size * .08); }
  g.shadowColor = col; g.shadowBlur = size * .25; g.fillStyle = col; g.fillText(text, x, y); g.shadowBlur = 0;
  const gr = g.createLinearGradient(0, y - size * .8, 0, y); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.45, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillText(text, x, y);
  g.restore();
  if (o.drip !== false) drips(g, xl + 10, xl + tw - 10, y - 4, col, t, t0 + 0.3, Math.floor(x + y + size), Math.max(2, Math.round(tw / 120)));
}

// ---------------- doodles: polylines in a ~[-1,1] box ----------------
const circ = (n, r = 1, cx = 0, cy = 0, a0 = 0, a1 = 6.283) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const DOOD = {
  crown: [[[-1, .5], [-1, -.6], [-.5, 0], [0, -.9], [.5, 0], [1, -.6], [1, .5], [-1, .5]]],
  star: [circ(10).map((p, i) => [p[0] * (i % 2 ? .45 : 1), p[1] * (i % 2 ? .45 : 1)])],
  arrow: [[[-1, 0], [1, 0]], [[.4, -.5], [1, 0], [.4, .5]]],
  arrowUp: [[[0, 1], [0, -1]], [[-.5, -.4], [0, -1], [.5, -.4]]],
  arrowDown: [[[0, -1], [0, 1]], [[-.5, .4], [0, 1], [.5, .4]]],
  x: [[[-1, -1], [1, 1]], [[1, -1], [-1, 1]]],
  q: [[[-.5, -.5], [-.3, -.9], [.3, -.95], [.6, -.6], [.5, -.2], [0, .1], [0, .45]], [[0, .85], [0, .9]]],
  flame: [[[0, 1], [-.7, .4], [-.5, -.2], [-.2, .1], [-.1, -.6], [.2, -1], [.3, -.3], [.6, -.5], [.7, .3], [0, 1]]],
  bolt: [[[.3, -1], [-.4, .1], [.1, .1], [-.3, 1], [.5, -.2], [0, -.2], [.3, -1]]],
  heart: [[[0, .9], [-.9, 0], [-.9, -.5], [-.5, -.85], [0, -.5], [.5, -.85], [.9, -.5], [.9, 0], [0, .9]]],
  note: [[[-.5, .7], [-.5, -.8], [.6, -1], [.6, .5]], circ(10, .28, -.72, .7), circ(10, .28, .38, .5)],
  wave: [[[-1, 0], [-.6, -.5], [-.2, .5], [.2, -.5], [.6, .5], [1, 0]]],
  waves: [circ(12, .4, 0, 0, -.9, .9), circ(14, .7, 0, 0, -.9, .9), circ(16, 1, 0, 0, -.9, .9)],
  swirl: [Array.from({ length: 40 }, (_, i) => { const a = i * .45, r = .05 + i * .024; return [Math.cos(a) * r, Math.sin(a) * r]; })],
  sun: [circ(16, .45), ...Array.from({ length: 8 }, (_, i) => { const a = i * .785; return [[Math.cos(a) * .6, Math.sin(a) * .6], [Math.cos(a) * 1, Math.sin(a) * 1]]; })],
  clock: [circ(18, 1), [[0, 0], [0, -.65]], [[0, 0], [.45, .2]]],
  staff: [[[.2, 1], [.2, -.5], [.1, -.85], [-.2, -.95], [-.45, -.75], [-.4, -.5]]],
  speaker: [[[-.6, -1], [.6, -1], [.6, 1], [-.6, 1], [-.6, -1]], circ(14, .35, 0, .35), circ(10, .18, 0, -.55)],
  naira: [[[-.6, 1], [-.6, -1], [.6, 1], [.6, -1]], [[-.9, -.2], [.9, -.2]], [[-.9, .2], [.9, .2]]],
  snail: [Array.from({ length: 30 }, (_, i) => { const a = i * .5, r = .05 + i * .02; return [Math.cos(a) * r, Math.sin(a) * r - .1]; }), [[-.6, .5], [.9, .5], [1, .1]]],
  bulb: [[[-.3, .6], [-.6, .1], [-.65, -.4], [-.35, -.85], [0, -.95], [.35, -.85], [.65, -.4], [.6, .1], [.3, .6], [-.3, .6]], [[-.25, .8], [.25, .8]]],
  shield: [[[-.8, -.9], [.8, -.9], [.8, .1], [0, 1], [-.8, .1], [-.8, -.9]]],
  eye: [[[-1, 0], [-.4, -.5], [.4, -.5], [1, 0], [.4, .5], [-.4, .5], [-1, 0]], circ(10, .25)],
  bars: [[[-1, .8], [-1, .3]], [[-.5, .8], [-.5, -.1]], [[0, .8], [0, -.5]], [[.5, .8], [.5, -.8]]],
};
function dood(g, kind, x, y, s, col, t, t0, o = {}) {
  const k = eout(pr(t, t0, o.dur ?? .45)); if (k <= 0) return; const parts = DOOD[kind], b = o.pop ? 1 + .08 * pulse(t) : 1;
  parts.forEach((pl, i) => { const kk = clamp(k * parts.length - i); if (kk <= 0) return;
    spray(g, pl.map(([px, py]) => { const r = o.rot || 0, X = px * Math.cos(r) - py * Math.sin(r), Y = px * Math.sin(r) + py * Math.cos(r); return [x + X * s * b, y + Y * s * b]; }), col, o.w ?? Math.max(10, s * .14), kk, i * 31 + Math.floor(x), o); });
}
// stencilled figures (haters / crowd) — flat silhouettes, sprayed through a stencil
function figure(g, x, y, s, col, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.shadowColor = o.glow || 'transparent'; g.shadowBlur = o.glow ? 18 : 0;
  g.beginPath(); g.arc(0, -150, 42, 0, 6.283); g.fill();
  g.beginPath(); g.moveTo(-70, -95); g.quadraticCurveTo(0, -120, 70, -95); g.lineTo(84, 40); g.lineTo(46, 40); g.lineTo(40, 140); g.lineTo(-40, 140); g.lineTo(-46, 40); g.lineTo(-84, 40); g.closePath(); g.fill();
  if (o.armsUp) { g.lineWidth = 26; g.lineCap = 'round'; g.strokeStyle = col; g.beginPath(); g.moveTo(-60, -80); g.lineTo(-100, -200); g.moveTo(60, -80); g.lineTo(100, -200); g.stroke(); }
  if (o.ears) { g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = col; g.beginPath(); g.moveTo(-60, -80); g.lineTo(-52, -150); g.moveTo(60, -80); g.lineTo(52, -150); g.stroke(); }
  if (o.frown) { g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.arc(0, -128, 16, -2.6, -.5); g.stroke(); g.fillStyle = C.ink; g.fillRect(-18, -162, 9, 9); g.fillRect(9, -162, 9, 9); }
  g.restore();
}
function crowd(g, t, n, y, o = {}) { const R = rng(o.seed || 4);
  for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (R() - .5) * 60, s = .9 + R() * .4, hop = o.hop ? Math.abs(Math.sin((t - PH0) / BP * Math.PI + i)) * 26 : 0;
    figure(g, x, y - hop, s, o.col || NEON[i % 6], { armsUp: o.armsUp && (i + beatI(t)) % 2 === 0, frown: o.frown, ears: o.ears, glow: o.glow }); } }
// danfo bus (generic yellow minibus with black stripes)
function danfo(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); const bob = Math.sin(t * 18) * 2; g.translate(0, bob);
  g.fillStyle = C.ink; g.fillRect(-310, -210, 640, 220); g.fillStyle = C.danfo; g.beginPath(); g.moveTo(-300, 0); g.lineTo(-300, -170); g.quadraticCurveTo(-300, -200, -260, -200); g.lineTo(220, -200); g.lineTo(300, -120); g.lineTo(300, 0); g.closePath(); g.fill();
  g.fillStyle = C.ink; g.fillRect(-300, -80, 600, 16); g.fillRect(-300, -40, 600, 10);
  g.fillStyle = '#9FD3E6'; for (let i = 0; i < 4; i++) g.fillRect(-270 + i * 118, -180, 96, 70); g.beginPath(); g.moveTo(206, -180); g.lineTo(270, -120); g.lineTo(206, -120); g.fill();
  for (const wx of [-190, 190]) { g.fillStyle = C.ink; g.beginPath(); g.arc(wx, 8, 46, 0, 6.283); g.fill(); g.fillStyle = '#888'; g.beginPath(); g.arc(wx, 8, 18, 0, 6.283); g.fill(); }
  g.restore();
}

// ---------------- the character, outlined like a paste-up on the wall ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), SIL = mk(1400, 1800), slg = SIL.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, point: { lsh: 0.22, lel: -0.25, rsh: 2.75, rel: 0.15 },
  open: { lsh: -1.6, lel: -0.2, rsh: 1.6, rel: 0.2 }, chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 },
  shrug: { lsh: -1.1, lel: 1.3, rsh: 1.1, rel: -1.3 }, wag: { lsh: 0.22, lel: -0.25, rsh: 2.0, rel: 1.6 },
  D: [{ lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, { lsh: -1.2, lel: -1.2, rsh: 2.4, rel: 0.6 }, { lsh: -2.4, lel: -0.6, rsh: 1.2, rel: 1.2 }, { lsh: -0.6, lel: -1.4, rsh: 0.6, rel: 1.4 }],
};
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.t1 && l.sec !== 'intro' && !(l.sec === 'outro' && l.i >= 4));
function hero(g, x, feetY, height, t, o = {}) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.6;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 8) % 4] : 0, blink = o.blink ?? ((t % 3.7) > 3.55 ? 1 : 0);
  const ho = { set: o.set || 'day', turn: o.turn ?? 0.15, expr: o.expr || (sing ? 'grin' : 'cool'), mouth, blink, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 980 });
  else {
    let pose = o.pose || POSE.stand;
    if (pose === 'dance') { const b = beatI(t); pose = { ...POSE.D[((b % 4) + 4) % 4], lhip: -0.2, lkn: 0.25 * (b % 2), rhip: 0.2, rkn: -0.25 * ((b + 1) % 2), bob: (b % 2) * 16 }; }
    if (pose === 'run') { const ph = (t - PH0) / BP * Math.PI; pose = { lsh: 0.9 * Math.sin(ph), lel: -1.2, rsh: -0.9 * Math.sin(ph), rel: 1.2, lhip: 0.6 * Math.sin(ph), lkn: -0.7, rhip: -0.6 * Math.sin(ph), rkn: -0.7, lean: 0.12, bob: Math.abs(Math.sin(ph)) * -18 }; }
    if (pose === 'walk') { const ph = (t - PH0) / BP * Math.PI; pose = { lsh: 0.35 * Math.sin(ph), lel: -0.4, rsh: -0.35 * Math.sin(ph), rel: 0.4, lhip: 0.3 * Math.sin(ph), lkn: -0.2, rhip: -0.3 * Math.sin(ph), rkn: -0.2, bob: Math.abs(Math.sin(ph)) * -8 }; }
    C80.body(chg, pose, ho);
  }
  API_LW.v = 1; chg.restore();
  slg.setTransform(1, 0, 0, 1, 0, 0); slg.clearRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over'; slg.drawImage(CH, 0, 0);
  slg.globalCompositeOperation = 'source-in'; slg.fillStyle = C.ink; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over';
  const s = height / 1280, glow = o.glow || C.pink; g.save(); g.translate(x, feetY); if (o.flip) g.scale(-1, 1); g.rotate(o.rot || 0); g.scale(s, s); g.translate(-700, -1600);
  // neon spray halo, then thick black outline, then the drawing
  g.save(); g.shadowColor = glow; g.shadowBlur = 60; g.globalAlpha = .9; g.drawImage(SIL, 0, 0); g.drawImage(SIL, 0, 0); g.restore();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.drawImage(SIL, Math.cos(a) * 16, Math.sin(a) * 16); }
  g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- scenes ----------------
// Each shot: a background + the hero + sprayed words/doodles. Data-driven where possible.
const BGS = {
  brick: (g, t) => wall(g, t, 'brick'), brickN: (g, t) => wall(g, t, 'brickB', { night: 1 }), conc: (g, t) => wall(g, t, 'conc'), concN: (g, t) => wall(g, t, 'conc', { night: 1, lx: 400 }),
  zinc: (g, t) => wall(g, t, 'zinc'), zincN: (g, t) => wall(g, t, 'zinc', { night: 1, lx: 960 }),
  roof: (g, t) => { sky(g, '#1B1F5E', '#F2763A'); skyline(g, t, 640, '#1C1530'); g.fillStyle = '#26222F'; g.fillRect(0, 820, W, 260); g.fillStyle = '#3A3346'; g.fillRect(0, 820, W, 16); },
  rain: (g, t) => { wall(g, t, 'conc', { night: 1, lx: 960 }); g.strokeStyle = 'rgba(190,210,255,.45)'; g.lineWidth = 3; const R = rng(9);
    for (let i = 0; i < 160; i++) { const x = R() * W, y = ((t * 1400 + R() * H * 2) % (H + 200)) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 40); g.stroke(); } },
};
function skyline(g, t, y, col) { const R = rng(77); g.fillStyle = col; let x = -40; while (x < W) { const w = 60 + R() * 140, h = 80 + R() * 260; g.fillRect(x, y - h, w, h + 400);
  g.fillStyle = 'rgba(255,210,120,.55)'; for (let wy = y - h + 20; wy < y; wy += 34) for (let wx = x + 12; wx < x + w - 20; wx += 30) if (R() < .4) g.fillRect(wx, wy, 12, 16); g.fillStyle = col; x += w + 8; }
  // bridge
  g.strokeStyle = col; g.lineWidth = 14; g.beginPath(); g.moveTo(0, y + 40); g.lineTo(W, y + 30); g.stroke(); for (let bx = 60; bx < W; bx += 180) { g.fillStyle = col; g.fillRect(bx, y + 30, 16, 160); } }

const S = {};
// generic: { bg, hero: {x, y, h, pose, mode, expr, flip, glow}, w: [[text,x,y,size,col,delay,{font,rot,pop}]], d: [[kind,x,y,s,col,delay,{...}]], fx }
S.gen = (g, t, k, a) => {
  BGS[a.bg](g, t);
  if (a.fx) a.fx(g, t, a);
  (a.d || []).forEach(([kind, x, y, s, col, dl, o]) => dood(g, kind, x, y, s, col, t, a.t0 + dl, { pop: 1, ...(o || {}) }));
  if (a.hero) { const h = a.hero, slide = h.slide ? (1 - eout(pr(t, a.t0, .5))) * h.slide : 0;
    hero(g, h.x + slide, h.y ?? (h.mode === 'bust' ? H + 40 : 930), h.h ?? (h.mode === 'bust' ? 980 : 620), t, h); }
  (a.w || []).forEach(([txt, x, y, size, col, dl, o]) => tag(g, txt, x, y, size, col, t, a.t0 + dl, { pop: 1, ...(o || {}) }));
  if (a.fx2) a.fx2(g, t, a);
};
// intro: the wall gets its title, the bus passes, the hero walks in
S.title = (g, t) => {
  wall(g, t, 'brick', { pan: 10 });
  // spray can pass across before the letters
  tag(g, 'OYA', 560, 460, 250, C.pink, t, 1.2, { font: 'tag', rot: -.06, dur: .9 });
  tag(g, 'GAGA', 1000, 650, 280, C.lime, t, 2.6, { font: 'tag', rot: -.04, dur: 1.0 });
  dood(g, 'star', 1360, 250, 70, C.yellow, t, 4.0); dood(g, 'crown', 470, 260, 80, C.yellow, t, 4.4);
  tag(g, 'VIBES AND BLUES', 760, 780, 76, C.cyan, t, 10.3, { font: 'block' });
  tag(g, 'METHEUES', 760, 885, 110, C.orange, t, 14.0, { font: 'marker', rot: -.03 });
  if (t > 6 && t < 12) danfo(g, -700 + (t - 6) * 560, 1040, 1.25, t);
  if (t > 18) { const k = eout(pr(t, 18, 6)); hero(g, -300 + k * 1860, 1010, 640, t, { pose: t < 24 ? 'walk' : 'dance', glow: C.pink, mouth: false }); }
  if (t > 24.5) tag(g, 'OSHEY!', 1600, 230, 100, C.yellow, t, 24.6, { font: 'block', rot: .08 });
};
S.dance = (g, t, k, a) => { // instrumental: wall murals change each bar, hero dances, paint splashes on beats
  const bar = Math.floor((t - a.t0) / (BP * 4)), bgs = a.bgs || ['brick', 'zinc', 'concN', 'brickN'];
  BGS[bgs[bar % bgs.length]](g, t);
  const R = rng(bar * 13 + 1);
  for (let i = 0; i < 6; i++) dood(g, ['star', 'bolt', 'note', 'heart', 'swirl', 'crown'][(i + bar) % 6], 200 + R() * 1520, 160 + R() * 520, 60 + R() * 60, NEON[(i + bar) % 6], t, a.t0 + bar * BP * 4 + i * BP * .5);
  tag(g, a.word || 'OYA!', 960, 220, 160, NEON[bar % 6], t, a.t0 + bar * BP * 4, { font: 'tag', dur: .4, rot: (bar % 2 ? .05 : -.05) });
  hero(g, 960, 970, 580, t, { pose: 'dance', glow: NEON[(bar + 2) % 6], mouth: false });
  if (a.crowd) crowd(g, t, 9, 1150, { hop: 1, armsUp: 1, col: 'rgba(14,13,18,.92)' });
};
S.credits = (g, t, k, a) => {
  wall(g, t, 'brickB', { night: 1, lx: 960, pan: 8 });
  tag(g, 'VIBES AND BLUES', 760, 170, 80, C.cyan, t, 174.9, { font: 'block' });
  tag(g, 'METHEUES', 760, 480, 230, C.pink, t, 177.7, { font: 'tag', rot: -.05 });
  tag(g, 'PON DI RIDIM', 760, 615, 90, C.lime, t, 178.4, { font: 'marker' });
  tag(g, 'METHEUES MUSIC', 760, 800, 110, C.yellow, t, 183.3, { font: 'block' });
  dood(g, 'crown', 1260, 250, 70, C.yellow, t, 176.0); dood(g, 'note', 1280, 640, 60, C.orange, t, 184.0);
  hero(g, 1560, 1000, 700, t, { pose: POSE.wave, glow: C.cyan, mouth: false, expr: 'smile' });
};

// ---------------- the plan: one shot per sung line ----------------
const Y = C.yellow, P_ = C.pink, L_ = C.lime, CY = C.cyan, O_ = C.orange, PU = C.purple;
const hook = (bg, glowA) => [
  { bg, hero: { x: 960, pose: 'dance', glow: glowA }, w: [['OYA GAGA', 520, 300, 170, P_, .05, { font: 'tag', rot: -.06 }], ['OYA GUGU', 1400, 300, 170, L_, .9, { font: 'tag', rot: .05 }]], d: [['star', 300, 560, 70, Y, .2], ['star', 1640, 560, 60, CY, .6]] },
  { bg, hero: { x: 1300, pose: POSE.wag, glow: glowA, expr: 'wink' }, w: [['NO FOOL', 620, 420, 180, Y, .1, { font: 'block' }]], d: [['x', 620, 360, 300, C.red, .5, { w: 40 }]] },
  { bg, hero: { x: 960, pose: POSE.chest, glow: glowA }, w: [['BAKA', 440, 330, 150, CY, .05, { font: 'block', rot: -.06 }], ['JUVE', 1480, 330, 150, L_, .85, { font: 'block', rot: .06 }]],
    d: [['bolt', 1480, 560, 120, Y, 1.0], ['shield', 440, 560, 110, CY, .3]], fx: (g, t) => crowd(g, t, 8, 1120, { col: 'rgba(14,13,18,.9)', armsUp: 1 }) },
  { bg, hero: { x: 1380, pose: POSE.up, glow: Y }, w: [['KING', 600, 400, 240, Y, .4, { font: 'tag' }], ['NO BE MUMU', 600, 560, 90, P_, 1.1, { font: 'marker' }]], d: [['crown', 600, 190, 120, Y, .05, { w: 22 }]] },
  { bg, hero: { x: 1380, pose: POSE.open, glow: C.green }, w: [['BLESSING', 600, 300, 170, C.green, .05, { font: 'tag' }], ['CHECK THE FLOW', 600, 450, 80, Y, .9, { font: 'marker' }]],
    d: [['naira', 280, 680, 70, C.green, .4], ['naira', 560, 760, 60, C.green, .7], ['naira', 860, 650, 70, C.green, 1.0], ['wave', 600, 560, 240, CY, 1.4]] },
  { bg, hero: { x: 1100, pose: 'run', glow: O_, slide: -400 }, w: [['NO GO SLOW', 960, 230, 160, O_, .05, { font: 'block', rot: -.04 }]], d: [['snail', 400, 680, 110, L_, .3], ['x', 400, 680, 150, C.red, .7, { w: 30 }]],
    fx: (g, t) => { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const y = 420 + i * 40, x = W - ((t * 2400 + i * 300) % (W + 600)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 260, y); g.stroke(); } } },
  { bg, hero: { x: 1380, pose: 'dance', glow: P_ }, w: [['OSHEY!', 560, 280, 160, Y, .05, { font: 'block' }], ['LAGOS BOY', 600, 470, 170, P_, .7, { font: 'tag', rot: -.04 }]],
    fx: (g, t, a) => danfo(g, 600 + Math.sin((t - a.t0) * 1.5) * 20, 960, 1.0, t) },
];
const PLAN = {
  verse1: [
    { bg: 'brick', hero: { x: 1180, mode: 'bust', glow: CY }, w: [['NO DAZE', 520, 300, 170, CY, .9, { font: 'block' }]], d: [['swirl', 520, 560, 150, PU, .1], ['x', 520, 560, 170, C.red, 1.2, { w: 28 }]] },
    { bg: 'conc', hero: { x: 640, pose: 'walk', glow: L_ }, w: [['NO REVERSE', 1300, 300, 140, L_, .1, { font: 'block' }]], d: [['arrow', 1250, 520, 260, Y, .5, { w: 40 }], ['arrow', 1300, 700, 200, O_, .9, { w: 34 }]] },
    { bg: 'brickN', hero: { x: 960, pose: 'dance', glow: O_ }, w: [['BLAZE', 960, 300, 230, O_, .7, { font: 'tag' }]], d: [['flame', 420, 620, 170, O_, .1], ['flame', 1500, 620, 170, C.red, .35], ['flame', 300, 420, 90, Y, .6], ['flame', 1640, 420, 90, Y, .8]] },
    { bg: 'zinc', hero: { x: 1340, pose: POSE.open, glow: P_ }, w: [['NO SPACE', 620, 260, 150, P_, .8, { font: 'block' }]], fx: (g, t, a) => { const k = eout(pr(t, a.t0 + 1.7, .8));
      for (let i = 0; i < 4; i++) figure(g, 260 + i * 200 - k * 900, 760, .95, 'rgba(14,13,18,.85)', { frown: 1 }); } },
    { bg: 'conc', hero: { x: 1300, pose: POSE.point, glow: Y }, w: [['WELL DONE', 640, 330, 160, Y, .7, { font: 'tag', rot: -.05 }], ['HOTTY BOY', 640, 500, 90, P_, .15, { font: 'marker' }]], d: [['crown', 1300, 170, 90, Y, .3]] },
    { bg: 'brick', hero: { x: 960, pose: POSE.shrug, glow: PU, expr: 'shout' }, d: [['q', 420, 380, 170, PU, .1], ['q', 1500, 360, 150, CY, .4], ['q', 700, 220, 90, Y, .7], ['q', 1240, 220, 90, L_, .9]] },
    { bg: 'roof', hero: { x: 960, y: 840, pose: POSE.up, glow: Y }, w: [['HIGH FOR THIS PLACE', 960, 240, 110, Y, .5, { font: 'block' }]], d: [['arrowUp', 300, 460, 150, L_, .2], ['arrowUp', 1620, 460, 150, L_, .4]] },
    { bg: 'brickN', hero: { x: 1440, pose: POSE.chest, glow: P_ }, w: [['METHEUES', 700, 430, 230, P_, .2, { font: 'tag', rot: -.05 }], ['YOU KNOW', 700, 590, 90, CY, 1.6, { font: 'marker' }]], d: [['star', 300, 220, 60, Y, .8]] },
  ],
  chorusA: [
    { bg: 'concN', hero: { x: 1360, pose: POSE.up, glow: Y }, w: [['THE REIGN', 560, 360, 190, Y, .6, { font: 'tag', rot: -.05 }]], d: [['crown', 560, 170, 120, Y, .1, { w: 24 }]] },
    { bg: 'conc', hero: { x: 1400, pose: POSE.wave, glow: CY }, w: [['METHEUES ST.', 600, 300, 110, C.white, .1, { font: 'block', shade: C.blue }]],
      fx: (g, t) => { g.fillStyle = C.blue; g.fillRect(170, 190, 860, 150); g.fillStyle = C.ink; g.fillRect(585, 340, 30, 420); crowd(g, t, 7, 1120, { col: 'rgba(14,13,18,.9)', armsUp: 1, hop: 1 }); } },
    { bg: 'brick', hero: { x: 1360, pose: POSE.up, glow: Y, expr: 'smile' }, w: [['BABA GOD', 600, 330, 170, Y, .1, { font: 'tag' }], ['NO MORE PAIN', 600, 480, 80, C.white, 1.2, { font: 'marker' }]], d: [['sun', 380, 700, 110, Y, .4], ['heart', 820, 700, 90, P_, .8]] },
    { bg: 'zincN', hero: { x: 960, pose: 'run', glow: O_ }, w: [['RUN OUR LANE', 960, 230, 150, O_, .1, { font: 'block' }]], d: [['flame', 360, 640, 160, O_, .4], ['flame', 1560, 640, 160, C.red, .6]],
      fx: (g, t) => { g.strokeStyle = C.white; g.lineWidth = 10; for (const x of [-200, 300, 1620, 2120]) { g.beginPath(); g.moveTo(960 + (x - 960) * .3, 900); g.lineTo(x, H); g.stroke(); } } },
  ],
  hook1: hook('brick', P_),
  verse2: [
    { bg: 'concN', hero: { x: 1180, mode: 'bust', glow: Y, expr: 'smile' }, w: [['BABA GOD', 560, 280, 150, Y, .1, { font: 'tag' }], ['MY SHEPHERD', 560, 420, 80, C.white, .7, { font: 'marker' }]], d: [['staff', 560, 680, 170, Y, .3]] },
    { bg: 'brickN', hero: { x: 1300, pose: POSE.stand, glow: CY }, w: [['NO FEAR', 600, 300, 180, CY, .4, { font: 'block' }]],
      fx: (g, t, a) => { const k = 1 - .7 * eout(pr(t, a.t0 + .2, 1.6)); g.save(); g.translate(620, 900); g.scale(k * 2.4, k * 2.4); figure(g, 0, -140, 1, 'rgba(80,20,90,.8)', { frown: 1 }); g.restore(); } },
    { bg: 'zinc', hero: { x: 960, pose: POSE.open, glow: PU }, w: [['MIGHTY', 960, 245, 230, PU, .5, { font: 'tag' }]], d: [['speaker', 300, 660, 160, CY, .1], ['speaker', 1620, 660, 160, CY, .2], ['waves', 500, 620, 130, L_, .5], ['waves', 1420, 620, 130, L_, .6, { rot: 3.14 }]] },
    { bg: 'conc', hero: { x: 1420, pose: POSE.chest, glow: L_ }, w: [['DEM GO HEAR', 620, 260, 140, L_, .4, { font: 'block' }]], fx: (g, t) => { for (let i = 0; i < 4; i++) figure(g, 260 + i * 220, 760, .95, 'rgba(14,13,18,.85)', { frown: 1, ears: 1 }); } },
    { bg: 'brick', hero: { x: 960, pose: 'dance', glow: P_ }, w: [['MY WAY', 960, 235, 200, P_, .2, { font: 'tag' }]], d: [['note', 360, 520, 100, Y, .1], ['note', 1560, 480, 100, CY, .5], ['note', 1300, 220, 60, L_, .8], ['note', 620, 220, 60, O_, 1.0]] },
    { bg: 'concN', hero: { x: 960, pose: POSE.open, glow: Y }, w: [['I DON SHOW', 960, 225, 150, Y, .1, { font: 'block' }]], fx: (g, t) => { const gr = g.createRadialGradient(960, 0, 20, 960, 600, 700); gr.addColorStop(0, 'rgba(255,240,180,.5)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); crowd(g, t, 8, 1130, { col: 'rgba(14,13,18,.9)', armsUp: 1 }); } },
    { bg: 'zinc', hero: { x: 1380, pose: POSE.point, glow: C.green }, w: [['ORIGINAL', 620, 360, 180, C.green, .1, { font: 'tag', rot: -.06 }], ['BLESSING', 620, 520, 100, Y, .6, { font: 'marker' }]], d: [['star', 250, 180, 60, Y, .4]] },
    { bg: 'conc', hero: { x: 1300, pose: 'run', glow: CY, slide: -300 }, w: [['TROUBLE NO FIT CATCH', 960, 240, 100, C.red, .1, { font: 'block' }]],
      fx: (g, t, a) => { const lag = eout(pr(t, a.t0, 1.6)); g.save(); g.globalAlpha = .9; figure(g, 500 - lag * 400, 900, 1.3, 'rgba(120,20,20,.85)', { frown: 1 }); g.restore(); } },
    { bg: 'brickN', hero: { x: 1180, mode: 'bust', glow: PU }, w: [['MY HEAD', 520, 330, 150, PU, .1, { font: 'block' }]], d: [['bulb', 520, 600, 130, Y, .5]] },
    { bg: 'rain', hero: { x: 960, pose: POSE.stand, glow: CY }, w: [['E NO EASY', 960, 220, 160, CY, .1, { font: 'tag' }]] },
    { bg: 'conc', hero: { x: 1300, pose: POSE.chest, glow: O_ }, w: [['NO GO LOW', 600, 300, 150, O_, .1, { font: 'block' }]], d: [['arrowDown', 600, 600, 150, C.red, .3], ['x', 600, 600, 170, C.white, .9, { w: 26 }]] },
    { bg: 'brick', hero: { x: 960, pose: POSE.up, glow: Y }, w: [['NO DULL', 960, 240, 200, Y, .1, { font: 'tag' }]], d: [['bulb', 340, 560, 140, Y, .3], ['bulb', 1580, 560, 140, Y, .5]] },
    { bg: 'concN', hero: { x: 1380, pose: POSE.point, glow: L_ }, w: [['E GO SHOW', 620, 320, 160, L_, .1, { font: 'block' }]], d: [['clock', 620, 620, 130, C.white, .4], ['arrowUp', 900, 620, 120, L_, .8]] },
  ],
  hook2: hook('zincN', CY),
  outro: [
    { bg: 'brickN', hero: { x: 1400, pose: POSE.up, glow: Y }, w: [['WELL DONE', 620, 380, 190, Y, .1, { font: 'tag' }], ['THE BIGGEST BOY', 620, 520, 100, P_, 1.4, { font: 'marker' }]], d: [['crown', 620, 190, 110, Y, .6, { w: 22 }]] },
    { bg: 'zinc', hero: { x: 960, pose: 'dance', glow: L_ }, w: [['OYA GAGA GUGU', 960, 260, 190, L_, .05, { font: 'tag', rot: -.04 }]] },
    { bg: 'roof', hero: { x: 960, y: 840, pose: 'dance', glow: P_ }, w: [['STREET DON HEAR', 960, 230, 130, P_, .2, { font: 'block' }], ['THE VOICE', 960, 380, 120, CY, 1.4, { font: 'tag' }]],
      d: [['waves', 420, 560, 140, L_, .8], ['waves', 1500, 560, 140, L_, 1.0, { rot: 3.14 }], ['speaker', 220, 720, 110, CY, .4], ['speaker', 1700, 720, 110, CY, .5]] },
    { bg: 'brick', hero: { x: 1380, pose: POSE.up, glow: Y }, w: [['BABA GOD', 620, 300, 170, Y, .1, { font: 'tag' }], ['LAGOS BOY', 620, 480, 150, P_, .8, { font: 'block' }]], d: [['sun', 620, 700, 120, Y, .4]] },
  ],
};
const SHOTS = [{ t0: 0, sc: 'title', a: { t0: 0 } }];
for (const l of TM.lines) {
  const list = PLAN[l.sec]; if (!list) continue;
  if (l.sec === 'outro' && l.i >= 4) { if (l.i === 4) SHOTS.push({ t0: l.t0 - 0.12, sc: 'credits', a: { t0: l.t0 } }); continue; }
  const spec = list[l.i]; if (!spec) continue;
  SHOTS.push({ t0: Math.max(0, l.t0 - 0.12), sc: 'gen', a: { ...spec, t0: l.t0 } });
  // instrumental gaps after a section -> dance shots
  if (l.sec === 'verse1' && l.i === 7) SHOTS.push({ t0: 57.1, sc: 'dance', a: { t0: 57.1, word: 'GBAM!', bgs: ['zinc', 'brick'] } });
  if (l.sec === 'chorusA' && l.i === 3) SHOTS.push({ t0: 72.6, sc: 'dance', a: { t0: 72.6, word: 'OYA!', bgs: ['concN'] } });
  if (l.sec === 'hook1' && l.i === 6) SHOTS.push({ t0: 90.9, sc: 'dance', a: { t0: 90.9, word: 'OSHEY!', crowd: 1 } });
  if (l.sec === 'hook2' && l.i === 6) SHOTS.push({ t0: 150.7, sc: 'dance', a: { t0: 150.7, word: 'EKO!', crowd: 1, bgs: ['brickN', 'zincN'] } });
  if (l.sec === 'outro' && l.i === 2) SHOTS.push({ t0: 165.7, sc: 'dance', a: { t0: 165.7, word: 'GIDDEM!', crowd: 1, bgs: ['roof', 'brickN'] } });
}
SHOTS.sort((a, b) => a.t0 - b.t0);
SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); S[sh.sc](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyrics on a strip of tape ----------------
function lyric(g, t) {
  const l = TM.lines.find(l => t >= l.t0 - 0.1 && t < l.t1); if (!l || l.sec === 'intro') return;
  const a = Math.min(pr(t, l.t0 - 0.1, 0.15), 1 - pr(t, l.t1 - 0.15, 0.15)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `900 44px Nunito`; const tw = g.measureText(l.text).width, R = rng(l.t0 * 10 | 0);
  g.translate(W / 2, 1006); g.rotate((R() - .5) * .02); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  g.fillStyle = C.tape; g.beginPath(); const x0 = -tw / 2 - 40, x1 = tw / 2 + 40; g.moveTo(x0, -34);
  for (let x = x0; x <= x1; x += 18) g.lineTo(x, -34 + (R() - .5) * 3); g.lineTo(x1 + 8, -20); g.lineTo(x1 - 4, 0); g.lineTo(x1 + 8, 20); g.lineTo(x1, 34);
  for (let x = x1; x >= x0; x -= 18) g.lineTo(x, 34 + (R() - .5) * 3); g.lineTo(x0 - 8, 18); g.lineTo(x0 + 4, 0); g.lineTo(x0 - 8, -18); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, 0, 2); g.restore();
}

function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], wipe = 0.3, k = (t - sh.t0) / wipe;
  g.save(); const z = 1 + 0.008 * pulse(t); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  if (i > 0 && k < 1) {
    // spray-swipe: a slanted band of paint sweeps left-to-right revealing the new wall
    pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); g.drawImage(PREV, 0, 0);
    const e = eio(k), x = -500 + e * (W + 1000), sl = 380, col = NEON[i % 6];
    g.save(); g.beginPath(); g.moveTo(-600, -10); g.lineTo(x + sl, -10); g.lineTo(x - sl, H + 10); g.lineTo(-600, H + 10); g.closePath(); g.clip(); drawShot(g, sh, t); g.restore();
    g.save(); g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 50; g.strokeStyle = col; g.lineWidth = 120; g.beginPath(); g.moveTo(x + sl, -40); g.lineTo(x - sl, H + 40); g.stroke();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 20; g.stroke(); g.restore();
    const R = rng(i * 17); g.fillStyle = col; for (let j = 0; j < 140; j++) { const f = R(), px = x + sl - f * 2 * sl + (R() - .5) * 220, py = -40 + f * (H + 80); g.fillRect(px, py, 4, 4); }
  } else drawShot(g, sh, t);
  g.restore();
  lyric(g, t);
  // grit + vignette
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.12; g.fillStyle = NOISEP; g.fillRect(0, 0, W, H); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const f = Math.min(pr(t, 0, 1.0), 1 - pr(t, DUR - 3.0, 2.9)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.NOTES = TM.lines.map(l => ({ t0: l.t0, t1: l.t1, s: l.text }));
window.SHOTS = SHOTS;
Promise.all(["100px 'Sedgwick Ave Display'", '100px Bungee', "100px 'Permanent Marker'", '900 40px Nunito'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => {
  // walls were drawn before fonts loaded: redraw them now
  WALLS.brick = wallCanvas('brick', 3); WALLS.conc = wallCanvas('conc', 7); WALLS.zinc = wallCanvas('zinc', 9); WALLS.brickB = wallCanvas('brick', 21);
  render(0); window.READY = true; });
})();
