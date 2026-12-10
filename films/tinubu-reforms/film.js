// Reforms & Results — a balanced data story on the Tinubu administration, 2023–2026
// 1920×1080 canvas · window.render(t) is deterministic · timing comes from timeline.js (narration)
'use strict';
(() => {
const W = 1920, H = 1080;
const PAPER = '#F3EFE6', PAPER2 = '#E9E3D6', INK = '#17211D', MUTED = '#6A6F69', RULE = '#D3CCBC';
const GREEN = '#0E7A50', AMBER = '#C97F00', SLATE = '#6F7680', MAPFILL = '#E4DDCC';
const TL = window.TL, DUR = TL.dur;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const F = (w, s) => `${w} ${s}px IT`;

// ---------------- timing from the narration ----------------
const LN = id => TL.lines.find(l => l.id === id);
const at = (id, frag) => { const l = LN(id), i = frag ? l.say.indexOf(frag) : 0; if (i < 0) throw new Error(`cue '${frag}' not in ${id}`); return l.t + l.dur * i / l.say.length; };
const SCENES = ['open', 'health', 'roads', 'power', 'school', 'money', 'laws', 'farms', 'verdict'];
const TITLES = { open: '', health: 'Health', roads: 'Roads', power: 'Electricity', school: 'Education', money: 'Public money', laws: 'Laws', farms: 'Farms', verdict: 'Verdict' };
const SC = {};
SCENES.forEach((s, i) => { const first = TL.lines.find(l => l.scene === s); SC[s] = { a: i ? first.t - 0.9 : 0 }; });
SCENES.forEach((s, i) => { SC[s].b = i + 1 < SCENES.length ? SC[SCENES[i + 1]].a : DUR; });
const END = LN('v4').t + LN('v4').dur + 0.9;                    // end card (sources) after the last line

// on-screen subtitle text: digits where the voice spells numbers out
const CAP = {
  a1: ['Has the Tinubu administration done anything? The record says yes.', 'But what it has done, and what it has achieved, are two different questions.'],
  a2: ['So every claim in this video gets a label:', 'Delivered. In progress, or a target. And not yet proven.'],
  h1: ['First, health. The Health Ministry reports 3,526 primary health centres revitalised,', 'with around 900 more under way.'],
  h2: ['78,000 frontline health workers trained,', 'and health-insurance enrolment up from about 16 million to nearly 24 million.'],
  h3: ['But staffing is the test.', 'In an independent sample of 1,480 centres, 97% fell short of national staffing standards.'],
  r1: ['Roads. The Works Ministry lists completed projects, including the Lafia bypass,', 'Kaduna–Pambeguwa, and the Bodo–Bonny road and bridges.'],
  r2: ['The big corridors, Lagos–Calabar and Sokoto–Badagry, are being built section by section.', 'And they carry debt: $747 million for the first 47 km of the coastal highway alone.'],
  e1: ['Electricity. Under the Electricity Act 2023,', '16 states had taken over regulating their own power markets by July 2026.'],
  e2: ['A World Bank programme aims to bring power to 17.5 million people.', 'That is a target, not a count of connections.'],
  s1: ['Next, education. The student loan fund, NELFUND,', 'reports ₦375 billion paid out by October 2026.'],
  s2: ['Whether children are learning more is still to be shown.'],
  m1: ['Now, the money. The World Bank found that between 2023 and 2025,', 'federation revenues rose 69%, and state revenues 93%, after inflation.'],
  m2: ['But inflation kept squeezing households.', 'A richer government is not yet a richer family.'],
  t1: ['Then, the law. Four tax laws took effect in January 2026,', 'with relief for people on lower incomes, and for small companies.'],
  t2: ['And on 8 December, the President signed the state police amendment.', 'A policing law, and real results on safety, are still to come.'],
  g1: ['On farms, a 2,000-tractor programme is being handed out in phases.', 'One programme, not 2,000 new tractors every year.'],
  v1: ['So, three questions. Has the government acted? Yes.'],
  v2: ['Is every programme delivered? Not yet.'],
  v3: ['Has everyday life improved enough? That is not proven.'],
  v4: ['Credit the work. And keep measuring the results.'],
};
const NOTES = [];
TL.lines.forEach(l => {
  const parts = CAP[l.id], spoken = l.say.length; let acc = 0;
  parts.forEach((p, i) => {   // split a line's time in proportion to text length
    const k0 = acc / parts.join(' ').length; acc += p.length + 1; const k1 = i === parts.length - 1 ? 1 : acc / parts.join(' ').length;
    NOTES.push({ t0: +(l.t + l.dur * k0 - (i ? 0 : 0.1)).toFixed(2), t1: +(l.t + l.dur * k1 + (i === parts.length - 1 ? 0.25 : 0)).toFixed(2), s: p });
  });
});

// ---------------- drawing helpers ----------------
function text(s, x, y, font, color, align = 'left', alpha = 1, base = 'alphabetic') {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y); ctx.restore();
}
function wrap(s, maxW, font) {
  ctx.font = font; const out = []; let line = '';
  for (const w of s.split(' ')) { const tryL = line ? line + ' ' + w : w; if (ctx.measureText(tryL).width > maxW && line) { out.push(line); line = w; } else line = tryL; }
  if (line) out.push(line); return out;
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const fmt = (v, d = 0) => v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
function count(t, t0, d, v, dec = 0) { return v * eout(pr(t, t0, d)); }

const STAT = {
  done: { label: 'DELIVERED', c: GREEN },
  prog: { label: 'IN PROGRESS', c: AMBER },
  target: { label: 'TARGET', c: AMBER },
  unproven: { label: 'NOT YET PROVEN', c: SLATE },
  yes: { label: 'YES', c: GREEN }, notyet: { label: 'NOT YET', c: AMBER }, notproven: { label: 'NOT PROVEN', c: SLATE },
};
// status chip: green solid = delivered; amber outline, half disc = in progress/target; slate dashed with "?" = not yet proven
function chip(kind, x, y, k = 1, scale = 1, align = 'left') {
  if (k <= 0) return 0;
  const s = STAT[kind], fs = 22 * scale, h = 44 * scale, padL = 46 * scale, padR = 20 * scale;
  ctx.save(); ctx.font = F(800, fs); const tw = ctx.measureText(s.label).width + padL + padR;
  if (align === 'right') x -= tw; else if (align === 'center') x -= tw / 2;
  const sc = back(clamp(k)); ctx.translate(x + tw / 2, y + h / 2); ctx.scale(sc, sc); ctx.translate(-tw / 2, -h / 2); ctx.globalAlpha *= clamp(k * 2);
  const solid = ['done', 'yes'].includes(kind), dashed = ['unproven', 'notproven'].includes(kind);
  rr(0, 0, tw, h, h / 2); ctx.fillStyle = solid ? s.c : PAPER; ctx.fill();
  ctx.lineWidth = 3 * scale; ctx.strokeStyle = s.c; if (dashed) ctx.setLineDash([8 * scale, 6 * scale]); ctx.stroke(); ctx.setLineDash([]);
  const cx = 24 * scale, cy = h / 2, r = 11 * scale, fg = solid ? PAPER : s.c;
  ctx.strokeStyle = fg; ctx.fillStyle = fg; ctx.lineWidth = 3 * scale; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (solid) { ctx.beginPath(); ctx.moveTo(cx - 7 * scale, cy); ctx.lineTo(cx - 2 * scale, cy + 6 * scale); ctx.lineTo(cx + 8 * scale, cy - 7 * scale); ctx.stroke(); }
  else if (dashed) { ctx.font = F(900, 26 * scale); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', cx, cy + 1); }
  else { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill(); }
  ctx.font = F(800, fs); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = solid ? PAPER : s.c; ctx.fillText(s.label, padL, cy + 1);
  ctx.restore(); return tw;
}
function source(s, x, y, alpha = 1, align = 'left') { text('SOURCE  ' + s, x, y, F(600, 17), MUTED, align, alpha); }
// stat card: big number, label, status chip, source line
function stat(t, t0, x, y, { value, dec = 0, prefix = '', suffix = '', label, kind, src, w = 760, size = 112, cnt = 1.6 }) {
  const k = pr(t, t0, 0.5); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= eout(k); ctx.translate(0, (1 - eout(k)) * 30);
  ctx.fillStyle = INK; ctx.fillRect(x, y, 6, size + 84);
  const v = count(t, t0, cnt, value);
  text(prefix + fmt(v, dec) + suffix, x + 34, y + size * 0.86, F(800, size), INK);
  const lines = wrap(label, w - 34, F(500, 30)); lines.forEach((l, i) => text(l, x + 34, y + size + 34 + i * 38, F(500, 30), INK));
  const ly = y + size + 34 + (lines.length - 1) * 38;
  chip(kind, x + 34, ly + 22, pr(t, t0 + 0.5, 0.35), 0.82);
  source(src, x + 34, ly + 96, 1);
  ctx.restore();
}

// ---------------- the map (Natural Earth outline; routes are schematic) ----------------
const P = { Lagos: [3.39, 6.45], Abuja: [7.49, 9.06], Kano: [8.52, 12.0], 'Port Harcourt': [7.03, 4.82], Maiduguri: [13.16, 11.85], Sokoto: [5.24, 13.06], Calabar: [8.32, 4.95],
  Badagry: [2.88, 6.42], Kaduna: [7.44, 10.52], Lafia: [8.52, 8.49], Jos: [8.86, 9.9], Enugu: [7.5, 6.45], Ibadan: [3.9, 7.38] };
let MAP = { cx: 8.7, cy: 9.05, k: 70, ox: 1400, oy: 540 };
const mx = lon => MAP.ox + (lon - MAP.cx) * MAP.k, my = lat => MAP.oy - (lat - MAP.cy) * MAP.k * 1.003;
function mapBase(alpha = 1, labels = []) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); for (const ring of window.NG_OUTLINE) { ring.forEach(([lo, la], i) => i ? ctx.lineTo(mx(lo), my(la)) : ctx.moveTo(mx(lo), my(la))); ctx.closePath(); }
  ctx.fillStyle = MAPFILL; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#9C9483'; ctx.lineJoin = 'round'; ctx.stroke();
  for (const n of labels) { const [lo, la] = P[n]; ctx.fillStyle = MUTED; ctx.beginPath(); ctx.arc(mx(lo), my(la), 5, 0, 7); ctx.fill(); text(n, mx(lo) + 10, my(la) - 8, F(600, 19), MUTED); }
  ctx.restore();
}
function route(pts, k, color, width, dashed, alpha = 1) {
  if (k <= 0) return; const xy = pts.map(([lo, la]) => [mx(lo), my(la)]);
  let L = 0; const seg = []; for (let i = 1; i < xy.length; i++) { const d = Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(k); ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([width * 1.6, width * 1.3]);
  ctx.beginPath(); ctx.moveTo(...xy[0]);
  for (let i = 1; i < xy.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); ctx.lineTo(lerp(xy[i - 1][0], xy[i][0], f), lerp(xy[i - 1][1], xy[i][1], f)); rem -= seg[i - 1]; }
  ctx.stroke(); ctx.restore();
}
function pin(lon, lat, k, color, label, side = 1, small = false, dy = 0) {
  if (k <= 0) return; const x = mx(lon), y = my(lat), s = back(clamp(k));
  ctx.save(); ctx.globalAlpha *= clamp(k * 2);
  ctx.fillStyle = color; ctx.strokeStyle = PAPER; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, (small ? 9 : 13) * s, 0, 7); ctx.fill(); ctx.stroke();
  if (label) { ctx.font = F(700, small ? 19 : 22); const tw = ctx.measureText(label).width; const lx = side > 0 ? x + 20 : side < 0 ? x - 20 - tw : x - tw / 2, ly = y + dy;
    ctx.fillStyle = 'rgba(243,239,230,.9)'; rr(lx - 6, ly - 16, tw + 12, 30, 6); ctx.fill(); text(label, lx, ly + 7, F(700, small ? 19 : 22), INK); }
  ctx.restore();
}

