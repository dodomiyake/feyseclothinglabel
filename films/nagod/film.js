// NA GOD · Metheues — Ankara paper-cut music video · 1920×1080 · window.render(t) is deterministic
// Layered cut paper with wax-print patterns; the singer is a cut-out of the cel character (char80.js).
'use strict';
(() => {
const W = 1920, H = 1080;
const TM = window.TIMING, DUR = TM.dur, BP = 60 / TM.bpm, PH0 = TM.beats[0];
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const beatI = t => Math.floor((t - PH0) / BP);
const pulse = t => Math.exp(-(((t - PH0) % BP + BP) % BP) * 7);              // kick envelope, 1 on each beat
const swayB = (t, f = 1) => Math.sin((t - PH0) / BP * Math.PI * f);

// ---------------- Ankara palette + wax-print pattern tiles ----------------
const C = { indigo: '#22306E', navy: '#151B45', orange: '#EE7F22', tang: '#F4A33A', magenta: '#C0245E', berry: '#7C1846', mustard: '#E9B52C',
  gold: '#F3C64A', teal: '#0F8577', emerald: '#2E9A4E', leaf: '#6CB648', cream: '#F7E9CC', sand: '#E9D2A6', brown: '#5B3220', choc: '#3A1E14',
  red: '#D23A2A', sky: '#58B6D8', blush: '#F2A08C', ink: '#2A160F', violet: '#5B3A8E', night: '#1A1640' };
const PAT = {};
function pattern(kind, a, b, c3, size = 120) {
  const key = [kind, a, b, c3, size].join(); if (PAT[key]) return PAT[key];
  const tile = mk(size, size), g = tile.getContext('2d'), s = size; g.fillStyle = a; g.fillRect(0, 0, s, s);
  g.fillStyle = b; g.strokeStyle = b; g.lineWidth = s * 0.06;
  if (kind === 'rings') { for (const [x, y] of [[s / 2, s / 2], [0, 0], [s, 0], [0, s], [s, s]]) for (const [r, col] of [[s * .42, b], [s * .3, c3], [s * .18, b], [s * .07, c3]]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  else if (kind === 'diamond') { g.fillStyle = b; g.beginPath(); g.moveTo(s / 2, s * .06); g.lineTo(s * .94, s / 2); g.lineTo(s / 2, s * .94); g.lineTo(s * .06, s / 2); g.fill(); g.fillStyle = c3; g.beginPath(); g.moveTo(s / 2, s * .3); g.lineTo(s * .7, s / 2); g.lineTo(s / 2, s * .7); g.lineTo(s * .3, s / 2); g.fill(); }
  else if (kind === 'dots') { g.fillStyle = b; for (const [x, y] of [[s / 4, s / 4], [s * .75, s * .75]]) { g.beginPath(); g.arc(x, y, s * .16, 0, 7); g.fill(); } g.fillStyle = c3; for (const [x, y] of [[s * .75, s / 4], [s / 4, s * .75]]) { g.beginPath(); g.arc(x, y, s * .08, 0, 7); g.fill(); } }
  else if (kind === 'leaf') { for (const [x, y, r] of [[s / 2, s / 2, 0.8], [0, 0, 0.8], [s, 0, -0.8], [0, s, -0.8], [s, s, 0.8]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = b; g.beginPath(); g.ellipse(0, 0, s * .34, s * .14, 0, 0, 7); g.fill(); g.fillStyle = c3; g.beginPath(); g.ellipse(0, 0, s * .16, s * .05, 0, 0, 7); g.fill(); g.restore(); } }
  else if (kind === 'zig') { g.lineWidth = s * .09; g.lineJoin = 'miter'; for (const [y, col] of [[s * .25, b], [s * .75, c3]]) { g.strokeStyle = col; g.beginPath(); for (let i = 0; i <= 4; i++) g.lineTo(i * s / 4, y + (i % 2 ? -s * .12 : s * .12)); g.stroke(); } }
  else if (kind === 'sun') { g.fillStyle = b; g.beginPath(); g.arc(s / 2, s / 2, s * .2, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; g.save(); g.translate(s / 2, s / 2); g.rotate(an); g.fillStyle = i % 2 ? b : c3; g.beginPath(); g.moveTo(-s * .05, -s * .24); g.lineTo(0, -s * .46); g.lineTo(s * .05, -s * .24); g.fill(); g.restore(); } g.fillStyle = c3; g.beginPath(); g.arc(s / 2, s / 2, s * .09, 0, 7); g.fill(); }
  return (PAT[key] = ctx.createPattern(tile, 'repeat'));
}
// paper grain, applied once per frame
const GRAIN = mk(512, 512); { const g = GRAIN.getContext('2d'), im = g.createImageData(512, 512), R = rng(5);
  for (let i = 0; i < im.data.length; i += 4) { const v = 200 + R() * 55; im.data[i] = v; im.data[i + 1] = v * 0.97; im.data[i + 2] = v * 0.92; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  g.globalAlpha = 0.25; g.strokeStyle = '#8a7a66'; g.lineWidth = 0.7; for (let i = 0; i < 260; i++) { const x = R() * 512, y = R() * 512, a = R() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); } }
const GRAINP = ctx.createPattern(GRAIN, 'repeat');

// ---------------- cut-paper primitive: lifted shadow, flat fill, optional wax print, cut edge ----------------
function paper(g, path, fill, o = {}) {
  const d = o.depth ?? 6;
  g.save(); g.beginPath(); path(g);
  if (d > 0) { g.shadowColor = 'rgba(45,20,8,.38)'; g.shadowBlur = d * 2.2; g.shadowOffsetX = d * 0.7; g.shadowOffsetY = d * 1.3; }
  g.fillStyle = fill; g.fill(); g.shadowColor = 'transparent';
  if (o.pat) { g.save(); const p = o.pat; if (o.pscale || o.prot) p.setTransform(new DOMMatrix().translate(o.px || 0, o.py || 0).rotate(o.prot || 0).scale(o.pscale || 1)); else p.setTransform(new DOMMatrix().translate(o.px || 0, o.py || 0));
    g.globalAlpha = o.palpha ?? 1; g.fillStyle = p; g.fill(); g.restore(); }
  if (o.edge !== false) { g.lineWidth = o.edgeW ?? 2; g.strokeStyle = o.edge || 'rgba(255,248,232,.55)'; g.stroke(); }
  g.restore();
}
const P = {   // path builders (add sub-paths)
  rect: (x, y, w, h) => g => g.rect(x, y, w, h),
  circ: (x, y, r) => g => g.arc(x, y, r, 0, Math.PI * 2),
  ell: (x, y, rx, ry, a = 0) => g => g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2),
  poly: pts => g => { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); },
  blob(x, y, r, seed, n = 14, j = 0.12) { const R = rng(seed), pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (1 + (R() - .5) * j * 2); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } return P.poly(pts); },
  hill(y, amp, seed, w = W, x0 = 0, step = 60) { const R = rng(seed), pts = [[x0 - 40, H + 40]]; for (let x = x0 - 40; x <= x0 + w + 60; x += step) pts.push([x, y - Math.sin(x * 0.004 + seed) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.35 + (R() - .5) * 6]); pts.push([x0 + w + 60, H + 40]); return P.poly(pts); },
  torn(x, y, w, h, seed, amp = 6) { const R = rng(seed), pts = []; for (let i = 0; i <= w; i += 22) pts.push([x + i, y + (R() - .5) * amp]); for (let i = w; i >= 0; i -= 22) pts.push([x + i, y + h + (R() - .5) * amp]); return P.poly(pts); },
  star(x, y, r, n = 5, k = 0.45, rot = -Math.PI / 2) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * k : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } return P.poly(pts); },
};
// cut-out lettering: each letter a paper piece that drops in
function cutWord(g, s, x, y, size, fill, t, t0, o = {}) {
  if (t < t0) return; g.save(); g.font = `${size}px 'Lilita One'`; g.textBaseline = 'alphabetic';
  const ws = [...s].map(ch => g.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0) + (s.length - 1) * (o.sp ?? 4);
  let cx = o.align === 'left' ? x : o.align === 'right' ? x - tw : x - tw / 2; const R = rng(o.seed || 7);
  [...s].forEach((ch, i) => {
    const k = pr(t, t0 + i * (o.stag ?? 0.05), 0.35), rot = (R() - .5) * (o.wob ?? 0.12), dy = (1 - eout(k)) * -60;
    if (k > 0 && ch !== ' ') { g.save(); g.translate(cx + ws[i] / 2, y + dy); g.rotate(rot * (1 - eout(k) * 0.3)); g.scale(back(k), back(k)); g.globalAlpha *= clamp(k * 3);
      g.lineJoin = 'round'; g.shadowColor = 'rgba(45,20,8,.4)'; g.shadowBlur = 10; g.shadowOffsetX = 4; g.shadowOffsetY = 7;
      g.strokeStyle = o.rim || C.cream; g.lineWidth = size * 0.14; g.strokeText(ch, -ws[i] / 2, 0); g.shadowColor = 'transparent';
      g.fillStyle = Array.isArray(fill) ? fill[i % fill.length] : fill; g.fillText(ch, -ws[i] / 2, 0); g.restore(); }
    cx += ws[i] + (o.sp ?? 4);
  });
  g.restore();
}

