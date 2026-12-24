// "Take Am Easy" (Metheues) · lo-fi 4:19 AM bedroom music video
// Deterministic: window.render(t) draws frame t. One small room, seen from a few angles, while the night outside
// turns to sunrise over the song: worry in the dark, calm by morning.
(() => {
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
// beat helpers from the detected grid
const beatIdx = t => { let lo = 0, hi = BEATS.length - 1; if (t < BEATS[0]) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (BEATS[m] <= t) lo = m; else hi = m - 1; } return lo; };
const beatPh = t => { const i = beatIdx(t); if (i < 0 || i >= BEATS.length - 1) return 0; return (t - BEATS[i]) / (BEATS[i + 1] - BEATS[i]); };
const pulse = t => Math.exp(-beatPh(t) * 5);
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mixC = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
const mix3 = (cs, k) => { k = clamp(k) * (cs.length - 1); const i = Math.min(cs.length - 2, Math.floor(k)); return mixC(cs[i], cs[i + 1], k - i); };

// ---------------- time of day: deep night → blue hour → sunrise → morning ----------------
const TOD = t => t < 76 ? 0 : t < 145 ? lerp(0, .45, eio(pr(t, 76, 69))) : t < 230 ? lerp(.45, .85, eio(pr(t, 145, 85))) : lerp(.85, 1, pr(t, 230, 30));
const SKY_TOP = ['#0E1330', '#1E2A5A', '#4E6FB0', '#8EC1E8'], SKY_BOT = ['#1C1F45', '#5B4C86', '#F2A067', '#F8DDB0'];
const WALL = ['#2A2C4A', '#3E3E63', '#C98E74', '#EBC9A6'], WALL2 = ['#22233D', '#33344F', '#B07A63', '#D9B38F'];
const FLOOR = ['#2B2330', '#3E3036', '#8A5A43', '#A9714F'];
const clockText = t => { const m = 19 + Math.max(0, Math.floor((t - 53) / 2.4)), hh = 4 + Math.floor(m / 60), mm = m % 60; return `${hh}:${String(mm).padStart(2, '0')}`; };

// ---------------- textures ----------------
const GRAIN = mk(512, 512); { const g = GRAIN.getContext('2d'), im = g.createImageData(512, 512), R = rng(7);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - .5) * 90; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
const GRAINP = ctx.createPattern(GRAIN, 'repeat');
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const fillRR = (g, x, y, w, h, r, col, line) => { rr(g, x, y, w, h, r); g.fillStyle = col; g.fill(); if (line) { g.lineWidth = line[0]; g.strokeStyle = line[1]; g.stroke(); } };
const INK = '#2A1E24';

// ---------------- the room (wide view), everything at fixed positions ----------------
function sky(g, x, y, w, h, t, tod) {
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, mix3(SKY_TOP, tod)); gr.addColorStop(1, mix3(SKY_BOT, tod)); g.fillStyle = gr; g.fillRect(x, y, w, h);
  const night = 1 - clamp(tod / .4); const R = rng(11);
  if (night > 0) { g.fillStyle = `rgba(255,245,220,${night})`; for (let i = 0; i < 70; i++) { const sx = x + R() * w, sy = y + R() * h * .7, s = 1.5 + R() * 2.5, tw = .6 + .4 * Math.sin(t * 2 + i); g.globalAlpha = night * tw; g.fillRect(sx, sy, s, s); } g.globalAlpha = 1;
    g.fillStyle = `rgba(250,240,215,${night})`; g.beginPath(); g.arc(x + w * .78, y + h * .22, h * .07, 0, 7); g.fill(); g.fillStyle = mix3(SKY_TOP, tod); g.beginPath(); g.arc(x + w * .78 + h * .03, y + h * .2, h * .062, 0, 7); g.fill(); }
  if (tod > .3) { const k = clamp((tod - .3) / .7), sy = y + h * lerp(.95, .28, eout(k)); const sg = g.createRadialGradient(x + w * .32, sy, 0, x + w * .32, sy, h * .5); sg.addColorStop(0, `rgba(255,228,160,${.9 * k})`); sg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sg; g.fillRect(x, y, w, h);
    g.fillStyle = `rgba(255,236,190,${k})`; g.beginPath(); g.arc(x + w * .32, sy, h * .085, 0, 7); g.fill(); }
  // low-rise city skyline, lit windows fade out as the day comes
  const sk = mix3(['#141631', '#2A2850', '#7A5C78', '#9D8EA0'], tod), R2 = rng(3); let bx = x - 10;
  while (bx < x + w) { const bw = 40 + R2() * 70, bh = h * (.12 + R2() * .22); g.fillStyle = sk; g.fillRect(bx, y + h - bh, bw, bh);
    const lit = clamp(1 - tod * 1.6); for (let i = 0; i < 6; i++) if (R2() < .5) { g.fillStyle = `rgba(255,214,140,${lit * .9})`; g.fillRect(bx + 8 + R2() * (bw - 20), y + h - bh + 10 + R2() * (bh - 25), 6, 8); }
    if (R2() < .25) { g.fillStyle = sk; g.fillRect(bx + bw * .3, y + h - bh - 30, 4, 30); } bx += bw + 4; }
}
function windowFrame(g, x, y, w, h, t, tod) {
  fillRR(g, x - 18, y - 18, w + 36, h + 36, 10, mix3(['#3A2F3E', '#4A3C4C', '#9C7056', '#B98A66'], tod));
  g.save(); rr(g, x, y, w, h, 6); g.clip(); sky(g, x, y, w, h, t, tod); g.restore();
  g.fillStyle = mix3(['#3A2F3E', '#4A3C4C', '#9C7056', '#B98A66'], tod); g.fillRect(x + w / 2 - 8, y, 16, h); g.fillRect(x, y + h * .45 - 8, w, 16);
  g.fillStyle = mix3(['#4A3B48', '#5A4858', '#B0805E', '#CC9C74'], tod); g.fillRect(x - 40, y + h + 14, w + 80, 26); // sill
}
function curtains(g, x, y, w, h, t, tod) {
  const c1 = mix3(['#4B2F45', '#5E3A55', '#C2694F', '#D9825F'], tod), c2 = mix3(['#3A2236', '#4A2C44', '#A2533E', '#BC6A4C'], tod);
  for (const s of [-1, 1]) { const cx = s < 0 ? x - 60 : x + w + 60; g.fillStyle = c1; g.beginPath(); g.moveTo(cx - 70, y - 50); g.lineTo(cx + 70, y - 50);
    for (let i = 0; i <= 10; i++) { const yy = y - 50 + i * (h + 160) / 10, sw = Math.sin(t * .8 + i * .7) * 6; g.lineTo(cx + 70 + sw - (s > 0 ? 0 : 0), yy); } g.lineTo(cx - 70, y + h + 110); g.closePath(); g.fill();
    g.strokeStyle = c2; g.lineWidth = 10; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * 35, y - 40); g.lineTo(cx + k * 35 + Math.sin(t * .8 + k) * 5, y + h + 100); g.stroke(); } }
  g.fillStyle = '#2A1E24'; g.fillRect(x - 160, y - 62, w + 320, 14);
}
function lampGlow(g, x, y, t, tod, r = 520) { const k = 1 - clamp((tod - .35) / .4); if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,180,90,${.42 * k})`); gr.addColorStop(.5, `rgba(255,140,60,${.14 * k})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
function sunBeam(g, tod, x0 = 330, x1 = 1150) { const k = clamp((tod - .45) / .4); if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16 * k; g.fillStyle = '#FFD9A0';
  g.beginPath(); g.moveTo(x0 - 120, 160); g.lineTo(x0 + 520, 160); g.lineTo(x1 + 520, 1080); g.lineTo(x1 - 400, 1080); g.closePath(); g.fill(); g.restore(); }
