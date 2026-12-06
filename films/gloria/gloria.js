// GLORIA (Remix) · Metheues — stained-glass Christmas music video, drawn in code · 1920×1080 · window.render(t) is deterministic
'use strict';
(() => {
const W = 1920, H = 1080;
const cv = document.getElementById('c'), c = cv.getContext('2d');
const mk = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, d) => clamp((t - a) / d), eout = k => 1 - Math.pow(1 - k, 3), eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const rng = C80.rng, q8 = t => Math.floor(t * 8) / 8;
const LEAD = '#17120E', GRIS = 'rgba(52,30,16,0.85)';
const COL = { cobalt: '#1F4FA8', cobalt2: '#2C64C4', ruby: '#B3162A', gold: '#E3A82B', gold2: '#F4CF5A', green: '#2E8B4E', green2: '#58A85E', murrey: '#7A2E62', white: '#E8EEDC', white2: '#D6E2CC',
  purple: '#5B3A8E', sky: '#3E6FC0', night: '#1A2C6E', skin: '#9A5E3C', skin2: '#7A4428', skin3: '#B07A52', brown: '#7A4A26', blue: '#2D5DB8', sheep: '#EDEDE0', orange: '#D96A1E' };
let TM, PLAN, BEATS;

// ---------------- beats ----------------
function beatAt(t) { let lo = 0, hi = BEATS.length - 1; if (t < BEATS[0]) return { i: -1, f: 0, t0: 0 }; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (BEATS[m] <= t) lo = m; else hi = m - 1; } const t0 = BEATS[lo], t1 = BEATS[lo + 1] ?? t0 + 0.518; return { i: lo, f: (t - t0) / (t1 - t0), t0 }; }
const pulse = (t, k = 6) => { const b = beatAt(t); return b.i < 0 ? 0 : Math.exp(-b.f * k); };

// ---------------- textures: glass streaks, stone ----------------
let STREAK, STONE, BUBBLE;
function textures() {
  STREAK = mk(256, 256); let g = STREAK.getContext('2d'); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 256); const R = rng(3);
  for (let i = 0; i < 160; i++) { const y = R() * 256, a = 0.04 + R() * 0.1; g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = 1 + R() * 5; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (R() - .5) * 20, 170, y + (R() - .5) * 20, 256, y + (R() - .5) * 10); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.4})`; g.beginPath(); g.arc(R() * 256, R() * 256, 0.6 + R() * 1.6, 0, 7); g.fill(); }
  STONE = mk(W, H); g = STONE.getContext('2d'); g.fillStyle = '#4A4038'; g.fillRect(0, 0, W, H);
  let y = 0; while (y < H) { const bh = 70 + R() * 30; let x = -R() * 120; while (x < W) { const bw = 140 + R() * 120, v = 60 + R() * 30;
      g.fillStyle = `rgb(${v + 14},${v + 6},${v - 4})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,240,220'},${0.04 + R() * 0.05})`; g.fillRect(x + R() * bw, y + R() * bh, 2 + R() * 6, 2 + R() * 4); }
      x += bw; } y += bh; }
}
function streaks(g, w, h, seed) { const R = rng(seed); const p = g.createPattern(STREAK, 'repeat'); p.setTransform(new DOMMatrix().rotate(R() * 180).scale(0.8 + R())); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore(); }

// ---------------- glass pieces ----------------
// piece: fill a path in glass colour with hue drift, streaks and aged edges, then lead around it
function piece(g, path, col, seed, lw = 7) {
  const R = rng(seed); g.save(); g.beginPath(); path(); g.fillStyle = col; g.fill();
  g.clip(); g.globalAlpha = 0.18 + R() * 0.12; g.fillStyle = R() < .5 ? '#000' : '#FFF'; g.fillRect(-4000, -4000, 8000, 8000); g.globalAlpha = 1;
  const p = g.createPattern(STREAK, 'repeat'); p.setTransform(new DOMMatrix().rotate(R() * 180).scale(0.7 + R() * 0.8)); g.globalCompositeOperation = 'multiply'; g.fillStyle = p; g.fillRect(-4000, -4000, 8000, 8000);
  g.globalCompositeOperation = 'source-over'; g.beginPath(); path(); g.lineWidth = lw * 2.2; g.strokeStyle = 'rgba(40,20,10,0.28)'; g.stroke(); // aged edge by the lead
  g.restore(); g.beginPath(); path(); g.lineWidth = lw; g.strokeStyle = LEAD; g.lineJoin = 'round'; g.stroke(); }
const poly = (g, pts) => () => { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(p[0], p[1]); } g.closePath(); };
const circ = (g, x, y, r) => () => { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); };
const ell = (g, x, y, rx, ry, rot = 0) => () => { g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
function gris(g, f, w = 3) { g.save(); g.strokeStyle = GRIS; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); f(); g.stroke(); g.restore(); }
function quarries(g, w, h, col, seed, motif = 'star') { // lozenge background with a painted motif in each
  const R = rng(seed), s = 70;
  for (let y = -s; y < h + s; y += s / 2) for (let x = -s; x < w + s; x += s) { const ox = (Math.round(y / (s / 2)) % 2) * s / 2, cx = x + ox, cy = y;
    const pts = [[cx, cy - s / 2], [cx + s / 2, cy], [cx, cy + s / 2], [cx - s / 2, cy]];
    const shade = 0.85 + R() * 0.3, cc = shadeHex(col, shade); piece(g, poly(g, pts), cc, seed * 1000 + Math.floor(x * 7 + y), 4);
    if (motif === 'star' && R() < 0.5) gris(g, () => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; g.moveTo(cx - Math.cos(a) * 8, cy - Math.sin(a) * 8); g.lineTo(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8); } }, 2); } }
