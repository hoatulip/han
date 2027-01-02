// Applies the game's own slow playback to raw 24 kHz float files in a folder, for build.py slow.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { stretchData } from '../../src/audio/stretch.ts';
const [dir, by] = process.argv.slice(2);
for (const f of readdirSync(dir!)) { const b = readFileSync(`${dir}/${f}`), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); const y = stretchData(x, 24000, Number(by)); writeFileSync(`${dir}/${f}`, Buffer.from(y.buffer, y.byteOffset, y.byteLength)); }
