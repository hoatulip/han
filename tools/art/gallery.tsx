// Contact sheets for the art lane. `npm run dev`, then /tools/art/gallery.html?sheet=ui
// Sheets render one component family at a time so tools/art/shoot.mjs can photograph them.
import { render } from 'preact';
import * as Art from '@/art';
import { glyphOnPage } from '@/art/kit';

const q = new URLSearchParams(location.search);
const sheet = q.get('sheet') ?? 'ui';

function Ui() {
  return <div class="hl" style={{ padding: '20px', display: 'grid', gap: '16px', width: '390px', boxSizing: 'border-box' }} data-world={q.get('w') ?? 'w1'}>
    <h1 class="hl-title">Hanling 汉灵</h1>
    <h2 class="hl-h2">Valley of First Light</h2>
    <p class="hl-body">Meet the mountain. Thung lũng Ánh Sớm, người Việt học chữ Hán. <span class="hl-pinyin" data-tone="3">shuǐ wǒ nǚ āáǎà</span></p>
    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
      <button class="hl-btn is-primary">Continue</button><button class="hl-btn">Later</button>
      <button class="hl-btn is-sun">Play</button><button class="hl-btn is-accent">Go</button>
      <button class="hl-btn is-good is-small">Right</button><button class="hl-btn is-bad is-small">Try again</button>
      <button class="hl-btn" disabled>Locked</button><button class="hl-btn is-round"><Art.Icon name="back" /></button><button class="hl-btn is-quiet">Skip</button>
    </div>
    <div class="hl-card"><h3 class="hl-h3">Card title</h3><p class="hl-small">Three peaks, one friend.</p>
      <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}><span class="hl-chip">12 moves</span><span class="hl-chip is-accent">Nature</span><span class="hl-chip is-night">3 of 9</span></div></div>
    <div class="hl-progress"><i style={{ width: '46%' }} /></div><div class="hl-progress is-sun"><i style={{ width: '72%' }} /></div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
      <button class="hl-option">mountain</button><button class="hl-option is-picked">water</button><button class="hl-option is-good">sun</button><button class="hl-option is-bad">moon</button></div>
    <div style={{ display: 'flex', gap: '22px', alignItems: 'center', padding: '14px' }}><button class="hl-node">1</button><button class="hl-node is-now">2</button><button class="hl-node is-locked"><Art.Icon name="lock" /></button><button class="hl-node is-boss"><Art.Icon name="crown" size={34} /></button></div>
  </div>;
}
const ids = (d: string) => [...(q.get('ids') ?? d)];
const size = +(q.get('size') ?? 180);
/** Portraits with the modern character small beside them, or laid over them with over=1. */
function Spirits() {
  const mood = (q.get('mood') ?? 'idle') as Art.Mood;
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', padding: '14px', background: q.get('bg') ?? '#f3ecd6' }}>
    {ids('日月山水人口大小火木林明').map(id => <div style={{ position: 'relative', width: `${size}px`, height: `${size}px` }}>
      <Art.Spirit id={id} size={size} mood={mood} />
      {q.get('over') ? <svg viewBox="0 0 200 200" style={{ position: 'absolute', inset: 0 }} dangerouslySetInnerHTML={{ __html: glyphOnPage(id, '#e00060', .55) }} />
        : <svg viewBox="0 0 200 200" width="34" style={{ position: 'absolute', right: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: glyphOnPage(id, '#24343a') }} />}
    </div>)}</div>;
}
const all = '日月山水人口大小火木林明我你好女子妈爸是不很家们一二三两个吃喝米茶鱼有要吗马羊鸟狗手目耳心猫只爱看门车上下来去在中国学文回今天年生雨雪风的了会想和亻父巴宀豕尔乞八囗玉相禾云白勺彐彳艮犭句苗氵';
/** Every tile large, then mock boards at 40 px as they appear in play. */
function Tiles() {
  const boards = ['日月山水木人', '女子口马亻尔', '父巴宀豕门口', '口乞禾米一八', '犭句苗手目口', '囗玉口一大人', '雨彐人云相心', '禾口白勺彳艮'];
  return <div style={{ padding: '12px', background: '#f3ecd6' }}>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{ids(all).map(id => <Art.TileArt id={id} size={+(q.get('size') ?? 84)} />)}</div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '14px' }}>{boards.map((b, k) => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 44px)', gap: '1px', background: '#3c5a52', padding: '6px', borderRadius: '14px' }}>
      {Array.from({ length: 49 }, (_, i) => <span style={{ display: 'grid', placeItems: 'center', height: '44px', background: '#ffffff14', borderRadius: '9px' }}><Art.TileArt id={[...b][(i * 7 + (i * i >> 2) + k + (i / 7 | 0)) % 6]} size={40} /></span>)}</div>)}</div></div>;
}
const iconNames = ['back','close','sound','mute','star','lock','brush','puzzle','book','crown','settings','grove','map','hint','play','slow','check','redo','recall'] as Art.IconName[];
function Icons() {
  return <div class="hl" style={{ padding: '16px', background: '#f4ead3', color: '#2c3148' }}>{[72, 32, 20].map(n => <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '16px' }}>{iconNames.map(x => <Art.Icon name={x} size={n} />)}</div>)}
    <div style={{ display: 'flex', gap: '12px', padding: '10px', background: '#b8402c', color: '#fff6e0' }}>{iconNames.map(x => <Art.Icon name={x} size={24} />)}</div></div>;
}
const sheets: Record<string, () => any> = { ui: Ui, spirits: Spirits, tiles: Tiles, icons: Icons };
const S = sheets[sheet];
render(<S />, document.getElementById('app')!);
