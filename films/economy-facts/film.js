// "He said. Here are the facts." · vertical fact-file video. Deterministic: window.render(t).
// The speaker's clips are overlaid later by ffmpeg into the VIDEO rect while a clip item plays.
(() => {
const W = 1080, H = 1920, TL = window.TL, DUR = TL.dur;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, d) => clamp((t - a) / d);
const eout = k => 1 - Math.pow(1 - k, 3), back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const GREEN = '#0F6B3A', DGREEN = '#0B4D2A', PAPER = '#EEF2EA', INK = '#15201A', RED = '#C8322B', YEL = '#FFE066', GOLD = '#F2B705';
const VIDEO = { x: 236, y: 262, w: 608, h: 1070 }; window.VIDEO = VIDEO;
const IMG = {}; ['speaker1', 'speaker2'].forEach(k => { const i = new Image(); i.src = `img/${k}.jpg`; IMG[k] = i; });
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const box = (x, y, w, h, r, fill, sh = true) => { if (sh) { g.save(); g.fillStyle = 'rgba(20,40,25,.14)'; rr(x + 6, y + 10, w, h, r); g.fill(); g.restore(); } g.fillStyle = fill; rr(x, y, w, h, r); g.fill(); };
const txt = (s, x, y, font, col, align = 'left', base = 'alphabetic') => { g.font = font; g.fillStyle = col; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y); };
function wrap(s, font, maxW) { g.font = font; const out = []; let line = ''; for (const w of s.split(' ')) { const tryL = line ? line + ' ' + w : w; if (g.measureText(tryL).width > maxW && line) { out.push(line); line = w; } else line = tryL; } if (line) out.push(line); return out; }

// ---------- what each narration line shows ----------
const SRC = { clip: 'Finance Ministry event, clip shared on WhatsApp',
  g26: 'The Guardian Nigeria, reporting CBN Governor Olayemi Cardoso, 2026', bd30: 'BusinessDay, on CBN Ways and Means data',
  bdFeb: 'BusinessDay and TheCable, February 2024', nbsInf: 'NBS CPI report, via Daily Trust, 16 December 2026',
  sp: 'S&P Global Commodity Insights, December 2025', td: 'ThisDay, 9 June 2026', nm: 'NMDPRA, via Nairametrics, 11 March 2026',
  bea: 'US Bureau of Economic Analysis, February 2025', nbsT: 'NBS foreign trade report, via Nairametrics, 14 March 2026' };
