// "Ìwọ Nìkan L’ógo Yẹ" (Metheues) — epic cinematic battle-light music video. Every frame drawn in code by render(t).
// Storm skies and mountains; armies of shadow pushed back by blazing light; doors breaking open; Metheues in his own
// colours standing firm, then lifting his hands as the glory floods in. God is shown only as light and fire, never as a figure.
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
  gr.addColorStop(0, rgba(o.warm || '#FFB060', .26)); gr.addColorStop(.6, 'rgba(80,40,60,.04)'); gr.addColorStop(1, 'rgba(40,20,50,.18)'); chg.fillStyle = gr; chg.fillRect(0, 0, 1400, 1800); chg.restore();
  const s = h / 1280; g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); g.scale(s, s); g.translate(-700, -1600);
  silOf(GOLD2); g.save(); g.shadowColor = GOLD; g.shadowBlur = 30; g.globalAlpha = .8; g.drawImage(SIL, side * 8, -4); g.restore();
  g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- text ----------------
function words(g, txt, x, y, size, col, t, t0, o = {}) {
  const k = pr(t, t0, o.d ?? 1.4); if (k <= 0) return; g.save(); g.font = `${o.font || '700'} ${size}px ${o.face || '"Cormorant Garamond"'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(40,10,20,.55)'; g.shadowBlur = 24; g.globalAlpha = eout(k) * (o.alpha ?? 1); g.fillStyle = col; g.fillText(txt, x, y + (1 - eout(k)) * 16); g.restore();
}


// ---------------- battle-light additions ----------------
SKY.battle = { st: ['#0B0608', '#2A0E12', '#5A1A18', '#8A3A22'], sun: '#FFE7B0', haze: '#B0452A', land: ['#3A1A1C', '#241012', '#15090B', '#0A0406'] };
SKY.glory = { st: ['#5C3A2A', '#C9783C', '#FFD27A', '#FFF4D2'], sun: '#FFFFFF', haze: '#FFE2A0', land: ['#8A5A3E', '#5A3626', '#341C14', '#1A0C08'] };
SKY.cave = { st: ['#050304', '#0C0708', '#140C0C', '#1C1210'], sun: '#FFF1CC', haze: '#FFC070', land: ['#1E1414', '#150E0E', '#0D0808', '#060404'] };
// jagged mountain ranges, far to near
const tri = u => { const f = u - Math.floor(u); return 1 - Math.abs(f * 2 - 1); };
const PEAK = (x, i, seed) => HOR - 200 + i * 105 - tri(x * (.0011 + i * .0004) + seed * .37 + i * .21) * (260 - i * 60) - tri(x * (.0037 + i * .001) + seed) * (70 - i * 12) - tri(x * .013 + i) * 14;
function mountains(g, S, o = {}) { const seed = o.seed ?? 3, n = o.layers ?? 3;
  for (let i = 0; i < n; i++) { g.fillStyle = S.land[i]; P(g); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, PEAK(x, i, seed)); g.lineTo(W, H); g.fill();
    const hz = g.createLinearGradient(0, HOR - 300 + i * 110, 0, HOR + i * 110); hz.addColorStop(0, rgba(S.haze, 0)); hz.addColorStop(1, rgba(S.haze, .18 - i * .05)); g.fillStyle = hz; g.fillRect(0, HOR - 300 + i * 110, W, 300); } }
// the rock he stands on
function crag(g, x, y, w, col = '#0E0708') { g.fillStyle = col; P(g); g.moveTo(x - w, H + 10); g.lineTo(x - w * .7, y + 60); g.lineTo(x - w * .35, y + 8); g.lineTo(x - w * .1, y); g.lineTo(x + w * .2, y + 4); g.lineTo(x + w * .5, y + 40); g.lineTo(x + w * .8, y + 120); g.lineTo(x + w, H + 10); g.fill(); }
// the shadow army: rows of dark smoky warriors with spears. k = how far they've been scattered into embers (0 whole, 1 gone)
function army(g, t, o = {}) { const k = clamp(o.k ?? 0), R = rng(o.seed ?? 5), dir = o.dir ?? -1, adv = o.adv ?? 0, y0 = o.y ?? 980, rows = o.rows ?? 3;
  for (let r = rows - 1; r >= 0; r--) { const s = (o.s ?? 1) * (1 - r * .2), yy = y0 - r * 55;
    for (let i = 0; i < (o.n ?? 14); i++) { const x = (o.x0 ?? 1000) + i * 70 * s * (dir < 0 ? 1 : -1) + (R() - .5) * 30 + adv * dir * -1, gone = clamp(k * 1.6 - R() * .6 - (dir < 0 ? i : (o.n ?? 14) - i) * .0);
      if (x < -80 || x > W + 80) continue; const a = (1 - gone), bob = Math.sin(t * 3 + i + r) * 3; if (a <= 0) continue;
      g.save(); g.globalAlpha = a; g.translate(x + gone * 60 * -dir, yy + bob - gone * 20); g.scale(s, s);
      const gr = g.createLinearGradient(0, -200, 0, 0); gr.addColorStop(0, 'rgba(8,4,6,.96)'); gr.addColorStop(1, 'rgba(20,8,10,.7)'); g.fillStyle = gr;
      P(g); g.moveTo(-34, 0); g.quadraticCurveTo(-40, -90, -26, -140); g.quadraticCurveTo(0, -190, 26, -140); g.quadraticCurveTo(40, -90, 34, 0); g.fill(); circ(g, 0, -160, 24); g.fill();
      g.strokeStyle = 'rgba(8,4,6,.95)'; g.lineWidth = 6; P(g); g.moveTo(dir * 30, -40); g.lineTo(dir * 60, -250); g.stroke(); g.fillStyle = 'rgba(8,4,6,.95)'; P(g); g.moveTo(dir * 60, -270); g.lineTo(dir * 50, -240); g.lineTo(dir * 70, -240); g.fill();
      g.fillStyle = `rgba(255,70,40,${.8 * (1 - gone)})`; circ(g, dir * 8, -164, 3.5); g.fill(); circ(g, dir * -4, -164, 3.5); g.fill(); g.restore();
      if (gone > 0 && gone < 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (let e = 0; e < 6; e++) { const ex = x + (R() - .5) * 60 - gone * 80 * dir, ey = yy - R() * 160 * s - gone * 140 * R(); g.fillStyle = `rgba(255,${150 + R() * 80 | 0},80,${(1 - gone) * .8})`; circ(g, ex, ey, 2 + R() * 3); g.fill(); } g.restore(); } } } }
function embers(g, t, k = 1, n = 60, seed = 7) { if (k <= 0) return; const R = rng(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = (R() * W + Math.sin(t * .7 + i) * 40 + t * 20) % W, y = H - ((t * (40 + R() * 60) + R() * H) % (H + 100)), a = k * (.3 + .6 * R()) * (.6 + .4 * Math.sin(t * 4 + i));
    g.fillStyle = `rgba(255,${140 + R() * 90 | 0},70,${a})`; circ(g, x, y, 1.5 + R() * 2.5); g.fill(); } g.restore(); }
// expanding shockwave of light along the ground
function lightWave(g, x, y, k, dir = 1) { if (k <= 0 || k >= 1) return; g.save(); g.globalCompositeOperation = 'lighter'; const r = 60 + k * 2200, a = (1 - k);
  const gr = g.createRadialGradient(x, y, r * .82, x, y, r); gr.addColorStop(0, rgba(GOLD, 0)); gr.addColorStop(.8, rgba(GOLD2, .55 * a)); gr.addColorStop(1, rgba(GOLD, 0));
  g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1, .28); g.translate(-x, -y); circ(g, x, y, r); g.fill(); g.restore();
  g.fillStyle = `rgba(255,240,200,${.25 * a * a})`; g.fillRect(0, 0, W, H); g.restore(); }
// a blade of light striking down from the clouds — the Warrior is light, not a figure
function blade(g, x, k, t) { if (k <= 0) return; const top = -40, bot = lerp(-40, 1000, eout(clamp(k * 3))); g.save(); g.globalCompositeOperation = 'lighter';
  const w = 22 + 8 * Math.sin(t * 20); const gr = g.createLinearGradient(x - 200, 0, x + 200, 0); gr.addColorStop(0, rgba(GOLD, 0)); gr.addColorStop(.5, rgba(GOLD2, .55 * k)); gr.addColorStop(1, rgba(GOLD, 0));
  g.fillStyle = gr; g.fillRect(x - 200, top, 400, bot - top); g.fillStyle = `rgba(255,255,245,${.95 * k})`; g.shadowColor = GOLD; g.shadowBlur = 60; P(g); g.moveTo(x - w, top); g.lineTo(x + w, top); g.lineTo(x + w * .6, bot - 60); g.lineTo(x, bot); g.lineTo(x - w * .6, bot - 60); g.fill();
  if (k * 3 > 1) { const hit = clamp(k * 3 - 1); const rg = g.createRadialGradient(x, bot, 0, x, bot, 500); rg.addColorStop(0, `rgba(255,240,200,${.8 * (1 - hit * .6)})`); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; circ(g, x, bot, 500); g.fill(); } g.restore(); }
function dome(g, x, y, r, k, t) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, r * .7, x, y, r); gr.addColorStop(0, rgba(GOLD2, .05 * k)); gr.addColorStop(.92, rgba(GOLD2, .45 * k * (.85 + .15 * breath(t)))); gr.addColorStop(1, rgba(GOLD, 0));
  g.fillStyle = gr; P(g); g.arc(x, y, r, Math.PI, 0); g.closePath(); g.fill(); g.restore(); }
function arrows(g, t, x, y, r, t0) { const R = rng(12); g.save(); for (let i = 0; i < 14; i++) { const st = t0 + R() * 3.5, d = t - st; if (d < 0 || d > 1.2) continue; const a = -Math.PI * (.15 + R() * .4), fromR = R() < .7;
  const sx = fromR ? W + 60 : -60, sy = 200 + R() * 300, hx = x + Math.cos(Math.PI + a * (fromR ? -1 : 1)) * r * (fromR ? -1 : 1), hy = y + Math.sin(a) * r, k = clamp(d / .45);
  let px, py, ang; if (d < .45) { px = lerp(sx, hx, k); py = lerp(sy, hy, k); ang = Math.atan2(hy - sy, hx - sx); } else { const b = (d - .45) / .75; px = hx + (fromR ? 1 : -1) * b * 200; py = hy + b * b * 400; ang = Math.atan2(1, fromR ? 1 : -1) + b * 3; }
  g.save(); g.translate(px, py); g.rotate(ang); g.strokeStyle = '#120808'; g.lineWidth = 5; P(g); g.moveTo(-50, 0); g.lineTo(20, 0); g.stroke(); g.fillStyle = '#120808'; P(g); g.moveTo(30, 0); g.lineTo(14, -8); g.lineTo(14, 8); g.fill(); g.restore();
  if (d > .43 && d < .6) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,170,${1 - (d - .43) / .17})`; circ(g, hx, hy, 26); g.fill(); g.restore(); } } g.restore(); }
