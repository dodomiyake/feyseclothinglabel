// "Ni Gbogbo Ona E Se" (Metheues) — golden-hour silhouette music video. Every frame drawn in code by render(t).
// Look: huge glowing skies (sunset, night, storm, sunrise), layered hills, rim-lit silhouettes for the wide shots,
// and Metheues in his own colours, warm-lit, for the close-ups. God is shown only as light: rays, the sun, a glow beside him.
(() => {
'use strict';
const W = 1920, H = 1080;
const TM = window.TIMING, DUR = TM.dur, RMS = TM.rms;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const loud = t => RMS[clamp(Math.floor(t * 10), 0, RMS.length - 1)] || 0;
const swell = t => { let s = 0; for (let d = -6; d <= 6; d++) s += loud(t + d * .1); return s / 13; };
const breath = t => .5 + .5 * Math.sin(t * Math.PI * 2 / 4.6);
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
const P = g => g.beginPath();
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
const INK = '#160B0E', GOLD = '#FFC46B', GOLD2 = '#FFE7B0', CREAM = '#FFF4E2';

// ---------------- skies ----------------
// each: gradient stops top→horizon, sun colour, haze, land tones (far → near)
const SKY = {
  dawn:    { st: ['#2B2A5E', '#8A4F7D', '#F08A5D', '#FFD18A'], sun: '#FFE6A8', haze: '#FFB880', land: ['#7A4A63', '#4E2C45', '#2A1626', '#160B12'] },
  sunset:  { st: ['#3A1F4D', '#B8475A', '#F5793F', '#FFC266'], sun: '#FFE0A0', haze: '#FF9A55', land: ['#7B3A45', '#4F2232', '#2B1220', '#160910'] },
  night:   { st: ['#05081C', '#0D1438', '#22285A', '#3E3A6E'], sun: '#E8ECFF', haze: '#4A4A80', land: ['#232650', '#171A3A', '#0D0F26', '#070816'] },
  storm:   { st: ['#1A1C26', '#2E3240', '#4B4E5C', '#6E6A70'], sun: '#C9C3C0', haze: '#6E6A72', land: ['#3A3A44', '#26262E', '#17171D', '#0C0C10'] },
  sunrise: { st: ['#3D6FB0', '#8FB4D8', '#FFC98C', '#FFE9B8'], sun: '#FFF6DA', haze: '#FFD9A0', land: ['#8C6A70', '#5C3E4A', '#33202C', '#1A0E16'] },
  gold:    { st: ['#7A3E2E', '#D9773E', '#FFB55A', '#FFE3A0'], sun: '#FFF3CF', haze: '#FFC070', land: ['#9A5A3A', '#663624', '#3A1C16', '#1C0C0A'] },
};
const HOR = 700; // horizon line
function sky(g, S, t, o = {}) {
  const gr = g.createLinearGradient(0, 0, 0, HOR + 60); S.st.forEach((c, i) => gr.addColorStop(i / (S.st.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (o.stars) { const R = rng(9); for (let i = 0; i < 220; i++) { const x = R() * W, y = R() * HOR * .9, tw = .5 + .5 * Math.sin(t * (1 + R() * 2) + i); g.fillStyle = `rgba(255,255,255,${(.25 + .6 * R()) * tw * o.stars})`; g.fillRect(x, y, R() < .1 ? 3 : 2, R() < .1 ? 3 : 2); } }
  const sx = o.sx ?? 1250, sy = o.sy ?? HOR - 40, sr = o.sr ?? 90;
  if (o.sun !== false) { // glow, rays, disc
    g.save(); g.globalCompositeOperation = 'lighter';
    const gl = g.createRadialGradient(sx, sy, 0, sx, sy, 900 * (o.glow ?? 1)); gl.addColorStop(0, rgba(S.sun, .75)); gl.addColorStop(.18, rgba(S.haze, .35)); gl.addColorStop(1, rgba(S.haze, 0)); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    if (o.rays) { const n = 18; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * .02, w = .05 + .03 * Math.sin(i * 3.1);
      g.fillStyle = rgba(S.sun, .09 * o.rays); P(g); g.moveTo(sx, sy); g.arc(sx, sy, 2200, a - w, a + w); g.fill(); } }
    g.restore();
    g.fillStyle = S.sun; g.shadowColor = S.sun; g.shadowBlur = 60; circ(g, sx, sy, sr); g.fill(); g.shadowBlur = 0;
  }
  if (o.moon) { g.fillStyle = '#F1F0FF'; g.shadowColor = '#C8D0FF'; g.shadowBlur = 50; P(g); g.arc(o.moon[0], o.moon[1], 60, 0, 7); g.arc(o.moon[0] + 24, o.moon[1] - 12, 52, 0, 7, true); g.fill('evenodd'); g.shadowBlur = 0; }
}
// soft layered clouds, lit on the sun side
function clouds(g, S, t, o = {}) {
  const R = rng(o.seed ?? 4), n = o.n ?? 9, dark = o.dark ?? 0;
  for (let i = 0; i < n; i++) {
    const y = 80 + R() * (HOR - 260) * (o.high ?? 1), w = 260 + R() * 520, sp = 4 + R() * 8, x = ((R() * (W + w * 2) + t * sp * (o.speed ?? 1)) % (W + w * 2)) - w;
    const base = dark ? `rgba(30,30,40,${.55 + .35 * dark})` : rgba(S.st[1], .55), lit = dark ? `rgba(120,115,125,${.5 * (1 - dark * .5)})` : rgba(S.haze, .55);
    g.save(); g.translate(0, y); g.scale(1, .5); // flattened, overlapping puffs read as cloud banks, not dots
    for (let j = 0; j < 9; j++) { const cx = x + (j - 4) * w * .12, cy = Math.sin(j * 1.7 + i) * 40, r = w * (.26 + .08 * Math.sin(j + i * 2));
      const gr = g.createRadialGradient(cx, cy - r * .35, r * .05, cx, cy, r); gr.addColorStop(0, lit); gr.addColorStop(.6, base); gr.addColorStop(1, base.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = gr; circ(g, cx, cy, r); g.fill(); } g.restore();
  }
}
function birds(g, t, k = 1, seed = 2) { const R = rng(seed); g.save(); g.strokeStyle = rgba(INK, .8 * k); g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const x = ((R() * W + t * (30 + R() * 30)) % (W + 200)) - 100, y = 160 + R() * 260 + Math.sin(t + i) * 10, s = 8 + R() * 10, f = Math.sin(t * 6 + i) * .6;
    P(g); g.moveTo(x - s, y - s * f); g.quadraticCurveTo(x - s * .4, y - s * .2, x, y); g.quadraticCurveTo(x + s * .4, y - s * .2, x + s, y - s * f); g.stroke(); } g.restore(); }
// rolling hills, far to near, with a little atmospheric haze
const HILL = (x, i, seed) => HOR - 60 + i * 70 + Math.sin(x * (.0022 + i * .0007) + seed + i) * (60 - i * 8) + Math.sin(x * .009 + i * 3) * 12;
function land(g, S, o = {}) {
  const n = o.layers ?? 4, seed = o.seed ?? 1;
  for (let i = 0; i < n; i++) { g.fillStyle = S.land[i]; P(g); g.moveTo(0, H); for (let x = 0; x <= W; x += 24) g.lineTo(x, HILL(x, i, seed) + (o.lift ?? 0) * (i + 1)); g.lineTo(W, H); g.fill();
    if (i === 0) { const hz = g.createLinearGradient(0, HOR - 120, 0, HOR + 80); hz.addColorStop(0, rgba(S.haze, 0)); hz.addColorStop(1, rgba(S.haze, .25)); g.fillStyle = hz; g.fillRect(0, HOR - 120, W, 200); } }
}
function ground(g, S, y = 960) { g.fillStyle = S.land[3]; P(g); g.moveTo(0, H); g.lineTo(0, y + 20); for (let x = 0; x <= W; x += 30) g.lineTo(x, y + Math.sin(x * .004) * 18); g.lineTo(W, H); g.fill(); grass(g, S, y); }
function grass(g, S, y) { const R = rng(13); g.strokeStyle = S.land[3]; g.lineWidth = 3; for (let i = 0; i < 260; i++) { const x = R() * W, h = 12 + R() * 34, yy = y + Math.sin(x * .004) * 18 + 4; P(g); g.moveTo(x, yy); g.quadraticCurveTo(x + 4, yy - h * .6, x + (R() - .5) * 14, yy - h); g.stroke(); } }
function road(g, S, k = 1) { // a long road to the horizon
  g.fillStyle = rgba(S.haze, .35); P(g); g.moveTo(760, H); g.bezierCurveTo(860, 900, 1150, 820, 1010, HOR + 12); g.lineTo(1020, HOR + 12); g.bezierCurveTo(1190, 820, 990, 900, 1180, H); g.fill();
  g.strokeStyle = rgba(GOLD2, .45 * k); g.lineWidth = 3; g.setLineDash([22, 26]); P(g); g.moveTo(970, H); g.bezierCurveTo(1010, 900, 1170, 820, 1015, HOR + 12); g.stroke(); g.setLineDash([]);
}
function acacia(g, x, y, s, col = INK) { g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * .05; P(g); g.moveTo(x, y); g.lineTo(x - s * .05, y - s * .55); g.lineTo(x - s * .35, y - s * .8); g.moveTo(x - s * .05, y - s * .55); g.lineTo(x + s * .3, y - s * .85); g.stroke();
  P(g); g.ellipse(x - s * .05, y - s * .9, s * .7, s * .13, 0, 0, 7); g.fill(); P(g); g.ellipse(x + s * .25, y - s * .97, s * .4, s * .09, 0, 0, 7); g.fill(); }
function palm(g, x, y, s, t, col = INK) { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * .04; P(g); g.moveTo(x, y); g.quadraticCurveTo(x + s * .12, y - s * .5, x + s * .05, y - s); g.stroke();
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .45 + Math.sin(t * .8 + i) * .04, ex = x + s * .05 + Math.cos(a) * s * .55, ey = y - s + Math.sin(a) * s * .3 + s * .12;
    P(g); g.moveTo(x + s * .05, y - s); g.quadraticCurveTo(x + s * .05 + Math.cos(a) * s * .3, y - s - s * .12, ex, ey); g.lineWidth = s * .03; g.stroke(); } }
function house(g, x, y, s, lit = 1) { g.fillStyle = INK; g.fillRect(x - s * .5, y - s * .5, s, s * .5); P(g); g.moveTo(x - s * .62, y - s * .48); g.lineTo(x, y - s * .9); g.lineTo(x + s * .62, y - s * .48); g.fill();
  g.fillStyle = rgba(GOLD2, .9 * lit); g.shadowColor = GOLD; g.shadowBlur = 30 * lit; g.fillRect(x - s * .3, y - s * .36, s * .16, s * .14); g.fillRect(x + s * .12, y - s * .36, s * .16, s * .14); g.shadowBlur = 0; }
function rain(g, t, k) { if (k <= 0) return; const R = rng(5); g.save(); g.strokeStyle = `rgba(210,215,230,${.4 * k})`; g.lineWidth = 2;
  for (let i = 0; i < 220; i++) { const x0 = R() * (W + 400) - 200, sp = 1100 + R() * 500, y = ((t * sp + R() * H) % (H + 200)) - 100, x = x0 + y * .22; P(g); g.moveTo(x, y); g.lineTo(x - 7, y - 30); g.stroke(); } g.restore(); }
function lightning(g, t, t0) { const ph = (t - t0) % 5.3; if (ph > .22) return; const R = rng(Math.floor((t - t0) / 5.3) + 3);
  g.save(); g.fillStyle = `rgba(230,235,255,${.35 * (1 - ph / .22)})`; g.fillRect(0, 0, W, H); g.strokeStyle = '#F4F6FF'; g.lineWidth = 4; g.shadowColor = '#C8D2FF'; g.shadowBlur = 30;
  let x = 300 + R() * 1300, y = 0; P(g); g.moveTo(x, y); while (y < HOR - 80) { x += (R() - .5) * 120; y += 40 + R() * 50; g.lineTo(x, y); } g.stroke(); g.restore(); }
// God's light breaking through: wedges of light from a point in the sky onto the land
function godRays(g, x, y, k, t, tx = 960) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const off = (i - 3) * 110 + Math.sin(t * .3 + i) * 20, w = 40 + (i % 3) * 30;
    const gr = g.createLinearGradient(x, y, tx + off, H); gr.addColorStop(0, rgba(GOLD2, .32 * k)); gr.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = gr;
    P(g); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.lineTo(tx + off + w, H); g.lineTo(tx + off - w, H); g.fill(); } g.restore(); }
function presence(g, x, y, h, k, t) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - 170, 0, x + 170, 0); gr.addColorStop(0, rgba(GOLD, 0)); gr.addColorStop(.5, rgba(GOLD2, .42 * k * (.85 + .15 * breath(t)))); gr.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = gr; g.fillRect(x - 170, y - h, 340, h);
  const rg = g.createRadialGradient(x, y - h * .55, 0, x, y - h * .55, 280); rg.addColorStop(0, rgba(GOLD2, .3 * k)); rg.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = rg; g.fillRect(x - 280, y - h * .55 - 280, 560, 560); g.restore();
  motes(g, t, x, y - h * .5, 160, h * .5, k); }