// ---------------- the singer as a paper cut-out ----------------
const CH = mk(1400, 1800), chg = CH.getContext('2d'), SIL = mk(1400, 1800), slg = SIL.getContext('2d');
const POSE = {
  stand: { lsh: 0.22, lel: -0.25, rsh: -0.22, rel: 0.25 }, up: { lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, point: { lsh: 0.22, lel: -0.25, rsh: 2.75, rel: 0.15 },
  open: { lsh: -1.6, lel: -0.2, rsh: 1.6, rel: 0.2 }, chest: { lsh: 0.22, lel: -0.25, rsh: 0.9, rel: 1.9 }, wave: { lsh: 0.22, lel: -0.25, rsh: 2.3, rel: 0.9 },
  D: [{ lsh: -2.6, lel: -0.3, rsh: 2.6, rel: 0.3 }, { lsh: -1.2, lel: -1.2, rsh: 2.4, rel: 0.6 }, { lsh: -2.4, lel: -0.6, rsh: 1.2, rel: 1.2 }, { lsh: -0.6, lel: -1.4, rsh: 0.6, rel: 1.4 }],
};
const singing = t => TM.lines.some(l => t >= l.t0 && t <= l.t1 && l.sec !== 'intro' && l.sec !== 'outro');
function singer(g, x, feetY, height, t, o = {}) {
  chg.setTransform(1, 0, 0, 1, 0, 0); chg.clearRect(0, 0, 1400, 1800); chg.save(); chg.translate(700, 620); API_LW.v = 1.5;
  const sing = o.mouth !== false && singing(t), mouth = sing ? [1, 2, 1, 3][Math.floor(t * 8) % 4] : 0, blink = o.blink ?? ((t % 3.7) > 3.55 ? 1 : 0);
  const ho = { set: 'day', turn: o.turn ?? 0.15, expr: o.expr || (sing ? 'grin' : 'smile'), mouth, blink, look: o.look };
  if (o.mode === 'bust') C80.bust(chg, { ...ho, bottom: 980 });
  else {
    let pose = o.pose || POSE.stand;
    if (pose === 'dance') { const b = beatI(t); pose = { ...POSE.D[((b % 4) + 4) % 4], lhip: -0.18, lkn: 0.2 * (b % 2), rhip: 0.18, rkn: -0.2 * ((b + 1) % 2), bob: (b % 2) * 14 }; }
    if (pose === 'run') { const ph = (t - PH0) / BP * Math.PI; pose = { lsh: 0.9 * Math.sin(ph), lel: -1.2, rsh: -0.9 * Math.sin(ph), rel: 1.2, lhip: 0.6 * Math.sin(ph), lkn: -0.7, rhip: -0.6 * Math.sin(ph), rkn: -0.7, lean: 0.12, bob: Math.abs(Math.sin(ph)) * -18 }; }
    C80.body(chg, pose, ho);
  }
  API_LW.v = 1; chg.restore();
  slg.setTransform(1, 0, 0, 1, 0, 0); slg.clearRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over'; slg.drawImage(CH, 0, 0);
  slg.globalCompositeOperation = 'source-in'; slg.fillStyle = o.rim || C.cream; slg.fillRect(0, 0, 1400, 1800); slg.globalCompositeOperation = 'source-over';
  const s = height / 1280; g.save(); g.translate(x, feetY); if (o.flip) g.scale(-1, 1); g.rotate(o.rot || 0); g.scale(s, s); g.translate(-700, -1600);
  g.save(); g.shadowColor = 'rgba(45,20,8,.45)'; g.shadowBlur = 26; g.shadowOffsetX = 14; g.shadowOffsetY = 22; g.drawImage(SIL, 0, 0); g.restore();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.drawImage(SIL, Math.cos(a) * 13, Math.sin(a) * 13); }
  g.drawImage(CH, 0, 0); g.restore();
}

// ---------------- backgrounds ----------------
function sky(g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function sunRings(g, x, y, r, t, cols, o = {}) { const k = 1 + 0.03 * pulse(t);
  cols.forEach((col, i) => paper(g, P.blob(x, y, r * k * (1 - i / cols.length), 30 + i, 18, 0.04), col, { depth: 5, pat: i === 1 && o.pat ? o.pat : null, palpha: 0.5 })); }
function rays(g, x, y, t, n, c1, c2, len = 1800, w = 0.09, rot = 0) {
  for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n + t * 0.05; paper(g, P.poly([[x, y], [x + Math.cos(a - w) * len, y + Math.sin(a - w) * len], [x + Math.cos(a + w) * len, y + Math.sin(a + w) * len]]), i % 2 ? c1 : c2, { depth: 0, edge: false }); } }