function doors(g, k, t, cx = 960) { const dh = 760, dw = 300, top = 990 - dh; // two great stone doors swinging open onto light
  const gr = g.createRadialGradient(cx, top + dh * .55, 0, cx, top + dh * .55, 900); gr.addColorStop(0, `rgba(255,250,230,${k})`); gr.addColorStop(.4, rgba(GOLD, .7 * k)); gr.addColorStop(1, rgba(GOLD, 0));
  g.fillStyle = '#0A0606'; g.fillRect(cx - dw - 60, top - 60, dw * 2 + 120, dh + 60); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(cx - dw, top, dw * 2, dh); g.restore();
  [-1, 1].forEach(s => { const op = eio(k) * .82, w = dw * Math.cos(op * Math.PI / 2), x0 = cx + s * dw; g.fillStyle = '#2A1E1C'; P(g); g.moveTo(x0, top); g.lineTo(x0 - s * w, top + op * 40); g.lineTo(x0 - s * w, top + dh - op * 40); g.lineTo(x0, top + dh); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; for (let j = 1; j < 5; j++) { P(g); g.moveTo(x0, top + dh * j / 5); g.lineTo(x0 - s * w, top + op * 40 + (dh - op * 80) * j / 5); g.stroke(); } });
  g.save(); g.globalCompositeOperation = 'lighter'; godRays(g, cx, top + dh * .5, k * .8, t, cx); g.restore(); }
