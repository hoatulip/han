# Lane log: content

## Done
- 73 characters and 21 components with origins (confidence marked) and scene stories, 144 words, 100 sentences, 21 grammar points, 6 worlds with 48 levels.
- CR-01: story in `src/content/data/story.json` (37 beats, 6 guardians), English and Vietnamese polished, `speakerName(who, world)` and `cast` added. World blurbs pale on arrival, guardian names short, Master Bai guards world 6.
- CR-05: `helpers` on all 18 boards, 大火 大水 大雨 大雪 added, w3-p3 has 茶 instead of 女. Goals and moves tuned with the puzzle lane's casting simulator.
- Validator, spoken tones by rule, pypinyin check, Vietnamese audit trail with a gate, `docs/LOCALIZATION.md`.
- Cold re-read of every string in both languages. It found a wrong tree in the 林 story, one gloss used for both 回来 and 回去, grammar cards that used characters from later lessons, and mixed pronouns in the story.

## Verified
- Validator: no errors. Remaining warnings are R-17 (a character seen in fewer than two words or sentences by the end of the next world).
- pypinyin: 338 readings, 36 differ, all with a written reason in `tools/content/check_pypinyin.py`.
- Vietnamese: independent review 1 gave natural 4, accurate 4, voice 4, Hán Việt and tones 3, before the fixes below. Our own average was too generous and is no longer quoted. **Needs a native reader.**
- Boards, 200 games each, engine of lane/puzzle at 396e7aa: novice within 7 points of the wave everywhere.

## First playtest (Chen P6, Linh P3)
- Tone notes for 不, 一, third before third, and light 不, both languages. `src/content/pinyin.ts` joins pinyin and names the changed syllable.
- World 1 memory lines rewritten beside the round 3 paintings: 日 月 水 口 大 小 火. 山 人 木 林 明 already fitted. A repainted card now flags its line (`tools/content/pictures.ts`). All twelve wait for `accept`, because round 3 is not baked yet.
- Bai speaks four times before the first guardian instead of once. He says that he washed the valley and why, what he leaves behind is named the Blank, and Dot says what stops him. The opening's sun stays, so Dot says what is still white.
- Linh's lines: all taken. `askSoundCharQuiet`, `askSoundMeaningQuiet`, `wTwoStrokes` are new and wait for learn. "明 (sáng)" in a goal needs shell to pass both.
- Chen's smaller points: 只 says it is also zhǐ, "only"; 耳朵 on the 耳 card; the promises of 没, 您 and more measure words are gone, 没有 is given with its reading; notes use known words or give the reading; 大 and 小 about people mean age.
- Origins of worlds 2 to 6 compared with the linguist's briefs (lane/research 05273c1, checked against glyph shapes): 子 corrected (arms out only inside other characters), 会 学 中 文 羊 made as careful as the briefs. The others agree, and every confidence mark matches.
- Vietnamese captions of the 24 old forms (`docs/research/old-forms.json`, the one source, owned by research) read at 11f6bcf: 12 corrections sent to the linguist, 12 unchanged. **Not yet read by a native speaker.**
- Not done: a word for 目 (none is useful with our characters); 谢谢 and 再见 (need four new characters, pictures and sound: first candidates after the beta); 人口 林木 山林 子女 stay, now in plainer words, since a bonus mark needs a field
  in the contract.

## Independent Vietnamese review 1 (47 findings)
- Fixed: 3 blockers, 8 majors, and the minors not listed here. The same fault was corrected in English too: when against how long, greetings with their own pattern, 尔 and 你 both labelled "you" on w2-p1.
- All tone comparisons were checked: 妈 and 爸 were the only two in the content. In the interface, tones 3 and 4 now name the Vietnamese tone they are like or unlike.
- Different from the suggestion:
  - "Lắm" stays in 今天风很大 and three sentences about people (w2-s17, w4-s09, w4-s16), where the bare adjective sounds cut off. The 很 card now says 很 is sometimes "lắm".
  - 喝 吃 你 keep their Hán Việt label with a sentence that it is not used that way, instead of hiding it: the reading is true and the parts need it.
  - 只 shows "đếm con vật", shorter than the suggestion, for the tile.
- For others: shell, the word "Preview" in `Title.tsx` should be a string ("Bản thử" in Vietnamese). Learn, show `learn.pinyinNoteTitle` and `learn.pinyinNote` once before the first tone question.

## Decided, with the alternative
- Board counts follow the **novice** column. The simulated `knows` wins 100% everywhere, above its column (85 to 99): with fusion goals, no goal and move count met both columns. Charms are used 0.1 to 2.5 times a game, under the wished 2 to 4.
  To reach both, the players or the board need a change, not the counts.
- 144 words instead of at most 140: the four 大 words are spells. 木马 中心 想要 were dropped.
- 21 grammar points instead of 18: greetings, 了, 会/想, 和 and the places each needed their own contrast.
- 我不会 is glossed "I don't know how", so 会 has two senses in one lesson. The card shows both. The story's last fight needs it.
- The first joke in the GDD, 人小，口大, was not used: 口 alone is not a word for mouth today. Now 山大，人小, with the mountain snoring.

## Failed or dropped
- First stories had face spirits: all rewritten as scenes after the art direction changed.
- Sentences dropped as unnatural or wrong: 人小，口大; 你会中文吗; 只 with fish and horses; 吃米.

## Requests
- **learn, shell, puzzle:** print `pinyinText(x)` instead of `x.spoken ?? x.pinyin`. Audio keeps the raw fields.
- **learn:** after a right answer with `toneChanges(x).length`, draw `pinyinText(x, 'base')`, then `syllables(x)` with every syllable that has a `rule` marked, then `toneNote(rule).line`; `title` and `explain` once per rule, as a tip before the first
  such item. Ask with the two `...Quiet` strings ({p}) when nothing is heard. `learn.wTwoStrokes` ({n}) for two strokes in one pull. Show `hanViet` only in Vietnamese (`steps.tsx`, origin fold).
- **shell:** goals read "Ghép 6 chữ 明 (sáng)": pass x as character plus gloss in `LevelSheet.tsx`.
- **cards:** after baking, look at each picture beside its line and run `npx tsx tools/content/pictures.ts accept`, or tell content what changed.
- **audio:** record `spoken ?? pinyin`. New: 大火 大水 大雨 大雪 我不会 我想回家. Gone: 木马 中心 想要 鱼很好吃 你想不想吃鱼. Dates keep yī.
- **learn, puzzle:** use `joinNote(id)` when parts join, `soundClue(id)` before playing a part's sound. w2-l3, w3-l3 and w6-l3 carry five or six patterns: show a grammar card only for the points new in that world.
- **puzzle:** goals are 3 to 9 fusions of one kind. If that feels long by hand, lower count and moves together.
- **shell:** `speakerName` gives the name for the speech box.
- **coordinator:** the GDD still quotes 人小，口大. CR-09 (`mist` on boards) is P1 and not in the data yet.

## Weakest spots
Vietnamese and Chinese have had no native review. Origins rest on the research lane's audit of secondary sources. World 1 has only 4 sentences. 目 has no word of its own (used in 看 and as a part).