const C = {
  0: { card: { k: 'title', kick: 'Three questions', title: "Nigeria's economy", sub: 'What the Finance Ministry speaker said, and the public numbers behind it.', img: 'speaker1' }, panel: ['He said it.', 'Here are the facts'], src: SRC.clip, part: 0 },
  1: { card: { k: 'q', n: 1, q: 'What is fiscal dominance?' }, panel: ['Question 1', 'Fiscal dominance'], src: '', part: 1 },
  3: { card: { k: 'stat', said: 'We printed around 30 trillion naira', label: "CBN 'Ways and Means' loans to government", value: '₦26.95', unit: 'trillion', note: 'Peak, May 2023' }, panel: ['Peak, May 2023', '₦26.95 trillion'], src: SRC.g26, part: 1 },
  4: { card: { k: 'stat', said: 'We printed around 30 trillion naira', label: 'Including loans securitised later', value: '₦30.91', unit: 'trillion', note: 'Reported total' }, panel: ['With securitised loans', 'Over ₦30 trillion'], src: SRC.bd30, part: 1 },
  6: { card: { k: 'doc', head: 'February 2024: the Central Bank', text: 'CBN Governor Olayemi Cardoso said the bank would no longer grant Ways and Means advances to the federal government until the outstanding balance was repaid, citing the limit in section 38 of the CBN Act.', hl: ['no longer grant Ways and Means advances'] }, panel: ['February 2024', 'No new CBN loans'], src: SRC.bdFeb, part: 1 },
  7: { card: { k: 'bars', head: 'Ways and Means balance', rows: [['May 2023', 26.95, RED], ['January 2026', 2.84, GREEN]], unit: '₦ trillion' }, panel: ['January 2026', '₦2.84 trillion'], src: SRC.g26, part: 1 },
  8: { card: { k: 'stat', label: 'Headline inflation, November 2026', value: '13.92', unit: '%', note: 'Sixth monthly fall in a row', col: GREEN }, panel: ['Inflation', 'Down to 13.92%'], src: SRC.nbsInf, part: 1 },
  10: { card: { k: 'q', n: 2, q: 'Should fuel import licences be stopped?' }, panel: ['Question 2', 'Fuel imports'], src: '', part: 2 },
  12: { card: { k: 'doc', head: 'December 2025: Dangote refinery', text: "The refinery's petrol (RFCC) unit was taken down for a planned turnaround that began in early December 2025.", hl: ['planned turnaround'], said: 'Even the Dangote Refinery went through some maintenance' }, panel: ['December 2025', 'Planned maintenance'], src: SRC.sp, part: 2 },
  13: { card: { k: 'doc', head: 'June 2026: imports fill the gap', text: 'Industry data showed the rise in fuel imports was largely driven by maintenance at the Dangote refinery in Lekki.', hl: ['rise in fuel imports', 'maintenance'] }, panel: ['June 2026', 'Imports filled the gap'], src: SRC.td, part: 2 },
  15: { card: { k: 'doc', head: 'The regulator, NMDPRA', text: 'Petrol import licences will only be issued when domestic production is insufficient to meet national demand.', hl: ['only be issued when domestic production is insufficient'] }, panel: ['The rule', 'Import only when needed'], src: SRC.nm, part: 2 },
  16: { card: { k: 'q', n: 3, q: 'Is Nigeria dependent on imports?' }, panel: ['Question 3', 'Import dependence'], src: '', part: 3 },
  18: { card: { k: 'stat', said: 'They import 911 billion dollars more than they export', label: 'United States trade deficit, 2024', value: '$918.4', unit: 'billion', note: 'Goods and services', col: RED }, panel: ['United States, 2024', '$918 billion deficit'], src: SRC.bea, part: 3 },
  19: { card: { k: 'bars', head: "Nigeria's trade, 2025", rows: [['Exports', 85.13, GREEN], ['Imports', 67.35, RED]], unit: '₦ trillion', foot: 'Surplus: ₦17.78 trillion' }, panel: ['Nigeria, 2025', '₦17.78 trillion surplus'], src: SRC.nbsT, part: 3 },
  21: { card: { k: 'stat', said: "We don't want to be exporting raw materials", label: "Crude oil's share of Nigeria's export earnings, 2025", value: '55.72', unit: '%', note: 'Why diversification matters', col: GOLD }, panel: ['Crude oil share', '55.72% of exports'], src: SRC.nbsT, part: 3 },
  23: { card: { k: 'end' }, panel: ['He said it.', 'Check the numbers'], src: 'Sources: CBN, NBS, NMDPRA, US BEA, via the reports shown', part: 4 },
};
const PARTS = ['', 'Question 1 of 3 · Fiscal dominance', 'Question 2 of 3 · Fuel imports', 'Question 3 of 3 · Imports', 'The facts'];
const ITEMS = TL.items.map(it => ({ ...it, spec: it.k === 'n' ? C[it.i] : null }));
let part = 0; ITEMS.forEach(it => { if (it.spec) part = it.spec.part; it.part = part; });
const cur = t => { let c = ITEMS[0]; for (const it of ITEMS) if (t >= it.t0 - .2) c = it; return c; };

// ---------- frame pieces ----------
function header(t) {
  g.fillStyle = GREEN; g.fillRect(0, 0, W, 64); g.save(); g.beginPath(); g.rect(0, 0, W, 64); g.clip(); g.fillStyle = 'rgba(255,255,255,.14)';
  const sh = (t * 18) % 80; for (let x = -100; x < W + 100; x += 80) { g.beginPath(); g.moveTo(x + sh, 0); g.lineTo(x + 40 + sh, 0); g.lineTo(x + sh, 64); g.lineTo(x - 40 + sh, 64); g.fill(); } g.restore();
  g.fillStyle = GOLD; g.fillRect(0, 64, W, 8);
  txt('He said. Here are the facts.', 44, 138, '800 40px MX', INK);
  g.font = '800 26px MX'; const hw = g.measureText('Hon. OMOTONSORE').width + 40; box(W - 44 - hw, 102, hw, 50, 25, INK, false); txt('Hon. OMOTONSORE', W - 44 - hw / 2, 136, '800 26px MX', '#fff', 'center');
}
function partChip(t, it) {
  const s = PARTS[it.part]; if (!s) return; g.font = '600 30px MS'; const w = g.measureText(s).width + 44;
  box(44, 178, w, 54, 14, '#fff', false); g.fillStyle = GREEN; g.fillRect(44, 178, 8, 54); txt(s, 66, 214, '600 30px MS', DGREEN);
}
function phrases(words, maxW, font) { const ph = []; let cur = []; g.font = font;
  for (const w of words) { const tr = [...cur, w].map(x => x[0]).join(' '); if (cur.length && (g.measureText(tr).width > maxW || w[1] - cur[cur.length - 1][2] > .7)) { ph.push(cur); cur = []; } cur.push(w); if (/[.?!]$/.test(w[0]) && cur.length > 2) { ph.push(cur); cur = []; } }
  if (cur.length) ph.push(cur); return ph; }