// ---------------- frame chrome ----------------
function chrome(t) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  // faint grid paper
  ctx.strokeStyle = 'rgba(120,110,90,.07)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = 0; x <= W; x += 48) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); } for (let y = 0; y <= H; y += 48) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); } ctx.stroke();
  // chapter strip (from the first chapter on)
  const ki = SCENES.findIndex(s => t >= SC[s].a && t < SC[s].b);
  const strip = pr(t, SC.health.a - 0.3, 0.6) * (1 - pr(t, END - 0.2, 0.5));
  if (strip > 0) {
    ctx.save(); ctx.globalAlpha = strip; const segs = SCENES.slice(1, 8), sw = (W - 200) / segs.length;
    segs.forEach((s, i) => {
      const x = 100 + i * sw, cur = s === SCENES[ki], past = SCENES.indexOf(s) < ki;
      ctx.fillStyle = cur ? INK : past ? '#9C9483' : RULE; ctx.fillRect(x + 4, 58, sw - 8, cur ? 6 : 4);
      if (cur) { const k = pr(t, SC[s].a, SC[s].b - SC[s].a); ctx.fillStyle = GREEN; ctx.fillRect(x + 4, 58, (sw - 8) * k, 6); }
      text(`${String(i + 1).padStart(2, '0')}  ${TITLES[s].toUpperCase()}`, x + 4, 46, F(cur ? 800 : 600, 17), cur ? INK : MUTED);
    });
    ctx.restore();
  }
  // disclaimer
  text('Independent explainer · not an official government release · figures to 9 Dec 2026', W - 60, H - 22, F(500, 16), MUTED, 'right', 0.85);
}
function subtitles(t) {
  const n = NOTES.find(n => t >= n.t0 && t < n.t1); if (!n || t > END) return;
  const a = Math.min(pr(t, n.t0, 0.12), 1 - pr(t, n.t1 - 0.12, 0.12));
  ctx.save(); ctx.globalAlpha = a; ctx.font = F(600, 32); const tw = ctx.measureText(n.s).width;
  ctx.fillStyle = 'rgba(23,33,29,.92)'; rr(W / 2 - tw / 2 - 26, H - 118, tw + 52, 56, 10); ctx.fill();
  text(n.s, W / 2, H - 79, F(600, 32), PAPER, 'center'); ctx.restore();
}
function sceneAlpha(t, s) { return Math.min(pr(t, SC[s].a, 0.5), 1 - pr(t, SC[s].b - 0.45, 0.45)); }
function kicker(t, s, n, line) {
  const k = eout(pr(t, SC[s].a + 0.1, 0.6));
  text(String(n).padStart(2, '0'), 100, 178, F(800, 30), GREEN, 'left', k);
  text(TITLES[s], 150 + (1 - k) * 20, 178, F(800, 46), INK, 'left', k);
  if (line) text(line, 100, 222, F(500, 26), MUTED, 'left', k);
}

