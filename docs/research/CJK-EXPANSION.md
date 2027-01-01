# Plan: Japanese and Korean targets, for English and Vietnamese speakers

Short version: **Japanese reuses the character engine but needs kana first and many readings. Korean reuses the fusion board almost perfectly, but with letters, not characters.**
Do not start either until Mandarin has real retention data from beta users.
Labels as in `EVIDENCE.md`: sources seen as abstracts or excerpts; **[own]** = our analysis; **[data]** = counted from open data.

## 1. What carries over
| Piece | Japanese | Korean |
|---|---|---|
| Board engine, seeds, goals, bots | Yes | **Yes, best fit of all** |
| Spirits and origin art | Yes. 64 of our 72 characters are on the Japanese general-use list, 9 of them in an older shape (馬 魚 鳥 門 車 風 愛 個 隻) [data]. Not on it: 你 妈 爸 很 们 吃 吗 狗 | Only for an optional hanja track. 62 of 72 are on the Korean education list [data] |
| Shapes that match simplified | 国 学 来 会 are the same in Japan | None. Hanja are traditional |
| Stroke engine | Yes, **new data and sometimes a new order** | Yes, new data, few strokes |
| Separate skills, spacing, retrieval | Yes | Yes |
| Tones | No. Pitch accent instead, later | No |
| Sentence builder | Yes, with particles and verb last | Same |
| Hán Việt bridge | Strong for 音 readings | Strong for Sino-Korean words |

## 2. Contract: keep, change
Proposals for the coordinator. Nothing here is needed for the beta. Two small choices *now* avoid a rewrite: make new code read `pinyin` and `tone` through one helper, and never use the
character itself as the only key across targets.

| Today | Problem | Proposal |
|---|---|---|
| `Target = 'zh-Hans'` | One language | Add `'ja'`, `'ko'`. Content lives in `data/<target>/` |
| `Glyph.id` = the character | 生 is one character with different sound, meaning, and stroke order by target | Key = target + character. Progress is stored per target |
| `pinyin: string; tone` | Japanese has several readings and no tones | `readings: { text, system: 'pinyin' \| 'on' \| 'kun' \| 'kana' \| 'hangul', tone?, role: 'main' \| 'other', example: wordId }[]` |
| `hanViet: string` | Right idea, one value | Keep. Useful for all three targets |
| `kind` | No letters | Add `'letter'` (kana, jamo) and `'syllable'` (hangul block) |
| `parts: string[]` | No layout. 가 and 그 are built differently | Add `layout?: 'lr' \| 'tb' \| 'wrap' \| 'lr-final' \| 'tb-final'` |
| `partRoles` | See the etymology audit: needs a third value now | Add `'shape'` |
| `Sentence.tokens` | Japanese and Korean need particles shown as their own pieces | Add `tokenKinds?: ('word' \| 'particle' \| 'ending')[]`; allow several correct orders, since they are common |
| `Sentence.pinyin` | | Rename to `reading`; furigana needs per-token readings |
| `Skill` | | Keep. Kana adds a fast "say it" drill inside `read` |

## 3. Japanese
**Order:** hiragana (46 basic signs), then words in hiragana, then the first 20 kanji with **one** reading each inside a word, then katakana, then second readings.
Kana first is standard practice. We found no controlled study comparing it with other orders, so call it convention.

**On and kun**
- 音 *on* = the borrowed Chinese sound (山 *san*). 訓 *kun* = the native word (山 *yama*). 音 readings are more regular [1].
- Rule: never ask "what is the reading of 山?". Ask for the reading **in a word**: 山 (やま), 火山 (かざん). One new reading per lesson.
- First reading taught = the one in the word a beginner needs, usually *kun* for single nouns: 山 川 人 口 手 目 耳 木 火 水 月.

**Fusion board**
- Hiragana has no parts to fuse. Use *word fusion*: や + ま = やま, then やま becomes 山. Matching three collects a sign.
- Kanji fusion works as now: 日+月=明, 木+木=林, 女+子=好. But 好 is read *su(ki)*, so the sound-part lesson only helps for 音 readings.

**Strokes**
- Data: KanjiVG, CC BY-SA 3.0, includes order and direction [2]. Share-alike: keep the data separate and credited, and ask a lawyer before mixing it with the Arphic data.
- **Do not reuse Chinese order.** It differs for some characters, including 生 from our own list [3]. Both are right in their country. Say so when a learner has both targets.

**For Vietnamese speakers**
- Hán Việt helps recall, more when the sounds are close [4]. One study advises **not** leaning on it for complete beginners, and using it from intermediate level, because meanings and word classes differ [5].
  So: show Hán Việt on the kanji card from the start, but build lessons on it only after about 100 kanji.
- New and hard [own]: verb last, particles, long and short vowels (ビル and ビール), politeness levels.