function shadeHex(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [f(n >> 16), f(n >> 8 & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); }

// ---------------- figures in glass ----------------
function face(g, x, y, r, skin, open = 0, look = 0, eyesClosed = false) {
  piece(g, circ(g, x, y, r), skin, Math.floor(x * 3 + y), 5);
  gris(g, () => { // almond eyes, heavy lid, brow into the nose, mouth
    for (const s of [-1, 1]) { const ex = x + s * r * 0.36 + look * r * 0.1, ey = y - r * 0.08; if (eyesClosed) { g.moveTo(ex - r * 0.18, ey); g.quadraticCurveTo(ex, ey + r * 0.1, ex + r * 0.18, ey); } else { g.moveTo(ex - r * 0.2, ey); g.quadraticCurveTo(ex, ey - r * 0.14, ex + r * 0.2, ey); g.moveTo(ex + r * 0.04, ey + r * 0.02); g.arc(ex, ey + r * 0.02, r * 0.05, 0, 7); }
      g.moveTo(x + s * r * 0.1, y - r * 0.24); g.quadraticCurveTo(x + s * r * 0.36, y - r * 0.36, x + s * r * 0.58, y - r * 0.22); }
    g.moveTo(x - r * 0.1, y - r * 0.2); g.lineTo(x - r * 0.05, y + r * 0.22); g.lineTo(x + r * 0.08, y + r * 0.24);
    if (open > 0) { g.moveTo(x + r * 0.14, y + r * 0.46); g.ellipse(x, y + r * 0.46, r * 0.14, r * 0.08 + open * r * 0.1, 0, 0, 7); } else { g.moveTo(x - r * 0.16, y + r * 0.46); g.quadraticCurveTo(x, y + r * 0.54, x + r * 0.16, y + r * 0.46); } }, Math.max(2, r * 0.06));
}
function angel(g, x, y, s, t, o = {}) { // robed angel with wings, singing; arms raised on the beat
  const b = beatAt(q8(t)), up = o.arms ?? (0.5 + 0.5 * Math.sin((b.i + b.f) * Math.PI / 2)), sing = o.sing ? (Math.floor(t * 8) % 3) / 2 : 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const sd of [-1, 1]) { const wing = (i) => poly(g, [[sd * 30, -60 + i * 40], [sd * (150 - i * 20), -170 + i * 60], [sd * (190 - i * 30), -40 + i * 50], [sd * 40, -10 + i * 40]]); for (let i = 0; i < 3; i++) piece(g, wing(i), [COL.gold2, COL.white, COL.white2][i], 20 + i * 3 + sd, 6); }
  piece(g, poly(g, [[-40, -40], [40, -40], [90, 240], [-90, 240]]), o.robe || COL.white, 31, 7);
  piece(g, poly(g, [[-40, -40], [40, -40], [30, 60], [-30, 60]]), COL.gold, 32, 6);
  gris(g, () => { for (let i = -2; i <= 2; i++) { g.moveTo(i * 12, 80); g.lineTo(i * 30, 230); } }, 3);
  for (const sd of [-1, 1]) { const ax = sd * 60, ay = lerp(20, -120, up); piece(g, poly(g, [[sd * 30, -30], [sd * 52, -38], [ax + sd * 16, ay], [ax - sd * 10, ay + 6]]), o.robe || COL.white, 33 + sd, 6); piece(g, circ(g, ax + sd * 4, ay - 10, 14), o.skin || COL.skin, 35 + sd, 4); }
  if (o.nimbus !== false) piece(g, circ(g, 0, -92, 56), COL.gold2, 36, 6);
  face(g, 0, -88, 40, o.skin || COL.skin, sing, 0);
  piece(g, poly(g, [[-42, -100], [-34, -132], [0, -138], [34, -132], [42, -100], [26, -118], [-26, -118]]), o.hair || '#3A2416', 37, 5);
  g.restore(); }
function shepherd(g, x, y, s, t, o = {}) { g.save(); g.translate(x, y); g.scale(s, s);
  const kneel = o.kneel || 0;
  piece(g, poly(g, [[-50, -40], [50, -40], [80, 220 - kneel * 90], [-80, 220 - kneel * 90]]), o.robe || COL.brown, 41, 7);
  piece(g, poly(g, [[-56, -40], [56, -40], [44, 30], [-44, 30]]), o.sash || COL.green, 42, 6);
  piece(g, poly(g, [[-46, -110], [46, -110], [58, -60], [-58, -60]]), o.hood || COL.ruby, 43, 6);
  face(g, 0, -78, 36, o.skin || COL.skin2, 0, o.look || -0.4, o.closed);
  g.strokeStyle = LEAD; g.lineWidth = 14; g.beginPath(); g.moveTo(92, 220 - kneel * 90); g.lineTo(92, -120); g.arc(70, -120, 22, 0, Math.PI, true); g.stroke(); g.strokeStyle = '#8A5A2A'; g.lineWidth = 7; g.stroke();
  g.restore(); }