// ================= scenes =================
function sOpen(t) {
  const a = sceneAlpha(t, 'open'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const t1 = LN('a1').t, q = 'Has the Tinubu administration done anything?';
  const kq = pr(t, t1, 2.6), shown = q.slice(0, Math.round(q.length * kq));
  const lift = eio(pr(t, LN('a2').t - 0.4, 0.8));
  ctx.save(); ctx.translate(0, -lift * 200);
  text('REFORMS & RESULTS · 2023–2026', 160, 330, F(700, 24), GREEN, 'left', pr(t, 0.3, 0.6));
  const ql = wrap(shown, 1500, F(800, 84)); ql.forEach((l, i) => text(l, 160, 440 + i * 100, F(800, 84), INK));
  // "done" vs "achieved"
  const kd = pr(t, at('a1', 'But what'), 0.5), ka = pr(t, at('a1', 'achieved'), 0.5);
  if (kd > 0 && t < LN('a2').t + 0.2) {
    ctx.save(); ctx.globalAlpha *= 1 - pr(t, LN('a2').t - 0.5, 0.5);
    const y = 700; text('What it has', 160, y, F(500, 40), MUTED, 'left', kd);
    text('DONE', 160, y + 86, F(900, 92), INK, 'left', eout(kd));
    text('≠', 520, y + 80, F(800, 92), MUTED, 'center', ka);
    text('What it has', 640, y, F(500, 40), MUTED, 'left', ka);
    text('ACHIEVED', 640, y + 86, F(900, 92), GREEN, 'left', eout(ka));
    ctx.restore();
  }
  ctx.restore();
  // the three labels
  if (t > LN('a2').t - 0.2) {
    const rows = [['done', 'Delivered', 'Built, enacted or paid out — as reported by the source', at('a2', 'Delivered')],
      ['prog', 'In progress, or a target', 'Under way, phased, financed, or a stated goal', at('a2', 'In progress')],
      ['unproven', 'Not yet proven', 'The result for citizens is still to be shown', at('a2', 'not yet proven')]];
    text('Every claim gets a label', 160, 540, F(700, 30), MUTED, 'left', pr(t, LN('a2').t, 0.5));
    rows.forEach(([k, h, d, tt], i) => {
      const y = 590 + i * 118, kk = pr(t, tt - 0.15, 0.45);
      const w = chip(k, 160, y, kk, 1.15);
      text(d, 160 + 400, y + 34, F(500, 30), INK, 'left', eout(kk));
    });
  }
  ctx.restore();
}

function sHealth(t) {
  const a = sceneAlpha(t, 'health'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'health', 1, 'Figures reported by the Health Ministry, Nov 2026 review');
  const h1 = LN('h1').t, h2 = LN('h2').t, h3 = LN('h3').t;
  const swap = eio(pr(t, h3 - 0.2, 0.7));
  // left column of numbers
  ctx.save(); ctx.globalAlpha *= 1 - swap * 0.75;
  stat(t, at('h1', 'three thousand'), 100, 280, { value: 3526, label: 'primary health centres revitalised', kind: 'done', src: 'Health Ministry · reported, not audited', size: 104 });
  chip('prog', 100 + 34 + 430, 280 + 104 + 34 + 22, pr(t, at('h1', 'around nine'), 0.4), 0.82);
  text('+ about 900 more', 100 + 34 + 430, 280 + 104 + 34 + 100, F(600, 22), AMBER, 'left', pr(t, at('h1', 'around nine'), 0.4));
  // workers + insurance
  const kw = pr(t, h2 - 0.1, 0.5);
  if (kw > 0) {
    const y = 640; ctx.save(); ctx.globalAlpha *= eout(kw);
    text(fmt(count(t, h2, 1.4, 78054)), 134, y + 70, F(800, 76), INK); ctx.fillStyle = INK; ctx.fillRect(100, y, 6, 160);
    text('health workers trained', 134, y + 116, F(500, 28), INK);
    chip('done', 134, y + 134, pr(t, h2 + 0.5, 0.3), 0.7);
    // insurance bars
    const x0 = 560, kb = pr(t, at('h2', 'enrolment'), 1.2);
    text('Health-insurance enrolment', x0, y + 20, F(700, 24), INK, 'left', kb > 0);
    const bw = v => 300 * v / 24;
    [['before', 16, '#9C9483'], ['now', 24 * eout(pr(t, at('h2', 'to nearly'), 1.0)), GREEN]].forEach(([lab, v, c], i) => {
      const yy = y + 48 + i * 56; if (kb <= 0) return;
      ctx.fillStyle = c; ctx.fillRect(x0, yy, bw(i ? v : 16 * eout(kb)), 38);
      text(lab === 'before' ? '~16 M' : (v > 0.5 ? `~${Math.round(v)} M` : ''), x0 + bw(i ? v : 16 * eout(kb)) + 12, yy + 29, F(700, 24), INK);
    });
    source('Health Ministry, Nov 2026', 134, y + 220, 1);
    ctx.restore();
  }
  ctx.restore();
  // right: map of named facilities (Presidency commissioning record, May 2026)
  MAP = { cx: 8.3, cy: 9.0, k: 60, ox: 1400, oy: 540 };
  const km = pr(t, h1 + 0.6, 0.8);
  ctx.save(); ctx.globalAlpha *= eout(km) * (1 - swap);
  mapBase(1, []);
  const FAC = [[7.42, 9.07, 'Abuja · FMC Jabi specialist complex', 1, 0], [8.5, 11.97, 'Kano · Gadon Kaya PHC (new)', 0, -34], [6.53, 5.55, 'Aboh PHC, Delta', -1, 0], [7.93, 5.03, 'Uyo · teaching-hospital lab', 1, 0],
    [7.65, 11.15, 'Zaria · quality-control lab', -1, 10], [13.16, 11.85, 'Maiduguri · 50-bed rehab centre', 0, 38], [3.34, 6.55, 'Lagos · vaccine supply hub', 1, -20]];
  FAC.forEach(([lo, la, l, s, dy], i) => pin(lo, la, pr(t, h1 + 1.2 + i * 0.45, 0.4), GREEN, l, s, true, dy));
  text('7 facilities in the May 2026 commissioning record', 1400, 880, F(600, 22), INK, 'center', pr(t, h1 + 1.5, 0.5));
  text('upgrades and new units — not all new hospitals', 1400, 910, F(500, 20), MUTED, 'center', pr(t, h1 + 1.5, 0.5));
  ctx.restore();
  // h3: staffing sample, 97 of 100
  if (swap > 0) {
    ctx.save(); ctx.globalAlpha *= swap; const x0 = 1040, y0 = 270, c = 46;
    text('Independent sample · 1,480 PHCs in 16 states', x0, y0 - 20, F(700, 26), INK);
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), q = i % 10, x = x0 + q * c, y = y0 + r * c, on = i < 97, kk = pr(t, at('h3', 'ninety') - 1.2 + i * 0.012, 0.25);
      ctx.fillStyle = on && kk > 0 ? SLATE : '#D9D2C2'; if (!on) ctx.fillStyle = GREEN; ctx.globalAlpha = swap * (on ? lerp(0.25, 1, kk) : 1);
      rr(x, y, c - 8, c - 8, 5); ctx.fill();
    }
    ctx.globalAlpha = swap;
    const kt = pr(t, at('h3', 'ninety'), 0.5);
    text('97%', x0 + 500, y0 + 120, F(900, 120), SLATE, 'left', kt);
    wrap('fell short of national staffing standards', 300, F(600, 30)).forEach((l, i) => text(l, x0 + 500, y0 + 170 + i * 38, F(600, 30), INK, 'left', kt));
    chip('unproven', x0 + 500, y0 + 270, pr(t, at('h3', 'ninety') + 0.4, 0.4), 0.82);
    text('A sample — not a verdict on every renovated centre.', x0, y0 + 500, F(500, 24), MUTED, 'left', kt);
    source('Independent assessment reported by Premium Times', x0, y0 + 534, kt);
    ctx.restore();
  }
  ctx.restore();
}

