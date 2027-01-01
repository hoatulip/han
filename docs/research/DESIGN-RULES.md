# Design rules from the research lane
Version 2 (changes at the end). Reasons and sources are in `EVIDENCE.md`; contrastive detail in `L1-NOTES.md`; origins in `ETYMOLOGY-AUDIT.md`.

How to read this:
- **Evidence** is how well research supports the *direction* of the rule. **The numbers are our starting settings** unless a row says "(study value)".
  Nobody has measured the perfect number for this game. Put them in config and tune them on real beta data.
- Who: **C** children (about 6 to 12), **A** adults, **All**.
- "Retrieval" means the learner must produce or choose an answer with the answer hidden. Being shown something is not retrieval.

## Fix first: curriculum facts that are wrong or risky
Not opinions: a teacher would mark these. Owner: content, with coordinator for the character list.

| Id | Problem | Fix |
|---|---|---|
| K-1 | w3 teaches 二 and "number + measure + noun" together, but 两 is not in the list. 二个人 is wrong; it must be 两个人. | Add 两 to w3 (preferred), or never put 二 before 个/只 in any sentence, tile goal, or distractor marked correct. Use 二 for counting and dates only, and say why in the grammar note. |
| K-2 | 吃米 is not normal Chinese. 米 is raw grain. | Use 吃鱼, 喝茶, 喝水. Gloss 米 as "rice (uncooked grain)". 大米 and 小米 (millet) are real words. |
| K-3 | 只 goes with 羊 鸟 狗 猫 but not 鱼 (条) or 马 (匹). | Ban 只+鱼 and 只+马 in content validation. 手 耳 目 as pairs may take 只 (一只手). |
| K-4 | 只 has two tones: zhī (measure word, traditional 隻) and zhǐ "only" (traditional 只/祇). The curriculum uses zhī. | Glyph pinyin must be **zhī, tone 1** in w4. Do not voice it zhǐ. |
| K-5 | Several characters are not free words today: 日 口 木 目 耳 女 子 国 学 文 生 (speech uses 太阳, 嘴, 树, 眼睛, 耳朵, 女人/女的, 孩子, 国家, 学习, 中文). | Mark them as word parts and teach inside a word (中国, 大学, 中文, 学生, 生日, 女儿 is out of list). Never use bare 目, 耳, 口, 国, 女 as a sentence subject. |
| K-6 | 你好, 很好, 我很好, 不是, 不大, 一个, 一只 change tone in speech. The data holds one citation pinyin. | Keep citation tones in `pinyin` (dictionary practice), but the **audio** must be the spoken form, and the learner gets one line about it. See R-15. |
| K-7 | 会 means "know how to" and "will"; 想 means "want to" and "miss/think"; 要 means "want" and "will". | One sense per introduction. Second sense only in a later lesson with its own sentence. |
| K-8 | 吗, 们, 的, 了 are particles with the neutral tone. | `tone: 0`; never use them as the target of a tone-identification item. |
| K-9 | 的 arrives in w6, but it is the most frequent character in Chinese, and in one proposed learning order 的 phrases come before measure words (which we teach in w3). Learners cannot say "my" with a normal noun for five worlds. | Option for the coordinator: swap 的 (w6) with 们 (w2). Until then use only 我妈, 你爸, 我家, where 的 is naturally left out. Never write 我狗 or 我茶. Our confidence: moderate. |
| K-10 | Parts are needed before they are taught: 好 (w2 lesson 1) needs 子 (lesson 2); 妈 and 吗 (w2, w3) need 马 (w4); 们 (w2) needs 门 (w5). | Move 子 into w2 lesson 1 in place of 好, or hold the 好 fusion until the second puzzle. For 马 and 门, show a part card with the sound on first use. |
| K-11 | Six fusions are only today's shape, not the history: 只 国 回 天 雪 会. Thirteen of 23 are meaning plus sound, and for 你 的 家 the sound part no longer helps. | Use the four classes in `ETYMOLOGY-AUDIT.md`. The fuse card must not say "this is why" for the six. |
| K-12 | 明 has two attested old forms, and "sun plus moon" is not the whole story. 有 is a hand with meat, not the moon. 来 was wheat. 我 was a weapon. 是 and 不 are disputed. | Take `kind`, `origin` and `originConfidence` from `ETYMOLOGY-AUDIT.md`. |