function sheep(g, x, y, s, seed) { g.save(); g.translate(x, y); g.scale(s, s); piece(g, ell(g, 0, 0, 70, 44), COL.sheep, seed, 6); piece(g, ell(g, 66, -18, 22, 18), '#3A3028', seed + 1, 5); g.restore(); }
function star(g, x, y, r, t, seed = 51) { const tw = 0.06 * Math.sin(t * 3);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + tw, len = i % 2 ? r * 1.0 : r * 1.9; piece(g, poly(g, [[x, y], [x + Math.cos(a - 0.22) * r * 0.5, y + Math.sin(a - 0.22) * r * 0.5], [x + Math.cos(a) * len, y + Math.sin(a) * len], [x + Math.cos(a + 0.22) * r * 0.5, y + Math.sin(a + 0.22) * r * 0.5]]), i % 2 ? COL.gold : COL.gold2, seed + i, 5); }
  piece(g, circ(g, x, y, r * 0.4), '#FFF6D0', seed + 9, 5); }
function hills(g, w, h, y0, cols, seed) { const R = rng(seed); cols.forEach((col, i) => { const yy = y0 + i * (h - y0) / cols.length, pts = [[-20, h + 20]]; for (let x = -20; x <= w + 40; x += 80) pts.push([x, yy + Math.sin(x * 0.006 + i * 2 + seed) * 40 + (R() - .5) * 20]); pts.push([w + 40, h + 20]); piece(g, poly(g, pts), col, seed + i * 5, 7); }); }
function scroll(g, x, y, w, text, k) { // white-glass banderole with grisaille lettering
  const h = 70; piece(g, poly(g, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2 + 30, y], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2 - 30, y]]), COL.white, 61, 6);
  g.save(); g.font = `600 ${Math.min(44, w / text.length * 1.6)}px Cinzel`; g.fillStyle = GRIS; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = clamp(k * 2); g.fillText(text, x, y + 2); g.restore(); }