function motes(g, t, cx, cy, rx, ry, k = 1, n = 30) { const R = rng(21); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = cx + (R() - .5) * 2 * rx + Math.sin(t * .5 + i) * 20, y = cy + (R() - .5) * 2 * ry - ((t * (10 + R() * 14)) % 120);
    g.fillStyle = rgba(GOLD2, (.25 + .5 * R()) * k * (.5 + .5 * Math.sin(t * 2 + i))); circ(g, x, y, 1.5 + R() * 2.5); g.fill(); } g.restore(); }
function flare(g, sx, sy, k = 1) { g.save(); g.globalCompositeOperation = 'lighter'; const dx = W / 2 - sx, dy = H / 2 - sy;
  [[.4, 40, .10], [.7, 80, .06], [1.2, 26, .12], [1.6, 120, .05]].forEach(([f, r, a]) => { const x = sx + dx * f * 2, y = sy + dy * f * 2, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,220,170,${a * k})`); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; circ(g, x, y, r); g.fill(); }); g.restore(); }
function lanterns(g, t, k, seed = 8) { const R = rng(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const x = 300 + R() * 1320 + Math.sin(t * .4 + i) * 20, sp = 18 + R() * 20, y = 960 - ((t * sp + R() * 900) % 900), a = clamp((y - 80) / 300) * k;
    const gr = g.createRadialGradient(x, y, 0, x, y, 26); gr.addColorStop(0, `rgba(255,214,140,${.9 * a})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; circ(g, x, y, 26); g.fill(); } g.restore(); }
