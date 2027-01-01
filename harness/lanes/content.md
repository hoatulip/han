# Lane log: content

## Done
- 73 characters and 21 components with origins (confidence marked) and scene stories, 144 words, 100 sentences, 20 grammar points, 6 worlds with 48 levels.
- CR-01: story in `src/content/data/story.json` (36 beats, 6 guardians), English and Vietnamese polished, `speakerName(who, world)` and `cast` added. World blurbs pale on arrival, guardian names short, Master Bai guards world 6.
- CR-05: `helpers` on all 18 boards, 大火 大水 大雨 大雪 added, w3-p3 has 茶 instead of 女. Goals and moves tuned with the puzzle lane's casting simulator.
- Validator, spoken tones by rule, pypinyin check, Vietnamese audit trail with a gate, `docs/LOCALIZATION.md`.
- Cold re-read of every string in both languages. It found a wrong tree in the 林 story, one gloss used for both 回来 and 回去, grammar cards that used characters from later lessons, and mixed pronouns in the story.

## Verified
- Validator: no errors. Remaining warnings are R-17 (a character seen in fewer than two words or sentences by the end of the next world).
- pypinyin: 338 readings, 36 differ, all with a written reason in `tools/content/check_pypinyin.py`.
- Vietnamese: 741 strings, 132 post-edited, mean 94, lessons in context 91.9. **Model-scored. Needs a native reader.**
- Boards, 200 games each, engine of lane/puzzle at 396e7aa: novice within 7 points of the wave everywhere.

## Decided, with the alternative
- Board counts follow the **novice** column. The simulated `knows` wins 100% everywhere, above its column (85 to 99): with fusion goals, no goal and move count met both columns. Charms are used 0.1 to 2.5 times a game, under the wished 2 to 4.
  To reach both, the players or the board need a change, not the counts.
- 144 words instead of at most 140: the four 大 words are spells. 木马 中心 想要 were dropped.
- 20 grammar points instead of 18: 了, 会/想, 和 and the places each needed their own contrast.
- 我不会 is glossed "I don't know how", so 会 has two senses in one lesson. The card shows both. The story's last fight needs it.
- The first joke in the GDD, 人小，口大, was not used: 口 alone is not a word for mouth today. Now 山大，人小, with the mountain snoring.

## Failed or dropped
- First stories had face spirits: all rewritten as scenes after the art direction changed.
- Sentences dropped as unnatural or wrong: 人小，口大; 你会中文吗; 只 with fish and horses; 吃米.

## Requests
- **audio:** record `spoken ?? pinyin`. New: 大火 大水 大雨 大雪 我不会 我想回家. Gone: 木马 中心 想要 鱼很好吃 你想不想吃鱼. Dates keep yī.
- **learn, puzzle:** use `joinNote(id)` when parts join, `soundClue(id)` before playing a part's sound. w2-l3, w3-l3 and w6-l3 carry five or six patterns: show a grammar card only for the points new in that world.
- **puzzle:** goals are 3 to 9 fusions of one kind. If that feels long by hand, lower count and moves together.
- **shell:** `speakerName` gives the name for the speech box.
- **coordinator:** the GDD still quotes 人小，口大. CR-09 (`mist` on boards) is P1 and not in the data yet.

## Weakest spots
Vietnamese and Chinese have had no native review. Origins rest on the research lane's audit of secondary sources. World 1 has only 4 sentences. 目 has no word of its own (used in 看 and as a part).
