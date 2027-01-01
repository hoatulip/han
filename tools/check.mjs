// All gates at once: types, unit tests and ledger data run side by side. Prints only what failed.
import { spawn } from 'node:child_process';
const run = (name, cmd) => new Promise((done) => {
  const t = Date.now(); let out = '';
  const p = spawn(cmd, { shell: true }); p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => { console.log(`${code ? 'FAIL' : 'ok  '} ${name} ${((Date.now() - t) / 1000).toFixed(1)}s`); if (code) console.log(out.slice(-6000)); done(code); });
});
const codes = await Promise.all([run('types', 'npx tsc --noEmit'), run('unit tests', 'npx vitest run'), run('ledger', 'node tools/ledger.mjs --check')]);
process.exit(codes.some(Boolean) ? 1 : 0);