**For English speakers** [own]: word order and particles are the grammar; kana are the quick early win; kanji load is the reason people quit, so the spirits matter more here.

## 4. Korean
**Be honest about hanja.** Everyday Korean is written in hangul. Hanja has been an optional school subject since the 1970s. The official list has 1,800 characters. There is public debate in 2026 about
strengthening it, with no mandate [6]. About 57% of the vocabulary has Chinese roots [6], so hanja are **word roots**, not a reading skill. A beginner who learns hanja first has been misled.

**Hangul is the fusion game** [own]
- A block is built from parts: ㄱ + ㅏ = 가, + ㄴ = 간. Every fusion is real, productive and readable. No exceptions like 只 or 国.
- 24 basic letters, 40 counting doubles and combined vowels. 19 first consonants x 21 vowels x 28 endings (27 plus none) = **11,172** possible blocks.
- Board: letters fall, learners join first + vowel, and a third piece can *upgrade* the block (가 to 간). That gives chains the Chinese board cannot have.
- Shapes teach sound: ㄱ ㅋ ㄲ are one family, as a tile upgrade. The consonants were designed on the shape of the mouth, so for once "this picture is the true origin" can be said. Cite the 1446 Hunminjeongeum
  text when writing it; **not verified in this session**.
- Stroke practice is easy. Before building it, find an official order source; our search found none.

**Order:** 10 consonants and 6 vowels with real words in the first session; endings; doubles; combined vowels; then particles and endings of verbs; then a hanja root layer as a *word family* feature:
학 (學) gives 학생, 학교, 대학.

**For Vietnamese speakers**
- Very strong bridge: 학생 học sinh, 대학 đại học, 가족 gia tộc. A comparison of the 1,800 characters found 289 with full agreement between the two sound systems [7]. Errors come from shifted meaning and part of speech [8].
- So for this audience the root layer can start early, in hangul plus Hán Việt, with hanja shown only as an extra.

**For English speakers:** ㄱ ㅋ ㄲ, the three-way consonant contrast, is the hard sound work. Use the tone trainer's two-choice format. [own]

## 5. Order of work
| Phase | Ship | Gate to go on |
|---|---|---|
| A now | Chinese for English | Beta gate, then real 7-day and 30-day recall |
| B | Chinese for Vietnamese | Native teacher sign-off on `L1-NOTES.md` items |
| C1 | **Korean hangul only**, 40 letters, 2 worlds, both audiences | Learners read 20 unseen blocks at 80% after a week |
| C2 | Japanese hiragana plus 20 kanji | Reading **in words** at 80% after a week |
| D | Korean grammar and roots; Japanese second readings and katakana | |

Why Korean first: smallest content, no licence issue, no multiple readings, and it proves the fusion board in its purest form. Why not: if the brand promise is "character spirits", hangul needs its own
story ("letter spirits"). The owner should decide. The owner's text says "CJK learning for English and Vietnamese speakers", so both stay in scope.

## 6. Risks
| Risk | Size | Answer |
|---|---|---|
| The name "Han" 汉 tied to three countries' writing | High, cultural | Ask Korean and Japanese reviewers early. Do not present hangul or kana as "Chinese characters" or 汉. Consider a neutral product name per target |
| One font for all three | High, looks wrong | Shapes differ by country (直, 骨, 角). Use a font per target and set `lang` in HTML |
| Wrong stroke order from the wrong country | High | Data per target, validator checks the source |
| Readings taught out of context | Medium | Word-first rule above |
| A learner of two targets mixes them | Medium | Separate progress, one "cousins" page that compares 中国, 中国, 중국 |
| Hanja oversold | Medium | Keep it optional and labelled |
| Content effort | High | Japanese needs native writers and a voice check, not translation from Chinese |

## Sources
1. https://www.cambridge.org/core/product/3D8611EC3445D7034F54C77A2392AECE/core-reader and related results
2. https://kanjivg.tagaini.net/
3. https://www.wikiwand.com/en/articles/stroke_order (encyclopedia; check the official standards before shipping)
4. https://ir.lib.hiroshima-u.ac.jp/journals/BullGradSchEducHU-Part2/i/66/item/44791 and related naming and recall studies
5. 2012 study on Hán Việt inference by level. https://js.vnu.edu.vn/FS/article/view/1068
6. https://en.wikipedia.org/wiki/Basic_Hanja_for_Educational_Use ; https://asianews.network/falling-literacy-in-south-korea-revives-debate-over-chinese-characters-in-classrooms/
7. https://oak.jejunu.ac.kr/handle/2020.oak/22720
8. 2014 error analysis of 90 learners' essays, seen as an abstract in search results; related comparison at https://vjol.vista.gov.vn/jslhuxh/en/article/view/89022
Counts marked [data]: Unicode Han database fields `kJoyoKanji` and `kKoreanEducationHanja`, read from the open npm package `@mandel59/mojidata`.
