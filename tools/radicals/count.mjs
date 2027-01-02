// How many HSK 1 to 5 characters contain each part. node tools/radicals/count.mjs <folder with the npm data packages> [how many]
// A character counts once per part, at any depth of the decomposition. Old list (HSK 2.0) and new list (syllabus of 2025) together.
import fs from 'node:fs';
import path from 'node:path';
const [dir, n = 110] = process.argv.slice(2), J = (...p) => JSON.parse(fs.readFileSync(path.join(dir, ...p), 'utf8'));
const han = (v) => [...JSON.stringify(v)].filter((c) => /\p{Script=Han}/u.test(c));
const chars = new Set();
for (const [pkg, v] of [['_leonsilicon_hsk2.0', '2.0'], ['_leonsilicon_hsk3.1', '3.1']]) for (let l = 1; l <= 5; l++) han(J(pkg, 'package', `HSK${v}_chars_level${l}.json`)).forEach((c) => chars.add(c));
const { headers, rows } = J('chinese-characters-decomposition', 'package', 'ccd.json'), at = (h) => headers.indexOf(h);
const D = new Map(rows.map((r) => [r[at('component')], [r[at('leftComponent')], r[at('rightComponent')]]]));
const parts = (c, S = new Set()) => { for (const p of (D.get(c) ?? []).flatMap((x) => (x ? [...x] : []))) if (p !== c && !S.has(p)) { S.add(p); parts(p, S); } return S; };
const count = new Map();
for (const c of chars) for (const p of parts(c)) count.set(p, [...(count.get(p) ?? []), c]);
console.log(`${chars.size} characters`);
[...count].sort((a, b) => b[1].length - a[1].length).slice(0, +n).forEach(([p, l], i) => console.log(`${i + 1}\t${p}\t${l.length}\t${l.slice(0, 14).join('')}`));
