// "Ni Gbogbo Ona E Se" (Metheues) — adire indigo music video. Every frame drawn in code by render(t).
// Look: hand-dyed indigo cloth; white resist patterns (adire) "dye in" with a soft bleed that sharpens;
// gold is kept for God's presence (the hand, the light beside him, "o Baba").
(() => {
'use strict';
const W = 1920, H = 1080;
const TM = window.TIMING, DUR = TM.dur, BEATS = TM.beats, RMS = TM.rms;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const loud = t => { const i = Math.floor(t * 10); return RMS[clamp(i, 0, RMS.length - 1)] || 0; };
const swell = t => { let s = 0; for (let d = -6; d <= 6; d++) s += loud(t + d * .1); return s / 13; }; // smoothed vocal swell
const breath = t => .5 + .5 * Math.sin(t * Math.PI * 2 / 4.6); // slow, rubato-friendly breathing

// ---------------- palette ----------------
const IND = '#1B2B63', IND2 = '#13204D', IND3 = '#0B1536', NIGHT = '#070E26';
const CREAM = '#E9EEF8', PALE = '#BFD0EE', GOLD = '#F2C14E', GOLD2 = '#FFE3A0';
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

// ---------------- the cloth: mottled indigo dye, fine weave, grain ----------------
const CLOTH = mk(W + 120, H + 120); {
  const g = CLOTH.getContext('2d'), R = rng(11), CW = CLOTH.width, CHh = CLOTH.height;
  const bg = g.createLinearGradient(0, 0, 0, CHh); bg.addColorStop(0, IND2); bg.addColorStop(.55, IND); bg.addColorStop(1, IND2); g.fillStyle = bg; g.fillRect(0, 0, CW, CHh);
  for (let i = 0; i < 70; i++) { const x = R() * CW, y = R() * CHh, r = 80 + R() * 340, dark = R() < .55, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, dark ? 'rgba(6,12,40,.32)' : 'rgba(70,100,190,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.globalAlpha = .07; for (let y = 0; y < CHh; y += 3) { g.fillStyle = (y / 3) % 2 ? '#8FA8E0' : '#050A22'; g.fillRect(0, y, CW, 1); }
  g.globalAlpha = .05; for (let x = 0; x < CW; x += 3) { g.fillStyle = (x / 3) % 2 ? '#8FA8E0' : '#050A22'; g.fillRect(x, 0, 1, CHh); }
  g.globalAlpha = 1; const im = g.getImageData(0, 0, CW, CHh), d = im.data;
  for (let p = 0; p < d.length; p += 4) { const n = (R() - .5) * 18; d[p] += n; d[p + 1] += n; d[p + 2] += n * 1.2; } g.putImageData(im, 0, 0);
}
function cloth(g, t, night = 0) {
  const dx = -60 + Math.sin(t * .05) * 40, dy = -60 + Math.cos(t * .04) * 30; g.drawImage(CLOTH, dx, dy);
  if (night > 0) { g.fillStyle = rgba(NIGHT, .62 * night); g.fillRect(0, 0, W, H); }
}

// ---------------- resist-dye drawing: a soft bleed that sharpens as the dye "takes" ----------------
// k: 0 → nothing, 1 → crisp. col: cream by default, gold for God's presence.
function dye(g, k, col, fn, o = {}) {
  if (k <= 0) return; const a = clamp(k * 1.4);
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = col; g.shadowBlur = lerp(28, o.glow ?? 4, eout(clamp(k))); g.globalAlpha = a * (o.alpha ?? 1);
  fn(g); g.restore();
}
const P = g => g.beginPath();
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };

// ---------------- adire motifs ----------------
// oniko: tie-dye concentric rings with ticks, revealed ring by ring
function oniko(g, x, y, r, k, col = CREAM, o = {}) {
  const n = o.rings ?? 4;
  for (let i = 0; i < n; i++) { const kk = clamp(k * (n + 1) - i); if (kk <= 0) continue; const rr = r * (1 - i / n * .78);
    dye(g, kk, col, g => { g.lineWidth = Math.max(2, r * .045); circ(g, x, y, rr); g.stroke();
      if (i % 2 === 0) { const m = 24; for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2 + (o.spin || 0); P(g); g.moveTo(x + Math.cos(a) * rr * .9, y + Math.sin(a) * rr * .9); g.lineTo(x + Math.cos(a) * rr * 1.06, y + Math.sin(a) * rr * 1.06); g.stroke(); } }
      else { const m = 18; for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2 - (o.spin || 0); circ(g, x + Math.cos(a) * rr * .93, y + Math.sin(a) * rr * .93, Math.max(2, r * .022)); g.fill(); } } }); }
  dye(g, clamp(k * (n + 1) - n), col, g => { circ(g, x, y, r * .12); g.fill(); });
}
// eleko panel: a square tile with one of several starch-resist fillings
function panel(g, x, y, s, kind, k, col = CREAM) {
  dye(g, k, col, g => { g.lineWidth = 3; g.strokeRect(x - s / 2, y - s / 2, s, s); g.lineWidth = 2;
    const q = s / 2 - 10;
    if (kind === 0) { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { circ(g, x + i * q / 2.4, y + j * q / 2.4, s * .03); g.fill(); } }
    else if (kind === 1) { for (let i = -3; i <= 3; i++) { P(g); g.moveTo(x - q, y + i * q / 3.5); for (let j = 0; j <= 8; j++) g.lineTo(x - q + j * q / 4, y + i * q / 3.5 + (j % 2 ? -q / 9 : q / 9)); g.stroke(); } }
    else if (kind === 2) { for (let i = 0; i < 4; i++) { P(g); g.moveTo(x, y - q); g.quadraticCurveTo(x + q * (.3 + i * .18), y, x, y + q); g.quadraticCurveTo(x - q * (.3 + i * .18), y, x, y - q); g.stroke(); } }
    else if (kind === 3) { for (let i = 1; i <= 3; i++) { circ(g, x, y, q * i / 3.2); g.stroke(); } P(g); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); g.stroke(); }
    else { for (let i = -3; i <= 3; i++) { P(g); g.moveTo(x + i * q / 3.5, y - q); g.lineTo(x + i * q / 3.5, y + q); g.stroke(); } for (let i = -1; i <= 1; i++) { circ(g, x, y + i * q / 1.6, s * .07); g.fill(); } }
  });
}
// a full wall of panels that dye in one after another, on the beat
function panelWall(g, t, t0, o = {}) {
  const s = o.s ?? 180, cols = Math.ceil(W / s) + 1, rows = Math.ceil(H / s) + 1, R = rng(o.seed ?? 3);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = (R() * .6 + (i + j) * .09) * (o.spread ?? 3); const k = pr(t, t0 + d, 1.4);
    panel(g, i * s + (o.ox ?? 0), j * s + (o.oy ?? 0), s - 16, (i * 7 + j * 3 + (o.seed ?? 0)) % 5, k * (o.alpha ?? .32), CREAM); }
}
function zigzag(g, x0, x1, y, amp, k, col = CREAM, lw = 4) {
  dye(g, k, col, g => { g.lineWidth = lw; P(g); const n = Math.round((x1 - x0) / (amp * 1.4)); g.moveTo(x0, y);
    for (let i = 1; i <= n * k; i++) g.lineTo(x0 + i * (x1 - x0) / n, y + (i % 2 ? -amp : amp)); g.stroke(); });
}
function dotsLine(g, x0, y0, x1, y1, n, r, k, col = CREAM) { for (let i = 0; i < n; i++) { const kk = clamp(k * n - i); if (kk <= 0) break; const u = i / (n - 1);
  dye(g, kk, col, g => { circ(g, lerp(x0, x1, u), lerp(y0, y1, u), r); g.fill(); }); } }