## Learning engine
| Id | Rule | Number | Who | Evidence | Lane | Harness check |
|---|---|---|---|---|---|---|
| R-01 | After first meeting, practise by retrieval, not re-showing. | At least 70% of lesson steps are retrieval; each glyph is shown unprompted at most twice. | All | Strong | learn | Count step types per generated lesson. |
| R-02 | Repeat retrieval inside the lesson, with other items between. | 3 successful retrievals per new glyph, each separated by 2 or more other steps. More than 5 in one lesson is wasted; spend it on a later day. | All (A studies) | Moderate | learn | Property test over 1,000 seeds: count and gap. |
| R-03 | Space reviews across days. Exact curve matters little; longer gaps beat shorter for delayed memory. | First review next day, then about 3, 7, 16, 35 days. Lapse: back to 1 day, not to zero history. Due window is a range, never "late". | All | Strong (spacing); equal vs expanding: no difference | learn | Simulate a learner with a fake clock; assert intervals. |
| R-04 | Reading, listening, writing and building are separate memories. | Separate state per skill. A correct read never raises `write`. A memory write may count as at most half a read success. | All | Moderate | learn | Unit test: events on one skill leave others unchanged. |
| R-05 | Writing ends in recall, not tracing. | See strokes once, trace at most twice, then at least 1 write with the outline hidden, in the same lesson or the same world's brush level. Unaided writes only count if `hinted: false`. | All | Moderate | learn | Sequence test; `hinted` false on final pass. |
| R-06 | Stroke animation is a short model, then it gets out of the way. | Plays once, at most 1 replay unasked. Never at the same time as component colouring or a picture morph. | All | Moderate (animation plus radical marking lowered recognition in one L2 study) | learn, art | Browser check: one moving teaching element at a time. |
| R-07 | Strict on order and direction, kind on shape. | Accept wobble and about 20 to 25% of box-size position error. Wrong order or direction: say which, show that stroke, retry. Hint after 2 misses, ghost stroke after 3. Never pass a skipped stroke. | All; C +30% tolerance | Weak for memory benefit; it is a literacy convention and an owner rule | learn | Replay recorded good, shaky, reversed and swapped strokes. |
| R-08 | Writing must not swallow the session. | At most 40% of lesson time; on average 2 or fewer full writes per new glyph per lesson. Learner can set "read first" and do brush levels later. | All | Moderate (handwriting is the most time-costly activity) | learn | Simulated timing by step type. |
| R-09 | Immediate feedback that shows the right answer and one reason. | Under 300 ms to signal, right answer on screen, then re-queue the item 3 to 6 steps later. | All | Strong | learn | Unit test on re-queue position. |
| R-10 | New load is small and capped. | 4 new glyphs per lesson (as planned), introduced in pairs. Default 1 new lesson a day offered, 2 allowed without comment; a due-review set comes before a third. | C: 2 to 4 a day; A: 4 to 8 | Weak on exact number | learn, shell | Progression simulation: due reviews never exceed 30 in a day for a learner at 85%. |
| R-11 | Keep difficulty where retrieval mostly succeeds. | Target 80 to 90% correct. Under 70% over 10 items: fewer choices or an easier item type. Over 95%: move from choosing to producing. | All | Moderate | learn | Simulated learners at 3 ability levels land in band. |
| R-12 | Look-alikes: apart at first, side by side later. | Never first-introduce two from a set in the same lesson. After each has 2 successes, give at least 2 direct contrast items. Sets: 日/目, 大/天, 人/八/大, 木/禾/米/林, 马/鸟, 子/了, 我/找, 手/毛, 爸/爱, 妈/吗, 问/门, 车/年, 今/会. | All | Moderate | learn, content | Validator on lesson glyphs; distractor picker uses the sets. |

## Characters, parts and pictures
| Id | Rule | Number | Who | Evidence | Lane | Harness check |
|---|---|---|---|---|---|---|
| R-13 | Parts before wholes. | Both parts have been introduced (name plus meaning or sound) before the first fusion that needs them. | All, biggest gain for beginners | Moderate | content, puzzle | Validator: for every fusion, parts seen earlier or introduced on that level's first card. |
| R-14 | Say what each part *does*: meaning or sound. Most characters are meaning plus sound, and the game must not teach that they are all pictures. | 100% of fused characters have `partRoles`. On a sound part, play part then whole (巴 bā, 爸 bà). Sound hints in simplified characters are imperfect: say "sounds a bit like", never "sounds like". | All; C from about 7 | Moderate | content, puzzle, audio | Validator: partRoles length equals parts length; fuse event triggers audio. |
| R-15 | Pictures help the first meeting, then must fade. | Picture morph only for real pictographs and ideographs. By the 3rd retrieval the glyph appears alone. At most 1 in 4 reading items may show the spirit before the answer. | All | Moderate short-term, weak long-term (an early study found *faster* forgetting after mnemonics than rote) | art, learn | Count items with a picture visible before the response. |
| R-16 | History is labelled as history, play as play. | 100% of glyphs have `originConfidence`; `story` never contains "originally", "ancient", "comes from" or the Vietnamese equivalents. | All | Accuracy rule | content, art | String check on `story` in both locales. |
| R-17 | Every taught character is used in real words or sentences. | At least 2 words and 2 sentences containing each glyph by the end of the next world. | All | Moderate | content | Validator count. |