function pointers(g, t, k, x0 = 1100) { const R = rng(41); for (let i = 0; i < 7; i++) { const x = x0 + i * 110 + (R() - .5) * 30, gone = clamp(k * 1.7 - i * .1); if (gone >= 1) continue;
  g.save(); g.globalAlpha = 1 - gone; g.translate(x + gone * 80, 1000 - gone * 30); g.fillStyle = '#100708'; P(g); g.moveTo(-30, 0); g.quadraticCurveTo(-36, -100, -20, -150); g.quadraticCurveTo(0, -180, 20, -150); g.quadraticCurveTo(36, -100, 30, 0); g.fill(); circ(g, 0, -170, 24); g.fill();
  g.strokeStyle = '#100708'; g.lineWidth = 12; g.lineCap = 'round'; P(g); g.moveTo(-14, -130); g.lineTo(-70, -150 + Math.sin(t * 4 + i) * 6); g.stroke(); g.restore(); }
  embers(g, t, k * (1 - k) * 3, 40, 43); }
function worshippers(g, t, hx, n = 14, S = SKY.glory) { for (let i = 0; i < n; i++) { const R2 = rng(80 + i), x = 100 + i * (1720 / (n - 1)) + R2() * 30; if (Math.abs(x - hx) < 180) continue;
  shadowMan(g, x, 1010 + R2() * 20, 280 + R2() * 90, t + i * .7, { pose: i % 3 ? 'sway' : POSE.up, turn: R2() - .5, mouth: false, sunSide: 1, rim: GOLD2 }); } }
