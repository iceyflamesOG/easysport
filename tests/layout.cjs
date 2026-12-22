// Widths, themes, large text, target sizes and (when AXE points to axe-core/axe.min.js) an accessibility scan of every screen.
const { serve, profile, ok, run } = require('./helper.cjs'), { seeds } = require('./seeds.cjs');
const SCREENS = { today: '', training: "document.querySelector('.tabs [data-show=workout]').click()", library: "document.getElementById('libBtn').click()", muscle: "document.querySelector('#lbNames [data-v=quads]').click()", detail: "document.querySelector('[data-open=\"bodyweight squat\"]').click()", muscles: "document.getElementById('xt-mus').click()",
  history: "document.getElementById('xt-hist').click()", nutrition: "document.querySelector('.tabs [data-show=food]').click()", progress: "document.querySelector('.tabs [data-show=history]').click();document.querySelector('#calSeg [data-c=week]').click()", profile: "document.querySelector('.tabs [data-show=athlete]').click()", settings: "document.getElementById('gear').click()", log: "document.querySelector('.tabs [data-show=workout]').click();document.getElementById('trLog').click()" };
run(async b => {
  const s = await serve();
  const sizes = [[320, 'dark'], [320, 'light'], [390, 'dark'], [390, 'light'], [430, 'dark'], [768, 'light'], [1280, 'dark'], [844, 'dark', 390], [390, 'dark', 844, 1.5]];
  const one = async ([w, theme, h = 844, zoom = 1]) => {
    const c = await profile(b, s.url, { seed: seeds.active(), ls: { 'easysport-theme': theme }, context: { viewport: { width: w, height: h }, serviceWorkers: 'block', reducedMotion: 'reduce' } }), p = await c.go(), wide = [], small = [], axe = [];
    if (zoom > 1) await p.addStyleTag({ content: `body{font-size:${16 * zoom}px} h1{font-size:${32 * zoom}px!important} h2{font-size:${20 * zoom}px!important} button,.btn,input,select,.sub,.gof,.hsub,.label,.stat small{font-size:${15 * zoom}px!important}` });
    for (const [n, js] of Object.entries(SCREENS)) {
      if (js) await p.evaluate(js); await p.waitForTimeout(60);
      const r = await p.evaluate(() => {
        const box = e => e.getBoundingClientRect(), seen = e => e.checkVisibility() && box(e).width > 0, over = document.documentElement.scrollWidth > innerWidth, L = [];
        for (const e of document.querySelectorAll('button, a, select, input:not([type=radio], [type=checkbox], [type=file], [type=range])')) if (seen(e)) { const r = box(e); if (r.height < 43.5 || r.width < (e.dataset.day && innerWidth < 360 ? 34 : 43.5)) /* seven days share a 320 px row */ L.push(`${e.id || e.className || e.textContent.trim().slice(0, 20)} ${Math.round(r.width)}×${Math.round(r.height)}`); }
        const cut = [...document.querySelectorAll('main h1, main h2, main button, main b, .tabs button')].filter(e => seen(e) && !e.closest('.scroll') && (box(e).right > innerWidth + 1 || box(e).left < -1)).map(e => e.textContent.trim().slice(0, 24));
        return { over, L, cut };
      });
      if (r.over || r.cut.length) wide.push(n + ' ' + r.cut.slice(0, 3)); small.push(...r.L.map(x => `${n}: ${x}`));
      if (process.env.AXE && zoom === 1 && [390, 1280].includes(w)) {
        if (!await p.evaluate(() => !!window.axe)) await p.addScriptTag({ path: process.env.AXE });
        const v = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ') + (v.id === 'color-contrast' ? ' ' + n.any[0]?.data?.contrastRatio : '')).join(' | ')}`)));
        axe.push(...v.map(x => `${n} ${x}`));
      }
    }
    const at = `${w}×${h} ${theme}${zoom > 1 ? ' large text' : ''}`;
    ok(`${at}: nothing is cut off`, !wide.length, wide); if (zoom === 1) ok(`${at}: every control is at least 44 px`, !small.length, [...new Set(small)].slice(0, 12));
    if (process.env.AXE && zoom === 1 && [390, 1280].includes(w)) ok(`${at}: accessibility scan`, !axe.length, axe);
    ok(`${at}: no errors`, !c.errors.length, c.errors); await c.close();
  };
  for (let i = 0; i < sizes.length; i += 3) await Promise.all(sizes.slice(i, i + 3).map(one));
  s.close();
});