function panel(t, it) {
  const x = 60, y = 1380, w = W - 120, h = 330;
  box(x - 14, y - 14, w + 28, h + 28, 34, '#1F2A24'); g.fillStyle = '#D9F2CF'; rr(x, y, w, h, 24); g.fill();
  // bezel buttons
  for (let i = 0; i < 3; i++) { g.fillStyle = '#3A4A40'; rr(x + w - 70 - i * 46, y + h + 2, 34, 8, 4); g.fill(); }
  if (it.k === 'c') {   // live caption of the speaker
    txt('He said', x + 36, y + 62, '600 32px MS', '#3F6B4E');
    const font = '800 60px MX', ph = phrases(it.words, w - 72, font); let line = null;
    for (const p of ph) if (t >= p[0][1] - .05) line = p; if (!line || t > line[line.length - 1][2] + 1.2) return;
    const lines = [line]; let yy = y + 190; g.font = font; let xx = x + 36;
    for (const w2 of line) { const said = t >= w2[1]; g.fillStyle = said ? INK : 'rgba(21,32,26,.35)'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      const ww = g.measureText(w2[0] + ' ').width; if (xx + ww > x + w - 30) { xx = x + 36; yy += 74; } g.fillText(w2[0], xx, yy); xx += ww; }
    return;
  }
  const [lab, big] = it.spec.panel, k = eout(pr(t, it.t0, .45));
  g.globalAlpha = k; txt(lab, x + 36, y + 62, '600 32px MS', '#3F6B4E');
  let fs = 96; g.font = `800 ${fs}px MX`; while (g.measureText(big).width > w - 72 && fs > 50) { fs -= 4; g.font = `800 ${fs}px MX`; }
  txt(big, x + 36 + (1 - k) * 30, y + 205, `800 ${fs}px MX`, INK);
  // narrator subtitle line (small) under the big phrase
  const ph = phrases(it.words, w - 72, '600 30px MS'); let line = null; for (const p of ph) if (t >= p[0][1] - .05) line = p;
  if (line) txt(line.map(x2 => x2[0]).join(' '), x + 36, y + 282, '600 30px MS', '#2E5A3C');
  g.globalAlpha = 1;
}
function footer(t, it) {
  const s = it.k === 'c' ? SRC.clip : it.spec.src; if (s) txt(s, 60, 1772, '600 26px MS', '#4A5A50');
  g.fillStyle = GREEN; g.fillRect(0, 1800, W, 120); g.fillStyle = DGREEN; g.fillRect(0, 1800, W, 10);
  g.fillStyle = 'rgba(255,255,255,.25)'; rr(60, 1850, W - 120, 14, 7); g.fill(); g.fillStyle = GOLD; rr(60, 1850, (W - 120) * clamp(t / DUR), 14, 7); g.fill();
}
// ---------- cards ----------
function saidRow(t, it, s, y) { const k = eout(pr(t, it.t0, .5)); g.globalAlpha = k; const im = IMG.speaker1;
  g.save(); rr(60, y, 120, 120, 16); g.clip(); if (im.complete) g.drawImage(im, 60, y, 120, 120); g.restore();
  txt('He said', 204, y + 34, '600 28px MS', '#3F6B4E'); const ls = wrap(`“${s}”`, '800 40px MX', W - 280); ls.slice(0, 2).forEach((l, i) => txt(l, 204, y + 82 + i * 46, '800 40px MX', INK)); g.globalAlpha = 1; }