function title(g, txt, x, y, size, t, t0, o = {}) { const k = pr(t, t0, o.d ?? 1.2), out = o.until ? 1 - pr(t, o.until, 1) : 1; if (k <= 0 || out <= 0) return;
  g.save(); g.font = `700 ${size}px "Cormorant Garamond"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = eout(k) * out; const sc = 1.15 - .15 * eout(k); g.translate(x, y); g.scale(sc, sc);
  g.shadowColor = o.glow || GOLD; g.shadowBlur = 40; const gr = g.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.5, o.col || GOLD2); gr.addColorStop(1, o.col2 || GOLD);
  g.fillStyle = gr; g.fillText(txt, 0, 0); g.restore(); }

// ---------------- scenes ----------------
const V = {};
const cam = (g, z, cx = W / 2, cy = H / 2) => { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); };
const S0 = SKY;
const hero = (g, x, y, h, t, o = {}) => colourMan(g, x, y, h, t, { set: 'day', ...o });
V.title = (g, t, d) => { const crack = eio(pr(t, 9.5, 5)), flood = eio(pr(t, 26, 6)), S = flood > .5 ? S0.glory : S0.battle;
  g.save(); cam(g, 1.08 - t * .0022, 960, 560); sky(g, S0.battle, t, { sun: false }); clouds(g, S0.battle, t, { seed: 3, n: 14, dark: 1 - crack * .5, speed: 3 });
  if (flood > 0) { g.save(); g.globalAlpha = flood; sky(g, S0.glory, t, { sx: 1380, sy: 330, sr: 90, rays: 1, glow: 1.4 }); g.restore(); }
  if (t < 24) lightning(g, t, 1.2); godRays(g, 1380, -40, crack, t, 1200); mountains(g, flood > .5 ? S0.glory : S0.battle, { seed: 3 });
  crag(g, 600, 820, 380); embers(g, t, .6 * (1 - flood)); if (t > 20) hero(g, 600, 900, 520, t, { pose: t > 26.6 ? POSE.up : POSE.firm, turn: .3, look: .6, mouth: false, expr: 'cool', sunSide: 1 }); g.restore();
  title(g, 'Ìwọ Nìkan L’ógo Yẹ', 960, 330, 130, t, 2, { until: 12 });
  title(g, 'Vibes and Blues', 960, 360, 70, t, 13.1, { until: 21 }); title(g, 'Metheues', 960, 460, 110, t, 15.8, { until: 21 }); title(g, 'Metheues Music', 960, 570, 60, t, 18, { until: 21 });
  title(g, 'We give You all the glory…', 1260, 620, 74, t, 26.7, { until: 33.5 }); flare(g, 1380, 330, flood); };
V.look = (g, t, d) => { const S = S0.sunset; g.save(); cam(g, 1.05 - d * .004, 960, 640); sky(g, S, t, { sx: 1480, sy: HOR - 50, sr: 100, rays: .5 }); clouds(g, S, t, { seed: 5 }); mountains(g, S, { seed: 5 }); road(g, S); g.restore();
  hero(g, 480, 1200, 900, t, { pose: POSE.stand, turn: .45, look: .8, sunSide: 1 }); };
V.places = (g, t, d) => { const S = S0.sunset; g.save(); cam(g, 1.0 + d * .01, 1015, 700); sky(g, S, t, { sx: 1015, sy: HOR - 10, sr: 110, rays: .6 }); clouds(g, S, t, { seed: 6 }); land(g, S, { layers: 3 }); road(g, S);
  house(g, 420, 930, 200); palm(g, 250, 1000, 360, t); palm(g, 1650, 1000, 320, t + 2); acacia(g, 1450, 960, 260); hero(g, 1060 - d * 10, 1040, 360, t, { pose: 'walk', turn: -.7, mouth: false, sunSide: 1 }); g.restore(); };
V.hand = (g, t, d) => { const S = S0.gold; g.save(); cam(g, 1.0 + d * .008, 960, 560); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 11, n: 12, dark: .35 }); godRays(g, 1000, -60, pr(d, .2, 1.4), t, 960); mountains(g, S, { seed: 8 }); ground(g, S, 975);
  hero(g, 960, 1030, 560, t, { pose: POSE.open, turn: 0, look: 0, sunSide: 1, warm: GOLD2 }); g.restore(); };
V.along = (g, t, d) => { const S = S0.night; g.save(); cam(g, 1.02 + d * .006); sky(g, S, t, { sun: false, stars: 1, moon: [1600, 180] }); mountains(g, S, { seed: 9 }); ground(g, S, 965);
  presence(g, 1100, 1000, 620, pr(d, 0, 1.6), t); hero(g, 820, 1010, 520, t, { pose: 'walk', turn: .7, look: .6, set: 'night', warm: '#9FB4FF', sunSide: 1 }); g.restore(); };
V.unsure = (g, t, d) => { const S = S0.night; g.save(); cam(g, 1.04 - d * .004); sky(g, S, t, { sun: false, stars: .6 }); clouds(g, S, t, { seed: 14, n: 8, speed: .5, dark: .5 }); mountains(g, S, { seed: 10 }); road(g, S, .4);
  const fog = g.createLinearGradient(0, 600, 0, H); fog.addColorStop(0, 'rgba(120,130,170,0)'); fog.addColorStop(1, 'rgba(120,130,170,.55)'); g.fillStyle = fog; g.fillRect(0, 600, W, 480);
  hero(g, 700, 1040, 560, t, { pose: POSE.open, turn: .5, look: 1, set: 'night', warm: '#8FA0E0', expr: 'cool', sunSide: -1 }); g.restore(); };
V.low = (g, t, d) => { const S = S0.storm; g.save(); cam(g, 1.0 + d * .008, 960, 640); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 30, n: 14, dark: .85, speed: 3 }); rain(g, t, .9); mountains(g, S, { seed: 11 }); ground(g, S, 985);
  hero(g, 960, 1130, 560, t, { pose: POSE.pray, turn: .15, expr: 'cool', look: 0, set: 'night', warm: '#8A90A8', mouth: true, sunSide: 1 }); lightning(g, t, 46.3); g.restore(); };
V.battles = (g, t, d) => { const S = S0.battle, k = pr(d, 1.1, 1.8); g.save(); cam(g, 1.02 + Math.sin(t * 9) * .002 * (1 - k)); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 33, n: 16, dark: 1 - k * .5, speed: 6 }); mountains(g, S, { seed: 12 });
  ground(g, S, 985); army(g, t, { x0: 860, adv: -d * 40 * (1 - k), k, dir: -1, n: 12, s: 1.5, rows: 2 }); blade(g, 820, pr(d, .8, 1.2), t); lightWave(g, 820, 990, pr(d, 1.1, 1.4));
  hero(g, 420, 1040, 560, t, { pose: POSE.firm, turn: .5, look: .7, expr: 'cool', sunSide: 1, warm: '#FF9A50' }); embers(g, t, .7); g.restore(); };
V.fall = (g, t, d) => { const S = S0.dawn, k = pr(d, .3, 1.2); g.save(); cam(g, 1.03 - d * .004, 960, 600); sky(g, S, t, { sx: 1400, sy: HOR - 40, sr: 90, rays: k }); clouds(g, S, t, { seed: 16, n: 6 }); mountains(g, S, { seed: 13 });
  crag(g, 900, 860, 420); g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(900, 900, 0, 900, 900, 320); gl.addColorStop(0, rgba(GOLD2, .5 * k)); gl.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = gl; circ(g, 900, 900, 320); g.fill(); g.restore();
  hero(g, 900, 940, 560, t, { pose: POSE.firm, turn: -.3, look: -.5, sunSide: 1 }); g.restore(); };
// the chorus: light wins the battle, then the worship
const ROUND = [{ S: 'battle', sx: 1440 }, { S: 'gold', sx: 480 }, { S: 'glory', sx: 1440 }, { S: 'sunrise', sx: 480 }];
V.praise = (g, t, d, a) => { const Rd = ROUND[a.round], S = S0[Rd.S], sw = swell(t), sh = a.shot, sx = Rd.sx, hx = sx > 960 ? 640 : 1280, sy = HOR - 190;
  g.save(); cam(g, 1.0 + d * .006 + sw * .015, 960, 600);
  sky(g, S, t, { sx, sy, sr: 110, rays: 1, glow: 1.2 + sw * .4 }); clouds(g, S, t, { seed: 20 + a.round, n: 9, high: .7, dark: a.round === 0 ? .5 : 0 }); mountains(g, S, { seed: 4 + a.round });
  if (sh === 'peak') { crag(g, hx, 830, 360); army(g, t, { x0: hx > 960 ? 40 : 1200, k: .3 + pr(d, 0, 1.5) * .7, dir: hx > 960 ? 1 : -1, y: 1060, n: 10, s: .6, rows: 2 });
    hero(g, hx, 910, 520, t, { pose: 'sway', turn: sx < hx ? -.2 : .2, sunSide: sx < hx ? -1 : 1, warm: GOLD2 }); }
  else if (sh === 'sword') { ground(g, S, 985); army(g, t, { x0: 700, k: pr(d, .5, 1.5), dir: -1, n: 12, s: 1.4, rows: 2 }); blade(g, 960, pr(d, .1, 1.3), t); lightWave(g, 960, 990, pr(d, .45, 1.6));
    hero(g, 360, 1050, 520, t, { pose: POSE.halfup, turn: .5, look: .8, sunSide: 1, warm: GOLD2 }); }
  else if (sh === 'wave') { ground(g, S, 985); lightWave(g, hx, 1000, pr(d, 0, 1.6)); army(g, t, { x0: hx > 960 ? 60 : 1180, k: pr(d, .2, 1.4), dir: hx > 960 ? 1 : -1, n: 9, s: 1.4, rows: 2 });
    hero(g, hx, 1050, 560, t, { pose: POSE.up, turn: 0, sunSide: sx < hx ? -1 : 1, warm: GOLD2 }); }
  else if (sh === 'crowd') { worshippers(g, t, hx, 14); ground(g, S, 985); hero(g, hx, 1040, 560, t, { pose: 'sway', turn: .1, sunSide: sx < hx ? -1 : 1, warm: GOLD2 }); }
  embers(g, t, a.round < 2 ? .6 : .3, 50, 9 + a.round); g.restore();
  if (sh === 'bust') { hero(g, hx, 1300, 1050, t, { mode: 'bust', turn: sx < hx ? -.25 : .25, look: sx < hx ? -.6 : .6, sunSide: sx < hx ? -1 : 1, warm: GOLD2 }); }
  if (a.big) title(g, a.big, 960, 250, 120, t, a.t0 + .3, { until: a.t0 + 3.4 });
  flare(g, sx, sy, .6); };
// verse 2
V.darkness = (g, t, d) => { const k = eio(pr(d, .4, 2.6)), S = S0.cave; sky(g, S, t, { sun: false });
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(1300, 380, 0, 1300, 380, 1500 * k + 40); gr.addColorStop(0, `rgba(255,248,225,${k})`); gr.addColorStop(.3, rgba(GOLD, .6 * k)); gr.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = '#080506'; P(g); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(0, H); g.moveTo(1300 + 380 * k + 60, 380); g.ellipse(1300, 380, 380 * k + 60, 300 * k + 50, 0, 0, Math.PI * 2, true); g.fill('evenodd');
  godRays(g, 1300, 380, k, t, 700); hero(g, 700, 1080, 620, t, { pose: k > .5 ? POSE.open : POSE.stand, turn: .5, look: .8, set: k > .4 ? 'dusk' : 'night', warm: GOLD2, sunSide: 1 }); };
V.shining = (g, t, d) => { const S = S0.sunrise, k = eio(pr(d, 0, 2)); g.save(); cam(g, 1.04 - d * .005); sky(g, S, t, { sx: 1300, sy: HOR - 40 - k * 120, sr: 110, rays: k, glow: 1.3 }); clouds(g, S, t, { seed: 17 }); birds(g, t, 1, 4); mountains(g, S, { seed: 14 }); ground(g, S, 980);
  hero(g, 620, 1040, 560, t, { pose: POSE.open, turn: .4, look: .7, sunSide: 1 }); g.restore(); flare(g, 1300, HOR - 160, k); };
V.failure = (g, t, d) => { const S = S0.storm, k = pr(d, 1.2, 1.6); g.save(); cam(g, 1.02); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 36, n: 12, dark: .9 - k * .6 }); godRays(g, 500, -60, k, t, 500); mountains(g, S, { seed: 15 }); ground(g, S, 990);
  pointers(g, t, k); hero(g, 500, 1040, 560, t, { pose: k > .3 ? POSE.firm : POSE.stand, turn: .5, look: .9, expr: 'cool', sunSide: -1 }); g.restore(); };
V.victory = (g, t, d) => { const S = S0.glory; g.save(); cam(g, 1.0 + d * .008, 960, 560); sky(g, S, t, { sx: 1480, sy: 300, sr: 100, rays: 1, glow: 1.3 }); clouds(g, S, t, { seed: 19 }); birds(g, t, 1, 5); mountains(g, S, { seed: 16 }); crag(g, 820, 800, 420, '#2A160E');
  const fl = Math.sin(t * 3) * 12; g.strokeStyle = '#2A160E'; g.lineWidth = 10; P(g); g.moveTo(1010, 820); g.lineTo(1010, 420); g.stroke(); g.save(); g.shadowColor = GOLD; g.shadowBlur = 40; g.fillStyle = GOLD2; P(g); g.moveTo(1010, 430); g.quadraticCurveTo(1110, 430 + fl, 1210, 450 - fl); g.lineTo(1210, 560 - fl); g.quadraticCurveTo(1110, 540 + fl, 1010, 540); g.fill(); g.restore();
  hero(g, 820, 880, 520, t, { pose: POSE.up, turn: .2, sunSide: 1 }); g.restore(); };
V.door = (g, t, d) => { g.fillStyle = '#060304'; g.fillRect(0, 0, W, H); doors(g, pr(d, .3, 1.5), t); g.fillStyle = '#140A08'; g.fillRect(0, 990, W, 90); hero(g, 960, 1060, 380, t, { pose: POSE.open, turn: 0, sunSide: 1, warm: GOLD2 }); };
V.noshut = (g, t, d) => { g.fillStyle = '#060304'; g.fillRect(0, 0, W, H); doors(g, 1, t); g.fillStyle = '#140A08'; g.fillRect(0, 990, W, 90);
  army(g, t, { x0: 1880, dir: -1, n: 6, s: .8, rows: 1, adv: -Math.sin(d * 3) * 20, k: pr(d, 1.2, 1.2) }); army(g, t, { x0: 40, dir: 1, n: 6, s: .8, rows: 1, adv: Math.sin(d * 3) * 20, k: pr(d, 1.2, 1.2), seed: 9 });
  hero(g, 960, 1060, 380, t, { pose: POSE.firm, turn: 0, sunSide: 1, warm: GOLD2, expr: 'cool' }); };
V.defender = (g, t, d, a) => { const S = S0.battle; g.save(); cam(g, 1.02); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 38, n: 12, dark: .8, speed: 4 }); mountains(g, S, { seed: 17 }); ground(g, S, 990);
  dome(g, 960, 1000, 420, pr(d, 0, .6), t); arrows(g, t, 960, 1000, 420, a.t0 + .3); hero(g, 960, 1040, 520, t, { pose: POSE.firm, turn: 0, sunSide: 1, warm: GOLD2 }); embers(g, t, .5); g.restore(); };
V.stands = (g, t, d) => { const S = S0.battle; g.save(); cam(g, 1.0 + d * .01); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 39, n: 12, dark: .8, speed: 4 }); mountains(g, S, { seed: 18 }); ground(g, S, 990);
  army(g, t, { x0: 1200, dir: -1, n: 8, s: 1.4, rows: 2, k: pr(d, .8, 1) }); presence(g, 900, 1000, 760, 1, t); hero(g, 700, 1040, 560, t, { pose: POSE.firm, turn: .5, look: .8, expr: 'cool', sunSide: 1, warm: GOLD2 }); g.restore(); };
// bridge
V.noone = (g, t, d) => { const S = S0.night, k = pr(d, .2, 2.5); g.save(); cam(g, 1.03 - d * .003); sky(g, S, t, { sun: false, stars: 1 }); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(960, 200, 0, 960, 200, 260 * k + 20); gr.addColorStop(0, `rgba(255,248,225,${k})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; circ(g, 960, 200, 280); g.fill(); g.restore();
  mountains(g, S, { seed: 19 }); ground(g, S, 985); hero(g, 960, 1030, 380, t, { pose: POSE.stand, turn: 0, look: 0, set: 'night', warm: '#C8C0FF', sunSide: 1 }); g.restore(); };
