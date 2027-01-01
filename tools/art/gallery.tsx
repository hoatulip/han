// Contact sheets for the art lane. `npm run dev`, then /tools/art/gallery.html?sheet=ui
// Sheets render one component family at a time so tools/art/shoot.mjs can photograph them.
import { render } from 'preact';
import * as Art from '@/art';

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
const sheets: Record<string, () => any> = { ui: Ui };
const S = sheets[sheet];
render(<S />, document.getElementById('app')!);