function card(t, it) {
  const c = it.spec.card, k = eout(pr(t, it.t0, .45)), dy = (1 - k) * 40; g.save(); g.globalAlpha = k; g.translate(0, dy);
  const x = 60, w = W - 120;
  if (c.k === 'title') {
    const im = IMG[c.img]; g.save(); rr(x, 270, 420, 420, 24); g.clip(); if (im.complete) g.drawImage(im, x, 270, 420, 420); g.restore();
    box(x + 450, 270, w - 450, 420, 24, GREEN); txt('3', x + 450 + (w - 450) / 2, 520, '800 260px MX', '#fff', 'center'); txt('questions', x + 450 + (w - 450) / 2, 610, '800 50px MX', '#D9F2CF', 'center');
    txt(c.title, x, 820, '800 84px MX', INK); wrap(c.sub, '600 40px MS', w).forEach((l, i) => txt(l, x, 900 + i * 54, '600 40px MS', '#33453A'));
    ['Fiscal dominance', 'Fuel imports', 'Import dependence'].forEach((s, i) => { const kk = eout(pr(t, it.t0 + .6 + i * .35, .4)); g.globalAlpha = k * kk; box(x, 1050 + i * 86, w, 70, 14, '#fff');
      txt(`${i + 1}`, x + 40, 1098 + i * 86, '800 36px MX', GREEN, 'center'); txt(s, x + 80, 1098 + i * 86, '800 36px MX', INK); }); g.globalAlpha = k;
  } else if (c.k === 'q') {
    box(x, 400, w, 700, 30, GREEN); txt(`Question ${c.n}`, x + 60, 520, '800 54px MX', '#D9F2CF');
    wrap(c.q, '800 96px MX', w - 120).forEach((l, i) => txt(l, x + 60, 660 + i * 112, '800 96px MX', '#fff'));
    const im = IMG[c.n === 3 ? 'speaker2' : 'speaker1']; g.save(); rr(x + w - 220, 900, 170, 170, 20); g.clip(); if (im.complete) g.drawImage(im, x + w - 220, 900, 170, 170); g.restore();
  } else if (c.k === 'stat') {
    let y = 270; if (c.said) { saidRow(t, it, c.said, y); y += 200; }
    box(x, y, w, 640, 30, '#fff'); wrap(c.label, '600 38px MS', w - 100).forEach((l, i) => txt(l, x + 50, y + 80 + i * 50, '600 38px MS', '#33453A'));
    const num = parseFloat(c.value.replace(/[^\d.]/g, '')), pre = c.value.replace(/[\d.]/g, ''), kk = eout(pr(t, it.t0 + .2, .8)), dec = (c.value.split('.')[1] || '').length;
    const shown = pre + (num * kk).toFixed(dec); let fs = 190; g.font = `800 ${fs}px MX`; while (g.measureText(shown + ' ' + c.unit).width > w - 100) { fs -= 6; g.font = `800 ${fs}px MX`; }
    txt(shown, x + 50, y + 380, `800 ${fs}px MX`, c.col || GREEN); const sw = g.measureText(shown).width; txt(c.unit, x + 60 + sw, y + 380, '800 64px MX', INK);
    box(x + 50, y + 470, w - 100, 100, 18, c.col === RED ? '#FBE3E1' : '#E3F4DA', false); txt(c.note, x + 80, y + 535, '800 40px MX', c.col === RED ? RED : DGREEN);
  } else if (c.k === 'doc') {
    let y = 270; if (c.said) { saidRow(t, it, c.said, y); y += 200; }
    const lines = wrap(c.text, '400 54px SS', w - 100), lh = 78, hgt = lines.length * lh + 90; y = Math.max(y, 270 + (1060 - (y - 270) - 90 - hgt) / 2 + (y - 270));
    txt(c.head, x, y + 50, '800 52px MX', INK); y += 90;
    box(x, y, w, hgt, 18, '#FFFDF6'); g.fillStyle = '#E7E2D3'; g.fillRect(x, y, 10, hgt);
    const hk = pr(t, it.t0 + .8, 1.0); g.font = '400 54px SS'; const all = c.text.split(' '), on = new Set();
    for (const h of c.hl) { const hw = h.split(' '); for (let i = 0; i + hw.length <= all.length; i++) if (hw.every((x2, j) => all[i + j].replace(/[.,]/g, '') === x2.replace(/[.,]/g, ''))) for (let j = 0; j < hw.length; j++) on.add(i + j); }
    let gi = 0; lines.forEach((l, i) => { const ly = y + 80 + i * lh; let lx = x + 50;
      for (const wd of l.split(' ')) { const ww = g.measureText(wd + ' ').width; if (on.has(gi)) { g.fillStyle = `rgba(255,224,102,${.95 * hk})`; g.fillRect(lx - 4, ly - 44, ww + 4, 60); } lx += ww; gi++; }
      txt(l, x + 50, ly, '400 54px SS', '#2A2620'); });
  } else if (c.k === 'bars') {
    box(x, 300, w, 900, 30, '#fff'); txt(c.head, x + 50, 390, '800 54px MX', INK); txt(c.unit, x + 50, 444, '600 32px MS', '#5A6A60');
    const max = Math.max(...c.rows.map(r => r[1]));
    c.rows.forEach(([lab, v, col], i) => { const kk = eout(pr(t, it.t0 + .3 + i * .4, 1.0)), by = 540 + i * 240, bw = (w - 100) * v / max * kk;
      txt(lab, x + 50, by, '800 42px MX', INK); g.fillStyle = col; rr(x + 50, by + 24, Math.max(8, bw), 110, 16); g.fill();
      const vs = (v * kk).toFixed(2); g.font = '800 56px MX'; const vw = g.measureText(vs).width; txt(vs, bw > vw + 60 ? x + 50 + bw - 24 : x + 70 + bw, by + 100, '800 56px MX', bw > vw + 60 ? '#fff' : col, bw > vw + 60 ? 'right' : 'left'); });
    if (c.foot) { const kk = eout(pr(t, it.t0 + 1.4, .5)); g.globalAlpha = k * kk; box(x + 50, 1040, w - 100, 110, 18, '#E3F4DA', false); txt(c.foot, x + 80, 1112, '800 46px MX', DGREEN); }
  } else if (c.k === 'end') {
    txt('What checks out', x, 330, '800 64px MX', INK); let yy = 380;
    [['Ways and Means peaked near ₦27tn, over ₦30tn with securitised loans', GREEN], ['The Central Bank stopped new loans in February 2024', GREEN], ['Balance down to ₦2.84tn by January 2026', GREEN],
     ['Dangote maintenance led to fuel imports', GREEN], ['US trade deficit 2024: $918bn', GREEN], ['Nigeria ran a ₦17.78tn trade surplus in 2025', GREEN]].forEach(([s, col], i) => {
      const kk = eout(pr(t, it.t0 + .3 + i * .3, .4)); g.globalAlpha = k * kk; const ls = wrap(s, '800 38px MX', w - 140), hh = 30 + ls.length * 46;
      box(x, yy, w, hh + 20, 18, '#fff'); g.fillStyle = col; g.beginPath(); g.arc(x + 46, yy + 50, 22, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 35, yy + 50); g.lineTo(x + 44, yy + 60); g.lineTo(x + 58, yy + 40); g.stroke();
      ls.forEach((l, j) => txt(l, x + 90, yy + 62 + j * 46, '800 38px MX', INK)); yy += hh + 34; });
    g.globalAlpha = k * eout(pr(t, it.t0 + 2.4, .5)); txt('Follow Hon. OMOTONSORE for more', W / 2, yy + 40, '800 44px MX', DGREEN, 'center');
  }
  g.restore();
}
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(15,107,58,.05)'; for (let y = 260; y < 1800; y += 40) for (let x = 20; x < W; x += 40) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  const it = cur(t); header(t); partChip(t, it);
  if (it.k === 'c') { const V = VIDEO, k = eout(pr(t, it.t0 - .2, .4)); box(V.x - 12, V.y - 12, V.w + 24, V.h + 24, 30, '#fff'); g.fillStyle = '#000'; rr(V.x, V.y, V.w, V.h, 22); g.fill(); }
  else if (it.spec) card(t, it);
  panel(t, it); footer(t, it);
  const f = Math.min(pr(t, 0, .5), 1 - pr(t, DUR - 1.2, 1.2)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}
window.DUR = DUR; window.render = render;
Promise.all(['800 40px MX', '600 30px MS', '400 40px SS'].map(f => document.fonts.load(f))).then(() => Promise.all(Object.values(IMG).map(i => i.decode().catch(() => 0)))).then(() => { render(0); window.READY = true; });
})();
