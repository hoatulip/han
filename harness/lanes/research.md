# Lane log: research
## Done
| File | State |
|---|---|
| `docs/research/DESIGN-RULES.md` | v2. 30 rules with numbers and checks, 12 curriculum facts (K-1 to K-12) |
| `docs/research/EVIDENCE.md` | 13 topics, 48 sources, each marked with what was seen |
| `docs/research/ETYMOLOGY-AUDIT.md` | all 72 characters, plus four honesty classes for the 23 fusions |
| `docs/research/L1-NOTES.md` | English, Vietnamese, Hán Việt table for all 72 |
| `docs/research/CJK-EXPANSION.md` | Japanese and Korean plan, contract changes, risks |

## Checked, and how
- All 72 characters present in the etymology and Hán Việt tables: by script.
- Every evidence tag has a source line and every source is used: by script.
- Hán Việt: each reading matched against Unihan `kVietnamese`, or against a dictionary excerpt where Unihan holds only a Nôm form.
- Tone key counts (18 of 20, 12 of 13), kanji and hanja coverage (64, 62 of 72): computed, not estimated.
- Suggested Vietnamese cognates use only taught characters: by script.

## Decided
- Cap of 30 rules kept. Facts that a teacher would mark wrong are listed apart as K-items.
- Numbers of our own are called starting settings, never findings.
- Claims the product must not make are written down, because "stroke order improves memory" and "characters are pictures" are tempting and unsupported.
- Korean before Japanese is our recommendation. It is for the owner to decide.

## Failed or limited
- **Page fetching was blocked** by the session network policy (pmc.ncbi.nlm.nih.gov, lrdc.pitt.edu, cambridge.org, par.nsf.gov, ir.lib.uwo.ca, scholars.lib.ntu.edu.tw did not resolve). We stopped after the
  first round and used web search only, which returns abstracts and excerpts. **No paper was read in full.** To fix: allow those hosts and re-check the numbers in EVIDENCE.md.
- Search summaries were sometimes wrong. One said Mandarin puts modifiers after the noun, like Vietnamese. It is the opposite. One excerpt page on glyph origins was AI-made and was ignored. Treat summaries as leads.
- First rule draft used "gap = 10 to 20% of the retention interval". Dropped: the source says there is no fixed ratio.
- First draft told Vietnamese lessons to skip measure words. Corrected: learners share the concept but do drop them in Mandarin.
- Unihan's Vietnamese field mixes Hán Việt and Nôm (女 nữa, 子 tí). Do not import it straight into content.
- No study found on match-three for learning characters, on session length, or on stroke order as a memory aid.

## Requests to other lanes
- **coordinator:** K-1 add 两 to w3. K-9 swap 的 and 们, or accept it. K-10 move 子 to w2 lesson 1. Contract: optional spoken-tone pinyin on `Word` and `Sentence` (K-6); third `partRoles` value `'shape'` (K-11).
- **content:** K-2 to K-8, K-11, K-12. Take origin facts and `hanViet` from the two tables. Use the false-friend list for Vietnamese trap cards.
- **art:** the "Quick rules" list at the top of ETYMOLOGY-AUDIT.md says which characters may be morphed as history.
- **audio:** R-21 spoken tones; two voices if possible (R-19).
- **puzzle:** R-27, R-28. A bot that ignores characters must lose clearly more often.
- **learn:** R-01 to R-12, R-20 (T1/T4 first for Vietnamese).
- **shell:** R-29, R-30.

## Needs a human
- Paleography specialist for rows marked `debated`. Native Vietnamese teacher of Chinese for L1-NOTES sections 2 to 5. Korean and Japanese reviewers before any expansion naming.

---
# Cycle 2: linguist in the card squad
- **Done:** `docs/research/CARD-BRIEFS.md` and `card-briefs.json`, 73 characters: oldest form, picture, stroke map, flourish and false strokes, oracle form, avoid, blind test, look-alikes, backup idea.
  Both files come from one source, so they match. 兩/两 added to the etymology audit.
- **Checked by script:** every stroke map has exactly the stroke count of our stroke data; look-alikes are three other characters from our 73; each choice question has four different options; the right answer moves position.
  Stroke descriptions were written while looking at numbered renders of the real strokes.
- **Agreed with the creative director (cards lane):** one line per card for world 1. Two corrections: in 月 the lit crescent is stroke 2, not stroke 1 (both of its horns point left); 小 is falling sand, not a seedling.
- **Decided:** 39 historical, 34 memory pictures. 人 is a *memory* picture: the meaning is old, but two walking legs are not the old form. 天 too: its top line was the head, not the sky.
  No oracle form is described for 25 characters, because none is attested in our sources or we are unsure.
