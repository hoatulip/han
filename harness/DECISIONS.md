# Decisions
Newest last. Each can be reversed by the owner.

**D-001 Web app first, native wrapper later.** Vite + Preact, installable, one-file build for sharing. Alternatives: Unity,
React Native, Flutter. Reason: instantly playable on any phone, testable headlessly by the harness, can be wrapped with
Capacitor for the stores. Reverse: engines are pure TypeScript and can move to another shell.

**D-002 Name: Hanling 汉灵, "Han spirits".** In Sino-Vietnamese the same characters read "Hán linh", so the name already works for
the second audience. A quick web search found no app with this name; that is not a trademark check.

**D-003 The core mechanic is fusion.** Match three of a component to gather it; bring two parts of a character together
(女 + 子) to fuse it into 好. The sticky loop and the learning goal are then the same action. Alternative: a generic
match-three with quizzes between rounds. Rejected because the puzzle would teach nothing.

**D-004 72 characters, 6 domains, 48 levels for the beta.** Chosen so that real sentences are possible from world 1 and nearly every
fusion is a character worth knowing. List in `docs/CURRICULUM.md`.

**D-005 Stroke data: Make Me a Hanzi via hanzi-writer-data** (Arphic Public License). Characters are drawn from the same outlines
everywhere, so what learners read matches what they write.

**D-006 Origin and story are separate fields, with a confidence label.** Picture mnemonics help memory but are often false history.

**D-007 Voice is pre-generated with an open-licence model** and checked with speech recognition and pitch analysis, because device
voices vary and a wrong tone teaches a wrong tone.

**D-008 No lives, no purchases, no streak guilt.** Stickiness comes from the board, the collection and visible progress.

**D-009 Vietnamese ships in the beta as a preview.** English is gated first, as requested. Vietnamese needs a native reviewer before it
loses the preview label.

**D-010 Discovery fusions.** A puzzle may offer a character that is not taught yet if both parts are taught and it is taught later in the
same world. So 明 appears in the very first puzzle and lesson 3 names a spirit the player already made. Alternative: gather-only boards
until lesson 3. Rejected because the core mechanic would be missing from the first ten minutes. Raised by the content lane.

**D-011 Commas live on sentence tiles** ("大，"). Helpers strip them for lookup.

**D-012 One art direction for all lanes.** First look at the drawings (12 spirits, tiles, interface): character shapes read very well, but the
finish was glossy sticker art with one repeated face, and nothing said adventure. Direction set to matte paint, natural materials,
individual faces, and an ink-drop companion who wears the powers of befriended spirits. Changed after 12 of 72 spirits, not after 72.

**D-013 An art reviewer (P8) joins the panel** before the first review round, so no score is affected.

**D-014 Art direction replaced (v2).** The owner called the spirit drawings ugly and asked for character-as-picture cards, elemental martial fantasy and
painted animation. Cute faces and the ink-drop companion are dropped; 12 finished spirits are discarded. The coordinator drew the benchmark
(`docs/art/benchmark`) so the lane matches a picture, not a paragraph.

**D-015 Writing is casting.** The hero writes characters in the air and the element or meaning answers. Stroke practice becomes the main verb of the
adventure. Replaces "spirits lend powers by being worn".

**D-016 A story with a protagonist, a recurring antagonist and six bosses is P0.** Theme: fear of mistakes erases things; imperfect practice restores them.

**D-017 Research changes accepted.** (a) 两 joins world 3 lesson 1, making 73 characters, because 二个人 is wrong. (b) World 2 is re-ordered so parts are
met before wholes: 你 好 女 子, then 我 是 妈 爸, then 不 很 家 们. (c) `spoken` pinyin added for tone changes (ní hǎo, bú shì, yí gè). (d) `partRoles`
gains 'shape' for parts that only match today's form. (e) Plain matches never count as learning; only fusions and answers do.
Declined for now: swapping 的 and 们 (the lane was only moderately sure, and 我们 is useful early).

**D-018 Panel widened to 12 people, art rubric, story dimension, and a separate beauty threshold.** Made before the first panel, so no score is affected.
Stricter than before, not looser.

**D-019 The picture fits the strokes, and art passes at 95 percent.** Owner correction: illustration behind a character is not enough. New art loop with a
linguist who knows oracle bone script, a creative director and a blind panel (`harness/panel/ART-LOOP.md`). Checks are yes or no and partly measured by a
tool, so that 95 percent cannot be reached by generous scoring.

**D-020 Art is split in two lanes.** `art` keeps cast, worlds, map, tiles, interface. New `cards` lane draws the character cards and evolutions.

**D-021 The beta is published on GitHub Pages**, as the owner asked. It goes live when the beta gate passes.

**D-022 Game design and story approved** (`docs/GDD.md`, `docs/STORY.md`, `docs/design/CHANGE-REQUESTS.md`). All seven P0 requests go to the lanes. P1 in the
order given, after the first integrated build. Counts of 72 characters in those files mean 73 since D-017.

**D-023 Anime and painted-film look is a pass or fail check** (F1 to F7 in the art loop), for every visual lane, under the same 95 percent rule.

**D-024 Cards have three layers, and the linguist and creative director are one squad.** Owner refinement of D-019: imagery may overflow onto the background
(leaves, water) while the character stays grounded in front. The two design each card together and talk directly. Independence is kept by the blind panel.