function desk(g, t, tod, showClock = true) {
  const top = mix3(['#4A3236', '#5A3D3C', '#9A6246', '#B67650'], tod), dk = mix3(['#33232A', '#3F2C30', '#7A4A35', '#8E5A3E'], tod);
  fillRR(g, 1000, 700, 880, 34, 8, top); g.fillStyle = dk; g.fillRect(1030, 734, 30, 300); g.fillRect(1820, 734, 30, 300); g.fillRect(1500, 734, 330, 150);
  // speaker
  fillRR(g, 1050, 560, 120, 140, 14, '#2E2A34'); for (const [yy, r] of [[600, 26], [664, 18]]) { g.fillStyle = '#17141C'; g.beginPath(); g.arc(1110, yy, r * (1 + .06 * pulse(t)), 0, 7); g.fill(); g.fillStyle = '#5A5466'; g.beginPath(); g.arc(1110, yy, r * .35, 0, 7); g.fill(); }
  // mug with steam
  fillRR(g, 1200, 640, 60, 60, 10, mix3(['#C2B6C8', '#CFC2CC', '#F2E2D0', '#FFF1DE'], tod)); g.lineWidth = 9; g.strokeStyle = mix3(['#C2B6C8', '#CFC2CC', '#F2E2D0', '#FFF1DE'], tod); g.beginPath(); g.arc(1266, 670, 16, -1.2, 1.2); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); for (let k = 0; k <= 12; k++) { const yy = 630 - k * 9, xx = 1215 + i * 15 + Math.sin(t * 2 + k * .6 + i) * 6; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.globalAlpha = .7; g.stroke(); } g.globalAlpha = 1;
  // notebook
  g.save(); g.translate(1330, 690); g.rotate(-.06); fillRR(g, -10, -14, 150, 22, 4, '#E9DCC4'); fillRR(g, -10, -22, 150, 10, 3, '#C55A3E'); g.restore();
  // lamp
  g.fillStyle = '#3B3341'; g.fillRect(1712, 520, 10, 180); fillRR(g, 1670, 690, 94, 12, 6, '#3B3341');
  g.fillStyle = '#E5A35B'; g.beginPath(); g.moveTo(1660, 540); g.lineTo(1770, 540); g.lineTo(1745, 470); g.lineTo(1685, 470); g.closePath(); g.fill();
  // digital clock
  if (showClock) { fillRR(g, 1520, 630, 150, 70, 12, '#1D1A22'); g.font = '900 40px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FF8A5B'; g.shadowColor = '#FF6A3B'; g.shadowBlur = 14; g.fillText(clockText(t), 1595, 667); g.shadowBlur = 0; }
}
function shelf(g, t, tod) {
  const wood = mix3(['#4A3236', '#5A3D3C', '#9A6246', '#B67650'], tod); g.fillStyle = wood; g.fillRect(1060, 330, 460, 16);
  const R = rng(9); let x = 1080; for (let i = 0; i < 7; i++) { const w = 22 + R() * 18, h = 70 + R() * 40; g.fillStyle = mix3([['#5B4A7A', '#7A5068', '#486A7A', '#9A6A4A'][i % 4], ['#9C7AC8', '#E08A8A', '#7AB0C0', '#E8B070'][i % 4]], tod * .9); g.fillRect(x, 330 - h, w, h); x += w + 4; }
  // photo frame + plant
  fillRR(g, 1330, 230, 80, 100, 6, mix3(['#6A5A4A', '#D8B890'], tod)); fillRR(g, 1340, 240, 60, 80, 3, mix3(['#3A4A6A', '#8AB0D0'], tod));
  g.fillStyle = mix3(['#2E4A3A', '#4F8A5A'], tod); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35 + Math.sin(t + i) * .03; g.beginPath(); g.ellipse(1470 + Math.cos(a) * 40, 280 + Math.sin(a) * 40, 34, 12, a, 0, 7); g.fill(); }
  fillRR(g, 1445, 290, 50, 40, 6, '#B5674A');
}
function poster(g, tod) { g.save(); g.translate(1640, 330); g.rotate(.03); fillRR(g, -120, -170, 240, 320, 6, mix3(['#5A4060', '#E8C27A'], tod));
  g.fillStyle = mix3(['#2A1E30', '#2A1E24'], tod); g.beginPath(); g.arc(0, -40, 80, 0, 7); g.fill(); g.fillStyle = mix3(['#7A4A5A', '#D0603E'], tod); g.beginPath(); g.arc(0, -40, 26, 0, 7); g.fill();
  g.font = '700 40px Caveat'; g.textAlign = 'center'; g.fillStyle = mix3(['#D8C8E0', '#2A1E24'], tod); g.fillText('vibes & blues', 0, 90); g.restore(); }