V.besideyou = (g, t, d) => { const S = S0.gold; g.save(); cam(g, 1.0 + d * .004); sky(g, S, t, { sx: 960, sy: HOR - 180, sr: 300, rays: 1, glow: 1.8 }); land(g, S, { layers: 3 }); ground(g, S, 985); hero(g, 760, 1020, 240, t, { pose: POSE.open, turn: .3, mouth: false, sunSide: 1 }); g.restore(); };
V.neverfail = (g, t, d) => { const S = S0.sunrise; g.save(); cam(g, 1.02); sky(g, S, t, { sx: 400 + d * 200, sy: HOR - 80 - Math.sin(d * .8) * 160, sr: 90, rays: .6 }); clouds(g, S, t * 8, { seed: 45, n: 12, speed: 3 }); mountains(g, S, { seed: 20, layers: 3 }); ground(g, S, 985);
  hero(g, 1240, 1030, 520, t, { pose: POSE.firm, turn: -.3, look: -.5, sunSide: -1 }); g.restore(); };
V.allglory = (g, t, d) => { const S = S0.glory; g.save(); cam(g, 1.0 + d * .008); sky(g, S, t, { sx: 1440, sy: 330, sr: 110, rays: 1, glow: 1.5 }); clouds(g, S, t, { seed: 48 }); mountains(g, S, { seed: 21 }); worshippers(g, t, 700); ground(g, S, 985);
  hero(g, 700, 1040, 560, t, { pose: POSE.up, turn: .2, sunSide: 1 }); g.restore(); flare(g, 1440, 330, 1); };
