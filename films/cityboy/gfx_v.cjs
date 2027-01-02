// node gfx_v.cjs → gfx_v/*.png (transparent 1080×1920 overlays for the vertical edit)
// The 16:9 side panels become: a small brand bug (top left, always on), a question card under it for the first
// seconds of each scene, then a small scene pill. Everything sits clear of the TikTok/Reels/Status UI
// (status bar at the top, captions and buttons at the bottom, icons down the right edge).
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
const css = `*{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;background:transparent;font-family:'Nunito';color:#fff;position:relative;overflow:hidden}
.bug{position:absolute;left:56px;top:150px;background:rgba(10,10,10,.62);border-left:10px solid #1FC25B;border-radius:10px;padding:16px 24px 14px}
.brand{font-family:'Alfa Slab One';font-size:46px;line-height:1;letter-spacing:1px}
.uk{font-weight:900;font-size:21px;letter-spacing:5px;color:#1FC25B;margin-top:8px}
.card{position:absolute;left:56px;top:300px;width:820px;background:rgba(10,10,10,.74);border-radius:16px;padding:26px 30px 30px}
.tag{font-family:'Alfa Slab One';font-size:50px;letter-spacing:1px}
.bar{width:90px;height:8px;background:#1FC25B;border-radius:4px;margin:14px 0 16px}
.sub{font-weight:900;font-size:40px;line-height:1.22}
.pill{position:absolute;left:56px;top:300px;background:#1FC25B;color:#071A0E;border-radius:30px;padding:10px 24px;font-weight:900;font-size:28px;letter-spacing:3px}
.lt{position:absolute;left:56px;top:1270px;width:820px}
.lt .box{background:rgba(10,10,10,.84);border-left:12px solid #1FC25B;padding:20px 26px;border-radius:8px}
.lt .n{font-weight:900;font-size:46px}.lt .t{font-weight:900;font-size:28px;color:#9FE8B8;margin-top:6px}`;
const bug = `<div class="bug"><div class="brand">CITY BOY MOVEMENT</div><div class="uk">UNITED KINGDOM · WOOLWICH, LONDON</div></div>`;
const pages = {};
for (const s of SEG) {
  pages[`${s.id}_card`] = bug + `<div class="card"><div class="tag">${s.tag}</div><div class="bar"></div><div class="sub">${s.sub}</div></div>`;
  pages[`${s.id}_pill`] = bug + `<div class="pill">${s.tag}</div>`;
}
pages.lt_omo = `<div class="lt"><div class="box"><div class="n">Omotonsore</div><div class="t">Presenter</div></div></div>`;
pages.lt_bid = `<div class="lt"><div class="box"><div class="n">Prince Bidemi “Stainless”</div><div class="t">Director, City Boy Movement UK</div></div></div>`;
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
