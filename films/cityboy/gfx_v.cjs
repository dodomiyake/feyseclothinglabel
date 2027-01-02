// node gfx_v.cjs → gfx_v/*.png (transparent 1080×1920 overlays for the vertical edit)
const { chromium } = require('playwright');
const path = require('path');
const SEG = [
  { id: 'panel0', tag: 'STREET INTERVIEW', sub: 'The 2027 election: what do Nigerians in the UK think?' },
  { id: 'panel1', tag: 'THE MISSION', sub: 'Why we are on the streets of Woolwich' },
  { id: 'panel3', tag: 'ON THE STREETS', sub: 'Looking for people to interview' },
  { id: 'panel4', tag: 'INTERVIEW 1', sub: 'If you were in Nigeria today, who would you vote for?' },
  { id: 'panel7', tag: 'INTERVIEW 2', sub: 'Who do you think will win the election?' },
  { id: 'panel5', tag: 'INTERVIEW 3', sub: 'What are your thoughts on the election?' },
  { id: 'panel6', tag: 'INTERVIEW 4', sub: 'Tinubu, Peter Obi or Atiku?' },
];
// Layout: a branded band on top (y 0–290), the interview footage in the middle (y 290–1630), an info band at the
// bottom (y 1630–1920). No text ever sits on the footage.
const css = `*{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;background:transparent;font-family:'Nunito';color:#fff;position:relative;overflow:hidden}
.top{position:absolute;left:0;top:0;width:1080px;height:290px;padding:0 56px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:34px}
.brand{font-family:'Alfa Slab One';font-size:58px;line-height:1;letter-spacing:1px}
.row{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
.uk{font-weight:900;font-size:21px;letter-spacing:4px;color:#1FC25B;white-space:nowrap}
.pill{background:#1FC25B;color:#071A0E;border-radius:30px;padding:8px 20px;font-weight:900;font-size:24px;letter-spacing:2px;white-space:nowrap}
.bot{position:absolute;left:0;top:1630px;width:1080px;height:290px;padding:30px 56px 0;background:#0B0F0C}
.bot .k{font-weight:900;font-size:22px;letter-spacing:5px;color:#1FC25B}
.bot .q{font-weight:900;font-size:40px;line-height:1.2;margin-top:10px;border-left:10px solid #1FC25B;padding-left:20px}
.bot .n{font-weight:900;font-size:50px;margin-top:8px;border-left:10px solid #1FC25B;padding-left:20px;line-height:1.1}
.bot .t{font-weight:900;font-size:30px;color:#9FE8B8;margin-top:8px;padding-left:30px}`;
const pages = {};
for (const s of SEG) {
  pages[`${s.id}_top`] = `<div class="top"><div class="brand">CITY BOY MOVEMENT</div><div class="row"><div class="uk">UNITED KINGDOM · WOOLWICH, LONDON</div><div class="pill">${s.tag}</div></div></div>`;
  pages[`${s.id}_bot`] = `<div class="bot"><div class="k">THE QUESTION</div><div class="q">${s.sub}</div></div>`;
}
pages.panel3_bot = `<div class="bot"><div class="k">ON THE STREETS</div><div class="q">Looking for people to interview</div></div>`;
pages.panel1_bot = `<div class="bot"><div class="k">THE MISSION</div><div class="q">Why we are on the streets of Woolwich</div></div>`;
pages.lt_omo = `<div class="bot"><div class="k">PRESENTER</div><div class="n">Omotonsore</div></div>`;
pages.lt_bid = `<div class="bot"><div class="k">DIRECTOR, CITY BOY MOVEMENT UK</div><div class="n">Prince Bidemi “Stainless”</div></div>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [k, html] of Object.entries(pages)) {
    require('fs').writeFileSync('gfx_v/_page.html', `<html><head><link rel="stylesheet" href="../fonts/fonts.css"><style>${css}</style></head><body>${html}</body></html>`);
    await p.goto('file://' + path.resolve('gfx_v/_page.html'), { waitUntil: 'load' });
    await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load())); await document.fonts.ready; });
    await p.screenshot({ path: `gfx_v/${k}.png`, omitBackground: true });
  }
  await b.close(); console.log(Object.keys(pages).length, 'overlays');
})();