function flowers(g, t, k, y = 980) { const R = rng(31); for (let i = 0; i < 70; i++) { const x = R() * W, kk = clamp(k * 1.6 - R() * .6), h = (30 + R() * 50) * kk, sw = Math.sin(t * 1.4 + i) * 6;
  if (kk <= 0) continue; g.strokeStyle = INK; g.lineWidth = 3; P(g); g.moveTo(x, y + 30); g.quadraticCurveTo(x + sw * .5, y + 30 - h * .5, x + sw, y + 30 - h); g.stroke();
  g.fillStyle = [GOLD, '#FF8A5C', '#FFE08A'][i % 3]; for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; circ(g, x + sw + Math.cos(a) * 7 * kk, y + 30 - h + Math.sin(a) * 7 * kk, 5 * kk); g.fill(); } } }

// ---------------- Metheues: rim-lit silhouette (wide) or his own colours, warm-lit (close) ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), SIL = mk(1400, 1800), slg = SIL.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, open: { lsh: -1.5, lel: -0.2, rsh: 1.5, rel: 0.2 },
  chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 }, pray: { lsh: 0.5, lel: 2.4, rsh: -0.5, rel: -2.4 },
  halfup: { lsh: -1.9, lel: -0.6, rsh: 1.9, rel: 0.6 }, firm: { lsh: 0.5, lel: -0.9, rsh: -0.5, rel: 0.9 },
};
const walk = t => { const ph = t * Math.PI * 1.6; return { lsh: 0.3 * Math.sin(ph), lel: -0.3, rsh: 0.3 * Math.sin(ph), rel: 0.3, lhip: 0.25 * Math.sin(ph), lkn: 0.2 + .2 * Math.max(0, Math.sin(ph)), rhip: -0.25 * Math.sin(ph), rkn: -0.2 - .2 * Math.max(0, -Math.sin(ph)), bob: Math.abs(Math.sin(ph)) * 10 }; };
const sway = t => { const s = Math.sin(t * Math.PI * 2 / 4.6); return { lsh: -2.3 + .18 * s, lel: -0.35, rsh: 2.3 + .18 * s, rel: 0.35, lean: .03 * s, lhip: .05 * s, rhip: -.05 * s }; };
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.e + .15 && !(['intro', 'outro'].includes(l.sec) && l.i >= 1));
function drawChar(t, o) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.2;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 7) % 4] : 0;
  const ho = { set: o.set || 'dusk', turn: o.turn ?? 0.12, expr: o.expr || (sing ? 'grin' : 'smile'), mouth, blink: o.blink ?? ((t % 4.3) > 4.15 ? 1 : 0), look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 1100 }); else { let p = o.pose || POSE.stand; if (p === 'walk') p = walk(t); if (p === 'sway') p = sway(t); C80.body(chg, p, ho); }
  API_LW.v = 1; chg.restore();
}
function silOf(col) { slg.setTransform(1, 0, 0, 1, 0, 0); slg.globalCompositeOperation = 'source-over'; slg.clearRect(0, 0, 1400, 1800); slg.drawImage(CH, 0, 0); slg.globalCompositeOperation = 'source-in'; slg.fillStyle = col; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over'; }
// silhouette: a gold rim on the sun side, then solid ink
function shadowMan(g, x, y, h, t, o = {}) {
  drawChar(t, o); const s = h / 1280, side = o.sunSide ?? 1;
  g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); g.scale(s, s); g.translate(-700, -1600);
  silOf(o.rim || GOLD2); g.save(); g.shadowColor = o.rim || GOLD; g.shadowBlur = 26; g.drawImage(SIL, side * 7, -3); g.restore();
  silOf(o.ink || INK); g.drawImage(SIL, 0, 0); g.restore();
}
// close-up in his own colours, graded by the scene's light
function colourMan(g, x, y, h, t, o = {}) {
  drawChar(t, o); const side = o.sunSide ?? 1;
  chg.save(); chg.globalCompositeOperation = 'source-atop'; const gr = chg.createLinearGradient(side > 0 ? 1400 : 0, 0, side > 0 ? 0 : 1400, 0);
  gr.addColorStop(0, rgba(o.warm || '#FFB060', .30)); gr.addColorStop(.6, 'rgba(80,40,60,.10)'); gr.addColorStop(1, 'rgba(40,20,50,.34)'); chg.fillStyle = gr; chg.fillRect(0, 0, 1400, 1800); chg.restore();
  const s = h / 1280; g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); g.scale(s, s); g.translate(-700, -1600);
  silOf(GOLD2); g.save(); g.shadowColor = GOLD; g.shadowBlur = 30; g.globalAlpha = .8; g.drawImage(SIL, side * 8, -4); g.restore();
  g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- text ----------------