function leaf(g, x, y, s, rot, k, col = CREAM) {
  dye(g, k, col, g => { g.save(); g.translate(x, y); g.rotate(rot); g.lineWidth = Math.max(2, s * .06);
    P(g); g.moveTo(0, 0); g.quadraticCurveTo(s * .5, -s * .45, s, 0); g.quadraticCurveTo(s * .5, s * .45, 0, 0); g.stroke();
    P(g); g.moveTo(0, 0); g.lineTo(s * .9, 0); for (let i = 1; i < 4; i++) { g.moveTo(s * i / 4, 0); g.lineTo(s * i / 4 + s * .12, -s * .16); g.moveTo(s * i / 4, 0); g.lineTo(s * i / 4 + s * .12, s * .16); } g.stroke(); g.restore(); });
}
function flower(g, x, y, r, k, col = CREAM) { for (let i = 0; i < 8; i++) leaf(g, x, y, r, i / 8 * Math.PI * 2, clamp(k * 1.3 - i * .04), col); dye(g, k, col, g => { circ(g, x, y, r * .16); g.fill(); }); }
function star(g, x, y, r, k, col = CREAM) { dye(g, k, col, g => { g.lineWidth = Math.max(2, r * .12); P(g); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * (i % 2 ? .5 : 1), y + Math.sin(a) * r * (i % 2 ? .5 : 1)); } g.stroke(); }); }
function moon(g, x, y, r, k) { dye(g, k, CREAM, g => { P(g); g.arc(x, y, r, 0, Math.PI * 2); g.arc(x + r * .38, y - r * .18, r * .86, 0, Math.PI * 2, true); g.fill('evenodd'); }); }
function heart(g, x, y, s, k, col = GOLD) { dye(g, k, col, g => { g.lineWidth = s * .06; P(g); g.moveTo(x, y + s * .35);
  g.bezierCurveTo(x - s * .9, y - s * .2, x - s * .45, y - s * .85, x, y - s * .38); g.bezierCurveTo(x + s * .45, y - s * .85, x + s * .9, y - s * .2, x, y + s * .35); g.stroke();
  for (let i = 0; i < 14; i++) { const a = i / 14; circ(g, x + Math.cos(a * Math.PI * 2) * s * .14, y - s * .15 + Math.sin(a * Math.PI * 2) * s * .14, s * .02); g.fill(); } }, { glow: 14 }); }