V.belongs = (g, t, d) => { const S = S0.dawn; g.save(); sky(g, S, t, { sun: false }); clouds(g, S, t, { seed: 60 }); godRays(g, 960, -60, pr(d, 0, 2), t, 960); land(g, S); ground(g, S, 985); g.restore();
  hero(g, 960, 1300, 1050, t, { mode: 'bust', turn: 0, look: 0, expr: 'cool', blink: 1, sunSide: 1, warm: GOLD2 }); };
V.credits = (g, t, d, a) => { const S = S0.sunset, sink = pr(d, 0, 20); g.save(); cam(g, 1.02 - d * .001); sky(g, S, t, { sx: 1300, sy: HOR - 60 + sink * 80, sr: 110, rays: .6, glow: 1.2 - sink * .4 }); clouds(g, S, t, { seed: 70 }); birds(g, t, .8, 12); mountains(g, S, { seed: 22 }); ground(g, S, 985);
  hero(g, 600, 1030, 540, t, { pose: t < 188.5 ? POSE.wave : t < 199 ? POSE.up : POSE.pray, turn: .4, look: .6, sunSide: 1 }); g.restore();
  title(g, 'Vibes and Blues', 1250, 360, 66, t, 181.6, { until: 188.4 }); title(g, 'Metheues', 1250, 460, 110, t, 183.8, { until: 188.4 }); title(g, 'Metheues Music', 1250, 570, 60, t, 185.9, { until: 188.4 });
  title(g, 'Ìwọ nìkan....', 1250, 420, 110, t, 189, { until: 198.6 }); title(g, 'l’ógo yẹ.....', 1250, 470, 120, t, 199.7); };