function words(g, txt, x, y, size, col, t, t0, o = {}) {
  const k = pr(t, t0, o.d ?? 1.4); if (k <= 0) return; g.save(); g.font = `${o.font || '700'} ${size}px ${o.face || '"Cormorant Garamond"'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(40,10,20,.55)'; g.shadowBlur = 24; g.globalAlpha = eout(k) * (o.alpha ?? 1); g.fillStyle = col; g.fillText(txt, x, y + (1 - eout(k)) * 16); g.restore();
}

// ---------------- scenes ----------------
const V = {};
const cam = (g, z, cx = W / 2, cy = H / 2) => { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); };
const S0 = SKY;
V.title = (g, t, d) => { const S = S0.dawn, rise = eout(pr(t, 0, 20)); g.save(); cam(g, 1.06 - t * .002);
  sky(g, S, t, { sx: 1300, sy: HOR + 40 - rise * 150, sr: 80, rays: rise, glow: .6 + rise * .5 }); clouds(g, S, t, { seed: 3, n: 7 }); birds(g, t, rise, 4); land(g, S); palm(g, 260, 1000, 380, t); palm(g, 380, 1010, 300, t + 1); g.restore();
  flare(g, 1300, HOR + 40 - rise * 150, rise);
  words(g, 'Thank you Lord...', 760, 460, 92, CREAM, t, 4.2, { face: 'Caveat', alpha: 1 - pr(t, 7.8, 1) });
  words(g, 'Ni Gbogbo Ona E Se', 760, 420, 132, CREAM, t, 8.6, { d: 2.2 });
  words(g, 'Metheues', 760, 530, 62, GOLD2, t, 10.0); words(g, 'Metheues Music', 760, 595, 40, CREAM, t, 15.0); };
V.start = (g, t, d) => { const S = S0.sunset; g.save(); cam(g, 1.05 - d * .004, 960, 640); sky(g, S, t, { sx: 1500, sy: HOR - 30, sr: 95 }); clouds(g, S, t, { seed: 5 }); land(g, S);
  house(g, 520, 965, 260); acacia(g, 1600, 960, 330); ground(g, S, 960); shadowMan(g, 960, 1010, 470, t, { pose: POSE.stand, turn: -.45, sunSide: 1 }); g.restore(); };
V.road = (g, t, d) => { const S = S0.sunset; g.save(); cam(g, 1.0 + d * .012, 1015, 700); sky(g, S, t, { sx: 1015, sy: HOR - 10, sr: 110, rays: .6 }); clouds(g, S, t, { seed: 6 }); land(g, S, { layers: 3 }); road(g, S);
  const u = clamp(.1 + d * .03); shadowMan(g, lerp(1020, 1050, u), lerp(1040, 900, u), lerp(420, 230, u), t, { pose: 'walk', turn: .9, sunSide: 0 }); g.restore(); flare(g, 1015, HOR - 10, .7); };
V.steps = (g, t, d) => { const S = S0.sunset; sky(g, S, t, { sx: 300, sy: HOR - 60, sr: 100, rays: .5 }); clouds(g, S, t, { seed: 8 }); land(g, S, { layers: 3 }); road(g, S);
  colourMan(g, 1380, 1300, 1050, t, { mode: 'bust', turn: -.3, look: -.8, sunSide: -1 }); };
V.hand = (g, t, d) => { const S = S0.gold; g.save(); cam(g, 1.0 + d * .008, 960, 560); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 11, n: 12, dark: .35 });
  godRays(g, 900, 120, pr(d, .2, 2), t, 980); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(900, 120, 0, 900, 120, 380); rg.addColorStop(0, rgba(GOLD2, .8 * pr(d, 0, 1.5))); rg.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore();
  land(g, S); ground(g, S, 965); shadowMan(g, 980, 1010, 440, t, { pose: POSE.halfup, turn: .1, look: 0, sunSide: -1 }); g.restore(); };
V.night = (g, t, d, a) => { const S = S0.night; g.save(); cam(g, 1.04 - d * .004); sky(g, S, t, { sun: false, stars: 1, moon: [1500, 200] }); clouds(g, S, t, { seed: 14, n: 5, speed: .5 }); land(g, S);
  if (a.fog) { const fg = g.createLinearGradient(0, 640, 0, H); fg.addColorStop(0, 'rgba(120,130,190,0)'); fg.addColorStop(1, `rgba(120,130,190,${.55 * pr(d, 0, 2)})`); g.fillStyle = fg; g.fillRect(0, 600, W, H); }
  ground(g, S, 965); shadowMan(g, a.x ?? 960, 1010, 470, t, { pose: a.pose || POSE.stand, turn: a.turn ?? .2, look: a.look, rim: '#B9C4FF', ink: '#05060F', sunSide: 1 }); g.restore(); };
V.beside = (g, t, d) => { const S = S0.night; g.save(); cam(g, 1.02 + d * .006); sky(g, S, t, { sun: false, stars: 1, moon: [1600, 180] }); land(g, S); ground(g, S, 965);
  presence(g, 1180, 1000, 900, pr(d, 0, 2.2), t); shadowMan(g, 840, 1010, 500, t, { pose: POSE.stand, turn: -.35, look: 1, sunSide: 1 }); g.restore(); };
V.shield = (g, t, d) => { const S = S0.dawn; g.save(); cam(g, 1.0 + d * .01, 960, 640); sky(g, S, t, { sx: 1350, sy: HOR + 60 - pr(d, 0, 4) * 60, sr: 120, rays: pr(d, 0, 3), glow: 1.3 }); clouds(g, S, t, { seed: 16, n: 6 });
  rain(g, t, .7 * (1 - pr(d, 0, 2))); land(g, S); ground(g, S, 965); shadowMan(g, 760, 1010, 520, t, { pose: POSE.chest, turn: .25, sunSide: 1 }); g.restore(); };
// chorus: thanksgiving at sunrise; the sun is beside him, never behind his head
const ROUND = [{ S: 'sunrise', sx: 560 }, { S: 'gold', sx: 1380 }, { S: 'dawn', sx: 560 }];
V.praise = (g, t, d, a) => { const R = ROUND[a.round], S = S0[R.S], sw = swell(t), big = a.baba ? pr(t, a.babaT, 1.6) : 0, sh = a.shot || 'full';
  const sx = a.side > 0 ? 560 : 1360, hx = a.side > 0 ? 1300 : 620, sy = HOR - 120 - a.round * 40;
  g.save(); cam(g, 1.0 + d * .006 + sw * .015, 960, 600);
  sky(g, S, t, { sx, sy, sr: 120 + big * 30, rays: .6 + big * .8, glow: 1 + big * .5 + sw * .3 }); clouds(g, S, t, { seed: 20 + a.round, n: 8, high: .7 }); birds(g, t, .9, 6 + a.round); land(g, S, { seed: 2 + a.round });
  if (a.round === 1) { palm(g, 180, 990, 420, t); palm(g, 1760, 1000, 360, t + 2); }
  if (a.round === 2) { // a crowd of worshippers on the hill with him
    for (let i = 0; i < 14; i++) { const R2 = rng(70 + i), x = 120 + i * 130 + R2() * 40; if (Math.abs(x - hx) < 160) continue; shadowMan(g, x, 1010 + R2() * 20, 300 + R2() * 80, t + i * .7, { pose: i % 3 ? 'sway' : POSE.halfup, turn: R2() - .5, mouth: false, sunSide: sx < x ? -1 : 1 }); } }
  ground(g, S, 980);
  if (sh === 'full') shadowMan(g, hx, 1030, 560, t, { pose: 'sway', turn: .1, sunSide: sx < hx ? -1 : 1 });
  else if (sh === 'wide') { g.restore(); g.save(); cam(g, 1.0 + d * .004, 960, 560); shadowMan(g, hx, 1000, 260, t, { pose: 'sway', turn: .1, sunSide: sx < hx ? -1 : 1 }); }
  else if (sh === 'kneel') shadowMan(g, hx, 1100, 560, t, { pose: POSE.pray, turn: .2, expr: 'cool', look: 0, sunSide: sx < hx ? -1 : 1 });
  g.restore();
  if (sh === 'bust') colourMan(g, hx, 1300, 1050, t, { mode: 'bust', turn: sx < hx ? -.25 : .25, look: sx < hx ? -.6 : .6, sunSide: sx < hx ? -1 : 1 });
  flare(g, sx, sy, .5 + big * .5); };
V.shelter = (g, t, d) => { const S = S0.storm; g.save(); cam(g, 1.0 + d * .008, 960, 640); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 30, n: 14, dark: .8, speed: 3 }); rain(g, t, .8); land(g, S);
  ground(g, S, 965); acacia(g, 900, 980, 640, '#0B0B0F'); shadowMan(g, 1010, 1010, 430, t, { pose: POSE.firm, turn: .1, rim: '#C9CCD8', ink: '#0B0B0F' }); g.restore(); };
V.guide = (g, t, d) => { const S = S0.night; sky(g, S, t, { sun: false, stars: .7 }); g.save(); g.fillStyle = '#FFF6DC'; g.shadowColor = GOLD; g.shadowBlur = 50 + 20 * breath(t); circ(g, 1400, 190, 12); g.fill(); g.restore();
  godRays(g, 1400, 190, .5 * pr(d, 0, 1.5), t, 1080); land(g, S, { layers: 3 }); road(g, S); shadowMan(g, 1040, 1010, 360, t, { pose: 'walk', turn: .85, sunSide: 1, rim: GOLD2 }); };
V.storm = (g, t, d, a) => { const S = S0.storm; g.save(); cam(g, 1.02 + Math.sin(t * 9) * .002); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 33, n: 16, dark: 1, speed: 6 }); lightning(g, t, a.t0); rain(g, t, 1);
  land(g, S); ground(g, S, 965); shadowMan(g, 960, 1010, 520, t, { pose: POSE.firm, turn: .1, rim: '#C9CCD8', ink: '#0B0B0F' }); g.restore(); };
V.fight = (g, t, d, a) => { const S = S0.storm, k = pr(d, .4, 2.4); g.save(); cam(g, 1.0 + d * .01); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 33, n: 16, dark: 1 - k * .7, speed: 6 });
  godRays(g, 960, -40, k, t, 960); rain(g, t, 1 - k); land(g, S); ground(g, S, 965); shadowMan(g, 960, 1010, 520, t, { pose: k > .5 ? POSE.halfup : POSE.firm, turn: .1, rim: k > .3 ? GOLD2 : '#C9CCD8' }); g.restore(); };
V.unknown = (g, t, d) => { const S = S0.night; sky(g, S, t, { sun: false, stars: 1 }); // he sleeps; dawn creeps up behind him unseen
  g.save(); g.globalCompositeOperation = 'lighter'; const k = pr(d, 0, 4); const gr = g.createLinearGradient(0, HOR, 0, 200); gr.addColorStop(0, rgba('#FF9A55', .6 * k)); gr.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, HOR + 100); g.restore();
  land(g, S); colourMan(g, 960, 1300, 1050, t, { mode: 'bust', blink: 1, expr: 'cool', mouth: false, set: 'night', warm: '#8090FF', sunSide: 1 }); };
V.grow = (g, t, d) => { const S = S0.sunrise, k = eio(pr(d, 0, 2.8)); sky(g, S, t, { sx: 1450, sy: HOR - 60 * k, sr: 100, rays: k }); clouds(g, S, t, { seed: 40 }); land(g, S); ground(g, S, 965);
  // a sapling grows into a tree: "working things for good"
  g.save(); g.translate(760, 975); g.scale(.2 + k * .8, .2 + k * .8); acacia(g, 0, 0, 640); g.restore();
  shadowMan(g, 1180, 1010, 450, t, { pose: POSE.open, turn: -.3, look: -1, sunSide: 1 }); };
V.bless = (g, t, d) => { const S = S0.gold; g.save(); cam(g, 1.03 - d * .004); sky(g, S, t, { sx: 1500, sy: HOR - 140, sr: 100, rays: .7 }); clouds(g, S, t, { seed: 44 }); birds(g, t, 1, 9); land(g, S); ground(g, S, 965); flowers(g, t, pr(d, 0, 3));
  shadowMan(g, 900, 1010, 500, t, { pose: POSE.open, turn: .1, sunSide: 1 }); motes(g, t, 960, 600, 800, 300, 1, 50); g.restore(); };
V.love = (g, t, d) => { const S = S0.sunset; sky(g, S, t, { sx: 460, sy: HOR - 80, sr: 120, rays: .6, glow: 1.2 }); clouds(g, S, t, { seed: 47 }); land(g, S);
  colourMan(g, 1250, 1300, 1050, t, { mode: 'bust', turn: -.25, look: -.4, sunSide: -1 }); flare(g, 460, HOR - 80, .8); };
V.door = (g, t, d) => { const S = S0.dawn, k = eio(pr(d, .6, 2)); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 50 }); land(g, S); ground(g, S, 965);
  g.fillStyle = INK; g.fillRect(860, 520, 30, 450); g.fillRect(1030, 520, 30, 450); g.fillRect(860, 500, 200, 30); // a doorway standing on the hill
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 530, 0, 970); gr.addColorStop(0, rgba(GOLD2, .95 * k)); gr.addColorStop(1, rgba(GOLD, .6 * k)); g.fillStyle = gr; g.fillRect(890, 530, 140, 440);
  g.globalAlpha = .25 * k; P(g); g.moveTo(890, 970); g.lineTo(1030, 970); g.lineTo(1500, H); g.lineTo(420, H); g.fill(); g.restore();
  g.fillStyle = INK; const dw = 140 * (1 - k * .9); g.fillRect(890, 530, dw / 2, 440); g.fillRect(1030 - dw / 2, 530, dw / 2, 440);
  shadowMan(g, 960, 1060, 300 + d * 8, t, { pose: POSE.open, turn: 0, flip: false, sunSide: 0, rim: GOLD2 }); };
V.prayer = (g, t, d) => { const S = S0.sunset; sky(g, S, t, { sx: 1450, sy: HOR + 20, sr: 90 }); clouds(g, S, t, { seed: 55 }); land(g, S); ground(g, S, 965); lanterns(g, t, pr(d, 0, 1.5));
  shadowMan(g, 900, 1100, 560, t, { pose: POSE.pray, turn: .2, expr: 'cool', look: 0, sunSide: 1 }); };
V.miracle = (g, t, d) => { const S = S0.night; sky(g, S, t, { sun: false, stars: pr(d, 0, 3) }); land(g, S); ground(g, S, 965);
  for (let i = 0; i < 3; i++) { const p = pr(d, .5 + i * .7, 1.2), x = 500 + i * 450, y = 140 + i * 30; if (p > 0 && p < 1) { g.save(); g.strokeStyle = `rgba(255,240,210,${(1 - p)})`; g.lineWidth = 3; P(g); g.moveTo(x + p * 300, y + p * 120); g.lineTo(x + p * 300 - 80, y + p * 120 - 32); g.stroke(); g.restore(); } }
  shadowMan(g, 960, 1010, 470, t, { pose: POSE.stand, turn: .1, look: 0, rim: '#B9C4FF', ink: '#05060F' }); };
V.deserve = (g, t, d) => { const S = S0.dawn; sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 60 }); godRays(g, 960, -60, pr(d, 0, 2), t, 960); land(g, S);
  colourMan(g, 960, 1300, 1050, t, { mode: 'bust', turn: .1, look: 0, expr: 'cool', blink: 1, mouth: false, sunSide: 1 }); };
V.grateful = (g, t, d) => { const S = S0.sunset; g.save(); cam(g, 1.02 + d * .004); sky(g, S, t, { sx: 560, sy: HOR - 20, sr: 120, rays: .8, glow: 1.2 }); clouds(g, S, t, { seed: 66 }); birds(g, t, .8, 12); land(g, S); ground(g, S, 965);
  shadowMan(g, 1250, 1010, 520, t, { pose: POSE.chest, turn: -.25, sunSide: -1 }); g.restore(); flare(g, 560, HOR - 20, .8); };
V.credits = (g, t, d, a) => { const S = S0.sunset, sink = pr(d, 0, 9); sky(g, S, t, { sx: 1300, sy: HOR - 40 + sink * 90, sr: 110, glow: 1 - sink * .5 }); clouds(g, S, t, { seed: 70 }); land(g, S); ground(g, S, 965);
  palm(g, 1750, 1010, 380, t); shadowMan(g, 560, 1010, 500, t, { pose: d > 3 ? POSE.wave : POSE.chest, turn: .2, mouth: false, sunSide: 1 });
  words(g, 'Metheues', 1250, 380, 120, CREAM, t, a.t0 + .1); words(g, 'Metheues Music', 1250, 500, 66, GOLD2, t, a.t0 + 4.4); };

// ---------------- shot list ----------------
const LINES = TM.lines, byS = s => LINES.filter(l => l.sec === s), SHOTS = [];
const at = (t0, v, a = {}) => SHOTS.push({ t0, v, a: { ...a, t0 } });
at(0, 'title');
const v1 = byS('verse1'); [['start'], ['road'], ['steps'], ['hand'], ['night', { look: 0 }], ['night', { fog: 1, pose: POSE.open, turn: .5, look: 1 }], ['beside'], ['shield']]
  .forEach(([v, a], i) => at(v1[i].t0 - (i ? .4 : 4), v, a || {}));
const chorus = (sec, round) => byS(sec).forEach((l, i) => at(l.t0 - .4, 'praise', { round, shot: ['full', 'full', 'bust', 'wide', 'kneel', 'full'][i], side: [1, -1, 1, 1, -1, 1][i], baba: i % 2 === 1, babaT: l.e - 1.6 }));
chorus('chorus1', 0);
const v2 = byS('verse2'); ['shelter', 'guide', 'storm', 'fight', 'unknown', 'grow', 'bless', 'love'].forEach((v, i) => at(v2[i].t0 - (i ? .4 : 2.8), v));
chorus('chorus2', 1);
const brr = byS('bridge'); ['door', 'prayer', 'miracle', 'deserve'].forEach((v, i) => at(brr[i].t0 - .4, v));
chorus('chorus3', 2);
at(byS('outro')[0].t0 - 1.5, 'grateful'); at(byS('outro')[1].t0 - .6, 'credits');
SHOTS.sort((a, b) => a.t0 - b.t0); SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); V[sh.v](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyrics (with an English line under the Yoruba chorus) ----------------
function lyric(g, t) {
  const l = LINES.find(l => t >= l.t0 - .1 && t < l.t1); if (!l || l.sec === 'intro' || (l.sec === 'outro' && l.i >= 1)) return;
  const a = Math.min(pr(t, l.t0 - .1, .3), 1 - pr(t, l.t1 - .3, .3)); if (a <= 0) return; const yo = l.sec.startsWith('chorus');
  g.save(); g.globalAlpha = a; const sh = g.createLinearGradient(0, 880, 0, H); sh.addColorStop(0, 'rgba(10,4,8,0)'); sh.addColorStop(1, 'rgba(10,4,8,.6)'); g.fillStyle = sh; g.fillRect(0, 880, W, 200);
  g.font = '700 54px "Cormorant Garamond"'; g.fillStyle = CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14;
  g.fillText(l.text, W / 2, yo ? 990 : 1010);
  if (yo) { g.font = '700 32px Caveat'; g.fillStyle = GOLD2; g.fillText(l.text.endsWith('Baba') ? 'In every way, You have done it, O Father' : 'In every way, You have done it', W / 2, 1040); }
  g.restore();
}

function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.filter = 'none';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], fade = .9, k = (t - sh.t0) / fade;
  if (i > 0 && k < 1) { pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); drawShot(g, sh, t); g.globalAlpha = 1 - eio(k); g.drawImage(PREV, 0, 0); g.globalAlpha = 1; }
  else drawShot(g, sh, t);
  lyric(g, t);
  // cinematic finish: letterbox bars, warm vignette
  const vg = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(20,6,10,0)'); vg.addColorStop(1, 'rgba(20,6,10,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, 44); g.fillRect(0, H - 22, W, 22);
  const f = Math.min(pr(t, 0, 2), 1 - pr(t, DUR - 3, 2.8)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.SHOTS = SHOTS;
Promise.all(['700 60px Caveat', '700 60px "Cormorant Garamond"'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