// God's hand: a large open palm outline with an oniko eye of light in the palm — never a face or figure
function palm(g, x, y, s, k, col = GOLD) {
  dye(g, k, col, g => { g.save(); g.translate(x, y); g.lineWidth = s * .035; P(g);
    g.moveTo(-.42 * s, .55 * s); g.quadraticCurveTo(-.5 * s, .05 * s, -.38 * s, -.12 * s);
    const f = [[-.34, -.72], [-.12, -.92], [.1, -.88], [.3, -.66]];
    f.forEach(([fx, fy], i) => { g.lineTo(fx * s, fy * s + .1 * s); g.quadraticCurveTo((fx + .05) * s, (fy - .05) * s, (fx + .12) * s, fy * s + .08 * s); g.lineTo((fx + .13) * s, -.12 * s); });
    g.quadraticCurveTo(.55 * s, -.25 * s, .62 * s, -.05 * s); g.quadraticCurveTo(.5 * s, .2 * s, .38 * s, .55 * s); g.stroke(); g.restore(); }, { glow: 18 });
  oniko(g, x, y + s * .14, s * .2, clamp(k * 1.2 - .2), col, { rings: 3, spin: k });
}
function door(g, x, y, w, h, open, k) {
  dye(g, k, CREAM, g => { g.lineWidth = 4; g.strokeRect(x - w / 2 - 14, y - h - 14, w + 28, h + 14); });
  if (open > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y - h, x, y); gr.addColorStop(0, rgba(GOLD2, .65 * open)); gr.addColorStop(1, rgba(GOLD, .25 * open));
    g.fillStyle = gr; g.fillRect(x - w / 2 * open, y - h, w * open, h);
    g.globalAlpha = .18 * open; P(g); g.moveTo(x - w / 2 * open, y); g.lineTo(x + w / 2 * open, y); g.lineTo(x + w * 1.6, H); g.lineTo(x - w * 1.6, H); g.fill(); g.restore(); }
  const lw = w / 2 * (1 - open * .92);
  [[-1, x - w / 2], [1, x + w / 2]].forEach(([s, ex]) => { const px = ex, qx = ex - s * lw;
    dye(g, k, CREAM, g => { g.lineWidth = 3; P(g); g.moveTo(px, y - h); g.lineTo(qx, y - h + h * .04 * open); g.lineTo(qx, y - h * .04 * open); g.lineTo(px, y); g.closePath(); g.stroke();
      const cx = (px + qx) / 2; for (let i = 1; i < 4; i++) { circ(g, cx, y - h * i / 4, Math.max(3, lw * .12)); g.stroke(); } }); });
}
function house(g, x, y, s, k) { dye(g, k, CREAM, g => { g.lineWidth = s * .03; P(g); g.moveTo(x - s * .65, y - s * .55); g.lineTo(x, y - s); g.lineTo(x + s * .65, y - s * .55); g.stroke();
  g.strokeRect(x - s * .48, y - s * .55, s * .96, s * .55); for (let i = -2; i <= 2; i++) { P(g); g.moveTo(x + i * s * .1 - s * .1, y - s * .62 - Math.abs(i) * -.0); g.lineTo(x + i * s * .1, y - s * .84 + Math.abs(i) * s * .09); g.lineTo(x + i * s * .1 + s * .1, y - s * .62); g.stroke(); } }); }