function hills(g, t, layers) { layers.forEach(([y, amp, col, pat, seed], i) => paper(g, P.hill(y + Math.sin(t * 0.4 + i) * 3, amp, seed ?? 10 + i), col, { depth: 7, pat, palpha: 0.35, px: t * (6 + i * 4) })); }
const WAX = {
  rings: (a = C.orange, b = C.indigo, c = C.mustard, s) => pattern('rings', a, b, c, s), diamond: (a = C.teal, b = C.mustard, c = C.magenta, s) => pattern('diamond', a, b, c, s),
  dots: (a = C.magenta, b = C.gold, c = C.cream, s) => pattern('dots', a, b, c, s), leaf: (a = C.emerald, b = C.mustard, c = C.choc, s) => pattern('leaf', a, b, c, s),
  zig: (a = C.indigo, b = C.orange, c = C.cream, s) => pattern('zig', a, b, c, s), sun: (a = C.berry, b = C.gold, c = C.orange, s) => pattern('sun', a, b, c, s),
};
const BG = {
  sunset(g, t) { sky(g, '#F28C3A', '#F7D27A'); sunRings(g, 1350, 430, 300, t, [C.gold, C.tang, C.orange, C.red], { pat: WAX.sun() }); hills(g, t, [[700, 50, C.berry, WAX.zig(C.berry, C.magenta, C.orange), 3], [820, 40, C.magenta, WAX.diamond(C.magenta, C.berry, C.gold), 5], [930, 30, C.choc, null, 8]]); },
  city(g, t) { sky(g, '#2B2F7A', '#C0245E'); sunRings(g, 1500, 300, 170, t, [C.gold, C.tang], {}); const R = rng(41); let x = -20;
    for (let i = 0; i < 18; i++) { const w = 70 + R() * 90, h = 180 + R() * 360, col = [C.indigo, C.violet, C.navy, C.berry][i % 4];
      paper(g, P.rect(x, 860 - h, w, h + 300), col, { depth: 5, pat: i % 3 === 0 ? WAX.dots(col, C.gold, C.tang, 60) : null, palpha: 0.35 });
      for (let wy = 860 - h + 24; wy < 830; wy += 46) for (let wx = x + 14; wx < x + w - 20; wx += 30) if (R() > 0.55) { g.fillStyle = (Math.floor(t * 2 + wx + wy) % 7) ? C.gold : C.tang; g.fillRect(wx, wy, 14, 20); }
      x += w + 6; }
    paper(g, P.torn(-20, 850, W + 40, 260, 44, 10), C.choc, { depth: 8, pat: WAX.zig(C.choc, C.orange, C.mustard, 90), palpha: 0.3 }); },
  stage(g, t) { sky(g, '#2A1238', '#5B1E3F'); for (let i = 0; i < 7; i++) paper(g, P.rect(i * 290 - 40, -20, 300, 700 + (i % 2) * 40), i % 2 ? C.berry : C.magenta, { depth: 6, pat: WAX.rings(i % 2 ? C.berry : C.magenta, C.orange, C.gold, 110), palpha: 0.25 });
    paper(g, P.rect(-20, 780, W + 40, 320), C.brown, { depth: 10, pat: WAX.diamond(C.brown, C.choc, C.tang, 90), palpha: 0.4 }); },
  fest(g, t) { BG.city(g, t); const R = rng(77); for (let i = 0; i < 9; i++) { const bt = (t * 0.6 + i * 0.37) % 2.2, x = 150 + R() * 1600, y = 120 + R() * 380, r = 40 + bt * 120;
      if (bt < 1.4) for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6; paper(g, P.ell(x + Math.cos(a) * r, y + Math.sin(a) * r, 22, 7, a), [C.gold, C.tang, C.cream, C.leaf][j % 4], { depth: 2, edge: false }); } } },
  night(g, t, o = {}) { sky(g, C.night, '#33286B'); const R = rng(9); for (let i = 0; i < 40; i++) paper(g, P.star(R() * W, R() * 560, 6 + R() * 8 + 3 * pulse(t + i * 0.1)), C.gold, { depth: 2, edge: false });
    if (!o.noMoon) { paper(g, P.blob(1560, 210, 110, 61, 18, 0.03), C.cream, { depth: 6 }); paper(g, P.blob(1610, 190, 100, 62, 18, 0.03), '#1F1A4A', { depth: 0, edge: false }); }
    hills(g, t, [[800, 40, C.indigo, WAX.zig(C.indigo, C.violet, C.night, 90), 12], [920, 30, C.navy, null, 13]]); },
  dawn(g, t) { sky(g, '#1F8C88', '#F6D28A'); rays(g, W / 2, 1150, t, 18, 'rgba(255,236,170,.35)', 'rgba(255,255,255,.0)', 1600, 0.05); hills(g, t, [[860, 30, C.teal, WAX.leaf(C.teal, C.emerald, C.mustard, 100), 21], [960, 20, C.emerald, null, 22]]); },
  cloth(g, t, pat) { g.fillStyle = C.cream; g.fillRect(0, 0, W, H); const p = pat || WAX.rings(); p.setTransform(new DOMMatrix().translate(t * 8, 0).scale(1.4)); g.fillStyle = p; g.fillRect(0, 0, W, H); },
};
const CHORUS_BG = { chorus1: 'sunset', chorus2: 'city', chorus3: 'stage', final: 'fest' };

// ---------------- scenes: (g, t, k = seconds into the shot, a = args) ----------------
const S = {};
S.title = (g, t, k) => {
  BG.cloth(g, t, WAX.rings(C.indigo, C.orange, C.mustard, 150));
  g.fillStyle = 'rgba(21,27,69,.35)'; g.fillRect(0, 0, W, H);
  const up = eout(pr(t, 1.0, 2.5)), lift = eio(pr(t, 15.0, 1.2)) * 250; g.save(); g.translate(0, -lift);
  paper(g, P.torn(-20, 280 - (1 - up) * 400, W + 40, 520, 5, 14), C.cream, { depth: 12, pat: WAX.dots(C.cream, C.tang, C.magenta, 80), palpha: 0.18 });
  cutWord(g, 'NA GOD', W / 2, 640, 300, [C.orange, C.magenta, C.indigo, C.orange, C.teal, C.red], t, 3.2, { stag: BP, seed: 3 });
  cutWord(g, 'METHEUES', W / 2, 740, 70, C.indigo, t, 10.8, { stag: 0.06, sp: 10 });
  cutWord(g, 'VIBES AND BLUES', W / 2, 390, 54, C.berry, t, 8.2, { stag: 0.04, sp: 6 });
  cutWord(g, 'METHEUES MUSIC', W / 2, 840, 46, C.teal, t, 13.4, { stag: 0.04, sp: 6 });
  g.restore();
  if (t > 15.2) singer(g, W / 2, H + 1050 - eout(pr(t, 15.2, 2.2)) * 600, 960, t, { mode: 'bust', expr: 'smile', mouth: false });
};
S.summit = (g, t, k, a) => { BG[a.bg](g, t);
  paper(g, P.poly([[260, H + 40], [960, 430], [1660, H + 40]]), C.choc, { depth: 12, pat: WAX.diamond(C.choc, C.brown, C.tang, 110), palpha: 0.55 });
  paper(g, P.poly([[860, 520], [960, 430], [1070, 525], [1010, 560], [960, 520], [910, 565]]), C.cream, { depth: 4 });
  singer(g, 960, 470 + 8 * pulse(t), 470, t, { pose: k > 0.9 ? POSE.up : POSE.stand });
  cutWord(g, 'ON TOP', 480, 300, 170, [C.gold, C.cream], t, a.t0 + 0.9, { stag: 0.06, rim: C.choc });
};
S.spot = (g, t, k, a) => { BG[a.bg](g, t); g.fillStyle = 'rgba(30,10,30,.45)'; g.fillRect(0, 0, W, H);
  const sx = 960 + Math.sin(t * 0.7) * 40; paper(g, P.poly([[sx - 70, -20], [sx + 70, -20], [sx + 360, 980], [sx - 360, 980]]), 'rgba(255,236,160,.55)', { depth: 0, edge: false });
  paper(g, P.ell(sx, 980, 380, 70), C.gold, { depth: 6, pat: WAX.sun(C.gold, C.tang, C.orange, 80), palpha: 0.5 });
  singer(g, sx, 985, 760, t, { pose: a.final ? 'dance' : POSE.chest });
  cutWord(g, 'NA GOD', 400, 300, 150, [C.gold, C.tang], t, a.t0 + 0.3, { rim: C.choc }); cutWord(g, 'DEY PUT ME', 400, 400, 64, C.cream, t, a.t0 + 0.8, { rim: C.choc });
  cutWord(g, 'FOR THE SPOT', 1500, 860, 84, C.gold, t, a.t0 + 1.4, { rim: C.choc });
};
function icon(g, kind, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s);
  if (kind === 'arm') { paper(g, P.poly([[-120, 90], [-40, 40], [30, -60], [90, -90], [120, -40], [70, -20], [40, 60], [-60, 140]]), C.blush, { depth: 6 }); paper(g, P.circ(95, -75, 45), C.blush, { depth: 6 }); }
  if (kind === 'dice') { paper(g, P.rect(-100, -100, 200, 200), C.cream, { depth: 6 }); for (const [dx, dy] of [[-50, -50], [50, 50], [0, 0], [50, -50], [-50, 50]]) paper(g, P.circ(dx, dy, 18), C.ink, { depth: 0, edge: false }); }
  if (kind === 'gift') { paper(g, P.rect(-90, -70, 180, 140), C.magenta, { depth: 6, pat: WAX.dots(C.magenta, C.gold, C.cream, 50), palpha: 0.8 }); paper(g, P.rect(-14, -70, 28, 140), C.gold, { depth: 2 }); paper(g, P.rect(-90, -12, 180, 24), C.gold, { depth: 2 }); paper(g, P.ell(-26, -82, 30, 16, -0.5), C.gold, { depth: 2 }); paper(g, P.ell(26, -82, 30, 16, 0.5), C.gold, { depth: 2 }); }
  if (kind === 'cloud') { [[-60, 10, 60], [0, -20, 75], [60, 10, 60], [0, 30, 70]].forEach(([dx, dy, r], i) => paper(g, P.blob(dx, dy, r, 90 + i, 14, 0.05), C.cream, { depth: 4 })); }
  if (kind === 'coin') { paper(g, P.circ(0, 0, 70), C.gold, { depth: 5 }); paper(g, P.circ(0, 0, 50), C.tang, { depth: 0 }); }
  if (kind === 'moon') { paper(g, (q) => { q.moveTo(70, 0); q.arc(0, 0, 70, 0, Math.PI * 2, false); q.moveTo(90, -20); q.arc(30, -20, 60, 0, Math.PI * 2, true); }, C.cream, { depth: 5, edge: false }); }
  if (kind === 'sign') { paper(g, P.rect(-10, -20, 20, 160), C.brown, { depth: 4 }); paper(g, P.poly([[-90, -90], [80, -90], [120, -50], [80, -10], [-90, -10]]), C.teal, { depth: 5 }); }
  if (kind === 'heart') { paper(g, g2 => { g2.moveTo(0, 60); g2.bezierCurveTo(-110, -10, -60, -110, 0, -50); g2.bezierCurveTo(60, -110, 110, -10, 0, 60); }, C.red, { depth: 5 }); }
  g.restore(); }