function bed(g, t, tod) {
  const fr = mix3(['#3A2A34', '#4A3440', '#8A5A48', '#A06A52'], tod); fillRR(g, 40, 760, 820, 230, 20, fr);
  const bl = mix3(['#3B4A78', '#4A5A8A', '#D88A6A', '#F2A27A'], tod), bl2 = mix3(['#2E3B66', '#3A4A78', '#C0735A', '#DA8C66'], tod);
  fillRR(g, 60, 700, 780, 130, 40, bl); g.fillStyle = bl2; for (let i = 0; i < 6; i++) fillRR(g, 90 + i * 125, 720, 60, 90, 20, bl2);
  fillRR(g, 70, 650, 220, 90, 36, mix3(['#C8C0D8', '#FFF4E4'], tod));
}
function floorRug(g, tod) { g.fillStyle = mix3(FLOOR, tod); g.fillRect(0, 880, W, 200); g.fillStyle = mix3(['#4A3450', '#D2735A'], tod); g.beginPath(); g.ellipse(960, 990, 520, 70, 0, 0, 7); g.fill();
  g.strokeStyle = mix3(['#6A4A70', '#F0A070'], tod); g.lineWidth = 6; g.beginPath(); g.ellipse(960, 990, 470, 55, 0, 0, 7); g.stroke(); }
function wall(g, tod) { const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, mix3(WALL2, tod)); gr.addColorStop(1, mix3(WALL, tod)); g.fillStyle = gr; g.fillRect(0, 0, W, 900); }
function room(g, t, tod, o = {}) {
  wall(g, tod); windowFrame(g, 260, 150, 560, 470, t, tod); curtains(g, 260, 150, 560, 470, t, tod); shelf(g, t, tod); poster(g, tod); floorRug(g, tod);
  if (o.notes) wallNotes(g, t, o.notes, tod); bed(g, t, tod);
}

// ---------------- the character (C80) with a soft lo-fi finish ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), SIL = mk(1400, 1800), slg = SIL.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, open: { lsh: -1.5, lel: -0.2, rsh: 1.5, rel: 0.2 },
  chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 }, shrug: { lsh: -1.1, lel: 1.3, rsh: 1.1, rel: -1.3 },
  flex: { lsh: -1.6, lel: -1.7, rsh: 1.6, rel: 1.7 }, thumbs: { lsh: 0.22, lel: -0.25, rsh: 1.2, rel: 1.6 }, pray: { lsh: 0.5, lel: 2.4, rsh: -0.5, rel: -2.4 },
};
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.e + .1 && !['intro'].includes(l.sec) && !(l.sec === 'outro' && l.i >= 1));
function groove(t, big = 1) { const ph = (t - BEATS[0]) / ((BEATS[BEATS.length - 1] - BEATS[0]) / (BEATS.length - 1)) * Math.PI;
  return { lsh: -0.5 * big + 0.35 * Math.sin(ph), lel: -1.2, rsh: 0.5 * big - 0.35 * Math.sin(ph), rel: 1.2, lhip: 0.18 * Math.sin(ph), lkn: 0.2, rhip: -0.18 * Math.sin(ph), rkn: -0.2, lean: 0.05 * Math.sin(ph * .5), bob: Math.abs(Math.sin(ph)) * 14 * big }; }
function hero(g, x, y, h, t, tod, o = {}) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.2;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 8) % 4] : 0, blink = o.blink ?? ((t % 4.1) > 3.95 ? 1 : 0);
  const ho = { set: 'day', turn: o.turn ?? 0.12, expr: o.expr || (sing ? 'grin' : 'smile'), mouth, blink, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 1100 });
  else { let p = o.pose || POSE.stand; if (p === 'groove') p = groove(t, o.big ?? 1); C80.body(chg, p, ho); }
  API_LW.v = 1; chg.restore();
  // lo-fi light: cool moonlight at night, warm lamp on one side, golden in the morning
  chg.save(); chg.globalCompositeOperation = 'source-atop';
  const gr = chg.createLinearGradient(0, 0, 1400, 0), night = 1 - clamp(tod / .5);
  gr.addColorStop(0, `rgba(70,90,170,${.30 * night + .05})`); gr.addColorStop(1, `rgba(255,150,80,${.18 * night + .12 * tod})`); chg.fillStyle = gr; chg.fillRect(0, 0, 1400, 1800);
  chg.fillStyle = `rgba(255,214,150,${.10 * tod})`; chg.fillRect(0, 0, 1400, 1800); chg.restore();
  slg.setTransform(1, 0, 0, 1, 0, 0); slg.globalCompositeOperation = 'source-over'; slg.clearRect(0, 0, 1400, 1800); slg.drawImage(CH, 0, 0); slg.globalCompositeOperation = 'source-in'; slg.fillStyle = INK; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over';
  const s = h / 1280; g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); g.rotate(o.rot || 0); g.scale(s, s); g.translate(-700, -1600);
  g.globalAlpha = .25; g.drawImage(SIL, 14, 18); g.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.drawImage(SIL, Math.cos(a) * 6, Math.sin(a) * 6); }
  g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- doodles (chalk-white line drawings) and floating thought bubbles ----------------
