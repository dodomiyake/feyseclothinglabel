// "Na Who Wan Curse" (Metheues) · roots-reggae screen-print poster music video
// Deterministic: window.render(t) draws frame t. Every shape is printed: a flat colour layer, an ink plate slightly
// off-register under it, halftone dots and paper grain on top.
(() => {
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
const beatI = t => Math.floor((t - PH0) / BP);
const pulse = t => Math.exp(-((((t - PH0) % BP) + BP) % BP) * 8);
const on2 = t => Math.floor(t * 12) / 12;

// ---------------- palette ----------------
const C = { paper: '#EFE1C2', paper2: '#E2CFA6', ink: '#1C1410', red: '#C42F27', red2: '#8E1E1A', gold: '#F2B12E', gold2: '#D98E14', green: '#1F7A43', green2: '#11502A',
  brown: '#6A3B20', brown2: '#4A2814', sky: '#F7D98C', cream: '#FFF3D6', smoke: '#3B3431', blue: '#2E6E9E' };
const RG = [C.red, C.gold, C.green];

// ---------------- print textures ----------------
const GRAIN = mk(512, 512); { const g = GRAIN.getContext('2d'), im = g.createImageData(512, 512), R = rng(5);
  for (let i = 0; i < im.data.length; i += 4) { const v = 150 + (R() - .5) * 120; im.data[i] = v + 10; im.data[i + 1] = v; im.data[i + 2] = v - 14; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); g.strokeStyle = 'rgba(90,60,30,.25)'; g.lineWidth = 1; for (let i = 0; i < 260; i++) { const x = R() * 512, y = R() * 512, a = R() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); } }
const GRAINP = ctx.createPattern(GRAIN, 'repeat');
const DOTS = mk(14, 14); { const g = DOTS.getContext('2d'); g.fillStyle = 'rgba(28,20,16,1)'; g.beginPath(); g.arc(7, 7, 3.2, 0, 6.283); g.fill(); }
const DOTSP = ctx.createPattern(DOTS, 'repeat');
// scratch canvas for printed shapes and words
const MO = mk(1000, 1000), mog = MO.getContext('2d'), MS = mk(1000, 1000), msg = MS.getContext('2d');
function printed(g, x, y, size, draw, o = {}) {
  // draw(c) paints the shape centred at 0,0 inside a 1000px card scaled so 'size' ~ radius 300
  const sc = size / 300;
  mog.setTransform(1, 0, 0, 1, 0, 0); mog.globalCompositeOperation = 'source-over'; mog.globalAlpha = 1; mog.clearRect(0, 0, 1000, 1000);
  mog.save(); mog.translate(500, 500); draw(mog); mog.restore();
  // halftone shade on the lower-right of the shape
  mog.save(); mog.globalCompositeOperation = 'source-atop'; const gr = mog.createLinearGradient(300, 300, 800, 800); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  mog.globalAlpha = .22; mog.fillStyle = DOTSP; mog.fillRect(0, 0, 1000, 1000); mog.restore();
  msg.setTransform(1, 0, 0, 1, 0, 0); msg.globalCompositeOperation = 'source-over'; msg.clearRect(0, 0, 1000, 1000); msg.drawImage(MO, 0, 0);
  msg.globalCompositeOperation = 'source-in'; msg.fillStyle = o.plate || C.ink; msg.fillRect(0, 0, 1000, 1000);
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(sc * (o.flip ? -1 : 1), sc);
  const off = o.off ?? 14; g.drawImage(MS, -500 + off, -500 + off); g.drawImage(MO, -500, -500); g.restore();
}
// path helpers inside a printed card
const fillS = (c, col, f, line = 10) => { c.beginPath(); f(c); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = C.ink; c.lineJoin = 'round'; c.stroke(); } };
const star = (c, n, r1, r2, a0 = -Math.PI / 2) => { for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = a0 + i * Math.PI / n; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };

// ---------------- motifs (drawn centred, ~300px radius) ----------------
const MOT = {
  crown: (c, col) => { fillS(c, col || C.gold, q => { q.moveTo(-250, 140); q.lineTo(-270, -130); q.lineTo(-140, 10); q.lineTo(0, -200); q.lineTo(140, 10); q.lineTo(270, -130); q.lineTo(250, 140); q.closePath(); }, 14);
    fillS(c, C.red, q => q.rect(-250, 100, 500, 60), 10); for (const [x, y, k] of [[-270, -150, C.green], [0, -225, C.red], [270, -150, C.green]]) fillS(c, k, q => q.arc(x, y, 34, 0, 6.283), 10);
    for (const x of [-140, 0, 140]) fillS(c, x ? C.green : C.red, q => q.arc(x, 60, 26, 0, 6.283), 8); },
  lion: (c, col, t) => { const R = rng(4);
    fillS(c, col || C.gold, q => star(q, 18, 300, 225), 14);
    fillS(c, C.gold2, q => star(q, 18, 240, 190, -Math.PI / 2 + .17), 0);
    fillS(c, C.brown, q => { q.moveTo(-150, -110); q.quadraticCurveTo(0, -190, 150, -110); q.quadraticCurveTo(185, 60, 90, 170); q.quadraticCurveTo(0, 215, -90, 170); q.quadraticCurveTo(-185, 60, -150, -110); }, 12);
    fillS(c, C.gold2, q => { q.ellipse(0, 105, 95, 75, 0, 0, 6.283); }, 0);
    for (const s of [-1, 1]) { fillS(c, C.cream, q => q.ellipse(s * 62, -30, 34, 22, s * .2, 0, 6.283), 8); fillS(c, C.ink, q => q.arc(s * 62, -28, 12, 0, 6.283), 0);
      fillS(c, C.brown2, q => { q.moveTo(s * 25, -70); q.lineTo(s * 110, -80); }, 12); fillS(c, C.brown, q => q.arc(s * 150, -150, 46, 0, 6.283), 12); }
    fillS(c, C.ink, q => { q.moveTo(-44, 50); q.lineTo(44, 50); q.lineTo(0, 92); q.closePath(); }, 0);
    c.strokeStyle = C.ink; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 92); c.lineTo(0, 120); c.moveTo(-60, 140); c.quadraticCurveTo(0, 170, 60, 140); c.stroke(); },
  speaker: (c, col, t) => { const p = 1 + .08 * pulse(t); fillS(c, col || C.ink, q => q.roundRect(-190, -280, 380, 560, 24), 12);
    for (const [y, r] of [[-150, 95], [120, 140]]) { fillS(c, C.smoke, q => q.arc(0, y, r * p, 0, 6.283), 10); fillS(c, C.gold, q => q.arc(0, y, r * .38 * p, 0, 6.283), 8); } },
  hand: (c, col) => { const k = col || C.brown; // pointing to the right
    fillS(c, k, q => { q.moveTo(-240, -70); q.lineTo(-40, -70); q.lineTo(-20, -40); q.lineTo(250, -40); q.quadraticCurveTo(285, -15, 250, 10); q.lineTo(40, 10);
      q.lineTo(40, 40); q.quadraticCurveTo(60, 60, 40, 80); q.lineTo(30, 100); q.quadraticCurveTo(45, 125, 20, 140); q.lineTo(-60, 150); q.quadraticCurveTo(-100, 140, -110, 110); q.lineTo(-240, 110); q.closePath(); }, 12);
    fillS(c, C.red, q => q.rect(-300, -80, 70, 200), 10); },
  drop: (c, col) => { fillS(c, col || C.gold, q => { q.moveTo(0, -260); q.bezierCurveTo(120, -60, 190, 40, 190, 110); q.arc(0, 110, 190, 0, Math.PI); q.bezierCurveTo(-190, 40, -120, -60, 0, -260); }, 12);
    fillS(c, C.cream, q => q.ellipse(-70, 90, 30, 60, .4, 0, 6.283), 0); },
  flame: (c, col, t) => { const w = Math.sin(on2(t) * 18) * 18;
    fillS(c, col || C.red, q => { q.moveTo(0 + w, -290); q.bezierCurveTo(150, -100, 210, 40, 180, 140); q.quadraticCurveTo(120, 280, 0, 280); q.quadraticCurveTo(-120, 280, -180, 140); q.bezierCurveTo(-210, 40, -100, -80, 0 + w, -290); }, 12);
    fillS(c, C.gold, q => { q.moveTo(-w * .6, -90); q.bezierCurveTo(90, 20, 120, 120, 90, 180); q.quadraticCurveTo(50, 250, 0, 250); q.quadraticCurveTo(-50, 250, -90, 180); q.bezierCurveTo(-120, 120, -90, 20, -w * .6, -90); }, 0); },
  star: (c, col) => fillS(c, col || C.gold, q => star(q, 5, 290, 120), 12),
  sun: (c, col, t) => { c.save(); c.rotate(t * .3); fillS(c, C.gold2, q => star(q, 16, 300, 200), 10); c.restore(); fillS(c, col || C.gold, q => q.arc(0, 0, 190, 0, 6.283), 12); },
  q: (c, col) => { c.font = '560px "Alfa Slab One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = C.ink; c.strokeText('?', 0, 20); c.fillStyle = col || C.gold; c.fillText('?', 0, 20); },
  x: (c, col) => { c.lineCap = 'round'; for (const [w, k] of [[110, C.ink], [80, col || C.red]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(-230, -230); c.lineTo(230, 230); c.moveTo(230, -230); c.lineTo(-230, 230); c.stroke(); } },
  arrowUp: (c, col) => fillS(c, col || C.green, q => { q.moveTo(0, -290); q.lineTo(230, -40); q.lineTo(90, -40); q.lineTo(90, 280); q.lineTo(-90, 280); q.lineTo(-90, -40); q.lineTo(-230, -40); q.closePath(); }, 14),
  shield: (c, col) => { fillS(c, col || C.green, q => { q.moveTo(0, -280); q.quadraticCurveTo(150, -200, 250, -220); q.quadraticCurveTo(260, 120, 0, 290); q.quadraticCurveTo(-260, 120, -250, -220); q.quadraticCurveTo(-150, -200, 0, -280); }, 14);
    fillS(c, C.gold, q => star(q, 5, 130, 55), 8); },
  clock: (c, col, t) => { fillS(c, col || C.cream, q => q.arc(0, 0, 260, 0, 6.283), 16); c.strokeStyle = C.ink; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.lineWidth = 12; c.beginPath(); c.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); c.lineTo(Math.cos(a) * 230, Math.sin(a) * 230); c.stroke(); }
    const a1 = on2(t) * 1.4, a2 = on2(t) * .12; c.lineWidth = 22; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a1) * 180, -Math.cos(a1) * 180); c.stroke(); c.lineWidth = 28; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a2) * 120, -Math.cos(a2) * 120); c.stroke(); },
  foot: (c, col) => { fillS(c, col || C.gold, q => q.ellipse(0, 60, 110, 190, 0, 0, 6.283), 12); for (let i = 0; i < 5; i++) fillS(c, col || C.gold, q => q.arc(-90 + i * 45, -175 + Math.abs(i - 1.5) * 14, 30 - i * 3, 0, 6.283), 8); },
  smoke: (c, col, t) => { const R = rng(9); fillS(c, col || C.smoke, q => { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; q.moveTo(Math.cos(a) * 150 + 110, Math.sin(a) * 110); q.arc(Math.cos(a) * 150, Math.sin(a) * 110, 110 + R() * 40, 0, 6.283); } }, 0);
    for (const s of [-1, 1]) { fillS(c, C.red, q => q.ellipse(s * 70, -10, 34, 20, s * -.3, 0, 6.283), 6); } fillS(c, C.ink, q => { q.moveTo(-70, 80); q.quadraticCurveTo(0, 40, 70, 80); }, 12); },
  scroll: (c, col, t, o) => { const k = o.k ?? 1, h = 40 + 460 * k;
    fillS(c, col || C.cream, q => q.rect(-220, -h / 2, 440, h), 12);
    c.strokeStyle = C.ink; c.lineWidth = 12; for (let y = -h / 2 + 60; y < h / 2 - 40; y += 56) { c.beginPath(); c.moveTo(-160, y); c.lineTo(160 - ((y * 7) % 90), y); c.stroke(); }
    for (const s of [-1, 1]) fillS(c, C.brown, q => q.roundRect(-260, s * h / 2 - 30, 520, 60, 30), 12); },
  throne: (c, col) => { fillS(c, col || C.red, q => { q.moveTo(-170, 280); q.lineTo(-170, -200); q.quadraticCurveTo(-170, -290, -80, -290); q.lineTo(80, -290); q.quadraticCurveTo(170, -290, 170, -200); q.lineTo(170, 280); q.closePath(); }, 14);
    fillS(c, C.gold, q => q.rect(-240, 60, 480, 70), 12); for (const s of [-1, 1]) fillS(c, C.gold, q => q.rect(s * 205 - 25, 130, 50, 160), 10);
    fillS(c, C.gold, q => star(q, 5, 80, 34), 8); },
  bucket: (c, col, t, o) => { c.save(); c.rotate(-.7); fillS(c, col || C.blue, q => { q.moveTo(-150, -150); q.lineTo(150, -150); q.lineTo(110, 200); q.lineTo(-110, 200); q.closePath(); }, 14); c.restore(); },
  note: (c, col) => { fillS(c, col || C.gold, q => { q.ellipse(-60, 170, 110, 80, -.4, 0, 6.283); }, 12); fillS(c, col || C.gold, q => { q.rect(30, -250, 40, 420); }, 10); fillS(c, col || C.gold, q => { q.moveTo(30, -250); q.quadraticCurveTo(200, -200, 180, -50); q.quadraticCurveTo(140, -150, 70, -150); q.closePath(); }, 10); },
  bolt: (c, col) => fillS(c, col || C.gold, q => { q.moveTo(60, -290); q.lineTo(-170, 40); q.lineTo(-10, 40); q.lineTo(-80, 290); q.lineTo(170, -60); q.lineTo(10, -60); q.closePath(); }, 14),
  mic: (c, col) => { fillS(c, C.smoke, q => q.roundRect(-45, -40, 90, 320, 30), 12); fillS(c, col || C.gold, q => q.arc(0, -140, 130, 0, 6.283), 14);
    c.strokeStyle = C.ink; c.lineWidth = 8; for (let i = -100; i <= 100; i += 40) { c.beginPath(); c.moveTo(i, -250); c.lineTo(i, -30); c.stroke(); c.beginPath(); c.moveTo(-120, -140 + i); c.lineTo(120, -140 + i); c.stroke(); } },
};
function motif(g, kind, x, y, s, col, t, t0, o = {}) {
  if (t < t0) return; const k = clamp((t - t0) / .3), sc = o.pop === false ? 1 : back(k);
  if (sc <= 0.01) return; g.save(); g.globalAlpha = clamp(k * 3);
  const bob = o.bob ? Math.sin((t - PH0) / BP * Math.PI) * s * .05 : 0;
  printed(g, x, y + bob, s * sc, c => MOT[kind](c, col, t, o), { rot: o.rot, flip: o.flip, plate: o.plate, off: o.off });
  g.restore();
}