function cross(g, x, y, r, k) { if (k <= 0) return; g.save(); g.translate(x, y); for (const a of [0.78, -0.78]) { g.save(); g.rotate(a); paper(g, P.rect(-r * eout(k), -18, 2 * r * eout(k), 36), C.red, { depth: 6 }); g.restore(); } g.restore(); }
S.notluck = (g, t, k, a) => { BG[a.bg](g, t); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(0, 0, W, H);
  icon(g, 'arm', 480, 470, 1.3 + 0.05 * pulse(t), t); icon(g, 'dice', 1440, 470, 1.1 + 0.05 * pulse(t), t);
  cross(g, 480, 470, 200, pr(t, a.t0 + 0.4, 0.25)); cross(g, 1440, 470, 200, pr(t, a.t0 + 1.2, 0.25));
  cutWord(g, 'NO BE POWER', 480, 820, 80, C.cream, t, a.t0 + 0.2, { rim: C.choc }); cutWord(g, 'NO BE LUCK', 1440, 820, 80, C.cream, t, a.t0 + 1.0, { rim: C.choc });
};
function hands(g, x, y, s, t, col = C.blush) { g.save(); g.translate(x, y); g.scale(s, s);
  for (const f of [-1, 1]) { g.save(); g.scale(f, 1); paper(g, P.poly([[0, 120], [-60, 110], [-230, 10], [-260, -60], [-235, -80], [-150, -30], [-160, -90], [-130, -100], [-90, -30], [-40, 20], [0, 30]]), col, { depth: 8 }); g.restore(); }
  g.restore(); }
