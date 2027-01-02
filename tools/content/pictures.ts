// A memory line describes the painting on its card. When a painting changes, the line has to be read again beside it.
// pictures.json keeps, per character, the fingerprint of the painting its line was last checked against.
//
//   npx tsx tools/content/pictures.ts              list the lines to read again (the validator warns about the same ones)
//   npx tsx tools/content/pictures.ts --strict     the same, and fail: run this before a release
//   npx tsx tools/content/pictures.ts accept 日 月  after looking at the picture and, if needed, rewriting the line
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { glyphs } from '../../src/content/index';

const FILE = 'tools/content/pictures.json', CARDS = 'src/cards/generated'; // run from the root of the repository
export type Seen = Record<string, { sha: string | null; note?: string }>;
const fileOf = (id: string) => `${CARDS}/${id.codePointAt(0)!.toString(16)}.webp`;
const loadSeen = (): Seen => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {});
const shaOf = (id: string) => (existsSync(fileOf(id)) ? createHash('sha1').update(readFileSync(fileOf(id))).digest('hex').slice(0, 12) : null);

/** Pure: which lines need another look. A character without a painting has nothing to compare with. */
export function toReview(ids: string[], painted: (id: string) => string | null, seen: Seen): { id: string; why: string }[] {
  return ids.flatMap((id) => {
    const now = painted(id), then = seen[id];
    if (!now || then?.sha === now) return [];
    return [{ id, why: !then ? 'has a painting no line was checked against' : then.sha ? 'was repainted after its line was written' : then.note ?? 'was never checked' }];
  });
}
export const picturesToReview = () => toReview(glyphs.map((g) => g.id), shaOf, loadSeen());

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , cmd, ...ids] = process.argv;
  if (cmd === 'accept') {
    const seen = loadSeen();
    for (const id of ids) { const sha = shaOf(id); if (!sha) throw new Error(`No painting for ${id}`); seen[id] = { sha }; }
    writeFileSync(FILE, JSON.stringify(seen, null, 1) + '\n');
    console.log(`${ids.length} accepted`);
  } else {
    const list = picturesToReview();
    for (const { id, why } of list) console.log(`READ AGAIN ${id} ${why}\n  ${fileOf(id)}\n  ${glyphs.find((g) => g.id === id)!.story.en}`);
    console.log(list.length ? `${list.length} memory lines to read beside their picture` : 'Every memory line was checked against its picture');
    process.exit(cmd === '--strict' && list.length ? 1 : 0);
  }
}
