// node gfx.cjs → gfx/*.png (transparent 1920×1080 overlays for the edit)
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
const css = `*{margin:0;box-sizing:border-box} body{width:1920px;height:1080px;background:transparent;font-family:'Nunito';color:#fff;position:relative;overflow:hidden}
.l{position:absolute;left:70px;top:0;width:520px;height:1080px;display:flex;flex-direction:column;justify-content:center;gap:18px}
.r{position:absolute;right:70px;top:0;width:520px;height:1080px;display:flex;flex-direction:column;justify-content:center;gap:22px;text-align:right;align-items:flex-end}
.brand{font-family:'Alfa Slab One';font-size:64px;line-height:1.02;letter-spacing:1px;text-shadow:0 4px 18px rgba(0,0,0,.55)}
.uk{font-weight:900;font-size:30px;letter-spacing:9px;color:#1FC25B}
.bar{width:90px;height:8px;background:#1FC25B;border-radius:4px}
.loc{font-weight:900;font-size:26px;opacity:.9}
.tag{font-family:'Alfa Slab One';font-size:54px;letter-spacing:1px;text-shadow:0 4px 18px rgba(0,0,0,.55)}
.sub{font-weight:900;font-size:34px;line-height:1.25;text-shadow:0 3px 14px rgba(0,0,0,.6)}
.lt{position:absolute;left:656px;bottom:70px;width:608px;padding:0 26px}
.lt .box{background:rgba(10,10,10,.82);border-left:10px solid #1FC25B;padding:16px 22px;border-radius:6px}
.lt .n{font-weight:900;font-size:36px}.lt .t{font-weight:900;font-size:22px;color:#9FE8B8;margin-top:4px}
.title{position:absolute;left:656px;top:0;width:608px;height:1080px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:rgba(0,0,0,.45)}
.title .a{font-family:'Alfa Slab One';font-size:72px;line-height:1.05}.title .b{font-weight:900;font-size:30px;letter-spacing:8px;color:#1FC25B;margin-top:14px}.title .c{font-weight:900;font-size:30px;margin-top:30px}`;
const pages = {};
for (const s of SEG) pages[s.id] = `<div class="l"><div class="brand">CITY BOY<br>MOVEMENT</div><div class="uk">UNITED KINGDOM</div><div class="bar"></div><div class="loc">Street interview<br>Woolwich, London</div></div>
<div class="r"><div class="tag">${s.tag}</div><div class="bar"></div><div class="sub">${s.sub}</div></div>`;
pages.lt_omo = `<div class="lt"><div class="box"><div class="n">Omotonsore</div><div class="t">Presenter</div></div></div>`;
pages.lt_bid = `<div class="lt"><div class="box"><div class="n">Prince Bidemi “Stainless”</div><div class="t">Director, City Boy Movement UK</div></div></div>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const [k, html] of Object.entries(pages)) {
    require('fs').writeFileSync('gfx/_page.html', `<html><head><link rel="stylesheet" href="../fonts/fonts.css"><style>${css}</style></head><body>${html}</body></html>`);
    await p.goto('file://' + path.resolve('gfx/_page.html'), { waitUntil: 'load' });
    await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load())); await document.fonts.ready; });
    await p.screenshot({ path: `gfx/${k}.png`, omitBackground: true });
  }
  await b.close(); console.log(Object.keys(pages).length, 'overlays');
})();