// ---------------- shot list ----------------
const LINES = TM.lines, byS = s => LINES.filter(l => l.sec === s), SHOTS = [];
const at = (t0, v, a = {}) => SHOTS.push({ t0, v, a: { ...a, t0 } });
at(0, 'title');
const v1 = byS('verse1'); ['look', 'places', 'hand', 'along', 'unsure', 'low', 'battles', 'fall'].forEach((v, i) => at(v1[i].t0 - (i ? .35 : 2.5), v));
const CSH = [['peak'], ['bust'], ['sword', 'MIGHTY WARRIOR'], ['wave', 'GREAT IN BATTLE'], ['peak']];
const chorus = (sec, round, r2) => byS(sec).forEach((l, i) => { const j = i % 5, rr = i >= 5 ? r2 : round; let [shot, big] = CSH[j];
  if (rr >= 2 && (j === 0 || j === 4)) shot = 'crowd'; at(l.t0 - .35, 'praise', { round: rr, shot, big }); });
chorus('chorus1', 0);
at(73.5, 'praise', { round: 0, shot: 'peak' }); at(78.6, 'praise', { round: 1, shot: 'wave' });
const v2 = byS('verse2'); ['darkness', 'shining', 'failure', 'victory', 'door', 'noshut', 'defender', 'stands'].forEach((v, i) => at(v2[i].t0 - (i ? .35 : 1.5), v));
chorus('chorus2', 1);
const br = byS('bridge'); ['noone', 'besideyou', 'neverfail', 'neverfail', 'allglory', 'belongs'].forEach((v, i) => { if (i !== 3) at(br[i].t0 - (i ? .35 : 2.5), v); });
chorus('chorus3', 2, 3);
at(byS('outro')[0].t0 - 2.5, 'credits');
SHOTS.sort((a, b) => a.t0 - b.t0); SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); V[sh.v](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyrics (with an English line under the Yoruba) ----------------
function lyric(g, t) {
  const l = LINES.find(l => t >= l.t0 - .1 && t < l.t1); if (!l || l.sec === 'intro' || l.sec === 'outro') return;
  const a = Math.min(pr(t, l.t0 - .1, .3), 1 - pr(t, l.t1 - .3, .3)); if (a <= 0) return; const yo = l.text.startsWith('Ìwọ');
  g.save(); g.globalAlpha = a; const sh = g.createLinearGradient(0, 880, 0, H); sh.addColorStop(0, 'rgba(10,4,8,0)'); sh.addColorStop(1, 'rgba(10,4,8,.65)'); g.fillStyle = sh; g.fillRect(0, 880, W, 200);
  g.font = '700 54px "Cormorant Garamond"'; g.fillStyle = CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14;
  g.fillText(l.text, W / 2, yo ? 990 : 1010);
  if (yo) { g.font = '700 32px Caveat'; g.fillStyle = GOLD2; g.fillText('You alone are worthy of the glory', W / 2, 1040); }
  g.restore();
}
function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.filter = 'none';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], fade = .7, k = (t - sh.t0) / fade;
  if (i > 0 && k < 1) { pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); drawShot(g, sh, t); g.globalAlpha = 1 - eio(k); g.drawImage(PREV, 0, 0); g.globalAlpha = 1; }
  else drawShot(g, sh, t);
  lyric(g, t);
  const vg = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(20,6,10,0)'); vg.addColorStop(1, 'rgba(20,6,10,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, 44); g.fillRect(0, H - 22, W, 22);
  const f = Math.min(pr(t, 0, 2), 1 - pr(t, DUR - 3, 2.8)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.SHOTS = SHOTS;
Promise.all(['700 60px Caveat', '700 60px "Cormorant Garamond"'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
