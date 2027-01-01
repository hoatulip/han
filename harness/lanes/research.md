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
