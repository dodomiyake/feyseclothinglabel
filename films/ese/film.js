// "Ẹ Ṣé O" (Metheues) — thanksgiving celebration music video, full-colour cartoon. Every frame drawn in code by render(t).
// A street thanksgiving outside a church: canopy tent, bunting, talking drums, dancers in matching aso-ebi,
// fans and handkerchiefs waving, confetti on every "Ẹ ṣé o". Day → golden evening → night under string lights.
(() => {
'use strict';
const W = 1920, H = 1080;
const TM = window.TIMING, DUR = TM.dur, BEATS = TM.beats;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const back = k => { const c = 1.8; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const beatIdx = t => { let lo = 0, hi = BEATS.length - 1; if (t < BEATS[0]) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (BEATS[m] <= t) lo = m; else hi = m - 1; } return lo; };
const beatPh = t => { const i = beatIdx(t); if (i < 0 || i >= BEATS.length - 1) return 0; return (t - BEATS[i]) / (BEATS[i + 1] - BEATS[i]); };
const pulse = t => Math.exp(-beatPh(t) * 5);
const bphase = t => { const i = beatIdx(t); return Math.max(0, i) + beatPh(t); }; // continuous beat count
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mixC = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
const mix3 = (cs, k) => { k = clamp(k) * (cs.length - 1); const i = Math.min(cs.length - 2, Math.floor(k)); return mixC(cs[i], cs[i + 1], k - i); };
const P = g => g.beginPath();
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const OL = '#2A1A22'; // cartoon outline

// time of day across the song: 0 day → .5 golden evening → 1 night
const TOD = t => t < 95 ? 0 : t < 140 ? lerp(0, .55, eio(pr(t, 95, 45))) : lerp(.55, 1, eio(pr(t, 140, 22)));
const SKYT = ['#5FB4F0', '#F59A5A', '#1A1F52'], SKYB = ['#CDEBFF', '#FFD08A', '#4A3B7A'];
const night = t => clamp((TOD(t) - .55) / .45);

// ---------------- set pieces ----------------
function sky(g, t) { const k = TOD(t), gr = g.createLinearGradient(0, 0, 0, 700); gr.addColorStop(0, mix3(SKYT, k)); gr.addColorStop(1, mix3(SKYB, k)); g.fillStyle = gr; g.fillRect(-300, -300, W + 600, H + 600);
  if (k < .8) { const sx = lerp(1550, 1700, k), sy = lerp(160, 560, k / .8); g.save(); g.globalAlpha = 1 - clamp((k - .6) / .2); g.fillStyle = mix3(['#FFF4B0', '#FFB060'], k * 1.6); g.shadowColor = '#FFE08A'; g.shadowBlur = 80; circ(g, sx, sy, 80); g.fill(); g.restore(); }
  const n = night(t); if (n > 0) { const R = rng(3); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${n * (.3 + .6 * R()) * (.6 + .4 * Math.sin(t * 2 + i))})`; g.fillRect(R() * W, R() * 420, 2, 2); } }
  const R = rng(8); g.fillStyle = `rgba(255,255,255,${.75 * (1 - n)})`; for (let i = 0; i < 5; i++) { const x = ((R() * W + t * 8) % (W + 400)) - 200, y = 70 + R() * 200; for (let j = 0; j < 4; j++) { circ(g, x + j * 55, y + Math.sin(j) * 10, 48 - Math.abs(j - 1.5) * 10); g.fill(); } } }
function church(g, x, y, s, t) { const n = night(t);
  g.fillStyle = mixC('#F4E7D2', '#8F86A8', n); g.strokeStyle = OL; g.lineWidth = 5; rr(g, x - s * .5, y - s * .7, s, s * .7, 6); g.fill(); g.stroke();
  P(g); g.moveTo(x - s * .58, y - s * .68); g.lineTo(x, y - s * 1.05); g.lineTo(x + s * .58, y - s * .68); g.closePath(); g.fillStyle = mixC('#C44A3C', '#6A2F46', n); g.fill(); g.stroke();
  g.fillStyle = mixC('#F4E7D2', '#8F86A8', n); g.fillRect(x - s * .08, y - s * 1.3, s * .16, s * .3); g.strokeRect(x - s * .08, y - s * 1.3, s * .16, s * .3);
  g.fillStyle = '#E8B04A'; g.fillRect(x - s * .012, y - s * 1.46, s * .024, s * .16); g.fillRect(x - s * .05, y - s * 1.42, s * .1, s * .022);
  g.fillStyle = mixC('#6A3B2A', '#3A2030', n); P(g); g.moveTo(x - s * .1, y); g.lineTo(x - s * .1, y - s * .22); g.arc(x, y - s * .22, s * .1, Math.PI, 0); g.lineTo(x + s * .1, y); g.fill(); g.stroke();
  [[-.32, -.42], [.32, -.42], [-.32, -.2], [.32, -.2]].forEach(([dx, dy]) => { g.fillStyle = n > .2 ? `rgba(255,214,120,${.6 + .4 * n})` : '#7EC3EE'; rr(g, x + dx * s - s * .06, y + dy * s - s * .08, s * .12, s * .14, s * .06); g.fill(); g.stroke(); }); }
function canopy(g, x, y, w, h, t) { const n = night(t); // white-and-gold owambe tent
  g.strokeStyle = OL; g.lineWidth = 5; [x - w / 2 + 20, x + w / 2 - 20].forEach(px => { g.fillStyle = '#C9A24A'; g.fillRect(px - 8, y - h, 16, h); g.strokeRect(px - 8, y - h, 16, h); });
  const top = y - h; for (let i = 0; i < 10; i++) { const x0 = x - w / 2 + i * w / 10; g.fillStyle = i % 2 ? mixC('#FFFFFF', '#CFC6E8', n) : mixC('#F2C14E', '#B08A3A', n);
    P(g); g.moveTo(x0, top); g.lineTo(x0 + w / 20, top - 80); g.lineTo(x0 + w / 10, top); g.closePath(); g.fill(); g.stroke(); g.fillRect(x0, top, w / 10, 26); g.strokeRect(x0, top, w / 10, 26); }
  for (let i = 0; i < 20; i++) { const x0 = x - w / 2 + i * w / 20; g.fillStyle = i % 2 ? '#F2C14E' : '#FFFFFF'; P(g); g.arc(x0 + w / 40, top + 26, w / 40, 0, Math.PI); g.fill(); g.stroke(); } }
function bunting(g, t, y0 = 40, sag = 70, seed = 1) { const cols = ['#E8453C', '#F2C14E', '#2FA35B', '#2F7BE0', '#B04ACF', '#FF8A3C']; const sw = Math.sin(t * 1.3 + seed) * 6;
  g.strokeStyle = OL; g.lineWidth = 3; P(g); for (let x = -20; x <= W + 20; x += 20) { const u = x / W, y = y0 + Math.sin(u * Math.PI) * sag + sw * Math.sin(u * Math.PI); x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  for (let i = 0; i < 26; i++) { const x = 20 + i * 74, u = x / W, y = y0 + Math.sin(u * Math.PI) * sag + sw * Math.sin(u * Math.PI), fl = Math.sin(t * 4 + i) * .12;
    g.save(); g.translate(x, y); g.rotate(fl); g.fillStyle = cols[(i + seed) % cols.length]; P(g); g.moveTo(-26, 0); g.lineTo(26, 0); g.lineTo(0, 52); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); g.restore(); } }
function stringLights(g, t, y0 = 120) { const n = night(t); if (n <= 0) return; g.strokeStyle = '#222'; g.lineWidth = 2; P(g); for (let x = 0; x <= W; x += 20) { const y = y0 + Math.sin(x / W * Math.PI * 3) * 40; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let x = 30; x < W; x += 60) { const y = y0 + Math.sin(x / W * Math.PI * 3) * 40 + 8, b = n * (.7 + .3 * Math.sin(t * 3 + x)); g.fillStyle = `rgba(255,210,120,${b})`; g.shadowColor = '#FFC060'; g.shadowBlur = 24 * b; circ(g, x, y, 8); g.fill(); } g.shadowBlur = 0; }
function balloons(g, x, y, t, s = 1) { const cols = ['#E8453C', '#F2C14E', '#FFFFFF', '#B04ACF']; for (let i = 0; i < 4; i++) { const bx = x + (i - 1.5) * 38 * s + Math.sin(t * 1.5 + i) * 6, by = y - 160 * s - (i % 2) * 40 * s;
  g.strokeStyle = OL; g.lineWidth = 2; P(g); g.moveTo(x, y); g.quadraticCurveTo(bx, (y + by) / 2, bx, by + 40 * s); g.stroke(); g.fillStyle = cols[i]; g.lineWidth = 4; P(g); g.ellipse(bx, by, 32 * s, 40 * s, 0, 0, 7); g.fill(); g.stroke(); } }
function ground(g, t) { const n = night(t); g.fillStyle = mixC('#D9B98A', '#5A4A6A', n); g.fillRect(-200, 820, W + 400, 600); g.strokeStyle = mixC('#C4A070', '#4A3C5A', n); g.lineWidth = 3;
  for (let y = 840; y < H + 300; y += 46) { P(g); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (let i = 0; i < 40; i++) { const x = i * 60 + ((Math.floor((i) / 1) % 2) * 30); P(g); g.moveTo(x, 820); g.lineTo(x - 80, H); g.stroke(); } }
function confetti(g, t, t0, k = 1, n = 120) { if (k <= 0) return; const R = rng(Math.floor(t0 * 10)); const cols = ['#E8453C', '#F2C14E', '#2FA35B', '#2F7BE0', '#FFFFFF', '#FF6FB0'];
  for (let i = 0; i < n; i++) { const d = t - t0 - R() * .4; if (d < 0) continue; const x = R() * W + Math.sin(d * 3 + i) * 30, y = -40 + d * (180 + R() * 160) + R() * 100; if (y > H) continue;
    g.save(); g.translate(x, y); g.rotate(d * (3 + R() * 4) + i); g.fillStyle = cols[i % cols.length]; g.globalAlpha = k; g.fillRect(-7, -4, 14, 8); g.restore(); } }

// ---------------- the crowd: dancers in aso-ebi, drummers ----------------
const SKIN = ['#8A5638', '#6E4128', '#A46A46', '#5C3524', '#94603E'];
const ASO = [['#7B2FA0', '#F2C14E'], ['#1F8A5B', '#F2C14E'], ['#C43A3A', '#FFE2A0'], ['#2F62C8', '#F4F0E4']];
function person(g, x, y, s, t, o = {}) {
  const R = rng(o.seed ?? 1), woman = o.woman ?? R() < .55, skin = SKIN[Math.floor(R() * 5)], aso = o.aso || ASO[Math.floor(R() * 4)], off = R() * 2;
  const b = bphase(t + off * .0), bob = Math.abs(Math.sin((b + off) * Math.PI)) * 10 * s, sway = Math.sin((b + off) * Math.PI / 2) * .12;
  g.save(); g.translate(x, y - bob); g.rotate(sway * .4); g.scale(s, s); g.lineWidth = 5 / Math.max(.6, s) * .8; g.strokeStyle = OL; g.lineJoin = 'round'; g.lineCap = 'round';
  // legs/feet
  g.fillStyle = '#3A2A2A'; rr(g, -34, -14, 30, 14, 7); g.fill(); rr(g, 6, -14, 30, 14, 7); g.fill();
  // arms behind/front depending on gesture
  const act = o.act || (['wave', 'up', 'clap', 'fan'][Math.floor(R() * 4)]), ph = (b + off) * Math.PI;
  const arm = (side, a1, a2) => { const sx = side * 46, sy = -170; const ex = sx + Math.sin(a1) * 60 * side, ey = sy + Math.cos(a1) * 60, hx = ex + Math.sin(a2) * 56 * side, hy = ey + Math.cos(a2) * 56;
    g.strokeStyle = OL; g.lineWidth = 26; P(g); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = aso[0]; g.lineWidth = 18; P(g); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = skin; P(g); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.fillStyle = skin; g.lineWidth = 4; g.strokeStyle = OL; circ(g, hx, hy, 11); g.fill(); g.stroke(); return [hx, hy]; };
  let A = [];
  if (act === 'up') A = [arm(-1, 2.7 + .15 * Math.sin(ph), 2.9), arm(1, 2.7 + .15 * Math.sin(ph + 1), 2.9)];
  else if (act === 'wave') A = [arm(-1, .3, .2), arm(1, 2.5, 2.8 + .5 * Math.sin(ph * 2))];
  else if (act === 'clap') { const c = .5 + .5 * Math.cos(ph * 2); A = [arm(-1, 1.3 + c * .5, 2.2 + c * .6), arm(1, 1.3 + c * .5, 2.2 + c * .6)]; }
  else A = [arm(-1, .3, .2), arm(1, 2.2 + .3 * Math.sin(ph * 2), 2.6)];
  // robe (buba + iro / agbada)
  g.fillStyle = aso[0]; g.lineWidth = 5; P(g); g.moveTo(-48, -190); g.lineTo(48, -190); g.lineTo(62, -10); g.lineTo(-62, -10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = aso[1]; for (let i = 0; i < 9; i++) { circ(g, -40 + (i % 3) * 40, -150 + Math.floor(i / 3) * 50, 7); g.fill(); }
  if (woman) { g.fillStyle = aso[1]; P(g); g.moveTo(-60, -80); g.lineTo(60, -80); g.lineTo(64, -10); g.lineTo(-64, -10); g.closePath(); g.fill(); g.stroke(); }
  // head
  g.fillStyle = skin; circ(g, 0, -232, 44); g.fill(); g.stroke();
  g.fillStyle = OL; circ(g, -15, -236, 5); g.fill(); circ(g, 15, -236, 5); g.fill(); g.lineWidth = 4; P(g); g.arc(0, -222, 16, .2, Math.PI - .2); g.stroke();
  if (woman) { g.fillStyle = aso[1]; g.lineWidth = 5; P(g); g.moveTo(-50, -250); g.quadraticCurveTo(-70, -320, -10, -300); g.quadraticCurveTo(0, -340, 20, -300); g.quadraticCurveTo(80, -320, 52, -250); g.quadraticCurveTo(0, -268, -50, -250); g.fill(); g.stroke();
    g.strokeStyle = aso[0]; g.lineWidth = 3; for (let i = -1; i <= 1; i++) { P(g); g.moveTo(i * 24, -262); g.lineTo(i * 30, -300); g.stroke(); } }
  else { g.fillStyle = aso[1]; g.lineWidth = 5; P(g); g.moveTo(-42, -254); g.quadraticCurveTo(-30, -296, 20, -294); g.lineTo(44, -262); g.quadraticCurveTo(0, -268, -42, -254); g.fill(); g.stroke(); }
  // handkerchief / hand fan
  if (act === 'fan') { const [hx, hy] = A[1]; g.fillStyle = aso[1]; g.strokeStyle = OL; g.lineWidth = 4; g.save(); g.translate(hx, hy); g.rotate(Math.sin(ph * 2) * .6); P(g); g.moveTo(0, 0); g.arc(0, 0, 50, -2.4, -.7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (act === 'wave') { const [hx, hy] = A[1]; g.fillStyle = '#FFFFFF'; g.strokeStyle = OL; g.lineWidth = 3; g.save(); g.translate(hx, hy); g.rotate(Math.sin(ph * 2) * .5); P(g); g.moveTo(0, 0); g.quadraticCurveTo(30, -10, 50, -40); g.quadraticCurveTo(20, -30, 10, -50); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.restore();
}
function crowd(g, t, o = {}) { const rows = o.rows ?? 2, R = rng(o.seed ?? 4);
  for (let r = rows - 1; r >= 0; r--) { const y = (o.y ?? 900) + r * -70, s = (o.s ?? .85) * (1 - r * .16), n = o.n ?? 11;
    for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (r % 2 ? W / n / 2 : 0) + (R() - .5) * 40; if (o.gap && Math.abs(x - o.gap[0]) < o.gap[1]) continue;
      person(g, x, y + R() * 20, s * (.9 + R() * .2), t, { seed: (o.seed ?? 4) * 100 + r * 30 + i, aso: o.aso, act: o.act }); } } }
function drummer(g, x, y, s, t, o = {}) { person(g, x, y, s, t, { seed: o.seed ?? 50, woman: false, act: 'clap', aso: o.aso || ASO[3] });
  // talking drum (gangan) under the arm, curved stick hits on the beat
  const hit = pulse(t); g.save(); g.translate(x + 70 * s, y - 130 * s); g.scale(s, s); g.rotate(-.5); g.strokeStyle = OL; g.lineWidth = 5;
  g.fillStyle = '#A8663A'; P(g); g.moveTo(-70, -30); g.quadraticCurveTo(0, -6, 70, -30); g.lineTo(70, 30); g.quadraticCurveTo(0, 6, -70, 30); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#F4E2C0'; g.lineWidth = 2; for (let i = -5; i <= 5; i++) { P(g); g.moveTo(-70, i * 6); g.lineTo(70, -i * 6); g.stroke(); }
  g.fillStyle = '#F4E2C0'; g.strokeStyle = OL; g.lineWidth = 4; P(g); g.ellipse(-70, 0, 12, 32, 0, 0, 7); g.fill(); g.stroke(); P(g); g.ellipse(70, 0, 12, 32, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#5A3A22'; g.lineWidth = 8; P(g); g.moveTo(110, -60 + hit * 40); g.quadraticCurveTo(100, -10, 78, 6 + (1 - hit) * -20); g.stroke(); g.restore(); }

// ---------------- Metheues in his own colours ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), SIL = mk(1400, 1800), slg = SIL.getContext('2d');
const POSE = { stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, open: { lsh: -1.5, lel: -0.2, rsh: 1.5, rel: 0.2 },
  chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 }, point: { lsh: 0.22, lel: -0.25, rsh: 2.0, rel: 0.3 } };
const groove = (t, big = 1) => { const ph = bphase(t) * Math.PI; return { lsh: -0.5 * big + 0.35 * Math.sin(ph), lel: -1.2, rsh: 0.5 * big - 0.35 * Math.sin(ph), rel: 1.2, lhip: 0.18 * Math.sin(ph), lkn: 0.2, rhip: -0.18 * Math.sin(ph), rkn: -0.2, lean: 0.05 * Math.sin(ph * .5), bob: Math.abs(Math.sin(ph)) * 14 * big }; };
const praise = t => { const ph = bphase(t) * Math.PI; return { lsh: -2.5 + .2 * Math.sin(ph), lel: -.3, rsh: 2.5 + .2 * Math.sin(ph), rel: .3, lhip: .12 * Math.sin(ph), rhip: -.12 * Math.sin(ph), bob: Math.abs(Math.sin(ph)) * 12 }; };
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.e + .12 && l.sec !== 'intro' && l.sec !== 'outro');
function hero(g, x, y, h, t, o = {}) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.2;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 8) % 4] : 0;
  const ho = { set: night(t) > .5 ? 'dusk' : 'day', turn: o.turn ?? .12, expr: o.expr || (sing ? 'grin' : 'smile'), mouth, blink: (t % 4.1) > 3.95 ? 1 : 0, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 1100 }); else { let p = o.pose || POSE.stand; if (p === 'groove') p = groove(t, o.big ?? 1); if (p === 'praise') p = praise(t); C80.body(chg, p, ho); }
  API_LW.v = 1; chg.restore();
  slg.setTransform(1, 0, 0, 1, 0, 0); slg.globalCompositeOperation = 'source-over'; slg.clearRect(0, 0, 1400, 1800); slg.drawImage(CH, 0, 0); slg.globalCompositeOperation = 'source-in'; slg.fillStyle = OL; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over';
  const s = h / 1280; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-700, -1600);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.drawImage(SIL, Math.cos(a) * 7, Math.sin(a) * 7); } g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- big chant type ----------------
function shout(g, txt, x, y, size, t, t0, o = {}) { const k = pr(t, t0, .35); if (k <= 0) return; const out = o.hold ? 1 : 1 - pr(t, t0 + (o.dur ?? 1.6), .4); if (out <= 0) return;
  const sc = back(k) * (1 + .06 * pulse(t)); g.save(); g.translate(x, y); g.rotate(o.rot ?? -.05); g.scale(sc, sc); g.globalAlpha = out;
  g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * .16; g.strokeStyle = OL; g.strokeText(txt, 0, 0); g.fillStyle = o.col || '#FFD23F'; g.fillText(txt, 0, 0);
  g.lineWidth = size * .04; g.strokeStyle = '#FFFFFF'; g.globalAlpha = out * .5; g.strokeText(txt, -size * .02, -size * .03); g.restore(); }

// ---------------- scenes ----------------
const V = {};
const cam = (g, z, cx = W / 2, cy = H / 2) => { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); };
const street = (g, t, o = {}) => { sky(g, t); church(g, o.cx ?? 420, 820, 520, t); canopy(g, o.tx ?? 1250, 830, 1100, 420, t); ground(g, t); bunting(g, t, 30, 60, 1); stringLights(g, t, 110); if (o.balloons !== false) { balloons(g, 760, 830, t); balloons(g, 1840, 830, t, .9); } };
V.intro = (g, t, d, a) => { g.save(); cam(g, 1.08 - pr(t, 0, 28) * .08, 960, 560); street(g, t); drummer(g, 1040, 900, .85, t, { seed: 61 }); drummer(g, 1420, 910, .85, t + .2, { seed: 62 }); g.restore();
  shout(g, 'Ẹ ṣé o!', 960, 380, 220, t, 2.0, { hold: 1, rot: -.04 }); shout(g, 'Metheues', 960, 560, 90, t, 10.4, { hold: 1, col: '#FFFFFF', rot: .02 }); shout(g, 'Metheues Music', 960, 660, 60, t, 13.6, { hold: 1, col: '#9FE3FF', rot: 0 });
  if (t > 20) { crowd(g, t, { y: 1100, s: .9, n: 9, seed: 7, gap: [960, 0] }); } };
V.sing = (g, t, d, a) => { g.save(); cam(g, 1.02 + d * .006 + .012 * pulse(t), a.cx ?? 960, 600); street(g, t); crowd(g, t, { y: 880, s: .6, n: 14, seed: 3, act: a.act, gap: [a.hx ?? 960, 170] });
  hero(g, a.hx ?? 960, 1060, a.h ?? 720, t, { pose: a.pose || 'groove', turn: a.turn ?? .12, look: a.look }); g.restore(); };
V.bust = (g, t, d, a) => { g.save(); cam(g, 1.15 + d * .005, Math.min(a.cx ?? 1050, 1060), 520); street(g, t, { balloons: false }); g.restore(); g.fillStyle = 'rgba(255,240,220,.12)'; g.fillRect(0, 0, W, H);
  hero(g, a.hx ?? 960, 1300, 1050, t, { mode: 'bust', turn: a.turn ?? .15, look: a.look }); };
V.drums = (g, t, d, a) => { g.save(); cam(g, 1.0 + .02 * pulse(t), 960, 600); sky(g, t); canopy(g, 960, 830, 1700, 420, t); ground(g, t); bunting(g, t, 40, 50, 3); stringLights(g, t, 120);
  drummer(g, 560, 1020, 1.35, t, { seed: 71 }); drummer(g, 1360, 1020, 1.35, t + .25, { seed: 72, aso: ASO[0] }); g.restore();
  if (a.baba) { const txt = 'ba-ba-ba-ba-ba'; for (let i = 0; i < txt.length; i += 3) shout(g, 'ba', 360 + i * 95, 330 + Math.sin(i) * 40, 110, t, a.t0 + i * .07, { dur: 1.4, col: '#FF8A3C', rot: (i % 2 - .5) * .2 }); } };
V.dance = (g, t, d, a) => { g.save(); cam(g, 1.0 + .015 * pulse(t), 960, 600); street(g, t); g.restore();
  crowd(g, t, { y: 1000, s: 1.05, n: 7, seed: a.seed ?? 9, rows: 2, aso: a.aso, act: a.act, gap: a.hero ? [960, 220] : null });
  if (a.hero) hero(g, 960, 1070, 720, t, { pose: a.hero, big: 1.2 }); confetti(g, t, a.t0, a.confetti ?? 0); };
V.chorus = (g, t, d, a) => { const sh = a.shot; g.save();
  if (sh === 'wide') { cam(g, 1.0 + .02 * pulse(t), 960, 600); street(g, t); crowd(g, t, { y: 900, s: .62, n: 15, seed: 11, rows: 3, act: 'up', gap: [960, 120] }); hero(g, 960, 1000, 500, t, { pose: 'praise' }); }
  else if (sh === 'crowd') { cam(g, 1.0 + .02 * pulse(t), 960, 600); street(g, t); crowd(g, t, { y: 1020, s: 1.1, n: 6, seed: 13 + a.i, rows: 2, aso: ASO[a.round % 4], act: ['fan', 'wave', 'up', 'clap'][a.i % 4] }); }
  else if (sh === 'bust') { cam(g, 1.15, 1050, 520); street(g, t, { balloons: false }); g.restore(); g.save(); hero(g, a.i % 2 ? 1300 : 640, 1300, 1050, t, { mode: 'bust', turn: a.i % 2 ? -.2 : .2 }); }
  else { cam(g, 1.0 + .02 * pulse(t), 960, 600); street(g, t); crowd(g, t, { y: 900, s: .62, n: 14, seed: 17, rows: 2, act: 'wave', gap: [960, 170] }); drummer(g, 240, 990, .8, t, { seed: 81 }); drummer(g, 1680, 990, .8, t, { seed: 82 }); hero(g, 960, 1060, 720, t, { pose: 'groove', big: 1.3 }); }
  g.restore();
  confetti(g, t, a.t0, 1); shout(g, 'Ẹ ṣé o!', a.i % 2 ? 1380 : 540, 300 + (a.i % 3) * 30, 170, t, a.t0 - .05, { dur: 1.7, rot: a.i % 2 ? .06 : -.06, col: ['#FFD23F', '#FFFFFF', '#7CF0B0', '#FF9AD0'][a.round % 4] }); };
V.credits = (g, t, d, a) => { g.save(); cam(g, 1.05 - d * .003, 960, 560); street(g, t); crowd(g, t, { y: 1060, s: .85, n: 8, seed: 21, act: 'wave', gap: [960, 200] }); hero(g, 960, 1060, 640, t, { pose: d > 4 ? POSE.wave : 'groove', mouth: false }); g.restore();
  shout(g, 'Metheues', 960, 330, 150, t, a.t0 + .1, { hold: 1, col: '#FFD23F' }); shout(g, 'Metheues Music', 960, 480, 80, t, a.t0 + 5, { hold: 1, col: '#FFFFFF', rot: .03 }); };

// ---------------- shot list ----------------
const LINES = TM.lines, byS = s => LINES.filter(l => l.sec === s), SHOTS = [];
const at = (t0, v, a = {}) => SHOTS.push({ t0, v, a: { ...a, t0 } });
at(0, 'intro');
at(21.5, 'drums'); at(25.5, 'dance', { seed: 31, act: 'clap' });
const VS = [['sing', { pose: 'groove' }], ['bust', { turn: .2, hx: 1100 }], ['sing', { pose: POSE.chest, hx: 700, act: 'clap', turn: .3 }],
  ['sing', { pose: POSE.up, hx: 1200, act: 'up', turn: -.2 }], ['bust', { turn: -.2, hx: 760, cx: 700 }], ['sing', { pose: POSE.open, act: 'up' }]];
['verse1', 'verse2'].forEach((sec, r) => byS(sec).forEach((l, i) => { const [v, a] = VS[(i + r * 2) % VS.length]; at(l.t0 - .3, v, a); }));
at(37.0, 'drums'); at(39.6, 'dance', { seed: 33, act: 'fan' });
at(84.0, 'dance', { seed: 35, act: 'wave', hero: 'groove' });
['adlib1', 'adlib2', 'adlib3'].forEach(sec => { const ls = byS(sec); at(ls[0].t0 - .3, 'drums', { baba: 1 }); at(ls[1].t0 - .2, 'dance', { seed: 41, act: 'up', hero: 'praise', confetti: 1 }); });
const CS = ['main', 'crowd', 'bust', 'wide', 'crowd', 'main'];
['chorus1', 'chorus2', 'chorus3', 'chorus4'].forEach((sec, r) => byS(sec).forEach((l, i) => at(l.t0 - .15, 'chorus', { shot: CS[(i + r) % 6], round: r, i })));
// the chant carries on to the fade: keep shouting on the bar
for (let t0 = 160.5, i = 0; t0 < 172; t0 += 3.0, i++) at(t0, 'chorus', { shot: ['wide', 'crowd', 'main', 'crowd'][i % 4], round: 3, i });
at(173.4, 'credits');
SHOTS.sort((a, b) => a.t0 - b.t0); SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
function drawShot(g, sh, t) { g.save(); V[sh.v](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyric strip ----------------
function lyric(g, t) {
  const l = LINES.find(l => t >= l.t0 - .1 && t < l.t1); if (!l || l.sec === 'intro' || l.sec === 'outro') return;
  const a = Math.min(pr(t, l.t0 - .1, .2), 1 - pr(t, l.t1 - .2, .2)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = '900 44px Nunito'; const tw = g.measureText(l.text).width;
  rr(g, W / 2 - tw / 2 - 34, 990, tw + 68, 66, 33); g.fillStyle = 'rgba(42,26,34,.78)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#FFD23F'; g.stroke();
  g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, W / 2, 1024); g.restore();
}
function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)];
  drawShot(g, sh, t); // hard cuts on the beat suit the groove
  const k = t - sh.t0; if (i > 0 && k < .12) { g.fillStyle = `rgba(255,255,255,${.35 * (1 - k / .12)})`; g.fillRect(0, 0, W, H); }
  lyric(g, t);
  const vg = g.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(40,10,30,0)'); vg.addColorStop(1, 'rgba(40,10,30,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const f = Math.min(pr(t, 0, 1), 1 - pr(t, DUR - 2.5, 2.4)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.SHOTS = SHOTS;
Promise.all(['900 40px Nunito', '700 60px Caveat'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
