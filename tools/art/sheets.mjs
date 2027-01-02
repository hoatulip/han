// node tools/art/sheets.mjs [cast guardians scenes maps mo-dot]: review sheets in docs/art, laid out from the baked pictures, so they show what the game shows.
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), { chromium } = createRequire(import.meta.url)('playwright');
const file = n => new URL(`src/art/baked/${n}.webp`, root), img = (n, css) => existsSync(file(n)) ? `<img src="data:image/webp;base64,${readFileSync(file(n)).toString('base64')}" style="${css}">` : '';
const row = (names, h, bg = '#a9c6b4', css = '') => `<div style="display:flex;justify-content:space-around;align-items:flex-end;background:${bg};padding:10px;gap:8px">${names.map(n => img(n, `height:${h}px;${css}`)).join('')}</div>`, faces = (p, m) => m.map(x => `face-${p}-${x}`), M = ['idle', 'happy', 'wow', 'sad', 'sleepy'], W = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6'];
const mo = ['idle', 'walk', 'cast', 'hurt', 'cheer', 'write'].map(p => `mo-${p}`), dot = ['idle', 'happy', 'wow', 'run', 'sad', 'sleepy', 'sly', 'cross'].map(p => `dot-${p}`);
const sheets = {
  'mo-dot': row(mo, 300) + row(dot, 170), cast: row(mo, 300) + row(dot, 170) + row(['bai-calm', 'bai-angry', 'bai-hurt'], 430, '#8d9fb2') + [['mo', M], ['dot', ['idle', 'happy', 'wow', 'sly', 'cross']], ['jing', M], ['weaver', M], ['bai', ['idle', 'wow', 'sad']]].map(([p, m]) => row(faces(p, m), 224, '#f4ead3')).join(''),
  guardians: `<div style="display:grid;grid-template-columns:1fr 1fr 1fr">${W.map((w, i) => `<div style="background:${['#bcd9cb', '#40508c', '#4a3366', '#1f4f54', '#a5d2e2', '#3a4580'][i]};padding:8px">${img(`guardian-${w}-troubled`, 'width:520px')}${img(`guardian-${w}-calm`, 'width:300px;display:block;margin-left:auto')}</div>`).join('')}</div>`,
  scenes: `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${['title', 'home', ...W].map(n => img(`scene-${n}`, 'width:394px')).join('')}</div>`,
  maps: `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">${W.map(w => existsSync(file(`map-${w}`)) ? `<div style="height:860px;background:url(data:image/webp;base64,${readFileSync(file(`map-${w}`)).toString('base64')}) center/521px 860px"></div>` : '').join('')}</div><div style="display:flex;flex-wrap:wrap;background:#6f9a70">${W.flatMap(w => ['lesson', 'puzzle', 'brush'].map(k => img(`place-${w}-${k}-done`, 'width:170px'))).join('')}</div>`,
};
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 400 } });
for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(sheets)) { await p.setContent(`<body style="margin:0;background:#f4ead3">${sheets[n]}</body>`); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); writeFileSync(new URL(`docs/art/${n}.jpg`, root), await p.screenshot({ fullPage: true, type: 'jpeg', quality: 84 })); }
await b.close();