const COAST = [[3.39, 6.45], [3.95, 6.43], [4.6, 6.28], [5.1, 5.95], [5.45, 5.55], [5.9, 5.1], [6.6, 4.45], [7.03, 4.82], [7.6, 4.55], [7.93, 4.65], [8.32, 4.95]];
const SOKBAD = [[5.24, 13.06], [4.2, 12.45], [3.85, 11.4], [3.7, 10.2], [3.4, 8.9], [3.3, 7.9], [3.05, 7.1], [2.88, 6.42]];
const CEA = [[8.32, 4.95], [8.1, 6.3], [7.8, 7.4], [7.49, 9.06]];
const AKM = [[8.39, 8.91], [8.86, 9.9], [9.84, 10.31], [11.17, 10.29], [12.19, 10.61], [13.16, 11.85]];
function sRoads(t) {
  const a = sceneAlpha(t, 'roads'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'roads', 2, 'Status as reported by the Works Ministry, Oct 2026');
  const r1 = LN('r1').t, r2 = LN('r2').t;
  MAP = { cx: 8.3, cy: 8.9, k: 72, ox: 1330, oy: 560 };
  mapBase(eout(pr(t, SC.roads.a + 0.2, 0.6)), ['Lagos', 'Abuja', 'Maiduguri']);
  // completed (green, solid)
  const done = [[[8.52, 8.49], [8.62, 8.55], [8.58, 8.42]], [[7.44, 10.52], [7.8, 10.62], [8.27, 10.67]], [[7.27, 4.62], [7.2, 4.5], [7.17, 4.43]], [[8.95, 11.95], [9.5, 12.2], [10.04, 12.45]]];
  const dT = [at('r1', 'Lafia'), at('r1', 'Kaduna'), at('r1', 'Bodo'), at('r1', 'Bodo') + 0.6];
  done.forEach((p, i) => route(p, pr(t, dT[i], 0.6), GREEN, 11, false));
  pin(8.56, 8.48, pr(t, dT[0], 0.4), GREEN, 'Lafia bypass', 1, true);
  pin(7.86, 10.62, pr(t, dT[1], 0.4), GREEN, 'Kaduna–Pambeguwa', 1, true);
  pin(7.2, 4.5, pr(t, dT[2], 0.4), GREEN, 'Bodo–Bonny', 1, true);
  pin(9.5, 12.2, pr(t, dT[3], 0.4), GREEN, 'Kwanar Danja–Hadejia', 0, true, -34);
  // corridors (amber, dashed): drawn as they are named; schematic lines
  const kc = pr(t, at('r2', 'Lagos'), 1.6), ks = pr(t, at('r2', 'Sokoto'), 1.6), ko = pr(t, at('r2', 'section by'), 1.4);
  route(CEA, ko, AMBER, 7, true, 0.7); route(AKM, ko, AMBER, 7, true, 0.7);
  route(COAST, kc, AMBER, 10, true); route(SOKBAD, ks, AMBER, 10, true);
  text('Lagos–Calabar', mx(2.9), my(5.05), F(800, 24), AMBER, 'left', kc); text('coastal highway', mx(2.9), my(5.05) + 28, F(700, 20), AMBER, 'left', kc);
  text('Sokoto–Badagry', mx(2.55), my(10.3), F(700, 22), AMBER, 'right', ks);
  // first section bracket + debt
  const kd = pr(t, at('r2', 'And they carry'), 0.5);
  if (kd > 0) {
    route(COAST.slice(0, 2), 1, '#B23A2A', 16, false, kd);
  }
  // left column: legend + debt card
  const lx = 100;
  const k1 = pr(t, r1 - 0.2, 0.5);
  text('Completed projects', lx + 30, 320, F(700, 30), INK, 'left', k1); chip('done', lx + 30, 340, pr(t, r1, 0.4), 0.8);
  ['Lafia bypass', 'Kaduna–Pambeguwa', 'Bodo–Bonny road & bridges', 'Kwanar Danja–Hadejia'].forEach((s, i) => text('—  ' + s, lx + 30, 430 + i * 38, F(500, 26), INK, 'left', pr(t, dT[i], 0.4)));
  const k2 = pr(t, r2 - 0.2, 0.5);
  text('Corridors, section by section', lx + 30, 640, F(700, 30), INK, 'left', k2); chip('prog', lx + 30, 660, pr(t, r2, 0.4), 0.8);
  text('Also: Calabar–Ebonyi–Abuja · Akwanga–Maiduguri', lx + 30, 750, F(500, 22), MUTED, 'left', ko);
  if (kd > 0) {
    ctx.save(); ctx.globalAlpha *= kd; rr(lx + 20, 790, 560, 118, 12); ctx.fillStyle = PAPER2; ctx.fill(); ctx.strokeStyle = '#B23A2A'; ctx.lineWidth = 2.5; ctx.stroke();
    text('$' + fmt(count(t, at('r2', 'seven hundred'), 1.2, 747)) + ' M loan', lx + 44, 850, F(800, 44), '#B23A2A');
    text('for the first 47.47 km of Lagos–Calabar', lx + 44, 888, F(500, 22), INK);
    ctx.restore(); source('Reuters, Jul 2025 · routes on map are schematic', lx + 30, 930, kd);
  } else source('Works Ministry, Oct 2026 · routes on map are schematic', lx + 30, 930, k1);
  ctx.restore();
}