## Sound
| Id | Rule | Number | Who | Evidence | Lane | Harness check |
|---|---|---|---|---|---|---|
| R-18 | Every tone is heard, seen as a contour and seen as a mark, together. | Contour plus pinyin in 100% of tone teaching. Contour drawn on a 5-level scale: T1 55, T2 35, T3 21(4), T4 51. | All | Moderate | audio, learn, art | Snapshot of tone component; audio pitch check against contour. |
| R-19 | More than one voice. | Beta: 2 or more voices (1 higher, 1 lower) per syllable; goal 4. For beginners keep one voice within a block, then mix. | All | Moderate that training works; **weak** that many voices beat few | audio, learn | Count files per glyph. |
| R-20 | Train the contrasts this learner confuses. | Two-choice items first. English: T2/T3, then T1/T4. Vietnamese: T1/T4 first, then T2/T3. At least 40% of tone items on those pairs. | All | Moderate | learn, content | Count by locale. |
| R-21 | Teach tone 3 as a low tone and voice real speech. | T3 is described as "low"; full dip only alone or at the end. 3+3 is voiced 2+3 (nǐ hǎo as ní hǎo); 不 before T4 is bú; 一 is yí before T4, yì before T1/T2/T3. | All | Moderate | audio, content | Word list with expected spoken tones checked by pitch analysis. |
| R-22 | Sound comes early and often. | Every first meeting plays audio; at least 25% of retrievals start from sound alone. | All | Moderate | learn, audio | Count. |
| R-23 | Pinyin is a helper that retires. | Shown at first meeting and after every answer; hidden before the answer from the 2nd lesson on; one tap reveals it and marks the item `hinted`. | All; C under 8 can skip pinyin and use audio | Moderate | learn, shell | Browser check: pinyin absent before answer on reviews. |

## Sentences
| Id | Rule | Number | Who | Evidence | Lane | Harness check |
|---|---|---|---|---|---|---|
| R-24 | Understand, then build. | Each pattern: 2 or more understood examples (read plus heard) before the first ordering task. | All | Moderate | learn | Step order test. |
| R-25 | One new pattern at a time, no unknown characters. | At most 1 new pattern per lesson, 0 untaught glyphs, 3 to 6 tokens in w1 to w3, 4 to 8 later. Every other correct order listed in `altOrders`. | All | Moderate | content | Validator. |
| R-26 | Explanations fit age and language. | Adults: one-sentence rule contrasted with their own language, after 2 examples. Children: example only, rule behind a tap. Vietnamese: do not explain what a measure word is, only that Mandarin *requires* it; spend the time on modifier before noun (大山, not núi lớn order). | C/A, EN/VI | Moderate | content, learn | Review of `explain` per locale; max 140 characters. |

## Game and motivation
| Id | Rule | Number | Who | Evidence | Lane | Harness check |
|---|---|---|---|---|---|---|
| R-27 | Knowing Chinese must help you win the puzzle. | A simulated player that knows the parts wins at least 25 points more often than one that only matches colours and shapes. At least half of goal progress comes from fusions. | All | Moderate (children, maths game: integrated version beat the bolted-on one) | puzzle | `tools/sim`: informed vs naive bots. |
| R-28 | Count only real decisions as learning. | A plain match-3 emits **no** `ReviewEvent`. A fusion made without the recipe on screen emits `read`; one made with the recipe or a hint emits `hinted: true`. | All | Moderate | puzzle, learn | Unit test on emitted events. |
| R-29 | Short levels with clean stopping points. | Lesson 3 to 5 min, puzzle 2 to 4 min, recall 3 min or less. Child mode suggests a break after 15 min. No autoplay into the next level. | C shorter, A free | Weak | shell, learn, puzzle | Simulated durations; browser check for no auto-advance. |
| R-30 | Praise skill, do not buy effort, never punish absence. | Feedback names what was learned. Rewards shown after, not promised before. No consecutive-day streak, no broken or lost state; show total days and characters kept. Nothing expires. | All; strongest for C | Strong (promised tangible rewards lower later interest; broken streaks lower engagement) | shell | Text search for streak, lose, miss, expire; absence simulation shows welcome back and due items only. |

## If you read only five
1. **K-1** add 两. 2. **R-27** knowledge must win the puzzle. 3. **R-05** end in writing from memory. 4. **R-14** parts carry sound, not only pictures. 5. **R-21** voice the spoken tones.

## Vietnamese extra, outside the cap
Hán Việt tone key: in our list, hỏi or ngã goes with tone 3 in 18 of 20 characters, and sắc or nặng (not ending in p, t, c, ch) with tone 4 in 12 of 13. Offer it as a "good guess" card. See `L1-NOTES.md` section 5.

## Claims the product must not make
- "Stroke order improves memory" (no study found). "Characters are pictures" (26 of our 72 are). "Proven to teach" (nobody has tested this game). "Match-three helps you learn" (no study found).

## Changes
- v2: added K-9 to K-12, tightened R-26 after finding that Vietnamese learners do drop measure words. Rule numbers did not move.