- **Limits:** the oracle descriptions are typical shapes from reference works and general knowledge, not from rubbings we saw. A paleographer should check them before public launch.
- **Judged, world 1 (L1 to L4, by the linguist):** first full set 10 of 12 (林, 小 blocked); repaint 9 of 12 (日, 明, 小 blocked on L1); repair 12 of 12. 人 passes L3 only narrowly.
- **Failed and learned:** (1) 小 as falling sand failed twice: grains drawn at stroke size look big, and an ant beside them made it worse. Small needs a small *body* next to big things. It is now a child, marked as a memory picture.
  (2) Rounding a shape until it looks natural can erase the strokes: the oval sun had no corner, joint or feet, and read as a zero. (3) A hook must be the end of its stroke: nothing may continue below it.
- **Blind round 2:** 日 read as a glowing frame, 小 and 口 failed on drawing. 日 was solved by turning the values round (bright round disc, darker strokes). Round 3: the linguist passes all 12; the blind panel decides.
- **Old forms:** `docs/research/OLD-FORMS.md` and `old-forms.json`: oracle bone and small seal geometry for the 12, checked by eye against real reference shapes.
- **Corrected:** our briefs described old 月 as two curves. The references show one almost straight line and one bow. Descriptions from memory are leads too: check them against shapes.
- **Worlds 2 to 6 checked the same way:** 36 oracle descriptions compared with the two glyph sets.
  - Wrong: 子 (alone it is a head with hair and legs; the baby with arms is the form inside 好) and 今 (two level lines, not one).
  - Made more exact: most others, for example 在, 耳, 心, 羊, 学, 雨. Basic picture confirmed.
  - New: 会, and the relatives 或 (for 国) and 龢 (for 和), each labelled as what it is.
  - 雪 rests on one glyph set. 手 是 回 看 两 想 了 have no oracle form in either set, as the briefs already said. 要 has one in only one set, so it stays empty.
- **Blind round 3 (76%):** 日, 口, 小 get new ideas, agreed with the cards lane before painting: 日 strokes and inside as one low sun, no second disc; 口 pulled back to Mo yawning; 小 three goslings before their huge mother. Each has a second rough, and fresh eyes name the roughs first.
- **Old forms drawn by the cards lane:** 24 compared with the references, 23 pass; 大 oracle needs its body joined to the legs.
- **Captions in English and Vietnamese:** the content agent checked all 24 Vietnamese captions and 12 were changed (日 seal had the wrong sense). Not yet read by a native speaker; `viStatus` in `old-forms.json` says so.
- **Corrected:** our 明 seal caption called 朙 the dictionary form "of the time". The dictionary, Shuowen, is about 100 AD, later than small seal. Reworded.
- **Process slip:** commit 11f6bcf went out without its log lines, because the script stopped on an error after writing the files and the push was a separate step. The report said nothing of it. Script fixed; lines added here.
- **Round 4 roughs, stroke check (notes, not passes):** take 日 over the sea, 口 as Mo's yawn, 大 and 人 as Mo, each with small moves. 小 wide view: stroke 1 must become one dark unbroken strip. Learned: scenery and clothes can write a wrong character. Water right under 日 makes 旦, a bright sash under the arms of 大 makes 天, scarf tail plus fist pushes 人 towards 大.
- **Old forms:** the 大 oracle stage is repaired, 24 of 24 pass.
- **New rule for all later cards:** `docs/research/CARD-SCENERY-RULE.md`, scenery must not write a stroke. Linked from the card briefs as rule 6. Own miss: round 3 大 already had a bright sash and I passed it without a note.
- **口 goes to the baby bird** (two fresh viewers said open mouth; the yawn said happy or shouting). My preference for the yawn is dropped. Strokes are exact; corrections sent. To do once it passes: 口 brief becomes a memory picture with the human mouth as its origin line, and the mouth in 吃 喝 吗 和 becomes the same beak. Watch 只 and 鸟: both are bird cards.
- **Rough5, stroke check (notes, not passes):** 小, 口, 人, 日 and 大 (1) may go to fresh viewers after small moves. 大 (2), a hill giant, is out: chest and head are boxes wider than the strokes. 大 (3) is out: clouds cut the legs. Learned: fixing one crossbar can bring another (the pack and the fist on 人).
- **日 rim, own mistake:** I asked for one even dark tone on the strokes; two fresh viewers then said sign, window, door instead of sun. New limit: glow up to 0.33 luminance in the middle of strokes 1 and 2, dark joints and feet, inside nearly white, no halo. Measured 2.55:1 at the weakest inner edge (rough 4 had 1.4:1). Not yet seen by fresh viewers.
- **小, figure dropped:** new ideas sent: tiny bird footprint beside a giant one (first choice), damselfly on a sleeping buffalo's nose, seahorse with two young beside a whale's eye (reserve).
- **Next role:** reviewer for the HSK 1 to 5 character library (old forms, roles of parts, false popular etymologies). Waiting for the data lane's first batch.