function sPower(t) {
  const a = sceneAlpha(t, 'power'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'power', 3, 'Who regulates electricity — and who gets it');
  const e1 = LN('e1').t, e2 = LN('e2').t;
  const ka = pr(t, e1 + 0.2, 0.5);
  // Electricity Act card
  ctx.save(); ctx.globalAlpha *= eout(ka); rr(100, 290, 520, 210, 14); ctx.fillStyle = INK; ctx.fill();
  text('ELECTRICITY ACT', 136, 352, F(800, 26), '#E8C35A'); text('2023', 136, 450, F(900, 96), PAPER); ctx.restore();
  chip('done', 100, 520, pr(t, e1 + 0.6, 0.4), 0.82); text('Enacted law', 330, 551, F(500, 24), MUTED, 'left', ka);
  // 36 tiles, 16 filled
  const x0 = 760, y0 = 300, c = 112, t16 = at('e1', 'sixteen');
  text('States', x0, y0 - 24, F(700, 26), INK, 'left', ka);
  for (let i = 0; i < 36; i++) {
    const r = Math.floor(i / 9), q = i % 9, x = x0 + q * c, y = y0 + r * c * 0.82, on = i < 16, kk = pr(t, t16 + i * 0.07, 0.3);
    ctx.save(); ctx.globalAlpha *= ka; rr(x, y, c - 14, c * 0.82 - 14, 8);
    ctx.fillStyle = on ? (kk > 0 ? GREEN : PAPER2) : PAPER2; ctx.fill(); ctx.strokeStyle = on && kk > 0 ? GREEN : RULE; ctx.lineWidth = 2; ctx.stroke();
    if (on && kk > 0) { ctx.strokeStyle = PAPER; ctx.lineWidth = 5; ctx.lineCap = 'round'; const cx = x + (c - 14) / 2, cy = y + (c * 0.82 - 14) / 2, s = back(kk);
      ctx.beginPath(); ctx.moveTo(cx - 14 * s, cy); ctx.lineTo(cx - 4 * s, cy + 11 * s); ctx.lineTo(cx + 16 * s, cy - 13 * s); ctx.stroke(); }
    ctx.restore();
  }
  const kt = pr(t, t16 + 1.2, 0.5);
  text(`${Math.min(16, Math.floor(clamp((t - t16) / (16 * 0.07)) * 16))} of 36`, x0, y0 + 4 * c * 0.82 + 60, F(900, 72), GREEN, 'left', pr(t, t16, 0.3));
  text('states regulate their own electricity markets (Jul 2026)', x0 + 310, y0 + 4 * c * 0.82 + 50, F(500, 26), INK, 'left', kt);
  source('NERC, Jul 2026 · the outcome to watch is hours of supply', x0 + 310, y0 + 4 * c * 0.82 + 84, kt);
  // DARES target (people outlines)
  const kd = pr(t, e2 - 0.2, 0.6);
  if (kd > 0) {
    ctx.save(); ctx.globalAlpha *= eout(kd); const y = 700;
    rr(100, y - 50, 560, 300, 14); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = AMBER; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
    text('17.5 M people', 130, y + 20, F(800, 56), AMBER);
    text('DARES off-grid programme · $750 M (World Bank, 2023)', 130, y + 60, F(500, 21), INK);
    for (let i = 0; i < 10; i++) { const px = 140 + i * 48, py = y + 110; ctx.strokeStyle = AMBER; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(px, py + 34, 17, Math.PI, 0); ctx.stroke(); }
    chip('target', 130, y + 172, pr(t, at('e2', 'That is a target'), 0.4), 0.82);
    text('not a count of connections', 330, y + 203, F(600, 22), AMBER, 'left', pr(t, at('e2', 'not a count'), 0.4));
    ctx.restore();
  }
  ctx.restore();
}