// ---------------- the singer in glass: the cel character with heavy leads ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d');
function singerGlass(g, x, y, s, t, mode = 'bust') {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 3.2;
  const singing = TM.lines.some(l => t >= l.t0 && t <= l.t1 + 0.1 && l.sec !== 'intro' && l.sec !== 'outro'), mouth = singing ? [1, 2, 1, 3][Math.floor(t * 8) % 4] : 0;
  if (mode === 'bust') C80.bust(chg, { set: 'day', turn: 0.15, expr: 'cool', mouth, blink: (q8(t) % 3.3) > 3.15 ? 1 : 0, bottom: 980 });
  else { const b = beatAt(q8(t)), P = [{ lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, { lsh: -1.2, lel: -1.2, rsh: 2.4, rel: 0.6 }, { lsh: -2.4, lel: -0.6, rsh: 1.2, rel: 1.2 }, { lsh: -0.6, lel: -1.4, rsh: 0.6, rel: 1.4 }][Math.max(0, b.i) % 4];
    C80.body(chg, { ...P, lhip: -0.18, lkn: 0.2 * (b.i % 2), rhip: 0.18, rkn: -0.2 * ((b.i + 1) % 2), bob: (b.i % 2) * 14 }, { set: 'day', turn: 0.15, expr: singing ? 'grin' : 'smile', mouth }); }
  API_LW.v = 1; chg.restore();
  chg.save(); chg.globalCompositeOperation = 'source-atop'; chg.globalAlpha = 0.1; const p = chg.createPattern(STREAK, 'repeat'); p.setTransform(new DOMMatrix().rotate(70)); chg.fillStyle = p; chg.fillRect(0, 0, 1400, 1800); chg.restore();
  g.save(); g.translate(x, y); g.scale(s, s); g.translate(-700, -620);
  for (const [dx, dy] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) { g.save(); g.filter = 'brightness(0)'; g.drawImage(CH, dx, dy); g.restore(); } // outer lead
  g.drawImage(CH, 0, 0); g.restore(); }

// ---------------- panes: each draws into a pane canvas, then is lit into the window ----------------
const PW = 760, PH = 1300, PANE = mk(PW, PH), pg = PANE.getContext('2d');
const PANES = {
  angels(g, t) { quarries(g, PW, PH, COL.night, 11); star(g, PW * 0.5, 160, 60, t, 52); angel(g, PW * 0.3, 640, 1.05, t, { sing: true, skin: COL.skin }); angel(g, PW * 0.72, 700, 0.95, t + 0.26, { sing: true, skin: COL.skin3, robe: COL.white2 }); scroll(g, PW / 2, 1150, 600, 'GLORIA', 1); },
  plains(g, t) { quarries(g, PW, PH, COL.cobalt, 13); hills(g, PW, PH, 760, [COL.green2, COL.green, '#24693C'], 14); shepherd(g, PW * 0.36, 720, 1.1, t, { look: -0.6 }); sheep(g, PW * 0.68, 1040, 0.9, 15); sheep(g, PW * 0.3, 1150, 0.8, 17); angel(g, PW * 0.66, 380, 0.6, t, { sing: true }); },
  mountains(g, t) { quarries(g, PW, PH, COL.night, 19); const b = beatAt(t); for (let i = 0; i < 4; i++) { const on = (Math.max(0, b.i) % 4) === i; piece(g, () => { g.arc(PW / 2, 300, 140 + i * 70, Math.PI * 1.1, Math.PI * 1.9); g.arc(PW / 2, 300, 120 + i * 70, Math.PI * 1.9, Math.PI * 1.1, true); g.closePath(); }, on ? COL.gold2 : COL.sky, 20 + i, 5); }
    piece(g, poly(g, [[-20, PH], [PW * 0.3, 560], [PW * 0.6, PH]]), COL.purple, 23, 7); piece(g, poly(g, [[PW * 0.3, PH], [PW * 0.72, 480], [PW + 20, PH]]), COL.murrey, 24, 7); piece(g, poly(g, [[PW * 0.62, 600], [PW * 0.72, 480], [PW * 0.8, 590]]), COL.white, 25, 6); hills(g, PW, PH, 1100, [COL.green], 26); },
  singer(g, t) { quarries(g, PW, PH, COL.ruby, 27, 'star'); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105); piece(g, poly(g, [[PW / 2, 1300], [PW / 2 + Math.cos(a - 0.05) * 1400, 1300 + Math.sin(a - 0.05) * 1400], [PW / 2 + Math.cos(a + 0.05) * 1400, 1300 + Math.sin(a + 0.05) * 1400]]), i % 2 ? COL.gold : COL.gold2, 28 + i, 5); } star(g, PW * 0.82, 150, 46, t, 70); singerGlass(g, PW / 2, 600, 0.6, t, 'bust'); scroll(g, PW / 2, 1180, 640, 'GLORIA IN EXCELSIS DEO', 1); },
  dancer(g, t) { quarries(g, PW, PH, COL.cobalt, 29); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; piece(g, poly(g, [[PW / 2, 620], [PW / 2 + Math.cos(a - 0.12) * 700, 620 + Math.sin(a - 0.12) * 700], [PW / 2 + Math.cos(a + 0.12) * 700, 620 + Math.sin(a + 0.12) * 700]]), i % 2 ? COL.gold : COL.gold2, 30 + i, 5); }
    singerGlass(g, PW / 2, 300, 0.62, t, 'body'); },
  star(g, t) { quarries(g, PW, PH, COL.night, 33); star(g, PW / 2, 520, 150, t, 34); for (let i = 0; i < 6; i++) piece(g, poly(g, [[PW / 2 - 10, 700], [PW / 2 + 10, 700], [PW / 2 + 30 + i * 40 - 100, PH], [PW / 2 - 30 + i * 40 - 100, PH]]), COL.gold2, 40 + i, 4); },
  bethlehem(g, t) { quarries(g, PW, PH, COL.purple, 35); star(g, PW * 0.62, 240, 70, t, 36); const R = rng(37);
    for (let i = 0; i < 7; i++) { const x = 40 + i * 100, w = 90 + R() * 30, top = 760 + R() * 200; piece(g, poly(g, [[x, PH], [x, top], [x + w, top], [x + w, PH]]), R() < .5 ? COL.white2 : '#D7B47A', 38 + i, 6); if (R() < 0.5) piece(g, () => { g.arc(x + w / 2, top, w / 2, Math.PI, 0); g.closePath(); }, COL.white, 50 + i, 5); piece(g, poly(g, [[x + w * .35, top + 60], [x + w * .65, top + 60], [x + w * .65, top + 110], [x + w * .35, top + 110]]), COL.gold2, 60 + i, 4); } },
  manger(g, t) { quarries(g, PW, PH, COL.night, 39); star(g, PW / 2, 160, 60, t, 40); piece(g, poly(g, [[-20, 520], [PW / 2, 300], [PW + 20, 520], [PW + 20, 560], [-20, 560]]), COL.brown, 41, 7);
    piece(g, poly(g, [[60, 560], [120, 560], [120, PH], [60, PH]]), '#5A3618', 42, 6); piece(g, poly(g, [[PW - 120, 560], [PW - 60, 560], [PW - 60, PH], [PW - 120, PH]]), '#5A3618', 43, 6);
    // Mary (blue), Joseph (brown, staff), the child in the manger
    g.save(); g.translate(PW * 0.26, 820); piece(g, poly(g, [[-70, -120], [70, -120], [100, 320], [-100, 320]]), COL.blue, 44, 7); piece(g, poly(g, [[-62, -200], [62, -200], [80, -110], [-80, -110]]), '#8FB2E0', 45, 6); face(g, 0, -150, 40, COL.skin, 0, 0.6, true); g.restore();
    g.save(); g.translate(PW * 0.76, 800); piece(g, poly(g, [[-70, -120], [70, -120], [100, 340], [-100, 340]]), COL.brown, 46, 7); piece(g, poly(g, [[-60, -130], [60, -130], [50, -60], [-50, -60]]), COL.green, 47, 6); face(g, 0, -170, 42, COL.skin2, 0, -0.6, false);
      gris(g, () => { g.moveTo(-36, -140); g.quadraticCurveTo(0, -110, 36, -140); }, 6); g.strokeStyle = LEAD; g.lineWidth = 12; g.beginPath(); g.moveTo(-110, 340); g.lineTo(-110, -200); g.stroke(); g.strokeStyle = '#8A5A2A'; g.lineWidth = 6; g.stroke(); g.restore();
    piece(g, poly(g, [[PW * 0.36, 1080], [PW * 0.64, 1080], [PW * 0.6, 1200], [PW * 0.4, 1200]]), '#8A5A2A', 48, 7); piece(g, poly(g, [[PW * 0.34, 1060], [PW * 0.66, 1060], [PW * 0.64, 1090], [PW * 0.36, 1090]]), COL.gold2, 49, 5);
    piece(g, ell(g, PW / 2, 1040, 70, 32), COL.white, 50, 6); face(g, PW / 2 - 34, 1030, 22, COL.skin3, 0, 0, true); piece(g, circ(g, PW / 2 - 34, 1030, 36), 'rgba(0,0,0,0)', 51, 0); },
  adore(g, t) { quarries(g, PW, PH, COL.night, 53); star(g, PW / 2, 180, 60, t, 54); piece(g, ell(g, PW / 2, 900, 90, 40), COL.white, 55, 6); piece(g, poly(g, [[PW / 2 - 100, 930], [PW / 2 + 100, 930], [PW / 2 + 80, 1030], [PW / 2 - 80, 1030]]), '#8A5A2A', 56, 7);
    shepherd(g, PW * 0.2, 860, 0.9, t, { kneel: 1, look: 0.7, closed: true }); shepherd(g, PW * 0.8, 860, 0.9, t, { kneel: 1, look: -0.7, robe: COL.murrey, hood: COL.gold, closed: true }); hills(g, PW, PH, 1150, [COL.green], 57); },
  choir(g, t) { quarries(g, PW, PH, COL.cobalt, 59); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) angel(g, 150 + i * 230, 300 + r * 330, 0.55, t + (i + r) * 0.13, { sing: true, skin: [COL.skin, COL.skin2, COL.skin3][(i + r) % 3], robe: r % 2 ? COL.white2 : COL.white }); },
  hearts(g, t) { quarries(g, PW, PH, COL.murrey, 61); const b = beatAt(t); for (let i = 0; i < 5; i++) { const x = 120 + i * 130, y = 420 + Math.sin(i + t) * 30 - (pulse(t) * 20), s = 46 + (i % 2) * 12;
      piece(g, () => { g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.4, y - s * 1.1, x, y - s * 0.3); g.bezierCurveTo(x + s * 0.4, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); }, COL.ruby, 62 + i, 6); }
    singerGlass(g, PW / 2, 700, 0.42, t, 'body'); },
  title(g, t) { quarries(g, PW, PH, COL.cobalt, 63); star(g, PW / 2, 420, 120, t, 64); scroll(g, PW / 2, 820, 640, 'GLORIA', 1); scroll(g, PW / 2, 940, 640, 'IN EXCELSIS DEO', 1); },
};
function paintPane(name, t) { pg.setTransform(1, 0, 0, 1, 0, 0); pg.fillStyle = '#0B0A12'; pg.fillRect(0, 0, PW, PH); PANES[name](pg, t); return PANE; }