S.carried = (g, t, k, a) => { (a.cloud ? BG.dawn : BG[a.bg])(g, t); rays(g, 960, 420, t, 24, 'rgba(255,240,180,.4)', 'rgba(255,255,255,0)', 1500, 0.06);
  const lift = eout(pr(t, a.t0, 1.5)) * 80 + Math.sin(t * 2) * 10;
  for (let i = 0; i < 6; i++) { const ph = (t * 0.35 + i / 6) % 1; paper(g, P.ell(200 + i * 300, 900 - ph * 900, 70, 26, 0.2), [C.gold, C.tang, C.cream][i % 3], { depth: 3 }); }
  singer(g, 960, 700 - lift, 560, t, { pose: POSE.open, expr: 'smile' });
  hands(g, 960, 820 - lift, 1.25, t);
  cutWord(g, a.cloud ? 'CARRY ME THROUGH' : 'GRACE', 960, 190, a.cloud ? 110 : 190, [C.gold, C.cream], t, a.t0 + 0.4, { rim: C.choc });
  if (!a.cloud) cutWord(g, 'NONSTOP', 960, 1000, 90, C.gold, t, a.t0 + 1.4, { rim: C.choc, stag: 0.04 });
};
S.seen = (g, t, k, a) => { BG[a.bg](g, t); const items = ['cloud', 'moon', 'coin', 'sign', 'heart', 'gift'];
  items.forEach((it, i) => { const an = i / items.length * Math.PI * 2 + t * 0.35, kk = pr(t, a.t0 + i * 0.15, 0.4); if (kk > 0) icon(g, it, 960 + Math.cos(an) * 640, 500 + Math.sin(an) * 330, 0.75 * back(kk), t); });
  singer(g, 960, 1260, 1000, t, { mode: 'bust', look: Math.sin(t) * 0.5 });
  cutWord(g, 'I DON SEE A LOT', 960, 140, 100, C.cream, t, a.t0 + 0.6, { rim: C.choc });
};
S.groundzero = (g, t, k, a) => { BG[a.bg](g, t); const rise = eout(pr(t, a.t0 + 0.8, 1.4));
  for (let i = 0; i < 14; i++) { const fx = 300 + i * 100, fh = rise * (120 + 80 * Math.sin(t * 6 + i)); paper(g, P.poly([[fx - 50, 960], [fx, 960 - fh - 60 * rise], [fx + 50, 960]]), i % 2 ? C.orange : C.red, { depth: 4 }); }
  paper(g, P.rect(560, 960 - rise * 360, 800, 60), C.indigo, { depth: 10, pat: WAX.zig(C.indigo, C.orange, C.cream, 70), palpha: 0.6 });
  paper(g, P.rect(-20, 960, W + 40, 200), C.choc, { depth: 6 }); cutWord(g, '0', 300, 1050, 120, C.cream, t, a.t0, { rim: C.choc });
  singer(g, 960, 960 - rise * 360, 560, t, { pose: rise > 0.9 ? POSE.up : POSE.stand });
  cutWord(g, 'GROUND ZERO', 960, 200, 110, C.cream, t, a.t0 + 0.1, { rim: C.choc }); cutWord(g, 'NOW WE HOT', 960, 330, 110, [C.gold, C.orange], t, a.t0 + 1.1, { rim: C.choc });
};
S.stairs = (g, t, k, a) => { BG[a.bg](g, t); const n = 8, step = Math.max(0, Math.min(n - 1, Math.floor((t - a.t0) / BP)));
  for (let i = 0; i < n; i++) { const pat = [WAX.rings(), WAX.diamond(), WAX.dots(), WAX.leaf(), WAX.zig(), WAX.sun()][i % 6]; paper(g, P.rect(140 + i * 210, 980 - (i + 1) * 95, 230, (i + 1) * 95 + 120), [C.orange, C.teal, C.magenta, C.emerald, C.indigo, C.berry][i % 6], { depth: 9, pat, palpha: 0.55, pscale: 0.6 }); }
  const sx = 250 + step * 210 + pr(t, a.t0 + step * BP, 0.25) * 0, sy = 980 - (step + 1) * 95;
  singer(g, sx, sy, 430, t, { pose: 'dance' });
  cutWord(g, 'EVERY LEVEL', 620, 200, 100, C.cream, t, a.t0 + 0.1, { rim: C.choc }); cutWord(g, 'EVERY DROP', 1380, 320, 100, C.gold, t, a.t0 + 0.9, { rim: C.choc });
};
// --- verse 1: back then (night palette) ---
S.empty = (g, t, k, a) => { BG.night(g, t); paper(g, P.rect(-20, 760, W + 40, 400), C.brown, { depth: 8, pat: WAX.zig(C.brown, C.choc, C.sand, 70), palpha: 0.3 });
  if (a.pocket) { for (const f of [-1, 1]) { const x = 960 + f * 260, k2 = eout(pr(t, a.t0 + 0.3 + (f > 0) * 0.3, 0.4)); paper(g, P.poly([[x - 90, 560], [x + 90, 560], [x + 70, 560 + 170 * k2], [x, 560 + 210 * k2], [x - 70, 560 + 170 * k2]]), C.sand, { depth: 6 }); }
    singer(g, 960, 1230, 1050, t, { mode: 'bust', expr: 'cool', look: 0.4 }); cutWord(g, 'EMPTY POCKET', 960, 200, 100, C.cream, t, a.t0 + 0.2, { rim: C.night }); cutWord(g, 'STILL DEY HOPE', 960, 320, 80, C.gold, t, a.t0 + 1.3, { rim: C.night }); }
  else { singer(g, 1200, 800, 560, t, { pose: POSE.stand, expr: 'cool' }); paper(g, P.ell(1200, 800, 230, 34), C.sand, { depth: 6, pat: WAX.zig(C.sand, C.brown, C.cream, 50), palpha: 0.5 }); cutWord(g, 'BACK THEN', 540, 300, 130, C.cream, t, a.t0 + 0.1, { rim: C.night });
    cutWord(g, 'NOTHING DEY SHOW', 540, 410, 60, C.gold, t, a.t0 + 0.8, { rim: C.night }); }
};
S.sleepless = (g, t, k, a) => { BG.night(g, t, { noMoon: 1 }); paper(g, P.rect(200, 180, 520, 520), C.indigo, { depth: 10 }); paper(g, P.rect(230, 210, 460, 460), '#2E2A78', { depth: 0 });
  icon(g, 'moon', 460, 380, 1.4, t); paper(g, P.rect(450, 210, 20, 460), C.brown, { depth: 3 }); paper(g, P.rect(230, 430, 460, 20), C.brown, { depth: 3 });
  const cx = 1500, cy = 330; paper(g, P.circ(cx, cy, 130), C.cream, { depth: 8 }); const hh = t * 0.6, mm = t * 6; for (const [an, l, w] of [[hh, 70, 14], [mm, 105, 9]]) { g.save(); g.translate(cx, cy); g.rotate(an); paper(g, P.rect(-w / 2, -l, w, l), C.ink, { depth: 2, edge: false }); g.restore(); }
  paper(g, P.rect(-20, 820, W + 40, 300), C.brown, { depth: 8 }); singer(g, 1060, 1250, 980, t, { mode: 'bust', expr: 'cool', blink: 0, look: -0.3 });
  cutWord(g, 'MANY NIGHTS', 960, 120, 90, C.cream, t, a.t0 + 0.1, { rim: C.night });
};
S.sow = (g, t, k, a) => { sky(g, C.night, '#5B3A8E'); paper(g, P.rect(-20, 620, W + 40, 500), C.brown, { depth: 8 });
  for (let r = 0; r < 5; r++) paper(g, P.rect(-20, 680 + r * 80, W + 40, 34), C.choc, { depth: 2 });
  const grow = pr(t, a.t0 + 1.2, 2.2);
  for (let i = 0; i < 9; i++) { const x = 160 + i * 200, y = 700 + (i % 5) * 80, kk = pr(t, a.t0 + 0.2 + i * BP * 0.5, 0.3);
    if (kk > 0 && kk < 1) paper(g, P.circ(x, y - (1 - kk) * 200, 10), C.gold, { depth: 2 });
    const h = grow * (160 + (i % 3) * 40); if (h > 4) { paper(g, P.rect(x - 5, y - h, 10, h), C.leaf, { depth: 3 }); paper(g, P.ell(x - 26, y - h * 0.6, 34, 10, -0.5), C.emerald, { depth: 2 }); paper(g, P.ell(x + 26, y - h * 0.4, 34, 10, 0.5), C.emerald, { depth: 2 }); if (grow > 0.8) paper(g, P.ell(x, y - h - 20, 16, 34), C.gold, { depth: 3, pat: WAX.dots(C.gold, C.tang, C.cream, 20), palpha: 0.6 }); } }
  singer(g, 1500, 660, 520, t, { pose: POSE.chest, expr: 'smile' });
  cutWord(g, 'SOW', 520, 260, 150, C.gold, t, a.t0 + 0.2, { rim: C.night }); cutWord(g, '→ REAP', 900, 260, 150, C.leaf, t, a.t0 + 1.4, { rim: C.night });
};
function crowd(g, t, n, y, col, o = {}) { const R = rng(o.seed || 55);
  for (let i = 0; i < n; i++) { const x = (o.x0 ?? -40) + i * ((o.w ?? W + 80) / n) + (R() - .5) * 30, s = 0.8 + R() * 0.4, hop = o.hop ? Math.max(0, Math.sin((t - PH0) / BP * Math.PI + i)) * 26 : 0, c = o.cols ? o.cols[i % o.cols.length] : col;
    paper(g, P.ell(x, y - hop + 90 * s, 70 * s, 100 * s), c, { depth: 5, pat: o.pat ? o.pat(c) : null, palpha: 0.4 }); paper(g, P.circ(x, y - hop - 30 * s, 46 * s), o.skin ? [C.brown, C.choc, '#7A4A2E'][i % 3] : c, { depth: 5 });
    if (o.mouths) paper(g, P.ell(x, y - hop - 18 * s, 14 * s, 12 * s * (0.5 + pulse(t + i * 0.13))), C.ink, { depth: 0, edge: false });
    if (o.hands) for (const f of [-1, 1]) paper(g, P.ell(x + f * 62 * s, y - hop - 110 * s, 16 * s, 26 * s), [C.brown, C.choc, '#7A4A2E'][i % 3], { depth: 3 }); } }