function sSchool(t) {
  const a = sceneAlpha(t, 'school'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'school', 4, 'Student finance, skills and school systems');
  const s1 = LN('s1').t, s2 = LN('s2').t;
  stat(t, at('s1', 'three hundred'), 100, 300, { value: 375.28, dec: 2, prefix: '₦', suffix: ' bn', label: 'paid out in student loans by 29 Oct 2026 — school charges and upkeep', kind: 'done', src: 'NELFUND · reported disbursements', size: 150, w: 900, cnt: 1.8 });
  // side programmes
  const ks = pr(t, at('s1', 'reports') , 0.5);
  [['TVET · free vocational training, launched May 2025', 'prog'], ['Curriculum review, 2025', 'prog'], ['HOPE-EDU · $500 M World Bank, 2025', 'target']].forEach(([s, k], i) => {
    const y = 330 + i * 120; text(s, 1150, y, F(600, 27), INK, 'left', pr(t, ks ? at('s1', 'reports') + 0.8 + i * 0.5 : 1e9, 0.4));
    chip(k, 1150, y + 16, pr(t, at('s1', 'reports') + 1.0 + i * 0.5, 0.4), 0.72);
  });
  // outcomes
  const ko = pr(t, s2 - 0.2, 0.5);
  if (ko > 0) {
    ctx.save(); ctx.globalAlpha *= eout(ko); rr(1130, 720, 690, 180, 14); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = SLATE; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
    text('Are children learning more?', 1160, 780, F(800, 36), INK);
    text('literacy · numeracy · out-of-school numbers', 1160, 820, F(500, 22), MUTED);
    chip('unproven', 1160, 838, pr(t, s2 + 0.3, 0.4), 0.72); ctx.restore();
  }
  ctx.restore();
}

function sMoney(t) {
  const a = sceneAlpha(t, 'money'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'money', 5, 'Revenue growth 2023 → 2025, after inflation (2023 = 100)');
  const m1 = LN('m1').t, m2 = LN('m2').t;
  const base = 800, sc = 2.4, x0 = 260, bw = 220, gap = 140;
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 - 60, base); ctx.lineTo(x0 + 3 * (bw + gap) + 20, base); ctx.stroke();
  // baseline 100 line
  const y100 = base - 100 * sc; ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = MUTED; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 60, y100); ctx.lineTo(x0 + 3 * (bw + gap) + 20, y100); ctx.stroke(); ctx.restore();
  text('2023 level = 100', x0 + 3 * (bw + gap) + 20, y100 - 12, F(600, 20), MUTED, 'right');
  const bars = [['Federation revenue', 169, at('m1', 'federation'), '+69%'], ['State revenue', 193, at('m1', 'and state'), '+93%']];
  bars.forEach(([lab, v, tt, d], i) => {
    const x = x0 + i * (bw + gap), k = eout(pr(t, tt, 1.2)), val = lerp(100, v, k), h = val * sc;
    ctx.fillStyle = '#B9B19E'; ctx.fillRect(x, base - 100 * sc, bw * 0.28, 100 * sc); // 2023 stub
    ctx.fillStyle = GREEN; ctx.fillRect(x + bw * 0.32, base - h, bw * 0.68, h);
    text(lab, x, base + 40, F(700, 26), INK); text('2023  ·  2025', x, base + 72, F(500, 20), MUTED);
    text(k > 0 ? `+${Math.round(val - 100)}%` : '', x + bw * 0.32, base - h - 18, F(900, 54), GREEN);
  });
  const kc = pr(t, at('m1', 'after inflation'), 0.4);
  chip('done', x0, 230, kc, 0.82); text('Real terms — not just bigger naira figures', x0 + 220, 261, F(500, 24), INK, 'left', kc);
  // households: the missing bar
  const kh = pr(t, m2 - 0.2, 0.6);
  if (kh > 0) {
    const x = x0 + 2 * (bw + gap) + 40; ctx.save(); ctx.globalAlpha *= eout(kh);
    ctx.strokeStyle = SLATE; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.strokeRect(x, base - 100 * sc, bw, 100 * sc); ctx.setLineDash([]);
    text('?', x + bw / 2, base - 100 * sc / 2 + 30, F(900, 96), SLATE, 'center');
    text('Household purchasing power', x, base + 40, F(700, 26), INK); text('squeezed by inflation', x, base + 72, F(500, 20), MUTED);
    chip('unproven', x, base - 100 * sc - 72, pr(t, m2 + 0.5, 0.4), 0.72);
    ctx.restore();
    const kq = pr(t, at('m2', 'A richer'), 0.5);
    text('A richer government', 1460, 420, F(800, 44), GREEN, 'left', kq);
    text('≠', 1460, 490, F(800, 54), MUTED, 'left', kq);
    text('a richer family', 1460, 560, F(800, 44), SLATE, 'left', kq);
  }
  source('World Bank, Nigeria Development Update, Oct 2026', x0 - 60, 930, pr(t, m1, 0.5));
  ctx.restore();
}