// ---------------- the window in the hall ----------------
function lancet(x, y, w, h) { const r = w * 0.62; return () => { c.moveTo(x, y + h); c.lineTo(x, y + r * 0.8); c.quadraticCurveTo(x, y, x + w / 2, y - r * 0.2); c.quadraticCurveTo(x + w, y, x + w, y + r * 0.8); c.lineTo(x + w, y + h); c.closePath(); }; }
function glassInto(path, src, bx, by, bw, bh, light, seed) { // the glass glows by its backlight; unlit it is dark and milky
  c.save(); c.beginPath(); path(); c.clip();
  c.filter = `brightness(${lerp(0.28, 1.25, light)}) saturate(${lerp(0.5, 1.15, light)})`; c.drawImage(src, bx, by, bw, bh); c.filter = 'none';
  if (light < 0.5) { c.fillStyle = `rgba(150,160,175,${0.18 * (1 - light * 2)})`; c.fillRect(bx, by, bw, bh); }
  c.restore();
  if (light > 0.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.38 * light; c.filter = 'blur(14px)'; c.beginPath(); path(); c.clip(); c.drawImage(src, bx, by, bw, bh); c.restore(); } // irradiation glow
  c.save(); c.beginPath(); path(); c.lineWidth = 22; c.strokeStyle = '#2A231E'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#8C7E6E'; c.stroke(); c.restore(); // stone frame
}
function bars(x, y, w, h) { c.save(); c.strokeStyle = '#1A1612'; c.lineWidth = 9; for (let yy = y + h * 0.3; yy < y + h; yy += h * 0.24) { c.beginPath(); c.moveTo(x - 6, yy); c.lineTo(x + w + 6, yy); c.stroke(); } c.restore(); }
function shafts(cx, top, light, col = '255,236,200') { if (light <= 0.05) return; c.save(); c.globalCompositeOperation = 'lighter'; const R = rng(5);
  for (let i = 0; i < 6; i++) { const x0 = cx + (i - 2.5) * 140, dx = 380 + i * 30; const g = c.createLinearGradient(x0, top, x0 + dx, H); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.4, `rgba(${col},${0.1 * light})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g;
    c.beginPath(); c.moveTo(x0 - 60, top); c.lineTo(x0 + 60, top); c.lineTo(x0 + dx + 160, H); c.lineTo(x0 + dx - 120, H); c.fill(); }
  for (let i = 0; i < 70; i++) { const x = cx - 300 + R() * 900, y = top + R() * (H - top), tw = 0.4 + 0.6 * Math.sin(i + Date.now * 0); c.fillStyle = `rgba(255,240,210,${0.35 * light * tw})`; c.fillRect(x, y, 2, 2); }
  c.restore(); }
function incise(s, x, y, size, k, gilt = true) { // incised Roman capitals in the stone, revealed by a band of light
  if (k <= 0) return; c.save(); c.font = `600 ${size}px Cinzel`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (size * 0.12) + 'px';
  const w = c.measureText(s).width; c.beginPath(); c.rect(x - w / 2 - 40, y - size, (w + 80) * eout(clamp(k / 1.2)), size * 2); c.clip();
  c.fillStyle = 'rgba(255,240,220,0.35)'; c.fillText(s, x, y + 3); c.fillStyle = '#1A140F'; c.fillText(s, x, y);
  if (gilt) { const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#F6D98A'); g.addColorStop(0.5, '#C9922E'); g.addColorStop(1, '#8A5A14'); c.globalAlpha = 0.9; c.fillStyle = g; c.fillText(s, x, y - 1); }
  const bx = x - w / 2 + ((k * 0.6) % 1.6) * (w + 200) - 100; const gg = c.createLinearGradient(bx - 80, 0, bx + 80, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,248,220,0.55)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.fillStyle = gg; c.fillRect(x - w, y - size, w * 2, size * 2);
  c.restore(); }
// whole window: three lancets, names of the panes and their light levels
function windowView(t, names, lights, opt = {}) {
  const z = opt.zoom || 1, ox = opt.ox || 0, oy = opt.oy || 0;
  c.drawImage(STONE, 0, 0); c.save(); c.translate(W / 2 + ox, H / 2 + oy); c.scale(z, z); c.translate(-W / 2, -H / 2);
  c.drawImage(STONE, -W, 0); c.drawImage(STONE, W, 0); c.drawImage(STONE, 0, -H); c.drawImage(STONE, 0, H); c.drawImage(STONE, 0, 0); const amb = Math.max(...lights);
  const L = [[400, 230, 300, 640], [770, 130, 380, 820], [1220, 230, 300, 640]];
  L.forEach(([x, y, w, h], i) => { const src = paintPane(names[i], t + i * 0.37); glassInto(lancet(x, y, w, h), src, x, y - 60, w, h + 60, lights[i], i); bars(x, y, w, h); });
  // a small rose window above
  c.save(); c.beginPath(); c.arc(W / 2, 70, 0, 0, 7); c.restore();
  // stone sill and floor catching the coloured light
  c.fillStyle = '#3A322B'; c.fillRect(300, 950, 1320, 26); c.fillStyle = '#5A4E44'; c.fillRect(300, 950, 1320, 6);
  c.restore();
  shafts(W / 2, 320, amb * (opt.shafts ?? 1));
  // floor projection: a soft coloured copy of the window spilling onto the floor
  if (amb > 0.3) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.18 * amb; c.filter = 'blur(30px) saturate(0.8)'; c.setTransform(1, 0, 0.35, -0.25, 0, H + 200); c.drawImage(cv, 0, 0); c.restore(); }
}
// a close view of one pane filling the frame
function paneView(t, name, light, opt = {}) {
  c.drawImage(STONE, 0, 0); const z = opt.zoom || 1, w = 760 * 0.83 * z, h = 1300 * 0.83 * z, x = W / 2 - w / 2 + (opt.ox || 0), y = H / 2 - h / 2 + (opt.oy || 40);
  const src = paintPane(name, t); glassInto(lancet(x, y + 60 * z, w, h - 60 * z), src, x, y, w, h, light, 9); bars(x, y + 60 * z, w, h - 60 * z);
  shafts(W / 2 + (opt.ox || 0), 200, light * 0.8);
}
// side by side: two panes in close-up (rack between lit and dark)
function twoPanes(t, a, b, la, lb) { c.drawImage(STONE, 0, 0); const w = 520, h = 890;
  [[a, la, W / 2 - w - 60], [b, lb, W / 2 + 60]].forEach(([n, l, x], i) => { const src = paintPane(n, t + i * 0.3); glassInto(lancet(x, 120, w, h), src, x, 70, w, h + 50, l, i); bars(x, 120, w, h); }); shafts(W / 2, 260, Math.max(la, lb)); }

// ---------------- the film ----------------
function lineIdx(arr, t) { return Math.max(0, arr.filter(x => t >= x - 0.12).length - 1); }
function flashLight(t, base = 0.85) { return clamp(base + 0.25 * pulse(t, 5), 0, 1.15); }
function breakShow(t, t0, t1, seq) { const bar = 4 * 60 / TM.bpm, i = Math.floor((t - t0) / bar), k = t - t0 - i * bar, b = beatAt(t);
  const mode = seq[i % seq.length];
  if (mode === 'chase') { const L = [0, 1, 2].map(j => (Math.max(0, b.i) % 3) === j ? 1.1 : 0.45); return windowView(t, ['dancer', 'singer', 'dancer'], L, { zoom: 1.02 }); }
  if (mode === 'dance') return paneView(t, 'dancer', flashLight(t), { zoom: 1.0 + 0.02 * k });
  if (mode === 'choir') return paneView(t, 'choir', flashLight(t), {});
  if (mode === 'title') return paneView(t, 'title', flashLight(t), {});
  return windowView(t, ['angels', 'dancer', 'choir'], [flashLight(t, 0.9), flashLight(t, 1), flashLight(t, 0.9)], { zoom: 1 + 0.04 * Math.sin(t * 0.5) });
}
function crack(t, at, from, to) { // the centre pane cracks on the beat and re-leads into the next scene
  const k = (t - at) / 1.6; if (k < 0) return false; if (k > 1) return false;
  const src = paintPane(from, t).getContext('2d').canvas; const old = mk(PW, PH); old.getContext('2d').drawImage(src, 0, 0); const nw = paintPane(to, t);
  c.drawImage(STONE, 0, 0); const w = 760 * 0.83, h = 1300 * 0.83, x = W / 2 - w / 2, y = H / 2 - h / 2 + 40, R = rng(77);
  c.save(); c.beginPath(); lancet(x, y + 60, w, h - 60)(); c.clip(); c.fillStyle = '#0B0A12'; c.fillRect(x, y, w, h);
  for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 5; gx++) { const sx = gx * PW / 5, sy = gy * PH / 8, dir = R() * 6.28, dist = (R() + 0.5) * 900;
    const outk = eout(clamp(k * 2)), ink = eout(clamp(k * 2 - 1)), useNew = k > 0.5, off = useNew ? (1 - ink) * dist : outk * dist;
    c.save(); c.translate(Math.cos(dir) * off * 0.83, Math.sin(dir) * off * 0.83); c.beginPath(); c.rect(x + sx * 0.83 + 2, y + sy * 0.83 + 2, PW / 5 * 0.83 - 4, PH / 8 * 0.83 - 4); c.clip();
    c.filter = `brightness(${1.1 - Math.abs(k - 0.5)})`; c.drawImage(useNew ? nw : old, x, y, w, h); c.restore(); c.strokeStyle = LEAD; c.lineWidth = 6; c.strokeRect(x + sx * 0.83 + Math.cos(dir) * off * 0.83, y + sy * 0.83 + Math.sin(dir) * off * 0.83, PW / 5 * 0.83, PH / 8 * 0.83); }
  c.restore(); if (k < 0.08) { c.fillStyle = `rgba(255,250,235,${0.7 * (1 - k / 0.08)})`; c.fillRect(0, 0, W, H); } return true; }
function shot(t) { const P = PLAN;
  if (t < P.intro[1]) { const L = pr(t, 12, 9); windowView(t, ['angels', 'title', 'plains'], [L * 0.6, L, L * 0.6], { zoom: lerp(1.18, 1.0, eio(pr(t, 0, 20))), oy: lerp(120, 0, eio(pr(t, 0, 20))) }); incise('METHEUES', W / 2, H - 140, 64, t - P.name0 + 0.3); return; }
  if (t < P.r1[0] - 0.12) { const v = P.v1, i = lineIdx(v, t); const L = [[1, 0.25, 0.25], [1, 1, 0.3], [1, 1, 1], [1.1, 1.1, 1.1]][i].map(x => x * (0.9 + 0.15 * pulse(t, 5)));
    if (i === 0) return paneView(t, 'angels', 1.0, { zoom: lerp(1.0, 1.06, pr(t, v[0], 4)) }); if (i === 1) return twoPanes(t, 'angels', 'plains', 0.7, 1.05);
    if (i === 2) return paneView(t, 'mountains', 1.05, {}); return windowView(t, ['plains', 'angels', 'mountains'], L, { zoom: lerp(1.08, 1, eio(pr(t, v[3], 3))) }); }
  const refrain = (arr, names) => { const i = lineIdx(arr, t), m = i % 4;
    if (m === 0) return paneView(t, 'singer', flashLight(t), { zoom: lerp(0.98, 1.06, pr(t, arr[i], 4)) });
    if (m === 1) return windowView(t, names, [flashLight(t), flashLight(t, 1), flashLight(t)], {});
    if (m === 2) return twoPanes(t, 'singer', names[1] === 'singer' ? 'choir' : names[1], flashLight(t), flashLight(t, 0.7));
    return paneView(t, i >= 4 ? 'choir' : 'title', flashLight(t), {}); };
  if (t < P.b1[0]) return refrain(P.r1, ['angels', 'singer', 'plains']);
  if (t < P.v2[0] - 0.12) return breakShow(t, P.b1[0], P.b1[1], ['wide', 'dance', 'chase', 'choir']);
  if (t < P.r2[0] - 0.12) { const v = P.v2, i = lineIdx(v, t); if (i === 0) return paneView(t, 'plains', 1.0, {}); if (i === 1) return paneView(t, 'angels', 1.0, {}); if (i === 2) return paneView(t, 'star', 1.05, { zoom: lerp(1, 1.08, pr(t, v[2], 3)) }); return windowView(t, ['plains', 'star', 'angels'], [1, 1.1, 1], {}); }
  if (t < P.b2[0]) return refrain(P.r2, ['angels', 'singer', 'choir']);
  if (t < P.v3[0] - 0.12) { const crackAt = P.v3[0] - 2.2; if (crack(t, crackAt, 'dancer', 'bethlehem')) return; if (t > crackAt) return paneView(t, 'bethlehem', 0.9, {}); return breakShow(t, P.b2[0], crackAt, ['dance', 'wide', 'chase', 'dance']); }
  if (t < P.r3[0] - 0.12) { const v = P.v3, i = lineIdx(v, t); if (i === 0) return paneView(t, 'bethlehem', 1.0, { zoom: lerp(1, 1.05, pr(t, v[0], 4)) }); if (i === 1) return twoPanes(t, 'angels', 'bethlehem', 1, 0.9); if (i === 2) return paneView(t, 'adore', 1.0, {}); return paneView(t, 'manger', lerp(0.6, 1.15, eout(pr(t, v[3], 1.2))), { zoom: lerp(1.0, 1.06, pr(t, v[3], 4)) }); }
  if (t < P.b3[0]) return refrain(P.r3, ['angels', 'manger', 'singer']);
  if (t < P.v4[0] - 0.12) return breakShow(t, P.b3[0], P.b3[1], ['chase', 'dance', 'wide', 'title']);
  if (t < P.r4[0] - 0.12) { const v = P.v4, i = lineIdx(v, t); if (i === 0) return paneView(t, 'manger', 1.05, { zoom: lerp(1, 1.06, pr(t, v[0], 4)) }); if (i === 1) return paneView(t, 'choir', 1.05, {}); if (i === 2) return paneView(t, 'manger', 1.0, { zoom: 1.12, oy: 120 }); return paneView(t, 'hearts', 1.05, {}); }
  if (t < P.b4[0]) { const i = lineIdx(P.r4, t); if (i === 5 || i === 2) return windowView(t, ['choir', 'manger', 'angels'], [flashLight(t, 1), flashLight(t, 1.1), flashLight(t, 1)], { zoom: lerp(1.06, 0.96, pr(t, P.r4[i], 4)) }); return refrain(P.r4, ['angels', 'singer', 'choir']); }
  if (t < P.outro[0]) return windowView(t, ['angels', 'manger', 'choir'], [0.95, 1.05, 0.95], { zoom: lerp(0.96, 1.0, pr(t, P.b4[0], 12)) });
  const k = t - P.outro[0], fade = 1 - pr(t, P.outro[1] - 9, 7);
  windowView(t, ['star', 'manger', 'star'], [fade * 0.9, fade, fade * 0.9], { zoom: lerp(0.9, 0.84, pr(t, P.outro[0], 24)), oy: -90 });
  incise('SEASONS GREETINGS', W / 2, H - 150, 64, t - P.greet + 0.3); incise('METHEUES', W / 2, H - 70, 44, t - P.name + 0.3, true);
  if (t > P.music - 0.3) incise('METHEUES MUSIC', W / 2, 60, 36, t - P.music + 0.3);
  const dark = pr(t, P.outro[1] - 3, 2.6); if (dark > 0) { c.fillStyle = `rgba(0,0,0,${dark})`; c.fillRect(0, 0, W, H); }
}

// ---------------- subtitles: a parchment banderole ----------------
function subtitle(t) { const L = TM.lines; let cur = null;
  for (let i = 0; i < L.length; i++) { const end = Math.min((L[i + 1]?.t0 ?? 999) - 0.05, L[i].t1 + 0.9); if (t >= L[i].t0 - 0.15 && t < end) { cur = L[i]; break; } }
  if (!cur || cur.sec === 'intro' || cur.sec === 'outro') return;
  const open = eout(clamp((t - cur.t0 + 0.15) / 0.3)); c.save(); c.font = "48px 'IM Fell English'"; const tw = c.measureText(cur.text).width + 120, w = tw * open, x = W / 2, y = H - 78, h = 70;
  c.fillStyle = '#E9DCB8'; c.strokeStyle = '#6A5034'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w / 2, y - h / 2); c.quadraticCurveTo(x, y - h / 2 + 10, x + w / 2, y - h / 2); c.lineTo(x + w / 2 + 26, y - h / 2 - 14); c.lineTo(x + w / 2 + 14, y); c.lineTo(x + w / 2 + 26, y + h / 2 + 10); c.lineTo(x + w / 2, y + h / 2);
  c.quadraticCurveTo(x, y + h / 2 + 10, x - w / 2, y + h / 2); c.lineTo(x - w / 2 - 26, y + h / 2 + 10); c.lineTo(x - w / 2 - 14, y); c.lineTo(x - w / 2 - 26, y - h / 2 - 14); c.closePath(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 16; c.fill(); c.shadowBlur = 0; c.stroke();
  if (open > 0.75) { c.globalAlpha = (open - 0.75) / 0.25; c.fillStyle = '#2A1A0E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cur.text, x, y + 4); } c.restore(); }

function render(t) {
  t = clamp(t, 0, TM.duration - 1e-3);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  shot(t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.0); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  subtitle(t);
}
window.render = render;
fetch('timing.json').then(r => r.json()).then(j => { TM = j; PLAN = j.plan; BEATS = j.beats; window.DUR = j.duration; })
  .then(() => Promise.all(["600 60px Cinzel", "48px 'IM Fell English'"].map(f => document.fonts.load(f))))
  .then(() => document.fonts.ready).then(() => { textures(); render(0); window.READY = true; });
})();