const DOO = {
  road: g => { g.beginPath(); g.moveTo(-60, 70); g.bezierCurveTo(-20, 20, 40, 30, 10, -10); g.bezierCurveTo(-20, -40, 20, -60, 30, -70); g.moveTo(-20, 70); g.bezierCurveTo(10, 30, 60, 30, 30, -10); g.bezierCurveTo(10, -35, 35, -55, 40, -70); g.stroke(); },
  sun: g => { g.beginPath(); g.arc(0, 0, 26, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 38, Math.sin(a) * 38); g.lineTo(Math.cos(a) * 56, Math.sin(a) * 56); g.stroke(); } },
  storm: g => { g.beginPath(); g.arc(-22, -6, 22, Math.PI * .9, Math.PI * 1.9); g.arc(10, -18, 26, Math.PI * 1.1, Math.PI * 2); g.arc(34, 2, 18, Math.PI * 1.4, Math.PI * .5); g.lineTo(-30, 16); g.arc(-30, 0, 16, Math.PI * .5, Math.PI * 1.2); g.stroke(); g.beginPath(); g.moveTo(4, 22); g.lineTo(-8, 44); g.lineTo(6, 44); g.lineTo(-6, 68); g.stroke(); },
  crown: g => { g.beginPath(); g.moveTo(-50, 30); g.lineTo(-56, -26); g.lineTo(-26, 4); g.lineTo(0, -40); g.lineTo(26, 4); g.lineTo(56, -26); g.lineTo(50, 30); g.closePath(); g.stroke(); },
  heart: g => { g.beginPath(); g.moveTo(0, 36); g.bezierCurveTo(-60, -4, -30, -52, 0, -18); g.bezierCurveTo(30, -52, 60, -4, 0, 36); g.stroke(); },
  star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + i * Math.PI / 5; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); },
  note: g => { g.beginPath(); g.ellipse(-14, 30, 16, 11, -.4, 0, 7); g.moveTo(0, 26); g.lineTo(0, -40); g.lineTo(34, -30); g.lineTo(34, -12); g.stroke(); },
  house: g => { g.beginPath(); g.moveTo(-46, 40); g.lineTo(-46, -6); g.lineTo(0, -46); g.lineTo(46, -6); g.lineTo(46, 40); g.closePath(); g.rect(-12, 10, 24, 30); g.stroke(); },
  plate: g => { g.beginPath(); g.ellipse(0, 18, 60, 18, 0, 0, 7); g.moveTo(-34, 10); g.quadraticCurveTo(0, -40, 34, 10); g.stroke(); },
  gift: g => { g.beginPath(); g.rect(-40, -14, 80, 56); g.rect(-46, -30, 92, 18); g.moveTo(0, -30); g.lineTo(0, 42); g.moveTo(0, -30); g.bezierCurveTo(-30, -60, -40, -30, 0, -30); g.bezierCurveTo(40, -30, 30, -60, 0, -30); g.stroke(); },
  check: g => { g.beginPath(); g.moveTo(-36, 0); g.lineTo(-10, 28); g.lineTo(40, -30); g.stroke(); },
  q: g => { g.beginPath(); g.arc(0, -16, 24, Math.PI * 1.1, Math.PI * .45); g.lineTo(2, 22); g.stroke(); g.beginPath(); g.arc(2, 44, 3, 0, 7); g.fill(); },
  photo: g => { g.beginPath(); g.rect(-46, -36, 92, 72); g.moveTo(-40, 26); g.lineTo(-12, -6); g.lineTo(8, 14); g.lineTo(22, 2); g.lineTo(40, 22); g.stroke(); g.beginPath(); g.arc(20, -16, 8, 0, 7); g.stroke(); },
  people: g => { for (const [x, s] of [[-30, 1], [0, 1.2], [30, 1]]) { g.beginPath(); g.arc(x, -18 * s, 12 * s, 0, 7); g.moveTo(x - 18 * s, 34); g.quadraticCurveTo(x, -8 * s, x + 18 * s, 34); g.stroke(); } },
  hands: g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, 40); g.lineTo(s * 6, -30); g.quadraticCurveTo(s * 6, -46, s * 22, -40); g.lineTo(s * 40, 10); g.lineTo(s * 34, 40); g.stroke(); } },
  clock: g => { g.beginPath(); g.arc(0, 0, 44, 0, 7); g.moveTo(0, 0); g.lineTo(0, -28); g.moveTo(0, 0); g.lineTo(20, 8); g.stroke(); },
  run: g => { g.beginPath(); g.arc(8, -42, 10, 0, 7); g.moveTo(4, -30); g.lineTo(-6, 6); g.lineTo(-30, 34); g.moveTo(-6, 6); g.lineTo(18, 18); g.lineTo(14, 44); g.moveTo(0, -20); g.lineTo(-28, -12); g.moveTo(0, -20); g.lineTo(26, -2); g.stroke(); },
  scale: g => { g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 40); g.moveTo(-50, -26); g.lineTo(50, -26); g.moveTo(-50, -26); g.lineTo(-64, 6); g.lineTo(-36, 6); g.closePath(); g.moveTo(50, -26); g.lineTo(36, 6); g.lineTo(64, 6); g.closePath(); g.moveTo(-24, 40); g.lineTo(24, 40); g.stroke(); },
};
function doodle(g, kind, x, y, s, t, t0, o = {}) {
  const k = eout(pr(t, t0, .5)); if (k <= 0) return; const fl = Math.sin((t + x) * 1.3) * 6;
  g.save(); g.translate(x, y + fl * (o.float ?? 1) - (1 - k) * 20); g.rotate(o.rot || 0); g.scale(s / 60 * (o.flip ? -1 : 1), s / 60); g.globalAlpha = k * (o.a ?? 1);
  g.strokeStyle = o.col || '#FFF6E8'; g.fillStyle = o.col || '#FFF6E8'; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 6; DOO[kind](g); g.restore();
}
function bubble(g, x, y, r, kind, t, t0, o = {}) {
  const k = back(pr(t, t0, .55)); if (k <= 0) return; const fl = Math.sin(t * 1.1 + x * .01) * 8;
  g.save(); g.translate(x, y + fl); g.scale(k, k); g.fillStyle = o.fill || 'rgba(255,246,232,.16)'; g.strokeStyle = 'rgba(255,246,232,.75)'; g.lineWidth = 4;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.restore();
  if (o.tail) { for (const [dx, dy, rr2, d] of [[o.tail[0] * .35, o.tail[1] * .35, 12, .1], [o.tail[0] * .65, o.tail[1] * .65, 8, .05]]) { const kk = eout(pr(t, t0 - d, .3)); g.fillStyle = 'rgba(255,246,232,.5)'; g.beginPath(); g.arc(x + dx, y + dy, rr2 * kk, 0, 7); g.fill(); } }
  if (kind) doodle(g, kind, x, y + fl * 0, r * .9, t, t0 + .15, { float: 0, col: o.col });
}
// handwritten sticky notes on the wall
function note(g, txt, x, y, rot, col, t, t0, o = {}) {
  const k = back(pr(t, t0, .45)); if (k <= 0) return; const w = o.w || 300, h = o.h || 150;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-36, -h / 2 - 12, 72, 24); // tape
  g.font = `700 ${o.size || 50}px Caveat`; g.fillStyle = '#2A1E24'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = txt.split('\n'); lines.forEach((ln, i) => g.fillText(ln, 0, (i - (lines.length - 1) / 2) * (o.size || 50) * 1.05)); g.restore();
}
const NOTE_COLS = ['#FFE58A', '#FFB4A2', '#B8E3C8', '#B9D7FF', '#FFD0E6'];
function wallNotes(g, t, list, tod) { list.forEach(([txt, x, y, rot, ci, t0, o]) => note(g, txt, x, y, rot, mixC(NOTE_COLS[ci % 5], '#3A3A5A', .45 * (1 - clamp(tod / .5))), t, t0, o || {})); }
function hand(g, txt, x, y, size, col, t, t0, o = {}) {
  const k = pr(t, t0, o.d || .6); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.font = `700 ${size}px Caveat`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  const tw = g.measureText(txt).width; const x0 = o.align === 'left' ? 0 : -tw / 2;
  if (o.card) { g.globalAlpha = Math.min(1, k * 3) * .55; fillRR(g, x0 - 36, -size * .62, tw + 72, size * 1.24, size * .5, '#1E1628'); g.globalAlpha = 1; }
  g.beginPath(); g.rect(x0 - 20, -size, (tw + 40) * eout(k), size * 2); g.clip();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillText(txt, 3, 4); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
}