function sLaws(t) {
  const a = sceneAlpha(t, 'laws'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'laws', 6, 'What is enacted, and what still has to follow');
  const t1 = LN('t1').t, t2 = LN('t2').t;
  // four tax laws as documents
  const kt = pr(t, t1, 0.4);
  for (let i = 0; i < 4; i++) {
    const k = eout(pr(t, at('t1', 'Four tax') + i * 0.15, 0.4)), x = 100 + i * 34, y = 300 + i * 18 + (1 - k) * 40;
    ctx.save(); ctx.globalAlpha *= k; rr(x, y, 300, 380, 10); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = RULE; for (let j = 0; j < 8; j++) ctx.fillRect(x + 30, y + 120 + j * 28, 240 - (j % 3) * 40, 8);
    text('TAX LAW', x + 30, y + 60, F(800, 26), INK); text(String(i + 1), x + 270, y + 64, F(900, 36), GREEN, 'right'); ctx.restore();
  }
  text('4 tax laws · in force from Jan 2026', 100, 780, F(700, 30), INK, 'left', kt);
  text('Reliefs for lower incomes and small companies', 100, 818, F(500, 24), MUTED, 'left', kt);
  chip('done', 100, 836, pr(t, at('t1', 'with relief'), 0.4), 0.72); text('enacted', 290, 866, F(500, 22), MUTED, 'left', kt);
  text('Next: VAT & withholding-tax rules from 1 Jan 2027', 100, 930, F(600, 22), AMBER, 'left', pr(t, at('t1', 'small companies'), 0.5));
  // state police: three-step timeline
  const ks = pr(t, t2 - 0.2, 0.5);
  if (ks > 0) {
    const x0 = 760, y = 420;
    ctx.save(); ctx.globalAlpha *= ks;
    rr(x0, 260, 300, 120, 12); ctx.fillStyle = INK; ctx.fill(); text('8 DEC', x0 + 150, 328, F(900, 54), PAPER, 'center'); text('2026', x0 + 150, 364, F(700, 24), '#E8C35A', 'center');
    ctx.restore();
    const steps = [['State police amendment signed', 'done', at('t2', 'the President signed'), 'Constitution altered'], ['National Policing Law', 'prog', at('t2', 'A policing law'), 'Framework still to be passed'],
      ['Safer roads, farms and homes', 'unproven', at('t2', 'real results'), 'Judged by civilian safety']];
    steps.forEach(([h, k, tt, sub], i) => {
      const x = x0 + i * 360, kk = pr(t, tt - 0.1, 0.5);
      ctx.save(); ctx.globalAlpha *= eout(kk);
      if (i) { ctx.strokeStyle = RULE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 330, y + 10); ctx.lineTo(x - 30, y + 10); ctx.stroke(); }
      ctx.fillStyle = STAT[k].c; ctx.beginPath(); ctx.arc(x, y + 10, 16, 0, 7); ctx.fill();
      wrap(h, 320, F(700, 28)).forEach((l, j) => text(l, x - 16, y + 80 + j * 36, F(700, 28), INK));
      text(sub, x - 16, y + 160, F(500, 22), MUTED);
      ctx.restore(); chip(k, x - 16, y + 186, pr(t, tt + 0.3, 0.4), 0.72);
    });
    source('Presidency · Channels TV · Reuters, 8 Dec 2026', x0, 930, ks);
  }
  ctx.restore();
}

function tractor(x, y, s, color, fill) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3 / s * 0.9; ctx.strokeStyle = color; ctx.fillStyle = fill || 'transparent';
  ctx.beginPath(); ctx.rect(-20, -16, 26, 14); ctx.rect(2, -28, 14, 26); fill ? ctx.fill() : 0; ctx.stroke();
  ctx.beginPath(); ctx.arc(-14, 4, 10, 0, 7); fill ? ctx.fill() : 0; ctx.stroke();
  ctx.beginPath(); ctx.arc(14, 7, 7, 0, 7); fill ? ctx.fill() : 0; ctx.stroke(); ctx.restore();
}
function sFarms(t) {
  const a = sceneAlpha(t, 'farms'); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'farms', 7, 'Mechanisation programme launched June 2025');
  const g = LN('g1').t, kp = pr(t, at('g1', 'handed out'), 2.6);
  text('2,000', 100, 420, F(900, 150), INK, 'left', pr(t, g, 0.4));
  text('tractors · one programme', 100, 470, F(600, 32), INK, 'left', pr(t, g, 0.4));
  chip('prog', 100, 500, pr(t, at('g1', 'in phases'), 0.4), 0.82); text('phased distribution', 330, 531, F(500, 24), MUTED, 'left', pr(t, at('g1', 'in phases'), 0.4));
  // 20 icons, each = 100 tractors; phases fill
  for (let i = 0; i < 20; i++) {
    const x = 1000 + (i % 5) * 160, y = 330 + Math.floor(i / 5) * 130, on = i / 20 < kp * 0.6;
    ctx.save(); ctx.globalAlpha *= pr(t, g + 0.3 + i * 0.03, 0.3); tractor(x, y, 2.0, on ? AMBER : '#B9B19E', on ? '#F2DDAE' : null); ctx.restore();
  }
  text('each icon = 100 tractors · fill shows phasing, not a verified count', 1000, 880, F(500, 20), MUTED, 'left', pr(t, g + 0.6, 0.4));
  const kn = pr(t, at('g1', 'One programme'), 0.5);
  if (kn > 0) {
    ctx.save(); ctx.globalAlpha *= eout(kn); rr(100, 640, 760, 160, 14); ctx.fillStyle = PAPER2; ctx.fill();
    text('2,000 in 2025  +  2,000 in 2026', 136, 706, F(700, 34), MUTED);
    ctx.strokeStyle = '#B23A2A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(130, 694); ctx.lineTo(130 + 520 * pr(t, at('g1', 'One programme') + 0.3, 0.4), 694); ctx.stroke();
    text('Same programme, reported twice', 136, 760, F(800, 32), INK); ctx.restore();
  }
  source('Ministry announcements, Jun 2025 & Feb 2026 · test: farmers can hire working tractors', 100, 930, pr(t, g, 0.4));
  ctx.restore();
}

