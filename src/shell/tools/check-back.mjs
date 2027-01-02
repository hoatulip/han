// The browser's own back button inside a level, in a real browser: it asks, it keeps the answers, it leaves.
// node src/shell/tools/check-back.mjs <address of a running build> [another address]   (run `npm run build` and `npm run preview` first)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const bases = process.argv.slice(2).length ? process.argv.slice(2) : ['http://localhost:8071/'];
let bad=0; const ok=(n,c,x='')=>{ if(!c) bad++; console.log(c?'ok  ':'FAIL',n,x); };
(async()=>{const b=await chromium.launch();
 for(const base of bases){ const name=base;
  const p=await b.newPage({viewport:{width:375,height:629}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e))); const w=ms=>p.waitForTimeout(ms);
  const at=()=>p.evaluate(()=>__han.route().at), cards=()=>p.evaluate(()=>Object.values(__han.save().cards)), hash=()=>p.evaluate(()=>location.hash);
  const osBack=async()=>{ await p.goBack({waitUntil:'commit',timeout:1500}).catch(()=>{}); await w(450); };      // the real button, not history.back()
  await p.goto(base); await p.waitForFunction(()=>window.__han); await p.evaluate(()=>{__han.passUntil('w1-l2');__han.patch({welcomed:true,cards:{},days:[],arrived:['w1'],story:['arrive','after-l1','after-p1','after-l2'].map(x=>'w1-'+x)});}); await p.reload(); await w(900);
  const open=async(id)=>{ await p.click('#node-'+id); await w(400); await p.click('.intro .is-primary'); await p.waitForSelector('.host .lr, .host .hp, .host canvas, .host button'); await w(700); };
  await open('w1-l1'); const before=await p.evaluate(()=>JSON.stringify([__han.save().levels,__han.save().met,__han.save().days]));
  // answer until something has been graded
  const done=async()=>p.evaluate(()=>window.__hanProbe?.answered??0); let n=0;
  for(;n<14;n++){ const s=await p.evaluate(()=>document.querySelector('.lr')?.dataset.step); const next=p.locator('.host .hl-btn.is-primary:visible'); const key=p.locator('.host [data-key="1"]:visible');
    if(await key.count()){ await key.first().click(); await w(350); break; }
    const skip=p.locator('.host').getByRole('button',{name:/show me|skip|without|later|can.t/i}); if(await next.count()) await next.first().click().catch(()=>{}); else if(await skip.count()) await skip.first().click(); else await p.locator('.host button:visible').last().click(); await w(450); }
  ok(`${name}: an answer was given`, n<14, await p.evaluate(()=>document.querySelector('.lr')?.dataset.step));
  await osBack(); ok(`${name}: back asks first`, await at()==='play' && await p.locator('[data-leave]').count()===1); ok(`${name}: the address still says the level`, (await hash())==='#/play/w1-l1');
  await p.click('[data-stay]').catch(()=>{}); await w(300); ok(`${name}: staying goes on`, await at()==='play' && await p.locator('[data-leave]').count()===0);
  await osBack(); await osBack(); ok(`${name}: back again leaves`, await at()==='map', await hash());
  const c=await cards(); ok(`${name}: answers kept`, c.length>0, c.length); ok(`${name}: nothing else changed`, before===await p.evaluate(()=>JSON.stringify([__han.save().levels,__han.save().met,__han.save().days])));
  const once=JSON.stringify(c); await w(300); await p.reload(); await w(700); ok(`${name}: once, also after a reload`, JSON.stringify(await cards())===once);
  await p.evaluate(()=>__han.go({at:'map'})); await w(300);
  // the level's own button afterwards behaves the same
  await open('w1-l1'); await p.click('[data-exit]'); await w(300); await p.click('[data-leave]'); await w(400); ok(`${name}: the level's own way out`, await at()==='map');
  // a board has no question: back leaves at once
  await open('w1-p1'); await osBack(); ok(`${name}: back leaves a board`, await at()==='map', await hash());
  // once touched, a board asks first, and a second back leaves
  await open('w1-p1'); await p.mouse.click(187,400); await w(200); await osBack(); ok(`${name}: a touched board asks`, await at()==='play' && await p.locator('[data-leave]').count()===1); await osBack(); ok(`${name}: and back again leaves it`, await at()==='map');
  // writing practice from the scroll
  await p.click('nav button:nth-child(2), nav a:nth-child(2)'); await w(400); await p.evaluate(()=>__han.go({at:'scroll',glyph:'日'})); await w(500); await p.evaluate(()=>__han.go({at:'write',glyph:'日'})); await w(900); await osBack(); ok(`${name}: practice asks too`, await p.locator('[data-leave]').count()===1); await osBack(); ok(`${name}: practice returns to the card`, await at()==='scroll', await hash());
  ok(`${name}: no errors`, !errs.length && (await p.evaluate(()=>window.__hanErrors.length))===0, errs.join()); await p.close(); }
 await b.close(); process.exit(bad?1:0);})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1);});