// ---------------- views ----------------
// every view takes a spec a = { t0, hero: {...}, b: [[x,y,r,kind,delay,{tail}]], d: [[kind,x,y,s,delay,o]], n: [[txt,x,y,rot,colIdx,delay,o]], h: [[txt,x,y,size,col,delay,o]], fx }
const V = {};
const cam = (g, z, cx, cy) => { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); };
function extras(g, t, a, tod) {
  (a.d || []).forEach(([kind, x, y, s, dl, o]) => doodle(g, kind, x, y, s, t, a.t0 + dl, o || {}));
  (a.b || []).forEach(([x, y, r, kind, dl, o]) => bubble(g, x, y, r, kind, t, a.t0 + dl, o || {}));
  (a.n || []).forEach(([txt, x, y, rot, ci, dl, o]) => note(g, txt, x, y, rot, NOTE_COLS[ci % 5], t, a.t0 + dl, o || {}));
  (a.h || []).forEach(([txt, x, y, size, col, dl, o]) => hand(g, txt, x, y, size, col, t, a.t0 + dl, o || {}));
  if (a.fx) a.fx(g, t, t - a.t0, a, tod);
}
// wide room: hero at the desk (bust behind it), standing on the rug, or in bed
V.room = (g, t, k, a) => {
  const tod = TOD(t), z = (a.z || 1) + (a.zoom ?? .02) * k / 6, cx = a.cx || 960, cy = a.cy || 540;
  g.save(); cam(g, z, cx + (a.pan || 0) * k, cy); room(g, t, tod, { notes: a.wall });
  const hp = a.hero || { at: 'desk' };
  if (hp.at === 'bed') { hero(g, 300, 1010, 640, t, tod, { mode: 'bust', turn: .3, rot: -.12, ...hp }); bedBlanket(g, t, tod); }
  else if (hp.at === 'floor') hero(g, hp.x || 960, 1000, hp.h || 780, t, tod, hp);
  else if (hp.at !== 'none') { g.save(); g.beginPath(); g.rect(0, 0, W, 712); g.clip(); hero(g, hp.x || 1420, 1160, 880, t, tod, { mode: 'bust', turn: -.12, ...hp }); g.restore(); }
  desk(g, t, tod); lampGlow(g, 1715, 520, t, tod); sunBeam(g, tod);
  extras(g, t, a, tod); g.restore();
};
function bedBlanket(g, t, tod) { const bl = mix3(['#3B4A78', '#4A5A8A', '#D88A6A', '#F2A27A'], tod); fillRR(g, 40, 820, 820, 180, 40, bl); fillRR(g, 40, 940, 820, 60, 20, mix3(['#3A2A34', '#A06A52'], tod)); }
// clock close-up on the desk
V.clock = (g, t, k, a) => {
  const tod = TOD(t); g.fillStyle = mix3(WALL2, tod); g.fillRect(0, 0, W, H); const z = 1.04 + .02 * k / 3;
  g.save(); cam(g, z, 960, 540); g.fillStyle = mix3(['#4A3236', '#B67650'], tod); g.fillRect(0, 760, W, 320);
  fillRR(g, 560, 340, 800, 420, 50, '#1D1A22'); fillRR(g, 600, 380, 720, 340, 30, '#120F16');
  g.font = '900 230px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FF8A5B'; g.shadowColor = '#FF5A2B'; g.shadowBlur = 40;
  const txt = clockText(t); g.fillText(txt, 960, 545); g.shadowBlur = 0; g.font = '900 54px Nunito'; g.fillText('AM', 1240, 450);
  lampGlow(g, 1600, 300, t, tod, 700); extras(g, t, a, tod); g.restore();
};
// close on the hero (bust) with the window behind: thoughts, singing to us
V.close = (g, t, k, a) => {
  const tod = TOD(t); wall(g, tod); const z = 1 + .03 * k / 4;
  g.save(); cam(g, z, 960, 540); windowFrame(g, a.wx ?? 120, 120, 640, 560, t, tod); curtains(g, a.wx ?? 120, 120, 640, 560, t, tod);
  hero(g, a.hx || 1220, 1430, 1350, t, tod, { mode: 'bust', turn: -.1, ...(a.hero || {}) }); lampGlow(g, 1800, 300, t, tod, 800);
  if (tod > .45) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .12 * clamp((tod - .45) / .4); g.fillStyle = '#FFD9A0'; g.fillRect(0, 0, W, H); g.restore(); }
  extras(g, t, a, tod); g.restore();
};
// at the window: hero standing, looking out at the sky (full body, from inside)
V.window = (g, t, k, a) => {
  const tod = TOD(t); wall(g, tod); const z = 1.02 + .03 * k / 4;
  g.save(); cam(g, z, 960, 540); windowFrame(g, 360, 70, 1200, 760, t, tod); curtains(g, 360, 70, 1200, 760, t, tod);
  g.fillStyle = mix3(FLOOR, tod); g.fillRect(0, 900, W, 180); sunBeam(g, tod, 700, 900);
  hero(g, a.hx || 960, 1060, 900, t, tod, { pose: POSE.stand, ...(a.hero || {}) }); extras(g, t, a, tod); g.restore();
};
// notes wall close-up: the chorus written on sticky notes; hero grooving in front (lower right)
V.wall = (g, t, k, a) => {
  const tod = TOD(t); wall(g, tod); g.save(); cam(g, 1.02 + .02 * k / 4, 960, 540);
  for (const [txt, x, y, rot, ci, t0, o] of (a.wallAll || [])) note(g, txt, x, y, rot, NOTE_COLS[ci % 5], t, t0, o || {});
  if (a.hero) hero(g, a.hero.x || 1560, 1240, 1100, t, tod, { mode: 'bust', ...a.hero });
  sunBeam(g, tod, 200, 900); extras(g, t, a, tod); g.restore();
};
// dance: wide room, rug as a dance floor, music notes and light dots on the beat
V.dance = (g, t, k, a) => {
  const tod = TOD(t), z = 1.12; g.save(); cam(g, z, 960, 600); room(g, t, tod, { notes: a.wall }); desk(g, t, tod); lampGlow(g, 1715, 520, t, tod); sunBeam(g, tod);
  const p = pulse(t); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const R = rng(i + 40), x = 200 + R() * 1500, y = 150 + R() * 600; g.fillStyle = `rgba(255,${180 + R() * 60},${120 + R() * 80},${.10 + .25 * p * R()})`; g.beginPath(); g.arc(x, y, 30 + R() * 40, 0, 7); g.fill(); } g.restore();
  hero(g, a.hx || 960, 1010, 800, t, tod, { pose: 'groove', expr: 'grin', mouth: a.mouth, big: a.big ?? 1.1, ...(a.hero || {}) });
  for (let i = 0; i < 6; i++) { const ph = ((t - a.t0) * .35 + i / 6) % 1, x = 1110 + Math.sin(i * 2 + ph * 5) * 120 - ph * 300 * (i % 2 ? 1 : -1); doodle(g, 'note', x, 560 - ph * 420, 40, t, a.t0 - 1, { a: Math.sin(ph * Math.PI), float: 0, col: ['#FFE58A', '#FFB4A2', '#B8E3C8'][i % 3] }); }
  extras(g, t, a, tod); g.restore();
};
// title / credits: window with words written in the glass fog
V.title = (g, t, k, a) => {
  const tod = TOD(t), z = lerp(1.6, 1.0, eio(pr(t, a.t0, 22))), cy = lerp(380, 540, eio(pr(t, a.t0, 22)));
  g.save(); cam(g, z, lerp(560, 960, eio(pr(t, a.t0, 22))), cy); room(g, t, tod); g.save(); g.beginPath(); g.rect(0, 0, W, 712); g.clip(); hero(g, 1420, 1160, 880, t, tod, { mode: 'bust', turn: -.12, expr: 'smile', mouth: false }); g.restore(); desk(g, t, tod); lampGlow(g, 1715, 520, t, tod); g.restore();
  extras(g, t, a, tod);
};
V.credits = (g, t, k, a) => {
  const tod = TOD(t); g.save(); cam(g, 1.0, 960, 540); room(g, t, tod); desk(g, t, tod); sunBeam(g, tod); hero(g, 560, 1030, 760, t, tod, { pose: t > 255 ? POSE.up : POSE.wave, expr: 'grin', mouth: false }); g.restore();
  extras(g, t, a, tod);
};