function footprint(g, x, y, s, rot, k) { dye(g, k, CREAM, g => { g.save(); g.translate(x, y); g.rotate(rot); P(g); g.ellipse(0, 0, s * .32, s * .55, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 4; i++) { circ(g, -s * .24 + i * s * .16, -s * .7 - (i === 0 ? s * .04 : 0), s * .08); g.fill(); } g.restore(); }); }
// the road: two dotted edges and a zigzag centre, winding to the horizon
const ROAD = u => ({ x: 960 + Math.sin(u * 3.1 + .4) * 380 * (1 - u * .8), y: lerp(1040, 470, Math.pow(u, .8)), w: lerp(340, 26, u) });
function road(g, k, col = CREAM) {
  const n = 46; for (let s of [-1, 1]) for (let i = 0; i < n; i++) { const u = i / n; if (u > k) break; const p = ROAD(u); dye(g, clamp((k - u) * 8), col, g => { circ(g, p.x + s * p.w / 2, p.y, lerp(9, 2, u)); g.fill(); }); }
  dye(g, clamp(k * 1.2), col, g => { g.lineWidth = 3; g.setLineDash([18, 16]); P(g); for (let i = 0; i <= 60 * k; i++) { const p = ROAD(i / 60); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke(); g.setLineDash([]); }, { alpha: .6 });
}
function hills(g, k, night = 0) {
  const c = night ? '#0C1639' : '#16255A';
  g.fillStyle = c; P(g); g.moveTo(0, 560); for (let x = 0; x <= W; x += 40) g.lineTo(x, 520 + Math.sin(x * .004 + 1) * 40 + Math.sin(x * .011) * 16); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  zigzag(g, 0, W, 470 + 30, 14, k * .7, PALE, 3);
}
// a soft column of gold light: God present beside him, never drawn as a figure
function presence(g, x, y, h, k, t) {
  if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - 160, 0, x + 160, 0); gr.addColorStop(0, rgba(GOLD, 0)); gr.addColorStop(.5, rgba(GOLD2, .45 * k * (.85 + .15 * breath(t)))); gr.addColorStop(1, rgba(GOLD, 0));
  g.fillStyle = gr; g.fillRect(x - 160, y - h, 320, h);
  const rg = g.createRadialGradient(x, y - h * .6, 0, x, y - h * .6, 260); rg.addColorStop(0, rgba(GOLD2, .35 * k)); rg.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = rg; g.fillRect(x - 260, y - h * .6 - 260, 520, 520);
  g.restore(); for (let i = 0; i < 9; i++) { const yy = y - ((t * 40 + i * 97) % h), xx = x + Math.sin(t + i * 2) * 50; dye(g, k * .8, GOLD2, g => { circ(g, xx, yy, 3); g.fill(); }); }
}
function rain(g, t, k, slant = .25) { if (k <= 0) return; const R = rng(5); g.save(); g.strokeStyle = rgba(PALE, .45 * k); g.lineWidth = 2;
  for (let i = 0; i < 160; i++) { const x0 = R() * (W + 400) - 200, sp = 900 + R() * 500, y = ((t * sp + R() * H) % (H + 200)) - 100, x = x0 + y * slant; P(g); g.moveTo(x, y); g.lineTo(x - 26 * slant, y - 26); g.stroke(); } g.restore(); }
function storm(g, t, t0, k) { for (let i = 0; i < 5; i++) { const y = 300 + i * 120 - Math.min(1, k) * 60 * i, amp = 22 + i * 6; zigzag(g, -50, W + 50, y + Math.sin(t * 2 + i) * 14, amp, clamp(k * 1.5 - i * .15), PALE, 4); } rain(g, t, k); }

// ---------------- the hero: Metheues as a resist print (indigo + cream), chain kept bright ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), DT = mk(1400, 1800), dtg = DT.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, open: { lsh: -1.5, lel: -0.2, rsh: 1.5, rel: 0.2 },
  chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 }, pray: { lsh: 0.5, lel: 2.4, rsh: -0.5, rel: -2.4 },
  halfup: { lsh: -1.9, lel: -0.6, rsh: 1.9, rel: 0.6 }, firm: { lsh: 0.5, lel: -0.9, rsh: -0.5, rel: 0.9 },
};
const walk = t => { const ph = t * Math.PI * 1.6; return { lsh: 0.3 * Math.sin(ph), lel: -0.3, rsh: 0.3 * Math.sin(ph), rel: 0.3, lhip: 0.25 * Math.sin(ph), lkn: 0.2 + .2 * Math.max(0, Math.sin(ph)), rhip: -0.25 * Math.sin(ph), rkn: -0.2 - .2 * Math.max(0, -Math.sin(ph)), bob: Math.abs(Math.sin(ph)) * 10 }; };
const sway = t => { const s = Math.sin(t * Math.PI * 2 / 4.6); return { lsh: -2.3 + .18 * s, lel: -0.35, rsh: 2.3 + .18 * s, rel: 0.35, lean: .03 * s, lhip: .05 * s, rhip: -.05 * s }; };
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.e + .15 && !(['intro', 'outro'].includes(l.sec) && l.i >= 1));
function hero(g, x, y, h, t, o = {}) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.2;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 7) % 4] : 0;
  const blink = o.blink ?? ((t % 4.3) > 4.15 ? 1 : 0), ho = { set: 'day', turn: o.turn ?? 0.12, expr: o.expr || (sing ? 'grin' : 'smile'), mouth, blink, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 1100 });
  else { let p = o.pose || POSE.stand; if (p === 'walk') p = walk(t); if (p === 'sway') p = sway(t); C80.body(chg, p, ho); }
  API_LW.v = 1; chg.restore();
  // resist-print duotone: grey → multiply cream → lighten indigo, then restore the figure's alpha
  dtg.setTransform(1, 0, 0, 1, 0, 0); dtg.globalCompositeOperation = 'source-over'; dtg.clearRect(0, 0, 1400, 1800);
  dtg.filter = 'grayscale(1) contrast(1.35) brightness(1.25)'; dtg.drawImage(CH, 0, 0); dtg.filter = 'none';
  dtg.globalCompositeOperation = 'multiply'; dtg.fillStyle = '#EEF1F8'; dtg.fillRect(0, 0, 1400, 1800);
  dtg.globalCompositeOperation = 'lighten'; dtg.fillStyle = '#22357A'; dtg.fillRect(0, 0, 1400, 1800);
  dtg.globalCompositeOperation = 'destination-in'; dtg.drawImage(CH, 0, 0); dtg.globalCompositeOperation = 'source-over';
  const s = h / 1280; g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); g.rotate(o.rot || 0); g.scale(s, s); g.translate(-700, -1600);
  // cream resist outline around the figure, then the print
  g.save(); g.shadowColor = o.glow ? GOLD2 : CREAM; g.shadowBlur = o.glow ? 14 + 16 * o.glow : 14; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.drawImage(DT, Math.cos(a) * 7, Math.sin(a) * 7); } g.restore();
  g.save(); g.globalCompositeOperation = 'source-over'; g.drawImage(DT, 0, 0); g.restore(); g.restore();
}
// the figure's cream outline needs a solid silhouette; build it once per hero call from DT
// (done implicitly: the 8 offset prints above form a pale halo because the print is cream at its edges)