function sVerdict(t) {
  const a = Math.min(pr(t, SC.verdict.a, 0.5), 1 - pr(t, END - 0.3, 0.5)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  kicker(t, 'verdict', 8, 'Three questions, kept separate');
  const Q = [['v1', 'Has the government acted?', 'yes', 'Laws, finance, regulators, disbursements and facilities', 'acted'],
    ['v2', 'Is every programme delivered?', 'notyet', 'Many are targets, phased, financed or unfinished', 'delivered'],
    ['v3', 'Has everyday life improved enough?', 'notproven', 'Project counts cannot show this; poverty remains high', 'improved']];
  Q.forEach(([id, q, k, sub, word], i) => {
    const y = 330 + i * 190, kq = pr(t, i ? LN(id).t - 0.1 : at('v1', 'Has the'), 0.5), ka = pr(t, at(id, i === 0 ? 'Yes' : i === 1 ? 'Not yet' : 'That is'), 0.4);
    text(String(i + 1), 100, y + 46, F(900, 64), RULE, 'left', kq);
    text(q, 180, y + 40, F(800, 52), INK, 'left', eout(kq)); text(sub, 180, y + 88, F(500, 26), MUTED, 'left', ka);
    chip(k, 1800, y - 4, ka, 1.4, 'right');
    ctx.fillStyle = RULE; ctx.globalAlpha = a * kq; ctx.fillRect(100, y + 128, 1720 * eout(kq), 2); ctx.globalAlpha = a;
  });
  // closing line
  const kc = pr(t, LN('v4').t - 0.2, 0.6);
  if (kc > 0) {
    ctx.save(); ctx.globalAlpha *= eout(kc); ctx.fillStyle = PAPER; ctx.globalAlpha *= 0.94; ctx.fillRect(0, 250, W, 760); ctx.restore();
    text('Credit the work.', W / 2, 520, F(900, 104), GREEN, 'center', eout(kc));
    text('Keep measuring the results.', W / 2, 660, F(900, 104), INK, 'center', eout(pr(t, at('v4', 'And keep'), 0.5)));
  }
  ctx.restore();
}

function sEnd(t) {
  const k = pr(t, END - 0.3, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha = eout(k) * (1 - pr(t, DUR - 0.7, 0.6));
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
  text('REFORMS & RESULTS · 2023–2026', 120, 170, F(800, 30), '#E8C35A');
  text('Sources', 120, 250, F(800, 56), PAPER);
  const S = ['Federal Ministry of Health · Nov 2026 review (PHCs, workers, insurance)', 'Presidency · May 2026 commissioning record (facilities)', 'Premium Times · independent PHC staffing assessment',
    'Federal Ministry of Works · Oct 2026 account (completed projects)', 'Reuters · Jul 2025 ($747 M Lagos–Calabar loan); Dec 2026 (state police)', 'NERC · Jul 2026 (16 states regulating electricity)',
    'World Bank · DARES (2023), HOPE-EDU (2025), Nigeria Development Update (Oct 2026)', 'NELFUND · disbursements to 29 Oct 2026', 'Federal tax laws 2025; Presidency, 8 Dec 2026',
    'Map: Natural Earth outline; road routes are schematic'];
  S.forEach((s, i) => text('·  ' + s, 120, 330 + i * 52, F(500, 28), '#D8D2C4', 'left', pr(t, END + 0.2 + i * 0.08, 0.4)));
  text('Figures are as reported by each source — official figures are not independently audited.', 120, 900, F(600, 26), '#E8C35A', 'left', pr(t, END + 1, 0.5));
  text('Independent explainer · not an official government release · figures to 9 Dec 2026', 120, 950, F(500, 24), '#A9A395', 'left', pr(t, END + 1, 0.5));
  ctx.restore();
}

// ---------------- sound cues ----------------
const EV = [];
SCENES.slice(1).forEach(s => EV.push({ t: SC[s].a + 0.1, type: 'whoosh' }));
['Delivered', 'In progress', 'not yet proven'].forEach(f => EV.push({ t: at('a2', f) - 0.15, type: 'pop' }));
[['h1', 'three thousand', 1.6], ['h2', 'Seventy', 1.4], ['r2', 'seven hundred', 1.2], ['s1', 'three hundred', 1.8], ['m1', 'federation', 1.2], ['m1', 'and state', 1.2]].forEach(([id, f, d]) => EV.push({ t: at(id, f), type: 'counter', dur: d }));
EV.push({ t: at('h3', 'ninety') - 1.2, type: 'counter', dur: 1.2 });
EV.push({ t: at('e1', 'sixteen'), type: 'counter', dur: 1.1 });
['Lafia', 'Kaduna', 'Bodo'].forEach(f => EV.push({ t: at('r1', f), type: 'tick' }));
EV.push({ t: at('t2', 'the President signed'), type: 'stamp' });
[['v1', 'Yes'], ['v2', 'Not yet'], ['v3', 'That is']].forEach(([id, f]) => EV.push({ t: at(id, f), type: 'verdict' }));
EV.sort((a, b) => a.t - b.t);

function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  chrome(t);
  sOpen(t); sHealth(t); sRoads(t); sPower(t); sSchool(t); sMoney(t); sLaws(t); sFarms(t); sVerdict(t);
  subtitles(t); sEnd(t);
}
window.DUR = DUR; window.EV = EV; window.NOTES = NOTES; window.render = render;
window.VOICE = TL.lines.map(l => ({ id: l.id, t: l.t, say: l.say })); window.SILENCES = [];
document.fonts.load(F(800, 40)).then(() => document.fonts.ready).then(() => { render(0); window.READY = true; });
})();