// ---------------- shot plan, one spec per sung line ----------------
const Y = '#FFF6E8', OR = '#FFB36B';
const chorusWall = (t0s, round) => [
  ['Do your best', 470, 250, -.05, 0, t0s[0]], ['& leave\nthe rest', 790, 280, .04, 1, t0s[0] + 1.3, { h: 170 }],
  ['Everything go\neventually set', 560, 520, .03, 2, t0s[1], { w: 360, h: 170 }],
  ['No use tomorrow\nspoil today', 960, 520, -.04, 3, t0s[2], { w: 380, h: 170, size: 46 }],
  ['Wetin go be\ngo find him way', 1160, 270, .05, 4, t0s[3], { w: 360, h: 170, size: 46 }],
];
function chorus(lines, round) {
  const t0s = lines.map(l => l.t0); const wallAll = chorusWall(t0s, round), late = round % 2 === 1;
  const walls = { wallAll, hero: { x: 1600, turn: -.25, expr: 'grin' } };
  return [
    { v: 'wall', ...walls, d: [['heart', 1280, 140, 40, .6]] },
    { v: 'wall', ...walls },
    { v: 'wall', ...walls, d: [['clock', 300, 760, 46, .3]] },
    { v: 'wall', ...walls, d: [['road', 300, 300, 60, .3]] },
    { v: 'dance', h: [['easy... easy...', 960, 230, 110, Y, 0]], big: 1.2 },
    { v: 'close', hero: { expr: 'grin' }, h: [['take am easy', 520, 820, 96, OR, .2]], d: [['heart', 300, 330, 60, .5], ['note', 700, 260, 44, .7]] },
    { v: 'dance', hx: late ? 700 : 1200, h: [['easy... easy...', late ? 1250 : 640, 230, 110, Y, 0]], big: 1.4 },
    { v: 'room', hero: { at: 'bed', expr: 'smile' }, h: [["life no suppose hard like this", 960, 140, 76, Y, .2]], d: [['sun', 1240, 470, 50, .8]] },
  ];
}
const PLAN = {
  verse1: [
    { v: 'room', hero: { at: 'desk', expr: 'smile' }, zoom: .05, d: [['star', 400, 260, 26, .5, { col: '#FFE58A' }]] },
    { v: 'clock' },
    { v: 'close', hero: { look: -.6 }, b: [[760, 300, 120, 'photo', .1, { tail: [300, 300] }], [500, 180, 90, 'people', .7], [300, 380, 70, 'house', 1.2]] },
    { v: 'close', hero: { look: -.6 }, b: [[700, 260, 150, 'road', .1, { tail: [360, 320] }]], h: [['the journey', 700, 470, 70, Y, .5]] },
    { v: 'room', hero: { at: 'desk', expr: 'grin' }, n: [['na play!', 1240, 420, .08, 0, 1.2, { w: 220, h: 110, size: 54 }]], d: [['q', 1240, 300, 40, .3]] },
    { v: 'close', b: [[480, 280, 130, 'sun', .1, { col: '#FFE58A' }], [820, 330, 130, 'storm', 1.3, { col: '#B9D7FF' }]], h: [['rosy', 480, 460, 64, '#FFE58A', .4], ['crazy', 820, 510, 64, '#B9D7FF', 1.6]] },
    { v: 'window', hero: { pose: POSE.stand, look: 0, turn: 0 }, fx: (g, t, k) => { const kk = pr(k, .4, 1.2); if (kk > 0 && kk < 1) { g.save(); g.strokeStyle = `rgba(255,250,230,${Math.sin(kk * Math.PI)})`; g.lineWidth = 4; g.beginPath(); g.moveTo(600 + kk * 600, 160 + kk * 160); g.lineTo(560 + kk * 600, 140 + kk * 160); g.stroke(); g.restore(); } } },
    { v: 'window', hero: { pose: POSE.thumbs, expr: 'grin' }, h: [['e go dey OK', 960, 190, 110, Y, .6]], d: [['check', 1400, 330, 50, 1.2, { col: '#B8E3C8' }]] },
  ],
  pre: [
    { v: 'room', hero: { at: 'desk', expr: 'smile' }, n: [['worry', 1250, 420, -.06, 3, .1, { w: 200, h: 110 }]], fx: (g, t, k) => { if (k > 1.2) { const kk = eout(pr(k, 1.2, .6)); g.save(); g.translate(1250, 420 + kk * 500); g.rotate(kk * 4); g.scale(1 - kk * .6, 1 - kk * .6); g.fillStyle = '#B9D7FF'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.restore(); } } },
    { v: 'dance', h: [['enjoy & merry', 960, 220, 100, OR, .2]], big: .9 },
    { v: 'close', hero: { expr: 'smile' }, b: [[600, 260, 110, 'run', .1, { tail: [400, 320] }], [360, 420, 80, 'clock', .8]], h: [['try & try', 600, 470, 66, Y, .5]] },
    { v: 'window', hero: { pose: POSE.open, expr: 'grin', look: 0 }, d: [['crown', 960, 200, 90, .8, { col: '#FFE58A' }]], fx: (g, t, k) => { const kk = pr(k, .8, 1.5); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(960, 220, 0, 960, 220, 380); gr.addColorStop(0, `rgba(255,220,140,${.45 * kk})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(560, -160, 800, 760); g.restore(); } },
  ],
  verse2: [
    { v: 'close', b: [[400, 260, 70, 'q', .1], [620, 200, 80, 'storm', .3], [820, 320, 70, 'clock', .5]], fx: (g, t, k) => { if (k > 1.4) { const kk = pr(k, 1.4, .3); g.save(); g.globalAlpha = 1 - kk; g.fillStyle = 'rgba(255,255,255,.6)'; for (const [x, y] of [[400, 260], [620, 200], [820, 320]]) { g.beginPath(); g.arc(x, y, 90 + kk * 60, 0, 7); g.fill(); } g.restore(); } } },
    { v: 'room', hero: { at: 'floor', pose: POSE.flex, expr: 'grin', x: 960 }, h: [['no shaking!', 960, 190, 100, OR, .9]] },
    { v: 'window', hero: { pose: POSE.open, look: 0, turn: 0 }, fx: (g, t, k) => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .22; g.strokeStyle = `rgba(255,220,150,${.10 * pr(k, .2, 1)})`; g.lineWidth = 40; g.beginPath(); g.moveTo(960 + (i - 3) * 60, 60); g.lineTo(960 + Math.cos(a + Math.PI) * -700, 120 + Math.sin(a + Math.PI) * -900); g.stroke(); } g.restore(); } },
    { v: 'close', hero: { expr: 'grin' }, b: [[520, 260, 110, 'gift', .2, { tail: [500, 320] }], [800, 360, 80, 'check', 1.2, { col: '#B8E3C8' }]] },
    { v: 'close', b: [[620, 280, 120, 'plate', .1, { tail: [400, 300] }]], h: [['belle full?', 620, 470, 70, Y, .6]] },
    { v: 'window', hero: { pose: POSE.pray, expr: 'smile', look: 0 }, h: [['thank You', 960, 180, 110, '#FFE58A', .5]], d: [['heart', 1420, 300, 50, 1.1, { col: '#FFB4A2' }]] },
  ],
  bridge: [
    { v: 'room', hero: { at: 'desk', expr: 'smile' }, n: [['want:\ncar, house,\nmore...', 1240, 400, -.05, 4, .1, { w: 240, h: 200, size: 44 }]] },
    { v: 'room', hero: { at: 'desk', expr: 'grin' }, n: [['need:\nfood ✓ home ✓\nfamily ✓', 1240, 400, .05, 2, .1, { w: 260, h: 200, size: 44 }]] },
    { v: 'close', b: [[600, 270, 120, 'run', .1, { tail: [420, 320] }], [380, 430, 80, 'clock', .5], [840, 420, 80, 'clock', .8]] },
    { v: 'window', hero: { pose: POSE.shrug, expr: 'smile' }, d: [['q', 640, 260, 70, .5, { col: Y }], ['scale', 1300, 280, 70, 1.0]], h: [['after this life?', 960, 160, 90, Y, .8, { card: 1 }]] },
  ],
  outro: [
    { v: 'window', hero: { pose: POSE.stand, expr: 'smile', look: 0 }, h: [['things go set...', 960, 180, 110, '#FFE58A', .4, { card: 1 }]] },
  ],
};
const LINES = TM.lines, byS = s => LINES.filter(l => l.sec === s);
const SHOTS = [];
SHOTS.push({ t0: 0, v: 'title', a: { t0: 0, h: [['take am easy', 960, 420, 190, '#FFF6E8', 3.0, { d: 1.4 }], ['vibes and blues', 960, 600, 64, '#FFB36B', 6.8], ['metheues', 960, 690, 70, '#FFE58A', 9.0]],
  fx: (g, t, k) => { byS('intro').slice(2, 8).forEach((l, i) => hand(g, 'easy...', 360 + i * 240, 860 + (i % 2) * 40, 60, '#FFF6E8', t, l.t0, { d: .4, rot: (i % 2 - .5) * .1 })); } } });
SHOTS.push({ t0: 23.9, v: 'dance', a: { t0: 23.9, h: [['GIDDEM!', 960, 220, 150, '#FFB36B', 0]], mouth: false } });
SHOTS.push({ t0: 36.0, v: 'clock', a: { t0: 36.0 } });
SHOTS.push({ t0: 41.5, v: 'room', a: { t0: 41.5, hero: { at: 'desk', expr: 'smile', mouth: false }, zoom: .06 } });
const add = (sec, specs) => byS(sec).forEach((l, i) => { const s = specs[i]; if (s) SHOTS.push({ t0: Math.max(0, l.t0 - .15), v: s.v, a: { ...s, t0: l.t0 } }); });
add('verse1', PLAN.verse1); add('pre', PLAN.pre);
const c1 = byS('chorus1'), c2 = byS('chorus2');
[c1.slice(0, 8), c1.slice(8), c2.slice(0, 8), c2.slice(8)].forEach((ls, r) => { const specs = chorus(ls, r); ls.forEach((l, i) => {
  if (i > 0 && i < 4) return; // the notes wall stays up for the first four lines
  SHOTS.push({ t0: Math.max(0, l.t0 - .15), v: specs[i].v, a: { ...specs[i], t0: l.t0 } }); }); });
SHOTS.push({ t0: 136.6, v: 'dance', a: { t0: 136.6, mouth: false, hx: 760, big: 1.3 } });
SHOTS.push({ t0: 141.2, v: 'window', a: { t0: 141.2, hero: { pose: 'groove', expr: 'grin', mouth: false } } });
add('verse2', PLAN.verse2); add('bridge', PLAN.bridge);
SHOTS.push({ t0: 227.2, v: 'dance', a: { t0: 227.2, mouth: false, big: 1.4, h: [['easy...', 960, 220, 120, Y, .3]] } });
SHOTS.push({ t0: 233.4, v: 'dance', a: { t0: 233.4, mouth: false, hx: 1250, big: 1.2 } });
add('outro', PLAN.outro);
SHOTS.push({ t0: 248.2, v: 'credits', a: { t0: 248.2, h: [['vibes and blues', 1300, 420, 90, '#FFB36B', .3, { card: 1 }], ['metheues', 1300, 560, 130, '#FFE58A', 2.5, { card: 1 }], ['metheues music', 1300, 700, 80, '#FFF6E8', 5.8, { card: 1 }]] } });
SHOTS.sort((a, b) => a.t0 - b.t0);
SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
// chorus wall shots run across lines 0-3 of each round
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); g.fillStyle = mix3(FLOOR, TOD(t)); g.fillRect(0, 0, W, H); V[sh.v](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyric caption ----------------
function lyric(g, t) {
  const l = LINES.find(l => t >= l.t0 - .1 && t < l.t1); if (!l || l.sec === 'intro' || (l.sec === 'outro' && l.i >= 1)) return;
  const a = Math.min(pr(t, l.t0 - .1, .2), 1 - pr(t, l.t1 - .2, .2)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = '900 40px Nunito'; const tw = g.measureText(l.text).width;
  fillRR(g, W / 2 - tw / 2 - 30, 990, tw + 60, 60, 30, 'rgba(20,16,30,.62)'); g.fillStyle = '#FFF6E8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, W / 2, 1021); g.restore();
}

function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], fade = .5, k = (t - sh.t0) / fade;
  if (i > 0 && k < 1) { pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); drawShot(g, sh, t); g.globalAlpha = 1 - eio(k); g.drawImage(PREV, 0, 0); g.globalAlpha = 1; }
  else drawShot(g, sh, t);
  lyric(g, t);
  // lo-fi finish: grain, soft vignette, a gentle warm lift
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .12; g.fillStyle = GRAINP; g.translate((Math.floor(t * 12) * 37) % 512, (Math.floor(t * 12) * 91) % 512); g.fillRect(-512, -512, W + 1024, H + 1024); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(20,10,30,0)'); vg.addColorStop(1, 'rgba(20,10,30,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const f = Math.min(pr(t, 0, 1.2), 1 - pr(t, DUR - 3, 2.8)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.NOTES = LINES.map(l => ({ t0: l.t0, t1: l.t1, s: l.text })); window.SHOTS = SHOTS;
Promise.all(['700 60px Caveat', '900 40px Nunito'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