**D-025 Art round 1 failed at 59 percent (306 of 518), and these things change** (`harness/cycles/art/round-1.json`).
- One dry-brush texture at one scale on everything. No grain on figures. (The grain came from a coordinator note. That note was wrong.)
- Light belongs to the picture: whatever glows lights the figures, feet touch the ground, grass overlaps soles.
- Each pose gets its own head, line of action and cloth. No pasted heads. Mo's ink mark sits on the cheekbone, never the nose.
- Dot loses the brush tail, because it recalls two existing characters. Dot is a real otter with ink-wet paws that leave dot prints, which also explains the name.
- Fire, water, light and ink are brush strokes: loaded start, lift, split bristles, flicked drops.
- Puzzle pieces are flat matte painted stones and seals in landscape colours, about eight hues in all, never two alike on one board. No bevel, no candy.
- Working screens are objects in this world: paper on a stone desk, an ink level for progress, brush-cut marks. No lipped buttons, no mascot with a speech bubble.
- New lane `surface` takes pieces, tokens, buttons and paper, using the art lane's kit, so two lanes still draw with one hand.

**D-026 Knowing the characters should make boards easy.** The target "a player who knows the characters wins 85 to 95 percent" contradicts R-27 (knowledge must pay
off): any limit where novices win half is one that knowledge beats. Replaced by "uses 55 to 70 percent of the moves". Three stars now need 35 percent of moves to spare.

**D-027 Art round 2: 68 percent (181 of 268).** Mo passes at 96. Clouds, edges, powers and the sleeping otter do not. Resemblances found by single reviewers (Moon
Weaver, striped water, pointed ink tip) are all changed: one reviewer seeing it is enough.

**D-028 Cards round 2: 72 percent (373 of 520).** Fire and mountain pass everything and become the standard. The sun lost its strokes when round and lost the sun when
exact, so linguist and creative director agree each concept in writing before painting, instead of passing finished cards back and forth. The other 61 cards wait for world 1.

**D-029 Art round 3: 71 percent on the same subjects, 66 with guardians and screens added.** Painted scenes lead (title 92, valley 89); figures are the gap (S2 25). Figures go
through the same stroke painter before worlds 2 to 6 are painted. The coordinator's "square open sleeve" made Mo worse (96 to 81) and is withdrawn: name the fault, leave the solution to the artist.

**D-030 Panel cycle 1 stops after six players.** All six agree on the same faults (long lessons, hidden progress, pictures that changed without their text). The other six would report
them again, so they play the repaired build in cycle 2. The gate still needs all twelve on one build. Means: see harness/cycles/cycle-1/summary.json.

**D-031 Art round 4: 77 percent (303 of 394).** Title and Mo pass every check from every reviewer; painted light and backgrounds pass everywhere. Powers fall to 33: they will be built from the
strokes of the character the player has just written, an idea from the panel (Jade) that belongs to this game alone.

**D-032 Cards round 3: 76 percent (396 of 522). People in the cards become Mo.** Nature cards score 84 to 98, cards with people 38 to 75, while Mo passes every check in the art rounds. One hero, one drawing method.
Also: asking a reviewer "which character is this?" is weak evidence, because the model behind every reviewer reads Chinese whatever role it plays. The first-sight answers (what object do you see?) count for more,
and real people who read no Chinese must confirm the cards in the beta.

**D-033 Roughs before paint.** Every new card idea is drawn as a flat rough first, checked against the strokes by the linguist, and named by fresh viewers who are told nothing about Chinese. Only ideas that are named at a glance
and recall no known work are painted. In the first two goes this dropped seven ideas in minutes that would have cost painting rounds.

**D-034 Sayings, films, songs and people.** The repository and the site are public. Classics are quoted freely with their chapter. Modern works are named and described, with at most one short, sourced line from a film; song lyrics are never copied;
living or recent people are quoted only from the record, never drawn, voiced or made into characters. Everything modern waits for the owner's decision before it ships. Table in docs/EXPANSION.md.

**D-035 HSK 1 to 5 means both lists.** The exam changed on 13 December 2026. We cover the new syllabus and HSK 2.0 together: 1,759 characters and 3,999 words. The new list leads the order.

**D-036 One picture per part.** Frequent parts are painted once and reused in every character that contains them. Full paintings stay for pictographs and a few favourites.

**D-037 Adventure stages are tried as a prototype first.** One lane designs the form and builds one stage beside the beta. Mo takes up characters met in the world and uses what they mean; the boards become places inside a stage. Our own names, look and moves:
we learn from how gentle action games feel, and take nothing from any of them. The owner decides after playing it how much of the game becomes adventure.

**D-038 Short famous lines are allowed.** The owner decided that snippets of lyrics and film lines are fine, because we quote famous lines and do not copy works. This changes D-034. The limits: one short line per song, two per film or drama, one per
modern book, always with title, year and author, exact wording confirmed, and used to teach. The rules for real people stay.

**D-039 Short texts, references beside them.** Origin notes have three sentences at most; the machine check fails a build that goes over. The depth goes into the references and into docs/, so curious players can go on by themselves. Limits in docs/EXPANSION.md.