// ---------------- handwritten / title text ----------------
function words(g, txt, x, y, size, col, t, t0, o = {}) {
  const k = pr(t, t0, o.d ?? 1.2); if (k <= 0) return; g.save(); g.font = `${o.font || '700'} ${size}px ${o.face || 'Caveat'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  g.shadowColor = col; g.shadowBlur = lerp(30, o.glow ?? 6, eout(k)); g.globalAlpha = clamp(k * 1.4) * (o.alpha ?? 1); g.fillStyle = col; g.fillText(txt, x, y + (1 - eout(k)) * 14); g.restore();
}

// ---------------- scenes ----------------
const V = {};
const cam = (g, z, cx = W / 2, cy = H / 2) => { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); };
V.title = (g, t, d, a) => { cloth(g, t); g.save(); cam(g, 1 + d * .004);
  oniko(g, 960, 370, 270, pr(t, .6, 9), CREAM, { rings: 5, spin: t * .02 }); oniko(g, 960, 370, 110, pr(t, 3, 4), GOLD, { rings: 3, spin: -t * .03 });
  zigzag(g, 0, W, 90, 18, pr(t, 1, 3)); zigzag(g, 0, W, 990, 18, pr(t, 1.6, 3));
  g.restore();
  words(g, 'Thank you Lord...', 960, 770, 96, CREAM, t, 4.2, { d: 1.6, alpha: 1 - pr(t, 7.6, 1) });
  words(g, 'Ni Gbogbo Ona E Se', 960, 770, 140, CREAM, t, 8.4, { face: 'Cormorant Garamond', d: 2, glow: 10 });
  words(g, 'Metheues', 960, 880, 64, GOLD, t, 10.0, { face: 'Cormorant Garamond', d: 1.4 });
  words(g, 'Metheues Music', 960, 945, 42, PALE, t, 15.0, { face: 'Cormorant Garamond', d: 1.4 });
};
V.start = (g, t, d, a) => { cloth(g, t); hills(g, pr(d, 0, 2)); g.save(); cam(g, 1.06 - d * .006, 960, 700);
  house(g, 520, 900, 300, pr(d, .2, 1.6)); road(g, pr(d, .6, 5) * .35);
  hero(g, 980, 1000, 560, t, { pose: POSE.stand, turn: .35, look: -1 }); g.restore(); };
V.road = (g, t, d, a) => { cloth(g, t); hills(g, 1); g.save(); cam(g, 1.0 + d * .01, 960, 640);
  road(g, a.k0 + pr(d, 0, 5) * (1 - a.k0)); const u = clamp(.04 + d * .022), p = ROAD(u);
  hero(g, p.x, p.y, 520 * (1 - u * .9), t, { pose: 'walk', turn: .6, mouth: false }); g.restore(); };
V.steps = (g, t, d, a) => { cloth(g, t); hills(g, 1, 0); road(g, 1);
  for (let i = 0; i < 12; i++) { const u = .06 + i * .045, p = ROAD(u); footprint(g, p.x + (i % 2 ? 24 : -24) * (1 - u), p.y, 34 * (1 - u * .8), (i % 2 ? .15 : -.15), pr(d, i * .32, .8)); }
  hero(g, 1500, 1060, 640, t, { mode: 'bust', turn: -.25, look: -1 }); };
V.hand = (g, t, d, a) => { cloth(g, t); hills(g, 1); road(g, 1); g.save(); cam(g, 1.0 + d * .008, 960, 520);
  palm(g, 960, 330, 420, pr(d, .2, 2.4)); presence(g, 960, 900, 700, pr(d, .8, 2) * .6, t);
  const p = ROAD(.3); hero(g, p.x, p.y + 40, 360, t, { pose: POSE.halfup, turn: .1, look: 0 }); g.restore(); };
V.night = (g, t, d, a) => { cloth(g, t, 1); g.save(); cam(g, 1.04 - d * .005);
  moon(g, 1500, 220, 90, pr(d, .2, 2)); for (let i = 0; i < 40; i++) { const R = rng(30 + i), x = R() * W, y = R() * 520; dye(g, pr(d, R() * 2, 1) * (.4 + .6 * Math.abs(Math.sin(t + i))), PALE, g => { circ(g, x, y, 2 + R() * 3); g.fill(); }); }
  hills(g, .3, 1); if (a.fog) { g.save(); g.globalAlpha = .35 * pr(d, 0, 2); const fg = g.createLinearGradient(0, 600, 0, H); fg.addColorStop(0, 'rgba(150,170,220,0)'); fg.addColorStop(1, 'rgba(150,170,220,.8)'); g.fillStyle = fg; g.fillRect(0, 560, W, H); g.restore(); }
  hero(g, a.x ?? 960, 1010, 600, t, { pose: a.pose || POSE.stand, turn: a.turn ?? .2, expr: a.expr, look: a.look }); g.restore(); };
V.beside = (g, t, d, a) => { cloth(g, t, .8); hills(g, .3, 1); g.save(); cam(g, 1.02 + d * .006);
  presence(g, 1180, 1000, 900, pr(d, 0, 2.2), t); hero(g, 820, 1010, 620, t, { pose: POSE.stand, turn: -.3, look: 1 }); g.restore(); };
V.shield = (g, t, d, a) => { cloth(g, t, .6); g.save(); cam(g, 1.0 + d * .01, 960, 600);
  oniko(g, 960, 790, 520, pr(d, 0, 3), GOLD, { rings: 4, spin: t * .05 }); rain(g, t, .6 * (1 - pr(d, 1, 2)));
  hero(g, 960, 1010, 600, t, { pose: POSE.chest, turn: .12, glow: .6 * pr(d, .5, 2) }); g.restore(); };
// chorus: arms raised in thanks; a gold sun of oniko rings blooms on "o Baba"
V.praise = (g, t, d, a) => { const r = a.round; cloth(g, t, r === 0 ? .25 : 0); g.save(); cam(g, 1.0 + d * .006 + swell(t) * .02, 960, 560);
  if (r === 1) panelWall(g, t, a.t0, { seed: 7, alpha: .3 }); if (r === 2) { panelWall(g, t, a.t0 - 3, { seed: 2, alpha: .24 }); }
  const big = a.baba ? pr(t, a.babaT, 1.6) : 0, sw = swell(t), sh = a.shot || 'full', side = (a.side ?? 1);
  const sx = sh === 'wide' ? 960 : 960 - side * 420, sy = sh === 'wide' ? 330 : 420, hx = sh === 'wide' ? 960 : 960 + side * 380;
  oniko(g, sx, sy, (sh === 'wide' ? 240 : 280) + sw * 90, pr(d, 0, 2.6), CREAM, { rings: 5, spin: t * .04 });
  if (big > 0) { oniko(g, sx, sy, (sh === 'wide' ? 330 : 400) + sw * 40, big, GOLD, { rings: 4, spin: -t * .03 }); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(sx, sy, 0, sx, sy, 700); rg.addColorStop(0, rgba(GOLD2, .32 * big)); rg.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore(); }
  if (r >= 1) for (let i = 0; i < 6; i++) leaf(g, sx + Math.cos(i / 6 * Math.PI * 2 + t * .05) * 470, sy + Math.sin(i / 6 * Math.PI * 2 + t * .05) * 360, 80, i, pr(d, .5 + i * .2, 1.2) * .8, r === 2 ? GOLD : CREAM);
  if (sh === 'full') hero(g, hx, 1040, 640, t, { pose: 'sway', turn: -side * .2, glow: big * .5 });
  else if (sh === 'bust') hero(g, hx, 1280, 1050, t, { mode: 'bust', turn: -side * .25, look: -side * .6, glow: big * .5 });
  else if (sh === 'wide') hero(g, hx, 1010, 340, t, { pose: 'sway', turn: .08, glow: big * .5 });
  else if (sh === 'kneel') hero(g, hx, 1100, 640, t, { pose: POSE.pray, turn: -side * .25, expr: 'cool', look: -side, glow: big * .5 });
  g.restore(); };
V.shelter = (g, t, d, a) => { cloth(g, t); g.save(); cam(g, 1.0 + d * .008, 960, 620); house(g, 960, 960, 900, pr(d, 0, 2)); hero(g, 960, 1000, 520, t, { pose: POSE.firm, turn: .1 }); g.restore(); };
V.guide = (g, t, d, a) => { cloth(g, t, .7); hills(g, .5, 1); road(g, 1, PALE); star(g, 1400, 200, 80, pr(d, 0, 1.4), GOLD);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22 * pr(d, .4, 1.5); g.fillStyle = GOLD2; P(g); g.moveTo(1400, 200); g.lineTo(1100, 1080); g.lineTo(1500, 1080); g.fill(); g.restore();
  const p = ROAD(.15); hero(g, p.x, p.y, 470, t, { pose: 'walk', turn: .5, mouth: true }); };
V.storm = (g, t, d, a) => { cloth(g, t, .8); storm(g, t, a.t0, pr(d, 0, 2.4)); hero(g, 960, 1010, 600, t, { pose: POSE.firm, turn: .1, look: 0 }); };
V.fight = (g, t, d, a) => { cloth(g, t, .7); storm(g, t, a.t0, 1 - pr(d, .5, 2.4) * .6);
  oniko(g, 960, 800, 560, pr(d, 0, 1.6), GOLD, { rings: 3, spin: t * .1 }); hero(g, 960, 1010, 600, t, { pose: POSE.firm, turn: .1, glow: .5 * pr(d, .4, 1.6) }); };
V.unknown = (g, t, d, a) => { cloth(g, t, .9); // he sleeps; gold threads weave behind him unseen
  const R = rng(4); for (let i = 0; i < 14; i++) { const y = 120 + i * 60, k = pr(d, i * .2, 1.2); dye(g, k * .7, GOLD, g => { g.lineWidth = 2; P(g); g.moveTo(0, y); for (let x = 0; x <= W * k; x += 40) g.lineTo(x, y + Math.sin(x * .01 + i) * 18); g.stroke(); }, { glow: 8 }); }
  hero(g, 960, 1300, 1000, t, { mode: 'bust', turn: .15, blink: 1, expr: 'cool', mouth: false }); };
V.loom = (g, t, d, a) => { cloth(g, t); // threads cross into a finished panel: "working things for good"
  const k = pr(d, 0, 2.8); for (let i = 0; i < 18; i++) { const x = 560 + i * 45; dye(g, clamp(k * 2 - i * .05), PALE, g => { g.lineWidth = 3; P(g); g.moveTo(x, 120); g.lineTo(x, 120 + 760 * clamp(k * 1.6)); g.stroke(); }); }
  for (let j = 0; j < 14; j++) { const y = 150 + j * 52; dye(g, clamp(k * 2 - 1 - j * .04), GOLD, g => { g.lineWidth = 4; P(g); g.moveTo(560, y); g.lineTo(560 + 770 * clamp((k - .3) * 1.8), y); g.stroke(); }); }
  panel(g, 945, 500, 300, 3, pr(d, 2.2, 1.2), GOLD); hero(g, 1560, 1060, 600, t, { pose: POSE.open, turn: -.4, look: -1 }); };
V.bless = (g, t, d, a) => { cloth(g, t); g.save(); cam(g, 1.03 - d * .004);
  [[300, 320], [1620, 300], [380, 760], [1560, 770], [960, 170], [700, 520], [1220, 520]].forEach(([x, y], i) => flower(g, x, y, 90 + (i % 3) * 20, pr(d, i * .4, 1.4), i % 2 ? GOLD : CREAM));
  hero(g, 960, 1010, 600, t, { pose: POSE.open, turn: .1 }); g.restore(); };
V.love = (g, t, d, a) => { cloth(g, t); g.save(); cam(g, 1.0 + d * .01, 960, 520); heart(g, 960, 470, 700, pr(d, 0, 2.4)); hero(g, 960, 1040, 560, t, { pose: POSE.chest, turn: .1, glow: .4 * pr(d, 1, 2) }); g.restore(); };
V.door = (g, t, d, a) => { cloth(g, t); door(g, 960, 960, 520, 760, eio(pr(d, .8, 1.8)), pr(d, 0, 1)); hero(g, 960, 1060, 420, t, { pose: POSE.open, turn: 0, look: 0 }); };
V.prayer = (g, t, d, a) => { cloth(g, t, .5); for (let i = 0; i < 26; i++) { const R = rng(60 + i), x = 960 + (R() - .5) * 500, y0 = 760 - ((t * (40 + R() * 40) + R() * 600) % 700);
  dye(g, pr(d, R(), 1) * clamp((y0 - 60) / 300), i % 3 ? CREAM : GOLD, g => { circ(g, x, y0, 3 + R() * 4); g.fill(); }); }
  hero(g, 960, 1120, 680, t, { pose: POSE.pray, turn: .15, expr: 'cool', look: 0 }); };
V.miracle = (g, t, d, a) => { cloth(g, t, .7); for (let i = 0; i < 18; i++) { const R = rng(90 + i), x = 200 + R() * 1520, y = 120 + R() * 700; star(g, x, y, 14 + R() * 20, pr(d, i * .14, .9) * (.6 + .4 * Math.sin(t * 2 + i)), GOLD); }
  hero(g, 960, 1010, 560, t, { pose: POSE.stand, turn: .1, look: 0, mouth: true }); };
V.deserve = (g, t, d, a) => { cloth(g, t, .3); presence(g, 960, 1060, 1060, pr(d, 0, 2), t); hero(g, 960, 1300, 1000, t, { mode: 'bust', turn: .1, look: 0, expr: 'cool' }); };
V.grateful = (g, t, d, a) => { cloth(g, t); oniko(g, 600, 430, 330, pr(d, 0, 2), CREAM, { rings: 5, spin: t * .02 }); oniko(g, 600, 430, 160, pr(d, .6, 2), GOLD, { rings: 3, spin: -t * .03 });
  hero(g, 1300, 1040, 620, t, { pose: POSE.chest, turn: -.2, glow: .3 }); };
V.credits = (g, t, d, a) => { cloth(g, t); zigzag(g, 0, W, 90, 18, 1); zigzag(g, 0, W, 990, 18, 1); dotsLine(g, 1050, 640, 1650, 640, 24, 4, pr(d, .5, 2));
  hero(g, 560, 1010, 640, t, { pose: d > 3 ? POSE.wave : POSE.chest, turn: .15, mouth: false });
  words(g, 'Metheues', 1350, 430, 120, GOLD, t, a.t0 + .1, { face: 'Cormorant Garamond' }); words(g, 'Metheues Music', 1350, 560, 70, CREAM, t, a.t0 + 4.4, { face: 'Cormorant Garamond' }); };

// ---------------- shot list ----------------
const LINES = TM.lines, byS = s => LINES.filter(l => l.sec === s), SHOTS = [];
const at = (t0, v, a = {}) => SHOTS.push({ t0, v, a: { ...a, t0 } });
at(0, 'title');
const v1 = byS('verse1'); [['start'], ['road', { k0: .3 }], ['steps'], ['hand'], ['night', { look: 0 }], ['night', { fog: 1, pose: POSE.open, turn: .5, look: 1 }], ['beside'], ['shield']]
  .forEach(([v, a], i) => at(v1[i].t0 - (i ? .4 : 4), v, a || {}));
const chorus = (sec, round) => byS(sec).forEach((l, i) => at(l.t0 - .4, 'praise', { round, shot: ['full', 'full', 'bust', 'wide', 'kneel', 'full'][i], side: [1, -1, 1, 1, -1, 1][i], baba: i % 2 === 1, babaT: l.e - 1.6 }));
chorus('chorus1', 0);
const v2 = byS('verse2'); ['shelter', 'guide', 'storm', 'fight', 'unknown', 'loom', 'bless', 'love'].forEach((v, i) => at(v2[i].t0 - (i ? .4 : 2.8), v));
chorus('chorus2', 1);
const brr = byS('bridge'); ['door', 'prayer', 'miracle', 'deserve'].forEach((v, i) => at(brr[i].t0 - .4, v));
chorus('chorus3', 2);
at(byS('outro')[0].t0 - 1.5, 'grateful'); at(byS('outro')[1].t0 - .6, 'credits');
SHOTS.sort((a, b) => a.t0 - b.t0); SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); g.fillStyle = IND3; g.fillRect(0, 0, W, H); V[sh.v](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyric strip (with an English line under the Yoruba chorus) ----------------
function lyric(g, t) {
  const l = LINES.find(l => t >= l.t0 - .1 && t < l.t1); if (!l || l.sec === 'intro' || (l.sec === 'outro' && l.i >= 1)) return;
  const a = Math.min(pr(t, l.t0 - .1, .3), 1 - pr(t, l.t1 - .3, .3)); if (a <= 0) return; const yo = l.sec.startsWith('chorus');
  g.save(); g.globalAlpha = a; g.font = '700 50px "Cormorant Garamond"'; const tw = g.measureText(l.text).width;
  const bh = yo ? 104 : 72, by = 1040 - bh; g.fillStyle = 'rgba(7,13,38,.72)'; g.beginPath(); g.roundRect(W / 2 - tw / 2 - 40, by, tw + 80, bh, 12); g.fill();
  g.strokeStyle = rgba(PALE, .5); g.lineWidth = 2; g.setLineDash([3, 7]); g.beginPath(); g.roundRect(W / 2 - tw / 2 - 32, by + 8, tw + 64, bh - 16, 8); g.stroke(); g.setLineDash([]);
  g.fillStyle = CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, W / 2, by + 36);
  if (yo) { g.font = '700 30px Caveat'; g.fillStyle = GOLD2; g.fillText(l.text.endsWith('Baba') ? 'In every way, You have done it, O Father' : 'In every way, You have done it', W / 2, by + 78); }
  g.restore();
}

function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.filter = 'none';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], fade = .9, k = (t - sh.t0) / fade;
  if (i > 0 && k < 1) { pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); drawShot(g, sh, t); g.globalAlpha = 1 - eio(k); g.drawImage(PREV, 0, 0); g.globalAlpha = 1; }
  else drawShot(g, sh, t);
  lyric(g, t);
  const vg = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(4,8,26,0)'); vg.addColorStop(1, 'rgba(4,8,26,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const f = Math.min(pr(t, 0, 2), 1 - pr(t, DUR - 3, 2.8)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.SHOTS = SHOTS;
Promise.all(['700 60px Caveat', '900 40px Nunito', '700 60px "Cormorant Garamond"'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