S.unseen = (g, t, k, a) => { BG.night(g, t); paper(g, P.rect(-20, 700, W + 40, 400), C.navy, { depth: 6 });
  singer(g, 1460, 960, 520, t, { pose: POSE.stand, expr: 'cool', turn: -0.2 });
  crowd(g, t, 7, 860, C.violet, { seed: 3, x0: 80, w: 1100 });
  cutWord(g, 'DEM NO SEE', 600, 300, 120, C.cream, t, a.t0 + 0.1, { rim: C.night }); cutWord(g, 'WETIN I FACE', 600, 420, 80, C.gold, t, a.t0 + 0.8, { rim: C.night });
};
S.race = (g, t, k, a) => { sky(g, '#3B2E7E', '#E36A4B'); for (let i = 0; i < 6; i++) paper(g, P.poly([[-200 + i * 0, 1100], [960 - 60 + i * 24, 560], [960 - 40 + i * 24, 560], [200 + i * 380, 1100]]), i % 2 ? C.red : C.brown, { depth: 3 });
  for (let i = 0; i < 6; i++) { const z = ((t * 1.4 + i / 6) % 1), y = 560 + z * z * 540; paper(g, P.rect(960 - 400 * z * z - 260 * z, y, 2 * (400 * z * z + 260 * z), 8 + 14 * z), C.cream, { depth: 0, edge: false }); }
  paper(g, P.rect(-20, 520, W + 40, 50), C.berry, { depth: 4, pat: WAX.zig(C.berry, C.gold, C.cream, 40), palpha: 0.8 });
  singer(g, 960, 1060, 700, t, { pose: 'run', expr: 'grin', mouth: true });
  cutWord(g, 'RUN MY RACE', 960, 230, 130, C.cream, t, a.t0 + 0.2, { rim: C.choc });
};
S.shout = (g, t, k, a) => { BG.stage(g, t); crowd(g, t, 11, 960, C.indigo, { seed: 9, mouths: true, hop: true, hands: a.hail, skin: true, cols: [C.teal, C.orange, C.indigo, C.magenta, C.emerald], pat: c => WAX.dots(c, C.gold, C.cream, 40) });
  singer(g, 960, 760, 520, t, { pose: a.hail ? 'dance' : POSE.wave });
  cutWord(g, a.hail ? 'NOW YOU DEY HAIL ME' : 'METHEUES!', 960, 230, a.hail ? 100 : 170, [C.gold, C.cream, C.tang], t, a.t0 + 0.2, { rim: C.choc, stag: 0.05 });
  if (a.hail) for (let i = 0; i < 30; i++) { const R = rng(i + 3), x = R() * W, y = ((t - a.t0) * (120 + R() * 140) + R() * H) % H; paper(g, P.rect(x, y, 14, 24), [C.gold, C.tang, C.cream, C.leaf][i % 4], { depth: 2, edge: false }); }
};
function door(g, x, y, w, h, open, col, pat) {
  paper(g, P.rect(x - 16, y - 16, w + 32, h + 16), C.brown, { depth: 8 });
  const gr = g.createLinearGradient(x, y, x + w, y); gr.addColorStop(0, '#FFF4C8'); gr.addColorStop(1, '#F8C64A'); paper(g, P.rect(x, y, w, h), gr, { depth: 0, edge: false });
  const ow = w * (1 - 0.82 * eout(open)); paper(g, P.rect(x, y, ow, h), col, { depth: 6, pat, palpha: 0.6, pscale: 0.5 }); if (ow > 30) paper(g, P.circ(x + ow - 24, y + h / 2, 9), C.gold, { depth: 2 }); }