// ---------------- stamped poster type ----------------
function stamp(g, text, x, y, size, col, t, t0, o = {}) {
  if (t < t0) return; const k = clamp((t - t0) / .22);
  g.save(); g.font = `${size}px "Alfa Slab One"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let w = g.measureText(text).width; const fit = o.maxW && w > o.maxW ? o.maxW / w : 1;
  const sc = (1.5 - .5 * eout(k)) * fit; g.globalAlpha = clamp(k * 2.5);
  g.translate(x, y); g.rotate(o.rot || 0); g.scale(sc, sc);
  const off = size * .07; g.fillStyle = o.under || C.ink; g.fillText(text, off, off);
  g.lineWidth = size * .08; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.strokeText(text, 0, 0);
  g.fillStyle = col; g.fillText(text, 0, 0);
  if (o.dots !== false) { g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); }
  g.restore();
}

// ---------------- backgrounds ----------------
function sunburst(g, cx, cy, a, b, n, rot) {
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.beginPath();
  for (let i = 0; i < n; i++) { const a0 = rot + i / n * 6.283, a1 = a0 + 3.1416 / n; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 3000, cy + Math.sin(a0) * 3000); g.lineTo(cx + Math.cos(a1) * 3000, cy + Math.sin(a1) * 3000); g.closePath(); }
  g.fill();
}
function hills(g, y, col, seed, amp = 50) { const R = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y);
  let x = 0; while (x < W + 200) { const w = 260 + R() * 260; g.quadraticCurveTo(x + w / 2, y - amp - R() * amp, x + w, y); x += w; } g.lineTo(W, H); g.closePath(); g.fill();
  g.strokeStyle = C.ink; g.lineWidth = 6; g.stroke(); }
function disc(g, x, y, r, col) { g.fillStyle = C.ink; g.beginPath(); g.arc(x + 10, y + 10, r, 0, 6.283); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke(); }
function bands(g, t, cols) { const h = H / cols.length; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h, W, h + 1); }); }
function flames(g, t, y, n, seed) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = (i + .5) / n * W + (R() - .5) * 80, s = 70 + R() * 90; motif(g, 'flame', x, y - s * .4 + Math.sin(on2(t) * 9 + i) * 8, s, i % 2 ? C.red : C.gold2, t, -1, { pop: false, off: 8 }); } }
function crowd(g, t, n, y, o = {}) { // ink silhouettes; o.point: 1 = point right, -1 = point left, 0 = up
  const R = rng(o.seed || 3);
  for (let i = 0; i < n; i++) { const x = (o.x0 ?? 0) + (i + .5) / n * (o.w ?? W) + (R() - .5) * 50, s = (o.s ?? 1) * (.85 + R() * .3), hop = o.hop ? Math.abs(Math.sin((t - PH0) / BP * Math.PI + i)) * 18 : 0;
    const yy = y - hop; g.fillStyle = o.col || C.ink;
    g.beginPath(); g.arc(x, yy - 210 * s, 46 * s, 0, 6.283); g.fill();
    g.beginPath(); g.moveTo(x - 70 * s, yy); g.quadraticCurveTo(x - 80 * s, yy - 150 * s, x - 30 * s, yy - 160 * s); g.lineTo(x + 30 * s, yy - 160 * s); g.quadraticCurveTo(x + 80 * s, yy - 150 * s, x + 70 * s, yy); g.closePath(); g.fill();
    g.strokeStyle = o.col || C.ink; g.lineCap = 'round'; g.lineWidth = 22 * s; g.beginPath(); const dir = typeof o.point === 'function' ? o.point(x) : o.point;
    if (dir === 0 || o.armsUp) { g.moveTo(x - 40 * s, yy - 140 * s); g.lineTo(x - 70 * s, yy - 300 * s); g.moveTo(x + 40 * s, yy - 140 * s); g.lineTo(x + 70 * s, yy - 300 * s); }
    else if (dir) { g.moveTo(x + dir * 30 * s, yy - 140 * s); g.lineTo(x + dir * 150 * s, yy - 190 * s); g.lineTo(x + dir * 200 * s, yy - 196 * s); }
    g.stroke(); }
}
const BG = {
  flag: (g, t) => { bands(g, t, [C.red, C.gold, C.green]); disc(g, 960, 540, 230 + 6 * pulse(t), C.gold2); },
  bands: (g, t) => bands(g, t, [C.red, C.gold, C.green]),
  sunR: (g, t) => { sunburst(g, 960, 980, C.red, C.red2, 22, t * .04); disc(g, 960, 980, 260, C.gold); hills(g, 900, C.green, 3, 40); },
  sunG: (g, t) => { sunburst(g, 960, 600, C.gold, C.gold2, 26, -t * .05); hills(g, 920, C.green2, 7, 30); },
  sunN: (g, t) => { sunburst(g, 960, 1080, C.green2, C.green, 20, t * .03); disc(g, 1500, 210, 90, C.cream); hills(g, 930, C.ink, 9, 30); },
  road: (g, t) => { g.fillStyle = C.sky; g.fillRect(0, 0, W, 640); disc(g, 1440, 360, 150, C.red); hills(g, 640, C.brown, 12, 60);
    g.fillStyle = C.paper2; g.beginPath(); g.moveTo(880, 640); g.lineTo(1040, 640); g.lineTo(1500, H); g.lineTo(420, H); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
    const R = rng(5); g.fillStyle = C.brown2; for (let i = 0; i < 26; i++) { const yy = 660 + R() * 420, s = (yy - 600) / 420; g.beginPath(); g.ellipse(480 + R() * 960, yy, 30 * s, 14 * s, 0, 0, 6.283); g.fill(); } },
  fire: (g, t) => { sunburst(g, 960, 1080, C.red2, C.red, 18, -t * .06); flames(g, t, 1060, 9, 4); },
  light: (g, t) => { g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = .9; sunburst(g, 960, -200, 'rgba(0,0,0,0)', C.gold, 18, Math.PI / 2 - .9 + Math.sin(t * .3) * .02); g.restore(); hills(g, 950, C.green, 4, 20); },
  sound: (g, t) => { sunburst(g, 960, 540, C.ink, '#2A201A', 24, t * .05); for (let i = 0; i < 6; i++) motif(g, 'speaker', 160 + i * 320, 560, 210, i % 2 ? C.green2 : C.red2, t, -1, { pop: false }); },
  mud: (g, t) => { g.fillStyle = C.paper2; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, W, 560); g.clip(); sunburst(g, 960, -100, C.paper, C.gold, 16, Math.PI / 2 - .8); g.restore();
    g.fillStyle = C.brown; g.beginPath(); g.moveTo(0, 620); for (let x = 0; x <= W; x += 80) g.lineTo(x, 620 + Math.sin(x * .02) * 24); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke(); },
  paperR: (g, t) => { g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.fillStyle = C.red; g.fillRect(0, 0, W, 90); g.fillRect(0, H - 90, W, 90); g.fillStyle = C.gold; g.fillRect(0, 90, W, 22); g.fillRect(0, H - 112, W, 22); },
  night: (g, t) => { g.fillStyle = '#16261B'; g.fillRect(0, 0, W, H); const R = rng(2); g.fillStyle = C.cream; for (let i = 0; i < 80; i++) { const s = 2 + R() * 4; g.fillRect(R() * W, R() * 700, s, s); } disc(g, 1520, 220, 100, C.cream); hills(g, 900, C.green2, 5, 50); },
};

// ---------------- the character, printed ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), SIL = mk(1400, 1800), slg = SIL.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, point: { lsh: 0.22, lel: -0.25, rsh: 2.75, rel: 0.15 },
  open: { lsh: -1.6, lel: -0.2, rsh: 1.6, rel: 0.2 }, chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 },
  shrug: { lsh: -1.1, lel: 1.3, rsh: 1.1, rel: -1.3 }, halt: { lsh: 0.22, lel: -0.25, rsh: 1.7, rel: 1.3 }, fold: { lsh: 0.6, lel: 2.2, rsh: -0.6, rel: -2.2 },
  D: [{ lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, { lsh: -1.2, lel: -1.2, rsh: 2.4, rel: 0.6 }, { lsh: -2.4, lel: -0.6, rsh: 1.2, rel: 1.2 }, { lsh: -0.6, lel: -1.4, rsh: 0.6, rel: 1.4 }],
};
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.t1 - .3 && l.sec !== 'intro' && !(l.sec === 'outro' && l.i >= 6));
function hero(g, x, feetY, height, t, o = {}) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.5;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 8) % 4] : 0, blink = o.blink ?? ((t % 3.7) > 3.55 ? 1 : 0);
  const ho = { set: o.set || 'day', turn: o.turn ?? 0.15, expr: o.expr || (sing ? 'grin' : 'cool'), mouth, blink, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 980 });
  else {
    let pose = o.pose || POSE.stand;
    if (pose === 'dance') { const b = beatI(t); pose = { ...POSE.D[((b % 4) + 4) % 4], lhip: -0.2, lkn: 0.25 * (b % 2), rhip: 0.2, rkn: -0.25 * ((b + 1) % 2), bob: (b % 2) * 16 }; }
    if (pose === 'walk') { const ph = (t - PH0) / BP * Math.PI * .5; pose = { lsh: 0.35 * Math.sin(ph), lel: -0.4, rsh: -0.35 * Math.sin(ph), rel: 0.4, lhip: 0.3 * Math.sin(ph), lkn: -0.2, rhip: -0.3 * Math.sin(ph), rkn: -0.2, bob: Math.abs(Math.sin(ph)) * -8 }; }
    if (pose === 'skank') { const ph = (t - PH0) / BP * Math.PI; pose = { lsh: -0.9 + 0.5 * Math.sin(ph), lel: -1.1, rsh: 0.9 - 0.5 * Math.sin(ph), rel: 1.1, lhip: 0.25 * Math.sin(ph), lkn: 0.35, rhip: -0.25 * Math.sin(ph), rkn: -0.35, lean: 0.06 * Math.sin(ph), bob: Math.abs(Math.sin(ph)) * 18 }; }
    C80.body(chg, pose, ho);
  }
  API_LW.v = 1; chg.restore();
  // print finish: warm wash + halftone dots on the drawing only
  chg.save(); chg.globalCompositeOperation = 'source-atop'; const gr = chg.createLinearGradient(0, 200, 1400, 1700); gr.addColorStop(0, 'rgba(255,220,150,.16)'); gr.addColorStop(1, 'rgba(120,30,10,.18)');
  chg.fillStyle = gr; chg.fillRect(0, 0, 1400, 1800); chg.globalAlpha = .13; chg.fillStyle = DOTSP; chg.fillRect(0, 0, 1400, 1800); chg.restore();
  slg.setTransform(1, 0, 0, 1, 0, 0); slg.clearRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over'; slg.drawImage(CH, 0, 0);
  slg.globalCompositeOperation = 'source-in'; slg.fillStyle = C.ink; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over';
  const s = height / 1280, plate = o.plate || C.red; g.save(); g.translate(x, feetY); if (o.flip) g.scale(-1, 1); g.rotate(o.rot || 0); g.scale(s, s); g.translate(-700, -1600);
  // off-register colour plate, thick ink keyline, then the drawing
  g.save(); g.globalCompositeOperation = 'source-over'; slg.globalCompositeOperation = 'source-in'; slg.fillStyle = plate; slg.fillRect(0, 0, 1400, 1800); g.drawImage(SIL, 30, 22); g.restore();
  slg.fillStyle = C.ink; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.drawImage(SIL, Math.cos(a) * 12, Math.sin(a) * 12); }
  g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- scenes ----------------
const S = {};
// generic shot: { bg, hero: {x, y, h, pose, mode, expr, flip, plate, rise}, w: [[text,x,y,size,col,delay,{rot,under,maxW}]], d: [[kind,x,y,s,col,delay,{...}]], fx, fx2 }
S.gen = (g, t, k, a) => {
  BG[a.bg](g, t);
  if (a.fx) a.fx(g, t, a);
  (a.d || []).forEach(([kind, x, y, s, col, dl, o]) => { if (!(o && o.front)) motif(g, kind, x, y, s, col, t, a.t0 + dl, o || {}); });
  if (a.hero) { const h = a.hero, slide = h.slide ? (1 - eout(pr(t, a.t0, .6))) * h.slide : 0, rise = h.rise ? (1 - eout(pr(t, a.t0, 1.4))) * h.rise : 0;
    hero(g, h.x + slide, (h.y ?? (h.mode === 'bust' ? H + 40 : 960)) + rise, h.h ?? (h.mode === 'bust' ? 980 : 640), t, { ...h, rot: typeof h.rot === 'function' ? h.rot(t - a.t0) : h.rot }); }
  (a.d || []).forEach(([kind, x, y, s, col, dl, o]) => { if (o && o.front) motif(g, kind, x, y, s, col, t, a.t0 + dl, o); });
  (a.w || []).forEach(([txt, x, y, size, col, dl, o]) => stamp(g, txt, x, y, size, col, t, a.t0 + dl, o || {}));
  if (a.fx2) a.fx2(g, t, a);
};
S.title = (g, t) => {
  BG.flag(g, t);
  motif(g, 'lion', 960, 560, 200, C.gold, t, 2.2, { bob: 1 });
  stamp(g, 'VIBES AND BLUES', 960, 150, 70, C.cream, t, 0.22);
  stamp(g, 'NA WHO WAN', 960, 860, 120, C.gold, t, 4.18 - .1, { under: C.red2 });
  stamp(g, 'CURSE?', 960, 1010, 170, C.cream, t, 5.2, { under: C.red2 });
  stamp(g, 'METHEUES', 960, 290, 100, C.gold, t, 7.67, { rot: -.03 });
  if (t > 10.2) stamp(g, 'JAH!', 300, 560, 130, C.gold, t, 10.4, { rot: -.12 });
  if (t > 12.2) stamp(g, 'JAH!', 1620, 560, 130, C.gold, t, 12.4, { rot: .12 });
  if (t > 15) motif(g, 'crown', 960, 260 - 0 * pr(t, 15, 1), 120, C.gold, t, 15.2);
};
S.dance = (g, t, k, a) => { const bar = Math.floor((t - a.t0) / (BP * 4)), bgs = a.bgs || ['sound', 'flag'];
  BG[bgs[bar % bgs.length]](g, t);
  stamp(g, a.word || 'AH-AH-AI', 960, 230, 150, RG[(bar + 1) % 3], t, a.t0 + bar * BP * 4, { rot: bar % 2 ? .04 : -.04 });
  const R = rng(bar + 7); for (let i = 0; i < 4; i++) motif(g, ['note', 'star', 'bolt', 'note'][i], 200 + i * 500 + R() * 120, 420 + R() * 260, 70 + R() * 30, RG[(i + bar) % 3], t, a.t0 + bar * BP * 4 + i * BP);
  hero(g, 960, 990, 600, t, { pose: 'skank', mouth: false, plate: RG[bar % 3] });
  if (a.crowd) crowd(g, t, 9, 1150, { hop: 1, armsUp: 1 });
};
S.credits = (g, t, k, a) => {
  BG.bands(g, t);
  motif(g, 'lion', 560, 560, 200, C.gold, t, 124.0, { bob: 1 });
  stamp(g, 'VIBES AND BLUES', 680, 190, 84, C.cream, t, 124.31);
  stamp(g, 'METHEUES', 680, 880, 150, C.gold, t, 127.85, { under: C.red2 });
  stamp(g, 'METHEUES MUSIC', 680, 1010, 80, C.cream, t, 129.56);
  hero(g, 1480, 1000, 700, t, { pose: t > 129.5 ? POSE.up : POSE.wave, mouth: false, expr: 'smile', plate: C.green2 });
  motif(g, 'crown', 1480, 210, 90, C.gold, t, 125.5);
};

// ---------------- the plan: one shot per sung line ----------------
const finger = (x, y, s, dir, dl, col) => ['hand', x, y, s, col || C.brown, dl, { flip: dir < 0, bob: 1, front: 1 }];
const chorus = (v) => {
  const bgA = v ? 'night' : 'sunR', bgB = v ? 'fire' : 'paperR';
  return [
    { bg: bgA, hero: { x: 960, pose: POSE.up, plate: C.green }, w: [['NA WHO WAN CURSE', 960, 190, 130, C.gold, .05, { under: C.red2 }], ['AH-AH-AI!', 960, 330, 80, C.cream, 3.0]],
      fx2: (g, t, a) => motif(g, 'crown', 960, 300, 90, C.gold, t, a.t0 + 1.2, { bob: 1 }) },
    { bg: bgB, hero: { x: 960, pose: POSE.fold, expr: 'cool', plate: C.gold },
      fx: (g, t, a) => crowd(g, t, 3, 1110, { x0: 0, w: 640, point: 1, col: C.ink }), fx2: (g, t, a) => { crowd(g, t, 3, 1110, { x0: 1280, w: 640, point: -1, col: C.ink, seed: 8 });
        motif(g, 'hand', 380, 520, 120, C.brown, t, a.t0 + .3, { bob: 1 }); motif(g, 'hand', 1540, 520, 120, C.brown, t, a.t0 + .6, { flip: 1, bob: 1 }); },
      w: [['RUDE WIDE KING', 960, 200, 140, C.gold, 1.6, { under: C.red2 }]] },
    { bg: 'sunG', hero: { x: 960, pose: POSE.shrug, expr: 'smile', plate: C.red }, w: [["I DON'T KNOW", 960, 230, 150, C.cream, .05]], d: [['q', 420, 520, 150, C.red, .1], ['q', 1500, 520, 150, C.green, .25]] },
    { bg: v ? 'sunN' : 'flag', hero: { x: 1300, mode: 'bust', expr: 'smile', plate: C.green }, w: [['THE LORD', 560, 400, 130, C.gold, .4, { under: C.red2 }], ['DON BLESS', 560, 540, 130, C.cream, 1.4, { under: C.green2 }]],
      d: [['shield', 560, 790, 120, C.green, .9]],
      fx2: (g, t, a) => { [[200, 140], [470, 200], [740, 130], [1010, 200], [1240, 120]].forEach(([x, y], i) => stamp(g, ['BLAH!', 'BLAH!', 'BI-BLI', 'BAP!', 'BI-DI!'][i], x, y, 62, [C.cream, C.gold, C.cream, C.gold, C.cream][i], t, a.t0 + 3.4 + i * .18, { rot: (i % 2 ? .08 : -.08), under: C.ink })); } },
    { bg: v ? 'fire' : 'sunR', hero: { x: 960, pose: POSE.halt, expr: 'cool', plate: C.gold },
      fx: (g, t, a) => crowd(g, t, 4, 1120, { x0: 0, w: 720, point: 1, col: C.ink, seed: 5 }),
      fx2: (g, t, a) => { crowd(g, t, 4, 1120, { x0: 1200, w: 720, point: -1, col: C.ink, seed: 6 }); motif(g, 'hand', 300, 380, 100, C.brown, t, a.t0 + .2); motif(g, 'hand', 1620, 380, 100, C.brown, t, a.t0 + .4, { flip: 1 }); },
      w: [['POINTING FINGERS?', 960, 190, 120, C.cream, .1, { under: C.red2 }], ['RUDE WIDE KING', 960, 330, 100, C.gold, 1.7]] },
    { bg: 'sunG', hero: { x: 960, pose: POSE.shrug, expr: 'cool', plate: C.green }, w: [["I DON'T KNOW", 960, 230, 150, C.red, .05, { under: C.ink }]], d: [['crown', 960, 360, 80, C.gold, .2, { bob: 1 }]] },
  ];
};
const PLAN = {
  verse1: [
    { bg: 'road', hero: { x: 1000, pose: 'walk', h: 560, y: 1010, slide: -500 }, w: [['ROUGH ROAD', 560, 220, 130, C.cream, .3, { under: C.red2 }]] },
    { bg: 'sunG', hero: { x: 960, pose: POSE.fold, expr: 'cool', plate: C.green }, w: [['STILL ME STAND', 960, 200, 120, C.cream, .1, { under: C.green2 }], ['NEVER!', 1550, 520, 110, C.red, 1.4, { rot: .1 }]],
      fx: (g, t) => { g.strokeStyle = C.cream; g.lineWidth = 10; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 420 + i * 50, x = ((t * 1600 + i * 260) % (W + 500)) - 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 200, y); g.stroke(); } } },
    { bg: 'fire', hero: { x: 960, pose: POSE.fold, expr: 'cool', plate: C.gold }, w: [['THROUGH THE FIRE', 960, 200, 120, C.gold, .1, { under: C.ink }]], d: [['flame', 380, 620, 150, C.red, .2, { front: 1 }], ['flame', 1540, 620, 150, C.gold2, .4, { front: 1 }]] },
    { bg: 'light', hero: { x: 960, pose: POSE.up, y: 900, rise: 220, plate: C.gold }, w: [['HIGHER', 960, 220, 170, C.gold, .4, { under: C.red2 }]], d: [['arrowUp', 330, 600, 120, C.green, .2], ['arrowUp', 1590, 600, 120, C.green, .35]] },
    { bg: 'sunG', hero: { x: 1300, mode: 'bust', expr: 'smile', plate: C.red }, w: [['GRACE', 580, 380, 190, C.cream, .1, { under: C.red2 }], ['NO BE SMALL THING', 580, 520, 70, C.ink, .9, { under: C.gold2 }]], d: [['star', 340, 720, 90, C.red, .5], ['star', 820, 720, 70, C.green, .7]] },
    { bg: 'flag', hero: { x: 1340, pose: 'walk', plate: C.ink }, w: [['JAH GUIDE', 600, 260, 140, C.cream, .1, { under: C.ink }], ['JAH! JAH!', 600, 400, 90, C.gold, 2.1, { under: C.red2 }]],
      d: [['foot', 300, 860, 60, C.cream, .3, { rot: .2 }], ['foot', 480, 760, 60, C.cream, .6, { rot: .2 }], ['foot', 660, 860, 60, C.cream, .9, { rot: .2 }], ['foot', 840, 760, 60, C.cream, 1.2, { rot: .2 }]] },
    { bg: 'paperR', hero: { x: 1400, pose: POSE.halt, expr: 'cool', plate: C.red }, w: [['DEM BEEN DOUBT', 700, 260, 110, C.red, .1, { maxW: 1000 }], ['NOW DEM WAN LINK', 700, 400, 90, C.green, .9, { maxW: 1000 }]],
      fx: (g, t, a) => crowd(g, t, 4, 1120, { x0: 0 + eout(pr(t, a.t0 + .6, 1)) * 200, w: 900, point: 1, col: C.ink, seed: 12 }) },
    { bg: 'sunR', hero: { x: 960, mode: 'bust', expr: 'cool', plate: C.green }, w: [['NO WAY!', 1600, 470, 110, C.gold, 2.0, { rot: .1, under: C.red2 }], ['OIL PON ME HEAD', 430, 420, 80, C.cream, .1, { under: C.red2, maxW: 700 }]],
      fx2: (g, t, a) => { const k = pr(t, a.t0 + .1, 1.2); if (k < 1) motif(g, 'drop', 960, -120 + eio(k) * 330, 60, C.gold, t, a.t0, { pop: false });
        else { const kk = pr(t, a.t0 + 1.3, .6); g.save(); g.globalAlpha = 1 - kk; g.strokeStyle = C.gold; g.lineWidth = 12; for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283, r = 140 + kk * 260; g.beginPath(); g.moveTo(960 + Math.cos(an) * r * .6, 230 + Math.sin(an) * r * .3); g.lineTo(960 + Math.cos(an) * r, 230 + Math.sin(an) * r * .5); g.stroke(); } g.restore(); } } },
  ],
  chorus1: chorus(0),
  verse2: [
    { bg: 'road', hero: { x: 900, pose: 'walk', h: 560, y: 1010 }, w: [['MAN NO RUSH', 560, 220, 120, C.cream, .1, { under: C.red2 }]], d: [['clock', 1620, 600, 110, C.cream, .3]] },
    { bg: 'night', hero: { x: 1300, pose: POSE.point, plate: C.gold }, w: [['DEEPER SIGN', 620, 240, 120, C.gold, .2, { under: C.red2 }]], d: [['star', 620, 520, 110, C.gold, .4], ['foot', 360, 830, 70, C.gold, .6, { rot: .3 }], ['foot', 560, 760, 70, C.gold, .8, { rot: .3 }], ['foot', 760, 830, 70, C.gold, 1.0, { rot: .3 }]] },
    { bg: 'sunG', hero: { x: 960, pose: POSE.up, plate: C.red, rot: k => -1.45 * (1 - eout(clamp((k - .5) / .9))) }, w: [['ME FALL', 520, 260, 120, C.red, .1], ['ME RISE!', 1400, 260, 130, C.green, 1.1, { under: C.green2 }]] },
    { bg: 'flag', hero: { x: 960, mode: 'bust', expr: 'cool', plate: C.green }, w: [['STEADY', 1560, 520, 110, C.cream, 1.6, { rot: .08, under: C.ink }]],
      fx2: (g, t, a) => motif(g, 'crown', 960, -140 + eout(pr(t, a.t0 + .1, 1.0)) * 300, 100, C.gold, t, a.t0, { pop: false }) },
    { bg: 'paperR', hero: { x: 1320, pose: POSE.halt, expr: 'cool', flip: 1, plate: C.gold }, w: [['ME NAH RESPOND', 1320, 230, 100, C.red, 1.2]],
      fx: (g, t, a) => { crowd(g, t, 3, 1110, { x0: 0, w: 700, point: 1, col: C.ink, seed: 14 }); ['BLAH', 'CHAT CHAT', 'BLAH!'].forEach((s, i) => stamp(g, s, 200 + i * 220, 380 + (i % 2) * 120, 60, RG[i], t, a.t0 + .2 + i * .25, { rot: -.08 })); } },
    { bg: 'sunN', hero: { x: 1300, pose: POSE.point, expr: 'cool', plate: C.gold }, w: [['THE WORKS', 600, 280, 130, C.gold, .1, { under: C.red2 }], ['SHH!', 600, 480, 160, C.cream, 1.9, { under: C.ink }]], d: [['bolt', 300, 700, 90, C.gold, .5], ['bolt', 900, 700, 90, C.gold, .7]] },
    { bg: 'fire', hero: { x: 960, pose: POSE.chest, plate: C.gold }, w: [['JAH PUT THE FIRE', 960, 200, 110, C.gold, .1, { under: C.ink }], ['JAH!', 1600, 520, 120, C.cream, 1.8, { rot: .1 }]],
      fx2: (g, t, a) => motif(g, 'flame', 990, 560, 60, C.gold, t, a.t0 + .6, { off: 6 }) },
    { bg: 'night', hero: { x: 1300, pose: POSE.fold, expr: 'smile', plate: C.red }, w: [['WHO GO QUENCH?', 620, 240, 110, C.cream, .1, { under: C.red2 }], ['WHO?', 620, 420, 150, C.gold, 1.9, { under: C.red2 }]],
      d: [['drop', 340, 640, 110, C.blue, .3], ['flame', 760, 700, 140, C.red, .6]] },
  ],
  bridge: [
    { bg: 'light', hero: { x: 960, pose: POSE.open, expr: 'smile', plate: C.green }, w: [['BLESSING', 960, 220, 150, C.green, .1, { under: C.green2 }], ['CLEAR', 960, 360, 100, C.red, .9]] },
    { bg: 'sunN', hero: { x: 960, pose: POSE.fold, expr: 'cool', plate: C.gold }, w: [['NO BAD ENERGY', 960, 200, 120, C.cream, .1, { under: C.red2 }], ['NO WAY!', 960, 330, 90, C.gold, 1.9]],
      fx2: (g, t, a) => { g.save(); g.globalAlpha = .55; g.strokeStyle = C.gold; g.lineWidth = 16; g.beginPath(); g.ellipse(960, 640, 330 + 10 * pulse(t), 420, 0, 0, 6.283); g.stroke(); g.restore();
        [[200, 500, 1], [1720, 560, -1], [260, 860, 1], [1660, 880, -1]].forEach(([x, y, s], i) => { const kk = (t - a.t0 - i * .25) % 1.6 / 1.6, d = Math.sin(kk * Math.PI) * 360; motif(g, 'smoke', x + s * d, y, 80, C.smoke, t, a.t0 + i * .2, { pop: false }); }); } },
    { bg: 'paperR', hero: { x: 1380, pose: POSE.point, expr: 'smile', plate: C.green }, w: [['WHAT JAH WRITE', 620, 230, 110, C.red, .1], ['E GO STAND!', 620, 930, 100, C.green, 1.4, { under: C.green2 }]],
      fx2: (g, t, a) => motif(g, 'scroll', 620, 560, 140, C.cream, t, a.t0 + .1, { pop: false, k: eout(pr(t, a.t0 + .2, 1)) }) },
    { bg: 'sunR', hero: { x: 1180, pose: POSE.fold, expr: 'cool', plate: C.gold }, w: [['NO CURSE', 520, 250, 140, C.cream, .1, { under: C.red2 }], ['FIT SHIFT MY SEAT', 540, 380, 80, C.gold, .7, { maxW: 820 }], ['NEVER!', 520, 560, 140, C.green, 1.8, { under: C.green2 }]],
      d: [['throne', 1180, 560, 200, C.red, .05]] },
  ],
  chorus2: chorus(1),
  outro: [
    { bg: 'sunG', hero: { x: 960, pose: POSE.up, plate: C.red }, w: [['JAH KNOW', 960, 220, 170, C.cream, .1, { under: C.red2 }]], d: [['sun', 300, 300, 90, C.gold, .3], ['sun', 1620, 300, 90, C.gold, .5]] },
    { bg: 'mud', hero: { x: 960, pose: POSE.up, y: 960, rise: 300, plate: C.gold }, w: [['FROM THE MUD', 430, 760, 100, C.cream, .1, { under: C.brown2, maxW: 700 }], ['TO THE LIGHT', 1400, 230, 110, C.gold, .7, { under: C.red2 }]] },
    { bg: 'night', hero: { x: 960, pose: POSE.open, expr: 'smile', plate: C.gold }, w: [['EVERYTHING ALIGN', 960, 470, 110, C.gold, .4, { under: C.red2 }]],
      fx: (g, t, a) => { for (let i = 0; i < 7; i++) { const k = eout(pr(t, a.t0 + i * .06, .7)), R = rng(i + 3), x0 = R() * W, y0 = R() * 600, x1 = 260 + i * 233, y1 = 230; motif(g, 'star', x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 40, RG[i % 3], t, a.t0, { pop: false, off: 6 }); } } },
    { bg: 'flag', hero: { x: 1300, pose: POSE.halt, expr: 'cool', plate: C.ink }, w: [['NO CURSE', 600, 300, 150, C.cream, .1, { under: C.ink }], ['FIT TOUCH ME', 600, 440, 100, C.red, .5, { under: C.ink }]], d: [['shield', 600, 720, 130, C.green, .3]] },
    { bg: 'sunN', hero: { x: 960, pose: POSE.fold, expr: 'cool', plate: C.gold }, w: [['NO BAD ENERGY', 960, 200, 120, C.cream, .1, { under: C.red2 }]],
      fx2: (g, t, a) => { [[220, 560, 1], [1700, 620, -1]].forEach(([x, y, s], i) => { const kk = (t - a.t0) % 1.4 / 1.4, d = Math.sin(kk * Math.PI) * 300; motif(g, 'smoke', x + s * d, y, 80, C.smoke, t, a.t0 + i * .2, { pop: false }); }); } },
    { bg: 'sunR', hero: { x: 960, pose: POSE.up, expr: 'grin', plate: C.green }, w: [['RUDE WIDE KING', 960, 200, 140, C.gold, .1, { under: C.red2 }]], d: [['throne', 960, 590, 230, C.red, .05], ['lion', 300, 640, 140, C.gold, .4], ['lion', 1620, 640, 140, C.gold, .6], ['crown', 960, 330, 80, C.gold, .3, { front: 1, bob: 1 }]] },
  ],
};
const SHOTS = [{ t0: 0, sc: 'title', a: { t0: 0 } }];
for (const l of TM.lines) {
  const list = PLAN[l.sec]; if (!list) continue;
  if (l.sec === 'outro' && l.i >= 6) { if (l.i === 6) SHOTS.push({ t0: l.t0 - 0.3, sc: 'credits', a: { t0: l.t0 } }); continue; }
  const spec = list[l.i]; if (!spec) continue;
  SHOTS.push({ t0: Math.max(0, l.t0 - 0.12), sc: 'gen', a: { ...spec, t0: l.t0 } });
}
// instrumental and ad-lib gaps
SHOTS.push({ t0: 13.0, sc: 'dance', a: { t0: 13.0, word: 'JAH! JAH!', bgs: ['sound', 'flag'] } });
SHOTS.push({ t0: 84.4, sc: 'dance', a: { t0: 84.4, word: 'AH-AH-AI', bgs: ['sound', 'sunR'], crowd: 1 } });
SHOTS.push({ t0: 121.0, sc: 'dance', a: { t0: 121.0, word: 'RUDE WIDE KING', bgs: ['sound', 'flag'], crowd: 1 } });
SHOTS.sort((a, b) => a.t0 - b.t0);
SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); S[sh.sc](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyrics on an ink banner ----------------
function lyric(g, t) {
  const l = TM.lines.find(l => t >= l.t0 - 0.1 && t < l.t1); if (!l || l.sec === 'intro' || (l.sec === 'outro' && l.i >= 6)) return;
  const a = Math.min(pr(t, l.t0 - 0.1, 0.15), 1 - pr(t, l.t1 - 0.15, 0.15)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `900 42px Nunito`; const tw = g.measureText(l.text).width;
  g.translate(W / 2, 1010); g.fillStyle = C.red; g.fillRect(-tw / 2 - 34 + 8, -32 + 8, tw + 68, 64);
  g.fillStyle = C.ink; g.fillRect(-tw / 2 - 34, -32, tw + 68, 64); g.fillStyle = C.gold; g.fillRect(-tw / 2 - 34, 26, tw + 68, 6);
  g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, 0, 1); g.restore();
}

function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], wipe = 0.32, k = (t - sh.t0) / wipe;
  g.save(); const z = 1 + 0.006 * pulse(t); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  if (i > 0 && k < 1) {
    // squeegee pull: a band of ink drags across, the new print behind it
    pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); g.drawImage(PREV, 0, 0);
    const e = eio(k), x = -160 + e * (W + 320), col = RG[i % 3];
    g.save(); g.beginPath(); g.rect(0, 0, x, H); g.clip(); drawShot(g, sh, t); g.restore();
    g.fillStyle = col; g.fillRect(x - 70, 0, 90, H); g.fillStyle = C.ink; g.fillRect(x + 20, 0, 26, H); g.fillRect(x - 84, 0, 14, H);
  } else drawShot(g, sh, t);
  g.restore();
  lyric(g, t);
  // paper grain + soft vignette + edges of the print
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.28; g.fillStyle = GRAINP; g.fillRect(0, 0, W, H); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.1); vg.addColorStop(0, 'rgba(40,20,10,0)'); vg.addColorStop(1, 'rgba(40,20,10,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const f = Math.min(pr(t, 0, 0.8), 1 - pr(t, DUR - 2.2, 2.1)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.NOTES = TM.lines.map(l => ({ t0: l.t0, t1: l.t1, s: l.text }));
window.SHOTS = SHOTS;
Promise.all(['100px "Alfa Slab One"', '900 40px Nunito'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