S.doors = (g, t, k, a) => { BG.dawn(g, t); const cols = [C.indigo, C.magenta, C.teal, C.orange, C.berry, C.emerald];
  for (let i = 0; i < 6; i++) { const x = 120 + i * 300, op = pr(t, a.t0 + 0.2 + i * BP, 0.4); door(g, x, 300, 200, 420, op, cols[i], [WAX.rings, WAX.diamond, WAX.dots, WAX.leaf, WAX.zig, WAX.sun][i](cols[i], C.gold, C.cream, 70)); }
  paper(g, P.rect(-20, 720, W + 40, 400), C.sand, { depth: 6 });
  if (a.step) for (let i = 0; i < 8; i++) { const kk = pr(t, a.t0 + i * BP * 0.5, 0.2); if (kk > 0) { g.save(); g.globalAlpha = kk; paper(g, P.ell(180 + i * 200, 860 + (i % 2) * 50, 26, 44, 0.2), C.brown, { depth: 0, edge: false }); g.restore(); } }
  const wx = a.step ? lerp(200, 1700, clamp((t - a.t0) / 2.2)) : 960; singer(g, wx, 900, 460, t, { pose: a.step ? 'run' : POSE.open });
  cutWord(g, a.step ? 'EVERY STEP' : 'EVERY DOOR', 960, 190, 110, C.cream, t, a.t0 + 0.1, { rim: C.choc }); cutWord(g, 'NA YOU', 960, 1010, 90, C.gold, t, a.t0 + 1.2, { rim: C.choc });
};
S.naYou = (g, t, k, a) => { BG.cloth(g, t, WAX.sun(C.gold, C.orange, C.cream, 160)); g.fillStyle = 'rgba(247,233,204,.45)'; g.fillRect(0, 0, W, H); rays(g, 960, 380, t, 20, 'rgba(238,127,34,.25)', 'rgba(255,255,255,0)', 1500, 0.07);
  singer(g, 960, 1060, 760, t, { pose: POSE.up, expr: 'smile' });
  cutWord(g, 'NA YOU', 960, 330, 260, [C.magenta, C.indigo, C.orange, C.teal, C.red, C.magenta], t, a.t0 + 0.05, { rim: C.cream, stag: BP / 2 });
};
// --- verse 2 ---
S.table = (g, t, k, a) => { BG.stage(g, t); const turn = eio(pr(t, a.t0 + 0.3, 1.2)) * Math.PI;
  g.save(); g.translate(960, 640); g.scale(Math.cos(turn), 1);
  paper(g, P.ell(0, 0, 560, 140), C.orange, { depth: 10, pat: WAX.rings(C.orange, C.indigo, C.mustard, 90), palpha: 0.7 });
  for (let i = 0; i < 5; i++) paper(g, P.ell(-380 + i * 190, -10, 60, 22), C.cream, { depth: 3 }); g.restore();
  paper(g, P.rect(760, 690, 30, 280), C.choc, { depth: 4 }); paper(g, P.rect(1130, 690, 30, 280), C.choc, { depth: 4 });
  singer(g, 960, 560, 420, t, { mode: 'bust', expr: 'wink' });
  cutWord(g, 'THE TABLE DON TURN', 960, 200, 110, C.gold, t, a.t0 + 0.2, { rim: C.choc });
};
S.crowdback = (g, t, k, a) => { BG.city(g, t); const k2 = eout(pr(t, a.t0, 1.3));
  g.save(); g.translate(-500 * (1 - k2), 0); crowd(g, t, 4, 900, C.teal, { seed: 2, x0: 60, w: 620, skin: true, cols: [C.teal, C.magenta], pat: c => WAX.diamond(c, C.gold, C.cream, 40) }); g.restore();
  g.save(); g.translate(500 * (1 - k2), 0); crowd(g, t, 4, 900, C.teal, { seed: 4, x0: 1260, w: 620, skin: true, cols: [C.orange, C.indigo], pat: c => WAX.dots(c, C.gold, C.cream, 40) }); g.restore();
  singer(g, 960, 1000, 620, t, { pose: POSE.chest, expr: 'cool' });
  cutWord(g, 'SAME PEOPLE', 960, 220, 120, C.cream, t, a.t0 + 0.2, { rim: C.choc });
};
S.storm = (g, t, k, a) => { sky(g, '#262A4A', '#4C5578'); [[400, 200], [900, 160], [1400, 210]].forEach(([x, y], i) => icon(g, 'cloud', x, y, 2.2, t));
  for (let i = 0; i < 60; i++) { const R = rng(i), x = R() * W, y = ((t * 900 + R() * H) % (H + 100)) - 50; paper(g, P.rect(x, y, 4, 40), 'rgba(170,200,240,.8)', { depth: 0, edge: false }); }
  if (pulse(t) > 0.8 && beatI(t) % 4 === 0) { g.fillStyle = 'rgba(255,255,230,.25)'; g.fillRect(0, 0, W, H); paper(g, P.poly([[1200, 260], [1150, 470], [1210, 470], [1140, 700], [1280, 420], [1220, 420], [1280, 260]]), C.gold, { depth: 4 }); }
  paper(g, P.rect(-20, 900, W + 40, 300), '#232741', { depth: 6 }); singer(g, 700, 960, 560, t, { pose: POSE.stand, expr: 'cool' });
  cutWord(g, 'WHERE YOU DEY', 1300, 640, 100, C.cream, t, a.t0 + 0.2, { rim: '#262A4A' }); cutWord(g, 'WHEN THINGS ROUGH?', 1300, 760, 70, C.sky, t, a.t0 + 1.0, { rim: '#262A4A' });
};
S.lane = (g, t, k, a) => { sky(g, '#F6B24A', '#F7D27A'); hills(g, t, [[560, 40, C.emerald, WAX.leaf(C.emerald, C.leaf, C.mustard, 90), 31]]);
  paper(g, P.poly([[860, 560], [1060, 560], [1700, H + 20], [220, H + 20]]), '#3B3B46', { depth: 6 });
  for (let i = 0; i < 7; i++) { const z = ((t * 1.0 + i / 7) % 1), y = 560 + z * z * 520, w = 6 + 30 * z * z; paper(g, P.rect(960 - w / 2, y, w, 30 * z * z + 6), C.gold, { depth: 0, edge: false }); }
  singer(g, 760, 1040, 600, t, { pose: 'run', expr: 'cool' });
  cutWord(g, 'NO SHAKING', 960, 220, 120, C.indigo, t, a.t0 + 0.1, { rim: C.cream }); cutWord(g, 'I STEADY MY LANE', 960, 340, 70, C.berry, t, a.t0 + 0.9, { rim: C.cream });
};
S.higher = (g, t, k, a) => { sky(g, '#2E9AC4', '#F7E9CC'); rays(g, 960, -100, t, 22, 'rgba(255,240,170,.45)', 'rgba(255,255,255,0)', 1600, 0.05, Math.PI * 0.15);
  [[300, 380], [1600, 300], [700, 160]].forEach(([x, y], i) => icon(g, 'cloud', x + Math.sin(t * 0.3 + i) * 30, y, 1.6, t));
  singer(g, 960, 1080, 720, t, { pose: POSE.point, expr: 'smile' });
  cutWord(g, 'NO BE ME', 520, 620, 110, C.cream, t, a.t0 + 0.1, { rim: C.indigo }); cutWord(g, 'NA HIGHER NAME', 1440, 260, 100, C.gold, t, a.t0 + 1.0, { rim: C.indigo });
};
S.gifts = (g, t, k, a) => { BG.cloth(g, t, WAX.diamond(C.teal, C.mustard, C.magenta, 140)); g.fillStyle = 'rgba(247,233,204,.4)'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) { const kk = pr(t, a.t0 + i * BP * 0.5, 0.35), col = i % 4, row = Math.floor(i / 4), x = 300 + col * 140 + (row ? 70 : 0) + (i > 3 ? 900 : 0) - (i > 3 ? 280 : 0), y = 900 - row * 150 - (1 - eout(kk)) * 400;
    if (kk > 0) icon(g, 'gift', i < 4 ? 220 + i * 150 : 1260 + (i - 4) * 150, 920 - (i % 2) * 150 - (1 - eout(kk)) * 500, 0.8, t); }
  singer(g, 960, 1040, 620, t, { pose: POSE.open, expr: 'grin' });
  cutWord(g, 'EVERYTHING I GET TODAY', 960, 200, 100, C.indigo, t, a.t0 + 0.2, { rim: C.cream, stag: 0.03 });
};
S.blessing = (g, t, k, a) => { BG.sunset(g, t); for (let i = 0; i < 46; i++) { const R = rng(i + 50), x = R() * W, y = ((t - a.t0) * (160 + R() * 160) + R() * H) % H; icon(g, 'coin', x, y, 0.22, t); }
  singer(g, 960, 1060, 720, t, { pose: POSE.up, expr: 'grin' });
  cutWord(g, 'NA BLESSING', 960, 230, 160, [C.gold, C.cream], t, a.t0 + 0.2, { rim: C.choc });
};
// --- bridge ---
S.notstrong = (g, t, k, a) => { sky(g, '#4F3C8E', '#E9A3A0'); [[260, 300], [1650, 360], [1000, 140]].forEach(([x, y], i) => icon(g, 'cloud', x + Math.sin(t * 0.2 + i) * 40, y, 1.5, t));
  singer(g, 960, 1300, 1060, t, { mode: 'bust', expr: 'cool', blink: 1 });
  cutWord(g, 'NO BE SAY', 420, 560, 90, C.cream, t, a.t0 + 0.2, { rim: C.violet }); cutWord(g, 'I TOO STRONG', 1500, 560, 90, C.cream, t, a.t0 + 1.0, { rim: C.violet });
};
S.rightwrong = (g, t, k, a) => { sky(g, '#E9A3A0', '#F7E9CC'); const st = eio(pr(t, a.t0 + 1.0, 1.6));
  const pts = []; for (let i = 0; i <= 12; i++) { const x = 200 + i * 126, y = 560 + (i % 2 ? -1 : 1) * 160 * (1 - st); pts.push([x, y]); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(45,20,8,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 10; g.strokeStyle = C.orange; g.lineWidth = 60; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
  g.shadowColor = 'transparent'; g.strokeStyle = C.gold; g.lineWidth = 20; g.stroke(); g.restore();
  singer(g, 960, 1080, 380, t, { pose: POSE.open, expr: 'smile' });
  cutWord(g, 'NA YOU DEY RIGHT MY WRONG', 960, 240, 90, C.berry, t, a.t0 + 0.2, { rim: C.cream, stag: 0.03 });
};
S.roadbend = (g, t, k, a) => { sky(g, '#F7B65A', '#FBE3A6'); hills(g, t, [[520, 60, C.teal, WAX.leaf(C.teal, C.emerald, C.mustard, 90), 41], [700, 50, C.emerald, null, 42]]);
  const road = []; for (let i = 0; i <= 30; i++) { const z = i / 30, y = 540 + z * z * 600, x = 960 + Math.sin(z * 5 + 1) * 380 * z; road.push([x, y, 10 + 360 * z * z]); }
  paper(g, P.poly([...road.map(([x, y, w]) => [x - w, y]), ...road.slice().reverse().map(([x, y, w]) => [x + w, y])]), C.sand, { depth: 6 });
  const lz = 0.35 - ((t - a.t0) * 0.05) % 0.3, ly = 540 + lz * lz * 600, lx = 960 + Math.sin(lz * 5 + 1) * 380 * lz; paper(g, P.circ(lx, ly - 120, 40 + 6 * pulse(t)), C.gold, { depth: 8 }); rays(g, lx, ly - 120, t, 14, 'rgba(255,244,190,.4)', 'rgba(255,255,255,0)', 220, 0.12);
  const pz = 0.62, py = 540 + pz * pz * 600, px = 960 + Math.sin(pz * 5 + 1) * 380 * pz; singer(g, px, py + 20, 300, t, { pose: 'run', expr: 'smile', turn: -0.4 });
  cutWord(g, 'YOU LEAD ME ON', 960, 200, 110, C.berry, t, a.t0 + 0.3, { rim: C.cream });
};
S.stand = (g, t, k, a) => { BG.sunset(g, t); paper(g, P.blob(960, 1060, 380, 71, 16, 0.1), C.choc, { depth: 12, pat: WAX.zig(C.choc, C.brown, C.tang, 80), palpha: 0.5 });
  for (let i = 0; i < 4; i++) { const x = 300 + i * 440, fl = Math.sin(t * 4 + i) * 20; paper(g, P.rect(x, 300, 10, 420), C.choc, { depth: 3 }); paper(g, P.poly([[x + 10, 310], [x + 190, 330 + fl], [x + 170, 400 + fl], [x + 10, 380]]), [C.magenta, C.teal, C.orange, C.indigo][i], { depth: 4, pat: [WAX.dots, WAX.leaf, WAX.rings, WAX.zig][i]([C.magenta, C.teal, C.orange, C.indigo][i], C.gold, C.cream, 40), palpha: 0.6 }); }
  singer(g, 960, 720, 640, t, { pose: k > BP * 4 ? POSE.up : POSE.stand, expr: 'smile' });
  cutWord(g, 'I DEY STAND', 960, 200, 160, [C.gold, C.cream], t, a.t0 + 0.3, { rim: C.choc });
};
S.credits = (g, t, k, a) => { BG.cloth(g, t, WAX.rings(C.indigo, C.orange, C.mustard, 150)); g.fillStyle = 'rgba(21,27,69,.35)'; g.fillRect(0, 0, W, H);
  paper(g, P.torn(-20, 160, W + 40, 600, 15, 14), C.cream, { depth: 12, pat: WAX.dots(C.cream, C.tang, C.magenta, 80), palpha: 0.18 });
  cutWord(g, 'NA GOD', 760, 510, 230, [C.orange, C.magenta, C.indigo, C.orange, C.teal, C.red], t, a.t0 + 0.2, { stag: BP / 2, seed: 3 });
  cutWord(g, 'VIBES AND BLUES', 760, 615, 54, C.berry, t, a.t0 + 0.2, { stag: 0.03 }); cutWord(g, 'METHEUES MUSIC', 760, 705, 64, C.teal, t, 177.4, { stag: 0.04 });
  cutWord(g, 'NA GRACE…', 760, 250, 66, C.gold, t, 182.9, { stag: 0.06, rim: C.choc });
  singer(g, 1540, 1080, 820, t, { pose: POSE.wave, expr: 'smile' });
};
S.notluck2 = S.notluck;

// ---------------- the plan: one shot per sung line ----------------
const CH_SC = ['summit', 'spot', 'notluck', 'carried', 'seen', 'groundzero', 'stairs', 'spot'];
const V1 = [['empty', {}], ['empty', { pocket: 1 }], ['sleepless', {}], ['sow', {}], ['unseen', {}], ['race', {}], ['shout', {}], ['doors', {}]];
const PC = [['doors', { step: 1 }], ['doors', {}], ['carried', { cloud: 1 }], ['naYou', {}]];
const V2 = [['table', {}], ['crowdback', {}], ['storm', {}], ['shout', { hail: 1 }], ['lane', {}], ['higher', {}], ['gifts', {}], ['blessing', {}]];
const BR = [['notstrong', {}], ['rightwrong', {}], ['roadbend', {}], ['stand', {}]];
const SHOTS = [{ t0: 0, sc: 'title', a: { t0: 0 } }];
for (const l of TM.lines) {
  const s = l.sec, a = { t0: l.t0 }; let sc = null;
  if (CHORUS_BG[s]) { sc = CH_SC[l.i]; a.bg = CHORUS_BG[s]; if (l.i === 7) a.final = 1; }
  else if (s === 'verse1') [sc] = V1[l.i], Object.assign(a, V1[l.i][1]);
  else if (s === 'pre1' || s === 'pre2') [sc] = PC[l.i], Object.assign(a, PC[l.i][1]);
  else if (s === 'verse2') [sc] = V2[l.i], Object.assign(a, V2[l.i][1]);
  else if (s === 'bridge') [sc] = BR[l.i], Object.assign(a, BR[l.i][1]);
  else if (s === 'outro' && l.i === 0) sc = 'credits';
  if (sc) SHOTS.push({ t0: Math.max(0, l.t0 - 0.12), sc, a });
}
SHOTS.forEach((s, i) => s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR);
// layer of the outgoing shot for the torn-paper wipe
const PREV = mk(W, H), pvg = PREV.getContext('2d');
function drawShot(g, sh, t) { g.save(); S[sh.sc](g, t, t - sh.t0, sh.a); g.restore(); }

// ---------------- lyrics on a torn cream strip ----------------
function lyric(g, t) {
  const l = TM.lines.find(l => t >= l.t0 - 0.1 && t < l.t1); if (!l || l.sec === 'intro') return;
  const a = Math.min(pr(t, l.t0 - 0.1, 0.15), 1 - pr(t, l.t1 - 0.15, 0.15)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `900 44px Nunito`; const tw = g.measureText(l.text).width;
  paper(g, P.torn(W / 2 - tw / 2 - 40, 972, tw + 80, 66, 17 + l.i, 6), C.cream, { depth: 6 });
  g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, W / 2, 1006); g.restore();
}

function render(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), sh = SHOTS[Math.max(0, i)], wipe = 0.32, k = (t - sh.t0) / wipe;
  // gentle camera breathing on the beat
  g.save(); const z = 1 + 0.006 * pulse(t); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  if (i > 0 && k < 1) {
    pvg.setTransform(1, 0, 0, 1, 0, 0); drawShot(pvg, SHOTS[i - 1], t); g.drawImage(PREV, 0, 0);
    const x = W * (1 - eio(k)) - 40, R = rng(i * 7), pts = [[x, -20]]; for (let y = 0; y <= H + 20; y += 40) pts.push([x + (R() - .5) * 26, y]); pts.push([W + 40, H + 40], [W + 40, -20]);
    g.save(); g.beginPath(); P.poly(pts)(g); g.clip(); drawShot(g, sh, t); g.restore();
    g.save(); g.beginPath(); for (let j = 0; j < pts.length - 2; j++) j ? g.lineTo(...pts[j]) : g.moveTo(...pts[j]); g.lineWidth = 12; g.strokeStyle = C.cream; g.shadowColor = 'rgba(45,20,8,.45)'; g.shadowBlur = 18; g.stroke(); g.restore();
  } else drawShot(g, sh, t);
  g.restore();
  lyric(g, t);
  // paper grain + vignette
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.16; g.fillStyle = GRAINP; g.fillRect(0, 0, W, H); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,15,5,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // fade in / out
  const f = Math.min(pr(t, 0, 1.0), 1 - pr(t, DUR - 2.5, 2.4)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render; window.EV = []; window.NOTES = TM.lines.map(l => ({ t0: l.t0, t1: l.t1, s: l.text }));
window.SHOTS = SHOTS;
document.fonts.load("100px 'Lilita One'").then(() => document.fonts.load('900 40px Nunito')).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
